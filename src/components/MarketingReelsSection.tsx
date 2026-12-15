import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Film, Play, Volume2, VolumeX, X } from 'lucide-react';
import {
  MARKETING_REELS,
  type MarketingReel,
} from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface MarketingReelsSectionProps {
  reels?: MarketingReel[];
  onContactClick: () => void;
}

interface ReelCardProps {
  key?: string;
  reel: MarketingReel;
  reducedMotion: boolean;
  lightboxOpen: boolean;
  onOpen: (reel: MarketingReel) => void;
}

function ReelCard({
  reel,
  reducedMotion,
  lightboxOpen,
  onOpen,
}: ReelCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [canHoverPreview, setCanHoverPreview] = useState(false);
  const videoSrc = resolveAssetUrl(reel.videoUrl);
  const posterSrc = resolveAssetUrl(reel.posterUrl);
  const isVertical = reel.aspect === '9:16';

  // Only mount hover-preview <video> elements on pointer-fine hover devices (desktop).
  // On iOS Safari / mobile touch, render the crisp JPG poster in the card to avoid allocating 4 AVFoundation decoders mid-scroll.
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverPreview(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Defer video network preload until this card approaches the viewport (avoids loading all 4 MP4s on initial page load)
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !videoSrc || !canHoverPreview) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [videoSrc, canHoverPreview]);

  // Autoplay muted preview when hovering (desktop) and pause cleanly when leaving or opening lightbox
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc || !nearViewport) return;
    if (reducedMotion || lightboxOpen) {
      vid.pause();
      return;
    }
    if (hovered) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [hovered, videoSrc, nearViewport, reducedMotion, lightboxOpen]);

  const hasVideo = Boolean(videoSrc);

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => {
        setNearViewport(true);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col"
    >
      {/* Video / Screening Frame — Preserves Native 16:9 or 9:16 Aspect Ratio Without Cropping */}
      <button
        type="button"
        onClick={() => hasVideo && onOpen(reel)}
        disabled={!hasVideo}
        aria-label={
          hasVideo
            ? `Play ${reel.title} (${reel.format})`
            : `${reel.title} — video reel slot ready`
        }
        className={`relative w-full overflow-hidden rounded-[16px] border border-white/[0.10] bg-[#111113] text-left transition-colors duration-300 ${
          isVertical ? 'mx-auto max-w-[300px] sm:max-w-[340px] lg:mx-0 lg:max-w-none' : ''
        } ${
          hasVideo
            ? 'cursor-pointer hover:border-[#F5D76E]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5D76E]'
            : 'cursor-default'
        }`}
        style={{
          aspectRatio: isVertical ? '9 / 16' : '16 / 9',
        }}
      >
        {hasVideo && videoSrc ? (
          <>
            {canHoverPreview ? (
              <video
                ref={videoRef}
                poster={posterSrc}
                muted
                loop
                playsInline
                disableRemotePlayback
                preload={nearViewport ? 'metadata' : 'none'}
                className="h-full w-full object-contain bg-black transition-transform duration-500 group-hover:scale-[1.02]"
              >
                {nearViewport && <source src={videoSrc} type="video/mp4" />}
              </video>
            ) : (
              <img
                src={posterSrc}
                alt={`${reel.title} — ${reel.format}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain bg-black"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
            <div className="pointer-events-none absolute right-4 bottom-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F5D76E] text-[#0A0A0A] transition-transform duration-300 group-hover:scale-105">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </div>
          </>
        ) : (
          /* Clean, honest screening-room frame until real MP4 reels are uploaded */
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#0f0f11] px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.03] text-[#a1a1a6]">
              <Film className="h-5 w-5" />
            </div>
            <p className="mt-4 font-sans text-[13px] font-semibold tracking-[-0.01em] text-white/85">
              {reel.format} Reel Slot
            </p>
            <p className="mt-1 max-w-[230px] font-sans text-[12px] leading-relaxed text-[#737373]">
              Ready for your exported MP4 / MOV ad creative
            </p>
          </div>
        )}

        {/* Top Format & Duration Metadata Bar */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-black/75 md:bg-black/65 px-3 py-1 font-sans text-[11.5px] font-medium tracking-[-0.01em] text-white/90 md:backdrop-blur-md">
            {reel.format}
          </span>
          {reel.duration && (
            <span className="rounded-full bg-black/75 md:bg-black/65 px-2.5 py-1 font-sans text-[11.5px] font-medium tabular-nums text-white/80 md:backdrop-blur-md">
              {reel.duration}
            </span>
          )}
        </div>
      </button>

      {/* Clean Minimal Caption Below Frame */}
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-[#a1a1a6]">
            <span className="text-[#F5D76E]">{reel.number}</span>
            <span>·</span>
            <span>{reel.category}</span>
          </div>
          <h3 className="mt-1 font-hero text-[22px] sm:text-[24px] font-semibold tracking-[-0.03em] text-white">
            {reel.title}
          </h3>
          <p className="mt-1.5 max-w-md font-sans text-[14px] leading-[1.55] tracking-[-0.01em] text-[#8e8e93]">
            {reel.summary}
          </p>
        </div>
      </div>
    </article>
  );
}

export function MarketingReelsSection({
  reels = MARKETING_REELS,
  onContactClick,
}: MarketingReelsSectionProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeReel, setActiveReel] = useState<MarketingReel | null>(null);
  const [muted, setMuted] = useState(false);

  // Close lightbox on Escape & lock background scroll while open
  useEffect(() => {
    if (!activeReel) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeReel]);

  return (
    <section
      id="reels"
      data-chapter="dark"
      aria-label="AI Generated Marketing Videos"
      className="relative w-full bg-[#080808] px-5 sm:px-8 md:px-12 pt-24 pb-28 sm:pt-24 sm:pb-36 text-[#f4f4f2]"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Section Header — Follows directly from "LESS ORDINARY ADS. MORE ATTENTION." */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.10] pb-10">
          <div className="max-w-2xl">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.04em] text-[#F5D76E]">
              AI Video &amp; Marketing Creative
            </p>
            <h2
              className="mt-3 font-editorial uppercase tracking-[-0.045em] leading-[0.94] text-white"
              style={{ fontSize: 'clamp(34px, 4.8vw, 64px)' }}
            >
              AI-GENERATED AD REELS.
            </h2>
            <p className="mt-4 max-w-xl font-sans text-[15px] sm:text-[16px] leading-[1.6] tracking-[-0.01em] text-[#a1a1a6]">
              Short-form marketing videos and product commercials generated and
              directed with AI workflows — built to stop thumbs on Reels,
              Shorts, and landing pages without traditional production overhead.
            </p>
          </div>

          <button
            type="button"
            onClick={onContactClick}
            className="inline-flex shrink-0 self-start md:self-end items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-white hover:border-[#F5D76E] hover:bg-[#F5D76E] hover:text-[#080808] transition-colors cursor-pointer"
          >
            <span>Need an ad reel? Let&apos;s talk</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Balanced Equal-Height Paired Rows: 16:9 (256fr) + 9:16 (81fr) = exact height match & uniform gaps */}
        <div className="mt-12 flex flex-col gap-14 sm:gap-16">
          {Array.from({ length: Math.ceil(reels.length / 2) }, (_, rowIdx) => {
            const pair = reels.slice(rowIdx * 2, rowIdx * 2 + 2);
            const firstIsWide = pair[0]?.aspect === '16:9';
            const secondIsWide = pair[1]?.aspect === '16:9';
            const rowCols =
              pair.length === 2 && firstIsWide !== secondIsWide
                ? firstIsWide
                  ? 'lg:grid-cols-[256fr_81fr]'
                  : 'lg:grid-cols-[81fr_256fr]'
                : 'lg:grid-cols-2';

            return (
              <div
                key={`reel-row-${rowIdx}`}
                className={`grid grid-cols-1 ${rowCols} gap-10 lg:gap-9 items-start`}
              >
                {pair.map((reel) => (
                  <ReelCard
                    key={reel.id}
                    reel={reel}
                    reducedMotion={reducedMotion}
                    lightboxOpen={Boolean(activeReel)}
                    onOpen={(r) => {
                      setMuted(false);
                      setActiveReel(r);
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Cinema Video Lightbox (opens when clicking any reel with an active videoUrl) */}
      <AnimatePresence>
        {activeReel && activeReel.videoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveReel(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeReel.title}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-md"
          >
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-[18px] border border-white/15 bg-[#0d0d0f] p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-[#F5D76E]">
                    {activeReel.format} · {activeReel.category}
                  </p>
                  <h3 className="font-hero text-xl font-semibold tracking-[-0.02em] text-white">
                    {activeReel.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                    className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveReel(null)}
                    aria-label="Close video player"
                    className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-[12px] bg-black">
                <video
                  key={activeReel.id}
                  poster={resolveAssetUrl(activeReel.posterUrl)}
                  controls
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  preload="auto"
                  className="max-h-[74svh] w-auto max-w-full object-contain"
                >
                  <source
                    src={resolveAssetUrl(activeReel.videoUrl)}
                    type="video/mp4"
                  />
                </video>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
