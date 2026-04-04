---
name: constitution-validation
description: "Validates proposed rule amendments before PR creation to ensure quality and consistency"
allowed-tools: Read
---

# Constitution Validation Skill

## Purpose

This skill acts as a quality gate for proposed constitutional amendments. Before any PR is created, it validates that the proposed rule meets quality standards and doesn't conflict with existing rules.

## Process

1. **Receive Proposed Rule** from code-review skill
2. **Check for Duplicates**
   - Parse existing RULES.md
   - Calculate similarity with existing rules
   - Reject if >70% similar to any existing rule
3. **Check for Conflicts**
   - Detect negation patterns (must not vs must)
   - Identify contradictory requirements
   - Reject if conflicts found
4. **Validate Quality**
   - Specificity: No vague terms (better, properly, handle)
   - Enforceability: Must have actionable verbs (must, validate, check)
   - Structure: Requires condition + action pattern
   - Length: Minimum 30 characters
5. **Return Validation Result**
   - Approved: Proceed to PR creation
   - Rejected: Return detailed feedback

## Quality Checks

### Specificity Check
- ❌ Rejects: "Code should be better"
- ✅ Accepts: "Functions must not exceed 50 lines"

### Enforceability Check
- ❌ Rejects: "Consider adding validation"
- ✅ Accepts: "All user input must be validated"

### Structure Check
- ❌ Rejects: "Validate things"
- ✅ Accepts: "When accepting user input, validate type and range"

### Duplicate Check
- ❌ Rejects: 75% similar to existing R-003
- ✅ Accepts: Novel rule with <70% similarity

### Conflict Check
- ❌ Rejects: "Never use async" (conflicts with existing async rules)
- ✅ Accepts: Consistent with existing rules

## Output Format

```json
{
  "approved": true/false,
  "ruleId": "R-00X",
  "category": "security|validation|style|etc",
  "reason": "Explanation if rejected",
  "issues": [
    {"type": "VAGUE", "message": "..."},
    {"type": "NOT_ENFORCEABLE", "message": "..."}
  ]
}
```

## Examples

### Example 1: Rejected - Too Vague

**Input:**
```
Proposed Rule: "Code should be better written"
```

**Output:**
```json
{
  "approved": false,
  "reason": "Rule quality validation failed",
  "type": "QUALITY",
  "issues": [
    {"type": "VAGUE", "message": "Rule contains vague term 'better'"},
    {"type": "NOT_ENFORCEABLE", "message": "No actionable verbs"}
  ]
}
```

### Example 2: Approved

**Input:**
```
Proposed Rule: "All financial operations must validate numeric inputs (type, range, precision) and currency codes against ISO 4217 before processing"
Category: security
```

**Output:**
```json
{
  "approved": true,
  "ruleId": "R-005",
  "category": "security"
}
```

## Integration

This skill is automatically invoked by the main review workflow:

```
ReviewerAgent → ConstitutionAgent (this skill) → PRManager
```

## Technical Implementation

- Class: `agents/ConstitutionAgent.js`
- Methods: `checkDuplicate()`, `checkConflict()`, `validateQuality()`, `execute()`
