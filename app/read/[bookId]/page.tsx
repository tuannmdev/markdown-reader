import type { Metadata } from "next";
import { Suspense } from "react";
import { BookReader } from "@/components/books/BookReader";
import { getServerApi } from "@/lib/api/serverApi";
import { buildBookMetadata } from "@/lib/book/bookMetadata";

// The shared link's preview (Zalo, Messenger, Slack…) shows the book's title and its opening content.
export async function generateMetadata({ params, searchParams }: PageProps<"/read/[bookId]">): Promise<Metadata> {
  const { bookId } = await params;
  const { p } = await searchParams;
  const path = typeof p === "string" && p !== "" ? p : undefined;
  return buildBookMetadata(getServerApi(), bookId, path);
}

// Public reading route: works without signing in when the book has been shared.
export default async function PublicBookPage({ params }: PageProps<"/read/[bookId]">) {
  const { bookId } = await params;

  return (
    <Suspense fallback={null}>
      <BookReader bookId={bookId} mode="public" />
    </Suspense>
  );
}
