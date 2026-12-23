"use client";
import { useState, useRef } from "react";
import { forms, funds } from "../lib/content";
export default function Intake({
  path,
  open,
  fund,
}: {
  path: string;
  open: boolean;
  fund?: string;
}) {
  const [busy, set] = useState(false),
    [error, fail] = useState(""),
    [receipt, done] = useState(""),
    [anonymous, hide] = useState(false),
    id = useRef("");
  if (receipt)
    return (
      <div role="status" className="panel">
        <h2>Received</h2>Your reference <strong>{receipt}</strong>.{" "}
        {anonymous
          ? "No reply requested."
          : "Your submission has been saved. Keep this reference for follow-up."}
      </div>
    );
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!open || busy) return;
        const data = Object.fromEntries(new FormData(e.currentTarget));
        set(true);
        fail("");
        try {
          id.current ||= crypto.randomUUID();
          const res = await fetch("/api/intake", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ path, id: id.current, ...data }),
          });
          if (res.status === 429) {
            fail(
              "Too many attempts. Please wait 15 minutes before trying again.",
            );
            return;
          }
          if (res.status === 400) {
            fail("Check required answers and email format.");
            return;
          }
          if (!res.ok) throw Error();
          done((await res.json()).reference);
        } catch {
          fail(
            "Receipt unavailable. Check your answers and connection, then retry with the same details.",
          );
        } finally {
          set(false);
        }
      }}
    >
      {open && (
        <p>
          After you submit, save the reference shown here. No automatic email
          will be sent to you.
        </p>
      )}
      {!open && (
        <p role="status">
          Submissions are closed while RCIL verifies its intake and email
          services. You can review the questions below.
        </p>
      )}
      <fieldset
        disabled={!open || busy}
        style={{ border: 0, padding: 0, minWidth: 0 }}
      >
        <legend>All displayed fields are required</legend>
        {path === "feedback" && (
          <label>
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => hide(e.target.checked)}
            />{" "}
            Send anonymously
          </label>
        )}
        {!anonymous && (
          <>
            <label>
              Full name
              <input name="name" autoComplete="name" required maxLength={100} />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
          </>
        )}
        {forms[path][2].map((s, i) => (
          <label key={s}>
            {s}
            {s === "Funding route" ? (
              <select name={s} defaultValue={funds[Number(fund)]}>
                {funds.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            ) : (
              <input name={s} required maxLength={300} />
            )}
          </label>
        ))}
        <label>
          Message or motivation
          <textarea name="message" required minLength={10} maxLength={2500} />
        </label>
        <input hidden tabIndex={-1} name="website" autoComplete="off" />
        <label>
          <input name="consent" type="checkbox" required /> I agree to RCIL
          using my information to review and respond to this submission.
        </label>
        <button className="btn">{busy ? "Submitting…" : "Submit"}</button>
      </fieldset>
      <a href="/privacy">Privacy notice</a>
      <p role="alert">{error}</p>
    </form>
  );
}
