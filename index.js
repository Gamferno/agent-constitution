require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

// Import new multi-agent system
const { ReviewerAgent, ConstitutionAgent } = require('./agents');
const RejectionLearningSystem = require('./lib/RejectionLearningSystem');
const PRManager = require('./lib/PRManager');

const REPO_OWNER = process.env.GITHUB_REPO_OWNER;
const REPO_NAME = process.env.GITHUB_REPO_NAME;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// Initialize Gemini if API key is available
let geminiModel = null;
if (process.env.GEMINI_API_KEY) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash"
    });
  } catch (error) {
    console.log(`⚠️  Gemini initialization error: ${error.message}`);
    console.log('   Falling back to basic review mode\n');
  }
}

// Read code review rules
function loadRules() {
  const rulesContent = fs.readFileSync('./RULES.md', 'utf8');
  console.log('✓ Loaded RULES.md');
  
  const ruleMatches = rulesContent.match(/### R-\d{3}/g) || [];
  console.log(`✓ Found ${ruleMatches.length} rules`);
  
  return rulesContent;
}

// Advanced review using Gemini AI
async function reviewCodeWithGemini(code, rules) {
  const prompt = `You are a senior code reviewer. Review the following code against these rules:

${rules}

Code to review:
\`\`\`javascript
${code}
\`\`\`

Respond in JSON format with:
{
  "issues": [{"type": "BLOCKING" or "SUGGESTION", "rule": "R-00X", "message": "description"}],
  "edgeCase": null or {"description": "...", "proposedRule": "...", "reasoning": "...", "category": "security|validation|style|etc"}
}

If you encounter a situation not covered by the existing rules, populate the edgeCase field with a proposed new rule.`;

  try {
    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    let jsonText = text;
    const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    }
    
    const review = JSON.parse(jsonText);
    return review;
  } catch (error) {
    console.error('Gemini API error, falling back to basic review:', error.message);
    const reviewer = new ReviewerAgent();
    return await reviewer.execute(code, rules);
  }
}

// Perform code review
async function reviewCode(code, rules) {
  if (geminiModel) {
    return await reviewCodeWithGemini(code, rules);
  } else {
    const reviewer = new ReviewerAgent();
    return await reviewer.execute(code, rules);
  }
}

// Bootstrap agent
function bootstrap() {
  console.log('\n🤖 Agent Constitution v2.0.0 - Multi-Agent Governance System\n');
  
  // Check for .env
  if (!GITHUB_TOKEN || !REPO_OWNER || !REPO_NAME) {
    console.log('⚠️  Warning: GitHub credentials not configured');
    console.log('   Copy .env.example to .env and add your credentials\n');
  }
  
  // Check AI provider
  if (geminiModel) {
    console.log('🤖 AI Provider: Google Gemini (enhanced review)');
  } else {
    console.log('💡 AI Provider: Basic rule-based review (add GEMINI_API_KEY for enhanced review)');
  }
  
  // Load rules
  const rules = loadRules();
  
  // Check amendment log
  const amendmentLog = fs.readFileSync('./memory/amendment-log.md', 'utf8');
  const logEntries = amendmentLog.split('\n')
    .filter(l => l.startsWith('|') && !l.includes('Date') && !l.includes('---') && !l.includes('auto-filled'))
    .length;
  console.log(`✓ Amendment history: ${logEntries} proposals logged`);
  
  console.log('\n🎯 New Features:');
  console.log('  ✓ Multi-Agent Architecture (Reviewer, Constitution, Auditor)');
  console.log('  ✓ Rejection-Based Learning');
  console.log('  ✓ Rule Quality Validation');
  console.log('  ✓ Enhanced PR Metadata');
  
  console.log('\n✅ Agent ready for code review\n');
  
  return rules;
}

