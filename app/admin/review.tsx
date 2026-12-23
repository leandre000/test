"use client";
import { useState } from "react";
function next(kind: string, s: string) {
  if (s === "new")
    return [
      kind.startsWith("apply/")
        ? "in_review"
        : kind === "research/data/request"
          ? "review"
          : "triaged",
    ];
  if (["in_review", "interview", "waitlisted", "needs_information"].includes(s))
    return [
      "in_review",
      "needs_information",
      "interview",
      "waitlisted",
      "accepted",
      "declined",
      "withdrawn",
    ];
  if (["review", "clarification"].includes(s))
    return ["clarification", "approved", "denied"];
  if (["approved", "denied"].includes(s)) return ["closed"];
  if (["triaged", "in_progress", "awaiting_reply"].includes(s))
    return ["in_progress", "awaiting_reply", "resolved", "closed"];
  return [];
}
export default function Review({
  id,
  revision,
  status,
  kind,
  email,
  action,
}: {
  id: string;
  revision: number;
  status: string;
  kind: string;
  email: string | null;
  action: (f: FormData) => Promise<void>;
}) {
  const [body, set] = useState("");
  return (
    <form action={action}>
      <input type="hidden" name="ref" value={id} />
      <input type="hidden" name="expected" value={revision} />
      <label>
        Status
        <select name="decision">
          {[...new Set([status, ...next(kind, status)])].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Internal note
        <textarea name="memo" maxLength={3000} />
      </label>
      {email ? (
        <label>
          Optional email reply
          <textarea
            name="reply"
            maxLength={5000}
            value={body}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      ) : (
        <input type="hidden" name="reply" value="" />
      )}
      {body.trim() && (
        <div key={body}>
          <h3>Preview for {email}</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{body}</p>Reference {id}
          <label>
            <input required type="checkbox" name="approve" /> Confirm sending
            this reply
          </label>
        </div>
      )}
      <button className="btn">
        Save review{body.trim() ? " and queue email" : ""}
      </button>
    </form>
  );
}
