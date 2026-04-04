#!/bin/bash

# Agent Constitution - Quick Demo Script
# This script demonstrates the self-amendment capability in 60 seconds
# Usage: 
#   ./demo.sh         - Interactive mode (press ENTER to continue each step)
#   ./demo.sh --auto  - Automatic mode (no pauses, runs straight through)
#   ./demo.sh --help  - Show this help message

set -e

# Check for flags
AUTO_MODE=false
if [[ "$1" == "--help" ]] || [[ "$1" == "-h" ]]; then
    echo "Agent Constitution Demo Script"
    echo ""
    echo "Usage:"
    echo "  ./demo.sh         Interactive mode (press ENTER between steps)"
    echo "  ./demo.sh --auto  Automatic mode (runs without pauses)"
    echo "  ./demo.sh --help  Show this help message"
    echo ""
    echo "This demo shows the self-amendment capability:"
    echo "  1. Normal case - existing rules catch issues"
    echo "  2. Edge case - agent proposes new rule via PR"
    echo ""
    exit 0
fi

if [[ "$1" == "--auto" ]]; then
    AUTO_MODE=true
fi

# Function to pause for user input (or skip in auto mode)
pause() {
    if [ "$AUTO_MODE" = false ]; then
        read -p "Press ENTER to continue..." -r
    else
        echo "(auto-continuing...)"
        sleep 1
    fi
}

echo "═══════════════════════════════════════════════════════════"
echo "  🤖 AGENT CONSTITUTION DEMO"
echo "  A Self-Governing AI Agent via GitAgent Standard"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env not found"
    echo "   For full PR creation demo, copy .env.example to .env"
    echo "   and add your GitHub credentials"
    echo ""
    if [ "$AUTO_MODE" = false ]; then
        read -p "Continue with local demo? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    else
        echo "   (Continuing in auto mode...)"
        echo ""
    fi
fi

echo "─────────────────────────────────────────────────────────────"
echo "STEP 1: Normal Case - Existing Rules Handle It"
echo "─────────────────────────────────────────────────────────────"
echo ""
echo "Testing: samples/sample-normal.js"
echo "Expected: Agent flags missing error handling (Rule R-002)"
echo ""
pause
node index.js samples/sample-normal.js
echo ""

echo "─────────────────────────────────────────────────────────────"
echo "STEP 2: Edge Case - Triggers Self-Amendment"
echo "─────────────────────────────────────────────────────────────"
echo ""
echo "Testing: samples/sample-edge.js"
echo "Expected: EDGE_CASE_DETECTED → Agent proposes new rule"
echo ""
pause
node index.js samples/sample-edge.js
echo ""

if [ -f .env ]; then
    echo "─────────────────────────────────────────────────────────────"
    echo "STEP 3: Check GitHub for the PR"
    echo "─────────────────────────────────────────────────────────────"
    echo ""
    echo "If GitHub is configured, a PR should now be open at:"
    source .env
    echo "https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/pulls"
    echo ""
    echo "The PR will show:"
    echo "  ✓ Edge case description"
    echo "  ✓ Proposed Rule R-005"
    echo "  ✓ Reasoning from the agent"
    echo "  ✓ Diff showing RULES.md change"
    echo ""
    echo "After you approve and merge the PR, re-run the edge case"
    echo "sample to see the agent handle it with the new rule."
    echo ""
else
    echo "─────────────────────────────────────────────────────────────"
    echo "NEXT STEPS"
    echo "─────────────────────────────────────────────────────────────"
    echo ""
    echo "To see the full self-amendment in action:"
    echo ""
    echo "1. Copy .env.example to .env"
    echo "2. Add your GitHub credentials:"
    echo "   - GITHUB_TOKEN (with repo scope)"
    echo "   - GITHUB_REPO_OWNER"
    echo "   - GITHUB_REPO_NAME"
    echo ""
    echo "3. Re-run this demo"
    echo "4. Watch the PR appear automatically on GitHub!"
    echo ""
fi

echo "═══════════════════════════════════════════════════════════"
echo "Demo complete! ✨"
echo ""
echo "The killer insight:"
echo "Every other agent learns silently or not at all."
echo "This one requires your permission via Git PRs."
echo ""
echo "The PR is not a notification — it is the approval gate."
echo "Git is not the storage — it is the safety layer."
echo "═══════════════════════════════════════════════════════════"
