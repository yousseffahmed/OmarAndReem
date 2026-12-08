import { NextResponse, type NextRequest } from "next/server";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
};

export function privateJson(body: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(body, { status, headers: { ...privateHeaders, ...headers } });
}

export function privateFailure(error: unknown) {
  console.error("Keepsake operation unavailable.", error instanceof Error ? error.name : undefined);
  return privateJson({ code: "unavailable" }, 503);
}

export function sameOrigin(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") return false;
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  return !origin || origin === request.nextUrl.origin || origin === `${request.nextUrl.protocol}//${host}`;
}

export function secureCookie(request: NextRequest) {
  return request.nextUrl.protocol === "https:" || process.env.VERCEL === "1";
}

export function cookieName(request: NextRequest, name: string) {
  return secureCookie(request) ? `__Host-${name}` : name;
}

export function setPrivateCookie(request: NextRequest, response: NextResponse, name: string, value: string, expiresAt: number) {
  response.cookies.set(cookieName(request, name), value, {
    secure: secureCookie(request), httpOnly: true, sameSite: "strict", path: "/", expires: new Date(expiresAt),
  });
  return response;
}

export async function readBoundedJson(request: Request, limit: number): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > limit) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
}
