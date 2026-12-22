import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { articlePath, articles, description, baseUrl } from '../lib/catalog';

export const GET: APIRoute = async ({ site, url }) => rss({
  title: 'Notes and Research · Panta Rhei Labs',
  description,
  site: baseUrl(url, site),
  items: (await articles()).map(item => ({
    title: item.data.title,
    link: articlePath(item),
    pubDate: item.data.date,
    description: item.data.summary,
  })),
});
