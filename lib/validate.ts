import { forms, funds, known } from "./content.ts";
import { z } from "zod";
export function parseRequest(raw: unknown) {
  const header = z.object({ path: z.string() }).safeParse(raw);
  if (!header.success || !known(forms, header.data.path)) return null;
  const path = header.data.path;
  const fields = Object.fromEntries(
    forms[path][2].map((k) => [k, z.string().trim().min(1).max(300)]),
  );
  const anonymous =
    path === "feedback" &&
    typeof raw === "object" &&
    raw &&
    !("email" in raw) &&
    !("name" in raw);
  const result = z
    .strictObject({
      ...fields,
      id: z.uuid(),
      path: z.literal(path),
      website: z.literal(""),
      message: z.string().trim().min(10).max(2500),
      consent: z.literal("on"),
      name: anonymous
        ? z.never().optional()
        : z.string().trim().min(1).max(100),
      email: anonymous
        ? z.never().optional()
        : z.email().max(254).toLowerCase(),
    })
    .safeParse(raw);
  if (!result.success) return null;
  if (
    path === "support/pledge" &&
    !funds.includes((raw as Record<string, string>)["Funding route"])
  )
    return null;
  return result.data;
}
