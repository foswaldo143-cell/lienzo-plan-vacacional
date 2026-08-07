import { createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "lienzo_admin";

function token() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("Falta la variable ADMIN_PASSWORD.");
  return createHash("sha256").update(`lienzo::${pw}`).digest("hex");
}

export function expectedToken() {
  return token();
}

export function isAdmin() {
  try {
    return cookies().get(ADMIN_COOKIE)?.value === token();
  } catch {
    return false;
  }
}

export function checkPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  return pw.length > 0 && input === pw;
}
