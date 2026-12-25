import type { APIRoute } from 'astro';
import { directories, playerPaths } from '../lib/catalog';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('Configure the public site origin before building the sitemap.');
  const paths = [
    '/', '/families/',
    ...directories.map(page => page.path),
    ...playerPaths,
  ];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n') +
    '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
