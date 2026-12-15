import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

const FALLBACK_ORIGIN = 'https://jay-esh-portfolio.netlify.app';

function resolveDeployOrigin(): string {
  const explicit = process.env.VITE_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return vercelProd.startsWith('http')
      ? vercelProd.replace(/\/+$/, '')
      : `https://${vercelProd.replace(/\/+$/, '')}`;
  }
  return FALLBACK_ORIGIN;
}

/**
 * Automatically stamps the active production origin (VITE_SITE_URL or Vercel's
 * VERCEL_PROJECT_PRODUCTION_URL) into dist/index.html, dist/robots.txt, and
 * dist/sitemap.xml during builds without hardcoding a guessed domain.
 */
function seoOriginPlugin(): Plugin {
  const origin = resolveDeployOrigin();
  return {
    name: 'seo-origin-stamp',
    transformIndexHtml(html) {
      if (origin === FALLBACK_ORIGIN) return html;
      return html.replaceAll(FALLBACK_ORIGIN, origin);
    },
    closeBundle() {
      if (origin === FALLBACK_ORIGIN) return;
      for (const file of ['robots.txt', 'sitemap.xml']) {
        const target = path.resolve(__dirname, 'dist', file);
        if (fs.existsSync(target)) {
          const content = fs.readFileSync(target, 'utf8');
          fs.writeFileSync(target, content.replaceAll(FALLBACK_ORIGIN, origin));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoOriginPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    target: ['es2020', 'chrome96', 'safari15.4', 'firefox96'],
    cssTarget: ['chrome96', 'safari15.4'],
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion-vendor': ['motion'],
          'gsap-vendor': ['gsap'],
        },
      },
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
