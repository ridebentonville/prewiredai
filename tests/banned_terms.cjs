const fs = require('node:fs');
const path = require('node:path');

function loadTerms() {
  const { BANNED_TERMS_FILE, BANNED_TERMS } = process.env;
  if (BANNED_TERMS_FILE) return fs.readFileSync(BANNED_TERMS_FILE, 'utf8').split('\n');
  if (BANNED_TERMS) return BANNED_TERMS.split(/[,\n]/);

  const local = path.resolve(__dirname, '../.banned-terms.local');
  return fs.existsSync(local) ? fs.readFileSync(local, 'utf8').split('\n') : [];
}

const sources = loadTerms().map(line => line.trim()).filter(line => line && !line.startsWith('#'));
if (!sources.length) console.log('Blocklist not configured. Skipping banned-term checks.');

const patterns = sources.map((source, index) => {
  try {
    return new RegExp(source, 'i');
  } catch {
    throw new Error(`Invalid blocklist pattern at entry ${index + 1}`);
  }
});

module.exports = {
  test: text => patterns.some(pattern => pattern.test(text)),
};
