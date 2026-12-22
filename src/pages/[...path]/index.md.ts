import type { APIRoute } from 'astro';
import { baseUrl, description, documents, github } from '../../lib/catalog';
import { pagePath, pages, sections } from '../../lib/pages';

type Article = Awaited<ReturnType<typeof documents>>[number];

export async function getStaticPaths() {
  return [
    ...Object.keys(pages).map(path => ({ params: { path: path || undefined } })),
    ...(await documents({ includeDrafts: true })).map(item => ({
      params: { path: item.path.slice(1, -1) }, props: { item },
    })),
  ];
}

function listing(section: keyof typeof sections, root: string, items: Article[], preview: boolean) {
  const { title, summary } = sections[section];
  const lines = preview ? ['## [' + title + '](' + root + '/' + section + '/)', ''] : [];
  const entries = items.filter(item => item.section === section);
  if (entries.length) {
    for (const item of entries.slice(0, preview ? 3 : undefined)) {
      lines.push('- [' + item.title + '](' + root + item.path + ') — ' + item.date + ' · ' + item.summary);
    }
  } else {
    lines.push('Coming soon', '', summary);
  }
  if (!preview) {
    lines.push('', section === 'notes'
      ? '[Subscribe via RSS](' + root + '/rss.xml)'
      : '[Follow us on GitHub](' + github + ')');
  }
  return [...lines, ''];
}

export const GET: APIRoute<{ item?: Article }> = async ({ params, props: { item }, site, url }) => {
  const root = baseUrl(url, site);
  const lines: string[] = [];
  if (item) {
    lines.push('# ' + item.title, '',
      [item.author ?? 'Panta Rhei Labs', item.date, item.draft ? 'Draft' : item.category].join(' · '),
      'Source: ' + root + item.path, '', item.body?.trim() ?? item.summary);
  } else {
    const slug = (params.path ?? '') as keyof typeof pages;
    const page = pages[slug];
    lines.push('# ' + page.title, '', 'Source: ' + root + pagePath(slug), '');
    if (!slug) {
      const items = await documents();
      lines.push(description, '', ...listing('notes', root, items, true), ...listing('research', root, items, true));
    } else if (slug === 'notes' || slug === 'research') {
      lines.push(...listing(slug, root, await documents(), false));
    }
    if ('copy' in page) lines.push(page.copy.rawContent().trim());
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
