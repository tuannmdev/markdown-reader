import { ApiClient } from "@/lib/api/ApiClient";
import { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";

const TIMEOUT_MS = 5000;

// Guest-only API for server code (metadata for link previews): it never sends a user token, so it can
// only see books that have been shared publicly. Each request gives up after a few seconds so a slow
// backend cannot hold up the page.
export function getServerApi(): MarkdownReaderApi {
  return new MarkdownReaderApi(
    new ApiClient({
      baseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
      getToken: async () => undefined,
      fetchImpl: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(TIMEOUT_MS) }),
    }),
  );
}
