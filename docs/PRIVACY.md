# Privacy

This workspace is designed to handle sensitive personal career data. Keep it safe.

## Treat as private (do not publish)

- `documents/` contents (resume variants, LinkedIn exports, diplomas, references, application archives)
- `job_search_tracker.csv` and any generated reports containing real application history
- `.env` files, API keys, tokens, cookies, browser sessions
- `company_research/` (may contain notes tied to your pipeline)

## Recommended setup

- Use a **private** GitHub repository for your real job search.
- If you publish a fork/template, remove personal documents and history first.
- Review `git status` before every commit; never commit secrets.

## What is safe to keep public

- Workflow/command/skill definitions
- Generic tools and tests
- Example templates (with placeholder data)
- Documentation

## Before making this repo public

1. Remove or replace personal files in `documents/`, `cv/`, `cover_letters/`, and `job_search_tracker.csv`.
2. Rotate any tokens that may have been used locally.
3. Verify `.gitignore` covers private artifacts.
4. Run `python tools/security_guards.py`.
