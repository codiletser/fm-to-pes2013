// SPDX-License-Identifier: Apache-2.0
// ES: Falla si dist/ no coincide con lo que genera `npm run build` (para CI).
// EN: Fails if dist/ differs from what `npm run build` generates (for CI).
'use strict';
const fs = require('fs');
const path = require('path');
const { build } = require('./build');
const f = path.join(__dirname, '..', 'dist', 'fm-to-pes2013.user.js');
const norm = s => s.replace(/\r\n/g, '\n');
if (!fs.existsSync(f) || norm(fs.readFileSync(f, 'utf8')) !== norm(build())) {
  console.error('dist/ is stale: run `npm run build` and commit. / dist/ desactualizado: ejecuta `npm run build` y haz commit.');
  process.exit(1);
}
console.log('dist/ is up to date. / dist/ al día.');
