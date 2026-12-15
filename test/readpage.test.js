// SPDX-License-Identifier: Apache-2.0
// ES: `readPage` con un DOM mínimo que replica los selectores de FMInside (ver docs). Ida y vuelta con `analyze`.
// EN: `readPage` against a minimal DOM replicating FMInside selectors (see docs). Round-trip through `analyze`.
// NOTA / NOTE: no es una captura real de FMInside (sitio tras Cloudflare); se sustituirá por HTML real cuando se aporte.
//              not a real FMInside capture (site is behind Cloudflare); to be replaced by real HTML once provided.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./helpers/load');
const C = loadCore();
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'golden.json'), 'utf8'));

// Elemento falso / fake element
const el = (text = '', attrs = {}, kids = {}) => ({
  textContent: text, getAttribute: k => (k in attrs ? attrs[k] : null),
  querySelector: s => kids[s] || null, querySelectorAll: s => kids[s + '*'] || [], href: attrs.href,
});
function fakeDoc(raw) {
  const rows = Object.entries(raw.attrs).filter(([, v]) => v != null)
    .map(([c, v]) => el('', { 'data-profile-stat': c }, { '.profile-stat-value': el(String(v), { 'data-profile-value': String(v) }) }));
  const lis = [['Club', raw.club], ['Age', String(raw.age)], ['Height', raw.heightCm ? raw.heightCm + ' cm' : 'Unknown'], ['Footedness', raw.foot]]
    .map(([k, v]) => el('', {}, { '.key': el(k + ':'), '.value': el(v) }));
  lis.push(el('', {}, { '.key': el('Weak foot:'), '.value': el('', {}, { '.is-filled': el('★'.repeat(raw.weakStars)) }) }));
  const positions = {}; for (const [k, v] of Object.entries(raw.posVals)) positions[k] = { value: v };
  const json = el(JSON.stringify({ roles: (raw.roles || []).map(r => ({ ...r, phase: 1 })), positions }));
  const one = {
    '.player-hero h1': el(raw.name), 'script[data-player-profile-data]': json,
    'link[rel="canonical"]': { href: 'https://fminside.net/players/9-fm-27/' + raw.id + '-x' },
    '#injury-proneness td.stat': raw.injuryProneness != null ? el(String(raw.injuryProneness)) : null,
    '.player-hidden-attributes #consistency': raw.loggedIn ? el('1') : null,
  };
  const many = {
    'tr[data-profile-stat]': rows, '#player li': lis,
    '.player-hero-eyebrow-link': [el(raw.nationality, { href: '/players/xx' }, { '.player-hero-nation-flag': el('') })],
    '.player-preferred-moves .player-preferred-move-label': (raw.moves || []).map(m => el(m)),
    '.player-hero-ratings .card': [el(String(raw.ca)), el(String(raw.pa))],
  };
  return { location: { href: '' }, querySelector: s => one[s] || null, querySelectorAll: s => many[s] || [] };
}

test('readPage devuelve null sin atributos / returns null without attributes', () => {
  assert.equal(C.readPage({ querySelectorAll: () => [], querySelector: () => null }), null);
});
for (const g of golden.slice(0, 12)) {
  test(`readPage ida y vuelta / round-trip: ${g.tag}`, () => {
    const got = C.readPage(fakeDoc(g.raw));
    assert.equal(got.name, g.raw.name); assert.equal(got.nationality, g.raw.nationality);
    assert.equal(got.age, g.raw.age); assert.equal(got.heightCm, g.raw.heightCm);
    assert.equal(got.foot === 'Either' ? 'Either' : got.foot, g.raw.foot);
    assert.equal(got.weakStars, g.raw.weakStars); assert.equal(got.ca, g.raw.ca);
    assert.deepEqual(got.moves, g.raw.moves); assert.equal(got.injuryProneness, g.raw.injuryProneness);
    assert.equal(got.loggedIn, g.raw.loggedIn);
    // Mismo PSD que con el raw original / same PSD as with the original raw
    assert.equal(C.analyze(got).psd, g.psd);
  });
}
test('readPage reescala atributos 1–100 a 1–20 / rescales 1–100 attributes to 1–20', () => {
  const raw = { ...golden[4].raw, attrs: { ...golden[4].raw.attrs, Fin: 100, Pas: 50 } };
  const got = C.readPage(fakeDoc(raw));
  assert.equal(got.attrs.Fin, 20); assert.equal(got.attrs.Pas, 10);
});
