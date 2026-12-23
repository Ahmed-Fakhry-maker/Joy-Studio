import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import tailwind from '@astrojs/tailwind';
import { extraRoutes } from './astro.config.mjs';

export default defineConfig({
  output: 'static',
  outDir: './dist-backend',
  adapter: cloudflare({ imageService: 'compile' }),
  integrations: [svelte(), tailwind(), extraRoutes(true)],
});
