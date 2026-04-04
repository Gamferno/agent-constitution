#!/bin/bash
# Test script for gitagent/gitclaw integration

set -e

echo "═══════════════════════════════════════════════════════════"
echo "  🎯 Agent Constitution - GitAgent/GitClaw Integration Test"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}Step 1: Validate Agent Configuration${NC}"
echo "────────────────────────────────────────────────────────────"
npx gitagent validate
echo ""

echo -e "${BLUE}Step 2: Display Agent Info${NC}"
echo "────────────────────────────────────────────────────────────"
npx gitagent info
echo ""

echo -e "${BLUE}Step 3: List Available Skills${NC}"
echo "────────────────────────────────────────────────────────────"
npx gitagent skills list
echo ""

echo -e "${GREEN}✅ GitAgent Integration Tests Passed!${NC}"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  📝 Available Commands"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "Using npm scripts:"
echo "  npm run gitagent:info        - Show agent information"
echo "  npm run gitagent:validate    - Validate agent.yaml"
echo "  npm run gitagent:run:review  - Run code review skill"
echo "  npm run gitagent:run:audit   - Run rule audit skill"
echo "  npm run gitagent:run:sync    - Run rejection learning"
echo ""
echo "Using gitagent CLI directly:"
echo "  npx gitagent info            - Show agent information"
echo "  npx gitagent validate        - Validate configuration"
echo "  npx gitagent skills list     - List all skills"
echo "  npx gitagent run code-review - Run a skill"
echo ""
echo "Using traditional Node.js (still works):"
echo "  node index.js <file>         - Review a file"
echo "  node audit.js                - Run audit"
echo "  node sync-prs.js             - Sync PR statuses"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo -e "${GREEN}✨ All systems operational!${NC}"
echo "═══════════════════════════════════════════════════════════"
