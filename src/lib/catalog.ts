import { boardMarkdown } from './falcon-board';
import { getCollection, type CollectionEntry } from 'astro:content';

export const description = 'An independent AI research lab exploring automated discovery, continual learning, and the evolution of machine intelligence.';
export const github = 'https://github.com/Panta-Rhei-Labs';

export async function articles({ includeDrafts = false } = {}) {
  const entries = await getCollection('research', ({ data }) => !data.draft || (includeDrafts && import.meta.env.DEV));
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

export function articlePath({ id, data }: CollectionEntry<'research'>) {
  return `/${data.section}/${id}/`;
}

export function displayDate(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function baseUrl(url: URL, site: URL | undefined) {
  return import.meta.env.DEV ? url.origin : site?.origin ?? url.origin;
}

export async function documents({ includeDrafts = false } = {}) {
  return (await articles({ includeDrafts })).map(entry => {
    const { data, body } = entry;
    return {
      path: articlePath(entry),
      section: data.section,
      kind: data.section === 'notes' ? 'note' : 'research',
      date: data.date.toISOString().slice(0, 10),
      category: data.category,
      title: data.title,
      summary: data.summary,
      author: data.author,
      draft: data.draft,
      body: body?.replace('<FalconBoard />', boardMarkdown),
    };
  });
}
