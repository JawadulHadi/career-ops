---
name: wellfound-search
version: 1.0.0
description: >
  Use this skill whenever the user wants to search for jobs at startups or
  tech companies on Wellfound (formerly AngelList Talent). Best for finding
  remote roles at AI-first startups, seed through Series C companies, and
  engineering positions with equity. Trigger phrases: find startup jobs,
  search Wellfound, AngelList jobs, startup engineering roles, remote startup
  jobs, early-stage company jobs, seed stage job, Series A job.
context: fork
enabled: true  # set to false to keep this portal installed but have /scrape skip it
allowed-tools: Bash(bun run .agents/skills/wellfound-search/cli/src/cli.ts *)
---

# Wellfound Search Skill

Search live job listings from Wellfound (formerly AngelList Talent) for startup
and tech company roles â€” particularly strong for **remote AI-first companies**,
equity-paying positions, and seed through growth-stage startups. No authentication,
no API key, **zero runtime dependencies** â€” it runs with just `bun`.

> Wellfound is indexed by role category, not by free-text keyword. The `--query`
> flag maps your search terms to the nearest Wellfound role slug (e.g. `NestJS`
> â†’ `backend-engineer`). See **Query syntax** below.

## âš ï¸ Personal use only

This uses Wellfound's public server-rendered pages. Automated access beyond
personal job searching may conflict with Wellfound's Terms of Service. **Keep
volume low, do not use it commercially or for bulk data collection.** Run it on
your own responsibility.

## When to use this skill

- Search for startup roles in any location or remotely
- Filter by recency (posted today / last N days)
- Get the full description of a specific job listing by ID or URL

## Commands

### Search job listings

```bash
bun run .agents/skills/wellfound-search/cli/src/cli.ts search --query "<role or skill>" [flags]
```

Query syntax: --query <text> maps to a single role/category term (one term per call).

**Query syntax:** --query maps to the nearest Wellfound role slug. Wellfound
indexes by role category rather than by free-text keyword, so a multi-word query
maps to one role slug (e.g. `"NestJS TypeScript"` â†’ `backend-engineer`,
`"fullstack"` â†’ `full-stack-engineer`). Phrase quoting is not applicable (the
query maps to a slug, not a search box); OR is not supported â€” pass one term per
call. Known role slugs include: `backend-engineer`, `full-stack-engineer`,
`nodejs-developer`, `frontend-engineer`, `software-engineer`, `devops-engineer`,
`data-engineer`, `mobile-engineer`, `ios-engineer`, `android-engineer`,
`machine-learning-engineer`, `python-developer`.

Key flags:
- `--query <text>` / `-q <text>` â€” keyword or role that maps to a Wellfound role slug. Recommended.
- `--jobage <days>` â€” posted within N days (client-side filter; Wellfound has no server-side date param). Omit for all.
- `--page <n>` â€” page number (1-indexed, ~20 results per page).
- `--limit <n>` / `-n <n>` â€” cap total results emitted (client-side).
- `--format json|table|plain` â€” default `json`.

### Fetch full job detail

```bash
bun run .agents/skills/wellfound-search/cli/src/cli.ts detail <id|url> [--format json|plain]
```

`id` must be the full `<id>-<slug>` format (e.g. `4748527-backend-lead`) or a
full Wellfound `https://wellfound.com/jobs/<id>-<slug>` URL â€” both are in the
`url` field of `search` JSON output. A bare numeric ID alone will return
NOT_FOUND because Wellfound's job pages require the slug in the URL.
Returns the full description, employment type, company size, and posted date.

## Usage examples

```bash
# Backend engineer roles, last 14 days
bun run .agents/skills/wellfound-search/cli/src/cli.ts search -q "backend engineer" --jobage 14 --format table

# NestJS roles
bun run .agents/skills/wellfound-search/cli/src/cli.ts search -q "NestJS" --jobage 30 --format table

# Full-stack roles, page 2
bun run .agents/skills/wellfound-search/cli/src/cli.ts search -q "full-stack" --page 2 --format json

# AI/ML engineering roles
bun run .agents/skills/wellfound-search/cli/src/cli.ts search -q "machine learning" --limit 10 --format table

# Full details for a specific job (use the slug from search URL, not bare ID)
bun run .agents/skills/wellfound-search/cli/src/cli.ts detail 4748527-backend-lead --format plain
```

## Output formats

| Format | Best for |
|--------|----------|
| `json` | Default â€” programmatic use, passing IDs to `detail` |
| `table` | Quick human-readable scanning |
| `plain` | Reading a single job's full detail (`detail` command) |

All errors are written to **stderr** as `{ "error": "...", "code": "..." }` and
the process exits with code `1`.

## Notes

- Wellfound is role-category indexed, not free-text. The `--query` maps to a
  pre-defined role slug; unknown queries fall back to `software-engineer`.
- There is no server-side date filter. `--jobage` is applied client-side by
  parsing relative dates ("today", "N days ago"). Cards with no parseable date
  are always included.
- Wellfound has no server-side location filter on the `/role/r/` path; the
  results include both remote and on-site roles â€” filter location via the
  posting's `location` field in `/scrape` Step 3.
- Page size is approximately 20 results per page (varies slightly).
- Wellfound may rate-limit; the CLI retries 429/5xx with exponential backoff.
  Keep volume low (see ToS note above).
- For `detail`, pass the `url` field from search JSON (e.g.
  `https://wellfound.com/jobs/4748527-backend-lead`) or the slug portion
  (`4748527-backend-lead`). A bare numeric ID alone returns NOT_FOUND.

