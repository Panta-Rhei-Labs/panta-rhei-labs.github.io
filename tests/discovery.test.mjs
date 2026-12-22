import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { load } from 'cheerio';
import { XMLParser } from 'fast-xml-parser';

function read(path) {
  return readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8');
}

const catalog = JSON.parse(read('catalog.json'));
const sitemap = read('sitemap.xml');
const guide = read('llms.txt');
const feed = read('rss.xml');
const origin = new URL(read('robots.txt').match(/Sitemap: (\S+)/)[1]).origin;

test('every static page has a single canonical URL and discoverable HTML', () => {
  const pages = readdirSync(new URL('../dist/', import.meta.url), { recursive: true })
    .filter(name => name.endsWith('index.html'));
  assert.equal(pages.length, new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).size);
  for (const page of pages) {
    const url = new URL(page.slice(0, -'index.html'.length), origin).href;
    const html = read(page);
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'), page);
    assert.equal(html.match(/rel="canonical"/g)?.length, 1, page);
    assert.ok(html.includes('rel="canonical" href="' + url + '"'), page);
    assert.ok(html.includes('property="og:url" content="' + url + '"'), page);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, page);
    assert.match(html, /name="is-agentic-site-type" content="content"/);
    assert.match(html, /<main[^>]*>[\s\S]+<\/main>/);
  }
  assert.match(read('404.html'), /noindex/);
  assert.ok(!sitemap.includes('/404'));
});

test('the guide, catalog and RSS contain only published posts', () => {
  const entries = readdirSync(new URL('../dist/', import.meta.url), { recursive: true })
    .filter(name => /^(notes|research)\/.+\/index\.html$/.test(name));
  assert.equal(catalog.length, entries.length);
  assert.equal((feed.match(/<item>/g) ?? []).length, entries.length);
  assert.equal(new Set(catalog.map(item => item.url)).size, entries.length);
  for (const item of catalog) {
    assert.equal(new URL(item.url).origin, origin);
    assert.ok(guide.includes('](' + item.markdown + ')'));
    const path = new URL(item.url).pathname.slice(1);
    assert.ok(read(path + 'index.html').includes('type="text/markdown" href="' + item.markdown + '"'));
    const markdown = read(new URL(item.markdown).pathname.slice(1));
    assert.ok(markdown.startsWith('# ' + item.title + '\n'));
    assert.ok(markdown.includes('Source: ' + item.url));
    assert.equal(item.draft, false);
    assert.equal(item.kind, item.section === 'notes' ? 'note' : 'research');
    assert.ok(path.startsWith(item.section + '/'));
    assert.ok(feed.includes(item.url));
  }
});

test('the Board note and Falcon study link to their illustrations and their section', () => {
  for (const path of ['notes/collaboration-board/', 'research/falcon/']) {
    const article = load(read(path + 'index.html'));
    assert.equal(article('.byline span').first().text(), 'Bojan Jakimovski');
    assert.match(read(path + 'index.md'), /^Bojan Jakimovski · /m);
    const section = path.split('/')[0];
    assert.equal(article('article .meta a').attr('href'), '/' + section + '/');
    const images = article('article img').toArray();
    assert.equal(images.length, section === 'notes' ? 2 : 4);
    for (const el of images) {
      const image = article(el);
      assert.ok(image.attr('alt')?.trim());
      const src = new URL(image.attr('src'), origin + '/' + path);
      assert.equal(src.origin, origin);
      assert.equal(src.hash, '#still');
      const svg = read(src.pathname.slice(1));
      assert.match(svg, /<svg\b[^>]+id="play"/);
      assert.ok(svg.includes('#play:target') && svg.includes('prefers-reduced-motion'));
    }
  }
});

test('the Falcon handoff stays in the research article in both formats', () => {
  const board = load(read('notes/collaboration-board/index.html'));
  const falcon = load(read('research/falcon/index.html'));
  assert.doesNotMatch(board('article').html(), /falcon/i);
  assert.doesNotMatch(read('notes/collaboration-board/index.md'), /falcon/i);
  const handoff = 'docs/specs/agents.md#context-and-handoff';
  assert.equal(falcon('article a[href$="' + handoff + '"]').length, 1);
  assert.ok(read('research/falcon/index.md').includes(handoff));
});

