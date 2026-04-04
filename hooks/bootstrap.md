# Bootstrap

On startup:

1. Read RULES.md and load all current rules into working memory
2. Read memory/amendment-log.md to understand amendment history
3. Check if any PRs are currently open on this repo (don't duplicate)
4. Confirm GitHub API credentials are available via GITHUB_TOKEN env var
5. Announce readiness: state how many rules are loaded and any pending PRs

## Example Startup Output

```
Agent Constitution v0.1.0 ready
- Loaded 4 rules from RULES.md (R-001 through R-004)
- Amendment history: 0 proposals logged
- No pending amendment PRs
- GitHub API: Connected
- Awaiting code review requests
```
