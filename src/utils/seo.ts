import {
  FEATURED_PROJECTS,
  IDENTITY,
  MARKETING_REELS,
  VERIFIED_STACK,
  type PortfolioProject,
} from '../data/portfolioData';

export const DEFAULT_SITE_TITLE =
  'Jayesh Yadav — Creative Developer, Web Developer & AI Video Creator';
export const DEFAULT_SITE_DESCRIPTION =
  "Explore Jayesh Yadav's portfolio featuring web development projects, AI-generated advertising campaigns, creative direction, video production and digital experiences.";

const REEL_ISO_DURATION: Record<string, string> = {
  '0:20': 'PT20S',
  '0:34': 'PT34S',
  '0:10': 'PT10S',
};

export function getSiteOrigin(): string {
  const configured = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return 'https://jay-esh-portfolio.netlify.app';
}

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>): void {
  let script = document.getElementById('seo-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export interface SeoRouteState {
  route: 'main' | 'experiments' | 'not-found';
  project: PortfolioProject | null;
}

export function applySeoMetadata({ route, project }: SeoRouteState): void {
  if (typeof document === 'undefined') return;

  const origin = getSiteOrigin();
  const defaultOgImage = `${origin}/assets/og-preview.jpg`;

  let title = DEFAULT_SITE_TITLE;
  let description = DEFAULT_SITE_DESCRIPTION;
  let canonicalPath = '/';
  let robots = 'index, follow, max-image-preview:large, max-video-preview:-1';
  let ogImage = defaultOgImage;

  if (route === 'not-found') {
    title = 'Page Not Found — Jayesh Yadav';
    description =
      'The requested page could not be found on Jayesh Yadav’s portfolio.';
    canonicalPath = '/';
    robots = 'noindex, follow';
  } else if (route === 'experiments') {
    title = 'Experiments & Prototypes — Jayesh Yadav';
    description =
      'Computational geometry CAD, offline deterministic state machines, encrypted RAG prototypes, and PostGIS disaster routing specs built by Jayesh Yadav.';
    canonicalPath = '/experiments';
  } else if (project) {
    title = `${project.title} — ${project.category} | Jayesh Yadav`;
    description = `${project.summary} ${project.verifiedFact}`.slice(0, 160);
    canonicalPath = `/projects/${project.id}`;
    ogImage = project.image.startsWith('http')
      ? project.image
      : `${origin}${project.image}`;
  }

  const canonicalUrl = `${origin}${canonicalPath}`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImage);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImage);
  upsertCanonical(canonicalUrl);

  const personId = `${origin}/#person`;
  const websiteId = `${origin}/#website`;

  const videoObjects = MARKETING_REELS.filter((r) => Boolean(r.videoUrl)).map(
    (reel) => ({
      '@type': 'VideoObject',
      '@id': `${origin}/#reels-${reel.id}`,
      name: `${reel.title} — ${reel.category}`,
      description: reel.summary,
      thumbnailUrl: reel.posterUrl ? `${origin}${reel.posterUrl}` : defaultOgImage,
      contentUrl: `${origin}${reel.videoUrl}`,
      embedUrl: `${origin}/#reels`,
      uploadDate: '2026-12-16',
      ...(reel.duration && REEL_ISO_DURATION[reel.duration]
        ? { duration: REEL_ISO_DURATION[reel.duration] }
        : {}),
      creator: { '@id': personId },
    })
  );

  const creativeWorks = FEATURED_PROJECTS.map((p) => ({
    '@type': 'CreativeWork',
    '@id': `${origin}/projects/${p.id}`,
    name: p.title,
    description: p.summary,
    url: `${origin}/projects/${p.id}`,
    image: `${origin}${p.image}`,
    dateCreated: p.year,
    keywords: p.stack.join(', '),
    author: { '@id': personId },
    ...(p.liveUrl ? { sameAs: [p.liveUrl] } : {}),
  }));

  upsertJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: IDENTITY.name,
        url: origin,
        image: `${origin}/assets/hero.png`,
        jobTitle: 'Creative Developer, Web Developer & AI Video Creator',
        description:
          'Computer Engineering student and independent developer based in Mumbai, India building web applications, Android software, systems experiments, and AI-generated marketing videos.',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Mumbai',
          addressCountry: 'IN',
        },
        email: `mailto:${IDENTITY.email}`,
        sameAs: [IDENTITY.github, IDENTITY.linkedin],
        knowsAbout: [
          ...VERIFIED_STACK,
          'Web Development',
          'AI Video Creation',
          'Creative Direction',
          'Android Development',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: origin,
        name: 'Jayesh Yadav Portfolio',
        description: DEFAULT_SITE_DESCRIPTION,
        inLanguage: 'en',
        author: { '@id': personId },
      },
      {
        '@type': route === 'main' && !project ? 'ProfilePage' : 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { '@id': websiteId },
        about: { '@id': personId },
        mainEntity: { '@id': personId },
      },
      ...creativeWorks,
      ...videoObjects,
    ],
  });
}
