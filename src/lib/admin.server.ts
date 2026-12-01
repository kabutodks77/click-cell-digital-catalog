import { useSession } from "@tanstack/react-start/server";

export function getSessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "clickcell-admin",
    maxAge: 60 * 60 * 24 * 7,
    cookie: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
  };
}

export async function isAdmin(): Promise<boolean> {
  const s = await useSession<{ admin?: boolean }>(getSessionConfig());
  return s.data.admin === true;
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Não autorizado");
}

function toHex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)).buffer as ArrayBuffer);
}

export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return toHex(bits);
}
