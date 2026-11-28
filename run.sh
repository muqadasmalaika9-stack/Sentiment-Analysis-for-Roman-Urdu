#!/usr/bin/env bash
# Starts the Roman Urdu Sentiment app.
# Builds the frontend if needed, then serves everything on one port.

set -euo pipefail
cd "$(dirname "$0")"

echo ""
echo " Building frontend..."
(cd frontend && npm run build)

echo ""
echo " Starting server at http://localhost:8000"
echo " Press Ctrl+C to stop."
echo ""
cd backend
exec ../.venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
