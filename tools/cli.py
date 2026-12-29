"""Small CLI dispatcher for career-ops tools."""

from __future__ import annotations

import sys


COMMANDS = {
    "posting-guard": "tools.posting_guard",
    "verify-pdf": "tools.verify_pdf",
    "verify-layout": "tools.verify_layout",
    "security-guards": "tools.security_guards",
    "lint-skills": "tools.lint_skills",
    "rank-state": "tools.rank_state",
    "scrape-state": "tools.scrape_state",
    "job-key": "tools.job_key",
    "install-portal-clis": "tools.install_portal_clis",
}


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if not argv or argv[0] in {"-h", "--help", "help"}:
        print("career-ops commands:")
        for name in COMMANDS:
            print(f"  {name}")
        print("  doctor")
        return 0

    cmd, rest = argv[0], argv[1:]
    if cmd == "doctor":
        import subprocess

        checks = [
            [sys.executable, "tools/security_guards.py"],
            [sys.executable, "tools/lint_skills.py"],
            [sys.executable, "-m", "pytest", "-q"],
        ]
        for check in checks:
            print("+", " ".join(check))
            rc = subprocess.call(check)
            if rc != 0:
                return rc
        return 0

    module_name = COMMANDS.get(cmd)
    if not module_name:
        print(f"Unknown command: {cmd}", file=sys.stderr)
        return 2

    mod = __import__(module_name, fromlist=["main"])
    sys.argv = [f"career-ops {cmd}", *rest]
    return int(mod.main())


if __name__ == "__main__":
    raise SystemExit(main())
