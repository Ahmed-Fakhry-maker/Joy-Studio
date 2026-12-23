import { catalog } from '../../lib/catalog';
export { GET } from './discovery.json';

export function getStaticPaths() {
  return [{ params: { revision: catalog.revision } }];
}
