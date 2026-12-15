// SPDX-License-Identifier: Apache-2.0
// ES: Concatena src/ -> dist/fm-to-pes2013.user.js con la cabecera de userscript. Sin dependencias.
// EN: Concatenates src/ -> dist/fm-to-pes2013.user.js with the userscript header. No dependencies.
'use strict';
const fs = require('fs');
const path = require('path');
const { CORE, UI } = require('./manifest');

const ROOT = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');

// ES: Cabecera del userscript. / EN: Userscript header.
function header(version) {
  return `// ==UserScript==
// @name         FM → PES 2013 PSD (FMInside)
// @namespace    codiletser
// @version      ${version}
// @description  ES: Convierte un jugador de FMInside a PSD de PES 2013 (copiar/pegar al editor). EN: Converts a FMInside player to a PES 2013 PSD (copy/paste into the editor).
// @author       codiletser
// @license      Apache-2.0 (código propio / own code) — ver NOTICE para partes derivadas / see NOTICE for derived parts
// @icon         https://raw.githubusercontent.com/codiletser/fm-to-pes2013/main/assets/icon-64.png
// @homepageURL  https://github.com/codiletser/fm-to-pes2013
// @supportURL   https://github.com/codiletser/fm-to-pes2013/issues
// @match        https://fminside.net/players/*
// @match        https://www.fminside.net/players/*
// @grant        GM_setClipboard
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/codiletser/fm-to-pes2013/main/dist/fm-to-pes2013.user.js
// @downloadURL  https://raw.githubusercontent.com/codiletser/fm-to-pes2013/main/dist/fm-to-pes2013.user.js
// ==/UserScript==

/* Fan project / Proyecto de fans. No afiliado con Konami, Sports Interactive ni FMInside.
 * Fórmulas del motor: PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html), uso con crédito.
 * Engine formulas: PES 2013 Editor v2.0 by W!Ld@, used with credit. Own code: Apache-2.0. See NOTICE.md. */
`;
}

function build() {
  const parts = [...CORE, ...UI].filter(f => fs.existsSync(path.join(ROOT, f)));
  const body = parts.map(f => `// ===== ${f} =====\n${read(f)}`).join('\n');
  return `${header(pkg.version)}\n(function(){\n'use strict';\n${body}\n})();\n`;
}

if (require.main === module) {
  const out = path.join(ROOT, 'dist', 'fm-to-pes2013.user.js');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, build(), 'utf8');
  console.log('built', path.relative(ROOT, out));
}
module.exports = { build };
