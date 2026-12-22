/**
 * Minimal static server for dist/, run inside Playwright's global setup.
 * Behaves like GitHub Pages: serves dist/ under the site's base path (the root,
 * now the site is on its custom domain), maps directories to index.html and
 * falls back to 404.html. If `base` ever comes back, set BASE to match: paths
 * outside it redirect into it, so tests can keep using page.goto('/'). In-process (no child server to kill), so test runs always
 * exit promptly on every OS.
 */
import { createServer, type Server } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../dist/', import.meta.url));

/** Must match `base` in astro.config.mjs. */
export const BASE = '/';

/**
 * The CSP's `upgrade-insecure-requests` sends every request to https://.
 * Chromium and Firefox skip it for localhost, but WebKit applies it, and this
 * server is plain http, so WebKit would load no scripts or styles at all. The
 * directive is removed from served HTML only (a no-op for the other engines);
 * dist/ keeps it, and accessibility.spec.ts checks that it ships.
 */
export const forLocalHttp = (html: string) => html.replace(/upgrade-insecure-requests;\s*/g, '');

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

async function resolveFile(urlPath: string): Promise<string | null> {
  let file = normalize(join(root, decodeURIComponent(urlPath)));
  if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) return null; // no path traversal
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    return null;
  }
}

export function serveDist(port: number): Promise<Server> {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!`${url.pathname}/`.startsWith(BASE)) {
      res.writeHead(302, { location: BASE + url.pathname.slice(1) + url.search }).end();
      return;
    }
    const file = await resolveFile(url.pathname.slice(BASE.length - 1));
    const target = file ?? join(root, '404.html');
    try {
      const raw = await readFile(target);
      const body = extname(target) === '.html' ? forLocalHttp(raw.toString('utf8')) : raw;
      res.writeHead(file ? 200 : 404, {
        'content-type': types[extname(target)] ?? 'application/octet-stream',
      });
      res.end(body);
    } catch {
      res.writeHead(500).end('dist/ is missing. Run `npm run build` first.');
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, () => resolve(server));
  });
}
