/**
 * Pattern 29: DOM-Synced 2D Physics Falling Tags (Matter.js)
 * - Keeps real, crisp, accessible HTML elements synchronized to Matter.js rigid bodies
 *   via GPU translate3d + rotate.
 * - Starts dropping ONLY when scrolled into view and pauses Runner automatically
 *   when off-screen (IntersectionObserver).
 * - Under prefers-reduced-motion, leaves tags in their clean static flexbox layout.
 */
export async function initPhysicsTagsStage(containerSelector = '.physics-stage') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const container = document.querySelector(containerSelector);
  if (!container) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return () => {};

  const items = Array.from(container.querySelectorAll('[data-physics-item]'));
  if (!items.length) return () => {};

  let disposed = false;
  let io = null;
  let ro = null;
  const ac = new AbortController();

  // Dynamic import keeps Matter.js out of the initial critical bundle
  const Matter = await import('matter-js');
  if (disposed) return () => {};
  const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint } = Matter;

  let engine = null;
  let runner = null;
  let rafId = 0;
  let initialized = false;
  let isVisible = false;
  let pairs = [];
  let walls = [];

  const createWalls = (w, h) => {
    const t = 80;
    return [
      Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, { isStatic: true }), // floor
      Bodies.rectangle(-t / 2, h / 2, t, h * 3, { isStatic: true }),        // left
      Bodies.rectangle(w + t / 2, h / 2, t, h * 3, { isStatic: true }),     // right
    ];
  };

  const syncDom = () => {
    if (disposed || !isVisible || document.hidden || !engine) return;
    for (const { el, body, hw, hh } of pairs) {
      el.style.transform = `translate3d(${(body.position.x - hw).toFixed(1)}px, ${(body.position.y - hh).toFixed(1)}px, 0) rotate(${body.angle.toFixed(3)}rad)`;
    }
    rafId = requestAnimationFrame(syncDom);
  };

  const boot = () => {
    if (initialized) return;
    initialized = true;

    const rect = container.getBoundingClientRect();
    engine = Engine.create({ gravity: { x: 0, y: 1.15 } });
    runner = Runner.create();

    walls = createWalls(rect.width, rect.height);
    Composite.add(engine.world, walls);

    // Measure natural HTML pill dimensions before switching to absolute GPU sync
    pairs = items.map((el, i) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(r.width, Math.min(rect.width - r.width, ((i + 0.5) / items.length) * rect.width));
      const y = -40 - i * 48;
      const body = Bodies.rectangle(x, y, r.width, r.height, {
        chamfer: { radius: Math.min(r.height / 2, 24) },
        restitution: 0.45,
        friction: 0.25,
        angle: (Math.random() - 0.5) * 0.3,
      });
      el.style.position = 'absolute';
      el.style.top = '0';
      el.style.left = '0';
      el.style.margin = '0';
      return { el, body, hw: r.width / 2, hh: r.height / 2 };
    });

    Composite.add(engine.world, pairs.map((p) => p.body));

    // Pointer drag & throw (preserve vertical page scroll outside grabbed items)
    const mouse = Mouse.create(container);
    mouse.element.removeEventListener('wheel', mouse.mousewheel);
    mouse.element.removeEventListener('DOMMouseScroll', mouse.mousewheel);

    const mc = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.18, render: { visible: false } },
    });
    Composite.add(engine.world, mc);

    Runner.run(runner, engine);
  };

  io = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !document.hidden) {
        boot();
        if (runner && engine) Runner.run(runner, engine);
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(syncDom);
      } else {
        cancelAnimationFrame(rafId);
        if (runner) Runner.stop(runner);
      }
    },
    { threshold: 0.15 }
  );

  ro = new ResizeObserver(() => {
    if (disposed || !engine) return;
    const r = container.getBoundingClientRect();
    Composite.remove(engine.world, walls);
    walls = createWalls(r.width, r.height);
    Composite.add(engine.world, walls);
  });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (disposed) return;
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        if (runner) Runner.stop(runner);
      } else if (isVisible && runner && engine) {
        Runner.run(runner, engine);
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(syncDom);
      }
    },
    { signal: ac.signal }
  );

  io.observe(container);
  ro.observe(container);

  return () => {
    disposed = true;
    ac.abort();
    io?.disconnect();
    ro?.disconnect();
    cancelAnimationFrame(rafId);
    if (runner) Runner.stop(runner);
    if (engine) Engine.clear(engine);
  };
}
