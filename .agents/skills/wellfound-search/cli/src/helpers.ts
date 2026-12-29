// Data source: Wellfound (formerly AngelList Talent) public server-rendered pages.
// Search: /role/r/<slug>?page=N — no auth, server-rendered HTML.
// Detail: /jobs/<id>-<slug> — no auth, server-rendered HTML.
// Parsing uses chunked regex for resilience; a malformed card cannot break others.

export const BASE_URL = "https://wellfound.com"

export function writeError(error: string, code: string): void {
  process.stderr.write(JSON.stringify({ error, code }) + "\n")
}

const UA = "Mozilla/5.0 (compatible; wellfound-search-cli/1.0)"

/** Fetch HTML with exponential backoff on 429/5xx. Returns "" on a 404. */
export async function htmlFetch(url: string): Promise<string> {
  const maxRetries = 6
  let delay = 500
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, {
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    })
    if (response.status === 429 || response.status >= 500) {
      if (attempt === maxRetries) {
        throw new Error(`Request failed: ${response.status} ${response.statusText}`)
      }
      const jitter = Math.floor(Math.random() * 500)
      await new Promise((r) => setTimeout(r, delay + jitter))
      delay = Math.min(delay * 2, 8000)
      continue
    }
    if (response.status === 404) return ""
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`)
    }
    return response.text()
  }
  throw new Error("Request failed after max retries")
}

export interface JobCard {
  id: string
  title: string
  company: string | null
  companyUrl: string | null
  location: string | null
  date: string | null
  url: string
}

export interface JobDetail extends JobCard {
  description: string | null
  employmentType: string | null
  salary: string | null
  companySize: string | null
  isActive: boolean
}

/**
 * Map a free-text query to the nearest Wellfound role slug.
 * Wellfound is indexed by role category, not free-text keyword.
 */
export function queryToSlug(query: string): string {
  const q = query.toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim()
  if (/\b(nestjs|nest\.js|node|nodejs|node\.js|express|typescript|hapi|fastify|backend|back-end|back end)\b/.test(q)) return "backend-engineer"
  if (/\b(full.?stack|fullstack)\b/.test(q)) return "full-stack-engineer"
  if (/\b(react|vue|angular|frontend|front-end|front end|javascript|svelte|html|css)\b/.test(q)) return "frontend-engineer"
  if (/\b(devops|sre|site reliability|infrastructure|kubernetes|k8s|docker|terraform|ansible|ci\/?cd|platform eng)\b/.test(q)) return "devops-engineer"
  if (/\b(data engineer|data pipeline|etl|spark|airflow|dbt|hadoop|kafka)\b/.test(q)) return "data-engineer"
  if (/\b(ml|machine.?learning|deep.?learning|llm|nlp|ai engineer|artificial intelligence|pytorch|tensorflow|hugging)\b/.test(q)) return "machine-learning-engineer"
  if (/\b(python|django|fastapi|flask|celery)\b/.test(q)) return "python-developer"
  if (/\b(ios|swift|swiftui|objective.?c)\b/.test(q)) return "ios-engineer"
  if (/\b(android|kotlin|jetpack)\b/.test(q)) return "android-engineer"
  if (/\b(mobile|react.?native|flutter|xamarin)\b/.test(q)) return "mobile-engineer"
  if (/\b(security|appsec|infosec|penetration|pentest|cybersec)\b/.test(q)) return "security-engineer"
  if (/\b(blockchain|web3|solidity|smart.?contract|defi|nft|crypto)\b/.test(q)) return "blockchain-engineer"
  if (/\b(embedded|firmware|rtos|fpga|c\+\+|systems)\b/.test(q)) return "software-engineer"
  // Generic fallback
  return "software-engineer"
}

/**
 * Build the search URL for a given query and page.
 * Uses /role/r/<slug>?page=N — allowed by robots.txt (not /*?role=*).
 */
export function buildSearchUrl(query: string | undefined, page: number): string {
  const slug = query ? queryToSlug(query) : "software-engineer"
  return `${BASE_URL}/role/r/${slug}?page=${page}`
}

/**
 * Parse a relative date string from Wellfound into an ISO date string.
 * Wellfound only shows relative dates, not absolute timestamps.
 */
export function parseRelativeDate(text: string): string | null {
  const t = text.toLowerCase().trim()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (t === "today" || t === "just now") return today.toISOString().slice(0, 10)
  if (t === "yesterday") {
    const d = new Date(today)
    d.setDate(d.getDate() - 1)
    return d.toISOString().slice(0, 10)
  }
  const days = t.match(/^(\d+)\s+days?\s+ago$/)
  if (days) {
    const d = new Date(today)
    d.setDate(d.getDate() - parseInt(days[1], 10))
    return d.toISOString().slice(0, 10)
  }
  const weeks = t.match(/^(\d+)\s+weeks?\s+ago$/)
  if (weeks) {
    const d = new Date(today)
    d.setDate(d.getDate() - parseInt(weeks[1], 10) * 7)
    return d.toISOString().slice(0, 10)
  }
  const months = t.match(/^(\d+)\s+months?\s+ago$/)
  if (months) {
    const d = new Date(today)
    d.setMonth(d.getMonth() - parseInt(months[1], 10))
    return d.toISOString().slice(0, 10)
  }
  return null
}

/**
 * Extract the inner HTML of a <div> identified by a CSS class name, correctly
 * handling nested <div> elements by tracking tag depth.
 */
export function extractDivContent(html: string, className: string): string | null {
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const openRe = new RegExp(`<div[^>]*class="[^"]*${escaped}[^"]*"[^>]*>`, "i")
  const open = openRe.exec(html)
  if (!open) return null

  let i = open.index + open[0].length
  let depth = 1

  while (depth > 0 && i < html.length) {
    const nextOpen = html.indexOf("<div", i)
    const nextClose = html.indexOf("</div>", i)

    if (nextClose === -1) return null

    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++
      i = nextOpen + 4
    } else {
      depth--
      i = nextClose + 6
    }
  }

  return html.slice(open.index + open[0].length, i - 6)
}

function numericEntity(cp: number): string {
  return cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ""
}

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => numericEntity(parseInt(dec, 10)))
    .replace(/&#[xX]([0-9a-fA-F]+);/g, (_, hex) => numericEntity(parseInt(hex, 16)))
    .replace(/&nbsp;/g, " ")
}

const INVISIBLE_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F­​-\u200F\u202A-\u202E⁠-⁯﻿￹-￻\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/gu

export function stripInvisible<T>(value: T): T {
  if (typeof value === "string") return value.replace(INVISIBLE_CHARS, "") as T
  if (Array.isArray(value)) return value.map(stripInvisible) as T
  if (value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, stripInvisible(v)])) as T
  }
  return value
}

const ATTRS = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*`
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"])

function isHiddenTag(attrs: string): boolean {
  for (const m of attrs.matchAll(/([^\s"'=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    const name = m[1].toLowerCase()
    const value = m[2] ?? m[3] ?? m[4] ?? ""
    if (name === "hidden") return true
    if (name === "style" && /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|mso-hide\s*:\s*all)\b/i.test(value)) {
      return true
    }
  }
  return false
}

export function visibleHtml(html: string): string {
  const src = html
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "")
  const open = new RegExp(`<([a-zA-Z][a-zA-Z0-9-]*)(\\s${ATTRS})?>`, "g")
  const kept: string[] = []
  let from = 0
  let m: RegExpExecArray | null
  while ((m = open.exec(src)) !== null) {
    if (!m[2] || !isHiddenTag(m[2])) continue
    const tag = m[1].toLowerCase()
    let end = open.lastIndex
    if (!VOID_TAGS.has(tag)) {
      const same = new RegExp(`<(/?)([a-zA-Z][a-zA-Z0-9-]*)${ATTRS}>`, "g")
      same.lastIndex = end
      end = src.length
      let depth = 1
      let s: RegExpExecArray | null
      while ((s = same.exec(src)) !== null) {
        if (s[2].toLowerCase() !== tag) continue
        if (s[1]) depth--
        else depth++
        if (depth === 0) {
          end = same.lastIndex
          break
        }
      }
    }
    kept.push(src.slice(from, m.index))
    from = end
    open.lastIndex = end
  }
  kept.push(src.slice(from))
  return kept.join("")
}

function stripTags(html: string): string {
  return visibleHtml(html).replace(new RegExp(`<${ATTRS}>`, "g"), " ").replace(/\s+/g, " ").trim()
}

function clean(html: string): string {
  return decodeHtmlEntities(stripTags(html))
}

/**
 * Parse job cards from a Wellfound role-search results page.
 *
 * Page structure: companies are listed as card groups.  Each group has a
 * company header (<a href="/company/SLUG"><h2>Name</h2></a>) followed by
 * one or more job rows (<a href="/jobs/ID-slug">Title</a> + metadata spans).
 *
 * Strategy:
 *  1. Find each job link and extract the title from its link text.
 *  2. For company: scan backwards to the nearest preceding company h2.
 *  3. For location: look at the "pl-1 text-xs" spans that follow the job link
 *     (skip salary spans that start with "$" and experience spans that contain
 *     "year" + "exp").
 *  4. For date: find the "text-xs lowercase text-dark-a" span.
 */
export function parseJobCards(html: string): JobCard[] {
  const results: JobCard[] = []
  const seenIds = new Set<string>()

  // Match every job link; the link text is the job title.
  // Pattern: <a class="...text-brand-burgandy..." href="/jobs/ID-slug">Title</a>
  const jobLinkRe = /<a[^>]+href="\/jobs\/(\d{4,})-([a-z0-9-]+)"[^>]*>([^<]+)<\/a>/gi
  let m: RegExpExecArray | null

  while ((m = jobLinkRe.exec(html)) !== null) {
    const id = m[1]
    if (seenIds.has(id)) continue
    seenIds.add(id)

    const slug = m[2]
    const title = decodeHtmlEntities(m[3].trim())
    if (!title) continue

    const url = `${BASE_URL}/jobs/${id}-${slug}`
    const jobIdx = m.index

    // Company: nearest preceding <a href="/company/..."><h2>Name</h2></a>
    let company: string | null = null
    let companyUrl: string | null = null
    const beforeJob = html.slice(0, jobIdx)
    // matchAll returns all occurrences; we want the last one before this job.
    const companyMatches = [...beforeJob.matchAll(
      /href="(\/company\/[^"]+)"[^>]*>\s*<h2[^>]*>([^<]+)<\/h2>/gi
    )]
    if (companyMatches.length > 0) {
      const last = companyMatches[companyMatches.length - 1]
      companyUrl = `${BASE_URL}${last[1]}`
      company = decodeHtmlEntities(last[2].trim()) || null
    }

    // Metadata: scan the 5000 chars after the job link.
    // Wellfound embeds large SVG icons (~1500 chars each) between job link and
    // location/date spans, so 1500 is not enough — location lands ~3200+ chars out.
    const afterJob = html.slice(jobIdx, jobIdx + 5000)

    // Location: "pl-1 text-xs" spans; skip salary ($) and experience ("N years of exp")
    let location: string | null = null
    const metaSpanRe = /<span[^>]+class="[^"]*\bpl-1 text-xs\b[^"]*"[^>]*>([\s\S]*?)<\/span>/gi
    let ms: RegExpExecArray | null
    while ((ms = metaSpanRe.exec(afterJob)) !== null) {
      // Strip HTML comments (<!-- -->) and tags to get plain text
      const raw = ms[1].replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
      if (!raw || raw.startsWith("$")) continue               // salary
      if (/\d+.*(?:year|yr).*(?:exp|experience)/i.test(raw)) continue  // experience
      location = decodeHtmlEntities(raw) || null
      break
    }
    if (!location && /\bremote\b/i.test(afterJob.slice(0, 4000))) location = "Remote"

    // Date: "text-xs lowercase text-dark-a" span (the md:hidden one shown first)
    let date: string | null = null
    const datePat = afterJob.match(
      /<span[^>]+class="[^"]*\btext-xs lowercase text-dark-a\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i
    )
    if (datePat) {
      const raw = datePat[1].replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
      date = parseRelativeDate(raw)
    }
    // Fallback: plain-text date string in the nearby HTML
    if (!date) {
      const fallback = afterJob.match(/(?:today|yesterday|\d+\s+(?:days?|weeks?|months?)\s+ago)/i)
      if (fallback) date = parseRelativeDate(fallback[0])
    }

    results.push({ id, title, company, companyUrl, location, date, url })
  }

  return results
}

