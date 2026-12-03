"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import styles from "./alias-editor.module.css";

export function AliasEditor({
  formId,
  alias,
  canManage,
}: {
  formId: string;
  alias: string | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(alias ?? "");
  const [savedAlias, setSavedAlias] = useState(alias ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/admin/forms/${encodeURIComponent(formId)}/alias`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alias: value.trim().toLowerCase() || null }),
      });
      const result = await response.json() as { alias?: string | null; error?: string };
      if (!response.ok) throw new Error(result.error || "The short link could not be saved.");

      setValue(result.alias ?? "");
      setSavedAlias(result.alias ?? "");
      setMessage(result.alias ? `Saved as /${result.alias}.` : "Short link removed.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The short link could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (!canManage) return null;

  return (
    <details className={styles.settings}>
      <summary>Short link</summary>
      <form onSubmit={save}>
        <label htmlFor={`form-alias-${formId}`}>Choose a short link</label>
        <div className={styles.inputRow}>
          <span aria-hidden="true">/</span>
          <input
            id={`form-alias-${formId}`}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="apply"
            disabled={saving}
          />
        </div>
        <p>Use 2–40 letters, numbers or hyphens. Leave blank to use the code.</p>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        {message ? <p className={styles.status} role="status">{message}</p> : null}
        <button type="submit" disabled={saving || value.trim().toLowerCase() === savedAlias}>
          {saving ? "Saving…" : "Save short link"}
        </button>
      </form>
    </details>
  );
}
