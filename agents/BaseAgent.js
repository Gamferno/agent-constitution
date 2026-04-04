const fs = require('fs');
const path = require('path');

class BaseAgent {
  constructor(name, description) {
    this.name = name;
    this.description = description;
  }

  log(message, level = 'info') {
    const prefix = {
      info: '📘',
      success: '✅',
      warning: '⚠️',
      error: '❌'
    }[level] || 'ℹ️';
    
    console.log(`${prefix} [${this.name}] ${message}`);
  }

  readFile(filePath) {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    return fs.readFileSync(fullPath, 'utf8');
  }

  writeFile(filePath, content) {
    const fullPath = path.resolve(filePath);
    fs.writeFileSync(fullPath, content, 'utf8');
  }

  async execute() {
    throw new Error('execute() must be implemented by subclass');
  }
}

module.exports = BaseAgent;
