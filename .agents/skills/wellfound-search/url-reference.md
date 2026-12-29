# Wellfound URL Reference

Endpoints and parsing notes for the `wellfound-search` CLI.

## Base URL

`https://wellfound.com`

## Search endpoint

```
GET https://wellfound.com/role/r/<role-slug>?page=<n>
```

- Server-rendered HTML (no JSON API backing it)
- `<role-slug>` is a pre-defined Wellfound category path segment (see slug table below)
- `page` is 1-indexed. Omitting it is equivalent to `?page=1`
- Returns ~20 job cards per page
- **robots.txt compliance:** `/role/r/<slug>` paths are **not** disallowed.
  Only `/*?role=*` (query parameter form) is disallowed. Pagination via `?page=N`
  does NOT use a `?role=` param, so it is also allowed.

### Known role slugs (query → slug mapping)

| Query term(s) | Role slug |
|---|---|
| backend, nestjs, node, nodejs, typescript, express | `backend-engineer` |
| full-stack, fullstack, full stack | `full-stack-engineer` |
| frontend, react, vue, angular, javascript | `frontend-engineer` |
| software engineer, software developer, engineer, developer | `software-engineer` |
| devops, sre, infrastructure, kubernetes, docker, ci/cd | `devops-engineer` |
| data, data engineering, pipeline, spark, airflow | `data-engineer` |
| mobile | `mobile-engineer` |
| ios, swift | `ios-engineer` |
| android, kotlin | `android-engineer` |
| ml, machine learning, ai, llm, deep learning, nlp | `machine-learning-engineer` |
| python, django, fastapi, flask | `python-developer` |
| *(fallback)* | `software-engineer` |

### Why path-based, not `?q=`

Wellfound's `?q=NestJS` query parameter returns generic listings not filtered
to that keyword. The `/role/r/<slug>` path is the correct search mechanism —
it returns role-specific results (confirmed: `backend-engineer` returns 952
results for "Remote Backend Engineer Jobs").

## Job card structure

Cards are in server-rendered `<div>` blocks within the main listing. Each card:

```html
<a href="/jobs/<numeric-id>-<title-slug>">
  <h2>Job Title</h2>
</a>
<a href="/company/<company-slug>">Company Name</a>
<!-- Metadata line: location, salary, equity, experience, posted-ago -->
```

Key parsing anchors:
- **Job ID**: numeric prefix in `/jobs/<id>-<slug>` href
- **Job URL**: `/jobs/<id>-<slug>` → full URL `https://wellfound.com/jobs/<id>-<slug>`
- **Title**: text inside heading/link near the job href
- **Company**: `<a href="/company/...">` text, or heading/div near company link
- **Location**: text in metadata area containing "Remote", city name, or "Worldwide"
- **Posted date**: relative text like "today", "yesterday", "2 days ago", "5 days ago"
- **Salary**: `$Xk – $Yk` or similar text in metadata

### Date parsing

Wellfound only shows relative dates, not absolute timestamps:
- `"today"` → today's ISO date
- `"yesterday"` → yesterday's ISO date  
- `"N days ago"` → computed by subtracting N days from today
- `"N weeks ago"` → computed by subtracting N*7 days
- Other text → `null`

## Detail endpoint

```
GET https://wellfound.com/jobs/<numeric-id>-<title-slug>
```

- Server-rendered HTML, HTTP 200, no login required
- **robots.txt compliance:** `/jobs/` paths are **not** disallowed

Detail page content:
- Job title: `<h1>` or main heading
- Company: link to `/company/<slug>`
- Description: main prose block (HTML with paragraphs, lists)
- Location: metadata section
- Employment type: metadata section ("Full-Time", "Contract", etc.)
- Posted date: relative text (same format as card)
- Compensation range: metadata section

## robots.txt summary (checked 2026-11-24)

```
Disallow: /*?role=*       ← query param form — BLOCKED
Disallow: /*?jobSlug=*    ← BLOCKED
Disallow: /*?jobId=*      ← BLOCKED
Disallow: /_jobs/         ← BLOCKED
Disallow: /search         ← BLOCKED
```

Path `/role/r/<slug>` — NOT disallowed (allowed)
Path `/jobs/<id>-<slug>` — NOT disallowed (allowed)
Path `/role/r/<slug>?page=N` — NOT disallowed (pagination via `?page=`, not `?role=`)

## User-Agent

The CLI sends:
```
Mozilla/5.0 (compatible; wellfound-search-cli/1.0)
```

Standard honest UA per the portal-skill contract.
