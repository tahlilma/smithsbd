import type { Metadata } from "next";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { CUSTOMER_COOKIE, getSession } from "@/lib/auth";
import { fmtDate, taka } from "@/lib/format";
import { logoutCustomer } from "@/app/actions";
import { Crumbs } from "@/components/ui";
import { AccountForms } from "@/components/forms/AccountForms";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const STATUS: Record<string, string> = { pending: "Awaiting confirmation", confirmed: "Confirmed", processing: "Packing", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };

export default async function AccountPage() {
  const id = await getSession(CUSTOMER_COOKIE);
  const db = readDB();
  const me = id ? db.customers.find((c) => c.id === id) : null;

  if (!me) {
    return (
      <section className="wrap py-10 lg:py-16">
        <Crumbs items={[{ name: "My account" }]} />
        <h1 className="display h-xl mt-10">My account</h1>
        <p className="lede mt-4">Track orders and check out faster. You can still order without an account.</p>
        <AccountForms />
      </section>
    );
  }
  const orders = db.orders.filter((o) => o.customerId === me.id || o.customer.email.toLowerCase() === me.email);
  return (
    <section className="wrap py-10 lg:py-16">
      <Crumbs items={[{ name: "My account" }]} />
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
        <h1 className="display h-xl">
          Hello, <em>{me.name.split(" ")[0]}.</em>
        </h1>
        <form action={logoutCustomer}>
          <button className="btn btn-ghost btn-sm">Log out</button>
        </form>
      </div>
      <p className="eyebrow mt-14 text-blue">Your orders</p>
      {orders.length === 0 ? (
        <p className="mt-4 text-ink-2">
          No orders yet.{" "}
          <Link href="/product-category/coffee-beans" className="link-u">
            Start with some beans
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 border-t border-ink">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/order-received/${o.id}`} className="grid grid-cols-2 gap-2 border-b border-line py-4 text-[14.5px] hover:bg-paper-2 sm:grid-cols-4">
                <span className="font-mono">#{o.number}</span>
                <span className="text-ink-2">{fmtDate(o.createdAt)}</span>
                <span>{STATUS[o.status]}</span>
                <span className="font-mono sm:text-right">{taka(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="eyebrow mt-14 text-blue">Details</p>
      <p className="mt-3 text-[15px]">
        {me.name} · {me.email}
        {me.phone && <> · {me.phone}</>}
      </p>
    </section>
  );
}
