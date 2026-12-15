// SPDX-License-Identifier: Apache-2.0
// ES: Regresión: el PSD de src/ debe ser IDÉNTICO byte a byte al del script original (club-pes2013 v0.1.0).
// EN: Regression: the PSD built from src/ must be byte-for-byte IDENTICAL to the original script's (club-pes2013 v0.1.0).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./helpers/load');

const C = loadCore();
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'golden.json'), 'utf8'));

for (const g of golden) {
  test(`PSD idéntico / identical PSD: ${g.tag}`, () => {
    const a = C.analyze(g.raw);
    assert.equal(a.psd, g.psd);
    assert.equal(a.target, g.target);
    assert.equal(a.r.pos, g.auto.pos);
    assert.deepEqual(a.r.cards, g.cards);
    assert.deepEqual(a.r.dropped, g.dropped);
  });
  test(`PSD sin CA / no-CA PSD: ${g.tag}`, () => {
    const raw = { ...g.raw, ca: null };
    const a = C.analyze(raw);
    assert.equal(a.psd, g.psdNoCA);
  });
}
