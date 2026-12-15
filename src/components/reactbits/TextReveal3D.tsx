import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface TextReveal3DProps {
  preset?: 'drum';
  items?: string[];
  fontSize?: string;
  fontWeight?: number;
  letterSpacing?: string;
  lineHeight?: number;
  uppercase?: boolean;
  textColor?: string;
  activeColor?: string;
  outline?: boolean;
  depth?: number;
  perspective?: number;
  radiusOffset?: number;
  autoGap?: boolean;
  startRotation?: number;
  autoEndRotation?: boolean;
  endRotation?: number;
  scrollDistance?: number;
  scrubSmoothing?: number;
  snap?: number;
  fade?: number;
  interactive?: boolean;
  lift?: number; // in em units (0.20em default)
  manualProgress?: boolean;
  progress?: number;
  embedded?: boolean;
  onRegisterProgress?: (setter: (p: number) => void) => void;
  textClassName?: string;
  showScrollHint?: boolean;
  id?: string;
}

const DEFAULT_ITEMS = ['Explore', 'The', 'Future', 'Of', 'Design'];

export function TextReveal3D({
  items = DEFAULT_ITEMS,
  fontSize = '6.50rem',
  fontWeight = 900,
  letterSpacing = '-0.010em',
  lineHeight = 0.95,
  uppercase = true,
  textColor = '#FFFFFF',
  activeColor = '#FFFFFF',
  outline = false,
  depth = 0.55,
  perspective = 1000,
  radiusOffset = 0.4,
  autoGap = true,
  startRotation = -60,
  autoEndRotation = true,
  endRotation,
  scrollDistance = 4.0,
  scrubSmoothing = 1.0,
  snap = 0.35,
  fade = 0.2,
  interactive = true,
  lift = 0.2,
  manualProgress = false,
  progress: controlledProgress = 0,
  embedded = false,
  onRegisterProgress,
  textClassName = '',
  showScrollHint = true,
  id = 'text-reveal-3d',
}: TextReveal3DProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drumRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [reducedMotion, setReducedMotion] = useState(false);

  // Mutable geometry & animation state (zero React re-renders during scroll or pointer move)
  const stateRef = useRef({
    progress: 0,
    radius: 360,
    stepDeg: 25,
    computedEndRot: 185,
    fontPx: 104,
    pointerActive: false,
    pointerY: 0,
    lifts: items.map(() => 0),
    targetLifts: items.map(() => 0),
    isCoarsePointer: false,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const drum = drumRef.current;
    if (!stage || !drum) return;
    if (!embedded && !wrapper) return;

    const st = stateRef.current;
    st.lifts = items.map(() => 0);
    st.targetLifts = items.map(() => 0);
    st.isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const measureGeometry = () => {
      const stageHeight = stage.clientHeight || window.innerHeight;
      const sampleEl = textRefs.current[0];
      const computedFontPx = sampleEl
        ? parseFloat(getComputedStyle(sampleEl).fontSize) || 104
        : 104;
      const wordHeight = sampleEl
        ? sampleEl.getBoundingClientRect().height || computedFontPx * lineHeight
        : computedFontPx * lineHeight;

      // Preserve exact original desktop radius (>= 768px); on narrow mobile screens (< 768px),
      // scale cylinder radius proportionally to wordHeight so the drum feels identical to desktop.
      const baseRadius = Math.max(150, stageHeight * radiusOffset);
      const isMobile = window.innerWidth < 768;
      const radius = isMobile
        ? Math.min(baseRadius, Math.max(155, wordHeight * 3.85))
        : baseRadius;
      // Auto-gap computes exact angular spacing so words wrap evenly around the cylinder
      const stepDeg = autoGap
        ? Math.max(
            23,
            Math.min(34, ((wordHeight * 1.62) / radius) * (180 / Math.PI))
          )
        : 26;

      // Automatic end rotation rotates the final word cleanly past the upper fade (~+84deg)
      const computedEndRot = autoEndRotation
        ? (items.length - 1) * stepDeg + 84
        : endRotation ?? (items.length - 1) * stepDeg + 60;

      st.radius = radius;
      st.stepDeg = stepDeg;
      st.computedEndRot = computedEndRot;
      st.fontPx = computedFontPx;
    };

    const getSnappedRotation = (progressVal: number) => {
      const { stepDeg, computedEndRot } = st;
      const rawRot =
        startRotation + progressVal * (computedEndRot - startRotation);
      const clampedSnap = Math.max(0, Math.min(0.85, snap));
      if (clampedSnap <= 0 || stepDeg <= 0) return rawRot;
      const u = rawRot / stepDeg;
      return (
        rawRot -
        ((clampedSnap * stepDeg) / (2 * Math.PI)) * Math.sin(2 * Math.PI * u)
      );
    };

    const renderFrame = () => {
      const { progress, radius, stepDeg, fontPx, lifts } = st;
      const drumRotation = getSnappedRotation(progress);

      // Push drum back by -radius so the front-facing word sits at z = 0 (true CSS size)
      drum.style.transform = `translate3d(0, 0, ${-radius.toFixed(
        2
      )}px) rotateX(${drumRotation.toFixed(3)}deg)`;

      if (hintRef.current) {
        const hintOpacity = Math.max(0, Math.min(1, 1 - progress / 0.08));
        hintRef.current.style.opacity = hintOpacity.toFixed(3);
      }

      const depthExp = 1.15 + depth * 1.35;
      const maxLiftPx = lift * fontPx;

      for (let i = 0; i < items.length; i++) {
        const itemEl = itemRefs.current[i];
        const textEl = textRefs.current[i];
        if (!itemEl || !textEl) continue;

        const baseAngle = -i * stepDeg;
        const effectiveDeg = drumRotation + baseAngle;
        const absDeg = Math.abs(effectiveDeg);

        if (absDeg >= 89) {
          if (itemEl.style.visibility !== 'hidden') {
            itemEl.style.opacity = '0';
            itemEl.style.visibility = 'hidden';
          }
          continue;
        }

        const rad = (effectiveDeg * Math.PI) / 180;
        const cosVal = Math.max(0, Math.cos(rad));
        const liftFactor = lifts[i] ?? 0;
        const liftZ =
          interactive && !st.isCoarsePointer ? liftFactor * maxLiftPx : 0;

        const baseOpacity = Math.pow(cosVal, depthExp);
        const boostedOpacity = Math.min(1, baseOpacity + liftFactor * 0.25);

        itemEl.style.visibility = 'visible';
        itemEl.style.opacity = boostedOpacity.toFixed(4);
        itemEl.style.transform = `translate3d(-50%, -50%, 0) rotateX(${baseAngle.toFixed(
          3
        )}deg) translateZ(${(radius + liftZ).toFixed(2)}px)`;

        if (activeColor !== textColor) {
          textEl.style.color =
            absDeg < stepDeg * 0.45 ? activeColor : textColor;
        }
      }
    };

    measureGeometry();
    renderFrame();

    // Re-measure once web fonts finish loading so wordHeight is never computed against fallback metrics
    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        measureGeometry();
        renderFrame();
      });
    }

    // Interactive word lift loop (runs only while pointer moves or settles)
    let rafId = 0;
    const tickLift = () => {
      let dirty = false;
      const { radius, stepDeg, progress, pointerActive, pointerY } = st;
      const drumRotation = getSnappedRotation(progress);
      const stageRect = stage.getBoundingClientRect();
      const stageCenterY = stageRect.height / 2;

      for (let i = 0; i < items.length; i++) {
        let target = 0;
        if (interactive && !st.isCoarsePointer && pointerActive) {
          const effectiveDeg = drumRotation - i * stepDeg;
          if (Math.abs(effectiveDeg) < 62) {
            const rad = (effectiveDeg * Math.PI) / 180;
            const itemScreenY = stageCenterY - radius * Math.sin(rad);
            const dist = Math.abs(pointerY - itemScreenY);
            const influenceRadius = st.fontPx * 1.15;
            if (dist < influenceRadius) {
              target = Math.pow(1 - dist / influenceRadius, 1.5);
            }
          }
        }
        st.targetLifts[i] = target;
        const next = st.lifts[i] + (target - st.lifts[i]) * 0.16;
        if (Math.abs(next - st.lifts[i]) > 0.002) {
          st.lifts[i] = next;
          dirty = true;
        } else if (st.lifts[i] !== target) {
          st.lifts[i] = target;
          dirty = true;
        }
      }

      if (dirty) {
        renderFrame();
      }
      if (dirty || pointerActive) {
        rafId = requestAnimationFrame(tickLift);
      } else {
        rafId = 0;
      }
    };

    const startLiftLoop = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tickLift);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || e.pointerType === 'touch' || st.isCoarsePointer) return;
      const rect = stage.getBoundingClientRect();
      st.pointerActive = true;
      st.pointerY = e.clientY - rect.top;
      startLiftLoop();
    };

    const onPointerLeave = () => {
      st.pointerActive = false;
      startLiftLoop();
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let lastWinWidth = window.innerWidth;
    let resizeTimer: number | null = null;
    const onResize = () => {
      // Ignore mobile Safari address-bar height-only resizes so ScrollTrigger never jumps mid-scroll
      if ((window.innerWidth < 768 || st.isCoarsePointer) && window.innerWidth === lastWinWidth) {
        return;
      }
      lastWinWidth = window.innerWidth;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        measureGeometry();
        renderFrame();
        ScrollTrigger.refresh();
      }, 120);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let ctx: gsap.Context | null = null;

    if (manualProgress || embedded) {
      st.progress = Math.max(0, Math.min(1, controlledProgress));
      renderFrame();
      onRegisterProgress?.((nextP: number) => {
        st.progress = Math.max(0, Math.min(1, nextP));
        renderFrame();
      });
    } else if (wrapper) {
      const isMobile = window.innerWidth < 768;
      ctx = gsap.context(() => {
        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: 'bottom bottom',
            // Direct 1:1 native touch tracking on mobile so scrolling forward & backward never feels laggy/rigid;
            // keep exact scrubSmoothing (1.0s) on desktop.
            scrub: isMobile ? true : scrubSmoothing,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measureGeometry();
              renderFrame();
            },
          },
          onUpdate: () => {
            st.progress = proxy.p;
            renderFrame();
          },
        });
      }, wrapper);
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      ctx?.revert();
    };
  }, [
    items,
    fontSize,
    lineHeight,
    textColor,
    activeColor,
    depth,
    radiusOffset,
    autoGap,
    startRotation,
    autoEndRotation,
    endRotation,
    scrubSmoothing,
    snap,
    interactive,
    lift,
    manualProgress,
    controlledProgress,
    embedded,
    onRegisterProgress,
    reducedMotion,
  ]);

  const responsiveFontSize =
    fontSize === '6.50rem' || fontSize === '6.5rem'
      ? 'clamp(2.05rem, 10.6vw, 6.5rem)'
      : fontSize;

  const fadePercent = Math.max(0, Math.min(45, fade * 100));

  if (reducedMotion) {
    return (
      <section
        id={id}
        data-chapter="dark"
        aria-label={items.join(' ')}
        className="relative w-full bg-[#080808] py-28 px-6 text-center"
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-2">
          {items.map((word) => (
            <span
              key={word}
              className={`block font-editorial select-none ${
                uppercase ? 'uppercase' : ''
              } ${textClassName}`}
              style={{
                fontSize: responsiveFontSize,
                fontWeight,
                letterSpacing,
                lineHeight,
                color: outline ? 'transparent' : textColor,
                WebkitTextStroke: outline ? `1.5px ${textColor}` : undefined,
              }}
            >
              {word}
            </span>
          ))}
        </div>
      </section>
    );
  }

  const stageNode = (
    <div
      id={embedded ? id : undefined}
      ref={stageRef}
      className={`${
        embedded ? 'relative h-full' : 'sticky top-0 h-[100svh] md:h-screen'
      } flex w-full items-center justify-center overflow-hidden bg-[#080808]`}
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
      }}
    >
      {embedded && <h2 className="sr-only">{items.join(' ')}</h2>}

      {showScrollHint && !manualProgress && !embedded && (
        <div
          ref={hintRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 text-[#8e8e8c]"
        >
          <span className="font-sans text-[12px] font-normal tracking-[0.02em]">
            Scroll down
          </span>
          <ArrowDown className="h-3.5 w-3.5 opacity-80" />
        </div>
      )}

      <div
        ref={drumRef}
        aria-hidden="true"
        className="relative h-0 w-0"
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {items.map((word, idx) => (
          <div
            key={`${word}-${idx}`}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            className="pointer-events-none absolute left-0 top-0 select-none whitespace-nowrap"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transformStyle: 'preserve-3d',
              willChange: 'transform, opacity',
            }}
          >
            <span
              ref={(el) => {
                textRefs.current[idx] = el;
              }}
              className={`block font-editorial ${
                uppercase ? 'uppercase' : ''
              } ${textClassName}`}
              style={{
                fontSize: responsiveFontSize,
                fontWeight,
                letterSpacing,
                lineHeight,
                color: outline ? 'transparent' : textColor,
                WebkitTextStroke: outline ? `1.5px ${textColor}` : undefined,
                textRendering: 'geometricPrecision',
              }}
            >
              {word}
            </span>
          </div>
        ))}
      </div>

      {fadePercent > 0 && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10"
            style={{
              height: `${fadePercent}%`,
              background:
                'linear-gradient(to bottom, #080808 0%, rgba(8, 8, 8, 0.72) 45%, rgba(8, 8, 8, 0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
            style={{
              height: `${fadePercent}%`,
              background:
                'linear-gradient(to top, #080808 0%, rgba(8, 8, 8, 0.72) 45%, rgba(8, 8, 8, 0) 100%)',
            }}
          />
        </>
      )}
    </div>
  );

  if (embedded) {
    return stageNode;
  }

  return (
    <section
      id={id}
      ref={wrapperRef}
      data-chapter="dark"
      aria-label={items.join(' ')}
      className="relative w-full bg-[#080808]"
      style={{
        height: manualProgress ? '100svh' : `${scrollDistance * 100}svh`,
      }}
    >
      <h2 className="sr-only">{items.join(' ')}</h2>
      {stageNode}
    </section>
  );
}
