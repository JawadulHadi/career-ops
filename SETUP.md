# Setup Guide — career-ops

## 1. Prerequisites

- **Python 3.10+** — runs tools in `tools/` and tests.
- **Claude Code** (or a compatible agent runtime) — runs the `/setup`, `/apply`, `/scrape` etc. workflows.
- **LaTeX** with `lualatex` and `xelatex` — required to compile CV/cover-letter PDFs.
  - Windows: [MiKTeX](https://miktex.org/) (basic install is enough).
  - macOS: [TinyTeX](https://yihui.org/tinytex/) or MacTeX.
  - Linux: TinyTeX or TeX Live.
- **Bun** (optional) — only needed for job-portal CLIs copied into `.agents/skills/`.
- **pypdf** (optional) — enables ATS/text-layer verification: `pip install pypdf`.

## 2. Fork and clone

If you want your own copy on GitHub, fork first:

```bash
gh repo fork <your-org>/career-ops --clone=true
cd career_ops
```

Or clone directly:

```bash
git clone https://github.com/<your-org>/career-ops.git
cd career_ops
```

> Privacy note: a GitHub fork is public by default. `/setup` writes personal data into tracked files (profile, CV, cover letters), so for a real job search use a private copy and do not commit personal documents, exports, or secrets. See section 8 below and `docs/PRIVACY.md`.

## 3. Install Python deps

```bash
python -m pip install --upgrade pip
python -m pip install pypdf pytest
```

## 4. Verify tools

```bash
python -m pytest -q
python tools/lint_skills.py
python tools/security_guards.py
```

## 5. LaTeX check

```bash
lualatex -interaction=nonstopmode -halt-on-error cv/main_example.tex
xelatex -interaction=nonstopmode -halt-on-error cover_letters/cover_example.tex
```

If packages are missing, install them via your TeX package manager (MiKTeX will prompt; TinyTeX: `tlmgr install <pkg>`).

## 6. Profile setup

1. Place/update your resume at `documents/cv/` (and optionally LinkedIn export, diplomas, references under `documents/`).
2. Start your agent in this repo and run `/setup`.

The profile source of truth is:
- `CLAUDE.md`
- `.claude/skills/job-application-assistant/01-candidate-profile.md` (and related skill files)

## 7. Job portal CLIs (optional)

No portal CLIs are shipped by default. To add one:

```text
/add-portal
```

Or copy a reviewed portal skill into `.agents/skills/` and install its CLI deps:

```bash
python tools/install_portal_clis.py --dry-run
python tools/install_portal_clis.py
```

Review third-party portal code before running it.

## 8. Keep your working copy private (recommended)

If you forked a public template for a real job search, make your working repo private before running /setup or adding documents:

`ash
gh repo create <your-private-repo> --private --source=. --remote=origin --push
`

This keeps your personal data (profile, CVs, applications) out of a public fork.

## 9. CI/CD (GitHub)

The repo includes GitHub Actions workflows under `.github/workflows/`:
- **ci.yml** — runs tests/guards on push and PR.
- **release.yml** — creates a GitHub release on version tags (`v*`).
- **pages.yml** — publishes the `docs/` site to GitHub Pages (enable Pages in repo settings, source: GitHub Actions).

## 10. Privacy

Before making the repo public, confirm no personal exports/secrets are tracked. See section 8 below and `docs/PRIVACY.md`.




