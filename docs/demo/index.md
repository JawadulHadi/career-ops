# Demo (Sample Output)

This page shows what career-ops produces. The data below is **fictional sample data**.

## Sample pipeline snapshot

| Company | Role | Fit | Status | Next step |
| --- | --- | ---: | --- | --- |
| Example Labs | Senior Backend Engineer | 86/100 | drafted | Review CV/cover letter |
| Northwind Systems | Platform Engineer | 78/100 | applied | Follow up |
| Contoso AI | AI Backend Engineer | 91/100 | interview | Prep pack |

## What the workflow generated

- **Profile:** structured candidate profile (`CLAUDE.md` + skills)
- **CV:** tailored LaTeX CV (compiled with `lualatex`)
- **Cover letter:** tailored LaTeX letter (compiled with `xelatex`)
- **Tracker:** `job_search_tracker.csv` row with status and artifact paths

## Try it

```text
/setup
/scrape
/rank
/apply <job-url>
```

See the [Workflow](../WORKFLOW.md) for the full process.
