import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TOTAL_FRAMES = 240;

// Build the frame URL list (001 → 240, zero-padded to 3 digits)
const frames = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const n = String(i + 1).padStart(3, '0');
  return `/images/herosection/ezgif-frame-${n}.png`;
});

// Text stages — each fires within a scroll-progress band [start, end]
const stages = [
  {
    id: 0,
    range: [0, 0.22],
    eyebrow: 'Boutique Digital Agency',
    heading: ['Shaping', 'beautiful', 'brands.'],
    sub: 'We blend exquisite aesthetics with data-driven strategy to craft experiences that captivate.',
    cta: { label: 'Explore What We Do', href: '#expertise' },
  },
  {
    id: 1,
    range: [0.22, 0.47],
    eyebrow: 'Our Disciplines',
    heading: ['Brand', 'Elevation'],
    sub: 'Timeless visual identities and meticulous design systems that position you as an industry vanguard.',
    cta: null,
  },
  {
    id: 2,
    range: [0.47, 0.72],
    eyebrow: 'Digital Elegance',
    heading: ['Bespoke', 'Digital', 'Experiences'],
    sub: 'High-performance web and mobile applications built with fluid micro-interactions and flawless UX.',
    cta: null,
  },
  {
    id: 3,
    range: [0.72, 1.0],
    eyebrow: 'Performance Marketing',
    heading: ['Measurable', 'Impact'],
    sub: 'Data-driven campaigns, advanced analytics, and CRO strategies that maximise your return on ad spend.',
    cta: { label: 'Start a Dialogue', href: '#contact' },
  },
];

// Clamp a value between min and max
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Normalise scroll progress within a stage's range to [0, 1]
const normalise = (progress: number, start: number, end: number) =>
  clamp((progress - start) / (end - start), 0, 1);

