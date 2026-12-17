import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function launch(name, args, colorCode) {
  const child = spawn(npmCmd, args, {
    cwd: rootDir,
    stdio: 'pipe',
    shell: isWin
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean);
    for (const line of lines) {
      console.log(`\x1b[${colorCode}m[${name}]\x1b[0m ${line}`);
    }
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean);
    for (const line of lines) {
      console.error(`\x1b[${colorCode}m[${name}]\x1b[0m ${line}`);
    }
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`\x1b[31m[${name}] exited with code ${code}\x1b[0m`);
    }
  });

  return child;
}

const server = launch('SERVER', ['--prefix', 'server', 'run', 'dev'], '36');
const client = launch('CLIENT', ['--prefix', 'client', 'run', 'dev'], '35');

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
