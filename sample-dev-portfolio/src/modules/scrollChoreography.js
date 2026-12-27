/**
 * Master Scroll Choreography & Layout Morphing
 * Combines verified patterns from immersive-web-design:
 * - Single-rAF Lenis + GSAP Ticker sync (Pattern B / Tempus principle)
 * - Instant-LCP Cinematic Hero Reveal & Accessible SplitText v3.13 (Patterns 01 & 07)
 * - Seamless Seam Clip-Path Transition (Pattern 30)
 * - Synchronized Theme Polarity Header/Surface Transitions (Pattern 15)
 * - Clamped Scroll-Velocity Skew & Image Mask Reveals (Patterns 06 & 31)
 * - GSAP Flip Category Filter Morph with polite ARIA announcements (Pattern 25)
 * - Pinned Horizontal Engineering Craft Lab with gsap.matchMedia mobile unpinning (Pattern 05)
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

export async function initScrollChoreography() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  let lenisTick = null;

  // 1. Single-rAF Lenis Smooth Scroll (skipped under reduced motion)
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    lenisTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);
  }

  // Wait for display font metrics before SplitText measures line breaks
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const splits = [];
  const mm = gsap.matchMedia();

  // 2. Synchronized Surface Polarity for Fixed Header (flips at exact header edge 64px)
  const header = document.querySelector('.site-header');
  const syncHeaderTheme = (mode) => {
    if (header) header.dataset.theme = mode;
  };
  syncHeaderTheme('bone');

  gsap.utils.toArray('[data-theme-section]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 64px',
      end: 'bottom 64px',
      onEnter: () => syncHeaderTheme(sec.dataset.themeSection),
      onEnterBack: () => syncHeaderTheme(sec.dataset.themeSection),
    });
  });

  // 3. Responsive & Reduced-Motion Choreography via gsap.matchMedia
  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;

      if (reduceMotion) {
        gsap.set('[data-split-hero], [data-split-scroll], .hero-fade, [data-reveal-stagger], .work-card', {
          clearProps: 'all',
          opacity: 1,
        });
        return;
      }

      // Hero SplitText Masked Line Reveal (Accessible: aria: 'auto', clears mask on complete)
      document.querySelectorAll('[data-split-hero]').forEach((el) => {
        const s = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          aria: 'auto',
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 108,
              duration: 0.9,
              stagger: 0.08,
              ease: 'power4.out',
              delay: 0.05,
              onComplete: () => {
                self.masks?.forEach((m) => (m.style.overflow = 'visible'));
              },
            });
          },
        });
        splits.push(s);
      });

      gsap.from('.hero-fade', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.25,
        ease: 'power3.out',
      });

      // Scroll-Triggered SplitText Headlines
      document.querySelectorAll('[data-split-scroll]').forEach((el) => {
        const s = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          aria: 'auto',
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 108,
              duration: 0.85,
              stagger: 0.06,
              ease: 'power4.out',
              scrollTrigger: { trigger: el, start: 'top 86%', once: true },
              onComplete: () => {
                self.masks?.forEach((m) => (m.style.overflow = 'visible'));
              },
            });
          },
        });
        splits.push(s);
      });

      // Seamless Architectural Seam Expansion into Obsidian Band
      const seamBand = document.querySelector('[data-seam-band]');
      if (seamBand) {
        gsap.fromTo(
          seamBand,
          { clipPath: isDesktop ? 'inset(0% 3.5% 0% 3.5% round 24px)' : 'inset(0% 2% 0% 2% round 14px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: seamBand,
              start: 'top 95%',
              end: 'top 18%',
              scrub: true,
            },
          }
        );
      }

      // Staggered Philosophy Pillars
      ScrollTrigger.batch('[data-reveal-stagger]', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
          ),
      });

      // Architectural Clip-Path Plate Reveals for Work Grid
      gsap.utils.toArray('.work-plate').forEach((plate) => {
        gsap.fromTo(
          plate,
          { clipPath: 'inset(14% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.9,
            ease: 'power4.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: plate, start: 'top 88%', once: true },
          }
        );
      });

      // Clamped Velocity-Reactive Skew across ALL Desktop Work Cards (Pattern 31)
      if (isDesktop) {
        const skewSetters = gsap.utils
          .toArray('.work-card')
          .map((card) => gsap.quickTo(card, 'skewY', { duration: 0.45, ease: 'power3.out' }));
        const applySkew = (val) => skewSetters.forEach((fn) => fn(val));

        ScrollTrigger.create({
          trigger: '#work',
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            applySkew(gsap.utils.clamp(-2.8, 2.8, self.getVelocity() / -600));
          },
          onLeave: () => applySkew(0),
          onLeaveBack: () => applySkew(0),
        });
      }

      // Pinned Horizontal Engineering Craft Lab (Desktop Only; Mobile Uses Native Scroll-Snap)
      const labSection = document.querySelector('#lab');
      const labTrack = document.querySelector('[data-lab-track]');
      const labCounter = document.querySelector('[data-lab-counter]');
      const panels = gsap.utils.toArray('.lab-panel');

      if (isDesktop && labSection && labTrack && panels.length) {
        const getTravel = () => Math.max(0, labTrack.scrollWidth - document.documentElement.clientWidth);

        gsap.to(labTrack, {
          x: () => -getTravel(),
          ease: 'none',
          scrollTrigger: {
            trigger: labSection,
            start: 'top top',
            end: () => `+=${getTravel()}`,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (labCounter) {
                const idx = Math.min(panels.length, Math.floor(self.progress * panels.length) + 1);
                labCounter.textContent = `PANEL ${String(idx).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
              }
            },
          },
        });
      }
    }
  );

  // 4. GSAP Flip Category Filter for Selected Work (Pattern 25)
  const workGrid = document.querySelector('#work-grid');
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const announcer = document.querySelector('[data-live-announcer]');
  const ac = new AbortController();

  filterBtns.forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const cat = btn.dataset.filter || 'all';
        const cards = Array.from(document.querySelectorAll('.work-card'));
        const state = reduced ? null : Flip.getState(cards);
        let visible = 0;

        if (workGrid) {
          workGrid.dataset.filtered = String(cat !== 'all');
        }

        cards.forEach((card) => {
          const match = cat === 'all' || card.dataset.category === cat;
          card.style.display = match ? '' : 'none';
          if (match) visible++;
        });

        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (announcer) announcer.textContent = `Showing ${visible} ${visible === 1 ? 'project' : 'projects'}.`;

        if (!reduced && state) {
          Flip.from(state, {
            duration: 0.55,
            ease: 'power3.inOut',
            stagger: 0.03,
            absolute: true,
            onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
            onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.25 }),
            onComplete: () => ScrollTrigger.refresh(),
          });
        } else {
          ScrollTrigger.refresh();
        }
      },
      { signal: ac.signal }
    );
  });

  // Smooth anchor jumps synced with Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener(
      'click',
      (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -20 });
        else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      },
      { signal: ac.signal }
    );
  });

  return {
    lenis,
    destroy() {
      ac.abort();
      splits.forEach((s) => s.revert());
      mm.revert();
      if (lenisTick) gsap.ticker.remove(lenisTick);
      lenis?.destroy();
    },
  };
}
