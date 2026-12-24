"use client";
import { useActionState } from "react";
export default function Enroll({
  action,
}: {
  action: (prev: string, input: FormData) => Promise<string>;
}) {
  const [state, submit, pending] = useActionState(
    async (prev: { key: string; error: string }, form: FormData) => {
      const response = await action("", form);
      return response.startsWith("key:")
        ? { key: response, error: "" }
        : { key: prev.key, error: response };
    },
    { key: "", error: "" },
  );
  const result = state.key;
  return (
    <details className="panel">
      <summary>Set up an authenticator</summary>
      <p>
        {result
          ? "Add the setup key to your authenticator app. Enter your password again and the latest six-digit code. Keep the key private."
          : "Enter your RCIL password to generate a setup key."}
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
        ) : null}
        {state.error && <p role="alert">{state.error}</p>}
        <button className="btn" disabled={pending}>
          {result.startsWith("key:") ? "Verify" : "Start setup"}
        </button>
      </form>
    </details>
  );
}
