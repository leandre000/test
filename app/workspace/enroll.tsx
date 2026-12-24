"use client";
import { useActionState } from "react";
import type { enroll } from "../../lib/enroll";
export default function Enroll({
  action,
  expanded,
}: {
  action: typeof enroll;
  expanded: boolean;
}) {
  const [state, submit, pending] = useActionState(
    action,
    { key: "", error: "" },
    "/workspace?setup=authenticator",
  );
  const result = state.key;
  return (
    <details className="panel" open={expanded || !!result || !!state.error}>
      <summary>Set up an authenticator</summary>
      <p>
        {result
          ? "Step 2 of 2. Add the setup key to your authenticator app. Enter your password again and the latest six-digit code. Keep the key private."
          : "Step 1 of 2. Confirm your RCIL password to generate a setup key."}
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
              <input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                required
              />
            </label>
          </>
        ) : null}
        {state.error && <p role="alert">{state.error}</p>}
        <button className="btn" disabled={pending}>
          {pending ? "Please wait…" : result ? "Verify" : "Start setup"}
        </button>
      </form>
    </details>
  );
}
