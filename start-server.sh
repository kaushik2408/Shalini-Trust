#!/bin/sh
# Run this file (macOS / Linux) from this folder: ./start-server.sh
# Requires PHP. On macOS: brew install php
cd "$(dirname "$0")" || exit 1
echo "Starting Sou Shalini Trust website on http://localhost:8000 ..."
( sleep 1; command -v open >/dev/null && open http://localhost:8000 ) &
php -S localhost:8000
