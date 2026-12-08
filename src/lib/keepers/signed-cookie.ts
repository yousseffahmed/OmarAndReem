import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { cookieName } from "./http";

const bearer = /^[\w-]{43}$/;

export function sessionKey() {
  const value = process.env.SECRET_SESSION_KEY;
  if (!value || !bearer.test(value)) throw new Error("Missing keepsake session key.");
  return Buffer.from(value, "base64url");
}

function signature(name: string, token: string) {
  return createHmac("sha256", sessionKey()).update(`cookie:v1:${name}:${token}`).digest();
}

export function signCookie(name: string, token: string) {
  return `${token}.${signature(name, token).toString("base64url")}`;
}

export function readSignedCookie(request: NextRequest, name: string) {
  const value = request.cookies.get(cookieName(request, name))?.value;
  if (!value) return null;
  const [token, signed, extra] = value.split(".");
  if (extra !== undefined || !bearer.test(token) || !signed || !bearer.test(signed)) return null;
  return timingSafeEqual(Buffer.from(signed, "base64url"), signature(name, token)) ? token : null;
}
