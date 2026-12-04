#!/usr/bin/env bash
# Install git hooks. Run once after cloning.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
HOOK="${REPO}/.git/hooks/pre-commit"

cat > "$HOOK" << 'HOOK_BODY'
#!/usr/bin/env bash
exec "$(git rev-parse --show-toplevel)/scripts/secret-scan.sh"
HOOK_BODY

chmod +x "$HOOK"
echo "[install-hooks] pre-commit hook installed at $HOOK"
