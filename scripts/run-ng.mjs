import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const ngCli = join(projectRoot, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

function supported(version) {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
  if (major === 20) return minor >= 19;
  if (major === 22) return minor >= 12;
  return major >= 24;
}

function versionOf(exe) {
  const result = spawnSync(exe, ['-v'], { encoding: 'utf8' });
  if (result.status !== 0) return null;
  return (result.stdout || result.stderr || '').trim();
}

function collectCandidates() {
  const home = homedir();
  const local = process.env.LOCALAPPDATA || join(home, 'AppData', 'Local');
  const roaming = process.env.APPDATA || join(home, 'AppData', 'Roaming');
  const candidates = [
    process.env.RAYS_NODE,
    process.execPath,
    join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe'),
    join(local, 'Programs', 'nodejs', 'node.exe'),
    join(local, 'Programs', 'cursor', 'resources', 'app', 'resources', 'helpers', 'node.exe'),
    join(local, 'Programs', 'cursor', '_', 'resources', 'app', 'resources', 'helpers', 'node.exe'),
  ];

  const nvmRoots = [
    process.env.NVM_HOME,
    join(roaming, 'nvm'),
    join(local, 'nvm'),
  ].filter(Boolean);

  for (const root of nvmRoots) {
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (entry.isDirectory() && /^v?\d+/.test(entry.name)) {
        candidates.push(join(root, entry.name, 'node.exe'));
      }
    }
  }

  const fnmRoot = join(local, 'fnm_multishells');
  if (existsSync(fnmRoot)) {
    candidates.push(join(local, 'fnm', 'aliases', 'default', 'bin', 'node.exe'));
  }

  const which = spawnSync('where.exe', ['node'], { encoding: 'utf8' });
  if (which.status === 0) {
    for (const line of which.stdout.split(/\r?\n/)) {
      if (line.trim()) candidates.push(line.trim());
    }
  }

  return [...new Set(candidates.filter(Boolean))];
}

function findSupportedNode() {
  if (supported(process.versions.node)) {
    return { exe: process.execPath, version: process.versions.node };
  }

  for (const exe of collectCandidates()) {
    if (!existsSync(exe)) continue;
    const version = versionOf(exe);
    if (version && supported(version)) {
      return { exe, version: version.replace(/^v/, '') };
    }
  }

  return null;
}

if (!existsSync(ngCli)) {
  console.error('Local Angular CLI is missing. Run npm install in D:\\Projects\\rays-digiverse first.');
  process.exit(1);
}

const selected = findSupportedNode();
if (!selected) {
  console.error(`
Ray's Digiverse cannot start on Node.js v${process.versions.node}.

Angular 21 requires Node.js ^20.19.0, ^22.12.0, or >=24.0.0.
Do not run bare "ng serve". The global Angular CLI on this PC is 17.3.8 and
Node is 20.15.1, which produces:

  require() of ES Module ...\\vite\\dist\\node\\index.js ... not supported

Install Node 22 LTS, open a new PowerShell window, then:

  cd D:\\Projects\\rays-digiverse
  npm install
  npm start
`);
  process.exit(1);
}

if (selected.exe !== process.execPath) {
  console.log(`Using Node.js v${selected.version} from ${selected.exe}`);
}

const child = spawn(selected.exe, [ngCli, ...process.argv.slice(2)], {
  cwd: projectRoot,
  stdio: 'inherit',
  env: {
    ...process.env,
    PATH: `${dirname(selected.exe)}${delimiter}${process.env.PATH || ''}`,
  },
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
