// SPDX-License-Identifier: LicenseRef-Wild-Editor-Derived
// ES: OVA por posición (fórmula de Konami vía el editor).
//     Derivado de la lógica de PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NO está cubierto por la licencia Apache 2.0 de este repositorio; todos los derechos de la fuente original
//     corresponden a su autor. Estado: uso con crédito. Ver NOTICE.md.
// EN: OVA by position (Konami formula via the editor).
//     Derived from the logic of PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NOT covered by this repository's Apache 2.0 license; all rights in the original source belong to its author.
//     Status: used with credit. See NOTICE.md.
// Regla de oro / Golden rule: do NOT change results. Quirks of the original are intentional.

// Fuente / Source: PES 2013 Editor v2.0 by W!Ld@ (PlayerPES._5npOMKaAs)
// https://pespatchs.com/2013/01/pes-2013-editor-2-0.html
//
// OVA por posición (fórmula de Konami) / OVA by position (Konami's formula).
//
// Cómo se calcula / How it is calculated:
//   OVA = redondeo( base + Σ (habilidad − 50) × peso )
//   OVA = round( base + Σ (ability − 50) × weight )
// Cada habilidad pesa según lo importante que es en esa posición; 50 es el punto neutro: por encima suma, por debajo resta.
// Each ability weighs by how important it is in that position; 50 is the neutral point: above adds, below subtracts.
// Las posiciones con la misma fórmula comparten fila. / Positions sharing a formula share a row.

