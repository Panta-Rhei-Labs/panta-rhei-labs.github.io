import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { once } from 'node:events';
import { siteServer } from '../server.mjs';

const dist = new URL('../dist/', import.meta.url);
const server = siteServer();
let origin;
before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

async function verify(path, accept, status, file, method = 'GET') {
  const response = await fetch(origin + path, { method, headers: { accept } });
  assert.equal(response.status, status, path + ' ' + accept);
  assert.equal(response.headers.get('vary'), 'Accept');
  const type = file.endsWith('.md') ? 'text/markdown' : 'text/html';
  assert.equal(response.headers.get('content-type'), type + '; charset=utf-8');
  const expected = readFileSync(new URL(file, dist));
  assert.equal(Number(response.headers.get('content-length')), expected.length);
  assert.equal(await response.text(), method === 'HEAD' ? '' : expected.toString());
}

test('every page negotiates both representations and every static file is reachable', async () => {
  for (const file of readdirSync(dist, { recursive: true })) {
    const local = new URL(file, dist);
    if (!statSync(local).isFile()) continue;
    const url = '/' + file;
    if (file.endsWith('index.html')) {
      const route = url.slice(0, -'index.html'.length);
      await verify(route, 'text/html', 200, file);
      await verify(route, 'text/markdown', 200, route.slice(1) + 'index.md');
    }
    const response = await fetch(origin + url);
    assert.equal(response.status, 200, url);
    if (url.endsWith('.md')) assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(local), url);
  }
});

test('Accept honors q values, order, explicit exclusions, wildcards and unsupported types', async () => {
  for (const accept of ['*/*', 'text/*', 'text/html,text/markdown;q=0.4', 'text/markdown;q=0,*/*']) {
    await verify('/', accept, 200, 'index.html');
  }
  for (const accept of ['text/markdown,text/html', 'text/html;q=0.2,text/markdown;q=0.8', 'text/markdown,*/*', 'text/markdown; charset=UTF-8']) {
    await verify('/?ref=test', accept, 200, 'index.md');
  }
  for (const accept of ['application/json', 'text/markdown;q=0,text/html;q=0']) {
    const response = await fetch(origin, { headers: { accept } });
    assert.equal(response.status, 406);
    assert.equal(response.headers.get('vary'), 'Accept');
  }
  await verify('/about', 'text/markdown', 200, 'about/index.md', 'HEAD');
  await verify('/index.html', 'text/markdown', 200, 'index.md');
  const post = await fetch(origin, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
});

test('missing paths retain the 404 status and provide recovery links in either format', async () => {
  await verify('/no-such-page', 'text/markdown', 404, '404.md');
  await verify('/no-such-page', 'text/html', 404, '404.html');
  await verify('/missing.md', 'text/html', 404, '404.html');
  await verify('/notes/missing/', 'text/markdown', 404, '404.md', 'HEAD');
});
