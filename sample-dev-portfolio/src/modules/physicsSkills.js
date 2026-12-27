/**
 * Pattern 29: Dynamically-Imported Matter.js DOM-Synced Physics Capabilities Stage
 * - Replaces generic "% skill progress bars" with crisp, accessible HTML discipline
 *   blocks that drop into view when scrolled to and support drag/throw collisions.
 * - Pauses simulation completely when off-screen (IntersectionObserver).
 * - Leaves blocks in a neat static flexbox layout under prefers-reduced-motion.
 */
import { DISCIPLINES } from '../data/projects.js';

export function initPhysicsCapabilities({
  stageSelector = '#physics-stage',
  resetBtnSelector = '[data-physics-reset]',
} = {}) {
  const stage = document.querySelector(stageSelector);
  const resetBtn = document.querySelector(resetBtnSelector);
  if (!stage) return () => {};

  // Populate semantic crisp HTML tokens immediately (zero layout pop, readable by screen readers)
  const tokens = DISCIPLINES.map((item) => {
    const el = document.createElement('div');
    el.className = `craft-token${item.tone !== 'default' ? ` craft-token--${item.tone}` : ''}`;
    el.textContent = item.label;
    stage.appendChild(el);
    return el;
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    if (resetBtn) resetBtn.hidden = true;
    return () => {};
  }

  let Matter = null;
  let engine = null;
  let runner = null;
  let pairs = [];
  let walls = [];
  let rafId = 0;
  let isVisible = false;
  let booted = false;
  const ac = new AbortController();

  const buildWalls = (w, h) => {
    const t = 80;
    return [
      Matter.Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, { isStatic: true }),
      Matter.Bodies.rectangle(-t / 2, h / 2, t, h * 4, { isStatic: true }),
      Matter.Bodies.rectangle(w + t / 2, h / 2, t, h * 4, { isStatic: true }),
    ];
  };

  const dropBodies = () => {
    if (!engine || !Matter) return;
    const rect = stage.getBoundingClientRect();
    pairs.forEach((p, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = Math.max(p.hw + 12, Math.min(rect.width - p.hw - 12, ((col + 0.5) / 3) * rect.width + (Math.random() - 0.5) * 40));
      const y = -45 - row * 58 - col * 20;
      Matter.Body.setPosition(p.body, { x, y });
      Matter.Body.setVelocity(p.body, { x: (Math.random() - 0.5) * 1.4, y: 0 });
      Matter.Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.05);
      Matter.Body.setAngle(p.body, (Math.random() - 0.5) * 0.25);
    });
  };

  const syncDom = () => {
    if (!isVisible || !engine) return;
    for (const { el, body, hw, hh } of pairs) {
      el.style.transform = `translate3d(${(body.position.x - hw).toFixed(1)}px, ${(body.position.y - hh).toFixed(1)}px, 0) rotate(${body.angle.toFixed(3)}rad)`;
    }
    rafId = requestAnimationFrame(syncDom);
  };

  const boot = async () => {
    if (booted) return;
    booted = true;

    // Dynamically import Matter.js only when user actually scrolls near capabilities
    const mod = await import('matter-js');
    Matter = mod.default || mod;

    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;

    engine = Matter.Engine.create({ gravity: { x: 0, y: 1.15 } });
    runner = Matter.Runner.create();

    walls = buildWalls(rect.width, rect.height);
    Matter.Composite.add(engine.world, walls);

    // Measure natural HTML dimensions before positioning absolutely via GPU transforms
    const dims = tokens.map((el) => el.getBoundingClientRect());
    pairs = tokens.map((el, i) => {
      const w = dims[i].width;
      const h = dims[i].height;
      const body = Matter.Bodies.rectangle(rect.width / 2, -60 - i * 45, w, h, {
        chamfer: { radius: 4 },
        restitution: 0.42,
        friction: 0.25,
      });
      el.style.position = 'absolute';
      el.style.top = '0';
      el.style.left = '0';
      el.style.margin = '0';
      return { el, body, hw: w / 2, hh: h / 2 };
    });

    Matter.Composite.add(engine.world, pairs.map((p) => p.body));
    dropBodies();

    const mouse = Matter.Mouse.create(stage);
    // Preserve native page wheel scrolling over the physics container
    mouse.element.removeEventListener('wheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);

    const mc = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Matter.Composite.add(engine.world, mc);

    if (isVisible) {
      Matter.Runner.run(runner, engine);
      rafId = requestAnimationFrame(syncDom);
    }
  };

  resetBtn?.addEventListener('click', dropBodies, { signal: ac.signal });

  const io = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        if (!booted) {
          boot();
        } else if (runner && engine) {
          Matter.Runner.run(runner, engine);
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(syncDom);
        }
      } else {
        cancelAnimationFrame(rafId);
        if (runner && Matter) Matter.Runner.stop(runner);
      }
    },
    { threshold: 0.15 }
  );

  const ro = new ResizeObserver(() => {
    if (!engine || !Matter) return;
    const r = stage.getBoundingClientRect();
    if (!r.width) return;
    Matter.Composite.remove(engine.world, walls);
    walls = buildWalls(r.width, r.height);
    Matter.Composite.add(engine.world, walls);
    // Keep any settled blocks inside resized stage boundaries
    pairs.forEach((p) => {
      const clampedX = Math.max(p.hw + 8, Math.min(r.width - p.hw - 8, p.body.position.x));
      const clampedY = Math.min(r.height - p.hh - 4, p.body.position.y);
      Matter.Body.setPosition(p.body, { x: clampedX, y: clampedY });
    });
  });

  io.observe(stage);
  ro.observe(stage);

  return () => {
    ac.abort();
    io.disconnect();
    ro.disconnect();
    cancelAnimationFrame(rafId);
    if (runner && Matter) Matter.Runner.stop(runner);
    if (engine && Matter) Matter.Engine.clear(engine);
  };
}
