#!/usr/bin/env bash
set -euo pipefail

npx svgo -f public -r
echo "Optimized public SVG assets via svgo."

if [ -d dist ]; then
  echo "Compressed bundle report (dist/assets):"
  ls -lh dist/assets/*.gz dist/assets/*.br 2>/dev/null || true
fi
