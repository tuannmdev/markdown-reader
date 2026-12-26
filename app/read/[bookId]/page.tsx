import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { BookReader } from "@/components/books/BookReader";
import { getServerApi } from "@/lib/api/serverApi";
import { buildBookMetadata } from "@/lib/book/bookMetadata";
import { siteUrlFrom } from "@/lib/siteUrl";

// The shared link's preview card (Zalo, Messenger, Slack…): book title, opening content and an image.
export async function generateMetadata({ params, searchParams }: PageProps<"/read/[bookId]">): Promise<Metadata> {
  const { bookId } = await params;
  const { p } = await searchParams;
  const path = typeof p === "string" && p !== "" ? p : undefined;
  return buildBookMetadata(getServerApi(), siteUrlFrom(await headers()), bookId, path);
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
