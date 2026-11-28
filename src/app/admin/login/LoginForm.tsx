"use client";

import { useActionState } from "react";
import { adminLogin } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(adminLogin, {} as { error?: string });
  return (
    <form action={action} className="mt-4 space-y-4">
      <div className="field">
        <label htmlFor="pw">Password</label>
        <input id="pw" name="password" type="password" className="input" autoFocus autoComplete="current-password" required />
      </div>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn btn-block" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
