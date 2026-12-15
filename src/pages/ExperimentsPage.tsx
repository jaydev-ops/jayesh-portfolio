import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { EXPERIMENTS, IDENTITY } from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface ExperimentsPageProps {
  onBack: () => void;
}

export function ExperimentsPage({ onBack }: ExperimentsPageProps) {
  const reduced = Boolean(useReducedMotion());
  const [secondaryMap, setSecondaryMap] = useState<Record<string, boolean>>({});

  return (
    <main className="min-h-screen w-full bg-[#0b0b0c] text-[#f4f4f2] pt-24 sm:pt-28 pb-24 px-5 sm:px-8 md:px-10">
      <div className="mx-auto w-full max-w-[1360px]">
        {/* Header */}
        <div className="border-b border-white/12 pb-12">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8a8a88] hover:text-white transition-colors cursor-pointer bg-transparent border-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to main portfolio</span>
          </button>

          <h1
            className="mt-6 font-editorial uppercase tracking-[-0.05em] leading-[0.9] text-white"
            style={{ fontSize: 'clamp(40px, 6.5vw, 84px)' }}
          >
            EXPERIMENTS &amp;
            <br />
            PROTOTYPES.
          </h1>

          <p className="mt-5 max-w-xl text-[13.5px] leading-[1.7] text-[#9a9a98]">
            Unconventional builds, computational geometry scripts, offline
            deterministic engines, and architecture specs. Kept separate from
            commercial work so everything stays honest about what it is.
          </p>
        </div>

        {/* Experiments Grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {EXPERIMENTS.map((exp, idx) => {
            const showAlt = Boolean(secondaryMap[exp.id] && exp.secondaryImage);
            const activeImg = showAlt ? exp.secondaryImage! : exp.image;

            return (
              <motion.article
                key={exp.id}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduced ? 0.01 : 0.5,
                  delay: reduced ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col overflow-hidden rounded-[16px] border border-white/10 bg-[#121214]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0a0a0b] p-3 flex items-center justify-center">
                  <img
                    src={resolveAssetUrl(activeImg)}
                    alt={`${exp.title} — ${exp.kind}`}
                    loading="lazy"
                    className={`h-full ${
                      exp.portrait && !showAlt
                        ? 'w-auto rounded-[10px] object-contain'
                        : activeImg.endsWith('.svg')
                        ? 'w-full object-contain bg-[#f8fafc] rounded-[8px] p-3'
                        : 'w-full object-cover object-top rounded-[8px]'
                    }`}
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-[#a1a1a6]">
                      <span>
                        {exp.number} · {exp.kind}
                      </span>
                      <span className="text-[#F32316]">{exp.status}</span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-3">
                      <h2 className="font-hero text-2xl font-bold tracking-[-0.03em] text-white">
                        {exp.title}
                      </h2>
                      {exp.secondaryImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setSecondaryMap((m) => ({
                              ...m,
                              [exp.id]: !m[exp.id],
                            }))
                          }
                          className="font-sans text-[12.5px] font-medium text-white/80 underline underline-offset-4 hover:text-white cursor-pointer bg-transparent border-0"
                        >
                          {showAlt ? 'Show primary' : 'Show output'}
                        </button>
                      )}
                    </div>

                    <p className="mt-3 font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-white/90">
                      {exp.pitch}
                    </p>
                    <p className="mt-3 font-sans text-[13.5px] leading-[1.6] tracking-[-0.01em] text-[#a1a1a6]">
                      {exp.howItWorks}
                    </p>
                    <p className="mt-3 border-l-2 border-[#F32316]/60 pl-3 font-sans text-[13px] leading-[1.55] text-[#c7c7cc]">
                      {exp.learned}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-sans text-[12px] font-medium text-white/80"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {exp.githubUrl && (
                      <a
                        href={exp.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-white hover:opacity-75"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Bottom Return Strip */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-8 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#a1a1a6]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-white hover:opacity-75 cursor-pointer bg-transparent border-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Portfolio</span>
          </button>
          <span>{IDENTITY.footerNote}</span>
        </div>
      </div>
    </main>
  );
}
