#!/usr/bin/env node
/**
 * validate-implementation.mjs (Layer 2 — Dev-Repo Implementation Validation)
 * Checks:
 * 1. JavaScript syntax across all skill examples, skill scripts, and V3.2 prototypes
 * 2. Local image/asset resolution across V3.2 prototypes
 * 3. Reproducible automated contract & regression tests (node --test)
 * 4. Vite production build of v3-prototypes
 * 5. Honest reporting of TSX typecheck / Playwright Layer 3 availability
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const protoRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(protoRoot, '..');
const skillRoot = path.join(repoRoot, 'immersive-web-design');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const results = {
  layer: 'Layer 2 — Implementation Validation',
  jsSyntax: { checked: 0, errors: [] },
  tsxCompatibility: { status: 'skipped', reason: '' },
  localAssets: { checked: 0, missing: [] },
  contractTests: { passed: false, summary: '' },
  productionBuild: { passed: false, summary: '' },
  browserE2E: { status: 'skipped', reason: '' },
};

// 1. JS / MJS syntax check across all blueprints, scripts, and V3.2 source modules
const jsFiles = [
  ...walk(path.join(skillRoot, 'examples')),
  ...walk(path.join(skillRoot, 'scripts')),
  ...walk(path.join(protoRoot, 'src')),
  ...walk(path.join(protoRoot, 'tests')),
].filter((f) => /\.(js|mjs)$/.test(f));

for (const file of jsFiles) {
  results.jsSyntax.checked++;
  const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (res.status !== 0) {
    results.jsSyntax.errors.push({ file: path.relative(repoRoot, file), stderr: (res.stderr || '').trim() });
  }
}

// 2. TSX syntax check (via esbuild bundled inside Vite if available; never claims full tsc without types)
const tsxFiles = walk(path.join(skillRoot, 'examples')).filter((f) => /\.tsx?$/.test(f));
try {
  const esbuildPath = path.join(protoRoot, 'node_modules', 'esbuild');
  if (fs.existsSync(esbuildPath)) {
    const esbuild = await import('file://' + path.join(esbuildPath, 'lib', 'main.js').replace(/\\/g, '/'));
    for (const file of tsxFiles) {
      const code = fs.readFileSync(file, 'utf8');
      await esbuild.transform(code, { loader: file.endsWith('.tsx') ? 'tsx' : 'ts' });
    }
    results.tsxCompatibility = {
      status: 'syntax-verified',
      filesChecked: tsxFiles.length,
      reason: 'Parsed cleanly with esbuild TSX loader (full React/R3F typechecking requires project-level tsc + @types/react).',
    };
  } else {
    results.tsxCompatibility = { status: 'skipped', reason: 'No TypeScript/esbuild parser installed.' };
  }
} catch (err) {
  results.tsxCompatibility = { status: 'failed', reason: String(err.message || err) };
}

// 3. Check local /images/* asset references across V3.2 HTML & JS
const protoCode = [
  ...fs.readdirSync(protoRoot).filter((f) => f.endsWith('.html')).map((f) => path.join(protoRoot, f)),
  ...walk(path.join(protoRoot, 'src')),
];
for (const file of protoCode) {
  const txt = fs.readFileSync(file, 'utf8');
  for (const m of txt.matchAll(/['"`](\/images\/[^'"`]+)['"`]/g)) {
    results.localAssets.checked++;
    const assetPath = path.join(protoRoot, 'public', m[1]);
    if (!fs.existsSync(assetPath)) {
      results.localAssets.missing.push({ file: path.relative(repoRoot, file), asset: m[1] });
    }
  }
}

// 4. Run reproducible Node contract tests
const testRun = spawnSync(process.execPath, ['--test', path.join(protoRoot, 'tests', 'contracts.test.mjs')], {
  encoding: 'utf8',
});
results.contractTests = {
  passed: testRun.status === 0,
  summary: (testRun.stdout || testRun.stderr || '').trim().split(/\r?\n/).slice(-8).join('\n'),
};

// 5. Run Vite production build
const buildRun = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], {
  cwd: protoRoot,
  encoding: 'utf8',
  shell: process.platform === 'win32',
});
results.productionBuild = {
  passed: buildRun.status === 0,
  summary: (buildRun.stdout || buildRun.stderr || '').trim().split(/\r?\n/).slice(-6).join('\n'),
};

// 6. Layer 3 Browser E2E availability check (honest SKIPPED reporting if Playwright unavailable)
const hasPlaywright = fs.existsSync(path.join(protoRoot, 'node_modules', 'playwright'));
results.browserE2E = hasPlaywright
  ? { status: 'available', reason: 'Playwright installed — run optional Layer 3 E2E suite separately.' }
  : {
      status: 'skipped',
      reason: 'Playwright is not installed in dev dependencies (kept optional to avoid heavy browser binary bloat in skill).',
    };

const overallPassed =
  results.jsSyntax.errors.length === 0 &&
  results.tsxCompatibility.status !== 'failed' &&
  results.localAssets.missing.length === 0 &&
  results.contractTests.passed &&
  results.productionBuild.passed;

console.log(JSON.stringify({ ...results, passed: overallPassed }, null, 2));
process.exit(overallPassed ? 0 : 1);
