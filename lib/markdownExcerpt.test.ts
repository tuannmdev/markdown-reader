import { describe, expect, it } from "vitest";
import { markdownExcerpt, truncateText } from "@/lib/markdownExcerpt";

describe("markdownExcerpt", () => {
  it("prefers the frontmatter description", () => {
    expect(markdownExcerpt("---\ndescription: \"Tóm tắt\"\n---\n# Tiêu đề\n\nĐoạn đầu.")).toBe("Tóm tắt");
  });

  it("uses the opening paragraphs as plain text, skipping headings and code", () => {
    const markdown = "# Chương 1\n\n```js\nconst a = 1;\n```\n\nĐây là **đoạn** mở đầu với [liên kết](a.md).\n\nĐoạn hai.";
    expect(markdownExcerpt(markdown)).toBe("Đây là đoạn mở đầu với liên kết. Đoạn hai.");
  });

  it("falls back to the headings when there is no paragraph", () => {
    expect(markdownExcerpt("# Sách\n\n## Phần một\n\n## Phần hai\n")).toBe("Phần một · Phần hai");
  });

  it("returns undefined for an empty page", () => {
    expect(markdownExcerpt("# Chỉ có tiêu đề\n")).toBeUndefined();
  });
});

describe("truncateText", () => {
  it("cuts at a word boundary and adds an ellipsis", () => {
    const result = truncateText("một hai ba bốn năm sáu bảy tám chín mười", 20);
    expect(result.length).toBeLessThanOrEqual(20);
    expect(result.endsWith("…")).toBe(true);
    expect(result).toBe("một hai ba bốn năm…");
  });
});
