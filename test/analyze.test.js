// SPDX-License-Identifier: Apache-2.0
// ES: Ediciones del panel (analyze): objetivo, offsets, post, tarjetas, camiseta; catálogo de tarjetas.
// EN: Panel edits (analyze): target, offsets, post, cards, shirt; card catalogue.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./helpers/load');
const C = loadCore();
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'golden.json'), 'utf8'));
const raw = golden.find(g => g.tag === 'CMF').raw;
const line = (psd, k) => (psd.match(new RegExp('^' + k + ': (.*)$', 'm')) || [])[1];

test('catálogo: 18 P + 26 S y contiene todas las tarjetas de las reglas / catalogue holds every rule card', () => {
  assert.equal(C.CARD_P_LIST.length, 18); assert.equal(C.CARD_S_LIST.length, 26);
  const all = new Set([...C.CARD_P_LIST, ...C.CARD_S_LIST]);
  for (const [n] of [...C.MOVE_RULES, ...C.STAT_RULES]) assert.ok(all.has(n), n);
  for (const k of ['P01 Classic No.10', 'P02 Anchor Man', 'P03 Trickster', 'P04 Darting Run', 'P05 Mazing Run']) assert.ok(all.has(k), k);
});
test('target explícito cambia el OVA / explicit target changes the OVA', () => {
  const a = C.analyze(raw, { target: 75 });
  assert.ok(Math.abs(a.r.ovaSame[a.r.pos] - 75) <= 2);
});
test('offsets sin límite ±15 / offsets beyond ±15', () => {
  const a = C.analyze(raw), b = C.analyze(raw, { offsets: { Stamina: -40 } });
  assert.equal(+line(b.psd, 'Stamina'), Math.max(1, +line(a.psd, 'Stamina') - 40));
});
test('post-overrides entran al PSD / post-overrides reach the PSD', () => {
  const a = C.analyze(raw, { post: { aa: 1, da: 3, wfa: 8, wff: 2, form: 7, inj: 'C' } });
  assert.equal(line(a.psd, 'Attack Awareness'), '1'); assert.equal(line(a.psd, 'Defence Awareness'), '3');
  assert.equal(line(a.psd, 'Weak Foot Accuracy'), '8'); assert.equal(line(a.psd, 'Weak Foot Frequency'), '2');
  assert.equal(line(a.psd, 'Form'), '7'); assert.equal(line(a.psd, 'Injury Tolerance'), 'C');
});
test('tarjetas elegidas reemplazan las sugeridas; suggested se conserva / chosen cards replace suggested', () => {
  const base = C.analyze(raw), a = C.analyze(raw, { cards: ['S10 Flip Flap Skills'] });
  assert.deepEqual(a.r.suggested, base.r.cards); assert.ok(a.psd.endsWith('S10 Flip Flap Skills'));
});
test('camiseta manual / manual shirt name', () => {
  assert.equal(line(C.analyze({ ...raw, shirtName: 'ODE' }).psd, 'Shirtname'), 'ODE');
});
test('auto=false usa el factor manual / auto=false uses the manual factor', () => {
  const a = C.analyze(raw, { auto: false, g: -20 }), b = C.analyze(raw, { auto: false, g: 0 });
  assert.notEqual(a.psd, b.psd); assert.equal(a.useAuto, false);
});

test('glosario: toda tarjeta y habilidad tiene descripción ES+EN / glossary covers every card and ability', () => {
  for (const c of [...C.CARD_P_LIST, ...C.CARD_S_LIST]) { const i = C.CARD_INFO[c.slice(0, 3)]; assert.ok(i && i[0] && i[1], c); }
  for (const k of C.ABILITY_KEYS) { const i = C.SKILL_INFO[k]; assert.ok(i && i[0] && i[1], k); }
  for (const k of ['aa', 'da', 'wfa', 'wff', 'form', 'inj']) assert.ok(C.EXTRA_INFO[k][0] && C.EXTRA_INFO[k][1], k);
  for (const k of ['technique', 'speed', 'physical', 'mentality']) assert.ok(C.GRADE_INFO[k][0] && C.GRADE_INFO[k][1], k);
});
test('cardFits: disponibilidad por posición / availability by position', () => {
  assert.equal(C.cardFits('P16', 'CF'), true); assert.equal(C.cardFits('P16', 'CB'), false);
  assert.equal(C.cardFits('S26', 'GK'), true); assert.equal(C.cardFits('S01', 'GK'), false);
  assert.equal(C.cardFits('S01', 'CMF'), true); assert.equal(C.cardFits('S26', 'CMF'), false);
  assert.equal(C.cardFits('P01', 'AMF'), true); assert.equal(C.cardFits('P02', 'LWF'), false);
});
