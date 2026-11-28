import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { LEAD_LABEL } from "@/lib/forms";
import { fmtDateTime, whatsappHref } from "@/lib/format";
import { deleteLead, updateLead } from "../../../actions";
import { AdminHead, Pill, Saved, leadTone } from "../../ui";
import { ConfirmButton } from "@/components/ConfirmButton";

export default async function LeadDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const l = readDB().leads.find((x) => x.id === id);
  if (!l) notFound();
  const wa = l.phone.replace(/\D/g, "").replace(/^0/, "880");
  const product = l.fields.productUrl;
  return (
    <>
      <p className="mb-4 text-[13px]">
        <Link href="/admin/leads" className="link">
          ← All leads
        </Link>
      </p>
      <AdminHead title={l.name} sub={`${LEAD_LABEL[l.type]} · received ${fmtDateTime(l.createdAt)}`}>
        <Pill tone={leadTone[l.status]}>{l.status}</Pill>
      </AdminHead>
      <Saved show={!!saved} />
      <div className="grid gap-10 xl:grid-cols-[1fr_380px]">
        <div>
          <div className="mb-6 flex flex-wrap gap-2">
            <a href={`tel:${l.phone}`} className="btn btn-sm">
              Call {l.phone}
            </a>
            <a href={whatsappHref(wa, `Hi ${l.name.split(" ")[0]}, this is Smith’s about your ${LEAD_LABEL[l.type].toLowerCase()} request.`)} target="_blank" rel="noreferrer" className="btn btn-wa btn-sm">
              WhatsApp
            </a>
            {l.email && (
              <a href={`mailto:${l.email}?subject=${encodeURIComponent("Your " + LEAD_LABEL[l.type].toLowerCase() + " request — Smith’s")}`} className="btn btn-ghost btn-sm">
                Email
              </a>
            )}
          </div>
          <dl className="divide-y divide-line border border-line bg-white text-[14px]">
            {[["Phone", l.phone], ["Email", l.email || "—"], ["Company", l.company || "—"], ...Object.entries(l.fields).filter(([k]) => k !== "productUrl")].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[160px_1fr] gap-4 px-4 py-3">
                <dt className="eyebrow pt-0.5 text-ink-3">{k.replace(/([A-Z])/g, " $1")}</dt>
                <dd className="whitespace-pre-wrap">
                  {k === "product" && product ? (
                    <Link href={product} target="_blank" className="link-u">
                      {v}
                    </Link>
                  ) : (
                    v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <form action={updateLead} className="space-y-4 border border-line bg-white p-5">
            <input type="hidden" name="id" value={l.id} />
            <label className="field">
              <span className="label">Pipeline status</span>
              <select name="status" defaultValue={l.status} className="input">
                {["new", "contacted", "quoted", "won", "lost"].map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="label">Add a note</span>
              <textarea name="note" className="input !min-h-24" placeholder="Called — sending quote for 2 × Astoria Core600…" />
            </label>
            <button className="btn btn-block">Save</button>
          </form>
          <ol className="mt-6 space-y-4">
            {l.notes.map((n) => (
              <li key={n.at} className="border-l-2 border-blue pl-4 text-[14px]">
                <p className="font-mono text-[11px] text-ink-3">{fmtDateTime(n.at)}</p>
                <p className="mt-1 whitespace-pre-wrap">{n.text}</p>
              </li>
            ))}
          </ol>
          <form action={deleteLead} className="mt-10">
            <input type="hidden" name="id" value={l.id} />
            <ConfirmButton message="Delete this lead permanently?" className="link text-[12.5px] text-bad">
              Delete this lead
            </ConfirmButton>
          </form>
        </div>
      </div>
    </>
  );
}
