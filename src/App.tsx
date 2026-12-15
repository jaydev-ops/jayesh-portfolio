import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import {
  ARC_PROJECTS,
  FEATURED_PROJECTS,
  type ChapterTheme,
  type PortfolioProject,
} from "./data/portfolioData";
import { PortfolioNavigation } from "./components/PortfolioNavigation";
import { CinematicHero } from "./components/CinematicHero";
import { ArcProjectShowcase } from "./components/ArcProjectShowcase";
import { TextReveal3D } from "./components/reactbits/TextReveal3D";
import { MarketingReelsSection } from "./components/MarketingReelsSection";
import { EditorialShowcaseSection } from "./components/EditorialShowcaseSection";
import { AboutAndContactSection } from "./components/AboutAndContactSection";
import { applySeoMetadata } from './utils/seo';

const ProjectDetailModal = lazy(() =>
  import("./components/ProjectDetailModal").then((m) => ({
    default: m.ProjectDetailModal,
  })),
);
const ExperimentsPage = lazy(() =>
  import("./pages/ExperimentsPage").then((m) => ({
    default: m.ExperimentsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);

type AppRoute = 'main' | 'experiments' | 'not-found';

function getProjectFromPath(): PortfolioProject | null {
  const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  const slug = decodeURIComponent(match[1]);
  return FEATURED_PROJECTS.find((p) => p.id === slug) ?? null;
}

function getRouteFromPath(): AppRoute {
  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index.html') return 'main';
  if (clean === '/experiments') return 'experiments';
  if (clean.startsWith('/projects/') && getProjectFromPath()) return 'main';
  return 'not-found';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getRouteFromPath);
  const [chapterTheme, setChapterTheme] = useState<ChapterTheme>('red');
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(getProjectFromPath);
  const [activeArcProjectId, setActiveArcProjectId] = useState<string | null>(
    () => getProjectFromPath()?.id ?? null,
  );

  // Listen to browser back / forward navigation
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = getRouteFromPath();
      const nextProject = getProjectFromPath();
      setRoute(nextRoute);
      setSelectedProject(nextProject);
      if (nextProject) {
        setActiveArcProjectId(nextProject.id);
      } else if (nextRoute === "experiments") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const openProject = useCallback(
    (project: PortfolioProject, href?: string) => {
      setSelectedProject(project);
      setActiveArcProjectId(project.id);
      const targetPath = href ?? `/projects/${project.id}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, "", targetPath);
      }
    },
    [],
  );

  const closeProject = useCallback(() => {
    setSelectedProject(null);
    if (window.location.pathname.startsWith("/projects/")) {
      window.history.pushState(null, "", "/");
    }
  }, []);

  // Keep document title, meta description, canonical URL, Open Graph & JSON-LD synced to route/project
  useEffect(() => {
    applySeoMetadata({ route, project: selectedProject });
  }, [route, selectedProject]);

  // Keep browser chrome (iOS Safari status/URL bar & Android theme color) synced with active chapter
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    meta.content =
      chapterTheme === 'red'
        ? '#F32316'
        : chapterTheme === 'paper'
        ? '#F4F2ED'
        : '#080808';
  }, [chapterTheme]);

  // Adaptive navigation theme tracking across the 3 visual chapters (Red -> Dark -> Paper)
  // rAF-throttled to avoid synchronous layout reads on every raw scroll event in WebKit & Chromium.
  useEffect(() => {
    if (route !== "main") {
      setChapterTheme("dark");
      return;
    }

    let rafId = 0;
    let lastWidth = window.innerWidth;

    const updateTheme = () => {
      rafId = 0;
      const workEl = document.getElementById("work");
      const paperEl = document.getElementById("thinking-model");
      const y = window.scrollY;
      const vh = window.innerHeight;

      const next: ChapterTheme =
        paperEl && paperEl.getBoundingClientRect().top <= 110
          ? "paper"
          : (workEl && workEl.getBoundingClientRect().top <= 84) || y > vh * 0.72
          ? "dark"
          : "red";

      setChapterTheme((prev) => (prev === next ? prev : next));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateTheme);
      }
    };

    const onResize = () => {
      if (window.innerWidth < 768 && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      scheduleUpdate();
    };

    updateTheme();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", onResize);
    };
  }, [route]);

  const navigateTo = useCallback(
    (path: "/" | "/experiments", hash?: string) => {
      const targetRoute = path === "/experiments" ? "experiments" : "main";
      const nextUrl = hash ? `${path}${hash}` : path;
      if (window.location.pathname + window.location.hash !== nextUrl) {
        window.history.pushState(null, "", nextUrl);
      }
      setRoute(targetRoute);

      if (targetRoute === "experiments") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        return;
      }

      requestAnimationFrame(() => {
        if (!hash || hash === "#home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const target = document.querySelector(hash);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    },
    [],
  );

  return (
    <div className="min-h-screen w-full bg-[#080808]">
      <PortfolioNavigation
        theme={chapterTheme}
        route={route}
        onNavigateRoute={navigateTo}
      />

      {route === "experiments" ? (
        <Suspense
          fallback={
            <div
              className="min-h-screen w-full bg-[#080808]"
              aria-busy="true"
            />
          }
        >
          <ExperimentsPage onBack={() => navigateTo("/", "#home")} />
        </Suspense>
      ) : route === 'not-found' ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-full bg-[#080808]" aria-busy="true" />
          }
        >
          <NotFoundPage
            onGoHome={() => navigateTo('/', '#home')}
            onOpenExperiments={() => navigateTo('/experiments')}
          />
        </Suspense>
      ) : (
        <main>
          {/* Chapter 01 — Cinematic Red Hero (#F32316 -> #080808 Scrubbed Transition) */}
          <CinematicHero onJumpToWork={() => navigateTo("/", "#work")} />

          {/* Chapter 02 — Interactive Arc Project Showcase (#0A0A0A) */}
          <ArcProjectShowcase
            items={ARC_PROJECTS}
            preset="arc"
            orientation="auto"
            imageSide="left"
            transition="blur"
            textColor="#737373"
            activeColor="#F5D76E"
            background="#0A0A0A"
            curve={0.5}
            spacing={76}
            visible={3}
            fade={0.35}
            shrink={0.1}
            blur={0}
            fontSize={30}
            fontWeight={600}
            interval={3.5}
            smoothing={0.45}
            inertia={0.6}
            imageWidth={340}
            imageAspect={0.78}
            imageRadius={14}
            gap={64}
            imageBlur={18}
            indicator
            subtitles
            autoplay
            pauseOnHover
            loop
            wheel
            draggable
            initialProjectId={activeArcProjectId}
            onSelectProject={openProject}
          />

          {/* Signature 3D Cylindrical Typography Transition (#080808) */}
          <TextReveal3D
            preset="drum"
            items={["Less", "Ordinary", "Ads.", "More", "Attention."]}
            fontSize="6.50rem"
            fontWeight={900}
            letterSpacing="-0.010em"
            lineHeight={0.95}
            uppercase
            textColor="#FFFFFF"
            activeColor="#FFFFFF"
            outline={false}
            depth={0.55}
            perspective={1000}
            radiusOffset={0.4}
            autoGap
            startRotation={-60}
            autoEndRotation
            scrollDistance={4.0}
            scrubSmoothing={1.0}
            snap={0.35}
            fade={0.2}
            interactive
            lift={0.2}
            manualProgress={false}
          />

          {/* AI-Generated Marketing Videos & Ad Reels (#080808) */}
          <MarketingReelsSection
            onContactClick={() => navigateTo("/", "#connect")}
          />

          {/* Chapter 03 — Editorial Asymmetric Showcase (#F4F2ED) */}
          <EditorialShowcaseSection
            onSelectProject={(project) => openProject(project)}
          />

          {/* Personal About, Honest Stack, Experiments Invitation & Contact */}
          <AboutAndContactSection
            onOpenExperiments={() => navigateTo("/experiments")}
          />
        </main>
      )}

      <Suspense fallback={null}>
        <ProjectDetailModal project={selectedProject} onClose={closeProject} />
      </Suspense>
    </div>
  );
}
