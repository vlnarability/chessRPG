#!/usr/bin/env bash
# secret-scan.sh – scan staged changes for secret patterns.
# Used as a git pre-commit hook and in CI.
#
# Exits 0 (pass) or 1 (fail).

set -euo pipefail

# Files that legitimately contain these strings as part of their own code
# (e.g. this script itself, the CI workflow that defines scan patterns).
EXCLUDED_FILES=(
  "scripts/secret-scan.sh"
  ".github/workflows/ci.yml"
)

PATTERNS=("ghp_[0-9A-Za-z]" "github_pat_[0-9A-Za-z]" "x-access-token: [A-Za-z0-9]" "GH_PAT=['\"]")
FOUND=0

is_excluded() {
  local file="$1"
  for excluded in "${EXCLUDED_FILES[@]}"; do
    if [[ "$file" == "$excluded" ]]; then
      return 0
    fi
  done
  return 1
}

# Get staged file content (not the working tree)
while IFS= read -r file; do
  # Only check files being added or modified (not deleted)
  if git show ":$file" > /dev/null 2>&1; then
    if is_excluded "$file"; then
      continue
    fi
    for pattern in "${PATTERNS[@]}"; do
      if git show ":$file" 2>/dev/null | grep -qE "$pattern"; then
        echo "ERROR: Potential secret pattern '${pattern}' found in staged file: $file"
        FOUND=1
      fi
    done
  fi
done < <(git diff --cached --name-only)

if [ "$FOUND" -ne 0 ]; then
  echo ""
  echo "Pre-commit secret scan FAILED. Remove secrets before committing."
  exit 1
fi

echo "Pre-commit secret scan passed."
exit 0
