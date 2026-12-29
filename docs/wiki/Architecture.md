# Architecture

## Components

- **Profile layer:** `CLAUDE.md`, `.claude/skills/job-application-assistant/`
- **Workflow layer:** `.claude/commands/`, `.claude/skills/`, `.agents/skills/`
- **Tooling layer:** Python utilities in `tools/`
- **Artifact layer:** `cv/`, `cover_letters/`, `documents/`, `job_search_tracker.csv`
- **Quality layer:** `tests/`, `tools/lint_skills.py`, `tools/security_guards.py`, CI workflows

## Design notes

- File-based state (Markdown/CSV/JSON) for transparency and portability.
- Untrusted job postings are treated as data, not instructions.
- Generated application content must be grounded in profile/resume facts.