export function HeroScrollSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // Raw scroll target (updated immediately on scroll)
  const targetProgressRef = useRef(0);
  // Smoothly interpolated current frame index (fractional)
  const currentFrameRef = useRef(0);
  // rAF handle
  const rafRef = useRef<number>(0);
  // Last drawn frame index (integer) — avoid redundant redraws
  const lastDrawnFrameRef = useRef(-1);

  const [progress, setProgress] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fallback to the closest loaded frame to prevent blank screen flicker
    let img = imagesRef.current[index];
    if (!img || !img.complete || !img.naturalWidth) {
      let found = false;
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const left = index - offset;
        const right = index + offset;
        if (left >= 0) {
          const leftImg = imagesRef.current[left];
          if (leftImg && leftImg.complete && leftImg.naturalWidth) {
            img = leftImg;
            found = true;
            break;
          }
        }
        if (right < TOTAL_FRAMES) {
          const rightImg = imagesRef.current[right];
          if (rightImg && rightImg.complete && rightImg.naturalWidth) {
            img = rightImg;
            found = true;
            break;
          }
        }
      }
      if (!found) return; // No frames loaded yet
    }

    const displayW = canvas.offsetWidth;
    const displayH = canvas.offsetHeight;
    const imgAR = img.naturalWidth / img.naturalHeight;
    const canvasAR = displayW / displayH;

    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgAR > canvasAR) {
      sw = img.naturalHeight * canvasAR;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / canvasAR;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.clearRect(0, 0, displayW, displayH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, displayW, displayH);
  };

  // Pre-load all frames, then kick off rAF loop
  useEffect(() => {
    let loadedCount = 0;
    const totalToLoad = TOTAL_FRAMES;

    const handleImageLoad = () => {
      loadedCount += 1;
      const percent = Math.min(100, Math.round((loadedCount / totalToLoad) * 100));
      setLoadProgress(percent);
      if (loadedCount === totalToLoad) {
        setLoaded(true);
      }
    };

    imagesRef.current = frames.map((src, i) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        handleImageLoad();
        if (i === 0) {
          drawFrame(0);
        }
      };
      img.onerror = () => {
        handleImageLoad();
      };
      return img;
    });

    // ── Lerp animation loop ──────────────────────────────────
    // Runs at 60fps regardless of scroll event frequency.
    const LERP_FACTOR = 0.04;

    const tick = () => {
      const targetFrame = targetProgressRef.current * (TOTAL_FRAMES - 1);
      const delta = targetFrame - currentFrameRef.current;

      // Only interpolate if meaningfully far from target
      if (Math.abs(delta) > 0.05) {
        currentFrameRef.current += delta * LERP_FACTOR;
      } else {
        currentFrameRef.current = targetFrame;
      }

      const frameIndex = clamp(Math.round(currentFrameRef.current), 0, TOTAL_FRAMES - 1);

      // Skip redraw if frame hasn't changed
      if (frameIndex !== lastDrawnFrameRef.current) {
        drawFrame(frameIndex);
        lastDrawnFrameRef.current = frameIndex;

        // Synchronize React state progress and active stage with the interpolated frame draw
        const smoothProgress = frameIndex / (TOTAL_FRAMES - 1);
        setProgress(smoothProgress);
        const stage = [...stages].filter((s) => smoothProgress >= s.range[0]).pop() ?? stages[0];
        setActiveStage(stage.id);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Handle scroll → update targetProgress
  useEffect(() => {
    if (!loaded) return;

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const totalScrollable = el.offsetHeight - window.innerHeight;
      const scrolled = clamp(-rect.top, 0, totalScrollable);
      const p = clamp(scrolled / totalScrollable, 0, 1);

      // Update the ref immediately (used by rAF loop — no re-render cost)
      targetProgressRef.current = p;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loaded]);

  // Lock body scroll until loaded
  useEffect(() => {
    if (!loaded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [loaded]);

  // Resize canvas to match display size
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const displayW = canvas.offsetWidth;
      const displayH = canvas.offsetHeight;
      canvas.width = displayW * dpr;
      canvas.height = displayH * dpr;
      const ctx = canvas.getContext('2d');
      // Reset transform before applying DPR scale
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const frameIndex = clamp(Math.round(currentFrameRef.current), 0, TOTAL_FRAMES - 1);
      drawFrame(frameIndex);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const currentStage = stages[activeStage];

  // Per-stage progress (0→1) — used for scroll indicator bar
  const stageProgress = normalise(progress, currentStage.range[0], currentStage.range[1]);

  return (
    <div
      ref={containerRef}
      id="hero"
      /* 800vh gives ample scroll room to slow down the animation */
      className="relative"
      style={{ height: '800vh' }}
    >
      {/* ── Sticky frame + overlay ─────────────────────── */}
      <div className="sticky top-0 w-full h-screen overflow-hidden">

        {/* Frame canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ display: 'block' }}
        />

        {/* Dark vignette for readability */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 50%, rgba(0,0,0,0.35) 100%)',
          }}
        />

        {/* ── Text overlay ──────────────────────────────── */}
        <div className="absolute inset-0 flex flex-col justify-end pb-24 lg:pb-32 px-8 max-w-[1400px] mx-auto left-0 right-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl"
            >
              {/* Eyebrow */}
              <motion.div
                className="flex items-center gap-4 mb-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05, duration: 0.4 }}
              >
                <span className="w-10 h-[1px] bg-[#D2A890]" />
                <span className="text-[#D2A890] text-[11px] font-bold tracking-[0.4em] uppercase">
                  {currentStage.eyebrow}
                </span>
              </motion.div>

              {/* Heading — each word staggered */}
              <h1 className="font-serif text-5xl md:text-7xl lg:text-[5.5rem] text-white leading-[1.02] mb-8 font-medium">
                {currentStage.heading.map((word, wi) => (
                  <motion.div
                    key={`${currentStage.id}-${wi}`}
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + wi * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <span className={wi === 1 ? 'italic text-[#D2A890]' : ''}>
                      {word}
                    </span>
                  </motion.div>
                ))}
              </h1>

              {/* Sub-text */}
              <motion.p
                className="text-white/75 text-lg font-light leading-relaxed max-w-lg mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
              >
                {currentStage.sub}
              </motion.p>

              {/* CTA (only on certain stages) */}
              {currentStage.cta && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                >
                  <a
                    href={currentStage.cta.href}
                    className="inline-flex items-center justify-center px-10 py-5 bg-white text-black rounded-full text-[10px] tracking-[0.2em] uppercase font-semibold hover:bg-[#D2A890] hover:text-white transition-all duration-500 shadow-xl shadow-black/40"
                  >
                    {currentStage.cta.label}
                  </a>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Right side — stage progress dots + scroll hint ── */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-3 hidden lg:flex">
          {stages.map((s) => (
            <div
              key={s.id}
              className="relative w-[3px] rounded-full overflow-hidden transition-all duration-500"
              style={{ height: activeStage === s.id ? '48px' : '20px', background: 'rgba(255,255,255,0.2)' }}
            >
              {activeStage === s.id && (
                <motion.div
                  className="absolute top-0 left-0 w-full bg-[#D2A890] rounded-full"
                  style={{ height: `${stageProgress * 100}%` }}
                />
              )}
              {activeStage !== s.id && progress > s.range[1] && (
                <div className="absolute inset-0 bg-[#D2A890]/60 rounded-full" />
              )}
            </div>
          ))}
        </div>

        {/* ── Bottom right — overall progress bar ─────── */}
        <div className="absolute bottom-8 right-8 flex items-center gap-3 text-white/50">
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold">
            {String(activeStage + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
          </span>
          <div className="w-20 h-[1px] bg-white/20 relative overflow-hidden rounded">
            <motion.div
              className="absolute top-0 left-0 h-full bg-[#D2A890]"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>

        {/* ── Scroll hint (only visible at very start) ── */}
        <AnimatePresence>
          {progress < 0.04 && (
            <motion.div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-white/50 text-[10px] uppercase tracking-[0.3em] font-semibold">Scroll</span>
              <div className="w-[1px] h-10 bg-gradient-to-b from-white/40 to-transparent animate-bounce" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Premium Preloader ─────────────────────────── */}
      <AnimatePresence>
        {!loaded && (
          <motion.div
            key="preloader"
            className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Ambient background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(210,168,144,0.08)_0%,transparent_70%)] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
              {/* Premium Logo/Brand */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif font-medium text-4xl md:text-6xl tracking-wide text-white mb-8"
              >
                Deepnet<span className="text-[#D2A890] italic">.</span>
              </motion.div>

              {/* Sleek Line Loader */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.8 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="w-48 h-[1px] bg-white/10 relative overflow-hidden rounded mb-4"
              >
                <div
                  className="absolute top-0 left-0 h-full bg-[#D2A890] transition-all duration-300 ease-out"
                  style={{ width: `${loadProgress}%` }}
                />
              </motion.div>

              {/* Numerical progress */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-[10px] uppercase tracking-[0.3em] text-[#D2A890] font-semibold"
              >
                {loadProgress}%
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
