import { defineConfig, passthroughImageService } from 'astro/config';
import { writeFile } from 'node:fs/promises';
import svelte from '@astrojs/svelte';
import tailwind from '@tailwindcss/vite';
import hosting from './vercel.json' with { type: 'json' };

// Keep Pages and local preview aligned with the Vercel production headers.
const headers = Object.fromEntries(hosting.headers[0].headers.map(({ key, value }) => [key, value]));
export const publicSite = 'https://joy-studio-three.vercel.app';

// Inject tools only into the dev server. The explicit backend configuration
// reuses the score handlers without putting a Worker in the public build.
export function extraRoutes(backend = false) {
  return {
    name: 'joy-studio-routes',
    hooks: {
      'astro:config:setup'({ command, injectRoute, addMiddleware, updateConfig }) {
        const dev = command === 'dev';
        if (command === 'preview' && !backend) updateConfig({ server: { headers } });
        if (backend) addMiddleware({ entrypoint: new URL('./src/server/bindings.ts', import.meta.url), order: 'pre' });
        if (dev) {
          injectRoute({ pattern: '/games/test-game', entrypoint: './src/dev/lab.astro' });
          injectRoute({ pattern: '/demo-game.html', entrypoint: './src/dev/demo.ts' });
        }
        if (dev || backend) {
          for (const route of ['scores/[gameSlug]', 'webhooks/provider-score']) {
            injectRoute({
              pattern: '/api/' + route,
              entrypoint: './src/server/api/' + route + '.ts',
              prerender: false,
            });
          }
        }
      },
      async 'astro:build:done'({ dir }) {
        if (backend) return;
        const lines = Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`);
        await writeFile(new URL('_headers', dir), ['/*', ...lines, ''].join('\n'));
      },
    },
  };
}

export default defineConfig({
  site: publicSite,
  output: 'static',
  image: { service: passthroughImageService() },
  vite: { plugins: [tailwind()] },
  integrations: [svelte(), extraRoutes()],
});
