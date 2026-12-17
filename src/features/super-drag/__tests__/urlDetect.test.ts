import { describe, expect, it } from "vitest"

import { extractUrlFromText } from "../urlDetect"

describe("super-drag urlDetect", () => {
  describe("valid URLs and domains", () => {
    it("accepts explicit http and https URLs", () => {
      expect(extractUrlFromText("https://example.com")).toBe(
        "https://example.com/"
      )
      expect(
        extractUrlFromText("  http://sub.example.org/docs?q=1#top  ")
      ).toBe("http://sub.example.org/docs?q=1#top")
    })

    it("normalizes bare domains with known TLDs or www prefix to https", () => {
      expect(extractUrlFromText("example.com")).toBe("https://example.com/")
      expect(extractUrlFromText("github.com/PlasmoHQ/plasmo")).toBe(
        "https://github.com/PlasmoHQ/plasmo"
      )
      expect(extractUrlFromText("www.my-site.io/pricing?plan=pro")).toBe(
        "https://www.my-site.io/pricing?plan=pro"
      )
      expect(extractUrlFromText("docs.vnexpress.vn/tin-tuc")).toBe(
        "https://docs.vnexpress.vn/tin-tuc"
      )
    })

    it("normalizes localhost and IPv4 addresses with optional ports to http", () => {
      expect(extractUrlFromText("localhost:3000/dashboard")).toBe(
        "http://localhost:3000/dashboard"
      )
      expect(extractUrlFromText("127.0.0.1:8080/api/v1")).toBe(
        "http://127.0.0.1:8080/api/v1"
      )
    })
  })

  describe("non-URL strings rejected safely", () => {
    it("rejects empty strings, whitespace, and multi-word queries", () => {
      expect(extractUrlFromText("")).toBeNull()
      expect(extractUrlFromText("   ")).toBeNull()
      expect(extractUrlFromText("plasmo vitest")).toBeNull()
      expect(extractUrlFromText("https://example.com extra")).toBeNull()
      expect(extractUrlFromText("https://example.com\nnext")).toBeNull()
    })

    it("rejects email addresses", () => {
      expect(extractUrlFromText("user@example.com")).toBeNull()
      expect(extractUrlFromText("admin@localhost")).toBeNull()
    })

    it("rejects code filenames, version strings, and unknown bare TLDs", () => {
      expect(extractUrlFromText("logic.ts")).toBeNull()
      expect(extractUrlFromText("main.py")).toBeNull()
      expect(extractUrlFromText("README.md")).toBeNull()
      expect(extractUrlFromText("package.json")).toBeNull()
      expect(extractUrlFromText("v1.3.0")).toBeNull()
      expect(extractUrlFromText("foo.bar")).toBeNull()
      expect(extractUrlFromText("999.999.999.999")).toBeNull()
    })

    it("rejects non-http schemes such as javascript or mailto", () => {
      expect(extractUrlFromText("javascript:alert(1)")).toBeNull()
      expect(extractUrlFromText("mailto:test@example.com")).toBeNull()
    })
  })
})
