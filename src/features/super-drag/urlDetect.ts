/**
 * Super Drag - Text-as-URL Detection
 * Detects valid HTTP(S) URLs and bare domain names from highlighted plain text
 * while rejecting code filenames, version numbers, emails, and multi-word queries.
 */

const MAX_URL_TEXT_LENGTH = 2048

const KNOWN_TLDS = new Set([
  "com",
  "org",
  "net",
  "io",
  "dev",
  "app",
  "ai",
  "co",
  "me",
  "tv",
  "gg",
  "edu",
  "gov",
  "info",
  "biz",
  "xyz",
  "tech",
  "cloud",
  "site",
  "online",
  "store",
  "blog",
  "news",
  "page",
  "link",
  "so",
  "to",
  "fm",
  "ly",
  "be",
  "gl",
  "eu",
  "vn",
  "uk",
  "de",
  "fr",
  "jp",
  "kr",
  "cn",
  "tw",
  "au",
  "ca",
  "in",
  "br",
  "nl",
  "es",
  "it",
  "se",
  "ch",
  "sg",
  "hk",
  "id",
  "th",
  "my",
  "ph"
])

const EXPLICIT_HTTP_RE = /^https?:\/\//i
const LOCALHOST_RE = /^localhost(:\d{1,5})?([/?#].*)?$/i
const IPV4_RE = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d{1,5})?([/?#].*)?$/
const BARE_DOMAIN_RE =
  /^([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+)(:\d{1,5})?([/?#].*)?$/

function isValidIpv4(ip: string): boolean {
  const octets = ip.split(".")
  if (octets.length !== 4) return false
  return octets.every((part) => {
    const n = Number(part)
    return /^\d+$/.test(part) && n >= 0 && n <= 255
  })
}

function isValidHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase()
  if (lower === "localhost" || isValidIpv4(lower)) return true
  if (!lower.includes(".") || lower.startsWith(".") || lower.endsWith(".")) {
    return false
  }
  const labels = lower.split(".")
  return labels.every(
    (label) =>
      label.length > 0 &&
      !label.startsWith("-") &&
      !label.endsWith("-") &&
      /^[a-z0-9-]+$/.test(label)
  )
}

function tryParseUrl(candidate: string): string | null {
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null
    }
    if (!isValidHostname(parsed.hostname)) {
      return null
    }
    return parsed.href
  } catch {
    return null
  }
}

/**
 * Extracts and normalizes a navigable HTTP(S) URL from plain selected text,
 * or returns null if the text should be treated as a normal search query.
 */
export function extractUrlFromText(rawText: string): string | null {
  const trimmed = rawText.trim()
  if (!trimmed || trimmed.length > MAX_URL_TEXT_LENGTH) return null
  if (/\s/.test(trimmed)) return null

  const firstSlash = trimmed.indexOf("/")
  const atIndex = trimmed.indexOf("@")
  if (atIndex !== -1 && (firstSlash === -1 || atIndex < firstSlash)) {
    return null
  }

  if (EXPLICIT_HTTP_RE.test(trimmed)) {
    return tryParseUrl(trimmed)
  }

  if (LOCALHOST_RE.test(trimmed)) {
    return tryParseUrl(`http://${trimmed}`)
  }

  const ipv4Match = trimmed.match(IPV4_RE)
  if (ipv4Match && isValidIpv4(ipv4Match[1])) {
    return tryParseUrl(`http://${trimmed}`)
  }

  const domainMatch = trimmed.match(BARE_DOMAIN_RE)
  if (!domainMatch) return null

  const host = domainMatch[1].toLowerCase()
  const labels = host.split(".")
  const tld = labels[labels.length - 1]
  if (!/^[a-z]{2,}$/.test(tld)) return null

  if (!host.startsWith("www.") && !KNOWN_TLDS.has(tld)) {
    return null
  }

  return tryParseUrl(`https://${trimmed}`)
}
