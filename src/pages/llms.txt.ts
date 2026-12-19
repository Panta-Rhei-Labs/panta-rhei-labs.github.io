import type { APIRoute } from 'astro';
import { baseUrl, description, documents, github } from '../lib/catalog';
import { pagePath, pages } from '../lib/pages';

export const GET: APIRoute = async ({ site, url }) => {
  const root = baseUrl(url, site);
  const entries = await documents();
  const lines = [
    '# Panta Rhei Labs', '', '> ' + description, '',
    '## When to use this', '',
    `- [Research](${root}/research/index.md): Use this to identify the lab’s questions about AI research agents and continual learning. “Coming soon” means there are no published results in that section.`,
    `- [Published articles](${root}/catalog.json): GET this JSON array to find writing by date, title or category. An empty array means no articles are published. GET the selected entry’s \`markdown\` URL to read it and cite its \`url\` HTML page.`,
    `- [Contact](${root}/contact/index.md): Use this for the current public channel for research questions and corrections.`,
    '', '## Lab', '',
  ];
  for (const [slug, page] of Object.entries(pages)) {
    if (slug === 'research' || slug === 'contact') continue;
    lines.push(`- [${page.title}](${root}${pagePath(slug)}index.md)`);
  }
  if (entries.length) lines.push('', '## Published articles', '');
  for (const item of entries) {
    lines.push(`- [${item.title}](${root}${item.path}index.md): ${item.summary}`);
  }
  lines.push('', '## Optional', '',
    `- [Sitemap](${root}/sitemap.xml)`,
    `- [Notes and Research feed](${root}/rss.xml)`,
    `- [GitHub](${github})`,
  );
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
