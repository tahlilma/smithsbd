"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitLead } from "@/app/actions";
import { initialFormState, type Field } from "@/lib/forms";
export { CONTACT_FIELDS, type Field } from "@/lib/forms";
import type { LeadType } from "@/lib/types";
import { Icon } from "@/components/Icon";

export function LeadForm({
  type,
  fields,
  hidden = {},
  submit,
  dark = false,
  id,
}: {
  type: LeadType;
  fields: Field[];
  hidden?: Record<string, string>;
  submit: string;
  dark?: boolean;
  id?: string;
}) {
  const [state, action, pending] = useActionState(submitLead, initialFormState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  if (state.ok) {
    return (
      <div className={`border p-8 ${dark ? "border-paper/20" : "border-line bg-white"}`} role="status" id={id}>
        <span className={`flex h-12 w-12 items-center justify-center ${dark ? "bg-sky text-navy" : "bg-blue text-white"}`}>
          <Icon name="check" />
        </span>
        <p className="display mt-5 text-[34px] leading-none">Received.</p>
        <p className={`mt-3 ${dark ? "text-paper/75" : "text-ink-2"}`}>{state.message}</p>
      </div>
    );
  }

  const err = (n: string) => state.errors?.[n];
  return (
    <form ref={form} action={action} className="grid grid-cols-2 gap-x-4 gap-y-5" noValidate id={id}>
      <input type="hidden" name="type" value={type} />
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <div className="hidden" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {fields.map((f) => {
        const fid = `${type}-${f.name}`;
        const common = {
          id: fid,
          name: f.name,
          required: f.required,
          placeholder: f.placeholder,
          autoComplete: f.autoComplete,
          "aria-invalid": err(f.name) ? true : undefined,
          "aria-describedby": err(f.name) ? fid + "-err" : undefined,
          className: "input",
        };
        const label = (
          <label htmlFor={f.type === "checks" || f.type === "radios" ? undefined : fid}>
            {f.label}
            {f.required && <span className="text-blue"> *</span>}
          </label>
        );
        let control: React.ReactNode;
        if (f.type === "textarea") control = <textarea {...common} rows={4} />;
        else if (f.type === "select")
          control = (
            <select {...common} defaultValue="">
              <option value="" disabled>
                Choose…
              </option>
              {f.options!.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          );
        else if (f.type === "checks" || f.type === "radios")
          control = (
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={f.label}>
              {f.options!.map((o) => (
                <label key={o} className="check">
                  <input type={f.type === "checks" ? "checkbox" : "radio"} name={f.name} value={o} />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          );
        else control = <input {...common} type={f.type ?? "text"} min={f.type === "number" ? 1 : undefined} inputMode={f.type === "tel" ? "tel" : undefined} />;
        return (
          <div key={f.name} className={`field ${f.half ? "col-span-2 sm:col-span-1" : "col-span-2"}`}>
            {f.type === "checks" || f.type === "radios" ? <span className="label">{label}</span> : label}
            {control}
            {err(f.name) && (
              <p id={fid + "-err"} className="field-error">
                {err(f.name)}
              </p>
            )}
          </div>
        );
      })}
      <div className="col-span-2 flex flex-wrap items-center gap-4 pt-2">
        <button className={`btn ${dark ? "btn-light" : ""}`} disabled={pending}>
          {pending ? "Sending…" : submit} {!pending && <span className="arrow">→</span>}
        </button>
        {state.message && !state.ok && (
          <p className="field-error" role="alert">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
