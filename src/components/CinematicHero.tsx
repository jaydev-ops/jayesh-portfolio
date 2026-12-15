import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { HERO_PANELS, IDENTITY } from "../data/portfolioData";
import { SplitText } from "./reactbits/SplitText";
import { Magnet } from "./reactbits/Magnet";
import { HeroCharacterWithEyes } from "./HeroCharacterWithEyes";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface CinematicHeroProps {
  onJumpToWork: () => void;
}

export function CinematicHero({ onJumpToWork }: CinematicHeroProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const stageRef = useRef<HTMLDivElement>(null);
  const redCurtainRef = useRef<HTMLDivElement>(null);
  const subjectScrollRef = useRef<HTMLDivElement>(null);
  const headlineScrollRef = useRef<HTMLDivElement>(null);
  const panelsScrollRef = useRef<HTMLDivElement>(null);
  const manifestoRevealRef = useRef<HTMLDivElement>(null);

  // Restrained pointer parallax (±10px X, ±8px Y max; disabled on touch & reduced motion)
  const rawPx = useMotionValue(0);
  const rawPy = useMotionValue(0);
  const subjectX = useSpring(rawPx, { stiffness: 95, damping: 24, mass: 0.7 });
  const subjectY = useSpring(rawPy, { stiffness: 95, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) {
      rawPx.set(0);
      rawPy.set(0);
      return;
    }

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawPx.set(nx * 10);
      rawPy.set(ny * 8);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reducedMotion, rawPx, rawPy]);

  // GSAP ScrollTrigger scrubbed transition: Red Hero -> Dark Manifesto (#080808)
  // Scoped strictly to md+ (>= 768px) via gsap.matchMedia so iOS/Android mobile scrolls natively at 60/120fps
  // with zero pin jitter, zero character resize drag, and identical smoothness scrolling forward or backward.
  useEffect(() => {
    if (reducedMotion) return;
    const stage = stageRef.current;
    const curtain = redCurtainRef.current;
    const subject = subjectScrollRef.current;
    const headline = headlineScrollRef.current;
    const panels = panelsScrollRef.current;
    const manifesto = manifestoRevealRef.current;
    if (!stage || !curtain || !subject || !headline || !panels || !manifesto) {
      return;
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.75,
        },
      });

      tl.to(
        curtain,
        {
          yPercent: -102,
          scale: 0.965,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          ease: "none",
        },
        0,
      );

      tl.to(
        subject,
        {
          y: -85,
          scale: 1.06,
          opacity: 0.25,
          ease: "none",
        },
        0,
      );

      tl.to(headline, { y: -26, ease: "none" }, 0);
      tl.to(panels, { y: -52, ease: "none" }, 0);

      tl.fromTo(
        manifesto,
        { y: 48, opacity: 0.2, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, ease: "power2.out" },
        0.1,
      );
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      id="home"
      data-chapter="red"
      className="relative w-full bg-[#080808]"
    >
      <div
        ref={stageRef}
        className={`relative w-full ${reducedMotion ? "" : "md:h-[195vh]"}`}
      >
        <div
          className={`${
            reducedMotion ? "relative" : "relative md:sticky md:top-0 md:h-screen"
          } w-full overflow-hidden bg-[#080808]`}
        >
          {/* FRONT CURTAIN (z-20): Full-Viewport Studio-Red Interactive Hero */}
          <div
            ref={redCurtainRef}
            className={`${
              reducedMotion
                ? "relative min-h-[100svh] md:min-h-screen"
                : "relative min-h-[100svh] md:absolute md:inset-0 md:h-screen md:min-h-[640px]"
            } z-20 flex w-full flex-col justify-between overflow-hidden bg-[#F32316] pt-[calc(4.5rem+env(safe-area-inset-top))] sm:pt-20 text-white will-change-transform`}
            style={{
              transformOrigin: "center top",
            }}
          >
            {/* Dominant Right-Aligned Transparent Cutout Subject on md+ (eye tracking + click to blink) */}
            <div
              ref={subjectScrollRef}
              className="pointer-events-none hidden md:flex absolute inset-0 z-10 items-end justify-end pr-[3%] lg:pr-[6%] xl:pr-[8%] pt-14 will-change-transform"
            >
              <motion.div
                style={reducedMotion ? undefined : { x: subjectX, y: subjectY }}
                className="relative flex h-[76vh] lg:h-[86vh] max-h-[820px] items-end justify-end"
              >
                <HeroCharacterWithEyes
                  reducedMotion={reducedMotion}
                  className="h-full"
                />
              </motion.div>
            </div>

            {/* Middle Edge Metadata Row */}
            <div className="pointer-events-none relative z-20 mx-auto hidden md:flex w-full max-w-[1440px] items-start justify-between px-8 md:px-10 pt-5">
              <div className="max-w-[270px]">
                <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.05em] text-white">
                  JAYESH YADAV · MUMBAI
                </p>
                <p className="mt-1.5 font-sans text-[13px] leading-[1.5] tracking-[-0.01em] text-white/90">
                  {IDENTITY.heroSub}
                </p>
              </div>

              <div className="max-w-[270px] text-right font-sans text-[13px] leading-[1.55] tracking-[-0.01em] text-white/90">
                <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-white">
                  VERIFIED BUILDS
                </p>
                <p className="mt-1.5">
                  SIWI · Pitch Proxy · AppleNotes Rust · TabDisplay ·
                  CloudStream · CLI Translator
                </p>
              </div>
            </div>

            {/* Mobile-Only Top Metadata + Zoomed-In Right-Anchored Character Matching Desktop (< md) */}
            <div className="pointer-events-none relative z-20 flex w-full items-center justify-between px-5 pt-2 md:hidden">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-white/95">
                JAYESH YADAV · MUMBAI
              </p>
              <span className="font-sans text-[11px] font-medium text-white/85">
                06 Builds
              </span>
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-[72px] bottom-[-14px] z-10 flex items-end justify-end overflow-hidden md:hidden">
              <HeroCharacterWithEyes
                reducedMotion={reducedMotion}
                className="mr-[-14%] sm:mr-[-4%] h-[74svh] min-h-[420px] max-h-[640px] shrink-0"
              />
            </div>

            {/* Bottom Hero Row */}
            <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-5 lg:gap-6 px-5 sm:px-8 md:px-10 pb-[calc(1.15rem+env(safe-area-inset-bottom))] sm:pb-8 md:pb-10">
              <div ref={headlineScrollRef} className="will-change-transform">
                <h1 className="chapter1-headline text-white select-none">
                  <SplitText
                    lines={[IDENTITY.heroLine1, IDENTITY.heroLine2]}
                    delay={0.08}
                    stagger={0.1}
                  />
                </h1>

                <div className="pointer-events-auto mt-3 sm:mt-5 md:mt-6 flex flex-wrap items-center gap-3 sm:gap-6">
                  <p className="font-sans text-[12.5px] sm:text-[13px] leading-[1.4] tracking-[-0.01em] text-white/95 max-w-[270px] md:hidden">
                    {IDENTITY.heroSub}
                  </p>
                  <p className="hidden md:block font-sans text-[13px] leading-[1.45] tracking-[-0.01em] text-white/95 max-w-[230px]">
                    No agency fluff. Just shipped sites, native apps, and
                    systems.
                  </p>

                  <Magnet padding={36} strength={5}>
                    <button
                      type="button"
                      onClick={onJumpToWork}
                      className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 rounded-full bg-white px-5 sm:px-6 py-2 sm:py-3 text-[13px] font-semibold tracking-[-0.01em] text-[#111111] hover:bg-[#F7F6F2] transition-colors shadow-[0_10px_28px_rgba(40,4,0,0.2)] cursor-pointer border-0"
                    >
                      <span>See the work</span>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </Magnet>
                </div>
              </div>

              <div
                ref={panelsScrollRef}
                className="pointer-events-auto grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full sm:w-fit will-change-transform"
              >
                {HERO_PANELS.map((panel) => (
                  <div
                    key={panel.label}
                    className="flex min-h-[86px] sm:min-h-[144px] sm:w-[172px] flex-col justify-between rounded-[14px] bg-[#F7F6F2] p-3 sm:p-5 text-[#111111] shadow-[0_18px_40px_rgba(45,4,0,0.24)]"
                  >
                    <p className="font-hero text-[22px] sm:text-[32px] font-bold leading-none tracking-[-0.045em] text-[#111111]">
                      {panel.value}
                    </p>
                    <div className="mt-1.5 sm:mt-0">
                      <p className="font-sans text-[11.5px] sm:text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-[#111111]">
                        {panel.label}
                      </p>
                      <p className="mt-0.5 font-sans text-[10.5px] sm:text-[11px] font-medium leading-snug text-[#515154]">
                        {panel.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* REVEALED UNDERNEATH (z-10): Dark Chapter 02 Transition Statement */}
          <div
            className={`${
              reducedMotion
                ? "relative min-h-[75vh] py-20"
                : "relative min-h-[68svh] py-24 md:absolute md:inset-0 md:min-h-0 md:py-0"
            } z-10 flex w-full flex-col items-center justify-center bg-[#080808] px-6 sm:px-10 text-center text-[#f4f4f2]`}
          >
            <div
              ref={manifestoRevealRef}
              className="mx-auto flex max-w-4xl flex-col items-center will-change-transform"
            >
              <p className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.05em] text-[#a1a1a6]">
                02 / Things I&apos;ve actually built
              </p>

              <h2
                className="mt-5 font-hero font-semibold tracking-[-0.05em] text-[#f4f4f2]"
                style={{ fontSize: "clamp(32px, 5vw, 64px)", lineHeight: 0.98 }}
              >
                <span className="block">{IDENTITY.manifestoLead}</span>
                <span className="block text-[#8e8e93]">
                  {IDENTITY.manifestoSub}
                </span>
              </h2>

              <p className="mt-6 max-w-md font-sans text-[15px] leading-[1.6] tracking-[-0.01em] text-[#a1a1a6]">
                Keep scrolling into the interactive showcase below — drag,
                swipe, or scroll over the arc to inspect real shipped software,
                broken experiments, and systems builds.
              </p>

              <button
                type="button"
                onClick={onJumpToWork}
                className="mt-7 inline-flex items-center gap-2 border-b border-white/45 pb-1 font-sans text-[13px] font-medium tracking-[-0.01em] text-white hover:border-white transition-colors cursor-pointer bg-transparent border-x-0 border-t-0"
              >
                <span>Enter Project Showcase</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
