#!/usr/bin/env bash
# Installs Playwright's browsers and their system packages for CI. The apt step can hang on a slow mirror and once held
# a merge for most of an hour, so each try is capped at 5 minutes and the install is tried up to 3 times.
set -u
for try in 1 2 3; do
  if timeout 300 npx playwright install --with-deps "$@"; then exit 0; fi
  echo "Browser install try $try failed or took over 5 minutes; trying again."
  sleep 10
done
echo "Browser install failed 3 times."
exit 1
