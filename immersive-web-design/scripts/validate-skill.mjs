#!/usr/bin/env node
/**
 * validate-skill.mjs (Layer 1 — Structural Validation, v3.2)
 * Validates the immersive-web-design Antigravity skill structure:
 * - Required files & non-empty content
 * - Valid SKILL.md YAML frontmatter (`name` + non-empty `description`)
 * - All internal relative Markdown links
 * - Reference routing consistency (every file in references/ linked in SKILL.md)
 * - Duplicate animation pattern IDs & duplicate repository entries
 * - Documented counts matching actual parsed contents
 * - Truthful repository evidence accounting (indexed vs [SRC] vs [DEMO 200] vs [VIS])
 *   — structural index check only; does NOT claim live external URL revalidation.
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
let skillTxt = '';
if (!fs.existsSync(skillMdPath)) {
  errors.push('Missing required SKILL.md');
} else {
  skillTxt = fs.readFileSync(skillMdPath, 'utf8');
  const fmMatch = skillTxt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push('SKILL.md missing YAML frontmatter block');
  } else {
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name:\s*(.+)$/m);
    const descBlock = fm.match(/^description:\s*(?:[>|][-+]?)\s*\r?\n((?:\s+.+\r?\n?)+)|^description:\s*(.+)$/m);
    if (!nameMatch) errors.push('SKILL.md frontmatter missing `name`');
    else if (!/^[a-z0-9-]+$/.test(nameMatch[1].trim())) {
      errors.push(`SKILL.md name "${nameMatch[1].trim()}" must be lowercase hyphenated`);
    }
    const descText = descBlock ? (descBlock[1] || descBlock[2] || '').trim() : '';
    if (!descText || descText.length < 20) {
      errors.push('SKILL.md frontmatter missing meaningful non-empty `description`');
    }
  }
  const lineCount = skillTxt.split(/\r?\n/).length;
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
  'references/scroll-physics-viewport.md',
  'references/interactive-elements.md',
  'references/threejs-webgl.md',
  'references/ecommerce-experiences.md',
  'references/layout-patterns.md',
  'references/mobile-immersive-experience.md',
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

// 3. Check all files are non-empty, validate relative links & routing consistency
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

// Ensure every file in references/ is routed from SKILL.md
const refsDir = path.join(skillRoot, 'references');
if (fs.existsSync(refsDir) && skillTxt) {
  for (const refFile of fs.readdirSync(refsDir).filter((f) => f.endsWith('.md'))) {
    if (!skillTxt.includes(`references/${refFile}`)) {
      errors.push(`Unrouted reference file not linked in SKILL.md: references/${refFile}`);
    }
  }
}

// 4. Animation patterns count + duplicate pattern ID detection
const animPath = path.join(skillRoot, 'references/animation-techniques.md');
let patternCount = 0;
const duplicatePatternIds = [];
if (fs.existsSync(animPath)) {
  const animTxt = fs.readFileSync(animPath, 'utf8');
  const seenIds = new Set();
  for (const m of animTxt.matchAll(/^#{2,3}\s+(\d{2})\.\s+/gm)) {
    const id = m[1];
    patternCount++;
    if (seenIds.has(id)) duplicatePatternIds.push(id);
    seenIds.add(id);
  }
  if (patternCount < 30) errors.push(`Expected >= 30 animation patterns, found ${patternCount}`);
  if (duplicatePatternIds.length) {
    errors.push(`Duplicate animation pattern IDs in animation-techniques.md: ${duplicatePatternIds.join(', ')}`);
  }
}

// 5. Repository index evidence breakdown + duplicate URL/ID detection
const repoIdxPath = path.join(skillRoot, 'references/repository-index.md');
let indexedRepositories = 0;
let sourceInspectedRepositories = 0;
let demoVerifiedRepositories = 0;
let visuallyInspectedRepositories = 0;
const duplicateRepos = [];

if (fs.existsSync(repoIdxPath)) {
  const repoTxt = fs.readFileSync(repoIdxPath, 'utf8');
  const seenUrls = new Set();
  const seenRowIds = new Set();
  const rowRe = /^\|\s*(\d{2})\s*\|\s*\[[^\]]+\]\((https:\/\/github\.com\/[^)]+)\)\s*\|([^\n]+)$/gm;
  for (const m of repoTxt.matchAll(rowRe)) {
    const rowId = m[1];
    const url = m[2].toLowerCase().replace(/\/+$/, '');
    const rest = m[3];
    indexedRepositories++;
    if (seenRowIds.has(rowId) || seenUrls.has(url)) duplicateRepos.push(`${rowId}:${url}`);
    seenRowIds.add(rowId);
    seenUrls.add(url);
    if (rest.includes('`[SRC]`')) sourceInspectedRepositories++;
    if (rest.includes('`[DEMO 200]`')) demoVerifiedRepositories++;
    if (rest.includes('`[VIS]`')) visuallyInspectedRepositories++;
  }
  if (indexedRepositories < 30) errors.push(`Expected >= 30 indexed repositories, found ${indexedRepositories}`);
  if (duplicateRepos.length) errors.push(`Duplicate repository entries found: ${duplicateRepos.join(', ')}`);
}

// 6. Verify documented counts in SKILL.md match actual parsed counts
const examplesDir = path.join(skillRoot, 'examples');
const actualExampleFiles = fs.existsSync(examplesDir) ? walk(examplesDir).length : 0;

if (skillTxt) {
  const patMention = skillTxt.match(/(\d+)\s+reusable animation patterns/i);
  if (patMention && Number(patMention[1]) !== patternCount) {
    errors.push(`SKILL.md documents ${patMention[1]} animation patterns, actual count is ${patternCount}`);
  }
  const exMention = skillTxt.match(/`examples\/`\s*\(`(\d+)`\s+modules\)/i);
  if (exMention && Number(exMention[1]) !== actualExampleFiles) {
    errors.push(`SKILL.md documents ${exMention[1]} example modules, actual count is ${actualExampleFiles}`);
  }
  const repoMention = skillTxt.match(/(?:\*\*)?(\d+)\s+(?:indexed|verified)\s+repos(?:\*\*)?/i);
  if (repoMention && Number(repoMention[1]) !== indexedRepositories) {
    errors.push(`SKILL.md documents ${repoMention[1]} repositories, actual indexed count is ${indexedRepositories}`);
  }
}

const versionMatch = skillTxt.match(/^#\s+.*?\((v[\d.]+)\)/m);
const skillVersion = versionMatch ? versionMatch[1] : 'unknown';

console.log(
  JSON.stringify(
    {
      layer: 'Layer 1 — Structural Validation',
      skillVersion,
      skillRoot,
      totalFiles: allFiles.length,
      exampleModules: actualExampleFiles,
      relativeLinksChecked: mdLinksChecked,
      animationPatterns: patternCount,
      indexedRepositories,
      sourceInspectedRepositories,
      demoVerifiedRepositories,
      visuallyInspectedRepositories,
      repositoryAuditNote:
        'Counts reflect recorded evidence tags in references/repository-index.md; run optional external link revalidation separately to check live upstream URLs.',
      warnings,
      errors,
      passed: errors.length === 0,
    },
    null,
    2
  )
);

process.exit(errors.length === 0 ? 0 : 1);
