export type ChapterTheme = 'red' | 'dark' | 'paper';
export type AspectKey = '1:1' | '4:3' | '3:2';

export interface PortfolioProject {
  id: string;
  number: string;
  title: string;
  shortSubtitle: string;
  category: string;
  year: string;
  aspect: AspectKey;
  image: string;
  secondaryImage?: string;
  portrait?: boolean;
  summary: string;
  whyIBuiltIt: string;
  whatWentIntoIt: string;
  whatBroke: string;
  whatIdDoDifferently: string;
  contribution: string;
  stack: string[];
  liveUrl?: string;
  githubUrl?: string;
  verifiedFact: string;
}

export interface MarketingReel {
  id: string;
  number: string;
  title: string;
  format: '9:16 Vertical' | '16:9 Widescreen';
  aspect: '9:16' | '16:9';
  category: string;
  summary: string;
  videoUrl?: string;
  posterUrl?: string;
  duration?: string;
}

// AI-generated marketing video reels served from public/assets/reels/
export const MARKETING_REELS: MarketingReel[] = [
  {
    id: 'reel-01',
    number: '01',
    title: 'Product Launch Spot',
    format: '16:9 Widescreen',
    aspect: '16:9',
    category: 'Brand Commercial · SIWI',
    summary:
      'High-contrast product storytelling cut for hero banners, landing pages, and launch announcements.',
    videoUrl: '/assets/reels/product-launch-spot.mp4',
    posterUrl: '/assets/reels/product-launch-spot-poster.jpg',
    duration: '0:20',
  },
  {
    id: 'reel-02',
    number: '02',
    title: 'Scroll-Stopper Reel',
    format: '9:16 Vertical',
    aspect: '9:16',
    category: 'Social Ad · Reels / Shorts',
    summary:
      'Fast-paced visual hook built for vertical feeds where the first two seconds decide retention.',
    videoUrl: '/assets/reels/scroll-stopper-reel.mp4',
    posterUrl: '/assets/reels/scroll-stopper-reel-poster.jpg',
    duration: '0:34',
  },
  {
    id: 'reel-03',
    number: '03',
    title: 'Visual Concept Ad',
    format: '9:16 Vertical',
    aspect: '9:16',
    category: 'Performance Creative',
    summary:
      'Studio-lit AI cinematography with macro food motion designed to stand out against templated ad creatives.',
    videoUrl: '/assets/reels/visual-concept-ad.mp4',
    posterUrl: '/assets/reels/visual-concept-ad-poster.jpg',
    duration: '0:10',
  },
  {
    id: 'reel-04',
    number: '04',
    title: 'Campaign Teaser',
    format: '16:9 Widescreen',
    aspect: '16:9',
    category: 'Digital Campaign',
    summary:
      'Short-form brand film combining high-speed generative product splashes, pacing, and sound-ready edits.',
    videoUrl: '/assets/reels/campaign-teaser.mp4',
    posterUrl: '/assets/reels/campaign-teaser-poster.jpg',
    duration: '0:10',
  },
];

export interface ExperimentItem {
  id: string;
  number: string;
  title: string;
  kind: string;
  year: string;
  status: string;
  image: string;
  secondaryImage?: string;
  portrait?: boolean;
  pitch: string;
  howItWorks: string;
  learned: string;
  stack: string[];
  githubUrl?: string;
}

export const IDENTITY = {
  name: 'Jayesh Yadav',
  wordmark: 'JAYESH',
  role: 'Computer Engineering Student · Independent Developer',
  location: 'Mumbai, India',
  email: 'yadavjayesh029@gmail.com',
  phone: '+91 9151686101',
  phoneHref: 'tel:+919151686101',
  whatsappHref:
    "https://wa.me/919151686101?text=Hi%20Jayesh%2C%20I'm%20reaching%20out%20to%20discuss%20my%20requirements.",
  github: 'https://github.com/jaydev-ops',
  linkedin: 'https://www.linkedin.com/in/jayeshewww/',
  heroLine1: 'BUILDING',
  heroLine2: 'DIGITAL THINGS.',
  heroSub:
    'Websites, software and experiments. Some practical, some slightly unnecessary. All built to work.',
  manifestoLead: "I build things that don't always work.",
  manifestoSub: 'But they always teach me something.',
  aboutHeading: 'I build because I enjoy it.',
  aboutBody:
    'I build systems to see how things actually work. Clean APIs, solid logic, and real constraints are more fun to me than surface polish. Most of what I build starts with friction — fixing problems standard tools ignore.',
  footerNote: '© 2026 Jayesh. Built to break, then fix.',
};

