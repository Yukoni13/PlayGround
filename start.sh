#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
[[ "$PORT" =~ ^[0-9]+$ ]] && (( PORT > 0 && PORT < 65536 )) || { echo "PORT must be between 1 and 65535." >&2; exit 1; }

# Install the app's declared dependencies before building its static output.
/usr/bin/time -p npm install --no-audit --no-fund

# The game is a static app; dist is the deployable build and remains in PROJECT_DIR.
/usr/bin/time -p node - "$PROJECT_DIR" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const project = path.resolve(process.argv[2]);
const source = path.join(project, 'public');
const output = path.join(project, 'dist');
if (!fs.existsSync(path.join(source, 'index.html'))) {
  throw new Error(`Static app entry is missing: ${path.join(source, 'index.html')}`);
}
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
fs.cpSync(source, output, { recursive: true });
console.log(`Built static app: ${output}`);
NODE

# Publish the output location for the deployment controller (worker metadata only).
/usr/bin/time -p mkdir -p /home/runner/work/_temp/omgithub-web
/usr/bin/time -p node - "$PROJECT_DIR" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const project = path.resolve(process.argv[2]);
const output = path.join(project, 'dist');
fs.writeFileSync('/home/runner/work/_temp/omgithub-web/deployment-output.json', JSON.stringify({ project, directory: output }));
NODE

# Keep the server in the foreground so the controller can supervise it.
exec /usr/bin/time -p ./node_modules/.bin/serve --single --listen "$PORT" "$PROJECT_DIR/dist"
