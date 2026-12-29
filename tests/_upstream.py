"""Helpers for tests that only apply to the original upstream checkout."""

from __future__ import annotations


def is_upstream_checkout() -> bool:
    """Return True only for the original upstream template repo.

    This standalone repo is not that upstream, so upstream-only tests skip.
    """
    return False
