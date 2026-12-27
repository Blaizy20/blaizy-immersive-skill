/**
 * Pattern 18: Scroll-Controlled Video Playback (Hardened v3.2)
 * - Converges cleanly to the final intended frame (0 or duration) even after rapid exit.
 * - Stops rAF automatically once settled (zero continuous idle video seeking!).
 * - Handles delayed metadata, broken video sources, duplicate loop prevention, SSR,
 *   hidden tabs, and reduced-motion / Save-Data fallback with native controls.
 *
 * Recommended encoding command for smooth reverse/forward scrubbing:
 *   ffmpeg -i input.mp4 -movflags faststart -vcodec libx264 -crf 23 -g 1 -an -pix_fmt yuv420p output-scrub.mp4
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollVideo(sectionSelector = '.video-scrub-section') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  const section = document.querySelector(sectionSelector);
  const video = section?.querySelector('video');
  if (!section || !video) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;

  if (reduced || saveData) {
    video.controls = true;
    video.pause();
    return () => {};
  }

  video.muted = true;
  video.playsInline = true;
  video.pause();

  const ac = new AbortController();
  let targetTime = 0;
  let currentTime = 0;
  let rafId = 0;
  let loopRunning = false;
  let destroyed = false;
  let bound = false;
  let st = null;

  const unlockIOS = () => {
    video.play().then(() => video.pause()).catch(() => {});
  };
  window.addEventListener('touchstart', unlockIOS, { once: true, passive: true, signal: ac.signal });

  const stopLoop = () => {
    cancelAnimationFrame(rafId);
    loopRunning = false;
  };

  const renderLoop = () => {
    if (destroyed || document.hidden) {
      loopRunning = false;
      return;
    }

    const diff = targetTime - currentTime;
    if (Math.abs(diff) <= 0.008) {
      currentTime = targetTime;
      if (video.readyState >= 2 && Math.abs(video.currentTime - currentTime) > 0.005) {
        video.currentTime = currentTime;
      }
      // Settled cleanly on target frame: stop loop until scroll updates targetTime again!
      loopRunning = false;
      return;
    }

    currentTime += diff * 0.16;
    if (video.readyState >= 2 && Math.abs(video.currentTime - currentTime) > 0.015) {
      video.currentTime = currentTime;
    }
    rafId = requestAnimationFrame(renderLoop);
  };

  const ensureLoop = () => {
    if (destroyed || document.hidden || loopRunning) return;
    loopRunning = true;
    rafId = requestAnimationFrame(renderLoop);
  };

  const bindTrigger = () => {
    if (destroyed || bound) return;
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    bound = true;

    st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=2000',
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        targetTime = Math.max(0, Math.min(duration, self.progress * duration));
        ensureLoop();
      },
      onLeave: () => {
        // Guarantee final frame convergence even when user flicks past the section quickly
        targetTime = duration;
        ensureLoop();
      },
      onLeaveBack: () => {
        targetTime = 0;
        ensureLoop();
      },
    });
  };

  video.addEventListener(
    'error',
    () => {
      stopLoop();
      st?.kill();
      st = null;
      video.controls = true;
    },
    { signal: ac.signal }
  );

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stopLoop();
      else if (Math.abs(targetTime - currentTime) > 0.008) ensureLoop();
    },
    { signal: ac.signal }
  );

  if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
    bindTrigger();
  } else {
    video.addEventListener('loadedmetadata', bindTrigger, { once: true, signal: ac.signal });
  }

  return () => {
    destroyed = true;
    ac.abort();
    stopLoop();
    st?.kill();
    st = null;
  };
}
