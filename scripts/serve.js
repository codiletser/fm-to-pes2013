// SPDX-License-Identifier: Apache-2.0
// ES: Servidor local de desarrollo: /mock/<n> muestra una ficha simulada (test/fixtures/golden.json) con el bundle de dist/.
// EN: Local dev server: /mock/<n> shows a mock player page (test/fixtures/golden.json) with the dist/ bundle.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { renderMockHTML } = require('../test/helpers/mockpage');

const ROOT = path.join(__dirname, '..');
const golden = JSON.parse(fs.readFileSync(path.join(ROOT, 'test/fixtures/golden.json'), 'utf8'));
const port = +process.env.PORT || 5173;

http.createServer((req, res) => {
  // ES: Solo desarrollo: POST /save-asset/<nombre.png> con base64 guarda en assets/ (exportar iconos desde el navegador).
  // EN: Dev only: POST /save-asset/<name.png> with base64 body writes to assets/ (export icons from the browser).
  const sv = req.method === 'POST' && req.url.match(/^\/save-asset\/(icon-\d+\.png)$/);
  if (sv) { let b = ''; req.on('data', d => { b += d; }); req.on('end', () => { fs.writeFileSync(path.join(ROOT, 'assets', sv[1]), Buffer.from(b, 'base64')); res.writeHead(204, { 'access-control-allow-origin': '*' }); res.end(); }); return; }
  const m = req.url.match(/^\/mock\/(\d+)/);
  if (m && golden[+m[1]]) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(renderMockHTML(golden[+m[1]].raw)); }
  if (req.url.startsWith('/dist/')) {
    const f = path.join(ROOT, req.url.split('?')[0]);
    if (f.startsWith(path.join(ROOT, 'dist')) && fs.existsSync(f)) { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }); return fs.createReadStream(f).pipe(res); }
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(golden.map((g, i) => `<a href="/mock/${i}">${i} ${g.tag} — ${g.raw.name}</a>`).join('<br>'));
}).listen(port, () => console.log('http://localhost:' + port));
