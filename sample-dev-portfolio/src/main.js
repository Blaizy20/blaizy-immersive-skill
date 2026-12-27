import './styles/tokens.css';
import './styles/layout.css';
import { PROJECTS } from './data/projects.js';
import { initScrollChoreography } from './modules/scrollChoreography.js';
import { initInteractions } from './modules/interactions.js';
import { initHeroWebGL } from './modules/heroCanvas.js';
import { initPhysicsCapabilities } from './modules/physicsSkills.js';

function renderProjectGrid() {
  const grid = document.querySelector('#work-grid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map(
    (p) => `
      <article class="work-card" data-category="${p.category}">
        <button
          type="button"
          class="work-plate"
          data-open-case="${p.id}"
          data-cursor="Inspect"
          aria-label="Inspect case study: ${p.title}"
        >
          <div class="work-plate-art">${p.artworkSvg}</div>
          <div class="work-plate-veil" aria-hidden="true">
            <div class="veil-top">
              <span>CASE ${p.index}</span>
              <span>${p.year}</span>
            </div>
            <div class="veil-bottom">${p.architecture}</div>
          </div>
        </button>

        <div class="work-meta-row">
          <h3 class="work-card-title">${p.title}</h3>
          <span class="work-card-cat">${p.categoryLabel}</span>
        </div>

        <p class="work-card-desc">${p.summary}</p>

        <div class="work-card-footer">
          <span class="work-metrics">${p.metrics}</span>
          <button type="button" class="work-inspect-btn" data-open-case="${p.id}">
            Read Architecture →
          </button>
        </div>
      </article>
    `
  ).join('');
}

async function bootstrap() {
  renderProjectGrid();

  const scroll = await initScrollChoreography();
  const cleanupInteractions = initInteractions({ lenis: scroll.lenis });
  const cleanupPhysics = initPhysicsCapabilities();

  // Hydrate Three.js architectural wave sculpture cleanly after initial semantic paint
  const canvas = document.querySelector('#hero-webgl-canvas');
  let cleanupWebGL = () => {};
  initHeroWebGL(canvas).then((fn) => {
    cleanupWebGL = fn;
  });

  window.addEventListener('beforeunload', () => {
    cleanupWebGL();
    cleanupPhysics();
    cleanupInteractions();
    scroll.destroy();
  });
}

bootstrap();
