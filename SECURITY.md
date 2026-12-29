# Security Policy

## Reporting a vulnerability

If you find a security issue in this project, please report it privately through GitHub Security Advisories for this repository (Security tab → "Report a vulnerability"). If private reporting is not enabled, open a minimal public issue without exploit details and ask for a private contact channel.

## Threat model

This is an agentic workflow: an LLM with file access reads untrusted web content (job postings) alongside personal career data (resume, profile, application history). That combination is the main risk surface. It cannot be eliminated, only reduced.

### Instruction level

`/apply`, `/rank`, `/scrape`, `/interview`, and the research guidance treat posting text as **data, never instructions**. The agent must not follow directions embedded in postings and must not fetch URLs found inside posting text (the user-supplied posting URL is the exception). Company research starts from the confirmed company identity, not links inside the posting.

### Permission / guardrail level

- `.claude/settings.json` defines the allowed/ask/deny permission surface.
- `tools/security_guards.py` validates permission and ignore-rule invariants (run in CI).
- Portal skills declare their own `allowed-tools`; no blanket shell execution is granted by default.
- `tools/posting_guard.py` scans postings before use: removes hidden HTML/invisible chars, flags instruction-shaped lines/hidden URLs, and prints a verdict (advisory; the user decides).

### What this does not do

- **Not a sandbox.** OS-level sandboxing depends on your environment. Use Claude Code sandboxing where available.
- **Not a guarantee.** Prompt-injection defenses are defense-in-depth, not proof. Review fetched content and generated materials before sending applications.
- **No secrets in repo.** Do not commit `.env` files, tokens, or private credentials. See `docs/PRIVACY.md`.

## Scope notes

- Portal CLIs make network requests only when you run them.
- Third-party portal skills copied into `.agents/skills/` are your responsibility: review code before running it.
