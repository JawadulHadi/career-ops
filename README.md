# career-ops

![career-ops banner](assets/banner.svg)

An open-source, AI-powered job search and application workspace template. It gives coding agents (Claude Code / OpenCode-compatible workflows) a structured system for profile-driven job discovery, evaluation, tailored applications, interview prep, and outcome tracking.

## What this project implements

- **Profile-driven source of truth**: candidate data lives in `CLAUDE.md` and `.claude/skills/job-application-assistant/` (profile, writing style, evaluation, templates, interview prep).
- **Command workflows**: `/setup`, `/scrape`, `/rank`, `/apply`, `/interview`, `/outcome`, `/upskill`, plus helper commands under `.claude/commands/`.
- **Application generation pipeline**: posting intake -> integrity gate (`tools/posting_guard.py`) -> fit evaluation -> tailored LaTeX CV/cover letter -> review/revision -> compile/verify (`lualatex`/`xelatex`, `tools/verify_pdf.py`).
- **Job search/ranking state**: portal skill discovery under `.agents/skills/`, scrape/rank state tools (`tools/scrape_state.py`, `tools/rank_state.py`, `tools/job_key.py`).
- **Safety guardrails**: permission/ignore/skill tool checks (`tools/security_guards.py`), skill linting (`tools/lint_skills.py`), and posting prompt-injection scanning.
- **Artifacts**: LaTeX CV/cover-letter templates (`cv/`, `cover_letters/`), tracker (`job_search_tracker.csv`), docs (`docs/`), and CI workflows (`.github/workflows/`).

## Quick start

### 1. Fork and clone

```bash
gh repo fork <your-org>/career-ops --clone=true
cd career_ops
```

Or clone directly:

```bash
git clone https://github.com/<your-org>/career-ops.git
cd career_ops
```

Privacy note: a GitHub fork is public by default. `/setup` writes personal data into tracked files (profile, CV, cover letters), so for a real job search use a private copy and do not commit personal documents, exports, or secrets. See section 8 in [SETUP.md](SETUP.md) and [docs/PRIVACY.md](docs/PRIVACY.md).

### 2. Install prerequisites

| Tool | Why |
| --- | --- |
| Claude Code (or compatible agent) | Runs the commands/skills workflow |
| Python 3.10+ | Runs tools in `tools/` and tests |
| Bun | Optional, only for portal search CLIs |
| LaTeX (`lualatex` + `xelatex`) | Compiles CV and cover letter PDFs |
| pypdf (optional) | PDF text-layer/ATS checks |

```bash
python -m pip install --upgrade pip
python -m pip install pypdf pytest
```

### 3. Add your profile

1. Place your resume at `documents/cv/` (PDF/DOCX/TXT) and any supporting docs under `documents/`.
2. Start your agent in this repo and run `/setup`.

## Commands

| Command | Purpose |
| --- | --- |
| `/setup` | Build or refresh profile from documents / CV / interview |
| `/scrape` | Search job portals for matching roles |
| `/rank` | Batch-score scraped postings into a ranked shortlist |
| `/apply <url-or-text>` | Evaluate fit, draft/review/compile tailored CV + cover letter |
| `/interview` | Stage-specific prep pack + mock interview |
| `/outcome` | Record result, archive materials, draft follow-ups |
| `/gmail-sync` | Propose status updates from Gmail (connector required) |
| `/notion-sync` | Publish read-only pipeline view to Notion (MCP required) |
| `/html-report` | Generate an offline HTML dashboard |
| `/expand` | Enrich profile from linked public sources |
| `/upskill` | Map skill gaps and build a learning plan |
| `/add-template` | Register a custom CV/cover-letter template |
| `/add-portal` | Scaffold a job-board search skill |
| `/reset` | Wipe profile or documents data (with confirmation) |

## Repository structure

```text
career-ops/
├── CLAUDE.md                        # Candidate profile + workflow rules
├── AGENTS.md                        # Agent working rules
├── .claude/commands/                # Slash-command workflows
├── .claude/skills/                  # Application, scraper, upskill skills
├── .agents/skills/                  # Optional portal search CLIs
├── cv/                              # CV templates / generated CVs
├── cover_letters/                   # Cover letter templates / generated letters
├── documents/                       # Source documents (local/private)
├── tools/                           # Python utilities (guards, verify, state)
├── tests/                           # Pytest suite
├── docs/                            # Project docs
└── .github/workflows/               # CI/CD
```

## Development

```bash
python -m pytest -q
python tools/lint_skills.py
python tools/security_guards.py
```

## License

MIT. See [LICENSE](LICENSE).
