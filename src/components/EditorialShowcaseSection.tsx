import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  EDITORIAL_COLUMNS,
  FEATURED_PROJECTS,
  MOBILE_PROJECT_IMAGE_MAP,
  PROCESS_STEPS,
  type EditorialTile,
  type PortfolioProject,
} from "../data/portfolioData";
import { resolveAssetUrl } from "../utils/assetUrl";

export interface EditorialShowcaseSectionProps {
  onSelectProject: (project: PortfolioProject) => void;
}

const COLOR_BLOCKS: Record<
  "red" | "blue" | "yellow" | "black",
  { bg: string; text: string; sub: string }
> = {
  red: { bg: "bg-[#F32316]", text: "text-white", sub: "text-white/75" },
  blue: { bg: "bg-[#83C5F2]", text: "text-[#111111]", sub: "text-black/65" },
  yellow: { bg: "bg-[#F2D25B]", text: "text-[#111111]", sub: "text-black/65" },
  black: { bg: "bg-[#141414]", text: "text-[#F4F2ED]", sub: "text-white/55" },
};

// Staggered continuous auto-scroll choreography: Col 1 UP, Col 2 DOWN, Col 3 UP
const DESKTOP_TRACK_CONFIG = [
  { direction: "up" as const, duration: 14, startProgress: 0.08 },
  { direction: "down" as const, duration: 18, startProgress: 0.22 },
  { direction: "up" as const, duration: 12.5, startProgress: 0.45 },
];

const MOBILE_TRACK_CONFIG = [
  { direction: "up" as const, duration: 14, startProgress: 0.05 },
  { direction: "down" as const, duration: 17, startProgress: 0.2 },
];

