const current = process.versions.node;
const [major, minor] = current.split('.').map(Number);

function supported() {
  if (major === 20) return minor >= 19;
  if (major === 22) return minor >= 12;
  return major >= 24;
}

if (supported()) {
  process.exit(0);
}

console.error(`
Ray's Digiverse cannot start on Node.js v${current}.

Angular 21 requires Node.js ^20.19.0, ^22.12.0, or >=24.0.0.
This machine currently uses Node.js v20.15.1 from C:\\Program Files\\nodejs.

Install Node 22 LTS, then open a new PowerShell window:

  winget install OpenJS.NodeJS.LTS

Or with nvm-windows:

  nvm install 22.12.0
  nvm use 22.12.0

Then confirm:

  node -v

You should see v22.12.0 or newer, not v20.15.1.
`);
process.exit(1);
