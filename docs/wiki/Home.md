# career-ops Wiki

career-ops is an open-source, AI-powered job search and application workspace template. It provides a structured, file-based workflow for managing a candidate profile, discovering jobs, evaluating fit, drafting tailored applications, preparing interviews, and tracking outcomes.

## Pages

- [Setup](Setup)
- [Workflow](Workflow)
- [Commands](Commands)
- [Architecture](Architecture)
- [Troubleshooting](Troubleshooting)

## Core implementation

- **Profile source of truth:** `CLAUDE.md` and `.claude/skills/job-application-assistant/`
- **Command specs:** `.claude/commands/`
- **Skills:** `.claude/skills/` and `.agents/skills/`
- **Tools:** `tools/` (Python utilities for guards, verification, and state)
- **Artifacts:** `cv/`, `cover_letters/`, `documents/`, `job_search_tracker.csv`
