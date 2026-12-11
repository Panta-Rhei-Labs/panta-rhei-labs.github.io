import type { APIRoute } from 'astro';
import { baseUrl, documents } from '../lib/catalog';
import { pagePath, pages } from '../lib/pages';

export const GET: APIRoute = async ({ site, url }) => {
  const root = baseUrl(url, site);
  const allPaths = [...Object.keys(pages).map(pagePath), ...(await documents()).map(item => item.path)];
  const locations = allPaths.map(path => '<url><loc>' + new URL(path, root).href.replaceAll('&', '&amp;') + '</loc></url>');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    locations.join('\n') + '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
