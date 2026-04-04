# 🏛️ Agent Constitution

> **An AI agent with a constitution that can amend itself — but only with your permission via Git PRs.**

[![GitAgent](https://img.shields.io/badge/GitAgent-v0.1.0-blue)](https://github.com/open-gitagent/gitagent)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

```bash
# See it in action (30 seconds, no setup required)
git clone https://github.com/Gamferno/agent-constitution.git
cd agent-constitution 
./demo.sh --auto
```

**What you'll see:** When the agent encounters a situation not covered by its constitution (RULES.md), it proposes a new constitutional rule via GitHub PR and waits for your approval before applying it to itself.

---

## 🎯 The Core Concept

**This is not a code review tool.** This is an AI agent that governs itself with a written constitution and can propose amendments to its own laws.

**The Constitution:** [`RULES.md`](./RULES.md) — 10 rules the agent follows when reviewing code

**The Amendment Process:** When the agent encounters a gap in its rules, it doesn't just update silently. It:
1. Proposes a new rule
2. Creates a GitHub Pull Request
3. Waits for human approval (merge/reject)
4. Only applies the rule after merge

| Self-Modifying AI (Dangerous) | Agent Constitution (Safe) |
|-------------------------------|---------------------------|
| Updates rules in a database | ✅ Proposes amendments via **Pull Requests** |
| Changes behavior autonomously | ✅ Requires **human merge** to change |
| No record of what changed | ✅ Full **Git history** of evolution |
| Black box decisions | ✅ Complete **transparency** in PRs |

**Git isn't just storage. It's the approval mechanism for AI self-governance.**

---

## 🚀 Quick Start

### Option 1: See the Demo (No Setup)

```bash
./demo.sh --auto
# Runs in demo mode without GitHub credentials
# Shows the full workflow in 30 seconds
```

### Option 2: Full Setup (With PR Creation)

```bash
npm install
cp .env.example .env
# Add your GitHub token to .env

./demo.sh
# Interactive mode - see step-by-step how it works
```

### Option 3: GitAgent CLI

```bash
npx gitagent validate    # Verify setup
npx gitagent info        # Show agent capabilities
npm run review samples/sample-edge.js  # Trigger an amendment
```

### Optional: GitClaw Integration

GitClaw is an optional dependency for advanced Git operations. It may fail to install on some systems due to native dependencies. The core functionality works without it.

```bash
# If you want to use GitClaw features:
npm install gitclaw --save-optional

# Then you can use:
npm run gitclaw
```

---

## 💡 How It Works

### 1. Agent Encounters a Gap in Its Constitution

```javascript
// You give the agent this code to review
async function processPayment(amount, currency) {
  return stripe.charge({ amount, currency });
  // ⚠️ No validation on amount or currency
}

// Agent thinks: "My RULES.md doesn't cover financial validation.
//                I need a new rule. Better propose an amendment."
```

### 2. Agent Proposes New Rule via PR

```markdown
## 🏛️ Constitution Amendment Proposal

### 📋 Edge Case Encountered
Financial inputs (amount, currency) lack domain-specific validation.

### 📜 Proposed Rule (R-011)
All financial operations must validate numeric inputs and 
currency codes against ISO 4217 before processing.

### 💭 Reasoning
Financial calculations require stricter validation than general 
input sanitization to prevent monetary loss.

🤖 Merge to accept | ❌ Close to reject
```

### 3. You Decide

- **Merge** → Rule becomes active, agent uses it
- **Reject** → Agent remembers why and won't propose similar rules
- **Comment** → Agent learns from your feedback

---

## 🧠 Unique Feature: Rejection-Based Learning

**The innovation:** Most systems only learn from acceptance. We learn from **both acceptance AND rejection**.

```
Human rejects PR #15: "Too broad, needs specific metrics"
        ↓
Agent extracts rejection reason
        ↓
Stores pattern: category=validation, reason=tooBroad
        ↓
Future proposal about validation?
        ↓
⚠️ WARNING: Similar to rejected R-006 (85% match)
   Previous reason: "Too broad, needs specific metrics"
```

This prevents the agent from making the same mistake twice.

```bash
npm run sync  # Syncs PR statuses and learns from rejections
```

---

## 🤖 Multi-Agent Governance

Three specialized agents coordinate every decision:

### 👁️ **Reviewer Agent**
- Detects code issues
- Identifies gaps in current rules
- Proposes amendments

### 📜 **Constitution Agent**
- Validates rule quality **before** PR creation
- Checks for duplicates and conflicts
- Enforces specificity and enforceability
- Internal veto power

### 🔍 **Auditor Agent**
- Periodic health checks on all rules
- Flags redundant or outdated rules
- Proposes cleanup PRs

```bash
npm run audit  # Run constitutional health check
```

---

## 📊 Real Examples

### Amendment Log (memory/amendment-log.md)

| Date | Rule ID | PR # | Status | Category | Rejection Reason |
|------|---------|------|--------|----------|------------------|
| 2026-04-01 | R-005 | #2 | Merged | security | |
| 2026-04-02 | R-006 | #3 | Rejected | style | Too broad - needs metrics |
| 2026-04-04 | R-011 | #4 | Pending | validation | |

The agent tracks everything. Every proposal. Every decision. Every rejection reason.

---

## ✅ Quality Gates

Before any PR is created, the proposed rule must pass:

1. **Specificity Check** — No vague terms like "better" or "properly"
2. **Enforceability Check** — Requires actionable verbs ("must", "validate")
3. **Structure Check** — Clear condition + action format
4. **Uniqueness Check** — Not >70% similar to existing rules
5. **Conflict Check** — Doesn't contradict existing rules
6. **Rejection Check** — Not similar to past rejected proposals

Only after passing all 6 gates does a PR get created.

---

## 🎯 GitAgent Compliant

Fully compatible with the GitAgent standard (v0.1.0):

```bash
$ npx gitagent validate

✅ agent.yaml valid
✅ SOUL.md valid
✅ 5 skills defined
✅ All checks passed
```

**Skills available:**
- `code-review` — Review code and propose amendments
- `self-amendment` — Create constitutional PRs
- `constitution-validation` — Validate rule quality
- `rule-audit` — Audit all rules for health
- `rejection-learning` — Learn from rejected proposals

---

## 📁 Project Structure

```
agent-constitution/
├── agents/                        # 🤖 Multi-agent system
│   ├── ReviewerAgent.js           # Detects edge cases
│   ├── ConstitutionAgent.js       # Validates quality
│   └── AuditorAgent.js            # Maintains health
│
├── lib/
│   ├── RejectionLearningSystem.js # 🧠 THE INNOVATION
│   └── PRManager.js               # Enhanced PR creation
│
├── skills/                        # 🎯 GitAgent skills
│   ├── code-review/
│   ├── rejection-learning/        # Unique to this implementation
│   ├── self-amendment/
│   ├── constitution-validation/
│   └── rule-audit/
│
├── memory/                        # 💾 Agent memory
│   ├── amendment-log.md           # Full proposal history
│   └── audit-report.md            # Health audit results
│
├── RULES.md                       # 📜 The living constitution
├── SOUL.md                        # 🎭 Agent identity
└── agent.yaml                     # ⚙️ GitAgent manifest
```

---

## 🎬 Demo Flow

Running `./demo.sh` shows:

1. **Normal Case** — Existing rules catch an issue (async without error handling)
2. **Edge Case** — Code pattern not covered by current rules (financial validation)
3. **Amendment Proposed** — Agent creates GitHub PR with full context
4. **Quality Validation** — Constitution Agent validates before PR creation
5. **Rejection Check** — System checks against past rejected proposals
6. **PR Created** — See the actual PR on GitHub with complete metadata

**The killer moment:** When the PR appears on GitHub automatically, formatted perfectly, with reasoning and warnings.

---

## 📚 Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Technical deep dive into the multi-agent system
- **[SOUL.md](./SOUL.md)** — Agent identity, values, and constitutional principles
- **[RULES.md](./RULES.md)** — Current constitution (10 rules)

---

## 🛠️ Commands Reference

```bash
# Demo
./demo.sh           # Interactive demo
./demo.sh --auto    # Automatic demo (no pauses)

# Core functionality
npm run review <file>    # Review code, trigger amendments
npm run audit            # Audit all rules for quality
npm run sync             # Sync PR statuses, learn from rejections

# GitAgent CLI
npx gitagent validate    # Validate configuration
npx gitagent info        # Show agent information
npx gitagent run code-review             # Run code review skill
npx gitagent run rejection-learning      # Sync and learn
npx gitagent run rule-audit              # Run audit
```

---

## 📄 License

MIT

---

**The insight:** Git isn't just for code. It's the perfect governance layer for AI agents that need to evolve safely. 🧠✨

**The proof:** Clone this repo, run `./demo.sh --auto`, and watch it propose a rule change via PR in 30 seconds.