const OVA_FORMULAS =
[
  {
    positions: ["GK"],
    base: 40,
    weights:
    [
      ['BodyBalance', 0.218],
      ['Responsiveness', 0.356],
      ['ExplosivePower', 0.16],
      ['GoalKeepingSkill', 0.501]
    ]
  },
  {
    positions: ["SWP"],
    base: 25,
    weights:
    [
      ['Defence', 0.45],
      ['BodyBalance', 0.45],
      ['Stamina', 0.3],
      ['TopSpeed', 0.2],
      ['HeaderAccuracy', 0.1],
      ['Jump', 0.3]
    ]
  },
  {
    positions: ["CB"],
    base: 25,
    weights:
    [
      ['Defence', 0.48],
      ['BodyBalance', 0.44],
      ['Stamina', 0.3],
      ['Responsiveness', 0.16],
      ['TopSpeed', 0.1],
      ['Jump', 0.3]
    ]
  },
  {
    positions: ["SB", "WB", "LB", "RB"],
    base: 25,
    weights:
    [
      ['Attack', 0.15],
      ['Defence', 0.2],
      ['BodyBalance', 0.15],
      ['TopSpeed', 0.22],
      ['Stamina', 0.22],
      ['DribbleAccuracy', 0.24],
      ['DribbleSpeed', 0.24],
      ['LongPassAccuracy', 0.2],
      ['LongPassSpeed', 0.15],
      ['ExplosivePower', 0.15],
      ['Responsiveness', 0.12]
    ]
  },
  {
    positions: ["DMF"],
    base: 18,
    weights:
    [
      ['Attack', 0.1],
      ['Defence', 0.24],
      ['BodyBalance', 0.17],
      ['Stamina', 0.34],
      ['DribbleAccuracy', 0.15],
      ['DribbleSpeed', 0.15],
      ['ShortPassAccuracy', 0.2],
      ['ShortPassSpeed', 0.2],
      ['LongPassAccuracy', 0.24],
      ['LongPassSpeed', 0.24],
      ['Jump', 0.05],
      ['BallControl', 0.1]
    ]
  },
  {
    positions: ["CMF"],
    base: 16,
    weights:
    [
      ['Attack', 0.1],
      ['Defence', 0.17],
      ['BodyBalance', 0.22],
      ['Stamina', 0.34],
      ['DribbleAccuracy', 0.27],
      ['DribbleSpeed', 0.24],
      ['ShortPassAccuracy', 0.22],
      ['ShortPassSpeed', 0.2],
      ['LongPassAccuracy', 0.22],
      ['LongPassSpeed', 0.15],
      ['BallControl', 0.12]
    ]
  },
  {
    positions: ["SMF", "LMF", "RMF"],
    base: 16,
    weights:
    [
      ['Attack', 0.22],
      ['BodyBalance', 0.15],
      ['Stamina', 0.2],
      ['TopSpeed', 0.29],
      ['DribbleAccuracy', 0.2],
      ['DribbleSpeed', 0.22],
      ['ShortPassAccuracy', 0.12],
      ['ShortPassSpeed', 0.12],
      ['LongPassAccuracy', 0.24],
      ['LongPassSpeed', 0.1],
      ['BallControl', 0.05],
      ['ExplosivePower', 0.24]
    ]
  },
  {
    positions: ["AMF"],
    base: 13,
    weights:
    [
      ['Attack', 0.2],
      ['BodyBalance', 0.15],
      ['Stamina', 0.2],
      ['TopSpeed', 0.15],
      ['DribbleAccuracy', 0.24],
      ['DribbleSpeed', 0.15],
      ['ShortPassAccuracy', 0.24],
      ['ShortPassSpeed', 0.24],
      ['LongPassAccuracy', 0.1],
      ['LongPassSpeed', 0.1],
      ['BallControl', 0.27],
      ['KickingPower', 0.1]
    ]
  },
  {
    positions: ["WF", "LWF", "RWF"],
    base: 17,
    weights:
    [
      ['Attack', 0.1],
      ['BodyBalance', 0.15],
      ['Stamina', 0.1],
      ['TopSpeed', 0.22],
      ['ExplosivePower', 0.22],
      ['DribbleAccuracy', 0.22],
      ['DribbleSpeed', 0.22],
      ['ShortPassAccuracy', 0.12],
      ['ShortPassSpeed', 0.1],
      ['LongPassAccuracy', 0.15],
      ['LongPassSpeed', 0.1],
      ['KickingPower', 0.22],
      ['ShotAccuracy', 0.15]
    ]
  },
  {
    positions: ["SS"],
    base: 11,
    weights:
    [
      ['Attack', 0.12],
      ['BodyBalance', 0.1],
      ['TopSpeed', 0.2],
      ['DribbleAccuracy', 0.22],
      ['DribbleSpeed', 0.15],
      ['ShortPassAccuracy', 0.17],
      ['ShortPassSpeed', 0.17],
      ['ShotAccuracy', 0.27],
      ['BallControl', 0.2],
      ['Responsiveness', 0.1],
      ['ExplosivePower', 0.24],
      ['KickingPower', 0.2]
    ]
  },
  {
    positions: ["CF"],
    base: 11,
    weights:
    [
      ['Attack', 0.2],
      ['BodyBalance', 0.32],
      ['TopSpeed', 0.2],
      ['DribbleAccuracy', 0.17],
      ['DribbleSpeed', 0.1],
      ['ShotAccuracy', 0.22],
      ['KickingPower', 0.27],
      ['HeaderAccuracy', 0.15],
      ['Jump', 0.15],
      ['ShortPassAccuracy', 0.12],
      ['ShortPassSpeed', 0.12],
      ['BallControl', 0.12]
    ]
  }
];

// posición -> fórmula / position -> formula
const OVA_BY_POSITION = {};
for (const formula of OVA_FORMULAS)
{
  for (const position of formula.positions) OVA_BY_POSITION[position] = formula;
}

// Devuelve el OVA (entero) de una posición a partir de las habilidades PES `o`.
// Returns the (integer) OVA of a position from the PES abilities `o`.
function ovaByPos(position, o)
{
  const formula = OVA_BY_POSITION[position];
  if (!formula) throw new Error("pos");
  let value = formula.base;
  for (const [ability, weight] of formula.weights) value += (o[ability] - 50) * weight;
  return toInt32(roundTo(value, 0, 'ToEven'));
}
