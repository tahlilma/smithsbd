"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { readDB, writeDB, uid, StorageError } from "@/lib/db";
import { REQUIRED, type FormState } from "@/lib/forms";
import { isBDPhone, isEmail } from "@/lib/format";
import { CUSTOMER_COOKIE, checkPassword, clearSession, getSession, hashPassword, setSession } from "@/lib/auth";
import type { LeadType, Order, OrderItem } from "@/lib/types";

const LEAD_TYPES: LeadType[] = ["contact", "product_quote", "rental", "service", "training", "cth", "distributor"];

// naive per-IP throttle for form posts
const hits = new Map<string, number[]>();
async function throttled() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

export async function submitLead(_prev: FormState, fd: FormData): Promise<FormState> {
  const type = String(fd.get("type")) as LeadType;
  if (!LEAD_TYPES.includes(type)) return { ok: false, message: "Unknown form." };
  if (String(fd.get("website") ?? "")) return { ok: true, message: "Thanks — we’ll be in touch." }; // honeypot
  if (await throttled()) return { ok: false, message: "Too many submissions. Please wait a minute and try again." };

  const fields: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (k.startsWith("$") || k === "type" || k === "website") continue;
    const s = String(v).trim().slice(0, 4000);
    fields[k] = fields[k] ? fields[k] + ", " + s : s;
  }
  const errors: Record<string, string> = {};
  for (const r of REQUIRED[type]) if (!fields[r]) errors[r] = "Required";
  if (fields.phone && !isBDPhone(fields.phone)) errors.phone = "Enter a Bangladesh mobile number, e.g. 01601110853";
  if (fields.email && !isEmail(fields.email)) errors.email = "Enter a valid email address";
  if (Object.keys(errors).length) return { ok: false, errors, message: "Please check the highlighted fields." };

  const { name, phone, email = "", company, ...rest } = fields;
  try {
  await writeDB((db) => {
    db.leads.unshift({
      id: uid(),
      type,
      status: "new",
      name,
      phone,
      email,
      company,
      fields: rest,
      notes: [],
      page: rest.page,
      createdAt: new Date().toISOString(),
    });
  });
  } catch (e) {
    if (e instanceof StorageError) return { ok: false, message: e.message };
    throw e;
  }
  const replies: Partial<Record<LeadType, string>> = {
    product_quote: "Quote request received. Our sales team will call you within one working day with pricing.",
    training: "Booking received. We’ll call to confirm your date and seat.",
    cth: "Thanks — our training team will contact you with the enrolment steps.",
    distributor: "Application received. Our partnerships team will be in touch.",
  };
  return { ok: true, message: replies[type] ?? "Thanks — we’ve got your message and will reply within one working day." };
}

// ---------- checkout ----------
export type CheckoutState = { ok: boolean; message?: string; errors?: Record<string, string> };

export async function placeOrder(_prev: CheckoutState, fd: FormData): Promise<CheckoutState> {
  let cart: { productId: number; variantId: number | null; qty: number }[] = [];
  try {
    cart = JSON.parse(String(fd.get("cart") ?? "[]"));
  } catch {}
  const c = {
    name: String(fd.get("name") ?? "").trim(),
    phone: String(fd.get("phone") ?? "").trim(),
    email: String(fd.get("email") ?? "").trim(),
    address: String(fd.get("address") ?? "").trim(),
    city: String(fd.get("city") ?? "").trim(),
    area: String(fd.get("area") ?? "").trim(),
    notes: String(fd.get("notes") ?? "").trim(),
  };
  const errors: Record<string, string> = {};
  if (!c.name) errors.name = "Required";
  if (!isBDPhone(c.phone)) errors.phone = "Enter a Bangladesh mobile number";
  if (c.email && !isEmail(c.email)) errors.email = "Enter a valid email address";
  if (!c.address) errors.address = "Required";
  if (!c.city) errors.city = "Required";
  if (Object.keys(errors).length) return { ok: false, errors, message: "Please check the highlighted fields." };

  const db = readDB();
  const items: OrderItem[] = [];
  for (const line of cart) {
    const p = db.products.find((x) => x.id === line.productId && x.status === "publish");
    if (!p || p.pricingMode !== "priced" || !p.inStock) continue;
    const qty = Math.min(50, Math.max(1, Math.floor(Number(line.qty) || 1)));
    if (p.variants.length) {
      const v = p.variants.find((x) => x.id === line.variantId);
      if (!v || !v.price || !v.inStock) continue;
      items.push({ productId: p.id, variantId: v.id, name: p.name, variant: v.label, price: v.price, qty, image: p.images[0]?.thumb ?? null, slug: p.slug });
    } else if (p.price) {
      items.push({ productId: p.id, variantId: null, name: p.name, variant: null, price: p.price, qty, image: p.images[0]?.thumb ?? null, slug: p.slug });
    }
  }
  if (!items.length) return { ok: false, message: "Your bag has no items that can be ordered online. Refresh and try again." };

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const { shippingFlatRate, freeShippingOver } = db.settings;
  const shipping = freeShippingOver > 0 && subtotal >= freeShippingOver ? 0 : shippingFlatRate;
  const customerId = await getSession(CUSTOMER_COOKIE);
  const now = new Date().toISOString();
  let order: Order;
  try {
  order = await writeDB((d) => {
    const o: Order = {
      id: uid(),
      number: 10000 + d.orders.length + 1,
      status: "pending",
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      paymentMethod: "cod",
      customer: c,
      customerId,
      createdAt: now,
      history: [{ at: now, status: "pending" }],
    };
    d.orders.unshift(o);
    return o;
  });
  } catch (e) {
    if (e instanceof StorageError) return { ok: false, message: e.message };
    throw e;
  }
  redirect(`/order-received/${order.id}?placed=1`);
}

// ---------- customer accounts ----------
export async function registerCustomer(_prev: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const phone = String(fd.get("phone") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Required";
  if (!isEmail(email)) errors.email = "Enter a valid email address";
  if (phone && !isBDPhone(phone)) errors.phone = "Enter a Bangladesh mobile number";
  if (password.length < 8) errors.password = "Use at least 8 characters";
  if (readDB().customers.some((x) => x.email === email)) errors.email = "An account with this email exists — log in instead";
  if (Object.keys(errors).length) return { ok: false, errors };
  const id = uid();
  try {
    await writeDB((d) => {
      d.customers.push({ id, name, email, phone, passwordHash: hashPassword(password), createdAt: new Date().toISOString() });
    });
  } catch (e) {
    if (e instanceof StorageError) return { ok: false, message: e.message };
    throw e;
  }
  await setSession(CUSTOMER_COOKIE, id, 30);
  redirect("/my-account");
}

export async function loginCustomer(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const c = readDB().customers.find((x) => x.email === email);
  if (!c || !checkPassword(password, c.passwordHash)) return { ok: false, message: "Email or password is incorrect." };
  await setSession(CUSTOMER_COOKIE, c.id, 30);
  redirect("/my-account");
}

export async function logoutCustomer() {
  await clearSession(CUSTOMER_COOKIE);
  redirect("/my-account");
}
