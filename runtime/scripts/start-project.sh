#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "$0")/../.." && pwd -P)"
cd "$PROJECT_DIR"
exec bash ./start.sh