export const HERO_PANELS = [
  {
    value: 'Btech.',
    label: 'Computer Engineering',
    note: 'Mumbai · Independent Developer',
  },
  {
    value: '06',
    label: 'Primary Builds',
    note: 'Web · Android · Rust · Systems',
  },
];

// Six prioritized core projects (SIWI, Pitch Proxy, AppleNotes Rust, TabDisplay, CloudStream, CLI Translator)
export const FEATURED_PROJECTS: PortfolioProject[] = [
  {
    id: 'siwi',
    number: '01',
    title: 'SIWI Global Ventures',
    shortSubtitle: 'B2B export platform & $0/month Cloudflare Edge migration.',
    category: 'Commercial Web',
    year: '2026',
    aspect: '3:2',
    image: '/assets/siwi-home-desktop.png',
    secondaryImage: '/assets/siwi-products-desktop.png',
    summary:
      'Live B2B agricultural export website and 13-page Admin CMS migrated from a paid VPS to Cloudflare Workers, Hono, and D1.',
    whyIBuiltIt:
      'An Indian export business needed a reliable product catalogue, trade enquiry flow, and non-technical CMS editing without paying monthly VPS bills.',
    whatWentIntoIt:
      'React 19 storefront, 13-page role-based Admin CMS, Hono API over a 12-table Cloudflare D1 schema (20 products, 95 specifications), PBKDF2-SHA256 Web Crypto auth, and edge HTMLRewriter SSR injecting JSON-LD and real HTTP 404s.',
    whatBroke:
      'Moving off Express + SQLite meant rewriting file uploads, auth hashing, and SEO crawler injection to run inside V8 Worker isolates without Node fs or native bcrypt.',
    whatIdDoDifferently:
      'Start with an edge-compatible schema and migration runner from day one instead of porting after the initial Express build.',
    contribution:
      'Sole developer — frontend, 13-page Admin CMS, Worker API, D1 migration, and production deployment.',
    stack: ['React 19', 'TypeScript', 'Cloudflare Workers', 'Hono', 'Cloudflare D1', 'HTMLRewriter'],
    liveUrl: 'https://siwiglobalventures.com',
    githubUrl: 'https://github.com/jaydev-ops/SIWI',
    verifiedFact: 'Live at siwiglobalventures.com · $0/month hosting',
  },
  {
    id: 'pitch-proxy',
    number: '02',
    title: 'Pitch Proxy',
    shortSubtitle: 'Founder narrative site with serverless 2-step email OTP.',
    category: 'Web Platform',
    year: '2026',
    aspect: '4:3',
    image: '/assets/pitchproxy-portal-desktop.png',
    secondaryImage: '/pitchproxy.png',
    summary:
      'Bridging builders and investors. Turns raw ideas into structured founder submissions backed by a zero-build 2-step email OTP intake portal.',
    whyIBuiltIt:
      'Technical founders often struggle to translate engineering work into clear investor narratives, and simple intake forms quickly fill up with disposable-email spam.',
    whatWentIntoIt:
      '924 lines of clean HTML, CSS Grid, and modular ES6+ JavaScript with zero bundler, talking to a Google Apps Script backend for OTP issuance, a 26-domain disposable email filter, a 60-second resend timer, and a silent honeypot.',
    whatBroke:
      'Google Apps Script rejects standard JSON CORS preflight requests, which broke early browser submissions until requests were encoded as application/x-www-form-urlencoded.',
    whatIdDoDifferently:
      'Add a lightweight Cloudflare Worker proxy if submission volume ever outgrows Apps Script quota limits.',
    contribution:
      'Solo designer and developer — interface, copy structure, OTP flow, and Netlify deployment.',
    stack: ['HTML5', 'Vanilla ES6+', 'CSS Grid', 'Google Apps Script', 'Netlify'],
    liveUrl: 'https://pitchproxy.netlify.app/',
    githubUrl: 'https://github.com/jaydev-ops/pitchproxy',
    verifiedFact: '924 LOC · zero bundler · 2-step OTP intake',
  },
  {
    id: 'applenotes-rust',
    number: '03',
    title: 'AppleNotes Rust',
    shortSubtitle: '5-crate Rust note core with 300× faster tablet ink commits.',
    category: 'Rust · Android',
    year: '2026',
    aspect: '1:1',
    image: '/assets/applenotes-rust-android.png',
    secondaryImage: '/assets/applenotes-ink-benchmark.svg',
    portrait: true,
    summary:
      'Offline-first Android tablet note engine combining a 5-crate Rust SQLite/FTS5 core, 28 JNI entrypoints, Jetpack Compose UI, and OpenGL/PDFium handwriting.',
    whyIBuiltIt:
      'Android tablets rarely combine fast tokenized full-text search with smooth stylus handwriting. I wanted to see how clean a Rust core + Compose shell could feel on real hardware.',
    whatWentIntoIt:
      '4,198 LOC across 5 Cargo crates (SQLite WAL + FTS5 + weighted BM25 + UTF-16 highlight spans), 28 JNI functions with Android 16 16 KB ELF alignment, Jetpack Compose UI, and a UUID bridge to the attributed MIT XNotes OpenGL/PDFium ink engine.',
    whatBroke:
      'Synchronous JNI writes and full FTS rebuilds on every stylus stroke stalled the UI thread at 295.19 ms (p50) and dropped 19 of 30 frames on a Galaxy Tab S6 Lite (SM-P613). Incremental bitmap baking, async EditAck, and document-only writes brought p50 down to 0.95 ms with 0 / 245 dropped frames.',
    whatIdDoDifferently:
      'Build the hardware FrameMetrics benchmark script before writing the editor UI so regressions are impossible to miss.',
    contribution:
      'Architect and primary developer — Rust workspace, JNI boundary, Compose UI, and InkPerf hardware benchmark.',
    stack: ['Rust', 'SQLite WAL / FTS5', 'JNI', 'Kotlin', 'Jetpack Compose', 'OpenGL / PDFium'],
    githubUrl: 'https://github.com/jaydev-ops/apple-notes-rust',
    verifiedFact: '295.19 ms → 0.95 ms p50 · 0 / 245 dropped frames (SM-P613)',
  },
  {
    id: 'tabdisplay',
    number: '04',
    title: 'TabDisplay',
    shortSubtitle: 'macOS-to-Android extended monitor over UDP+ARQ & USB.',
    category: 'Systems',
    year: '2026',
    aspect: '4:3',
    image: '/assets/tabdisplay-android-client.png',
    secondaryImage: '/assets/tabdisplay-pipeline-arch.svg',
    summary:
      'Turns an Android tablet into a secondary macOS display using private CGVirtualDisplay APIs, ScreenCaptureKit, VideoToolbox H.264, and Android MediaCodec.',
    whyIBuiltIt:
      'I had a MacBook and a Samsung Galaxy Tab S6 Lite on my desk and wanted a low-latency wired/Wi-Fi extended monitor without paying for closed streaming apps.',
    whatWentIntoIt:
      'An Objective-C runtime bridge creating TabDisplay-Virtual displays, 60 FPS ScreenCaptureKit capture, zero-B-frame VideoToolbox H.264 Annex B streaming, a custom 1200B MTU UDP Selective Repeat ARQ layer plus auto-polled adb reverse TCP, Android MediaCodec + OpenGL ES 2.0 decoding, and CGEvent touch injection.',
    whatBroke:
      'ScreenCaptureKit goes idle when a virtual display has no composited damage events, and macOS TCC permissions silently failed across unsigned rebuilds until a probe window and explicit permission polling were added.',
    whatIdDoDifferently:
      'Automate local code signing and packet-loss simulation earlier to tighten adaptive bitrate tuning.',
    contribution:
      'Solo systems engineer — macOS Swift/Obj-C host, wire protocol, and Kotlin Android client.',
    stack: ['Swift', 'Objective-C', 'ScreenCaptureKit', 'VideoToolbox H.264', 'Kotlin', 'MediaCodec / OpenGL ES'],
    githubUrl: 'https://github.com/jaydev-ops/TabDisplay',
    verifiedFact: '60 FPS zero-B-frame H.264 · UDP+ARQ + ADB reverse',
  },
  {
    id: 'cloudstream',
    number: '05',
    title: 'CloudStream',
    shortSubtitle: 'Desktop streaming client — built cleanly, dropped honestly.',
    category: 'Streaming',
    year: '2026',
    aspect: '3:2',
    image: '/cloudstream.png',
    summary:
      "A streaming app that looked perfect… until it wasn't. Built a solid system, but dropped it because the core depended on scraped sources I couldn't control.",
    whyIBuiltIt:
      'I wanted a fast native desktop media interface on macOS with plugin-driven discovery, VLCJ playback, and built-in debug visibility.',
    whatWentIntoIt:
      'Kotlin desktop application with modular provider plugin lookup, media catalog browsing, VLCJ playback integration, and a live Debug Mode console tracing provider resolution step by step.',
    whatBroke:
      'Scraped third-party sources broke constantly under ISP blocks, changing HTML layouts, and legal pressure. No amount of clean client architecture fixes an unreliable upstream dependency.',
    whatIdDoDifferently:
      'Validate whether I actually control the critical data layer before investing weeks in polishing the client.',
    contribution:
      'Solo developer — Kotlin UI, plugin manager, debug pipeline, and playback integration.',
    stack: ['Kotlin', 'VLCJ', 'Plugin Architecture', 'Desktop UI'],
    githubUrl: 'https://github.com/jaydev-ops/cloudstream',
    verifiedFact: 'Completed macOS build · archived after upstream constraints',
  },
  {
    id: 'cli-translator',
    number: '06',
    title: 'CLI Translator',
    shortSubtitle: 'Plain English to bash commands without leaving the terminal.',
    category: 'Developer Tool',
    year: '2026',
    aspect: '4:3',
    image: '/cli-translator.png',
    summary:
      'Because searching commands breaks flow. A lightweight local AI CLI utility that translates plain English intent directly into bash commands.',
    whyIBuiltIt:
      'Switching to a browser to look up git, tar, or find flags breaks concentration. Typing `ask ...` right in zsh keeps me in the terminal.',
    whatWentIntoIt:
      'Python CLI wrapper interfacing with a local offline Llama model to parse natural-language prompts and emit concise, copy-ready shell commands.',
    whatBroke:
      'Local models occasionally wrapped commands in verbose markdown explanations instead of runnable output, requiring strict prompt framing and output cleaning.',
    whatIdDoDifferently:
      'Add an explicit dry-run / confirmation flag and shell-history context awareness.',
    contribution:
      'Solo developer — Python CLI interface, local LLM prompt pipeline, and zsh integration.',
    stack: ['Python', 'Local Llama', 'Offline LLM', 'Bash / Zsh'],
    githubUrl: 'https://github.com/jaydev-ops/cli-translator',
    verifiedFact: 'Offline local-LLM terminal utility',
  },
  {
    id: 'cyligraph',
    number: '07',
    title: 'CyliGraph',
    shortSubtitle: 'Ray-cylinder anamorphic shadow perforation CAD in Python.',
    category: 'Computational Geometry',
    year: '2026',
    aspect: '1:1',
    image: '/assets/cyligraph-3d-preview.png',
    secondaryImage: '/assets/cyligraph-svg-pattern.svg',
    summary:
      'Turns portraits into laser-cuttable aluminum can perforation patterns whose projected shadows reconstruct the original face — zero AI, pure math.',
    whyIBuiltIt:
      'Wanted to test whether analytical ray-cylinder intersection and physical-millimeter spacing rules could fabricate real anamorphic shadow art without any ML.',
    whatWentIntoIt:
      'PySide6 QThread desktop pipeline combining OpenCV CLAHE contrast normalization, SciPy KDTree collision pruning enforcing ≥0.5 mm aluminum web bridges, vectorized NumPy ray-cylinder intersection, PyVista/VTK 3D preview, and millimeter-accurate SVG + AutoCAD R2010 DXF export.',
    whatBroke:
      'Early pixel-space exports drifted between screen preview and CAD scale, and dense shadow zones overlapped holes until KDTree minimum-web-bridge pruning was moved into physical millimeter coordinates.',
    whatIdDoDifferently:
      'Add parametric light-source angle presets and live laser-kerf compensation profiles for different sheet thicknesses.',
    contribution:
      'Solo developer — computational geometry math, PySide6 app, VTK preview, and DXF/SVG exporters.',
    stack: ['Python 3', 'NumPy', 'SciPy KDTree', 'OpenCV', 'PyVista / VTK', 'ezdxf'],
    githubUrl: 'https://github.com/jaydev-ops',
    verifiedFact: 'Vectorized ray-cylinder math · millimeter SVG & R2010 DXF export',
  },
  {
    id: 'solace-offline',
    number: '08',
    title: 'Solace Offline',
    shortSubtitle: '100% local deterministic companion across Android & Web.',
    category: 'Android & Web',
    year: '2026',
    aspect: '1:1',
    image: '/assets/solace-android-app.png',
    secondaryImage: '/assets/solace-web-desktop.png',
    portrait: true,
    summary:
      'A 20-scenario emotional companion running 100% locally in under 4 ms with zero cloud calls, mirrored across Kotlin/Compose and React/TypeScript.',
    whyIBuiltIt:
      'For safety-sensitive personal tools, relying on cloud LLM APIs introduces latency, privacy risks, and unpredictable outputs. I wanted to prove a deterministic local engine could stay fast and verifiable.',
    whatWentIntoIt:
      'Deterministic normalization pipeline feeding a 5-level clinical crisis gatekeeper with Topic Lock, explicit Room v6 migrations (7 migrations), sliding-window response deduplication, and 360+ automated assertions across Android and Web.',
    whatBroke:
      'Schema upgrades across early builds broke stored local state until explicit incremental Room migrations and deterministic replay tests were added.',
    whatIdDoDifferently:
      'Share a single schema/test-vector JSON specification between Kotlin and TypeScript from day one to keep parity automatic.',
    contribution:
      'Primary developer — deterministic engine, Kotlin/Compose Android app, React/TypeScript mirror, and test suite.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room v6', 'React 19', 'TypeScript', 'JUnit'],
    githubUrl: 'https://github.com/jaydev-ops/solace-android',
    verifiedFact: '360+ automated assertions · <4 ms local response · 0 cloud calls',
  },
];

