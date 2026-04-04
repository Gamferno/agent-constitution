---
name: rejection-learning
description: "Learns from rejected PR proposals to avoid repeating similar mistakes in future amendments"
allowed-tools: Read, Bash
---

# Rejection Learning Skill

## Purpose

This skill implements a learning loop that tracks both accepted AND rejected constitutional amendments. By analyzing rejection patterns, it warns against proposing similar rules that were previously rejected, creating a memory of what doesn't work.

## Process

1. **Sync PR Statuses**
   - Fetch all pending PRs from GitHub
   - Check if merged or closed
   - Extract rejection reasons from PR comments
2. **Update Amendment Log**
   - Mark PRs as Merged/Rejected
   - Store rejection reason in log
   - Categorize rejection type
3. **Extract Patterns**
   - Parse all rejected entries
   - Categorize by rejection type:
     - Too Broad
     - Duplicate
     - Not Needed
     - Poor Quality
     - Other
4. **Check New Proposals**
   - Compare against rejection history
   - Calculate similarity to past rejections
   - Generate warnings if similar (>60% match)
5. **Return Warnings**
   - Include in PR body
   - Help human reviewers see context

## Rejection Categories

### Too Broad
Rules rejected for being vague or lacking specificity.

**Example:**
- Rejected: "Code should be better"
- Reason: "Too vague, needs specific metrics"

### Duplicate
Rules rejected for being too similar to existing rules.

**Example:**
- Rejected: "Use meaningful variable names"
- Reason: "Already covered by R-003"

### Not Needed
Rules rejected as unnecessary or overkill.

**Example:**
- Rejected: "All variables must have 5-character minimum names"
- Reason: "Unnecessary restriction, R-003 is sufficient"

### Poor Quality
Rules rejected for structural or quality issues.

**Example:**
- Rejected: "Validate things when needed"
- Reason: "Unclear what to validate and when"

## Data Structure

### Amendment Log Format

```markdown
| Date | Rule ID | PR # | Status | Category | Description | Rejection Reason |
|------|---------|------|--------|----------|-------------|------------------|
| 2026-04-01 | R-005 | #12 | Merged | security | Validate financial inputs | |
| 2026-04-02 | R-006 | #13 | Rejected | style | Use good names | Too broad - needs metrics |
| 2026-04-03 | R-007 | #14 | Rejected | validation | Check inputs | Duplicate of R-001 |
```

## Learning Algorithm

### Similarity Calculation
1. Extract significant words (>3 characters)
2. Create word sets for both rules
3. Calculate Jaccard similarity
4. Flag if similarity > 60%

### Pattern Recognition
1. Group rejections by category
2. Identify common terms in rejected rules
3. Build rejection vocabulary
4. Warn when new proposals use rejected patterns

## Output Format

### Warning Structure

```json
{
  "type": "tooBroad",
  "similarTo": "R-006",
  "similarity": "75%",
  "previousReason": "Too broad - needs specific metrics",
  "warning": "Similar to previously rejected R-006: 'Too broad - needs metrics'"
}
```

### PR Integration

When warnings exist, they're included in PR body:

```markdown
### ⚠️ Similar Past Rejections

This proposal is similar to previously rejected rules:

- **R-006** (75% similar)
  - Previous rejection reason: "Too broad - needs specific metrics"
  - Pattern: tooBroad

**Please review carefully to ensure this proposal addresses the previous concerns.**
```

## Examples

### Example 1: No Similar Rejections

**Input:**
```
Proposed Rule: "All API responses must include rate limit headers"
```

**Output:**
```json
{
  "warnings": []
}
```

**Result:** PR created without warnings

### Example 2: Similar to Past Rejection

**Input:**
```
Proposed Rule: "Code quality should be improved"
```

**Past Rejection:**
```
R-008: "Code should be better quality"
Reason: "Too vague, needs specific metrics"
```

**Output:**
```json
{
  "warnings": [
    {
      "type": "tooBroad",
      "similarTo": "R-008",
      "similarity": "78%",
      "previousReason": "Too vague, needs specific metrics",
      "warning": "Similar to R-008 which was rejected for being too vague"
    }
  ]
}
```

**Result:** PR created WITH warning, giving human reviewer context

## CLI Usage

### Sync PR Statuses

```bash
# Sync all pending PRs
npm run sync

# Output
🔄 Syncing status for 2 pending PRs...
  ✓ Updated PR #12: Merged
  ✓ Updated PR #13: Rejected

# Rejection Analysis Report
**Total Rejected:** 3
[Full report of rejection patterns]
```

### Check History

```bash
# View rejection patterns
node -e "const R = require('./lib/RejectionLearningSystem'); \
         const r = new R(); \
         console.log(r.extractRejectionPatterns())"
```

## Integration

This skill is automatically invoked in the review workflow:

```
ReviewerAgent → ConstitutionAgent → RejectionLearning → PRManager
                     ↓                       ↓
                 Validates            Checks History
                                           ↓
                                      Adds Warnings
```

## Benefits

1. **Learns from Mistakes** - Doesn't repeat similar proposals
2. **Saves Human Time** - Fewer low-quality proposals
3. **Provides Context** - Shows why similar ideas failed
4. **Improves Over Time** - Gets smarter with each rejection
5. **Transparent** - All learning is visible in amendment log

## Data Persistence

- **Storage:** `memory/amendment-log.md`
- **Format:** Markdown table
- **Retention:** Permanent (part of git history)
- **Privacy:** All data is in the repository

## Human Involvement

- Humans write rejection reasons in PR comments
- System parses and learns from those reasons
- Warnings are advisory, not blocking
- Humans still make final merge/reject decision

## Technical Implementation

- Class: `lib/RejectionLearningSystem.js`
- Methods:
  - `parseAmendmentLog()` - Read log
  - `getRejectedEntries()` - Filter rejections
  - `extractRejectionPatterns()` - Categorize
  - `checkAgainstRejectionHistory()` - Compare
  - `syncPRStatuses()` - Update from GitHub
  - `generateRejectionReport()` - Report formatting

## Configuration

No configuration needed. Works automatically when GitHub credentials are provided in `.env`.

## Privacy & Ethics

- All data is in your repository
- No external services
- Transparent and auditable
- Respects human judgment
