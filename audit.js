#!/usr/bin/env node

require('dotenv').config();
const { AuditorAgent } = require('./agents');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('\n🔍 Agent Constitution - Rule Audit\n');
  
  const auditor = new AuditorAgent();
  
  // Run audit
  const results = await auditor.execute();
  
  // Generate report
  const report = auditor.generateAuditReport(results);
  
  // Display report
  console.log('\n' + report);
  
  // Save report to memory
  const reportPath = path.resolve('./memory/audit-report.md');
  fs.writeFileSync(reportPath, report);
  console.log(`\n📄 Full report saved to: ${reportPath}\n`);
  
  // Exit with code based on issues found
  process.exit(results.totalIssues > 0 ? 1 : 0);
}

main().catch(error => {
  console.error('❌ Audit failed:', error.message);
  process.exit(1);
});
