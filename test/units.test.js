// SPDX-License-Identifier: Apache-2.0
// ES: Pruebas unitarias del redondeo, caToPes, topes de tarjetas, letras y nombre de camiseta.
// EN: Unit tests for rounding, caToPes, card caps, grades and shirt name.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCore } = require('./helpers/load');
const C = loadCore();

test('toInt32: redondeo al par / round half to even', () => {
  assert.equal(C.toInt32(0.5), 0); assert.equal(C.toInt32(1.5), 2); assert.equal(C.toInt32(2.5), 2);
  assert.equal(C.toInt32(2.4), 2); assert.equal(C.toInt32(2.6), 3);
});
test('roundTo ToEven / AwayFromZero', () => {
  assert.equal(C.roundTo(2.5, 0, 'ToEven'), 2);
  assert.equal(C.roundTo(2.5, 0, 'AwayFromZero'), 3);
  assert.equal(C.roundTo(-2.5, 0, 'AwayFromZero'), -3);
  assert.equal(C.roundTo(1.25, 1, 'ToEven'), 1.2);
});
test('addSteps suma bonus por umbral / adds bonus per threshold', () => {
  assert.equal(C.addSteps(10, 13, [[10, 1], [13, 2], [15, 4]]), 13);
});
test('caToPes: recta 54 (CA 40) .. 99 (CA 96), suelo 54', () => {
  assert.equal(C.caToPes(40), 54); assert.equal(C.caToPes(20), 54);
  assert.equal(C.caToPes(96), 99); assert.equal(C.caToPes(120), 99);
  for (const [ca, ova] of [[50, 62], [60, 70], [63, 72], [72, 80], [79, 85], [88, 93], [90, 94], [94, 97]]) assert.equal(C.caToPes(ca), ova);
});
test('cardCap: presupuesto por OVA y grupo / budget by OVA and group', () => {
  assert.equal(C.cardCap('CF', 65), 1); assert.equal(C.cardCap('CF', 75), 3); assert.equal(C.cardCap('CF', 82), 5);
  assert.equal(C.cardCap('CF', 87), 6); assert.equal(C.cardCap('CF', 95), 8);   // CF topa en 8
  assert.equal(C.cardCap('SS', 95), 10); assert.equal(C.cardCap('CB', 95), 3); assert.equal(C.cardCap('CMF', 95), 5);
  assert.equal(C.cardCap('LMF', 95), 7);
});
test('pickCards: portero solo S26 / GK only S26', () => {
  const P = { Throwing: 17, FreeKickTaking: 10, Dribbling: 8, Flair: 8, Technique: 8, Agility: 8, Passing: 8 };
  const r = C.pickCards(P, 'GK', { P01: true }, ['Tries Tricks'], 11, null, null);
  assert.deepEqual(r.cards, ['S26 GK Long Throw']);
});
test('pickCards: respeta el tope por OVA y marca descartadas / honours OVA cap, reports dropped', () => {
  const P = { Throwing: 0, FreeKickTaking: 16, Dribbling: 15, Flair: 17, Technique: 17, Agility: 15, Passing: 15 };
  const moves = ['Tries Tricks', 'Likes To Beat Opponent Repeatedly', 'Knocks Ball Past Opponent', 'Plays One-Twos', 'Curls Ball'];
  const r = C.pickCards(P, 'CMF', {}, moves, 11, null, 66);
  assert.equal(r.cards.length, 1);
  assert.ok(r.dropped.length >= 3);
});
test('grades: umbrales E<65.5 D<73.5 C<81.5 B<89.5 A / thresholds', () => {
  assert.equal(C.rvOf(65), 0); assert.equal(C.rvOf(65.5), 1); assert.equal(C.rvOf(73.5), 2);
  assert.equal(C.rvOf(81.5), 3); assert.equal(C.rvOf(89.5), 4);
});
test('computeGrades: letras de una ficha / letters of a profile', () => {
  const o = {}; for (const k of C.ABILITY_KEYS) o[k] = 70;
  o.TopSpeed = 90; o.Responsiveness = 90; o.ExplosivePower = 90; o.DribbleSpeed = 90;
  const g = C.computeGrades(o);
  assert.equal(g.technique.letter, 'D'); assert.equal(g.speed.letter, 'A'); assert.equal(g.mentality.letter, 'D');
  assert.equal(g.physical.letter, 'D');
});
test('shirtName', () => {
  assert.equal(C.shirtName('Virgil van Dijk'), 'VAN DIJK');
  assert.equal(C.shirtName('Renê Júnior'), 'RENE JR');
  assert.equal(C.shirtName('Martin Ødegaard'), 'ODEGAARD');
});
test('natLabel: gentilicio del editor / editor demonym', () => {
  assert.equal(C.natLabel('Czechia'), 'Czech'); assert.equal(C.natLabel('Ivory Coast'), 'Ivorian');
  assert.equal(C.natLabel('Atlantis'), 'Free Nationality');
});
