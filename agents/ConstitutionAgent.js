const BaseAgent = require('./BaseAgent');
const fs = require('fs');
const path = require('path');

class ConstitutionAgent extends BaseAgent {
  constructor() {
    super('ConstitutionAgent', 'Manages RULES.md and validates proposed rules');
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

  getNextRuleId() {
    const rules = this.loadRules();
    const ruleMatches = rules.match(/### R-(\d{3})/g) || [];
    if (ruleMatches.length === 0) return 'R-001';
    
    const ruleNumbers = ruleMatches.map(m => parseInt(m.match(/\d{3}/)[0]));
    const maxRule = Math.max(...ruleNumbers);
    return `R-${String(maxRule + 1).padStart(3, '0')}`;
  }

  checkDuplicate(proposedRule) {
    const rules = this.loadRules();
    const existing = this.parseRules(rules);
    
    const proposedLower = proposedRule.toLowerCase();
    for (const rule of existing) {
      const similarity = this.calculateSimilarity(proposedLower, rule.body?.toLowerCase() || '');
      if (similarity > 0.7) {
        return {
          isDuplicate: true,
          similarRule: rule.id,
          similarity
        };
      }
    }
    
    return { isDuplicate: false };
  }

  calculateSimilarity(str1, str2) {
    const words1 = new Set(str1.split(/\s+/).filter(w => w.length > 3));
    const words2 = new Set(str2.split(/\s+/).filter(w => w.length > 3));
    
    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  checkConflict(proposedRule) {
    const rules = this.loadRules();
    
    // Simple conflict detection: look for negation patterns
    const negationWords = ['must not', 'never', 'should not', 'avoid'];
    const hasNegation = negationWords.some(n => proposedRule.toLowerCase().includes(n));
    
    if (hasNegation) {
      const affirmativeVersion = proposedRule
        .replace(/must not|never|should not|avoid/gi, 'must');
      
      if (rules.toLowerCase().includes(affirmativeVersion.toLowerCase().substring(0, 50))) {
        return {
          hasConflict: true,
          reason: 'Proposed rule appears to contradict existing affirmative rule'
        };
      }
    }
    
    return { hasConflict: false };
  }

  validateQuality(proposedRule) {
    const issues = [];

    // Check specificity
    const vagueWords = ['better', 'properly', 'good', 'bad', 'handle', 'improve'];
    if (vagueWords.some(w => proposedRule.toLowerCase().includes(w))) {
      issues.push({
        type: 'VAGUE',
        message: 'Rule contains vague terms. Be more specific about what is required.'
      });
    }

    // Check enforceability (must have actionable verbs)
    const actionableVerbs = ['must', 'validate', 'check', 'ensure', 'require', 'reject', 'flag'];
    if (!actionableVerbs.some(v => proposedRule.toLowerCase().includes(v))) {
      issues.push({
        type: 'NOT_ENFORCEABLE',
        message: 'Rule lacks actionable verbs (must, validate, check, etc.)'
      });
    }

    // Check length (too short = not specific enough)
    if (proposedRule.length < 30) {
      issues.push({
        type: 'TOO_SHORT',
        message: 'Rule is too short to be specific and enforceable'
      });
    }

    // Check for condition + action structure
    const hasCondition = /when|if|for|where|that/.test(proposedRule.toLowerCase());
    const hasAction = /must|should|shall|require/.test(proposedRule.toLowerCase());
    
    if (!hasCondition || !hasAction) {
      issues.push({
        type: 'MISSING_STRUCTURE',
        message: 'Rule should have both a condition (when/if/for) and action (must/require)'
      });
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  async execute(proposedRule, reasoning, category = 'general') {
    this.log('Validating proposed rule...');

    // Check for duplicates
    const dupCheck = this.checkDuplicate(proposedRule);
    if (dupCheck.isDuplicate) {
      this.log(`Rule too similar to ${dupCheck.similarRule} (${(dupCheck.similarity * 100).toFixed(0)}% similar)`, 'error');
      return {
        approved: false,
        reason: `Duplicate or very similar to existing rule ${dupCheck.similarRule}`,
        type: 'DUPLICATE'
      };
    }

    // Check for conflicts
    const conflictCheck = this.checkConflict(proposedRule);
    if (conflictCheck.hasConflict) {
      this.log(conflictCheck.reason, 'error');
      return {
        approved: false,
        reason: conflictCheck.reason,
        type: 'CONFLICT'
      };
    }

    // Validate quality
    const qualityCheck = this.validateQuality(proposedRule);
    if (!qualityCheck.isValid) {
      this.log(`Rule quality issues: ${qualityCheck.issues.map(i => i.type).join(', ')}`, 'warning');
      return {
        approved: false,
        reason: 'Rule quality validation failed',
        issues: qualityCheck.issues,
        type: 'QUALITY'
      };
    }

    this.log('Rule validation passed', 'success');
    
    return {
      approved: true,
      ruleId: this.getNextRuleId(),
      category
    };
  }
}

module.exports = ConstitutionAgent;
