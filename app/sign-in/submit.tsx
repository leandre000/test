"use client";
import { useFormStatus } from "react-dom";
export default function Submit({
  label,
  busy,
}: {
  label: string;
  busy: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn" disabled={pending} aria-live="polite">
      {pending ? busy : label}
    </button>
  );
}
