import type { APIRoute } from 'astro';
import { baseUrl, documents } from '../lib/catalog';

export const GET: APIRoute = async ({ site, url }) => {
  const root = baseUrl(url, site);
  return Response.json((await documents()).map(({ path, body: _body, ...metadata }) => ({
    ...metadata,
    url: root + path,
    markdown: root + path + 'index.md',
  })));
};
