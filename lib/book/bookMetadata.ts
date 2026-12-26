import type { Metadata } from "next";
import type { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";
import { flattenPages } from "@/lib/book/tree";
import { markdownExcerpt, truncateText } from "@/lib/markdownExcerpt";

const FALLBACK_TITLE = "Đọc sách";

// Metadata for a shared book link (/read/<bookId>?p=<path>), so chat apps and search engines show
// the book's title and what it is about. Without a page the preview describes the book (its own
// description, else the opening of its first page); with one it names that page within the book.
// Books the guest cannot read, or any failure, fall back to the generic title and reveal nothing.
export async function buildBookMetadata(api: MarkdownReaderApi, bookId: string, path?: string): Promise<Metadata> {
  try {
    const book = await api.getBook(bookId);
    const bookDescription = book.description.trim();

    let pagePath = path;
    let pageTitle: string | undefined;
    if (!pagePath) {
      const [nodes, paths] = await Promise.all([api.getToc(bookId), api.getPaths(bookId)]);
      const first = flattenPages(nodes, new Map(paths.map((entry) => [entry.nodeId, entry.path])))[0];
      pagePath = first?.path;
    }

    let excerpt: string | undefined;
    if (pagePath && (path || !bookDescription)) {
      const page = await api.getPage(bookId, { path: pagePath }).catch(() => undefined);
      if (page) {
        excerpt = markdownExcerpt(page.content);
        pageTitle = path ? page.title : undefined;
      }
    }

    const title = pageTitle && pageTitle !== book.title ? `${pageTitle} — ${book.title}` : book.title;
    const description = path
      ? (excerpt ?? (bookDescription ? truncateText(bookDescription) : undefined))
      : bookDescription
        ? truncateText(bookDescription)
        : excerpt;

    return {
      title,
      description,
      openGraph: { type: "article", title, description, siteName: "Markdown Reader", locale: "vi_VN" },
      twitter: { card: "summary", title, description },
    };
  } catch {
    return { title: FALLBACK_TITLE };
  }
}
