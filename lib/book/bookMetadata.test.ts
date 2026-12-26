import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/ApiError";
import type { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";
import type { BookSummary } from "@/lib/api/types";
import { buildBookMetadata } from "@/lib/book/bookMetadata";

const SITE = "https://md.example.com";

function fakeApi(description: string, pages: Record<string, string>): MarkdownReaderApi {
  const book: BookSummary = {
    id: "b1",
    title: "Sách Hay",
    description,
    createdAt: "",
    updatedAt: "",
    pageCount: 2,
    isPublic: true,
    isOwner: false,
  };
  return {
    getBook: async () => book,
    getToc: async () => [
      { id: 1, title: "Mở đầu", hasPage: true, children: [] },
      { id: 2, title: "Chương 1", hasPage: true, children: [] },
    ],
    getPaths: async () => [
      { nodeId: 1, path: "intro.md" },
      { nodeId: 2, path: "ch1.md" },
    ],
    getPage: async (_bookId: string, query: { path: string } | { nodeId: number }) => {
      const path = "path" in query ? query.path : "";
      const title = path === "intro.md" ? "Mở đầu" : "Chương 1";
      return { title, path, content: pages[path] ?? "" };
    },
  } as unknown as MarkdownReaderApi;
}

describe("buildBookMetadata", () => {
  it("uses the book description for the book link", async () => {
    const metadata = await buildBookMetadata(fakeApi("Một cuốn sách về Markdown.", {}), SITE, "b1");
    expect(metadata.title).toBe("Sách Hay");
    expect(metadata.description).toBe("Một cuốn sách về Markdown.");
    expect(metadata.openGraph?.title).toBe("Sách Hay");
  });

  it("falls back to the opening of the first page", async () => {
    const metadata = await buildBookMetadata(fakeApi("", { "intro.md": "# Mở đầu\n\nChào mừng bạn." }), SITE, "b1");
    expect(metadata.description).toBe("Chào mừng bạn.");
  });

  it("names the linked page within the book", async () => {
    const api = fakeApi("Mô tả sách.", { "ch1.md": "# Chương 1\n\nNội dung chương một." });
    const metadata = await buildBookMetadata(api, SITE, "b1", "ch1.md");
    expect(metadata.title).toBe("Chương 1 — Sách Hay");
    expect(metadata.description).toBe("Nội dung chương một.");
    expect(metadata.openGraph?.url).toBe("/read/b1?p=ch1.md");
    expect(metadata.openGraph?.images).toEqual([
      { url: `${SITE}/read/b1/preview-image?p=ch1.md`, width: 1200, height: 630, alt: "Chương 1 — Sách Hay" },
    ]);
  });

  it("reveals nothing about a book the guest cannot read", async () => {
    const api = {
      getBook: async () => {
        throw new ApiError(404, "not_found", "Không tìm thấy.");
      },
    } as unknown as MarkdownReaderApi;
    expect(await buildBookMetadata(api, SITE, "b1")).toEqual({ title: "Đọc sách" });
  });
});
