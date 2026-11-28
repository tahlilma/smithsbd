"use server";

import { redirect } from "next/navigation";
import { ADMIN_COOKIE, checkAdminPassword, clearSession, isAdmin, setSession } from "@/lib/auth";
import { isReadOnly, writeDB } from "@/lib/db";
import type { Brand, Category, Course, EventItem, LeadStatus, OrderStatus, Product, Settings } from "@/lib/types";

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
  // showcase deployments are read-only: every save lands back on the dashboard with a notice
  if (isReadOnly()) redirect("/admin?showcase=1");
}
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => {
  const v = str(fd, k);
  return v === "" ? null : Number(v);
};
const bool = (fd: FormData, k: string) => fd.get(k) === "on";
const lines = (v: string) =>
  v
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

// ---------- auth ----------
export async function adminLogin(_: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  if (!checkAdminPassword(str(fd, "password"))) return { error: "Wrong password." };
  await setSession(ADMIN_COOKIE, "admin", 7);
  redirect("/admin");
}
export async function adminLogout() {
  await clearSession(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------- leads ----------
export async function updateLead(fd: FormData) {
  await guard();
  const id = str(fd, "id");
  const status = str(fd, "status") as LeadStatus;
  const note = str(fd, "note");
  await writeDB((db) => {
    const l = db.leads.find((x) => x.id === id);
    if (!l) return;
    if (status) l.status = status;
    if (note) l.notes.unshift({ at: new Date().toISOString(), text: note });
  });
  redirect(`/admin/leads/${id}?saved=1`);
}
export async function deleteLead(fd: FormData) {
  await guard();
  const id = str(fd, "id");
  await writeDB((db) => {
    db.leads = db.leads.filter((x) => x.id !== id);
  });
  redirect("/admin/leads");
}

// ---------- orders ----------
export async function updateOrder(fd: FormData) {
  await guard();
  const id = str(fd, "id");
  const status = str(fd, "status") as OrderStatus;
  await writeDB((db) => {
    const o = db.orders.find((x) => x.id === id);
    if (!o || o.status === status) return;
    o.status = status;
    o.history.unshift({ at: new Date().toISOString(), status });
  });
  redirect(`/admin/orders/${id}?saved=1`);
}

// ---------- products ----------
export async function saveProduct(fd: FormData) {
  await guard();
  const idRaw = str(fd, "id");
  const name = str(fd, "name");
  if (!name) redirect(`/admin/products/${idRaw || "new"}?error=name`);
  let id = Number(idRaw) || 0;
  const slug = slugify(str(fd, "slug") || name);

  const variants = lines(str(fd, "variants")).map((l, i) => {
    const [label, price, stock] = l.split("|").map((x) => x.trim());
    return { id: Number(`9${Date.now() % 1e6}${i}`), label, price: Number(price) || null, regularPrice: Number(price) || null, inStock: !/^(out|no|0|false)$/i.test(stock ?? "") };
  });
  const specs = lines(str(fd, "specs")).map((l) => {
    const [group, sname, value] = l.split("|").map((x) => x.trim());
    return value === undefined ? { group: "Performance & Capacity", name: group, value: sname ?? "" } : { group, name: sname, value };
  });
  const notes = lines(str(fd, "notes")).map((l) => {
    const i = l.indexOf(":");
    return { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
  });
  const images = lines(str(fd, "images")).map((src) => ({ src, thumb: src, srcset: "", alt: name }));
  const flav = Object.fromEntries(["aroma", "balance", "sweetness", "acidity", "body"].map((k) => [k, num(fd, "f_" + k)]).filter(([, v]) => v != null && !Number.isNaN(v)));
  const categories = fd.getAll("categories").map(String);
  const segments = fd.getAll("segments").map(String);

  let conflict = false;
  await writeDB((db) => {
    if (db.products.some((p) => p.slug === slug && p.id !== id)) {
      conflict = true;
      return;
    }
    const existing = db.products.find((p) => p.id === id);
    const base: Product =
      existing ??
      ({
        id: (id = Math.max(...db.products.map((p) => p.id)) + 1),
        images: [],
        roast: null,
        bodyNote: null,
        type: "simple",
      } as unknown as Product);
    // keep rich srcset for images that were not changed
    const prevImgs = new Map(base.images.map((i) => [i.src, i]));
    // add ancestor categories automatically
    const withAnc = new Set(categories);
    for (const c of categories) {
      let cur = db.categories.find((x) => x.slug === c);
      while (cur?.parent) {
        withAnc.add(cur.parent);
        cur = db.categories.find((x) => x.slug === cur!.parent);
      }
    }
    const pricingMode = str(fd, "pricingMode") === "priced" ? "priced" : "quote";
    // keep variant ids stable (bags in visitors’ browsers reference them)
    for (const v of variants) {
      const prev = base.variants?.find((x) => x.label === v.label);
      if (prev) v.id = prev.id;
    }
    const priced = variants.filter((v) => v.price);
    Object.assign(base, {
      name,
      slug,
      status: str(fd, "status") === "draft" ? "draft" : "publish",
      pricingMode,
      price: priced.length ? Math.min(...priced.map((v) => v.price!)) : num(fd, "price"),
      regularPrice: num(fd, "regularPrice"),
      variants: priced,
      type: priced.length ? "variable" : "simple",
      inStock: bool(fd, "inStock"),
      featured: bool(fd, "featured"),
      brand: str(fd, "brand") || null,
      badge: str(fd, "badge") || null,
      categories: [...withAnc],
      primaryCategory: categories.find((c) => db.categories.find((x) => x.slug === c)?.parent) ?? categories[0] ?? null,
      segments,
      images: images.map((i) => prevImgs.get(i.src) ?? i),
      short: str(fd, "short"),
      description: str(fd, "description"),
      specs,
      notes,
      flavour: Object.keys(flav).length ? flav : null,
      roast: str(fd, "roast") || null,
      updatedAt: new Date().toISOString(),
    });
    if (!existing) db.products.unshift(base);
  });
  if (conflict) redirect(`/admin/products/${idRaw || "new"}?error=slug`);
  redirect(`/admin/products/${id}?saved=1`);
}

export async function deleteProduct(fd: FormData) {
  await guard();
  const id = Number(str(fd, "id"));
  await writeDB((db) => {
    db.products = db.products.filter((p) => p.id !== id);
  });
  redirect("/admin/products?deleted=1");
}

export async function quickProduct(fd: FormData) {
  await guard();
  const id = Number(str(fd, "id"));
  const field = str(fd, "field");
  await writeDB((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) return;
    if (field === "inStock") p.inStock = !p.inStock;
    if (field === "featured") p.featured = !p.featured;
    if (field === "status") p.status = p.status === "publish" ? "draft" : "publish";
  });
  const back = str(fd, "back");
  redirect(back.startsWith("/admin/products") && !back.startsWith("//") ? back : "/admin/products");
}

// ---------- categories & brands ----------
export async function saveCategory(fd: FormData) {
  await guard();
  const slug = str(fd, "slug");
  await writeDB((db) => {
    const c = db.categories.find((x) => x.slug === slug);
    const patch: Partial<Category> = {
      name: str(fd, "name"),
      description: str(fd, "description"),
      image: str(fd, "image") || null,
      heroImage: str(fd, "heroImage") || null,
      order: Number(str(fd, "order")) || 0,
      showInMenu: bool(fd, "showInMenu"),
    };
    if (c) Object.assign(c, patch);
    else if (slug) db.categories.push({ slug: slugify(slug), parent: str(fd, "parent") || null, ...patch } as Category);
  });
  redirect("/admin/categories?saved=" + encodeURIComponent(slug));
}

export async function saveBrand(fd: FormData) {
  await guard();
  const slug = str(fd, "slug");
  await writeDB((db) => {
    const b = db.brands.find((x) => x.slug === slug);
    const patch: Partial<Brand> = { name: str(fd, "name"), country: str(fd, "country"), banner: str(fd, "banner") || null, logo: str(fd, "logo") || null, story: str(fd, "story"), official: bool(fd, "official"), order: Number(str(fd, "order")) || 0 };
    if (b) Object.assign(b, patch);
    else if (slug) db.brands.push({ slug: slugify(slug), ...patch } as Brand);
  });
  redirect("/admin/brands?saved=" + encodeURIComponent(slug));
}

// ---------- training & events ----------
export async function saveCourse(fd: FormData) {
  await guard();
  const slug = str(fd, "slug") || slugify(str(fd, "title"));
  const remove = fd.get("delete") === "1";
  await writeDB((db) => {
    if (remove) {
      db.courses = db.courses.filter((c) => c.slug !== slug);
      return;
    }
    const patch: Course = {
      slug,
      title: str(fd, "title"),
      level: str(fd, "level"),
      days: Number(str(fd, "days")) || 1,
      sessionHours: Number(str(fd, "sessionHours")) || 3,
      price: Number(str(fd, "price")) || 0,
      summary: str(fd, "summary"),
      active: bool(fd, "active"),
    };
    const c = db.courses.find((x) => x.slug === slug);
    if (c) Object.assign(c, patch);
    else db.courses.push(patch);
  });
  redirect("/admin/training?saved=1");
}
export async function saveTrainingSettings(fd: FormData) {
  await guard();
  await writeDB((db) => {
    db.timeSlots = lines(str(fd, "timeSlots"));
    Object.assign(db.cth, {
      title: str(fd, "cthTitle"),
      qualificationNumber: str(fd, "qualificationNumber"),
      level: str(fd, "level"),
      credits: Number(str(fd, "credits")) || 0,
      glh: Number(str(fd, "glh")) || 0,
      tqt: Number(str(fd, "tqt")) || 0,
      image: str(fd, "image"),
    });
  });
  redirect("/admin/training?saved=1");
}
export async function saveEvent(fd: FormData) {
  await guard();
  const slug = str(fd, "slug") || slugify(str(fd, "title"));
  const remove = fd.get("delete") === "1";
  await writeDB((db) => {
    if (remove) {
      db.events = db.events.filter((e) => e.slug !== slug);
      return;
    }
    const patch: EventItem = {
      slug,
      title: str(fd, "title"),
      subtitle: str(fd, "subtitle"),
      dates: str(fd, "dates"),
      venue: str(fd, "venue"),
      image: str(fd, "image"),
      highlights: lines(str(fd, "highlights")).map((l) => {
        const i = l.indexOf(":");
        return [l.slice(0, i).trim(), l.slice(i + 1).trim()] as [string, string];
      }),
    };
    const e = db.events.find((x) => x.slug === slug);
    if (e) Object.assign(e, patch);
    else db.events.unshift(patch);
  });
  redirect("/admin/events?saved=1");
}

// ---------- settings ----------
export async function saveSettings(fd: FormData) {
  await guard();
  await writeDB((db) => {
    const s = db.settings as Settings;
    for (const k of Object.keys(s) as (keyof Settings)[]) {
      if (!fd.has(k) && typeof s[k] !== "boolean") continue;
      const v = fd.get(k);
      if (typeof s[k] === "number") (s as Record<string, unknown>)[k] = Number(v) || 0;
      else if (typeof s[k] === "boolean") (s as Record<string, unknown>)[k] = v === "on";
      else (s as Record<string, unknown>)[k] = String(v ?? "").trim();
    }
    db.stats = lines(str(fd, "stats")).map((l) => {
      const [value, suffix, label] = l.split("|").map((x) => x.trim());
      return { value: Number(value) || 0, suffix: suffix ?? "", label: label ?? "" };
    });
    db.partners = lines(str(fd, "partners")).map((l) => {
      const [name, logo] = l.split("|").map((x) => x.trim());
      return { name, logo };
    });
    db.rentalFleet = lines(str(fd, "fleet")).map((l) => {
      const [name, kind] = l.split("|").map((x) => x.trim());
      return { name, kind: kind === "grinder" ? "grinder" : "machine" };
    });
  });
  redirect("/admin/settings?saved=1");
}
