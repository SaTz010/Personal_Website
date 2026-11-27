import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { researchPaper } from "@/data/research";

describe("public research assets", () => {
  it("ships a real PDF and its preview at the URLs offered to visitors", () => {
    const pdf = readFileSync(`public${researchPaper.href}`);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.subarray(-32).toString()).toContain("%%EOF");
    expect(pdf.byteLength).toBeGreaterThan(100_000);

    const cover = readFileSync(`public${researchPaper.cover}`);
    expect(cover.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  it("gives non-JavaScript visitors and social crawlers the research metadata and PDF", () => {
    const document = new DOMParser().parseFromString(readFileSync("speech-research.html", "utf8"), "text/html");
    expect(document.title).toContain(researchPaper.title);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://sanskart.com.np/speech-research");
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe(`https://sanskart.com.np${researchPaper.cover}`);
    expect(document.querySelector('meta[property="og:description"]')?.getAttribute("content")).toContain("Not peer reviewed");
    expect(document.querySelector("noscript a")?.getAttribute("href")).toBe(researchPaper.href);
    expect(document.querySelector("noscript a")?.getAttribute("download")).toBe(researchPaper.filename);
  });
});
