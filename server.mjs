import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import Negotiator from 'negotiator';
import sirv from 'sirv';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const html = 'text/html; charset=utf-8';
const markdown = 'text/markdown; charset=utf-8';

export function siteServer() {
  const assets = sirv(dist, { extensions: [] });
  const pages = new Map();

  function variants(prefix) {
    return {
      [html]: readFileSync(dist + prefix + '.html'),
      [markdown]: readFileSync(dist + prefix + '.md'),
    };
  }

  const missing = variants('404');
  for (const file of readdirSync(dist, { recursive: true })) {
    if (!file.endsWith('index.html')) continue;
    const path = '/' + file.slice(0, -'index.html'.length);
    const page = variants(file.slice(0, -'.html'.length));
    pages.set(path, page);
    pages.set(path + 'index.html', page);
    if (path !== '/') pages.set(path.slice(0, -1), page);
  }

  return createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    function respond(page, status) {
      const type = new Negotiator(req).mediaType([html, markdown]);
      res.setHeader('Vary', 'Accept');
      if (!type) return res.writeHead(406).end();
      const body = page[type];
      res.writeHead(status, { 'Content-Type': type, 'Content-Length': body.length }).end(body);
    }

    const path = req.url.split('?', 1)[0];
    const page = pages.get(path);
    if (page) return respond(page, 200);
    if (path.endsWith('.md')) res.setHeader('Content-Type', markdown);
    assets(req, res, () => respond(missing, 404));
  });
}

if (import.meta.main) {
  const host = process.env.HOST ?? '127.0.0.1';
  const port = Number(process.env.PORT ?? 4321);
  siteServer().listen(port, host, () => console.log(`Serving dist at http://${host}:${port}/`));
}
