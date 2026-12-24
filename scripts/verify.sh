#!/usr/bin/env bash
set -euo pipefail

npm run build

# Compare against the starting diff so local edits are allowed.
tracked_changes() {
  git diff --binary HEAD -- | git hash-object --stdin
}
before=$(tracked_changes)
node packs/housecall-pro-morning-ops-copilot/mock_hcp_test.cjs
node packs/jobber-morning-ops-copilot/mock_jobber_test.cjs
node packs/servicetitan-dispatch-copilot/mock_servicetitan_test.cjs
node --test tests/audit_findings/pack_contracts.cjs
after=$(tracked_changes)
if [[ "$before" != "$after" ]]; then
  echo "Tests changed tracked files. Review git diff." >&2
  exit 1
fi
