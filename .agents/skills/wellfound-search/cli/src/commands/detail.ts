import { BASE_URL, htmlFetch, parseJobDetail, stripInvisible, writeError } from "../helpers.js"

export interface DetailOpts {
  id: string
  format: "json" | "plain"
}

const WELLFOUND_HOST = /^wellfound\.com$/i

/**
 * Accept a bare numeric job ID or a wellfound.com /jobs/<id>-<slug> URL.
 * Returns the canonical URL to fetch, or null if the input cannot be parsed.
 */
export function normalizeInput(input: string): string | null {
  const trimmed = input.trim()

  // Bare numeric ID
  if (/^\d{4,}$/.test(trimmed)) {
    return `${BASE_URL}/jobs/${trimmed}`
  }

  // Full URL
  const hasScheme = /^https?:\/\//i.test(trimmed)
  if (hasScheme || /^wellfound\.com\//i.test(trimmed)) {
    let parsed: URL
    try {
      parsed = new URL(hasScheme ? trimmed : `https://${trimmed}`)
    } catch {
      return null
    }
    if (!WELLFOUND_HOST.test(parsed.hostname)) return null
    // Accept /jobs/<id>-<slug> or /jobs/<id>
    if (/^\/jobs\/\d/.test(parsed.pathname)) {
      return `${BASE_URL}${parsed.pathname}`
    }
    return null
  }

  // Bare slug like "4748527-backend-lead-solutions-architect"
  if (/^\d+-[a-z0-9-]+$/i.test(trimmed)) {
    return `${BASE_URL}/jobs/${trimmed}`
  }

  return null
}

export async function runDetail(opts: DetailOpts): Promise<number> {
  const fetchUrl = normalizeInput(opts.id)
  if (!fetchUrl) {
    writeError(
      `Could not parse a Wellfound job URL from "${opts.id}". Pass a numeric ID (e.g. 4748527) or a wellfound.com/jobs/... URL.`,
      "BAD_ID",
    )
    return 1
  }

  try {
    const html = await htmlFetch(fetchUrl)
    if (!html) {
      writeError("Job not found", "NOT_FOUND")
      return 1
    }
    const job = stripInvisible(parseJobDetail(html, fetchUrl))

    if (opts.format === "plain") {
      const lines = [
        job.title,
        `${job.company || "—"} · ${job.location || "—"}`,
        "",
        job.employmentType ? `Employment: ${job.employmentType}` : "",
        job.salary ? `Salary: ${job.salary}` : "",
        job.companySize ? `Company size: ${job.companySize}` : "",
        job.date ? `Posted: ${job.date}` : "",
        `Status: ${job.isActive ? "ACTIVE" : "CLOSED / EXPIRED"}`,
        "",
        job.description || "(no description)",
        "",
        `URL: ${job.url}`,
      ].filter((l) => l !== "")
      process.stdout.write(lines.join("\n") + "\n")
    } else {
      process.stdout.write(JSON.stringify(job, null, 2) + "\n")
    }
    return 0
  } catch (e) {
    writeError(e instanceof Error ? e.message : String(e), "DETAIL_FAILED")
    return 1
  }
}
