/**
 * Scenario 5: KINETIC SOUND 26 — Neo-Brutalist + Playful Interactive Festival
 * - Scroll-scrubbed opposing kinetic typography marquees (Pattern 21)
 * - Strictly click/key-triggered Web Audio API synthesizer soundcheck pads (0 external audio files)
 * - Filterable live timetable + snappy pass claim feedback
 */
import './festival.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = document.querySelector('#fest-live');

// 1. Opposite-Direction Scroll-Driven Kinetic Marquees (Pattern 21)
if (!reduced) {
  gsap.utils.toArray('[data-marquee-dir]').forEach((row) => {
    const dir = Number(row.dataset.marqueeDir || -1);
    gsap.fromTo(
      row,
      { xPercent: dir * -5 },
      {
        xPercent: dir * 8,
        ease: 'none',
        scrollTrigger: { trigger: '.fs-marquee-band', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      }
    );
  });
}

// 2. Native Web Audio API Modular Soundcheck Pads (Click or Keys 1-4)
let audioCtx = null;
function getAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx?.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function triggerSound(padIndex) {
  const ctx = getAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  if (padIndex === 0) {
    // Sub Bass 55Hz Punch
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.22);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.46);
  } else if (padIndex === 1) {
    // Acid Saw 303 Squelch
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130.8, now);
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(12, now);
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.34);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(filter).connect(gain);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (padIndex === 2) {
    // Glass Atrium FM Chime
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    carrier.frequency.setValueAtTime(587.33, now);
    mod.frequency.setValueAtTime(1174.6, now);
    modGain.gain.setValueAtTime(220, now);
    modGain.gain.exponentialRampToValueAtTime(1, now + 0.45);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    mod.connect(modGain).connect(carrier.frequency);
    carrier.connect(gain);
    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 0.66);
    mod.stop(now + 0.66);
  } else {
    // Warm Fifth Chord Pad
    [220, 329.63, 440].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.78);
    });
  }
}

const pads = Array.from(document.querySelectorAll('[data-pad]'));
function firePad(idx) {
  const pad = pads[idx];
  if (!pad) return;
  triggerSound(idx);
  pad.dataset.playing = 'true';
  live.textContent = `Played ${pad.querySelector('strong').textContent} room preview.`;
  clearTimeout(pad._t);
  pad._t = setTimeout(() => delete pad.dataset.playing, 360);
}

pads.forEach((p, idx) => p.addEventListener('click', () => firePad(idx)));
window.addEventListener('keydown', (e) => {
  if (['1', '2', '3', '4'].includes(e.key) && document.activeElement.tagName !== 'INPUT') {
    firePad(Number(e.key) - 1);
  }
});

// 3. Interactive Schedule Filter
const SLOTS = [
  { day: 'FRI', time: '21:00', artist: 'Kira Tanaka — Live Modular Array', room: 'MAIN FOUNDRY', format: 'Eurorack + Laser' },
  { day: 'FRI', time: '23:30', artist: 'Sub-Bass Foundry', room: 'CONCRETE VAULT', format: 'Hardware Techno' },
  { day: 'SAT', time: '18:00', artist: 'Ryo & Maren — Spatial Glass', room: 'GLASS ATRIUM', format: 'Quadraphonic Ambient' },
  { day: 'SAT', time: '22:00', artist: 'Polymorph Collective', room: 'MAIN FOUNDRY', format: 'Live AV + Drum Machines' },
  { day: 'SUN', time: '06:00', artist: 'Dawn Tape Loops', room: 'ROOFTOP DECK', format: 'Reel-to-Reel Set' },
  { day: 'SUN', time: '20:00', artist: 'Closing Patchwork Ensemble', room: 'MAIN FOUNDRY', format: '8-Artist Improvisation' },
];

const listHost = document.querySelector('#schedule-list');
const dayBtns = Array.from(document.querySelectorAll('[data-day]'));

function renderSchedule(day = 'all') {
  const items = day === 'all' ? SLOTS : SLOTS.filter((s) => s.day === day);
  listHost.innerHTML = items
    .map(
      (s) => `
      <div class="fs-slot">
        <span class="mono" style="font-weight:700">${s.day} · ${s.time}</span>
        <span class="fs-slot-act">${s.artist}</span>
        <span class="mono" style="font-size:0.74rem;opacity:0.75">${s.format}</span>
        <span class="fs-slot-room mono">${s.room}</span>
      </div>
    `
    )
    .join('');
  live.textContent = `Showing ${items.length} festival sets.`;
}

dayBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    dayBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    renderSchedule(btn.dataset.day);
  });
});

renderSchedule('all');

// 4. Pass Selection Feedback
document.querySelectorAll('.fs-claim').forEach((btn) => {
  btn.addEventListener('click', () => {
    const label = btn.dataset.pass;
    const orig = btn.textContent;
    btn.textContent = 'RESERVED (DEMO) ✓';
    live.textContent = `Reserved ${label}.`;
    setTimeout(() => (btn.textContent = orig), 1400);
  });
});
