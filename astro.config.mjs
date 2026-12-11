// @ts-check

import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://falopacup.netlify.app',
  integrations: [sitemap(), react()],

  vite: {
    plugins: [tailwindcss()],
  },
});