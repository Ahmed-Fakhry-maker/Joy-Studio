import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwind from '@astrojs/tailwind';

// Inject tools only into the dev server. The explicit backend configuration
// reuses the score handlers without putting a Worker in the public build.
export function extraRoutes(backend = false) {
  return {
    name: 'joy-studio-routes',
    hooks: {
      'astro:config:setup'({ command, injectRoute }) {
        const dev = command === 'dev';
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
    },
  };
}

export default defineConfig({
  output: 'static',
  integrations: [svelte(), tailwind(), extraRoutes()],
});
