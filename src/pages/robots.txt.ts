import type { APIRoute } from 'astro';
import { baseUrl } from '../lib/catalog';

export const GET: APIRoute = ({ site, url }) => new Response(
  `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl(url, site)}/sitemap.xml\n`,
);
