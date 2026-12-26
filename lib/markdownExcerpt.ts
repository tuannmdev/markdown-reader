import type { Root, RootContent } from "mdast";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parseFrontmatter } from "@/lib/frontmatter";

const DEFAULT_MAX_LENGTH = 200;

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function truncateText(text: string, maxLength: number = DEFAULT_MAX_LENGTH): string {
  const value = clean(text);
  if (value.length <= maxLength) {
    return value;
  }
  const cut = value.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–-]+$/, "")}…`;
}

function blockText(node: RootContent): string | undefined {
  if (node.type === "paragraph" || node.type === "blockquote") {
    return clean(toString(node));
  }
  if (node.type === "list") {
    return node.children.map((item) => clean(toString(item))).filter(Boolean).join(" · ");
  }
  return undefined;
}

// A short plain-text summary of a markdown page for link previews: the frontmatter "description" when
// there is one, else the opening paragraphs, else the page's headings. Undefined when nothing is usable.
export function markdownExcerpt(markdown: string, maxLength: number = DEFAULT_MAX_LENGTH): string | undefined {
  const { entries, body } = parseFrontmatter(markdown);
  const description = entries.find((entry) => entry.key === "description")?.value;
  if (description && clean(description)) {
    return truncateText(description, maxLength);
  }

  const tree = unified().use(remarkParse).use(remarkGfm).parse(body) as Root;
  const parts: string[] = [];
  let length = 0;
  for (const node of tree.children) {
    const text = blockText(node);
    if (!text) {
      continue;
    }
    parts.push(text);
    length += text.length;
    if (length >= maxLength) {
      break;
    }
  }
  if (parts.length > 0) {
    return truncateText(parts.join(" "), maxLength);
  }

  const headings = tree.children
    .filter((node) => node.type === "heading" && node.depth > 1)
    .map((node) => clean(toString(node)))
    .filter(Boolean);
  return headings.length > 0 ? truncateText(headings.join(" · "), maxLength) : undefined;
}
