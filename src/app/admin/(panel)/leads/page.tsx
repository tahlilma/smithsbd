import Link from "next/link";
import { readDB } from "@/lib/db";
import { LEAD_LABEL } from "@/lib/forms";
import { fmtDateTime } from "@/lib/format";
import { AdminHead, Filters, Pill, Table, leadTone } from "../ui";

export const metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ type?: string; status?: string; q?: string }> }) {
  const sp = await searchParams;
  let leads = readDB().leads;
  if (sp.type) leads = leads.filter((l) => l.type === sp.type);
  if (sp.status) leads = leads.filter((l) => l.status === sp.status);
  if (sp.q) {
    const q = sp.q.toLowerCase();
    leads = leads.filter((l) => [l.name, l.phone, l.email, l.company, ...Object.values(l.fields)].join(" ").toLowerCase().includes(q));
  }
  const exportHref = "/admin/leads/export?" + new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
  return (
    <>
      <AdminHead title="Leads & quotes" sub="Every form on the site — quotes, rentals, service, training, CTH, distributor and contact.">
        <a href={exportHref} className="btn btn-ghost btn-sm">
          Export CSV
        </a>
      </AdminHead>
      <form className="mb-4 flex gap-2">
        {sp.type && <input type="hidden" name="type" value={sp.type} />}
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <label htmlFor="lq" className="sr-only">
          Search leads
        </label>
        <input id="lq" name="q" defaultValue={sp.q} placeholder="Search name, phone, product…" className="input !min-h-10 max-w-sm" />
        <button className="btn btn-sm">Search</button>
      </form>
      <Filters
        base="/admin/leads"
        params={sp}
        groups={[
          { key: "status", options: [["", "Any status"], ["new", "New"], ["contacted", "Contacted"], ["quoted", "Quoted"], ["won", "Won"], ["lost", "Lost"]] },
          { key: "type", options: [["", "All forms"], ...(Object.entries(LEAD_LABEL) as [string, string][])] },
        ]}
      />
      <Table head={["Status", "Received", "Form", "Name", "Phone", "About"]}>
        {leads.map((l) => (
          <tr key={l.id} className="hover:bg-paper">
            <td className="px-4 py-3">
              <Pill tone={leadTone[l.status]}>{l.status}</Pill>
            </td>
            <td className="px-4 py-3 font-mono text-[12px] whitespace-nowrap">{fmtDateTime(l.createdAt)}</td>
            <td className="px-4 py-3">{LEAD_LABEL[l.type]}</td>
            <td className="px-4 py-3">
              <Link href={`/admin/leads/${l.id}`} className="font-medium hover:text-blue">
                {l.name}
              </Link>
              {l.company && <span className="block text-[12px] text-ink-3">{l.company}</span>}
            </td>
            <td className="px-4 py-3 font-mono text-[12.5px]">{l.phone}</td>
            <td className="max-w-[280px] truncate px-4 py-3 text-ink-2">{l.fields.product || l.fields.course || l.fields.serviceType || l.fields.machine || l.fields.subject || l.fields.message || "—"}</td>
          </tr>
        ))}
      </Table>
      {leads.length === 0 && <p className="mt-6 text-[14px] text-ink-2">No leads match.</p>}
    </>
  );
}