export interface ArcProjectItem {
  id: string;
  title: string;
  image: string;
  desktopImage?: string;
  mobileImage?: string;
  desktopVideo?: string;
  mobileVideo?: string;
  alt: string;
  subtitle: string;
  href: string;
  project: PortfolioProject;
}

// Prioritised order for the Interactive Arc Project Showcase (8 verified projects for seamless 3+1+3 loop)
const ARC_ORDER = [
  'pitch-proxy',
  'siwi',
  'applenotes-rust',
  'tabdisplay',
  'cloudstream',
  'cli-translator',
  'cyligraph',
  'solace-offline',
];

export const MOBILE_PROJECT_IMAGE_MAP: Record<string, string> = {
  siwi: '/assets/mobile/siwi-home-mobile.webp',
  'pitch-proxy': '/assets/mobile/pitchproxy-mobile.webp',
  cloudstream: '/assets/mobile/cloudstream-mobile.webp',
  'cli-translator': '/assets/mobile/cli-translator-mobile.webp',
  'solace-offline': '/assets/mobile/solace-android-mobile.webp',
};

export const ARC_PROJECTS: ArcProjectItem[] = ARC_ORDER.flatMap((id) => {
  const project = FEATURED_PROJECTS.find((p) => p.id === id);
  if (!project) return [];
  return [
    {
      id: project.id,
      title: project.title,
      image: project.image,
      desktopImage: project.image,
      mobileImage: MOBILE_PROJECT_IMAGE_MAP[project.id] ?? project.image,
      alt: `${project.title} — ${project.shortSubtitle}`,
      subtitle: `${project.category} · ${project.year}`,
      href: `/projects/${project.id}`,
      project,
    },
  ];
});

