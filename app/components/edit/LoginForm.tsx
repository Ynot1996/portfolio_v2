"use client";

import { useState } from "react";
import { login } from "./api";

/** CMS admin login. The CMS sets the session cookie; nothing is stored here. */
export default function LoginForm({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login(String(form.get("email")), String(form.get("password")));
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const input =
    "mt-1 w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <form method="post" onSubmit={submit} className="grid gap-4 text-left">
      <label className="text-sm font-medium text-ink">
        Email
        <input name="email" type="email" autoComplete="username" required autoFocus className={input} />
      </label>
      <label className="text-sm font-medium text-ink">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {error && (
        <p role="alert" className="text-sm text-down">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="rounded-xl bg-ink px-5 py-3 text-sm font-medium text-bg outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
      >
        {busy ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
