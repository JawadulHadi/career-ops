# Troubleshooting

## Tests fail

```bash
python -m pytest -q
python tools/lint_skills.py
python tools/security_guards.py
```

## LaTeX compile fails

- Confirm `lualatex` and `xelatex` are installed.
- Compile examples:

```bash
lualatex -interaction=nonstopmode -halt-on-error cv/main_example.tex
xelatex -interaction=nonstopmode -halt-on-error cover_letters/cover_example.tex
```

## GitHub Pages 404

- Set Pages source to **GitHub Actions**.
- Ensure the Docs Pages workflow completed successfully.
