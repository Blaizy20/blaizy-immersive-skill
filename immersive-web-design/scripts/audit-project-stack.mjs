#!/usr/bin/env node
/**
 * audit-project-stack.mjs
 * Inspects a target project workspace BEFORE choosing motion or 3D libraries,
 * ensuring the skill adapts to the existing stack without redundant installs.
 *
 * Usage:
 *   node scripts/audit-project-stack.mjs [target-project-dir]
 */
import fs from 'node:fs';
import path from 'node:path';

const targetDir = path.resolve(process.argv[2] || process.cwd());
const pkgPath = path.join(targetDir, 'package.json');

const report = {
  targetDir,
  hasPackageJson: fs.existsSync(pkgPath),
  frameworks: [],
  styling: [],
  motionAndScroll: [],
  webglAnd3D: [],
  physicsAndMedia: [],
  recommendations: [],
};

if (!report.hasPackageJson) {
  const htmlFiles = fs.existsSync(targetDir)
    ? fs.readdirSync(targetDir).filter((f) => f.endsWith('.html'))
    : [];
  report.frameworks.push(htmlFiles.length ? 'Vanilla HTML/CSS/JS' : 'Unknown / Empty Workspace');
  report.recommendations.push(
    'Prefer Native CSS, CSS Scroll-Driven Animations, and View Transitions API first; load ESM GSAP/Lenis/OGL only if Level 3-4 interactivity is justified.'
  );
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
const has = (name) => Object.prototype.hasOwnProperty.call(allDeps, name);

const checkMap = [
  ['frameworks', ['next', 'astro', 'react', 'vue', 'nuxt', 'svelte', '@sveltejs/kit', 'vite', 'solid-js']],
  ['styling', ['tailwindcss', '@tailwindcss/vite', 'sass', 'styled-components', '@emotion/react', 'postcss']],
  ['motionAndScroll', ['gsap', '@gsap/react', 'motion', 'framer-motion', 'motion-v', 'animejs', 'lenis', 'tempus', '@barba/core', 'swup', 'swiper']],
  ['webglAnd3D', ['three', '@react-three/fiber', '@react-three/drei', 'ogl', 'pixi.js', 'curtainsjs', '@splinetool/react-spline', 'postprocessing']],
  ['physicsAndMedia', ['matter-js', '@dimforge/rapier2d', '@dimforge/rapier3d', '@dimforge/rapier3d-compat', '@react-three/rapier', 'lottie-web', '@rive-app/react-canvas', '@rive-app/canvas']],
];

for (const [bucket, names] of checkMap) {
  for (const n of names) {
    if (has(n)) report[bucket].push(`${n}@${allDeps[n]}`);
  }
}

if (report.motionAndScroll.length) {
  report.recommendations.push(
    `Reuse already-installed motion packages (${report.motionAndScroll.join(', ')}) before adding new libraries.`
  );
} else {
  report.recommendations.push(
    'No motion libraries installed. Use Native CSS / View Transitions / CSS Scroll-Driven Animations for Level 1-2; add GSAP or Motion only when Level 3+ choreography warrants it.'
  );
}

if (report.webglAnd3D.length) {
  report.recommendations.push(
    '3D/WebGL stack detected: enforce DPR capping (<=2 desktop, <=1.5 mobile), dynamic code-splitting, IntersectionObserver off-screen pause, and full GPU disposal.'
  );
}

console.log(JSON.stringify(report, null, 2));
