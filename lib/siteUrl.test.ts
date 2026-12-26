import { describe, expect, it } from "vitest";
import { siteUrlFrom } from "@/lib/siteUrl";

describe("siteUrlFrom", () => {
  it("prefers the forwarded host and scheme", () => {
    const headers = new Headers({ host: "internal:3000", "x-forwarded-host": "md.example.com", "x-forwarded-proto": "https" });
    expect(siteUrlFrom(headers)).toBe("https://md.example.com");
  });

  it("uses http for localhost and https otherwise", () => {
    expect(siteUrlFrom(new Headers({ host: "localhost:3000" }))).toBe("http://localhost:3000");
    expect(siteUrlFrom(new Headers({ host: "md.example.com" }))).toBe("https://md.example.com");
  });
});
