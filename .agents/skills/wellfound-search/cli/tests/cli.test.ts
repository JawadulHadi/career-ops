import { describe, it, expect } from "bun:test"
import { runCLI, parseJSON, type CLIResult } from "./helpers.js"

// All tests use the no-network preload (default in runCLI) so no outbound
// requests are made. Tests that require live fixture data go in
// cli-fixture.test.ts via runSearchFixture().

describe("CLI — arg validation", () => {
  it("exits 1 with no args", async () => {
    const r = await runCLI([])
    expect(r.exitCode).toBe(1)
  })

  it("prints help and exits 0 with --help", async () => {
    const r = await runCLI(["--help"])
    expect(r.exitCode).toBe(0)
    expect(r.stdout).toContain("wellfound-cli")
  })

  it("exits 1 with unknown command", async () => {
    const r = await runCLI(["bogus"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_CMD")
  })

  it("exits 1 with unknown flag on search", async () => {
    const r = await runCLI(["search", "--xyz", "foo"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("UNKNOWN_FLAG")
  })

  it("exits 1 when --query is empty", async () => {
    const r = await runCLI(["search", "--query", ""])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })

  it("exits 1 when --format is invalid for search", async () => {
    const r = await runCLI(["search", "-q", "backend", "--format", "xml"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })

  it("exits 1 when --format is invalid for detail", async () => {
    const r = await runCLI(["detail", "12345", "--format", "table"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })

  it("exits 1 when detail has no id", async () => {
    const r = await runCLI(["detail"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("NO_ID")
  })

  it("exits 1 when --jobage is not a whole number", async () => {
    const r = await runCLI(["search", "-q", "backend", "--jobage", "0.5"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })

  it("exits 1 when --page is zero", async () => {
    const r = await runCLI(["search", "-q", "backend", "--page", "0"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })

  it("exits 1 when --limit is not a number", async () => {
    const r = await runCLI(["search", "-q", "backend", "--limit", "abc"])
    expect(r.exitCode).toBe(1)
    const err = JSON.parse(r.stderr)
    expect(err.code).toBe("BAD_ARG")
  })
})

describe("helpers — queryToSlug", () => {
  // Import helpers directly for unit testing without spawning the full CLI
  const importHelpers = () => import("../src/helpers.js")

  it("maps NestJS to backend-engineer", async () => {
    const { queryToSlug } = await importHelpers()
    expect(queryToSlug("NestJS")).toBe("backend-engineer")
  })

  it("maps nodejs to backend-engineer", async () => {
    const { queryToSlug } = await importHelpers()
    expect(queryToSlug("Node.js TypeScript")).toBe("backend-engineer")
  })

  it("maps fullstack to full-stack-engineer", async () => {
    const { queryToSlug } = await importHelpers()
    expect(queryToSlug("fullstack developer")).toBe("full-stack-engineer")
  })

  it("maps machine learning to machine-learning-engineer", async () => {
    const { queryToSlug } = await importHelpers()
    expect(queryToSlug("machine learning LLM")).toBe("machine-learning-engineer")
  })

  it("falls back to software-engineer for unknown queries", async () => {
    const { queryToSlug } = await importHelpers()
    expect(queryToSlug("COBOL mainframe")).toBe("software-engineer")
  })
})

describe("helpers — parseRelativeDate", () => {
  const importHelpers = () => import("../src/helpers.js")

  it("parses 'today' to today's ISO date", async () => {
    const { parseRelativeDate } = await importHelpers()
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const expected = today.toISOString().slice(0, 10)
    expect(parseRelativeDate("today")).toBe(expected)
  })

  it("parses '3 days ago'", async () => {
    const { parseRelativeDate } = await importHelpers()
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - 3)
    expect(parseRelativeDate("3 days ago")).toBe(d.toISOString().slice(0, 10))
  })

  it("returns null for unrecognized text", async () => {
    const { parseRelativeDate } = await importHelpers()
    expect(parseRelativeDate("last quarter")).toBeNull()
  })
})

describe("helpers — normalizeInput (detail)", () => {
  const importDetail = () => import("../src/commands/detail.js")

  it("accepts a bare numeric ID", async () => {
    const { normalizeInput } = await importDetail()
    expect(normalizeInput("4748527")).toBe("https://wellfound.com/jobs/4748527")
  })

  it("accepts a full wellfound.com URL", async () => {
    const { normalizeInput } = await importDetail()
    const url = "https://wellfound.com/jobs/4748527-backend-lead"
    expect(normalizeInput(url)).toBe(url)
  })

  it("accepts a bare slug", async () => {
    const { normalizeInput } = await importDetail()
    expect(normalizeInput("4748527-backend-lead")).toBe("https://wellfound.com/jobs/4748527-backend-lead")
  })

  it("rejects a non-Wellfound URL", async () => {
    const { normalizeInput } = await importDetail()
    expect(normalizeInput("https://linkedin.com/jobs/view/123456")).toBeNull()
  })

  it("rejects plain text", async () => {
    const { normalizeInput } = await importDetail()
    expect(normalizeInput("not a valid id")).toBeNull()
  })
})

describe("helpers — parseJobCards", () => {
  const importHelpers = () => import("../src/helpers.js")

  it("returns empty array for empty HTML", async () => {
    const { parseJobCards } = await importHelpers()
    expect(parseJobCards("")).toEqual([])
  })

  it("extracts a card from minimal HTML", async () => {
    const { parseJobCards } = await importHelpers()
    // Real Wellfound structure: company h2 precedes job link; title is link text
    const html = `
      <div>
        <a class="text-neutral-1000 hover:underline" href="/company/acmecorp">
          <h2 class="inline text-md font-semibold">AcmeCorp</h2>
        </a>
        <a class="mr-2 text-sm font-semibold text-brand-burgandy hover:underline" href="/jobs/9876543-senior-backend-engineer">Senior Backend Engineer</a>
        <span class="pl-1 text-xs">Remote</span>
        <span class="text-xs lowercase text-dark-a md:hidden">today</span>
      </div>
    `
    const cards = parseJobCards(html)
    expect(cards.length).toBe(1)
    expect(cards[0].id).toBe("9876543")
    expect(cards[0].title).toBe("Senior Backend Engineer")
    expect(cards[0].company).toBe("AcmeCorp")
    expect(cards[0].url).toBe("https://wellfound.com/jobs/9876543-senior-backend-engineer")
  })

  it("handles malformed cards without crashing", async () => {
    const { parseJobCards } = await importHelpers()
    // /jobs/ with no id won't match the >=4-digit id regex; valid cards still parse
    const html = `
      <a href="/company/acme"><h2 class="inline text-md font-semibold">Acme</h2></a>
      <a href="/jobs/1111111-good-job">Good Job</a>
      <a href="/jobs/">no-id-card</a>
      <a href="/company/beta"><h2 class="inline text-md font-semibold">Beta</h2></a>
      <a href="/jobs/2222222-another-job">Another Job</a>
    `
    const cards = parseJobCards(html)
    expect(cards.length).toBe(2)
    expect(cards[0].id).toBe("1111111")
    expect(cards[1].id).toBe("2222222")
  })

  it("deduplicates repeated card IDs", async () => {
    const { parseJobCards } = await importHelpers()
    const html = `
      <a href="/company/acme"><h2 class="inline text-md font-semibold">Acme</h2></a>
      <a href="/jobs/5555555-job">Job</a>
      <a href="/jobs/5555555-job">Job</a>
    `
    const cards = parseJobCards(html)
    expect(cards.length).toBe(1)
  })
})
