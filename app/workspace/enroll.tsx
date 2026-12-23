"use client";
import { useActionState } from "react";
export default function Enroll({
  action,
}: {
  action: (prev: string, input: FormData) => Promise<string>;
}) {
  const [result, submit, pending] = useActionState(action, "");
  return (
    <details className="panel">
      <summary>Set up an authenticator</summary>
      <p>
        For a new account without MFA. Confirm your password, enter the setup
        key in your authenticator app and verify its six-digit code. Keep the
        key private.
      </p>
      <form action={submit}>
        <label>
          Current password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {result.startsWith("key:") ? (
          <>
            <p>
              Setup key <code>{result.split(":")[2]}</code>
            </p>
            <input type="hidden" name="factor" value={result.split(":")[1]} />
            <label>
              Authenticator code
              <input name="code" pattern="[0-9]{6}" required />
            </label>
          </>
        ) : (
          <p role="status">{result}</p>
        )}
        <button className="btn" disabled={pending}>
          {result.startsWith("key:") ? "Verify" : "Start setup"}
        </button>
      </form>
    </details>
  );
}
