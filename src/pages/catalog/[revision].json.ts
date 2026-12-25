import type { APIRoute } from 'astro';
import { catalogs } from '../../lib/catalog';

export function getStaticPaths() {
  return Object.values(catalogs).filter(c => c.games.length).map(({ revision, discovery }) =>
    ({ params: { revision }, props: { discovery } }));
}

export const GET: APIRoute = ({ props }) => Response.json(props.discovery);
