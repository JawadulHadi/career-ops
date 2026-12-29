# Setup Guide â€” career-ops

## 1. Prerequisites

- **Python 3.10+** â€” runs tools in `tools/` and tests.
- **Claude Code** (or a compatible agent runtime) â€” runs the `/setup`, `/apply`, `/scrape` etc. workflows.
- **LaTeX** with `lualatex` and `xelatex` â€” required to compile CV/cover-letter PDFs.
  - Windows: [MiKTeX](https://miktex.org/) (basic install is enough).
  - macOS: [TinyTeX](https://yihui.org/tinytex/) or MacTeX.
  - Linux: TinyTeX or TeX Live.
- **Bun** (optional) â€” only needed for job-portal CLIs copied into `.agents/skills/`.
- **pypdf** (optional) â€” enables ATS/text-layer verification: `pip install pypdf`.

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


#### macOS and Linux: TinyTeX

```bash
curl -sL "https://yihui.org/tinytex/install-bin-unix.sh" | sh
TINY_TEX_BIN=""
for p in "$HOME/Library/TinyTeX/bin" "$HOME/.TinyTeX/bin"; do
  if [ -d "$p" ]; then
    TINY_TEX_BIN="$(ls -d "$p"/*/ 2>/dev/null | head -n 1)"
    [ -n "$TINY_TEX_BIN" ] && TINY_TEX_BIN="${TINY_TEX_BIN%/}" && break
  fi
done
if [ -z "$TINY_TEX_BIN" ]; then
  echo "TinyTeX bin directory not found" >&2
  exit 1
fi
export PATH="$TINY_TEX_BIN:$PATH"
RC="$HOME/.bashrc"
case "$(uname -s)" in
  Darwin)
    RC="$HOME/.profile"
    [ -f "$HOME/.bash_login" ] && RC="$HOME/.bash_login"
    [ -f "$HOME/.bash_profile" ] && RC="$HOME/.bash_profile"
    ;;
esac
case "${SHELL:-}" in
  */zsh) RC="$HOME/.zshrc" ;;
esac
[ -n "${ZSH_VERSION:-}" ] && RC="$HOME/.zshrc"
touch "$RC"
LINE="export PATH=\"$TINY_TEX_BIN:\$PATH\""
grep -Fq "$TINY_TEX_BIN" "$RC" || printf '\n%s\n' "$LINE" >> "$RC"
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
- **ci.yml** â€” runs tests/guards on push and PR.
- **release.yml** â€” creates a GitHub release on version tags (`v*`).
- **pages.yml** â€” publishes the `docs/` site to GitHub Pages (enable Pages in repo settings, source: GitHub Actions).

## 10. Privacy

Before making the repo public, confirm no personal exports/secrets are tracked. See section 8 below and `docs/PRIVACY.md`.







