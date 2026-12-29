# Setup

## Prerequisites

- Python 3.10+
- Claude Code (or a compatible agent runtime)
- LaTeX with `lualatex` and `xelatex`
- Bun (optional, for portal CLIs)
- `pypdf` (optional, for PDF text checks)

## Install

```bash
git clone https://github.com/<your-org>/career-ops.git
cd career-ops
python -m pip install --upgrade pip
python -m pip install pypdf pytest
```

## Verify

```bash
python -m pytest -q
python tools/lint_skills.py
python tools/security_guards.py
```

## Profile setup

1. Place your resume in `documents/cv/`.
2. Run `/setup` in your agent.
3. Review generated profile files in `CLAUDE.md` and `.claude/skills/job-application-assistant/`.
