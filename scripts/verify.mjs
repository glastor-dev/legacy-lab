import { spawn } from 'node:child_process';

function run(cmd, args, label, { env } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: 'inherit',
      env: env ?? process.env,
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) return resolve();
      const err = new Error(`${label} falló (exit code ${code})`);
      err.exitCode = code;
      reject(err);
    });
  });
}

async function main() {
  const isWin = process.platform === 'win32';
  const cleanEnv = { ...process.env, DEBUG: '' };

  const runPnpm = (args, label) => {
    if (isWin) {
      return run('cmd.exe', ['/d', '/s', '/c', 'pnpm', ...args], label, { env: cleanEnv });
    }
    return run('pnpm', args, label, { env: cleanEnv });
  };

  await runPnpm(['-s', 'exec', 'tsc', '-p', 'tsconfig.json', '--noEmit'], 'Typecheck');
  await runPnpm(['-s', 'run', 'build'], 'Build');
  await run(process.execPath, ['scripts/sanity-check.mjs'], 'Sanity check', { env: cleanEnv });

  console.log('verify: OK');
}

try {
  await main();
} catch (err) {
  console.error(String(err?.message ?? err));
  process.exitCode = err?.exitCode ?? 1;
}
