import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  IDENTITY,
  VERIFIED_STACK,
} from '../data/portfolioData';
import { Magnet } from './reactbits/Magnet';
import { DecryptedText } from './reactbits/DecryptedText';

export interface AboutAndContactSectionProps {
  onOpenExperiments: () => void;
}

export function AboutAndContactSection({
  onOpenExperiments,
}: AboutAndContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div data-chapter="paper" className="w-full bg-[#F4F2ED] text-[#111111]">
      {/* About & Honest Stack */}
      <section
        id="stack"
        className="border-t border-black/[0.14] px-5 sm:px-8 md:px-10 py-20 sm:py-28"
      >
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
              About · {IDENTITY.role}
            </p>
            <h2 className="chapter3-headline mt-4 text-[#111111]">
              {IDENTITY.aboutHeading}
            </h2>
            <p className="mt-6 max-w-xl font-sans text-[15.5px] sm:text-[16.5px] leading-[1.65] tracking-[-0.01em] text-[#3a3a3c]">
              {IDENTITY.aboutBody}
            </p>
          </div>

          <div className="lg:col-span-6">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
              What I actually work with
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 border-t border-black/[0.14] pt-6">
              {VERIFIED_STACK.map((item) => (
                <span
                  key={item}
                  className="font-sans text-[15px] font-medium tracking-[-0.01em] text-[#111111] py-1.5 border-b border-black/[0.08]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Experiments Invitation Band */}
      <section className="px-5 sm:px-8 md:px-10 pb-20">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col md:flex-row md:items-center justify-between gap-6 rounded-[20px] bg-[#111111] px-7 sm:px-10 py-10 sm:py-12 text-[#F4F2ED]">
          <div>
            <p className="font-sans text-[13px] font-semibold tracking-[0.02em] text-[#F32316]">
              /experiments
            </p>
            <h3
              className="mt-2 font-editorial uppercase tracking-[-0.045em] leading-[0.95] text-white"
              style={{ fontSize: 'clamp(26px, 3.6vw, 44px)' }}
            >
              WANT TO SEE SOME COOL STUFF?
            </h3>
            <p className="mt-3 max-w-lg font-sans text-[14.5px] leading-[1.6] tracking-[-0.01em] text-[#a1a1a6]">
              Ray-cylinder anamorphic CAD, offline deterministic state machines,
              encrypted RAG prototypes, and PostGIS disaster routing specs.
            </p>
          </div>

          <Magnet padding={36} strength={5}>
            <button
              type="button"
              onClick={onOpenExperiments}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-[#F4F2ED] px-6 py-3 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-[#111111] hover:bg-white transition-colors cursor-pointer border-0"
            >
              <DecryptedText text="Open Experiments" />
              <ArrowRight className="h-4 w-4" />
            </button>
          </Magnet>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="connect"
        className="border-t border-black/[0.14] px-5 sm:px-8 md:px-10 py-20 sm:py-28"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.04em] text-[#515154]">
            Contact · {IDENTITY.location}
          </p>

          <h2
            className="chapter3-headline mt-4 max-w-4xl text-[#111111]"
            style={{ fontSize: 'clamp(36px, 5.2vw, 72px)' }}
          >
            IF YOU&apos;RE BUILDING SOMETHING, I&apos;D LIKE TO HEAR ABOUT IT.
          </h2>

          <p className="mt-5 font-sans text-[16px] tracking-[-0.01em] text-[#3a3a3c]">
            Have something interesting in mind? Let&apos;s talk.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5 sm:gap-5">
            <Magnet padding={36} strength={5}>
              <a
                href={IDENTITY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#111111] px-6 py-3 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#F4F2ED] hover:bg-black/80 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnet>

            <a
              href={IDENTITY.phoneHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-black/20 px-4 py-2.5 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-[#111111] hover:border-black transition-colors"
            >
              <Phone className="h-4 w-4 opacity-75" />
              <span>Call {IDENTITY.phone}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-black/20 px-4 py-2.5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-[#111111] hover:border-black transition-colors cursor-pointer bg-transparent"
            >
              <span>{IDENTITY.email}</span>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-700" />
              ) : (
                <Copy className="h-4 w-4 opacity-60" />
              )}
            </button>

            <div className="flex basis-full sm:basis-auto items-center gap-6 pt-1 sm:pt-0">
              <a
                href={`mailto:${IDENTITY.email}`}
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#111111] hover:opacity-65 transition-opacity"
              >
                <span>Email</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={IDENTITY.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#111111] hover:opacity-65 transition-opacity"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={IDENTITY.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#111111] hover:opacity-65 transition-opacity"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/[0.14] bg-[#ECE9E1] px-5 sm:px-8 md:px-10 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#48484a]">
          <p>{IDENTITY.footerNote}</p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={IDENTITY.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] transition-colors"
            >
              WhatsApp
            </a>
            <a
              href={IDENTITY.phoneHref}
              className="hover:text-[#111111] transition-colors"
            >
              Call
            </a>
            <a
              href={IDENTITY.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] transition-colors"
            >
              GitHub
            </a>
            <a
              href={IDENTITY.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#111111] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${IDENTITY.email}`}
              className="hover:text-[#111111] transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
