// SPDX-License-Identifier: Apache-2.0
// ES: Carga el núcleo (src/ sin DOM) en un único ámbito, igual que el bundle, y devuelve sus exports.
// EN: Loads the core (DOM-free src/) in a single scope, like the bundle, and returns its exports.
'use strict';
const fs = require('fs');
const path = require('path');
const { CORE, CORE_EXPORTS } = require('../../scripts/manifest');

const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^﻿/, '');

function loadCore() {
  const src = CORE.map(read).join('\n') + `\nreturn {${CORE_EXPORTS.join(',')}};`;
  return new Function(src)();
}
module.exports = { loadCore, ROOT };
