import type { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";
import type { BookPage } from "@/lib/api/types";
import { flattenPages } from "@/lib/book/tree";
import { markdownExcerpt, truncateText } from "@/lib/markdownExcerpt";

export interface BookPreview {
  bookTitle: string;
  // Set only when the link points at a page whose title differs from the book's.
  pageTitle?: string;
  description?: string;
  pageCount: number;
}

// What a shared book link is about, as a guest sees it. Without a page it describes the book (its
// own description, else the opening of its first page); with one it describes that page. Undefined
// when the guest cannot read the book (private, deleted) or the backend fails.
export async function loadBookPreview(
  api: MarkdownReaderApi,
  bookId: string,
  path?: string,
): Promise<BookPreview | undefined> {
  try {
    // Requests run side by side: link-preview crawlers give up after a few seconds, so the page (or
    // the toc, to find the first page) is asked for alongside the book rather than after it.
    const linkedPage: Promise<BookPage | undefined> = path
      ? api.getPage(bookId, { path }).catch(() => undefined)
      : Promise.resolve(undefined);
    const firstPath: Promise<string | undefined> = path
      ? Promise.resolve(undefined)
      : Promise.all([api.getToc(bookId), api.getPaths(bookId)])
          .then(([nodes, paths]) => flattenPages(nodes, new Map(paths.map((entry) => [entry.nodeId, entry.path])))[0]?.path)
          .catch(() => undefined);

    const book = await api.getBook(bookId);
    const bookDescription = book.description.trim() ? truncateText(book.description) : undefined;

    let page = await linkedPage;
    if (!path && !bookDescription) {
      const pagePath = await firstPath;
      page = pagePath ? await api.getPage(bookId, { path: pagePath }).catch(() => undefined) : undefined;
    }
    const excerpt = page ? markdownExcerpt(page.content) : undefined;
    const pageTitle = path && page && page.title !== book.title ? page.title : undefined;

    return {
      bookTitle: book.title,
      pageTitle,
      description: path ? (excerpt ?? bookDescription) : (bookDescription ?? excerpt),
      pageCount: book.pageCount,
    };
  } catch {
    return undefined;
  }
}