export function EditorialShowcaseSection({
  onSelectProject,
}: EditorialShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopTweensRef = useRef<(gsap.core.Tween | null)[]>([]);
  const mobileTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTweensRef = useRef<(gsap.core.Tween | null)[]>([]);
  const [hovered, setHovered] = useState<PortfolioProject | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [heldTileKey, setHeldTileKey] = useState<string | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const startTileHold = (tileKey: string) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }
    holdTriggeredRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      setHeldTileKey(tileKey);
    }, 250);
  };

  const endTileHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHeldTileKey(null);
  };

  const projectMap = useMemo(() => {
    const m = new Map<string, PortfolioProject>();
    FEATURED_PROJECTS.forEach((p) => m.set(p.id, p));
    return m;
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Continuous, seamless vertical auto-scroll per column (opposing directions & speeds)
  // Uses gsap.matchMedia so only visible breakpoint tracks animate, and pauses completely when offscreen via IntersectionObserver.
  useEffect(() => {
    if (reducedMotion) return;

    let inView = false;

    const buildTracks = (
      configs: typeof DESKTOP_TRACK_CONFIG | typeof MOBILE_TRACK_CONFIG,
      refs: (HTMLDivElement | null)[],
    ) =>
      configs.map((cfg, idx) => {
        const el = refs[idx];
        if (!el) return null;
        const fromY = cfg.direction === "up" ? 0 : -50;
        const toY = cfg.direction === "up" ? -50 : 0;
        const tween = gsap.fromTo(
          el,
          { yPercent: fromY },
          {
            yPercent: toY,
            duration: cfg.duration,
            ease: "none",
            repeat: -1,
            paused: !inView,
          },
        );
        tween.progress(cfg.startProgress);
        return tween;
      });

    const syncPlayback = (visible: boolean) => {
      inView = visible;
      const allTweens = [
        ...desktopTweensRef.current,
        ...mobileTweensRef.current,
      ];
      allTweens.forEach((tw) => {
        if (!tw) return;
        if (visible) {
          tw.resume();
        } else {
          tw.pause();
        }
      });
    };

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      desktopTweensRef.current = buildTracks(
        DESKTOP_TRACK_CONFIG,
        desktopTrackRefs.current,
      );
      return () => {
        desktopTweensRef.current = [];
      };
    });

    mm.add("(max-width: 1023px)", () => {
      mobileTweensRef.current = buildTracks(
        MOBILE_TRACK_CONFIG,
        mobileTrackRefs.current,
      );
      return () => {
        mobileTweensRef.current = [];
      };
    });

    const el = sectionRef.current;
    let io: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          syncPlayback(entries.some((e) => e.isIntersecting));
        },
        { rootMargin: "240px 0px" },
      );
      io.observe(el);
    } else {
      syncPlayback(true);
    }

    return () => {
      io?.disconnect();
      mm.revert();
      desktopTweensRef.current = [];
      mobileTweensRef.current = [];
    };
  }, [reducedMotion]);

  // Smoothly decelerate column to rest on hover so tiles are easy to inspect/click
  const setColumnSpeed = (
    pool: "desktop" | "mobile",
    idx: number,
    targetScale: number,
  ) => {
    const tween =
      pool === "desktop"
        ? desktopTweensRef.current[idx]
        : mobileTweensRef.current[idx];
    if (!tween) return;
    gsap.to(tween, {
      timeScale: targetScale,
      duration: targetScale === 0 ? 0.45 : 0.6,
      ease: "power2.out",
      overwrite: true,
    });
  };

  const renderTile = (tile: EditorialTile, isDuplicate = false) => {
    if (tile.kind === "color") {
      const st = COLOR_BLOCKS[tile.color];
      return (
        <div
          key={`${tile.id}${isDuplicate ? "-dup" : ""}`}
          aria-hidden={isDuplicate || undefined}
          className={`flex w-full shrink-0 flex-col justify-between overflow-hidden rounded-[16px] p-4 sm:p-5 ${st.bg} ${tile.heightClass}`}
        >
          <span
            className={`font-sans text-[11.5px] font-semibold uppercase tracking-[0.05em] ${st.sub}`}
          >
            {tile.label}
          </span>
          <span
            className={`font-editorial text-2xl sm:text-3xl font-black uppercase tracking-[-0.04em] leading-none ${st.text}`}
          >
            {tile.stat}
          </span>
        </div>
      );
    }

    const project = projectMap.get(tile.projectId);
    if (!project) return null;

    const tileKey = `${tile.id}${isDuplicate ? "-dup" : ""}`;
    const isHeld = heldTileKey === tileKey;

    return (
      <button
        key={tileKey}
        type="button"
        tabIndex={isDuplicate ? -1 : undefined}
        aria-hidden={isDuplicate || undefined}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") startTileHold(tileKey);
        }}
        onPointerUp={endTileHold}
        onPointerCancel={endTileHold}
        onPointerLeave={endTileHold}
        onClick={() => {
          if (holdTriggeredRef.current) {
            holdTriggeredRef.current = false;
            return;
          }
          onSelectProject(project);
        }}
        onMouseEnter={() => setHovered(project)}
        onMouseLeave={() => setHovered(null)}
        aria-label={`Read notes for ${project.title}`}
        className={`group relative block w-full shrink-0 overflow-hidden rounded-[16px] border border-black/[0.08] bg-[#161616] text-left cursor-pointer transition-transform duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#111111] ${
          isHeld ? "scale-[1.04] z-10 shadow-[0_14px_30px_rgba(0,0,0,0.22)]" : ""
        } ${tile.heightClass}`}
      >
        {project.portrait ? (
          <div className="flex h-full w-full items-center justify-center bg-[#181818] p-3">
            <picture className="flex h-full w-full items-center justify-center">
              {MOBILE_PROJECT_IMAGE_MAP[project.id] && (
                <source
                  media="(max-width: 1023px)"
                  srcSet={resolveAssetUrl(MOBILE_PROJECT_IMAGE_MAP[project.id])}
                  type="image/webp"
                />
              )}
              <img
                src={resolveAssetUrl(project.image)}
                alt={`${project.title} — ${project.category}`}
                loading="lazy"
                decoding="async"
                className={`editorial-bw-img h-full w-auto rounded-[10px] object-contain group-hover:scale-[1.03] ${
                  isHeld ? "scale-[1.06]" : ""
                }`}
              />
            </picture>
          </div>
        ) : (
          <picture className="block h-full w-full">
            {MOBILE_PROJECT_IMAGE_MAP[project.id] && (
              <source
                media="(max-width: 1023px)"
                srcSet={resolveAssetUrl(MOBILE_PROJECT_IMAGE_MAP[project.id])}
                type="image/webp"
              />
            )}
            <img
              src={resolveAssetUrl(project.image)}
              alt={`${project.title} — ${project.category}`}
              loading="lazy"
              decoding="async"
              className={`editorial-bw-img h-full w-full object-cover object-top group-hover:scale-[1.03] ${
                isHeld ? "scale-[1.06]" : ""
              }`}
            />
          </picture>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="min-w-0">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/75">
              {project.number} · {project.year}
            </p>
            <p className="truncate text-[12px] font-semibold text-white">
              {project.title}
            </p>
          </div>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4F2ED] text-[#111111]">
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </button>
    );
  };

  const activePlate = hovered ?? FEATURED_PROJECTS[0];

  return (
    <section
      id="thinking-model"
      ref={sectionRef}
      data-chapter="paper"
      className="relative z-20 -mt-6 w-full overflow-hidden rounded-t-[28px] sm:rounded-t-[36px] bg-[#F4F2ED] text-[#111111]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-screen gap-10 lg:gap-12 items-stretch">
          {/* Left 5 Cols — Visually Stable Editorial Column */}
          <div className="lg:col-span-5 flex flex-col items-start justify-center pt-24 sm:pt-24 lg:py-24">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
              03 · Process &amp; Substance
            </p>

            <h2 className="chapter3-headline mt-4 text-[#111111]">
              <span className="block">I DON&apos;T</span>
              <span className="block">FOLLOW</span>
              <span className="block">TUTORIALS.</span>
            </h2>

            {/* Preserved Real 3-Step Thinking Model */}
            <ol className="mt-8 w-full max-w-[360px] divide-y divide-black/[0.12] border-y border-black/[0.14]">
              {PROCESS_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex items-baseline justify-between py-3.5"
                >
                  <span className="font-sans text-[13px] font-semibold tabular-nums text-[#515154]">
                    {step.number}
                  </span>
                  <span className="font-hero text-lg sm:text-xl font-bold tracking-[-0.03em] text-[#111111]">
                    {step.text}
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-6 max-w-[380px] font-sans text-[15px] leading-[1.6] tracking-[-0.01em] text-[#3a3a3c]">
              <span className="hidden lg:inline">
                Every plate on the right is a real build from my repositories —
                including the parts that broke on real hardware and the decisions
                that fixed them. Hover any column to pause and click any plate for
                the full breakdown.
              </span>
              <span className="lg:hidden">
                Every plate below is a real build from my repositories —
                including the parts that broke on real hardware and the decisions
                that fixed them. Hold any column to pause and tap any plate for
                the full breakdown.
              </span>
            </p>

            {/* Live Hovered Plate Meta + Action */}
            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectProject(activePlate)}
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#F4F2ED] hover:bg-black/80 transition-colors cursor-pointer border-0"
              >
                <span>Inspect {activePlate.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-4 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#515154]">
              {activePlate.number} · {activePlate.verifiedFact}
            </p>
          </div>

          {/* Right 7 Cols — Full-Height Edge-to-Edge Auto-Moving Asymmetric Collage */}
          <div className="lg:col-span-7 relative">
            {/* Desktop 3-Column Edge-to-Edge Viewport */}
            <div
              className={`hidden lg:block overflow-hidden ${
                reducedMotion ? "py-16" : "lg:absolute lg:inset-0"
              }`}
            >
              <div className="grid grid-cols-3 gap-3.5 items-start h-full">
                {EDITORIAL_COLUMNS.map((col, idx) => (
                  <div
                    key={col.id}
                    onMouseEnter={() => setColumnSpeed("desktop", idx, 0)}
                    onMouseLeave={() => setColumnSpeed("desktop", idx, 1)}
                    onFocus={() => setColumnSpeed("desktop", idx, 0)}
                    onBlur={() => setColumnSpeed("desktop", idx, 1)}
                    className="h-full overflow-hidden"
                  >
                    <div
                      ref={(el) => {
                        desktopTrackRefs.current[idx] = el;
                      }}
                      className="flex flex-col will-change-transform"
                    >
                      {/* Primary Track */}
                      <div className="flex flex-col gap-3.5 pb-3.5">
                        {col.items.map((tile) => renderTile(tile, false))}
                      </div>

                      {/* Seamless Loop Duplicate (skipped under prefers-reduced-motion) */}
                      {!reducedMotion && (
                        <div
                          aria-hidden="true"
                          className="flex flex-col gap-3.5 pb-3.5"
                        >
                          {col.items.map((tile) => renderTile(tile, true))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile / Tablet 2-Column Edge-to-Edge Viewport */}
            <div
              className={`lg:hidden overflow-hidden ${
                reducedMotion ? "pb-12" : "h-[58svh] min-h-[400px] max-h-[540px]"
              }`}
            >
              <div className="grid grid-cols-2 gap-3 items-start h-full">
                {[EDITORIAL_COLUMNS[0], EDITORIAL_COLUMNS[1]].map(
                  (col, idx) => (
                    <div
                      key={`mobile-${col.id}`}
                      onPointerDown={() => setColumnSpeed("mobile", idx, 0)}
                      onPointerUp={() => setColumnSpeed("mobile", idx, 1)}
                      onPointerCancel={() => setColumnSpeed("mobile", idx, 1)}
                      className="h-full overflow-hidden"
                    >
                      <div
                        ref={(el) => {
                          mobileTrackRefs.current[idx] = el;
                        }}
                        className="flex flex-col will-change-transform"
                      >
                        <div className="flex flex-col gap-3 pb-3">
                          {col.items.map((tile) => renderTile(tile, false))}
                        </div>
                        {!reducedMotion && (
                          <div
                            aria-hidden="true"
                            className="flex flex-col gap-3 pb-3"
                          >
                            {col.items.map((tile) => renderTile(tile, true))}
                          </div>
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
