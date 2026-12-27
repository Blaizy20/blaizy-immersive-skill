/**
 * Pattern 18: Scroll-Controlled Video Playback
 * - Scrubs an all-intra / tight-keyframe muted HTML5 video smoothly via damped lerp.
 * - Unlocks iOS Safari decoding on first touch interaction.
 * - Falls back to standard poster + native controls on reduced-motion or saveData.
 *
 * Recommended encoding command for smooth reverse/forward scrubbing:
 *   ffmpeg -i input.mp4 -movflags faststart -vcodec libx264 -crf 23 -g 1 -an -pix_fmt yuv420p output-scrub.mp4
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollVideo(sectionSelector = '.video-scrub-section') {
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
  let isActive = false;
  let rafId = 0;

  // Unlock iOS Safari video frame decoding on first pointer/touch event
  const unlockIOS = () => {
    video.play().then(() => video.pause()).catch(() => {});
  };
  window.addEventListener('touchstart', unlockIOS, { once: true, passive: true, signal: ac.signal });

  const renderLoop = () => {
    if (!isActive) return;
    currentTime += (targetTime - currentTime) * 0.14;
    if (video.readyState >= 2 && Math.abs(video.currentTime - currentTime) > 0.015) {
      video.currentTime = currentTime;
    }
    rafId = requestAnimationFrame(renderLoop);
  };

  let st = null;
  const bindTrigger = () => {
    const duration = video.duration || 0;
    if (!duration) return;

    st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=2000',
      pin: true,
      scrub: true,
      onToggle: ({ isActive: active }) => {
        isActive = active;
        if (active) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(renderLoop);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      onUpdate: (self) => {
        targetTime = self.progress * duration;
      },
    });
  };

  if (video.readyState >= 1) {
    bindTrigger();
  } else {
    video.addEventListener('loadedmetadata', bindTrigger, { once: true, signal: ac.signal });
  }

  return () => {
    ac.abort();
    cancelAnimationFrame(rafId);
    st?.kill();
  };
}
