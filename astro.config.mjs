// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  markdown: {
    shikiConfig: {
      theme: 'dark-plus',
    },
  },
  integrations: [mdx()],
  vite: {
    css: {
      // Configure CSS handling
    },
  },
});
