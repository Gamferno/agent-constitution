---
name: code-review
description: "Review submitted code against RULES.md and return structured feedback"
allowed-tools: Read
---

# Code Review Skill

## Process

1. Read the code submitted for review
2. Check each rule in RULES.md against the code
3. For each violation found, note: rule ID, line number, severity (blocking/suggestion), explanation
4. If you encounter a situation not covered by any existing rule:
   - Do NOT improvise a ruling
   - Mark it as: EDGE_CASE_DETECTED
   - Describe the situation clearly
   - Trigger the self-amendment skill
5. Return a structured review with: PASS/FAIL, list of issues, any edge cases detected

## Output Format

```
## Code Review Result: [PASS / FAIL / REQUIRES_AMENDMENT]

### Issues Found
- [BLOCKING] Rule R-00X violated at line N: <explanation>
- [SUGGESTION] Rule R-00X: <explanation>

### Edge Cases Detected
- EDGE_CASE: <description of situation not covered by current rules>
  PROPOSED_RULE: <draft rule text>
  REASONING: <why this rule is needed>
```

## Examples

### Example 1: Normal Case

**Code:**
```javascript
async function fetchUser(id) {
  const user = await db.query(id);
  return user;
}
```

**Review:**
```
## Code Review Result: FAIL

### Issues Found
- [BLOCKING] Rule R-002 violated at line 2: Async operation without error handling. If db.query fails, the error will propagate unhandled.

### Edge Cases Detected
None
```

### Example 2: Edge Case

**Code:**
```javascript
async function processPayment(amount, currency) {
  return stripe.charge({ amount, currency });
}
```

**Review:**
```
## Code Review Result: REQUIRES_AMENDMENT

### Issues Found
- [BLOCKING] Rule R-002 violated: No error handling for stripe.charge

### Edge Cases Detected
- EDGE_CASE: Numeric input validation for financial operations. The code accepts 'amount' and 'currency' without validating that amount is positive, numeric, and within acceptable ranges, or that currency is a valid ISO code. Current rules cover untrusted input sanitization (R-001) but not type/range validation for critical numeric inputs.
  PROPOSED_RULE: All financial operations must validate numeric inputs (type, range, precision) and currency codes against ISO 4217.
  REASONING: Financial calculations require stricter validation than general input sanitization. Negative amounts, floating-point precision errors, or invalid currency codes can cause real monetary loss.
```