// Editorial Chapter 03 explicit 3-column collage blueprint (zero random shuffling)
export type EditorialTile =
  | { kind: 'project'; id: string; projectId: string; heightClass: string; clipReveal?: boolean }
  | { kind: 'color'; id: string; color: 'red' | 'blue' | 'yellow' | 'black'; heightClass: string; label: string; stat: string; morph?: boolean };

export const EDITORIAL_COLUMNS: {
  id: string;
  fromY: number;
  toY: number;
  items: EditorialTile[];
}[] = [
  {
    id: 'ed-col-1',
    fromY: 20,
    toY: -195,
    items: [
      { kind: 'project', id: 'e1-siwi', projectId: 'siwi', heightClass: 'h-[230px] sm:h-[255px]' },
      { kind: 'color', id: 'e1-red', color: 'red', heightClass: 'h-[235px] sm:h-[265px]', label: 'EDGE SSR', stat: '$0 / MO', morph: true },
      { kind: 'project', id: 'e1-cloudstream', projectId: 'cloudstream', heightClass: 'h-[245px] sm:h-[275px]', clipReveal: true },
      { kind: 'color', id: 'e1-blue', color: 'blue', heightClass: 'h-[185px] sm:h-[205px]', label: 'PRINCIPLE', stat: 'TRY → FIX' },
    ],
  },
  {
    id: 'ed-col-2',
    fromY: -80,
    toY: -310,
    items: [
      { kind: 'project', id: 'e2-applenotes', projectId: 'applenotes-rust', heightClass: 'h-[260px] sm:h-[290px]' },
      { kind: 'color', id: 'e2-black', color: 'black', heightClass: 'h-[210px] sm:h-[235px]', label: 'INK LATENCY', stat: '0.95 MS', morph: true },
      { kind: 'project', id: 'e2-pitchproxy', projectId: 'pitch-proxy', heightClass: 'h-[235px] sm:h-[265px]', clipReveal: true },
      { kind: 'color', id: 'e2-yellow', color: 'yellow', heightClass: 'h-[200px] sm:h-[225px]', label: 'ZERO BUILD', stat: '924 LOC' },
    ],
  },
  {
    id: 'ed-col-3',
    fromY: 70,
    toY: -165,
    items: [
      { kind: 'project', id: 'e3-tabdisplay', projectId: 'tabdisplay', heightClass: 'h-[210px] sm:h-[235px]' },
      { kind: 'color', id: 'e3-blue', color: 'blue', heightClass: 'h-[245px] sm:h-[275px]', label: 'STREAMING', stat: '60 FPS', morph: true },
      { kind: 'project', id: 'e3-cli', projectId: 'cli-translator', heightClass: 'h-[235px] sm:h-[265px]', clipReveal: true },
      { kind: 'color', id: 'e3-red-2', color: 'red', heightClass: 'h-[195px] sm:h-[215px]', label: 'JNI BRIDGE', stat: '28 FNS' },
    ],
  },
];

