# wellfound-search CLI

Search startup jobs on Wellfound (formerly AngelList Talent). Zero runtime
dependencies — runs anywhere `bun` is installed.

## Install (dev types only)

```bash
cd .agents/skills/wellfound-search/cli && bun install
```

## Usage

```bash
# Search: backend engineer roles, last 14 days
bun run src/cli.ts search -q "backend engineer" --jobage 14 --format table

# Search: NestJS roles
bun run src/cli.ts search -q "NestJS" --jobage 30

# Detail: full job description
bun run src/cli.ts detail 4748527 --format plain
```

See `../SKILL.md` for full flag reference and `../url-reference.md` for the
endpoint documentation.

## Tests

```bash
bun run test        # network-free unit tests
bun run typecheck   # TypeScript type check
```

## Personal use only

Wellfound's Terms of Service restrict automated access beyond personal job
searching. Keep volume low and do not use this commercially.
