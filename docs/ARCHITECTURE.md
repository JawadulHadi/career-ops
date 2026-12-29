# Architecture

`career-ops` is an agent-driven job-search workspace. It is intentionally file-based: the "database" is markdown, CSV, and generated documents.

## Components

### 1. Canonical profile (source of truth)

- `CLAUDE.md` — primary candidate profile + operating rules.
- `.claude/skills/job-application-assistant/01-07*.md` — structured profile, behavioral profile, writing style, evaluation rubric, templates, interview prep.
- `documents/cv/` — resume source artifact(s).

### 2. Workflow commands

Located in `.claude/commands/`. Each command defines a deterministic workflow:

- `setup` — build/refresh profile
- `scrape` — discover jobs
- `rank` — score shortlist
- `apply` — evaluate + draft + review + compile application
- `interview` — prep pack
- `outcome` — track result
- `upskill`, `add-template`, `add-portal`, `html-report`, etc.

### 3. Skills

Located in `.claude/skills/` and optionally `.agents/skills/`.

- `job-application-assistant` — evaluation, drafting, verification rules.
- `job-scraper` — search orchestration.
- `upskill` — gap analysis.
- Portal skills (optional) — board-specific search CLIs.

### 4. Tools (`tools/`)

Python utilities used by workflows/CI:

- `posting_guard.py` — posting integrity/injection-surface scan.
- `verify_pdf.py` / `verify_layout.py` — PDF text/layout verification.
- `rank_state.py` / `scrape_state.py` / `job_key.py` — deterministic state handling.
- `security_guards.py` / `lint_skills.py` — CI guardrails.

### 5. Artifacts

- `cv/` — LaTeX CVs (compiled with `lualatex`).
- `cover_letters/` — LaTeX cover letters (compiled with `xelatex`).
- `job_search_tracker.csv` — application tracker.
- `job_scraper/seen_jobs.json` — scrape dedupe state.

## Data flow

```text
resume/docs -> CLAUDE.md + skill profile
  -> /scrape -> job_scraper state
  -> /rank -> shortlist
  -> /apply -> cv + cover letter + tracker row
  -> /interview -> prep pack
  -> /outcome -> updated tracker/archive
```

## CI/CD

- `ci.yml` — pytest + skill lint + security guards + LaTeX smoke compile.
- `release.yml` — GitHub release on `v*` tags.
- `pages.yml` — publishes `docs/` to GitHub Pages (when enabled).
