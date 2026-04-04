const BaseAgent = require('./BaseAgent');
const fs = require('fs');

class ReviewerAgent extends BaseAgent {
  constructor() {
    super('ReviewerAgent', 'Performs code review and detects edge cases');
  }

  async execute(code, rules) {
    this.log('Starting code review...');
    
    const issues = [];
    let edgeCase = null;

    // R-002: Error handling for async
    if (code.includes('async') && !code.includes('try') && !code.includes('catch') && !code.includes('.catch(')) {
      issues.push({
        type: 'BLOCKING',
        rule: 'R-002',
        message: 'Async operation without error handling'
      });
    }

    // R-003: Naming
    const badVarMatch = code.match(/\b(let|const|var)\s+([a-z])\s*=/);
    if (badVarMatch && !['i', 'j', 'k'].includes(badVarMatch[2])) {
      issues.push({
        type: 'BLOCKING',
        rule: 'R-003',
        message: `Single-letter variable name '${badVarMatch[2]}' - use descriptive names`
      });
    }

    // Edge case detection: Financial operations
    if ((code.includes('payment') || code.includes('charge') || code.includes('amount')) &&
        !code.includes('validate') && !code.includes('typeof') && !code.includes('Number.isFinite')) {
      edgeCase = {
        description: 'Numeric input validation for financial operations. The code accepts amount/currency without validating that amount is positive, numeric, and within acceptable ranges, or that currency is a valid ISO code.',
        proposedRule: 'All financial operations must validate numeric inputs (type, range, precision) and currency codes against ISO 4217 before processing.',
        reasoning: 'Financial calculations require stricter validation than general input sanitization. Negative amounts, floating-point precision errors, or invalid currency codes can cause real monetary loss.',
        category: 'security'
      };
    }

    this.log(`Review complete: ${issues.length} issues found${edgeCase ? ', 1 edge case detected' : ''}`, 
             issues.length > 0 ? 'warning' : 'success');

    return { issues, edgeCase };
  }
}

module.exports = ReviewerAgent;
