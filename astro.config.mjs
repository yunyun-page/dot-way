import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { cspScriptHashesIntegration } from './scripts/csp-headers.mjs';

export default defineConfig({
  site: process.env.SITE_URL || 'https://dotway.yunyun.page',
  integrations: [react(), cspScriptHashesIntegration()],
  output: 'static',
  vite: {
    build: {
      // Never ship source maps (or the original sources they embed) to production.
      sourcemap: false,
    },
  },
});
