import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();

const IGNORE_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.vercel',
]);

const TARGET_EXTS = new Set(['.ts', '.tsx', '.md']);

function isLikelyWorkflowYamlLine(line) {
  const trimmed = line.trimStart();
  return (
    /^name:\s+/.test(trimmed) ||
    /^on:\s*$/.test(trimmed) ||
    /^on:\s+/.test(trimmed) ||
    /^jobs:\s*$/.test(trimmed) ||
    /^workflow_call:\s*$/.test(trimmed) ||
    /^uses:\s+/.test(trimmed) ||
    /^run:\s+/.test(trimmed)
  );
}

function isLikelyPackageJsonLine(line) {
  const trimmed = line.trimStart();
  return /^"(dependencies|devDependencies|scripts|packageManager|version|name)"\s*:/.test(trimmed);
}

function isLikelyContamination(line) {
  if (line.includes('pnpm dlx snyk@latest')) return true;
  if (line.includes('workflow_call:')) return true;
  if (line.includes('name: Snyk')) return true;
  return false;
}

function isBinaryPath(filePath) {
  const lower = filePath.toLowerCase();
  return lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.gif');
}

async function* walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      yield* walk(fullPath);
      continue;
    }

    if (!entry.isFile()) continue;
    if (isBinaryPath(fullPath)) continue;

    const ext = path.extname(entry.name);
    if (!TARGET_EXTS.has(ext)) continue;

    yield fullPath;
  }
}

function toRel(p) {
  return path.relative(ROOT, p).split(path.sep).join('/');
}

function scanLines(lines, fileExt) {
  const findings = [];

  // Para Markdown: ignorar bloques de código fenced ```
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;

    if (fileExt === '.md') {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
    }

    // Heurísticas conservadoras: estas strings casi nunca deberían estar en TS/TSX/MD fuera de fences.
    if (isLikelyContamination(line)) {
      findings.push({ lineNo, reason: 'texto pegado (Snyk/workflow) detectado', line });
      continue;
    }

    // YAML de workflows dentro de TS/TSX/MD suele ser una señal de pegado accidental.
    if (isLikelyWorkflowYamlLine(line)) {
      // Evitar falsos positivos por frases tipo "run:" en Markdown normal.
      const suspicious =
        line.includes('workflow') ||
        line.includes('actions/') ||
        line.includes('pnpm ') ||
        line.includes('snyk') ||
        line.includes('checkout') ||
        line.includes('setup-node') ||
        line.includes('pnpm/action-setup');

      if (suspicious) {
        findings.push({ lineNo, reason: 'parece YAML de GitHub Actions pegado', line });
      }
      continue;
    }

    // JSON tipo package.json dentro de TSX/MD fuera de fences.
    if (fileExt !== '.json' && isLikelyPackageJsonLine(line)) {
      findings.push({ lineNo, reason: 'parece fragmento de package.json pegado', line });
      continue;
    }
  }

  return findings;
}

async function main() {
  const allFindings = [];

  for await (const filePath of walk(ROOT)) {
    const ext = path.extname(filePath);
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    const findings = scanLines(lines, ext);
    if (findings.length) {
      allFindings.push({ filePath, findings });
    }
  }

  if (!allFindings.length) {
    console.log('sanity-check: OK');
    return;
  }

  console.error('sanity-check: FALLÓ (posible texto pegado en archivos fuente)');
  for (const { filePath, findings } of allFindings) {
    for (const f of findings) {
      console.error(`- ${toRel(filePath)}:${f.lineNo} ${f.reason}`);
      console.error(`  ${f.line.trimEnd()}`);
    }
  }

  process.exitCode = 1;
}

await main();