export const PROCESS_STEPS = [
  { number: '01', text: 'I try things.' },
  { number: '02', text: 'They break.' },
  { number: '03', text: 'I figure out why.' },
];

// Honest stack verified strictly from repositories
export const VERIFIED_STACK = [
  'TypeScript',
  'React',
  'Kotlin',
  'Rust',
  'Python',
  'Swift / Obj-C',
  'Cloudflare Workers & D1',
  'SQLite / FastAPI',
  'Java',
  'C++',
  'System Thinking',
  'Debugging',
];

// Dedicated /experiments route — unconventional builds, geometry, offline engines, specs
export const EXPERIMENTS: ExperimentItem[] = [
  {
    id: 'cyligraph',
    number: 'EXP 01',
    title: 'CyliGraph',
    kind: 'Computational Geometry · CAD',
    year: '2026',
    status: 'Working Desktop MVP',
    image: '/assets/cyligraph-3d-preview.png',
    secondaryImage: '/assets/cyligraph-svg-pattern.svg',
    pitch:
      'Turns portraits into laser-cuttable aluminum can perforation patterns whose projected shadows reconstruct the original face — zero AI, pure math.',
    howItWorks:
      'PySide6 QThread worker runs OpenCV CLAHE contrast normalization, SciPy KDTree collision pruning enforcing a ≥0.5 mm aluminum web bridge, vectorized NumPy ray-cylinder intersection (At² + Bt + C = 0), and exports millimeter SVG + AutoCAD R2010 DXF with a PyVista/VTK 3D preview.',
    learned:
      'Keeping every pipeline stage strictly in physical millimeters eliminates an entire class of scaling bugs between screen preview and fabrication export.',
    stack: ['Python 3', 'NumPy', 'SciPy KDTree', 'OpenCV', 'PyVista / VTK', 'ezdxf'],
  },
  {
    id: 'solace-offline',
    number: 'EXP 02',
    title: 'Solace Offline Engine',
    kind: 'Android & Web · Deterministic FSM',
    year: '2026',
    status: 'Verified Build 1.7',
    image: '/assets/solace-android-app.png',
    secondaryImage: '/assets/solace-web-desktop.png',
    portrait: true,
    pitch:
      'A 20-scenario emotional companion running 100% locally in under 4 ms with zero cloud calls, mirrored across Kotlin/Compose and React/TypeScript.',
    howItWorks:
      'Deterministic normalization pipeline feeding a 5-level clinical crisis gatekeeper with Topic Lock, explicit Room v6 migrations (7 migrations), and sliding-window response deduplication verified by 360+ automated assertions.',
    learned:
      'For safety-sensitive flows, deterministic state machines beat LLM prompts on predictability, testability, and offline reliability.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room v6', 'React 19', 'TypeScript', 'JUnit'],
    githubUrl: 'https://github.com/jaydev-ops/solace-android',
  },
  {
    id: 'solace-plus',
    number: 'EXP 03',
    title: 'Solace+ Encrypted RAG',
    kind: 'Full-Stack · Security & AI',
    year: '2026',
    status: 'Architecture Prototype',
    image: '/assets/solace-plus-home.png',
    secondaryImage: '/assets/solace-plus-fastapi-docs.png',
    pitch:
      'Exploring how to build an AI journal backend where sensitive entries are encrypted at the field level and RAG memory never leaks across users.',
    howItWorks:
      'Next.js 16 frontend talking to 12 async FastAPI routers over SQLAlchemy 2.0, Argon2id hashing, 3-tier RBAC, AES-256-GCM field encryption, per-user isolated sparse-TF cosine retrieval, and explicit data export/purge endpoints.',
    learned:
      'Designing tenant isolation and explicit user consent into the schema upfront is far cleaner than bolting privacy controls on later.',
    stack: ['Next.js 16', 'FastAPI', 'SQLAlchemy 2.0', 'Argon2id', 'AES-256-GCM'],
  },
  {
    id: 'resqroute',
    number: 'EXP 04',
    title: 'ResQroute Architecture',
    kind: 'PostGIS · Disaster Routing Spec',
    year: '2025',
    status: '10-ADR Blueprint (SIH)',
    image: '/assets/resqroute-system-overview.png',
    pitch:
      'Smart India Hackathon system specification for routing emergency responders around dynamically flooded roads when cellular networks degrade.',
    howItWorks:
      '10 Architecture Decision Records separating static OSRM road graphs from live PostGIS road-edge hazard overlays, append-only shelter capacity ledgers, and degraded-network SMS dispatch fallback.',
    learned:
      'Writing formal ADRs exposes edge cases around stale hazard data and partial connectivity long before writing backend code.',
    stack: ['PostGIS', 'OSRM', 'FastAPI', 'WebSockets', '10 ADRs'],
  },
];
