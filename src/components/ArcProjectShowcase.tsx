import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  ARC_PROJECTS,
  type ArcProjectItem,
  type PortfolioProject,
} from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface ArcProjectShowcaseProps {
  items?: ArcProjectItem[];
  preset?: 'arc';
  orientation?: 'auto' | 'vertical' | 'horizontal';
  imageSide?: 'left' | 'right';
  transition?: 'blur';
  textColor?: string;
  activeColor?: string;
  background?: string;
  curve?: number;
  spacing?: number;
  visible?: number;
  fade?: number;
  shrink?: number;
  blur?: number;
  fontSize?: number;
  fontWeight?: number;
  interval?: number; // seconds (3.5s)
  smoothing?: number; // seconds (0.45s)
  inertia?: number; // 0.60
  imageWidth?: number; // 340px
  imageAspect?: number; // 0.78
  imageRadius?: number; // 14px
  gap?: number; // 64px
  imageBlur?: number; // 18px
  indicator?: boolean;
  subtitles?: boolean;
  autoplay?: boolean;
  pauseOnHover?: boolean;
  loop?: boolean;
  wheel?: boolean;
  draggable?: boolean;
  initialProjectId?: string | null;
  onSelectProject: (project: PortfolioProject, href: string) => void;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function shortestCircularOffset(
  index: number,
  pos: number,
  total: number,
  shouldLoop: boolean
): number {
  if (!shouldLoop) return index - pos;
  const raw = index - pos;
  return (((raw % total) + total + total / 2) % total) - total / 2;
}

export function ArcProjectShowcase({
  items = ARC_PROJECTS,
  orientation = 'auto',
  imageSide = 'left',
  textColor = '#737373',
  activeColor = '#F5D76E',
  background = '#0A0A0A',
  curve = 0.5,
  spacing = 76,
  visible = 3,
  fade = 0.35,
  shrink = 0.1,
  blur = 0,
  fontSize = 30,
  fontWeight = 600,
  interval = 3.5,
  smoothing = 0.45,
  inertia = 0.6,
  imageWidth = 340,
  imageAspect = 0.78,
  imageRadius = 14,
  gap = 64,
  imageBlur = 18,
  indicator = true,
  subtitles = true,
  autoplay = true,
  pauseOnHover = true,
  loop = true,
  wheel = true,
  draggable = true,
  initialProjectId = null,
  onSelectProject,
}: ArcProjectShowcaseProps) {
  const total = items.length;
  const initialIdx = Math.max(
    0,
    initialProjectId ? items.findIndex((it) => it.id === initialProjectId) : 0
  );

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const previewCardRef = useRef<HTMLAnchorElement>(null);
  const listAreaRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const titleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subtitleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const imgLayerRefs = useRef<(HTMLImageElement | null)[]>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // Natural aspect ratios (width / height) per item, auto-updated from real image onLoad
  const ratiosRef = useRef<number[]>(
    items.map((item) => {
      if (item.project.portrait) return 0.6;
      if (item.project.aspect === '3:2') return 1.58;
      if (item.project.aspect === '4:3') return 1.5;
      return 1.33;
    })
  );

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [containerWidth, setContainerWidth] = useState(1340);
  const [viewportHeight, setViewportHeight] = useState(900);

  // Mutable animation & interaction state (avoids React re-renders during drag/autoplay/blur scrub)
  const animRef = useRef({
    currentPos: initialIdx,
    targetPos: initialIdx,
    hovered: false,
    focused: false,
    dragging: false,
    pointerId: -1,
    dragStartAxis: 0,
    dragStartCross: 0,
    dragLock: 'none' as 'none' | 'pending' | 'active',
    dragStartPos: initialIdx,
    lastAxis: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
    autoplayElapsed: 0,
    wheelActive: false,
    lastWheelTime: 0,
    lastReportedIndex: initialIdx,
  });

  // Sync if an external route/deep-link selects a project
  useEffect(() => {
    if (!initialProjectId) return;
    const idx = items.findIndex((it) => it.id === initialProjectId);
    if (idx >= 0) {
      const st = animRef.current;
      const delta = shortestCircularOffset(idx, st.targetPos, total, loop);
      st.targetPos += delta;
      st.autoplayElapsed = 0;
    }
  }, [initialProjectId, items, total, loop]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Auto orientation switch at container width < 640px + viewport height tracking
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateLayout = (width: number) => {
      setContainerWidth(width);
      setViewportHeight(window.innerHeight || 900);
      if (orientation === 'horizontal') {
        setIsHorizontal(true);
      } else if (orientation === 'vertical') {
        setIsHorizontal(false);
      } else {
        setIsHorizontal(width < 640);
      }
    };

    let lastWinWidth = window.innerWidth;
    const onWinResize = () => {
      // Ignore mobile Safari toolbar show/hide height-only resizes to prevent mid-scroll re-renders
      if (window.innerWidth < 768 && window.innerWidth === lastWinWidth) return;
      lastWinWidth = window.innerWidth;
      setViewportHeight(window.innerHeight || 900);
    };
    window.addEventListener('resize', onWinResize, { passive: true });

    updateLayout(el.clientWidth || window.innerWidth);
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateLayout(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onWinResize);
    };
  }, [orientation]);

  // Helper to resolve responsive image (horizontal desktop asset vs vertical phone asset when provided)
  const getMediaSrc = useCallback(
    (item: ArcProjectItem) => {
      const raw = isHorizontal
        ? item.mobileImage ?? item.image
        : item.desktopImage ?? item.image;
      return resolveAssetUrl(raw) ?? raw;
    },
    [isHorizontal]
  );

  // Preload active, next, and previous images
  useEffect(() => {
    const indices = [
      activeIndex,
      mod(activeIndex + 1, total),
      mod(activeIndex - 1, total),
    ];
    indices.forEach((i) => {
      const img = new Image();
      img.src = getMediaSrc(items[i]);
    });
  }, [activeIndex, items, total, getMediaSrc]);

  const clampOrLoopTarget = useCallback(
    (next: number) => {
      if (loop) return next;
      return Math.max(0, Math.min(total - 1, next));
    },
    [loop, total]
  );

  const stepBy = useCallback(
    (delta: number) => {
      const st = animRef.current;
      st.targetPos = clampOrLoopTarget(Math.round(st.targetPos) + delta);
      st.autoplayElapsed = 0;
    },
    [clampOrLoopTarget]
  );

  // Main 60/120fps physics, circular arc positioning, autoplay sweep & scrubbable blur renderer
  // Pauses completely via IntersectionObserver when offscreen so Hero/3D Roller/Editorial scroll at native 60/120fps on iOS Safari.
  useEffect(() => {
    let rafId = 0;
    let isInView = true;
    let lastFrameTime = performance.now();
    let lastMorphW = '';
    let lastMorphH = '';
    let lastImgStateKey = '';
    let lastActiveFillKey = '';

    const applyFrame = (now: number) => {
      rafId = 0;
      if (!isInView) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const st = animRef.current;

      // Autoplay progression (disabled under reduced motion, hover pause, focus, active drag, or active wheel)
      const isPaused =
        !autoplay ||
        reducedMotion ||
        st.dragging ||
        st.wheelActive ||
        st.focused ||
        (pauseOnHover && st.hovered);

      if (!isPaused && interval > 0) {
        st.autoplayElapsed += dt;
        if (st.autoplayElapsed >= interval) {
          st.autoplayElapsed = 0;
          st.targetPos = loop
            ? Math.round(st.targetPos) + 1
            : (Math.round(st.targetPos) + 1) % total;
        }
      }

      // Snap cleanly to nearest project once trackpad wheel momentum finishes (~140ms idle)
      if (st.wheelActive && now - st.lastWheelTime > 140) {
        st.wheelActive = false;
        st.targetPos = clampOrLoopTarget(Math.round(st.targetPos));
      }

      // Continuous responsive tracking during trackpad wheel; smooth ~0.45s settle on release/step
      if (reducedMotion) {
        st.currentPos = st.targetPos;
      } else if (!st.dragging) {
        const tau = st.wheelActive
          ? 0.075
          : Math.max(0.06, smoothing * 0.28);
        const alpha = 1 - Math.exp(-dt / tau);
        const diff = st.targetPos - st.currentPos;
        if (Math.abs(diff) < 0.0005) {
          st.currentPos = st.targetPos;
        } else {
          st.currentPos += diff * alpha;
        }
      }

      const pos = st.currentPos;
      const nearestIdx = mod(Math.round(pos), total);
      if (nearestIdx !== st.lastReportedIndex) {
        st.lastReportedIndex = nearestIdx;
        setActiveIndex(nearestIdx);
      }

      // 1. Update curved typography geometry for every title
      const angleStepRad = isHorizontal
        ? Math.max(0.14, curve * 0.56)
        : Math.max(0.08, curve * 0.44);
      const horizStepPx = Math.max(175, Math.min(220, containerWidth * 0.52));
      const vertStepPx = containerWidth >= 1024 ? Math.max(spacing, 96) : spacing;
      const stepPx = isHorizontal ? horizStepPx : vertStepPx;
      const arcRadius = stepPx / angleStepRad;

      // Autoplay sweep progress on active word (sweeps activeColor across textColor; full activeColor when hovered/paused)
      const autoplayProgress =
        interval > 0 ? Math.min(1, st.autoplayElapsed / interval) : 1;
      const activeFillPct = isPaused
        ? 100
        : Math.min(100, 14 + autoplayProgress * 86);
      const fillRounded = Math.round(activeFillPct * 2) / 2;
      const fillKey = `${nearestIdx}:${fillRounded.toFixed(1)}`;
      const fillChanged = fillKey !== lastActiveFillKey;
      if (fillChanged) lastActiveFillKey = fillKey;

      for (let i = 0; i < total; i++) {
        const btn = itemRefs.current[i];
        const titleEl = titleRefs.current[i];
        const subEl = subtitleRefs.current[i];
        if (!btn || !titleEl) continue;

        const d = shortestCircularOffset(i, pos, total, loop);
        const absD = Math.abs(d);

        if (absD > visible + 0.55) {
          if (btn.style.visibility !== 'hidden') {
            btn.style.opacity = '0';
            btn.style.visibility = 'hidden';
            titleEl.style.pointerEvents = 'none';
            if (subEl) subEl.style.pointerEvents = 'none';
          }
          continue;
        }

        const theta = d * angleStepRad;
        const rotDeg = (theta * 180) / Math.PI;
        const scale = Math.max(0.55, 1 - absD * shrink);
        const itemOpacity = Math.max(0, Math.min(1, 1 - absD * fade));
        const itemBlurPx = blur > 0 ? absD * blur : 0;

        let tx = 0;
        let ty = 0;
        if (isHorizontal) {
          // Horizontal downward-curving arc below preview image
          tx = arcRadius * Math.sin(theta);
          ty = arcRadius * (1 - Math.cos(theta));
          btn.style.transform = `translate3d(-50%, -50%, 0) translate3d(${tx.toFixed(
            2
          )}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(
            2
          )}deg) scale(${scale.toFixed(4)})`;
        } else {
          // Vertical arc curving leftward around the image column (matches reference)
          const curveDir = imageSide === 'right' ? 1 : -1;
          tx = curveDir * arcRadius * (1 - Math.cos(theta));
          ty = arcRadius * Math.sin(theta);
          btn.style.transform = `translate3d(0, -50%, 0) translate3d(${tx.toFixed(
            2
          )}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(
            2
          )}deg) scale(${scale.toFixed(4)})`;
        }

        btn.style.visibility = itemOpacity > 0.01 ? 'visible' : 'hidden';
        btn.style.opacity = itemOpacity.toFixed(4);
        btn.style.zIndex = String(Math.round(30 - absD * 6));
        if (itemBlurPx > 0.05) {
          btn.style.filter = `blur(${itemBlurPx.toFixed(2)}px)`;
        } else if (btn.style.filter) {
          btn.style.filter = '';
        }
        titleEl.style.pointerEvents = itemOpacity > 0.12 ? 'auto' : 'none';

        // Active highlight (progressive sweep during autoplay, solid activeColor when paused/hovered)
        const isCurrentActive = absD < 0.42;
        if (isCurrentActive) {
          if (fillChanged || titleEl.style.color !== 'transparent') {
            const fill = fillRounded.toFixed(1);
            titleEl.style.backgroundImage = `linear-gradient(90deg, ${activeColor} 0%, ${activeColor} ${fill}%, ${textColor} ${fill}%, ${textColor} 100%)`;
            titleEl.style.webkitBackgroundClip = 'text';
            titleEl.style.backgroundClip = 'text';
            titleEl.style.color = 'transparent';
          }
        } else if (titleEl.style.color !== textColor) {
          titleEl.style.backgroundImage = 'none';
          titleEl.style.webkitBackgroundClip = '';
          titleEl.style.backgroundClip = '';
          titleEl.style.color = textColor;
        }

        // Subtitle visible cleanly beneath active title only
        if (subEl) {
          const subOpacity = subtitles ? Math.max(0, 1 - absD * 2.6) : 0;
          subEl.style.opacity = subOpacity.toFixed(3);
          subEl.style.pointerEvents = subOpacity > 0.35 ? 'auto' : 'none';
          subEl.style.transform = `translate3d(0, ${((1 - subOpacity) * 4).toFixed(
            1
          )}px, 0)`;
        }
      }

      // Indicator arrow tint subtly tracks hover/active
      if (indicatorRef.current) {
        indicatorRef.current.style.color = st.hovered ? activeColor : textColor;
      }

      // 2. Dynamic Aspect Morphing (horizontal <-> vertical) + Scrubbable Blur Image Transition
      const baseFloor = Math.floor(pos);
      const frac = pos - baseFloor; // [0, 1)
      const fromIdx = mod(baseFloor, total);
      const toIdx = mod(baseFloor + 1, total);

      // Full-screen commanding preview slot: scales generously with desktop & phone viewport
      const maxW = isHorizontal
        ? Math.max(260, Math.min(440, containerWidth - 8))
        : Math.min(Math.max(imageWidth + 420, 760), Math.round(containerWidth * 0.56));
      const maxH = isHorizontal
        ? Math.max(220, Math.min(360, Math.round(viewportHeight * 0.42)))
        : Math.max(460, Math.min(620, Math.round(viewportHeight * 0.68)));

      const fitBox = (ratio: number) => {
        const clamped = Math.max(0.55, Math.min(2.15, ratio || imageAspect));
        let w = maxW;
        let h = w / clamped;
        if (h > maxH) {
          h = maxH;
          w = h * clamped;
        }
        return { w, h };
      };

      const fromDim = fitBox(ratiosRef.current[fromIdx]);
      const toDim = fitBox(ratiosRef.current[toIdx]);
      const smoothFrac = frac * frac * (3 - 2 * frac);
      const morphW = `${(fromDim.w + (toDim.w - fromDim.w) * smoothFrac).toFixed(1)}px`;
      const morphH = `${(fromDim.h + (toDim.h - fromDim.h) * smoothFrac).toFixed(1)}px`;

      // Only touch layout styles when dimensions actually change (avoids 120fps layout invalidation on Safari)
      if (previewCardRef.current) {
        if (morphW !== lastMorphW) {
          previewCardRef.current.style.width = morphW;
          lastMorphW = morphW;
        }
        if (morphH !== lastMorphH) {
          previewCardRef.current.style.height = morphH;
          lastMorphH = morphH;
        }
      }

      // Peak blur = imageBlur (18px) at frac = 0.5, 0px (cleared) when settled
      const settled = frac < 0.002;
      const imgStateKey = settled
        ? `settled:${fromIdx}`
        : `move:${fromIdx}:${toIdx}:${frac.toFixed(3)}`;

      if (imgStateKey !== lastImgStateKey) {
        lastImgStateKey = imgStateKey;
        const midpointBlur = reducedMotion
          ? 0
          : Math.sin(frac * Math.PI) * imageBlur;

        for (let i = 0; i < total; i++) {
          const img = imgLayerRefs.current[i];
          if (!img) continue;

          if (settled) {
            if (i === fromIdx) {
              img.style.opacity = '1';
              img.style.filter = '';
              img.style.transform = 'scale(1)';
              img.style.zIndex = '2';
            } else {
              img.style.opacity = '0';
              img.style.filter = '';
              img.style.transform = 'scale(1.03)';
              img.style.zIndex = '0';
            }
          } else if (i === fromIdx) {
            img.style.opacity = (1 - frac).toFixed(4);
            img.style.filter = midpointBlur > 0.1 ? `blur(${midpointBlur.toFixed(2)}px)` : '';
            img.style.transform = `scale(${(1 + frac * 0.035).toFixed(4)})`;
            img.style.zIndex = '1';
          } else if (i === toIdx) {
            img.style.opacity = frac.toFixed(4);
            img.style.filter = midpointBlur > 0.1 ? `blur(${midpointBlur.toFixed(2)}px)` : '';
            img.style.transform = `scale(${(1.035 - frac * 0.035).toFixed(4)})`;
            img.style.zIndex = '2';
          } else {
            img.style.opacity = '0';
            img.style.filter = '';
            img.style.zIndex = '0';
          }
        }
      }

      if (isInView) {
        rafId = requestAnimationFrame(applyFrame);
      }
    };

    const startLoop = () => {
      if (!rafId && isInView) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(applyFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Render initial settled frame immediately so layout & active card are painted before first scroll
    applyFrame(performance.now());

    const sectionEl = sectionRef.current;
    let io: IntersectionObserver | null = null;
    if (sectionEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visibleNow = entries.some((e) => e.isIntersecting);
          isInView = visibleNow;
          if (visibleNow) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '220px 0px' }
      );
      io.observe(sectionEl);
    }

    return () => {
      io?.disconnect();
      stopLoop();
    };
  }, [
    total,
    autoplay,
    reducedMotion,
    pauseOnHover,
    interval,
    loop,
    smoothing,
    isHorizontal,
    curve,
    spacing,
    visible,
    fade,
    shrink,
    blur,
    imageSide,
    activeColor,
    textColor,
    subtitles,
    imageBlur,
    containerWidth,
    viewportHeight,
    clampOrLoopTarget,
  ]);

  // Scroll projects ONLY when cursor is directly over the curved project text list (keeps screen still)
  useEffect(() => {
    if (!wheel) return;
    const listEl = listAreaRef.current;
    if (!listEl) return;

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const st = animRef.current;
      const modeScale =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1;

      // Mobile horizontal layout: map horizontal swipes over the text arc without blocking vertical page scroll
      if (isHorizontal) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          const deltaPx = e.deltaX * modeScale;
          const horizStepPx = Math.max(175, Math.min(220, containerWidth * 0.52));
          st.targetPos = clampOrLoopTarget(
            st.targetPos + deltaPx / (horizStepPx * 1.35)
          );
          st.autoplayElapsed = 0;
          st.lastWheelTime = now;
          st.wheelActive = true;
        }
        return;
      }

      // Desktop vertical layout: ONLY intercept wheel when cursor is directly over
      // an actual visible project title text (tight bounding box on the title span).
      const hitTitle = titleRefs.current.some((titleEl, idx) => {
        const btn = itemRefs.current[idx];
        if (!titleEl || !btn) return false;
        if (btn.style.visibility === 'hidden') return false;
        if (parseFloat(btn.style.opacity || '0') <= 0.12) return false;
        const r = titleEl.getBoundingClientRect();
        return (
          e.clientX >= r.left - 4 &&
          e.clientX <= r.right + 4 &&
          e.clientY >= r.top - 28 &&
          e.clientY <= r.bottom + 28
        );
      });

      if (!hitTitle) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const rawDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const deltaPx = rawDelta * modeScale;
      const vertStepPx = containerWidth >= 1024 ? Math.max(spacing, 96) : spacing;

      st.targetPos = clampOrLoopTarget(
        st.targetPos + deltaPx / (vertStepPx * 1.9)
      );
      st.autoplayElapsed = 0;
      st.lastWheelTime = now;
      st.wheelActive = true;
    };

    listEl.addEventListener('wheel', onWheel, { passive: false });
    return () => listEl.removeEventListener('wheel', onWheel);
  }, [wheel, isHorizontal, containerWidth, spacing, clampOrLoopTarget]);

  // Drag + Inertia Interaction (vertical on desktop only from title text, horizontal swipe on mobile)
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!isHorizontal) {
      const targetEl = e.target as HTMLElement | null;
      if (!targetEl?.closest('button[role="option"]')) return;
    }

    const axis = isHorizontal ? e.clientX : e.clientY;
    const cross = isHorizontal ? e.clientY : e.clientX;
    const st = animRef.current;
    st.dragging = !isHorizontal;
    st.dragLock = isHorizontal ? 'pending' : 'active';
    st.pointerId = e.pointerId;
    st.dragStartAxis = axis;
    st.dragStartCross = cross;
    st.dragStartPos = st.currentPos;
    st.lastAxis = axis;
    st.lastTime = performance.now();
    st.velocity = 0;
    st.moved = false;
    if (!isHorizontal) st.autoplayElapsed = 0;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = animRef.current;
    if (st.pointerId !== e.pointerId || st.dragLock === 'none') return;

    const axis = isHorizontal ? e.clientX : e.clientY;
    const cross = isHorizontal ? e.clientY : e.clientX;
    const deltaTotal = axis - st.dragStartAxis;
    const deltaCross = cross - st.dragStartCross;

    // On mobile horizontal arc, yield immediately to native vertical page scroll if finger moves vertically
    if (st.dragLock === 'pending') {
      if (Math.abs(deltaCross) > 6 && Math.abs(deltaCross) >= Math.abs(deltaTotal)) {
        st.dragLock = 'none';
        st.dragging = false;
        st.pointerId = -1;
        return;
      }
      if (Math.abs(deltaTotal) > 6 && Math.abs(deltaTotal) > Math.abs(deltaCross)) {
        st.dragLock = 'active';
        st.dragging = true;
        st.dragStartAxis = axis;
        st.dragStartPos = st.currentPos;
        st.lastAxis = axis;
        st.lastTime = performance.now();
        st.autoplayElapsed = 0;
        st.moved = true;
      } else {
        return;
      }
    }

    if (!st.dragging) return;

    const now = performance.now();
    const activeDelta = axis - st.dragStartAxis;
    if (Math.abs(activeDelta) > 6) st.moved = true;

    const dt = Math.max(8, now - st.lastTime);
    const stepPx = isHorizontal ? Math.max(126, containerWidth * 0.42) : spacing;

    st.velocity = (axis - st.lastAxis) / dt; // px/ms
    st.lastAxis = axis;
    st.lastTime = now;

    // Dragging UP (negative deltaY) advances forward (+1); dragging LEFT (negative deltaX) advances forward (+1)
    const nextPos = clampOrLoopTarget(st.dragStartPos - activeDelta / stepPx);
    st.currentPos = nextPos;
    st.targetPos = nextPos;
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = animRef.current;
    if (st.pointerId !== e.pointerId) return;

    const wasDragging = st.dragging;
    st.dragging = false;
    st.dragLock = 'none';
    st.pointerId = -1;

    if (wasDragging && st.moved) {
      const stepPx = isHorizontal ? Math.max(126, containerWidth * 0.42) : spacing;
      // Apply configured 0.60 inertia projection and settle cleanly onto nearest project
      const throwDist = (st.velocity * 320 * inertia) / stepPx;
      const projected = st.currentPos - throwDist;
      st.targetPos = clampOrLoopTarget(Math.round(projected));
      st.autoplayElapsed = 0;
    }
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      const active = items[activeIndex];
      if (active) {
        e.preventDefault();
        onSelectProject(active.project, active.href);
      }
    }
  };

  const handleTitleClick = (idx: number) => {
    const st = animRef.current;
    if (st.moved) {
      st.moved = false;
      return;
    }
    const delta = shortestCircularOffset(idx, Math.round(st.targetPos), total, loop);
    if (delta === 0) {
      const item = items[idx];
      if (item) onSelectProject(item.project, item.href);
    } else {
      stepBy(delta);
    }
  };

  const activeItem = items[activeIndex] ?? items[0];
  const slotMaxW = isHorizontal
    ? Math.max(260, Math.min(440, containerWidth - 8))
    : Math.min(Math.max(imageWidth + 420, 760), Math.round(containerWidth * 0.56));
  const slotMaxH = isHorizontal
    ? Math.max(220, Math.min(360, Math.round(viewportHeight * 0.42)))
    : Math.max(460, Math.min(620, Math.round(viewportHeight * 0.68)));
  const desktopFontSize = containerWidth >= 1180 ? Math.max(fontSize, 38) : containerWidth >= 900 ? Math.max(fontSize, 34) : fontSize;
  const mobileTitleMaxWidth = Math.round(
    Math.max(175, Math.min(220, containerWidth * 0.52)) - 26
  );
  const responsiveGap = Math.round(Math.max(40, Math.min(gap, containerWidth * 0.048)));

  return (
    <section
      id="work"
      ref={sectionRef}
      data-chapter="dark"
      aria-label="Interactive Arc Project Showcase"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) {
          animRef.current.focused = true;
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          animRef.current.focused = false;
        }
      }}
      className="relative flex min-h-[100svh] md:min-h-screen w-full flex-col justify-between overflow-x-clip pt-20 pb-10 sm:pt-24 sm:pb-14 px-4 sm:px-8 md:px-12 focus:outline-none"
      style={{ backgroundColor: background }}
    >
      {/* Concise Chapter Header */}
      <div className="mx-auto flex w-full max-w-[1440px] items-baseline justify-between">
        <h2 className="font-sans text-[13px] sm:text-[14px] font-semibold uppercase tracking-[0.04em] text-[#a1a1a6]">
          Things I&apos;ve actually built.
        </h2>
        <span
          aria-live="polite"
          className="font-sans text-[13px] sm:text-[14px] font-medium tabular-nums tracking-[0.02em] text-[#a1a1a6]"
        >
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(total).padStart(2, '0')}
        </span>
      </div>

      {/* Main Arc Showcase Stage — Fills Viewport Cleanly */}
      <div
        ref={containerRef}
        className={`mx-auto my-auto flex w-full max-w-[1440px] flex-1 items-center justify-center py-4 sm:py-6 ${
          isHorizontal
            ? 'flex-col gap-5'
            : imageSide === 'right'
            ? 'flex-row-reverse'
            : 'flex-row'
        }`}
        style={isHorizontal ? undefined : { gap: `${responsiveGap}px` }}
      >
        {/* LEFT (Desktop) / TOP (Mobile): Fixed Centered Slot Hosting Aspect-Adaptive Preview Card */}
        <div
          className="flex shrink-0 items-center justify-center"
          style={
            isHorizontal
              ? {
                  width: `${slotMaxW}px`,
                  minHeight: '220px',
                }
              : {
                  width: `${slotMaxW}px`,
                  height: `${slotMaxH}px`,
                }
          }
        >
          <a
            ref={previewCardRef}
            href={activeItem.href}
            onMouseEnter={() => {
              if (pauseOnHover) animRef.current.hovered = true;
            }}
            onMouseLeave={() => {
              animRef.current.hovered = false;
            }}
            onClick={(e) => {
              e.preventDefault();
              onSelectProject(activeItem.project, activeItem.href);
            }}
            aria-label={`Open ${activeItem.title} project details`}
            className="group relative block overflow-hidden bg-[#131315] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5D76E]"
            style={{
              width: `${slotMaxW}px`,
              height: `${Math.min(slotMaxH, Math.round(slotMaxW / 1.6))}px`,
              borderRadius: `${imageRadius}px`,
            }}
          >
            {items.map((item, idx) => (
              <img
                key={item.id}
                ref={(el) => {
                  imgLayerRefs.current[idx] = el;
                  if (el && el.naturalWidth > 0 && el.naturalHeight > 0) {
                    ratiosRef.current[idx] = el.naturalWidth / el.naturalHeight;
                  }
                }}
                src={getMediaSrc(item)}
                alt={item.alt}
                loading={idx <= 1 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    ratiosRef.current[idx] = img.naturalWidth / img.naturalHeight;
                  }
                }}
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
                style={{
                  opacity: idx === activeIndex ? 1 : 0,
                }}
              />
            ))}
          </a>
        </div>

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Curved Interactive Arc Title List */}
        <div
          ref={listAreaRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`relative select-none ${
            isHorizontal
              ? 'h-[185px] w-full overflow-hidden touch-pan-y'
              : 'h-[560px] lg:h-[620px] flex-1 max-w-[500px] min-w-[300px] overflow-visible'
          }`}
          style={
            isHorizontal
              ? {
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                }
              : undefined
          }
          role="listbox"
          aria-label="Projects"
        >
          {/* Active Left Indicator Chevron (Desktop vertical mode) */}
          {indicator && !isHorizontal && (
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-1/2 z-30 -translate-y-1/2 transition-colors duration-300"
              style={{ color: textColor }}
            >
              <ChevronRight className="h-4 w-4 stroke-[1.9]" />
            </span>
          )}

          {/* Curved Items Track */}
          <div
            className={`relative h-full w-full ${
              isHorizontal ? '' : 'pl-8'
            }`}
          >
            {items.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  aria-label={`${item.title} — ${item.subtitle}. ${
                    isCurrent ? 'Open project details' : 'Select project'
                  }`}
                  onClick={() => handleTitleClick(idx)}
                  className={`pointer-events-none absolute border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F5D76E] will-change-transform ${
                    isHorizontal
                      ? 'left-1/2 top-[42%] text-center'
                      : 'left-8 top-1/2 text-left'
                  }`}
                  style={{
                    transformOrigin: isHorizontal
                      ? 'center center'
                      : 'left center',
                  }}
                >
                  <span
                    ref={(el) => {
                      titleRefs.current[idx] = el;
                    }}
                    onMouseEnter={() => {
                      if (pauseOnHover) animRef.current.hovered = true;
                    }}
                    onMouseLeave={() => {
                      animRef.current.hovered = false;
                    }}
                    className={`inline-block cursor-pointer font-hero tracking-[-0.03em] leading-[1.1] ${
                      isHorizontal
                        ? 'whitespace-normal text-center text-balance'
                        : 'whitespace-nowrap'
                    }`}
                    style={{
                      fontSize: isHorizontal
                        ? `${Math.round(fontSize * 0.88)}px`
                        : `${desktopFontSize}px`,
                      maxWidth: isHorizontal ? `${mobileTitleMaxWidth}px` : undefined,
                      fontWeight,
                      color: isCurrent ? activeColor : textColor,
                    }}
                  >
                    {item.title}
                  </span>

                  {subtitles && (
                    <span
                      ref={(el) => {
                        subtitleRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => {
                        if (pauseOnHover) animRef.current.hovered = true;
                      }}
                      onMouseLeave={() => {
                        animRef.current.hovered = false;
                      }}
                      className={`mt-1.5 block w-fit cursor-pointer whitespace-nowrap font-sans text-[14.5px] font-medium tracking-[-0.01em] ${
                        isHorizontal ? 'mx-auto' : ''
                      }`}
                      style={{
                        color: '#8e8e93',
                        opacity: isCurrent ? 1 : 0,
                      }}
                    >
                      {item.subtitle}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
