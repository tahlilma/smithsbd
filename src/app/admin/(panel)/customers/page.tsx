import { readDB } from "@/lib/db";
import { fmtDate, taka } from "@/lib/format";
import { AdminHead, Table } from "../ui";

export const metadata = { title: "Customers" };

export default function CustomersPage() {
  const db = readDB();
  // registered accounts plus guest buyers (grouped by phone)
  const rows = new Map<string, { name: string; email: string; phone: string; since: string; orders: number; spend: number; account: boolean }>();
  for (const c of db.customers) rows.set(c.phone || c.email, { name: c.name, email: c.email, phone: c.phone, since: c.createdAt, orders: 0, spend: 0, account: true });
  for (const o of db.orders) {
    const key = [...rows.entries()].find(([, r]) => r.email && r.email === o.customer.email.toLowerCase())?.[0] ?? o.customer.phone;
    const r = rows.get(key) ?? { name: o.customer.name, email: o.customer.email, phone: o.customer.phone, since: o.createdAt, orders: 0, spend: 0, account: false };
    r.orders++;
    if (o.status !== "cancelled") r.spend += o.total;
    rows.set(key, r);
  }
  const list = [...rows.values()].sort((a, b) => b.spend - a.spend);
  return (
    <>
      <AdminHead title="Customers" sub={`${db.customers.length} accounts · ${list.length} customers including guest checkouts`} />
      <Table head={["Name", "Phone", "Email", "Since", "Orders", "Spend", "Type"]}>
        {list.map((r) => (
          <tr key={r.phone + r.email}>
            <td className="px-4 py-3 font-medium">{r.name}</td>
            <td className="px-4 py-3 font-mono text-[12.5px]">{r.phone || "—"}</td>
            <td className="px-4 py-3">{r.email || "—"}</td>
            <td className="px-4 py-3 text-ink-2">{fmtDate(r.since)}</td>
            <td className="px-4 py-3 font-mono">{r.orders}</td>
            <td className="px-4 py-3 font-mono">{taka(r.spend)}</td>
            <td className="px-4 py-3 text-ink-2">{r.account ? "Account" : "Guest"}</td>
          </tr>
        ))}
      </Table>
      {list.length === 0 && <p className="mt-6 text-[14px] text-ink-2">No customers yet.</p>}
    </>
  );
}
