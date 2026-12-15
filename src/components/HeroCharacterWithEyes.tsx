import { useCallback, useEffect, useId, useRef } from 'react';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface HeroCharacterWithEyesProps {
  reducedMotion?: boolean;
  className?: string;
}

export function HeroCharacterWithEyes({
  reducedMotion = false,
  className = '',
}: HeroCharacterWithEyesProps) {
  const uid = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const leftIrisRef = useRef<SVGGElement>(null);
  const rightIrisRef = useRef<SVGGElement>(null);
  const leftSpecRef = useRef<SVGGElement>(null);
  const rightSpecRef = useRef<SVGGElement>(null);
  const leftLidRef = useRef<SVGGElement>(null);
  const rightLidRef = useRef<SVGGElement>(null);
  const blinkRafRef = useRef<number>(0);

  // Trigger a natural ~230ms full anatomical eyelid blink on click/tap
  const triggerBlink = useCallback(() => {
    if (reducedMotion) return;
    if (blinkRafRef.current) {
      cancelAnimationFrame(blinkRafRef.current);
      blinkRafRef.current = 0;
    }

    const start = performance.now();
    const closeMs = 70;
    const holdMs = 55;
    const openMs = 105;
    const totalMs = closeMs + holdMs + openMs;

    const applyLid = (closedFraction: number) => {
      // 0 = tucked cleanly above eye socket, 1 = 100% closed across the full eye
      const leftDrop = (1 - closedFraction) * -56;
      const rightDrop = (1 - closedFraction) * -52;
      if (leftLidRef.current) {
        leftLidRef.current.setAttribute(
          'transform',
          `translate(0 ${leftDrop.toFixed(2)})`
        );
      }
      if (rightLidRef.current) {
        rightLidRef.current.setAttribute(
          'transform',
          `translate(0 ${rightDrop.toFixed(2)})`
        );
      }
    };

    const step = (now: number) => {
      const elapsed = now - start;
      let closed = 0;

      if (elapsed < closeMs) {
        // Fast ease-in close
        const t = elapsed / closeMs;
        closed = t * t * (3 - 2 * t);
      } else if (elapsed < closeMs + holdMs) {
        closed = 1;
      } else if (elapsed < totalMs) {
        // Smooth slightly softer reopen
        const t = (elapsed - closeMs - holdMs) / openMs;
        closed = 1 - (1 - Math.pow(1 - t, 2.2));
      } else {
        applyLid(0);
        blinkRafRef.current = 0;
        return;
      }

      applyLid(closed);
      blinkRafRef.current = requestAnimationFrame(step);
    };

    blinkRafRef.current = requestAnimationFrame(step);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (blinkRafRef.current) cancelAnimationFrame(blinkRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const state = {
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      active: false,
      raf: 0,
    };

    const tick = () => {
      state.cx += (state.tx - state.cx) * 0.16;
      state.cy += (state.ty - state.cy) * 0.16;

      // Exact anatomical gaze limits in 1080x1736 coordinates
      const lx = state.cx * 11.5;
      const ly = state.cy * 7.5;
      const rx = state.cx * 10.2;
      const ry = state.cy * 7.0;

      if (leftIrisRef.current) {
        leftIrisRef.current.setAttribute(
          'transform',
          `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`
        );
      }
      if (rightIrisRef.current) {
        rightIrisRef.current.setAttribute(
          'transform',
          `translate(${rx.toFixed(2)} ${ry.toFixed(2)})`
        );
      }
      if (leftSpecRef.current) {
        leftSpecRef.current.setAttribute(
          'transform',
          `translate(${(lx * 0.22).toFixed(2)} ${(ly * 0.22).toFixed(2)})`
        );
      }
      if (rightSpecRef.current) {
        rightSpecRef.current.setAttribute(
          'transform',
          `translate(${(rx * 0.22).toFixed(2)} ${(ry * 0.22).toFixed(2)})`
        );
      }

      if (
        Math.abs(state.tx - state.cx) > 0.004 ||
        Math.abs(state.ty - state.cy) > 0.004 ||
        state.active
      ) {
        state.raf = requestAnimationFrame(tick);
      } else {
        state.raf = 0;
      }
    };

    const ensureLoop = () => {
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const eyeMidX = rect.left + rect.width * (562 / 1080);
      const eyeMidY = rect.top + rect.height * (296 / 1736);

      const dx = e.clientX - eyeMidX;
      const dy = e.clientY - eyeMidY;
      const dist = Math.hypot(dx, dy);

      if (dist < 1) {
        state.tx = 0;
        state.ty = 0;
      } else {
        const mag = Math.tanh(dist / 240);
        state.tx = (dx / dist) * mag;
        state.ty = (dy / dist) * mag;
      }

      state.active = true;
      ensureLoop();
    };

    const onLeave = () => {
      state.active = false;
      state.tx = 0;
      state.ty = 0;
      ensureLoop();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });

    return () => {
      if (state.raf) cancelAnimationFrame(state.raf);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      role="button"
      tabIndex={0}
      aria-label="Jayesh Yadav 3D character — click to blink"
      onClick={triggerBlink}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerBlink();
        }
      }}
      className={`pointer-events-auto relative aspect-[1080/1736] cursor-pointer select-none touch-pan-y [-webkit-tap-highlight-color:transparent] focus:outline-none ${className}`}
    >
      <picture className="block h-full w-full">
        <source
          media="(max-width: 767px)"
          srcSet={resolveAssetUrl('/assets/mobile/hero-mobile.webp')}
          type="image/webp"
        />
        <img
          src={resolveAssetUrl('/assets/hero.png')}
          alt="Jayesh Yadav 3D character holding laptop"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="block h-full w-full object-contain md:drop-shadow-[0_28px_46px_rgba(65,5,0,0.34)]"
        />
      </picture>

      {/* Exact 1:1 1080x1736 Eye-Tracking + Blink Overlay */}
      {!reducedMotion && (
        <svg
          viewBox="0 0 1080 1736"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <clipPath id={`${uid}-left-clip`}>
              <path d="M 482 282 C 488 266, 513 261, 529 272 C 537 279, 539 292, 536 298 C 525 302, 502 298, 488 291 C 483 288, 481 285, 482 282 Z" />
            </clipPath>
            <clipPath id={`${uid}-right-clip`}>
              <path d="M 593 311 C 595 296, 616 290, 630 301 C 638 309, 639 320, 635 325 C 624 328, 603 325, 595 318 C 592 315, 592 313, 593 311 Z" />
            </clipPath>

            <radialGradient id={`${uid}-sclera-left`} cx="55%" cy="55%" r="60%">
              <stop offset="0%" stopColor="#FFF7F0" />
              <stop offset="68%" stopColor="#EADBD0" />
              <stop offset="100%" stopColor="#BBA395" />
            </radialGradient>
            <radialGradient id={`${uid}-sclera-right`} cx="55%" cy="55%" r="60%">
              <stop offset="0%" stopColor="#FFF7F0" />
              <stop offset="68%" stopColor="#E6D5C9" />
              <stop offset="100%" stopColor="#B39A8C" />
            </radialGradient>

            <radialGradient id={`${uid}-iris-grad`} cx="46%" cy="54%" r="54%">
              <stop offset="0%" stopColor="#140905" />
              <stop offset="48%" stopColor="#1C0C07" />
              <stop offset="62%" stopColor="#6E3316" />
              <stop offset="84%" stopColor="#4F210D" />
              <stop offset="100%" stopColor="#260E05" />
            </radialGradient>

            <linearGradient id={`${uid}-lid-shadow`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2A1109" stopOpacity="0.62" />
              <stop offset="32%" stopColor="#2A1109" stopOpacity="0.18" />
              <stop offset="62%" stopColor="#2A1109" stopOpacity="0" />
              <stop offset="100%" stopColor="#3B1A10" stopOpacity="0.16" />
            </linearGradient>

            {/* Warm 3D eyelid skin tone sampled directly from hero.png */}
            <linearGradient id={`${uid}-eyelid-skin`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9A482A" />
              <stop offset="46%" stopColor="#C8754C" />
              <stop offset="82%" stopColor="#B2613D" />
              <stop offset="100%" stopColor="#85381C" />
            </linearGradient>
          </defs>

          {/* VIEWER'S LEFT EYE */}
          <g clipPath={`url(#${uid}-left-clip)`}>
            <rect
              x="476"
              y="258"
              width="70"
              height="50"
              fill={`url(#${uid}-sclera-left)`}
            />
            <g ref={leftIrisRef}>
              <ellipse
                cx="511"
                cy="283"
                rx="16.5"
                ry="17.5"
                fill={`url(#${uid}-iris-grad)`}
              />
              <ellipse
                cx="510"
                cy="291"
                rx="8.5"
                ry="4"
                fill="#9A4E28"
                opacity="0.34"
              />
              <circle cx="511" cy="283" r="9.6" fill="#0E0604" />
            </g>
            <rect
              x="476"
              y="258"
              width="70"
              height="50"
              fill={`url(#${uid}-lid-shadow)`}
            />
            <g ref={leftSpecRef}>
              <circle cx="519" cy="276" r="3.4" fill="#FFFFFF" opacity="0.96" />
              <circle cx="503" cy="289" r="1.4" fill="#FFF3E6" opacity="0.58" />
            </g>
            {/* Blinking Upper Eyelid Flap (tucked cleanly above eye socket at translate(0 -56)) */}
            <g ref={leftLidRef} transform="translate(0 -56)">
              <path
                d="M 474 246 L 548 246 L 548 304 C 530 308, 502 304, 474 292 Z"
                fill={`url(#${uid}-eyelid-skin)`}
              />
              <path
                d="M 474 291 C 502 303, 530 307, 548 303"
                fill="none"
                stroke="#1E0B06"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* VIEWER'S RIGHT EYE */}
          <g clipPath={`url(#${uid}-right-clip)`}>
            <rect
              x="588"
              y="286"
              width="58"
              height="48"
              fill={`url(#${uid}-sclera-right)`}
            />
            <g ref={rightIrisRef}>
              <ellipse
                cx="613"
                cy="310"
                rx="15.2"
                ry="16.2"
                fill={`url(#${uid}-iris-grad)`}
              />
              <ellipse
                cx="612"
                cy="317.5"
                rx="7.8"
                ry="3.6"
                fill="#9A4E28"
                opacity="0.34"
              />
              <circle cx="613" cy="310" r="8.8" fill="#0E0604" />
            </g>
            <rect
              x="588"
              y="286"
              width="58"
              height="48"
              fill={`url(#${uid}-lid-shadow)`}
            />
            <g ref={rightSpecRef}>
              <circle cx="621" cy="303" r="3.1" fill="#FFFFFF" opacity="0.96" />
              <circle cx="605" cy="316" r="1.3" fill="#FFF3E6" opacity="0.58" />
            </g>
            {/* Blinking Upper Eyelid Flap (tucked cleanly above eye socket at translate(0 -52)) */}
            <g ref={rightLidRef} transform="translate(0 -52)">
              <path
                d="M 584 276 L 648 276 L 648 331 C 628 335, 604 331, 584 321 Z"
                fill={`url(#${uid}-eyelid-skin)`}
              />
              <path
                d="M 584 320 C 604 330, 628 334, 648 330"
                fill="none"
                stroke="#1E0B06"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      )}
    </div>
  );
}
