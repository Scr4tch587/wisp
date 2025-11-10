"""Service package exports.

Guard heavy or potentially-breaking imports (like ai_service) so that the
application can still start when those modules fail at import-time (for
example, when the `agents` library tries to build strict schemas and raises
on incompatible Pydantic versions).

We import `wisp_service` normally because it's required, but guard `ai_service`.
If the import fails we'll set `wisp_agent = None` and log a warning.
"""
from __future__ import annotations

import logging

try:
	# ai_service registers tools at import-time and may raise in some envs
	from app.services.ai_service import wisp_agent  # type: ignore
except Exception as exc:  # keep broad to avoid import-time crash
	wisp_agent = None
	logging.getLogger(__name__).warning(
		"Failed to import app.services.ai_service — continuing without wisp_agent: %s",
		exc,
	)

from app.services.wisp_service import wisp_service

__all__ = ["wisp_agent", "wisp_service"]