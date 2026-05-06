#!/usr/bin/env bash
# ProctorSense AI - Local Dev Starter
# Usage: bash start-dev.sh

set -e
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🛡️  ProctorSense AI — Dev Startup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# 1. Backend
echo ""
echo "▶ Starting Backend (port 5000)…"
cd "$ROOT_DIR/backend"
[ ! -d node_modules ] && npm install
npm run seed 2>/dev/null || true
npm run dev &
BACKEND_PID=$!

# 2. Frontend
echo ""
echo "▶ Starting Frontend (port 3000)…"
cd "$ROOT_DIR/frontend"
[ ! -d node_modules ] && npm install
npm run dev &
FRONTEND_PID=$!

# 3. AI Engine
echo ""
echo "▶ Starting AI Engine (port 8000)…"
cd "$ROOT_DIR/ai-engine"
if [ ! -d venv ]; then
  python3 -m venv venv
  source venv/bin/activate
  pip install -r requirements.txt --quiet
else
  source venv/bin/activate
fi
python main.py &
AI_PID=$!

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ All services started!"
echo ""
echo "  Frontend : http://localhost:3000"
echo "  Backend  : http://localhost:5000"
echo "  AI Engine: http://localhost:8000"
echo ""
echo "  Admin    : admin@proctorsense.ai / Admin@123"
echo "  Student  : student@test.com     / Student@123"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all services."

# Wait and handle Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID $AI_PID 2>/dev/null; echo 'Stopped.'; exit 0" INT
wait
