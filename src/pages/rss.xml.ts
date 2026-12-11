import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { articles, description, baseUrl } from '../lib/catalog';

export const GET: APIRoute = async ({ site, url }) => rss({
  title: 'Notes from the Frontier · Panta Rhei Labs',
  description,
  site: baseUrl(url, site),
  items: (await articles()).map(({ id, data }) => ({
    title: data.title,
    link: '/notes/' + id + '/',
    pubDate: data.date,
    description: data.summary,
  })),
});
