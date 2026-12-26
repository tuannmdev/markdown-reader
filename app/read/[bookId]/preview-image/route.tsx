import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getServerApi } from "@/lib/api/serverApi";
import { loadBookPreview } from "@/lib/book/bookPreview";
import { truncateText } from "@/lib/markdownExcerpt";

const WIDTH = 1200;
const HEIGHT = 630;

const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/BeVietnamPro-Bold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/BeVietnamPro-Medium.ttf")),
]);

function titleSize(title: string): number {
  return title.length <= 40 ? 76 : title.length <= 70 ? 62 : 52;
}

// The image of a shared book link's preview card: the site's warm dark look with the book (and
// page) title and its opening lines. Books the guest cannot read get a 404, so nothing leaks.
export async function GET(request: Request, { params }: RouteContext<"/read/[bookId]/preview-image">) {
  const { bookId } = await params;
  const path = new URL(request.url).searchParams.get("p") || undefined;
  const preview = await loadBookPreview(getServerApi(), bookId, path);
  if (!preview) {
    return new Response("Not found", { status: 404 });
  }

  const [bold, medium] = await fonts;
  const title = truncateText(preview.pageTitle ?? preview.bookTitle, 110);
  const subtitle = preview.pageTitle ? truncateText(preview.bookTitle, 52) : undefined;
  const description = preview.description ? truncateText(preview.description, 170) : undefined;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#1a1914",
          color: "#f2efe4",
          fontFamily: "Be Vietnam Pro",
          borderLeft: "16px solid #ffd93b",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 4, color: "#ffd93b" }}>
            {subtitle ? `SÁCH · ${subtitle.toUpperCase()}` : "SÁCH"}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: titleSize(title),
              fontWeight: 700,
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>
          {description ? (
            <div style={{ display: "flex", marginTop: 28, fontSize: 30, fontWeight: 500, lineHeight: 1.45, color: "#b9b4a4" }}>
              {description}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 500, color: "#8a8577" }}>
          <div style={{ display: "flex", color: "#f2efe4", fontWeight: 700 }}>Markdown Reader</div>
          <div style={{ display: "flex" }}>{preview.pageCount > 0 ? `${preview.pageCount} trang` : ""}</div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: "Be Vietnam Pro", data: bold, weight: 700, style: "normal" },
        { name: "Be Vietnam Pro", data: medium, weight: 500, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" },
    },
  );
}
