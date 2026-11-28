import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { isReadOnly, readDB } from "@/lib/db";
import { Logo } from "@/components/Logo";
import { adminLogout } from "../actions";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Smith’s admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const db = readDB();
  const counts = {
    leads: db.leads.filter((l) => l.status === "new").length,
    orders: db.orders.filter((o) => o.status === "pending").length,
  };
  return (
    <div className="min-h-svh bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="on-dark flex flex-col bg-navy lg:sticky lg:top-0 lg:h-svh">
        <div className="flex items-center justify-between p-5">
          <Link href="/admin" className="text-[28px]">
            <Logo light />
          </Link>
          <span className="eyebrow text-sky">Admin</span>
        </div>
        <AdminNav counts={counts} />
        <div className="mt-auto space-y-2 border-t border-paper/15 p-5 text-[13px]">
          <Link href="/" target="_blank" className="link block text-paper/70">
            View storefront ↗
          </Link>
          <form action={adminLogout}>
            <button className="link text-paper/70">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 lg:px-10">
        {isReadOnly() && (
          <p role="status" className="mb-6 border-l-2 border-warn bg-white px-4 py-3 text-[14px]">
            <strong>Showcase mode.</strong> This deployment is read-only (<code>SHOWCASE=true</code>): you can browse everything, but saves are switched off.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
