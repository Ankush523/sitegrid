#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../ios"
if command -v bundle >/dev/null 2>&1 && [[ -f ../Gemfile ]]; then
  bundle install
  bundle exec pod install
else
  pod install
fi