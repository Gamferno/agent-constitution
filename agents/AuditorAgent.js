const BaseAgent = require('./BaseAgent');
const fs = require('fs');
const path = require('path');

class AuditorAgent extends BaseAgent {
  constructor() {
    super('AuditorAgent', 'Reviews all rules periodically and flags issues');
  }

  loadRules() {
    const rulesPath = path.resolve('./RULES.md');
    return fs.readFileSync(rulesPath, 'utf8');
  }

  parseRules(rulesContent) {
    const ruleMatches = rulesContent.match(/### (R-\d{3}):?\s*([^\n]+)\n+(.*?)(?=\n###|$)/gs) || [];
    return ruleMatches.map(match => {
      const [, id, title, body] = match.match(/### (R-\d{3}):?\s*([^\n]+)\n+(.*)/s) || [];
      return { id, title: title?.trim(), body: body?.trim() };
    }).filter(r => r.id);
  }

  findRedundantRules(rules) {
    const redundant = [];
    
    for (let i = 0; i < rules.length; i++) {
      for (let j = i + 1; j < rules.length; j++) {
        const similarity = this.calculateSimilarity(
          rules[i].body?.toLowerCase() || '',
          rules[j].body?.toLowerCase() || ''
        );
        
        if (similarity > 0.8) {
          redundant.push({
            rule1: rules[i].id,
            rule2: rules[j].id,
            similarity: (similarity * 100).toFixed(0) + '%',
            suggestion: `Consider merging ${rules[i].id} and ${rules[j].id}`
          });
        }
      }
    }
    
    return redundant;
  }

  calculateSimilarity(str1, str2) {
    const words1 = new Set(str1.split(/\s+/).filter(w => w.length > 3));
    const words2 = new Set(str2.split(/\s+/).filter(w => w.length > 3));
    
    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  findOverlyBroadRules(rules) {
    const broad = [];
    
    const tooGeneralWords = ['all', 'every', 'always', 'never', 'any'];
    const minSpecificity = 2; // Need at least 2 specific constraints
    
    for (const rule of rules) {
      const generalCount = tooGeneralWords.filter(w => 
        rule.body?.toLowerCase().includes(w)
      ).length;
      
      const specificWords = (rule.body?.match(/\b(must|validate|check|type|range|format|length|number|string)\b/gi) || []).length;
      
      if (generalCount > specificWords) {
        broad.push({
          ruleId: rule.id,
          reason: 'Rule uses general terms without specific constraints',
          suggestion: 'Add specific validation criteria or constraints'
        });
      }
    }
    
    return broad;
  }

  findUnusedRules(rules) {
    // This would require tracking rule usage in actual reviews
    // For now, we'll flag rules that are very old and haven't been updated
    const unused = [];
    
    // Placeholder: In a real system, you'd track when each rule was last triggered
    // For demo purposes, we'll check if rules are too generic
    for (const rule of rules) {
      if (rule.body && rule.body.length < 50 && !rule.body.includes('must')) {
        unused.push({
          ruleId: rule.id,
          reason: 'Rule is too short and lacks enforcement language',
          suggestion: 'Expand rule with specific requirements or consider removal'
        });
      }
    }
    
    return unused;
  }

  async execute() {
    this.log('Starting rule audit...');
    
    const rulesContent = this.loadRules();
    const rules = this.parseRules(rulesContent);
    
    this.log(`Auditing ${rules.length} rules...`);
    
    const redundant = this.findRedundantRules(rules);
    const broad = this.findOverlyBroadRules(rules);
    const unused = this.findUnusedRules(rules);
    
    const totalIssues = redundant.length + broad.length + unused.length;
    
    if (totalIssues === 0) {
      this.log('No issues found. All rules are in good shape!', 'success');
    } else {
      this.log(`Found ${totalIssues} potential issues`, 'warning');
    }
    
    return {
      totalRules: rules.length,
      redundant,
      broad,
      unused,
      totalIssues
    };
  }

  generateAuditReport(auditResults) {
    let report = `# Rule Audit Report\n\n`;
    report += `**Date:** ${new Date().toISOString().split('T')[0]}\n`;
    report += `**Total Rules:** ${auditResults.totalRules}\n`;
    report += `**Issues Found:** ${auditResults.totalIssues}\n\n`;
    
    if (auditResults.redundant.length > 0) {
      report += `## 🔄 Redundant Rules (${auditResults.redundant.length})\n\n`;
      auditResults.redundant.forEach(r => {
        report += `- **${r.rule1}** and **${r.rule2}** are ${r.similarity} similar\n`;
        report += `  - Suggestion: ${r.suggestion}\n\n`;
      });
    }
    
    if (auditResults.broad.length > 0) {
      report += `## 🌐 Overly Broad Rules (${auditResults.broad.length})\n\n`;
      auditResults.broad.forEach(r => {
        report += `- **${r.ruleId}**: ${r.reason}\n`;
        report += `  - Suggestion: ${r.suggestion}\n\n`;
      });
    }
    
    if (auditResults.unused.length > 0) {
      report += `## 📦 Potentially Unused Rules (${auditResults.unused.length})\n\n`;
      auditResults.unused.forEach(r => {
        report += `- **${r.ruleId}**: ${r.reason}\n`;
        report += `  - Suggestion: ${r.suggestion}\n\n`;
      });
    }
    
    if (auditResults.totalIssues === 0) {
      report += `## ✅ All Clear\n\nNo issues found. The constitution is in good health!\n`;
    }
    
    return report;
  }
}

module.exports = AuditorAgent;
