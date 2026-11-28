import { isAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { LEAD_LABEL } from "@/lib/forms";

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorised", { status: 401 });
  const sp = new URL(req.url).searchParams;
  let leads = readDB().leads;
  if (sp.get("type")) leads = leads.filter((l) => l.type === sp.get("type"));
  if (sp.get("status")) leads = leads.filter((l) => l.status === sp.get("status"));
  const keys = [...new Set(leads.flatMap((l) => Object.keys(l.fields)))];
  const head = ["id", "received", "form", "status", "name", "phone", "email", "company", ...keys];
  const rows = leads.map((l) => [l.id, l.createdAt, LEAD_LABEL[l.type], l.status, l.name, l.phone, l.email, l.company, ...keys.map((k) => l.fields[k])]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="smiths-leads-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
