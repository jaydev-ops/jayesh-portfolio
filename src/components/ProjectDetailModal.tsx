import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
}: ProjectDetailModalProps) {
  const reduced = Boolean(useReducedMotion());
  const [showSecondary, setShowSecondary] = useState(false);

  useEffect(() => {
    setShowSecondary(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    document.body.dataset.modalOpen = 'true';
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete document.body.dataset.modalOpen;
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const activeImage =
    showSecondary && project?.secondaryImage
      ? project.secondaryImage
      : project?.image;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90svh] overflow-y-auto overscroll-contain rounded-[18px] border border-black/15 bg-[#F4F2ED] p-5 sm:p-8 text-[#111111] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/15 pb-5">
              <div>
                <p className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
                  {project.number} · {project.category} · {project.year}
                </p>
                <h2
                  id="detail-modal-title"
                  className="chapter3-headline mt-2 text-3xl sm:text-5xl text-[#111111]"
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project notes"
                className="flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-black/20 text-[#111111] hover:bg-[#111111] hover:text-[#F4F2ED] transition-colors cursor-pointer bg-transparent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Screenshot Plate */}
            {activeImage && (
              <div className="mt-6 overflow-hidden rounded-[12px] border border-black/12 bg-[#121212]">
                <img
                  src={resolveAssetUrl(activeImage)}
                  alt={`${project.title} — ${project.category}`}
                  className="max-h-[420px] w-full object-contain mx-auto"
                />
              </div>
            )}

            {project.secondaryImage && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSecondary(false)}
                  className={`rounded-full px-3.5 py-1.5 font-sans text-[12px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer border ${
                    !showSecondary
                      ? 'border-[#111111] bg-[#111111] text-[#F4F2ED]'
                      : 'border-black/20 bg-transparent text-[#45433E] hover:border-black'
                  }`}
                >
                  Primary View
                </button>
                <button
                  type="button"
                  onClick={() => setShowSecondary(true)}
                  className={`rounded-full px-3.5 py-1.5 font-sans text-[12px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer border ${
                    showSecondary
                      ? 'border-[#111111] bg-[#111111] text-[#F4F2ED]'
                      : 'border-black/20 bg-transparent text-[#45433E] hover:border-black'
                  }`}
                >
                  Secondary / Spec
                </button>
              </div>
            )}

            {/* Authentic 4-Part Engineering Notes (Why / What Went In / What Broke / Differently) */}
            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-black/15 pt-6">
              <div>
                <h3 className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
                  Why I built it
                </h3>
                <p className="mt-2 font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-[#1d1d1f]">
                  {project.whyIBuiltIt}
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
                  What went into it
                </h3>
                <p className="mt-2 font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-[#1d1d1f]">
                  {project.whatWentIntoIt}
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#E5533C]">
                  What broke along the way
                </h3>
                <p className="mt-2 font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-[#1d1d1f]">
                  {project.whatBroke}
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
                  What I would do differently
                </h3>
                <p className="mt-2 font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-[#1d1d1f]">
                  {project.whatIdDoDifferently}
                </p>
              </div>
            </div>

            {/* Contribution, Stack & Links */}
            <div className="mt-7 flex flex-col md:flex-row md:items-end justify-between gap-5 border-t border-black/15 pt-5">
              <div className="space-y-2.5 max-w-xl">
                <p className="font-sans text-[13.5px] text-[#3a3a3c]">
                  <strong className="font-semibold text-[#111111]">
                    My contribution:{' '}
                  </strong>
                  {project.contribution}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-black/15 bg-black/[0.04] px-3 py-1 font-sans text-[12px] font-medium text-[#111111]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[11px] font-medium text-[#F4F2ED] hover:bg-black/80 transition-colors"
                  >
                    <span>Visit Live Site</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/25 px-4 py-2 text-[11px] font-medium text-[#111111] hover:border-black transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
