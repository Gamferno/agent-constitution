#!/usr/bin/env node

require('dotenv').config();
const { Octokit } = require('@octokit/rest');
const RejectionLearningSystem = require('./lib/RejectionLearningSystem');

const REPO_OWNER = process.env.GITHUB_REPO_OWNER;
const REPO_NAME = process.env.GITHUB_REPO_NAME;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function main() {
  console.log('\n🔄 Agent Constitution - PR Status Sync\n');
  
  if (!GITHUB_TOKEN || !REPO_OWNER || !REPO_NAME) {
    console.error('❌ GitHub credentials not configured');
    console.error('   Set GITHUB_TOKEN, GITHUB_REPO_OWNER, and GITHUB_REPO_NAME in .env\n');
    process.exit(1);
  }
  
  const octokit = new Octokit({ auth: GITHUB_TOKEN });
  const learningSystem = new RejectionLearningSystem(octokit);
  
  // Sync PR statuses
  await learningSystem.syncPRStatuses(REPO_OWNER, REPO_NAME);
  
  // Generate rejection report
  const report = learningSystem.generateRejectionReport();
  console.log('\n' + report);
  
  console.log('✅ Sync complete!\n');
}

main().catch(error => {
  console.error('❌ Sync failed:', error.message);
  process.exit(1);
});
