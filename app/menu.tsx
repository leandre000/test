"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown, Menu as Bars } from "lucide-react";
export default function Menu({
  label,
  mobile = false,
  children,
}: {
  label: string;
  mobile?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const outside = (e: Event) => {
      if (!el.contains(e.target as Node)) el.open = false;
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <details ref={ref} className={mobile ? "mobile" : "explore"}>
      <summary>
        {mobile ? <Bars size={19} /> : null}
        {label}
        {!mobile && <ChevronDown size={16} />}
      </summary>
      {children}
    </details>
  );
}
