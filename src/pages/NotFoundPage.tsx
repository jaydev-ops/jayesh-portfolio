import { ArrowLeft, Compass } from 'lucide-react';

export interface NotFoundPageProps {
  onGoHome: () => void;
  onOpenExperiments: () => void;
}

export function NotFoundPage({
  onGoHome,
  onOpenExperiments,
}: NotFoundPageProps) {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#080808] px-6 py-28 text-center text-[#f4f4f2]">
      <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-[#F5D76E]">
        404 · Route Not Found
      </p>

      <h1
        className="mt-4 font-editorial uppercase tracking-[-0.05em] leading-[0.92] text-white"
        style={{ fontSize: 'clamp(44px, 7vw, 96px)' }}
      >
        NOTHING HERE.
      </h1>

      <p className="mt-5 max-w-md font-sans text-[15px] leading-[1.6] tracking-[-0.01em] text-[#a1a1a6]">
        This URL doesn&apos;t match a project or page on Jayesh Yadav&apos;s
        portfolio. Head back to the main showcase or explore the experiments
        archive.
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-[#080808] hover:bg-[#F4F2ED] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </a>

        <a
          href="/experiments"
          onClick={(e) => {
            e.preventDefault();
            onOpenExperiments();
          }}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-sans text-[13.5px] font-semibold tracking-[-0.01em] text-white hover:border-[#F5D76E] hover:text-[#F5D76E] transition-colors"
        >
          <Compass className="h-4 w-4" />
          <span>View Experiments</span>
        </a>
      </div>
    </main>
  );
}
