#!/usr/bin/env bash
# Creates the GitHub Pages repo, pushes this folder to it and turns Pages on.
# Needs: git and the GitHub CLI (gh), signed in with `gh auth login`.
set -euo pipefail
# Defaults to your personal site. For an organization: OWNER=ProjectDeepSync ./deploy.sh
OWNER="${OWNER:-Arthurpendragon9876}"
REPO="${REPO:-$OWNER.github.io}"   # <name>.github.io gives https://<name>.github.io/
cd "$(dirname "$0")"

command -v git >/dev/null || { echo "Install git first."; exit 1; }
command -v gh  >/dev/null || { echo "Install the GitHub CLI first (Arch: sudo pacman -S github-cli)."; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Run: gh auth login"; exit 1; }

[ -d .git ] || git init -q -b main
git add -A -- . ':!repo-additions'
git commit -q -m "Add Project DeepSync website" || true

if gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$OWNER/$REPO.git"
else
  gh repo create "$OWNER/$REPO" --public --description "Project DeepSync website" --source=. --remote=origin
fi
git push -u origin main

# Turn on Pages from the main branch (ignore the error if it is already on)
gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || true

echo "Done. It goes live in about a minute at https://${OWNER,,}.github.io/"