/** Parse a single Wellfound job detail page. */
export function parseJobDetail(html: string, idOrUrl: string): JobDetail {
  // Extract ID from URL or bare ID
  const idMatch = idOrUrl.match(/\/jobs\/(\d+)-/) || idOrUrl.match(/^(\d+)$/)
  const id = idMatch ? idMatch[1] : idOrUrl

  // Build canonical URL from ID if we have one
  const urlMatch = idOrUrl.match(/\/jobs\/(\d+-.+?)(?:\?|$)/)
  const url = urlMatch
    ? `${BASE_URL}/jobs/${urlMatch[1]}`
    : id.match(/^\d+$/)
    ? `${BASE_URL}/jobs/${id}`
    : idOrUrl

  // Title: main h1
  let title = "(untitled)"
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  if (h1) {
    const t = clean(h1[1])
    if (t) title = t
  }

  // Company: link to /company/ or /companies/
  let company: string | null = null
  let companyUrl: string | null = null
  const companyMatch = html.match(/href="(\/compan(?:y|ies)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i)
  if (companyMatch) {
    companyUrl = `${BASE_URL}${companyMatch[1]}`
    company = clean(companyMatch[2]) || null
  }

  // Location: look for a span or div containing "Remote", a city, or similar
  let location: string | null = null
  const locPatterns = [
    /(?:location|based\s+in)[^>]*>\s*([^<]{3,80})</i,
    /(Remote(?:\s+\/\s*[A-Za-z,\s]+)?|Worldwide|[A-Z][a-z]+(?:,\s*[A-Z]{2,3})?)\s*(?:<|·|•)/,
  ]
  for (const pat of locPatterns) {
    const m = html.match(pat)
    if (m) {
      location = m[1].trim() || null
      break
    }
  }

  // Employment type
  let employmentType: string | null = null
  const empMatch = html.match(/(?:Full[- ]?Time|Part[- ]?Time|Contract|Freelance|Internship|Co-op)/i)
  if (empMatch) employmentType = empMatch[0]

  // Salary range: "$Xk – $Yk" or similar
  let salary: string | null = null
  const salMatch = html.match(/\$[\d,.]+[kKmM]?\s*[-–—]\s*\$[\d,.]+[kKmM]?(?:\s*\/\s*(?:yr|year|mo|month|hr|hour))?/i)
  if (salMatch) salary = salMatch[0].replace(/\s+/g, " ").trim()

  // Company size
  let companySize: string | null = null
  const sizeMatch = html.match(/(\d+[-–]\d+|\d+\+)\s+(?:employees?|people|team\s+members?)/i)
  if (sizeMatch) companySize = sizeMatch[0]

  // Posted date
  let date: string | null = null
  const datePat = html.match(/(?:today|yesterday|\d+\s+(?:days?|weeks?|months?)\s+ago)/i)
  if (datePat) date = parseRelativeDate(datePat[0])

  // Description: largest prose block
  let description: string | null = null
  const descHtml =
    extractDivContent(html, "job-description") ??
    extractDivContent(html, "description") ??
    extractDivContent(html, "prose") ??
    extractDivContent(html, "content")

  if (descHtml) {
    const withBreaks = visibleHtml(descHtml)
      .replace(/\s+/g, " ")
      .replace(/<\s*br\s*\/?>/gi, "\n")
      .replace(/<\/(p|li|ul|ol|div|h\d)>/gi, "\n")
    description = withBreaks.split("\n").map(clean).join("\n").replace(/\n{3,}/g, "\n\n").trim() || null
  }
  if (!description) {
    // Fallback: strip all tags from the main content area
    const stripped = clean(html).replace(/\s{2,}/g, " ").trim()
    if (stripped.length > 100) description = stripped.slice(0, 3000) + (stripped.length > 3000 ? "…" : "")
  }

  // Closed detection: Wellfound shows "This job is no longer accepting applications"
  const descStart = html.search(/class="(?:job-description|description|prose|content)/i)
  const topSection = descStart === -1 ? html : html.slice(0, descStart)
  const isActive = !/no longer accepting|position.*(?:filled|closed)|job.*(?:filled|expired|closed)/i.test(topSection)

  return {
    id,
    title,
    company,
    companyUrl,
    location,
    date,
    url,
    description,
    employmentType,
    salary,
    companySize,
    isActive,
  }
}
