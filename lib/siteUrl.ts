// The origin a request came in on (custom domain, *.vercel.app or localhost), for absolute URLs in
// link previews. Behind a proxy the forwarded headers carry the public host and scheme.
export function siteUrlFrom(headers: Pick<Headers, "get">): string {
  const host = headers.get("x-forwarded-host")?.split(",")[0].trim() || headers.get("host") || "localhost:3000";
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const proto = forwarded || (/^(localhost|127\.|\[::1\])/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}
