import type { Metadata } from "next";
import type { MarkdownReaderApi } from "@/lib/api/MarkdownReaderApi";
import { loadBookPreview } from "@/lib/book/bookPreview";
import { readHref } from "@/lib/book/tree";

const FALLBACK_TITLE = "Đọc sách";
const SITE_NAME = "Markdown Reader";

// Metadata for a shared book link (/read/<bookId>?p=<path>), so chat apps (Zalo, Messenger…) show a
// card with the book's title, what it is about and a preview image. siteUrl is the origin the link
// was opened on: crawlers need absolute URLs. Books the guest cannot read get the generic title and
// reveal nothing.
export async function buildBookMetadata(
  api: MarkdownReaderApi,
  siteUrl: string,
  bookId: string,
  path?: string,
): Promise<Metadata> {
  const preview = await loadBookPreview(api, bookId, path);
  if (!preview) {
    return { title: FALLBACK_TITLE };
  }

  const title = preview.pageTitle ? `${preview.pageTitle} — ${preview.bookTitle}` : preview.bookTitle;
  const description = preview.description;
  const query = path ? `?p=${encodeURIComponent(path)}` : "";
  const imageUrl = `${siteUrl}/read/${encodeURIComponent(bookId)}/preview-image${query}`;
  const image = { url: imageUrl, width: 1200, height: 630, alt: title };

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: readHref("public", bookId, path) },
    openGraph: {
      type: "article",
      url: readHref("public", bookId, path),
      title,
      description,
      siteName: SITE_NAME,
      locale: "vi_VN",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
  };
}
