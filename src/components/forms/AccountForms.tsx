"use client";

import { useActionState } from "react";
import { loginCustomer, registerCustomer } from "@/app/actions";
import { initialFormState } from "@/lib/forms";

function F({ id, label, err, ...p }: { id: string; label: string; err?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" aria-invalid={err ? true : undefined} aria-describedby={err ? id + "-e" : undefined} {...p} />
      {err && (
        <p id={id + "-e"} className="field-error">
          {err}
        </p>
      )}
    </div>
  );
}

export function AccountForms() {
  const [login, loginAction, lp] = useActionState(loginCustomer, initialFormState);
  const [reg, regAction, rp] = useActionState(registerCustomer, initialFormState);
  return (
    <div className="mt-12 grid gap-12 border-t border-ink pt-10 md:grid-cols-2">
      <form action={loginAction} className="space-y-5" noValidate>
        <h2 className="display text-[34px] leading-none">Log in</h2>
        <F id="li-email" name="email" type="email" label="Email" autoComplete="email" required />
        <F id="li-pw" name="password" type="password" label="Password" autoComplete="current-password" required />
        {login.message && (
          <p className="field-error" role="alert">
            {login.message}
          </p>
        )}
        <button className="btn" disabled={lp}>
          {lp ? "Logging in…" : "Log in"}
        </button>
      </form>
      <form action={regAction} className="space-y-5" noValidate>
        <h2 className="display text-[34px] leading-none">Create an account</h2>
        <F id="rg-name" name="name" label="Full name" autoComplete="name" err={reg.errors?.name} required />
        <F id="rg-email" name="email" type="email" label="Email" autoComplete="email" err={reg.errors?.email} required />
        <F id="rg-phone" name="phone" type="tel" label="Mobile number (optional)" autoComplete="tel" err={reg.errors?.phone} />
        <F id="rg-pw" name="password" type="password" label="Password (8+ characters)" autoComplete="new-password" err={reg.errors?.password} required />
        {reg.message && (
          <p className="field-error" role="alert">
            {reg.message}
          </p>
        )}
        <button className="btn btn-ghost" disabled={rp}>
          {rp ? "Creating…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
