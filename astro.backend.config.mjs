import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import tailwind from '@tailwindcss/vite';
import { extraRoutes, publicSite } from './astro.config.mjs';

export default defineConfig({
  site: publicSite,
  output: 'static',
  outDir: './dist-backend',
  adapter: cloudflare({ imageService: 'passthrough', prerenderEnvironment: 'node' }),
  vite: { plugins: [tailwind()] },
  integrations: [svelte(), extraRoutes(true)],
});
