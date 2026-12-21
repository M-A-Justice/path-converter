// Optional browser preview. The desktop app never imports or starts this server.
const http = require('node:http');
const fs = require('node:fs/promises');
const { assetForUrl } = require('../desktop/assets.cjs');
const port = process.env.PORT || 8000;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};
const path = require('node:path');

http
  .createServer(async (request, response) => {
    const file =
      request.method === 'GET' ? assetForUrl('path-converter://app' + request.url) : null;
    if (!file) {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      const content = await fs.readFile(file);
      response.writeHead(200, {
        'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      });
      response.end(content);
    } catch {
      response.writeHead(404).end('Run npm run build before starting the browser preview.');
    }
  })
  .listen(port, '127.0.0.1', () =>
    console.log(`Path Converter browser preview: http://localhost:${port}`),
  );
