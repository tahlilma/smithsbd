import Link from "next/link";
import { readDB } from "@/lib/db";
import { fmtDateTime, taka } from "@/lib/format";
import { AdminHead, Filters, Pill, Table, orderTone } from "../ui";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  let orders = readDB().orders;
  if (sp.status) orders = orders.filter((o) => o.status === sp.status);
  return (
    <>
      <AdminHead title="Orders" sub="Online orders — cash on delivery. Confirm each by phone before dispatch." />
      <Filters
        base="/admin/orders"
        params={sp}
        groups={[
          {
            key: "status",
            options: [
              ["", "All"],
              ["pending", "Pending"],
              ["confirmed", "Confirmed"],
              ["processing", "Processing"],
              ["out_for_delivery", "Out for delivery"],
              ["delivered", "Delivered"],
              ["cancelled", "Cancelled"],
            ],
          },
        ]}
      />
      <Table head={["Order", "Placed", "Status", "Customer", "Items", "Total"]}>
        {orders.map((o) => (
          <tr key={o.id} className="hover:bg-paper">
            <td className="px-4 py-3">
              <Link href={`/admin/orders/${o.id}`} className="font-mono font-medium hover:text-blue">
                #{o.number}
              </Link>
            </td>
            <td className="px-4 py-3 font-mono text-[12px]">{fmtDateTime(o.createdAt)}</td>
            <td className="px-4 py-3">
              <Pill tone={orderTone[o.status]}>{o.status.replace(/_/g, " ")}</Pill>
            </td>
            <td className="px-4 py-3">
              {o.customer.name}
              <span className="block font-mono text-[12px] text-ink-3">{o.customer.phone}</span>
            </td>
            <td className="px-4 py-3 text-ink-2">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
            <td className="px-4 py-3 font-mono">{taka(o.total)}</td>
          </tr>
        ))}
      </Table>
      {orders.length === 0 && <p className="mt-6 text-[14px] text-ink-2">No orders yet.</p>}
    </>
  );
}
