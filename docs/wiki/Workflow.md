# Workflow

## End-to-end flow

1. `/setup` builds the candidate profile.
2. `/scrape` finds job postings.
3. `/rank` scores and shortlists postings.
4. `/apply` evaluates fit and drafts CV + cover letter.
5. `/interview` creates prep material.
6. `/outcome` records results and follow-ups.

## Apply pipeline

1. Parse posting (URL or pasted text).
2. Run posting integrity gate (`tools/posting_guard.py`).
3. Evaluate fit against profile.
4. Draft tailored CV and cover letter.
5. Review and revise.
6. Compile with LaTeX (`lualatex` for CV, `xelatex` for cover letter).
7. Verify PDF text/layout.
8. Update tracker.
