"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items: [string, string, ("leads" | "orders")?][] = [
  ["/admin", "Dashboard"],
  ["/admin/leads", "Leads & quotes", "leads"],
  ["/admin/orders", "Orders", "orders"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/brands", "Brands"],
  ["/admin/training", "Training"],
  ["/admin/events", "Events"],
  ["/admin/customers", "Customers"],
  ["/admin/settings", "Site settings"],
];

export function AdminNav({ counts }: { counts: { leads: number; orders: number } }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="no-bar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
      {items.map(([href, label, c]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center justify-between gap-3 px-3 py-2.5 text-[13.5px] transition-colors ${on ? "bg-paper/10 text-paper" : "text-paper/65 hover:bg-paper/5 hover:text-paper"}`}
            aria-current={on ? "page" : undefined}
          >
            {label}
            {c && counts[c] > 0 && <span className="bg-sky px-1.5 font-mono text-[10.5px] text-navy">{counts[c]}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
