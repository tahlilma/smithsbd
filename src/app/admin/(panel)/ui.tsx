import Link from "next/link";

export function AdminHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        <h1 className="display text-[44px] leading-none">{title}</h1>
        {sub && <p className="mt-2 text-[14px] text-ink-2">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Saved({ show, text = "Saved." }: { show: boolean; text?: string }) {
  if (!show) return null;
  return (
    <p role="status" className="mb-6 border-l-2 border-ok bg-white px-4 py-3 text-[14px]">
      {text}
    </p>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="no-bar overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[720px] border-collapse text-[13.5px]">
        <thead>
          <tr className="border-b border-line bg-paper-2/60 text-left">
            {head.map((h) => (
              <th key={h} className="eyebrow px-4 py-3 font-medium text-ink-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Pill({ tone = "muted", children }: { tone?: "muted" | "blue" | "ok" | "warn" | "bad"; children: React.ReactNode }) {
  const c = { muted: "bg-paper-2 text-ink-2", blue: "bg-blue text-white", ok: "bg-ok text-white", warn: "bg-warn text-white", bad: "bg-bad text-white" }[tone];
  return <span className={`inline-block px-2 py-0.5 font-mono text-[10.5px] tracking-wide uppercase ${c}`}>{children}</span>;
}

export const leadTone = { new: "blue", contacted: "warn", quoted: "muted", won: "ok", lost: "bad" } as const;
export const orderTone = { pending: "blue", confirmed: "warn", processing: "warn", out_for_delivery: "warn", delivered: "ok", cancelled: "bad" } as const;

export function Filters({ base, params, groups }: { base: string; params: Record<string, string | undefined>; groups: { key: string; options: [string, string][] }[] }) {
  return (
    <div className="mb-6 flex flex-wrap gap-6">
      {groups.map((g) => (
        <div key={g.key} className="flex flex-wrap gap-1.5">
          {g.options.map(([v, label]) => {
            const q = new URLSearchParams(Object.entries({ ...params, [g.key]: v || undefined }).filter(([, x]) => x) as [string, string][]);
            const on = (params[g.key] ?? "") === v;
            return (
              <Link key={v} href={base + (q.toString() ? "?" + q : "")} className={`chip min-h-8 text-[12px] ${on ? "is-on" : ""}`}>
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Field({ label, children, hint, wide }: { label: string; children: React.ReactNode; hint?: string; wide?: boolean }) {
  return (
    <label className={`field ${wide ? "md:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="text-[12px] text-ink-3">{hint}</span>}
    </label>
  );
}
