const fs = require('fs');

function tokenizeFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let c = fs.readFileSync(filePath, 'utf8');

  c = c.replace(/color:\s*"#e8eef7"/gi, 'color: "var(--text-primary, #e8eef7)"');
  c = c.replace(/color:\s*"#2ee6d6"/gi, 'color: "var(--color-primary, #2ee6d6)"');
  c = c.replace(/color:\s*"#3ddc84"/gi, 'color: "var(--color-success, #3ddc84)"');
  c = c.replace(/color:\s*"#8a98ad"/gi, 'color: "var(--text-muted, #8a98ad)"');
  c = c.replace(/color:\s*"#ff4d5e"/gi, 'color: "var(--color-danger, #ff4d5e)"');

  c = c.replace(/border:\s*"1px solid #2ee6d6"/gi, 'border: "1px solid var(--color-primary, #2ee6d6)"');
  c = c.replace(/border:\s*"1px solid #3ddc84"/gi, 'border: "1px solid var(--color-success, #3ddc84)"');
  c = c.replace(/border:\s*"1px solid #ff4d5e"/gi, 'border: "1px solid var(--color-danger, #ff4d5e)"');

  fs.writeFileSync(filePath, c, 'utf8');
  console.log(`Tokenized: ${filePath}`);
}

tokenizeFile('components/vault-lens/GateStepper.js');
tokenizeFile('components/vault-lens/CascadingGeoDropdown.js');
