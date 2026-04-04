---
name: self-amendment
description: "Opens a GitHub PR proposing an amendment to RULES.md when an edge case is detected"
allowed-tools: Bash
---

# Self-Amendment Skill

## Trigger

This skill is triggered when the code-review skill detects an EDGE_CASE.

## Process

1. Take the EDGE_CASE description and PROPOSED_RULE from the review output
2. Determine the next rule ID (R-00N) by reading current RULES.md
3. Draft the new RULES.md content with the proposed rule appended
4. Create a new git branch: amendment/R-00N-<slug>
5. Commit the updated RULES.md to that branch
6. Open a GitHub PR from that branch to main with:
   - Title: '[Amendment Proposal] Add Rule R-00N: <short description>'
   - Body: Full context — the edge case, the proposed rule, and the reasoning
   - Label: 'constitution-amendment'
7. Log the amendment proposal in memory/amendment-log.md
8. Return the PR URL to the user

## Important

- Never merge the PR yourself
- Never apply the rule before the PR is merged
- Always wait for human approval

## Output Format

```
## Self-Amendment PR Opened

**Rule ID:** R-00N
**PR URL:** https://github.com/owner/repo/pull/N
**Branch:** amendment/R-00N-slug
**Status:** Awaiting human review

The proposed amendment has been submitted for review. The agent will not apply this rule until the PR is merged.
```