// Main review function with multi-agent coordination
async function main() {
  const rules = bootstrap();
  
  const codeFilePath = process.argv[2];
  
  if (!codeFilePath) {
    console.log('Usage: node index.js <path-to-code-file>');
    console.log('\nOther commands:');
    console.log('  node audit.js              # Run rule audit');
    console.log('  node sync-prs.js           # Sync PR statuses and learn from rejections');
    console.log('\nExample:');
    console.log('  node index.js samples/sample-normal.js');
    console.log('  node index.js samples/sample-edge.js\n');
    process.exit(1);
  }
  
  if (!fs.existsSync(codeFilePath)) {
    console.error(`Error: File not found: ${codeFilePath}`);
    process.exit(1);
  }
  
  const code = fs.readFileSync(codeFilePath, 'utf8');
  
  console.log(`📄 Reviewing: ${codeFilePath}\n`);
  console.log('─'.repeat(60));
  console.log(code);
  console.log('─'.repeat(60) + '\n');
  
  // STEP 1: Perform review with ReviewerAgent
  const { issues, edgeCase } = await reviewCode(code, rules);
  
  // Display results
  if (issues.length === 0 && !edgeCase) {
    console.log('✅ Code Review Result: PASS\n');
    console.log('No issues found. Code complies with all current rules.\n');
    return;
  }
  
  console.log(`${edgeCase ? '⚠️' : '❌'} Code Review Result: ${edgeCase ? 'REQUIRES_AMENDMENT' : 'FAIL'}\n`);
  
  if (issues.length > 0) {
    console.log('Issues Found:\n');
    issues.forEach(issue => {
      console.log(`  [${issue.type}] Rule ${issue.rule}: ${issue.message}`);
    });
    console.log();
  }
  
  if (edgeCase) {
    console.log('Edge Case Detected:\n');
    console.log(`  ${edgeCase.description}\n`);
    console.log('Proposed Rule:');
    console.log(`  ${edgeCase.proposedRule}\n`);
    console.log('Category:');
    console.log(`  ${edgeCase.category || 'general'}\n`);
    
    // STEP 2: Validate with ConstitutionAgent
    console.log('🔍 Validating proposed rule with Constitution Agent...\n');
    
    const constitutionAgent = new ConstitutionAgent();
    const validation = await constitutionAgent.execute(
      edgeCase.proposedRule,
      edgeCase.reasoning,
      edgeCase.category || 'general'
    );
    
    if (!validation.approved) {
      console.log('❌ Constitution Agent rejected the proposed rule:\n');
      console.log(`   Reason: ${validation.reason}`);
      
      if (validation.issues) {
        console.log('\n   Quality Issues:');
        validation.issues.forEach(issue => {
          console.log(`   - [${issue.type}] ${issue.message}`);
        });
      }
      
      console.log('\n   The amendment will NOT be submitted as a PR.');
      console.log('   The rule needs refinement before proposal.\n');
      return;
    }
    
    console.log('✅ Constitution Agent approved the rule\n');
    
    // STEP 3: Check against rejection history
    console.log('📚 Checking against rejection history...\n');
    
    const learningSystem = new RejectionLearningSystem();
    const rejectionWarnings = learningSystem.checkAgainstRejectionHistory(
      edgeCase.proposedRule,
      edgeCase.category || 'general'
    );
    
    if (rejectionWarnings.length > 0) {
      console.log('⚠️  WARNING: Similar proposals were rejected before:\n');
      rejectionWarnings.forEach(w => {
        console.log(`   - ${w.warning}`);
      });
      console.log();
    } else {
      console.log('✓ No similar rejected proposals found\n');
    }
    
    // STEP 4: Create PR with enhanced metadata
    if (GITHUB_TOKEN && REPO_OWNER && REPO_NAME) {
      console.log('🔄 Creating self-amendment PR with enhanced metadata...\n');
      
      const prManager = new PRManager(REPO_OWNER, REPO_NAME, GITHUB_TOKEN);
      
      const result = await prManager.createAmendmentPR(
        validation.ruleId,
        edgeCase.proposedRule,
        edgeCase.description,
        edgeCase.reasoning,
        edgeCase.category || 'general',
        rejectionWarnings
      );
      
      if (result.success) {
        console.log('✅ Self-Amendment PR Created Successfully!\n');
        console.log(`  Rule ID: ${result.ruleId}`);
        console.log(`  PR #${result.prNumber}: ${result.prUrl}`);
        console.log(`  Branch: ${result.branch}`);
        console.log(`  Category: ${edgeCase.category || 'general'}`);
        console.log('\n  Status: Awaiting human review');
        console.log('  → The agent will not apply this rule until the PR is merged.\n');
        
        // Log to amendment history
        learningSystem.logAmendment(
          result.ruleId,
          result.prNumber,
          'Pending',
          edgeCase.category || 'general',
          edgeCase.proposedRule
        );
        
        console.log('📝 Amendment logged to memory/amendment-log.md\n');
      } else {
        console.log('❌ Failed to create PR:', result.error);
        console.log('   (Amendment logged locally in memory/amendment-log.md)\n');
      }
    } else {
      console.log('ℹ️  GitHub not configured - PR creation skipped');
      console.log('   Configure .env to enable automatic PR creation\n');
    }
  }
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { reviewCode, loadRules };
