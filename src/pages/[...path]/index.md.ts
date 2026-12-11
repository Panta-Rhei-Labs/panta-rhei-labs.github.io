import type { APIRoute } from 'astro';
import { baseUrl, description, documents, github } from '../../lib/catalog';
import { pagePath, pages, sections } from '../../lib/pages';

type Note = Awaited<ReturnType<typeof documents>>[number];

export async function getStaticPaths() {
  return [
    ...Object.keys(pages).map(path => ({ params: { path: path || undefined } })),
    ...(await documents({ includeDrafts: true })).map(item => ({
      params: { path: item.path.slice(1, -1) }, props: { item },
    })),
  ];
}

function listing(section: keyof typeof sections, root: string, notes: Note[], preview: boolean) {
  const { title, summary } = sections[section];
  const lines = preview ? ['## [' + title + '](' + root + '/' + section + '/)', ''] : [];
  if (section === 'notes' && notes.length) {
    for (const item of notes.slice(0, preview ? 3 : undefined)) {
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

export const GET: APIRoute<{ item?: Note }> = async ({ params, props: { item }, site, url }) => {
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
      const notes = await documents();
      lines.push(description, '', ...listing('notes', root, notes, true), ...listing('research', root, [], true));
    } else if (slug === 'notes' || slug === 'research') {
      lines.push(...listing(slug, root, slug === 'notes' ? await documents() : [], false));
    }
    if ('copy' in page) lines.push(page.copy.rawContent().trim());
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
