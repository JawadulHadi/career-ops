# Customization

## Profile

- Update `CLAUDE.md` and `.claude/skills/job-application-assistant/01-candidate-profile.md` when your resume changes.
- Keep `07-interview-prep.md` STAR stories aligned with real work.

## Search queries

- Edit `.claude/skills/job-scraper/search-queries.md` or run `/setup --section search`.

## Templates

- CV template: `cv/` (moderncv). Example: `cv/main_example.tex`.
- Cover letter: `cover_letters/` (`cover.cls` + `OpenFonts/`).
- Register custom templates with `/add-template`.

## Portals

- Copy reviewed portal skills into `.agents/skills/`.
- Install CLI deps with `python tools/install_portal_clis.py`.
- Scaffold a new portal with `/add-portal`.

## CI

- `.github/workflows/ci.yml` runs tests + guards.
- `release.yml` creates releases on `v*` tags.
- `pages.yml` publishes `docs/`.