test('Falcon graph keeps each decision readable in HTML and Markdown', () => {
  const $ = load(read('research/falcon/index.html'));
  const md = read('research/falcon/index.md');
  const controls = $('article figure input[type=radio]');
  assert.equal(controls.length, 17);
  assert.equal(controls.filter('[checked]').length, 1);
  assert.doesNotMatch(md, /<FalconBoard/);
  const records = controls.toArray().map(el => {
    const id = $(el).attr('aria-describedby');
    const record = $('#' + id);
    assert.equal(record.length, 1);
    const name = record.find('strong').text();
    assert.ok(name && md.includes('**' + name + '**'));
    return id;
  });
  assert.equal(new Set(records).size, records.length);
  const links = $('article figure path[data-nodes]').toArray();
  assert.equal(links.length, 21);
  for (const edge of links) {
    const nodes = $(edge).attr('data-nodes').split(' ');
    assert.equal(nodes.length, 2);
    assert.ok(nodes.every(n => records.includes('record-' + n)));
  }
});

test('home and section pages agree about available work', () => {
  const home = read('index.html');
  const notes = read('notes/index.html');
  const research = read('research/index.html');
  assert.match(home, /href="\/notes\/">Notes from the Frontier</);
  assert.match(home, /href="\/research\/">Research</);
  assert.match(notes, /<h1>Notes from the Frontier<\/h1>/);
  assert.match(research, /<h1>Research<\/h1>/);
  for (const section of ['notes', 'research']) {
    const expected = catalog.filter(item => item.section === section).map(item => new URL(item.url).pathname);
    const listing = load(read(section + '/index.html'));
    assert.equal(listing('main p').length, expected.length || 1);
    assert.doesNotMatch(read(section + '/index.md'), /^## /m);
    assert.equal(listing('.section-head span').length, Number(!expected.length));
    assert.deepEqual(listing('.entry').toArray().map(el => listing(el).attr('href')), expected);
  }
  assert.equal((home.match(/Coming soon/g) ?? []).length,
    Number(notes.includes('Coming soon')) + Number(research.includes('Coming soon')));
  for (const page of ['index', 'notes/index', 'research/index']) {
    const html = load(read(page + '.html'));
    const md = read(page + '.md');
    assert.equal((md.match(/Coming soon/g) ?? []).length, html('.section-head span').length);
    for (const entry of html('.entry').toArray()) {
      assert.ok(md.includes('](' + origin + html(entry).attr('href') + ')'));
    }
  }
  assert.match(notes, /href="\/rss.xml"/);
  assert.match(research, /href="https:\/\/github.com\/Panta-Rhei-Labs"/);
});

test('About explains the lab name and links to both sections in both formats', () => {
  const about = load(read('about/index.html'));
  assert.match(about('main').text(), /everything flows/i);
  for (const section of ['notes', 'research']) {
    assert.equal(about(`main a[href="/${section}/"]`).length, 1);
    assert.ok(read('about/index.md').includes(`](/${section}/)`));
  }
});

test('the homepage ends with Notes and Research in both formats', () => {
  const $ = load(read('index.html'));
  const sections = ['Notes from the Frontier', 'Research'];
  assert.deepEqual($('main h2').toArray().map(el => $(el).text()), sections);
  assert.ok($('main').children().last().hasClass('columns'));
  const headings = read('index.md').split('\n').filter(line => line.startsWith('## '));
  assert.deepEqual(headings, sections.map((title, i) =>
    '## [' + title + '](' + origin + ['/notes/', '/research/'][i] + ')'));
});

test('all main pages have useful text and sequential headings without scripts', () => {
  for (const path of ['', 'about/', 'notes/', 'research/', 'contact/', 'privacy/']) {
    const $ = load(read(path + 'index.html'));
    $('script, style, svg, [hidden], template, noscript').remove();
    const main = $('main');
    const text = main.find('p').text().replace(/\s+/g, ' ').trim();
    if (main.find('.prose').length) assert.ok(text.length >= 500, path + ' has ' + text.length + ' characters');
    const levels = main.find('h1,h2,h3,h4,h5,h6').toArray().map(el => Number(el.name[1]));
    assert.equal(levels[0], 1);
    assert.ok(levels.slice(1).every((level, i) => level > 1 && level <= levels[i] + 1));
    const link = origin + '/' + path + 'index.md';
    assert.equal($('link[rel="alternate"][type="text/markdown"]').attr('href'), link);
    const md = read(path + 'index.md');
    assert.ok(md.startsWith('# ' + main.find('h1').text() + '\n'));
    assert.ok(md.includes('Source: ' + origin + '/' + path + '\n'));
    assert.ok(guide.includes('](' + link + ')'));
    const plain = md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll(/[*`]/g, '');
    for (const p of main.find('p').toArray()) {
      assert.ok(plain.includes($(p).text().trim()), 'Missing paragraph in ' + link);
    }
    for (const url of ['/contact/', '/privacy/', '/' + path + 'index.md']) {
      assert.equal($('footer a[href="' + url + '"]').length, 1);
    }
  }
});

test('the publisher describes the lab, public contact channel and visible research topics', () => {
  const $ = load(read('index.html'));
  const schema = JSON.parse($('script[type="application/ld+json"]').text());
  assert.equal(schema['@type'], 'WebSite');
  const lab = schema.publisher;
  assert.equal(lab['@type'], 'ResearchOrganization');
  assert.equal(lab.name, 'Panta Rhei Labs');
  assert.equal(lab.description, $('main .intro p').text());
  assert.ok(lab.description.length > 50);
  assert.equal(lab.contactPoint['@type'], 'ContactPoint');
  assert.equal(lab.contactPoint.url, origin + '/contact/');
  assert.ok(lab.contactPoint.contactType);
  assert.doesNotMatch(JSON.stringify(lab), /coming soon/i);
  assert.match($('title').text(), /Panta Rhei Labs.*AI research lab/);
  assert.deepEqual($('meta[name="keywords"]').attr('content').split(', '), lab.knowsAbout);
  for (const topic of lab.knowsAbout) assert.ok($('main').text().includes(topic));

  const contact = load(read('contact/index.html'));
  assert.match(contact('main').text(), /Email and postal contact details are coming soon/);
  assert.equal(contact('main a[href="https://github.com/Panta-Rhei-Labs/panta-rhei-labs.github.io/issues"]').length, 1);
  const privacy = load(read('privacy/index.html'));
  assert.match(privacy('main').text(), /local storage.*theme/);
  assert.match(privacy('main').text(), /IP addresses/);
  assert.equal(privacy('main a[href*="docs.github.com/"]').length, 2);
});

test('discovery files are parseable, give retrieval instructions and point to built resources', () => {
  const parser = new XMLParser();
  assert.ok(parser.parse(sitemap).urlset.url.some(entry => entry.loc === origin + '/'));
  assert.equal(parser.parse(feed).rss.channel.link, origin + '/');
  assert.equal(read('robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
  assert.match(guide, /^# Panta Rhei Labs\n\n> .+\n\n## When to use this\n/);
  assert.match(guide, /research\/index\.md.*experiments and results/i);
  assert.match(guide, /catalog\.json.*GET.*empty array.*markdown.*cite.*url/i);
  for (const section of guide.split('\n## ').slice(1)) {
    assert.match(section, /^[^\n]+\n\n(- \[.+?\]\(https:\/\/.+?\).*\n)+$/m);
  }
  for (const [, href] of guide.matchAll(/\]\(([^)]+)\)/g)) {
    const url = new URL(href);
    if (url.origin === origin) assert.ok(read(url.pathname.slice(1)).trim());
  }
  assert.match(read('404.md'), /^# Page not found\n\n.{20,}.*\]\(\/llms\.txt\)/);
  const missing = load(read('404.html'));
  for (const href of ['/llms.txt', '/sitemap.xml']) assert.equal(missing('main a[href="' + href + '"]').length, 1);
  assert.equal(missing('link[type="text/markdown"]').attr('href'), origin + '/404.md');
});
