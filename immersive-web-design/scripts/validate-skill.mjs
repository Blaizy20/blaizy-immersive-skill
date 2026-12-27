#!/usr/bin/env node
/**
 * validate-skill.mjs
 * Validates the immersive-web-design Antigravity skill structure, SKILL.md
 * YAML frontmatter, internal relative markdown links, non-empty files,
 * 30+ animation pattern coverage, and verified repository count.
 *
 * Usage:
 *   node scripts/validate-skill.mjs [skill-root-dir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(process.argv[2] || path.join(__dirname, '..'));

const errors = [];
const warnings = [];

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

// 1. Validate SKILL.md & YAML Frontmatter
const skillMdPath = path.join(skillRoot, 'SKILL.md');
if (!fs.existsSync(skillMdPath)) {
  errors.push('Missing required SKILL.md');
} else {
  const txt = fs.readFileSync(skillMdPath, 'utf8');
  const fmMatch = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push('SKILL.md missing YAML frontmatter block');
  } else {
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name:\s*(.+)$/m);
    const descMatch = fm.match(/^description:/m);
    if (!nameMatch) errors.push('SKILL.md frontmatter missing `name`');
    else if (!/^[a-z0-9-]+$/.test(nameMatch[1].trim())) {
      errors.push(`SKILL.md name "${nameMatch[1].trim()}" must be lowercase hyphenated`);
    }
    if (!descMatch) errors.push('SKILL.md frontmatter missing `description`');
  }
  const lineCount = txt.split(/\r?\n/).length;
  if (lineCount > 180) warnings.push(`SKILL.md is ${lineCount} lines (keep concise <= 180 lines for progressive disclosure)`);
}

// 2. Validate required reference files & template files
const requiredFiles = [
  'SKILL.md',
  'references/repository-index.md',
  'references/design-principles.md',
  'references/creative-directions.md',
  'references/asset-direction.md',
  'references/brand-voice-content.md',
  'references/animation-techniques.md',
  'references/scroll-storytelling.md',
  'references/interactive-elements.md',
  'references/threejs-webgl.md',
  'references/ecommerce-experiences.md',
  'references/layout-patterns.md',
  'references/technology-selection.md',
  'references/performance.md',
  'references/accessibility.md',
  'references/anti-generic-design.md',
  'templates/creative-brief.md',
  'templates/animation-storyboard.md',
  'templates/design-audit.md',
  'templates/implementation-plan.md',
];

for (const rel of requiredFiles) {
  if (!fs.existsSync(path.join(skillRoot, rel))) {
    errors.push(`Missing required file: ${rel}`);
  }
}

// 3. Check all files are non-empty & validate all relative markdown links
const allFiles = walk(skillRoot);
let mdLinksChecked = 0;

for (const file of allFiles) {
  const stat = fs.statSync(file);
  const rel = path.relative(skillRoot, file);
  if (stat.size < 40) {
    errors.push(`File appears empty or stub (${stat.size} bytes): ${rel}`);
  }

  if (file.endsWith('.md')) {
    const content = fs.readFileSync(file, 'utf8');
    const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
    let m;
    while ((m = linkRe.exec(content)) !== null) {
      const target = m[1].split('#')[0].trim();
      if (!target || /^(https?:|mailto:|file:|#)/i.test(target)) continue;
      mdLinksChecked++;
      const resolved = path.resolve(path.dirname(file), target);
      if (!fs.existsSync(resolved)) {
        errors.push(`Broken relative link in ${rel} -> ${target}`);
      }
    }
  }
}

// 4. Verify >= 30 animation patterns & >= 30 verified repositories
const animPath = path.join(skillRoot, 'references/animation-techniques.md');
let patternCount = 0;
if (fs.existsSync(animPath)) {
  const animTxt = fs.readFileSync(animPath, 'utf8');
  const matches = animTxt.match(/^#{2,3}\s+\d{2}\.\s+/gm) || [];
  patternCount = matches.length;
  if (patternCount < 30) errors.push(`Expected >= 30 animation patterns, found ${patternCount}`);
}

const repoIdxPath = path.join(skillRoot, 'references/repository-index.md');
let repoCount = 0;
if (fs.existsSync(repoIdxPath)) {
  const repoTxt = fs.readFileSync(repoIdxPath, 'utf8');
  const rows = repoTxt.match(/^\|\s*\d{2}\s*\|\s*\[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)/gm) || [];
  repoCount = rows.length;
  if (repoCount < 30) errors.push(`Expected >= 30 verified repositories, found ${repoCount}`);
}

console.log(JSON.stringify({
  skillRoot,
  totalFiles: allFiles.length,
  relativeLinksChecked: mdLinksChecked,
  animationPatterns: patternCount,
  verifiedRepositories: repoCount,
  warnings,
  errors,
  passed: errors.length === 0,
}, null, 2));

process.exit(errors.length === 0 ? 0 : 1);
