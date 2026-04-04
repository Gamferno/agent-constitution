const fs = require('fs');
const path = require('path');
const { Octokit } = require('@octokit/rest');

class RejectionLearningSystem {
  constructor(octokit = null) {
    this.octokit = octokit;
    this.logPath = path.resolve('./memory/amendment-log.md');
  }

  parseAmendmentLog() {
    const logContent = fs.readFileSync(this.logPath, 'utf8');
    const lines = logContent.split('\n');
    
    const entries = [];
    
    for (const line of lines) {
      if (line.startsWith('|') && !line.includes('---') && !line.includes('Date')) {
        const parts = line.split('|').map(p => p.trim()).filter(p => p);
        
        if (parts.length >= 6 && parts[0] !== '(auto-filled by agent)') {
          const [date, ruleId, pr, status, category, description, rejectionReason] = parts;
          entries.push({
            date,
            ruleId,
            prNumber: pr.replace('#', ''),
            status,
            category,
            description,
            rejectionReason: rejectionReason || null
          });
        }
      }
    }
    
    return entries;
  }

  getRejectedEntries() {
    const entries = this.parseAmendmentLog();
    return entries.filter(e => e.status === 'Rejected');
  }

  extractRejectionPatterns() {
    const rejected = this.getRejectedEntries();
    const patterns = {
      tooBroad: [],
      duplicate: [],
      notNeeded: [],
      poorQuality: [],
      other: []
    };
    
    for (const entry of rejected) {
      const reason = (entry.rejectionReason || '').toLowerCase();
      
      if (reason.includes('too broad') || reason.includes('vague') || reason.includes('generic')) {
        patterns.tooBroad.push({
          ruleId: entry.ruleId,
          description: entry.description,
          reason: entry.rejectionReason
        });
      } else if (reason.includes('duplicate') || reason.includes('similar') || reason.includes('already')) {
        patterns.duplicate.push({
          ruleId: entry.ruleId,
          description: entry.description,
          reason: entry.rejectionReason
        });
      } else if (reason.includes('not needed') || reason.includes('unnecessary') || reason.includes('overkill')) {
        patterns.notNeeded.push({
          ruleId: entry.ruleId,
          description: entry.description,
          reason: entry.rejectionReason
        });
      } else if (reason.includes('quality') || reason.includes('unclear') || reason.includes('ambiguous')) {
        patterns.poorQuality.push({
          ruleId: entry.ruleId,
          description: entry.description,
          reason: entry.rejectionReason
        });
      } else if (reason) {
        patterns.other.push({
          ruleId: entry.ruleId,
          description: entry.description,
          reason: entry.rejectionReason
        });
      }
    }
    
    return patterns;
  }

  checkAgainstRejectionHistory(proposedRule, category) {
    const patterns = this.extractRejectionPatterns();
    const warnings = [];
    
    const proposedLower = proposedRule.toLowerCase();
    
    // Check against all rejected patterns
    for (const [patternType, entries] of Object.entries(patterns)) {
      for (const entry of entries) {
        const descLower = entry.description.toLowerCase();
        
        // Calculate similarity
        const similarity = this.calculateSimilarity(proposedLower, descLower);
        
        if (similarity > 0.6) {
          warnings.push({
            type: patternType,
            similarTo: entry.ruleId,
            similarity: (similarity * 100).toFixed(0) + '%',
            previousReason: entry.reason,
            warning: `Similar to previously rejected ${entry.ruleId}: "${entry.reason}"`
          });
        }
      }
    }
    
    return warnings;
  }

  calculateSimilarity(str1, str2) {
    const words1 = new Set(str1.split(/\s+/).filter(w => w.length > 3));
    const words2 = new Set(str2.split(/\s+/).filter(w => w.length > 3));
    
    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  logAmendment(ruleId, prNumber, status, category, description, rejectionReason = null) {
    const logContent = fs.readFileSync(this.logPath, 'utf8');
    const date = new Date().toISOString().split('T')[0];
    
    const entry = `| ${date} | ${ruleId} | #${prNumber} | ${status} | ${category} | ${description.substring(0, 50)} | ${rejectionReason || ''} |\n`;
    
    const updated = logContent.replace(
      '| (auto-filled by agent) | | | | | | |',
      entry + '| (auto-filled by agent) | | | | | | |'
    );
    
    fs.writeFileSync(this.logPath, updated);
  }

  async updatePRStatus(prNumber, newStatus, rejectionReason = null) {
    const logContent = fs.readFileSync(this.logPath, 'utf8');
    const lines = logContent.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(`#${prNumber}`) && lines[i].includes('Pending')) {
        const parts = lines[i].split('|').map(p => p.trim());
        parts[3] = newStatus;
        if (rejectionReason && parts.length > 6) {
          parts[6] = rejectionReason;
        }
        lines[i] = '| ' + parts.filter(p => p).join(' | ') + ' |';
        break;
      }
    }
    
    fs.writeFileSync(this.logPath, lines.join('\n'));
  }

  async syncPRStatuses(owner, repo) {
    if (!this.octokit) {
      console.log('⚠️  No GitHub client configured, skipping PR status sync');
      return;
    }

    const entries = this.parseAmendmentLog();
    const pendingEntries = entries.filter(e => e.status === 'Pending');
    
    console.log(`🔄 Syncing status for ${pendingEntries.length} pending PRs...`);
    
    for (const entry of pendingEntries) {
      try {
        const { data: pr } = await this.octokit.pulls.get({
          owner,
          repo,
          pull_number: parseInt(entry.prNumber)
        });
        
        let newStatus = 'Pending';
        let rejectionReason = null;
        
        if (pr.state === 'closed') {
          if (pr.merged) {
            newStatus = 'Merged';
          } else {
            newStatus = 'Rejected';
            
            // Try to extract rejection reason from comments
            const { data: comments } = await this.octokit.issues.listComments({
              owner,
              repo,
              issue_number: parseInt(entry.prNumber)
            });
            
            if (comments.length > 0) {
              rejectionReason = comments[comments.length - 1].body.substring(0, 100);
            } else {
              rejectionReason = 'No reason provided';
            }
          }
          
          await this.updatePRStatus(entry.prNumber, newStatus, rejectionReason);
          console.log(`  ✓ Updated PR #${entry.prNumber}: ${newStatus}`);
        }
      } catch (error) {
        console.log(`  ⚠️  Could not fetch PR #${entry.prNumber}: ${error.message}`);
      }
    }
  }

  generateRejectionReport() {
    const patterns = this.extractRejectionPatterns();
    const totalRejected = Object.values(patterns).reduce((sum, arr) => sum + arr.length, 0);
    
    let report = `# Rejection Analysis Report\n\n`;
    report += `**Total Rejected:** ${totalRejected}\n\n`;
    
    for (const [patternType, entries] of Object.entries(patterns)) {
      if (entries.length > 0) {
        report += `## ${patternType.charAt(0).toUpperCase() + patternType.slice(1)} (${entries.length})\n\n`;
        entries.forEach(e => {
          report += `- **${e.ruleId}**: ${e.description}\n`;
          report += `  - Reason: ${e.reason}\n\n`;
        });
      }
    }
    
    if (totalRejected === 0) {
      report += `No rejected proposals yet.\n`;
    }
    
    return report;
  }
}

module.exports = RejectionLearningSystem;
