import type { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";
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
    const book = await api.getBook(bookId);
    const bookDescription = book.description.trim() ? truncateText(book.description) : undefined;

    let pagePath = path;
    if (!pagePath && !bookDescription) {
      const [nodes, paths] = await Promise.all([api.getToc(bookId), api.getPaths(bookId)]);
      pagePath = flattenPages(nodes, new Map(paths.map((entry) => [entry.nodeId, entry.path])))[0]?.path;
    }

    let excerpt: string | undefined;
    let pageTitle: string | undefined;
    if (pagePath) {
      const page = await api.getPage(bookId, { path: pagePath }).catch(() => undefined);
      if (page) {
        excerpt = markdownExcerpt(page.content);
        pageTitle = path && page.title !== book.title ? page.title : undefined;
      }
    }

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
