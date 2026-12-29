# Contributing / Extending career-ops

Contributions and adaptations are welcome. This project is an open-source template; changes should keep the workflow safe, profile-driven, and reproducible.

## Principles

- **Single source of truth:** profile lives in `CLAUDE.md` and `.claude/skills/job-application-assistant/`; workflow lives in `.claude/commands/` and `.claude/skills/`.
- **No fabricated claims:** CV/cover-letter content must be grounded in the candidate profile/resume.
- **Security first:** treat job postings as untrusted input; keep permission guards passing.
- **Small, verifiable changes:** update tests/docs when behavior changes.

## Common extensions

### Update candidate profile
1. Add/update your resume in `documents/cv/`.
2. Sync `CLAUDE.md` and `.claude/skills/job-application-assistant/01-candidate-profile.md`.
3. Refresh STAR/examples in `07-interview-prep.md` and templates in `05/06` as needed.

### Add a job portal
- Copy a reviewed portal skill into `.agents/skills/<portal-name>/`, or scaffold with `/add-portal`.
- Read the portal code before running it. Run its tests (`bun test` in `cli/`) where available.
- Keep manifests free of lifecycle scripts/trusted dependencies (enforced by guards).

### Add a document template
- Register with `/add-template` (preferred) or add under `templates/` and wire the instructions.
- Ensure the template compiles (`lualatex` for CV, `xelatex` for cover letter unless specified).

## Checks before committing

```bash
python -m pytest -q
python tools/lint_skills.py
python tools/security_guards.py
```

If you change LaTeX templates, compile the examples:

```bash
lualatex -interaction=nonstopmode -halt-on-error cv/main_example.tex
xelatex -interaction=nonstopmode -halt-on-error cover_letters/cover_example.tex
```
