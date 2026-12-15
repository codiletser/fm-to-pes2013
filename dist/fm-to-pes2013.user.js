// ==UserScript==
// @name         FM → PES 2013 PSD (FMInside)
// @namespace    codiletser
// @version      0.1.0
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

(function(){
'use strict';
// ===== src/engine/round.js =====
// SPDX-License-Identifier: LicenseRef-Wild-Editor-Derived
// ES: Redondeo y suma escalonada del editor (C#).
//     Derivado de la lógica de PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NO está cubierto por la licencia Apache 2.0 de este repositorio; todos los derechos de la fuente original
//     corresponden a su autor. Estado: uso con crédito. Ver NOTICE.md.
// EN: Editor rounding and stepped-sum helpers (C#).
//     Derived from the logic of PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NOT covered by this repository's Apache 2.0 license; all rights in the original source belong to its author.
//     Status: used with credit. See NOTICE.md.
// Regla de oro / Golden rule: do NOT change results. Quirks of the original are intentional.

// Redondeo "al par" (como Convert.ToInt32 de C#): un .5 exacto va al entero par (0.5 -> 0, 1.5 -> 2, 2.5 -> 2).
// Round half to even (like C#'s Convert.ToInt32): an exact .5 goes to the even integer.
function toInt32(v)
{
  const floor = Math.floor(v);
  if (Math.abs(v - floor - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(v);
}

// Math.Round(x, digits, mode) de C#. 'ToEven' = al par, 'AwayFromZero' = el .5 se aleja del cero.
// C#'s Math.Round(x, digits, mode). 'ToEven' = half to even, 'AwayFromZero' = .5 rounds away from zero.
function roundTo(x, digits, mode)
{
  const factor = Math.pow(10, digits), v = x * factor;
  if (mode === 'ToEven') return toInt32(v) / factor;
  return (v < 0 ? -Math.round(-v) : Math.round(v)) / factor;
}

// Suma escalonada: por cada umbral que `value` alcanza, suma su bonus a `x` (en orden, como el original).
// Stepped bonus: for every threshold that `value` reaches, add its bonus to `x` (in order, like the original).
function addSteps(x, value, steps)
{
  for (const [threshold, bonus] of steps)
  {
    if (value >= threshold) x += bonus;
  }
  return x;
}

// ===== src/engine/convertFM.js =====
// SPDX-License-Identifier: LicenseRef-Wild-Editor-Derived
// ES: Conversión de atributos FM → habilidades PES 2013, por posición.
//     Derivado de la lógica de PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NO está cubierto por la licencia Apache 2.0 de este repositorio; todos los derechos de la fuente original
//     corresponden a su autor. Estado: uso con crédito. Ver NOTICE.md.
// EN: FM attributes → PES 2013 abilities conversion, per position.
//     Derived from the logic of PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NOT covered by this repository's Apache 2.0 license; all rights in the original source belong to its author.
//     Status: used with credit. See NOTICE.md.
// Regla de oro / Golden rule: do NOT change results. Quirks of the original are intentional.

// Fuente / Source: PES 2013 Editor v2.0 by W!Ld@ (PlayerPES.OQcaMPbT8)
// https://pespatchs.com/2013/01/pes-2013-editor-2-0.html
//
// Conversión de atributos FM -> habilidades PES 2013. Resultado idéntico al del editor, solo cambia la forma.
// Conversion of FM attributes -> PES 2013 abilities. Same result as the editor, only the shape changes.
//
// Cómo funciona / How it works:
//  1. Cada habilidad parte de una base + atributos FM (1-20) × pesos. Ej.: attack = 15 + Creativity×0.4 + ...
//     Each ability starts from a base + FM attributes (1-20) × weights. E.g. attack = 15 + Creativity×0.4 + ...
//  2. Se suman bonus por tramos según la media de atributos afines (addSteps): a más media, más puntos.
//     Bonuses are added in steps from the mean of related attributes (addSteps): the higher the mean, the more points.
//  3. Se corrige por altura, peso, edad y valoración (CA, DefenderRating...) mezclando con una referencia: (valor + referencia) / 2.
//     Corrected by height, weight, age and rating (CA, DefenderRating...) by blending with a reference: (value + reference) / 2.
//  4. Al final cada habilidad se limita a 1-99 y se redondea.
//     At the end each ability is clamped to 1-99 and rounded.
//
// Entrada / Input : P (atributos FM, altura, peso, edad, pies, valoraciones), pos (posición registrada: "GK", "CB", "CMF"...)
// Salida / Output : out (23 habilidades PES + Weak Foot Accuracy/Frequency)

function convertFM(P, pos)
{
  const out = {};
  // Habilidades de PES 2013 en curso (sin redondear). aux6/aux17/aux23 son internas del editor y no se exportan.
  // PES 2013 abilities in progress (unrounded). aux6/aux17/aux23 are editor-internal and not exported.
  let attack = 0, defence = 0, bodyBalance = 0, stamina = 0, topSpeed = 0, aux6 = 0, responsiveness = 0, explosivePower = 0, dribbleAccuracy = 0, dribbleSpeed = 0, shortPassAccuracy = 0, shortPassSpeed = 0, longPassAccuracy = 0, longPassSpeed = 0, shotAccuracy = 0, kickingPower = 0, aux17 = 0, placeKicking = 0, swerve = 0, headerAccuracy = 0, jump = 0, ballControl = 0, aux23 = 0, tenacity = 0, teamwork = 0;
  // Resto de variables: tN son temporales del cálculo original (N = número de la variable en el editor).
  // Other variables: tN are temporaries of the original calculation (N = the variable's number in the editor).
  let goalKeeping = 50;
  let skillAvg = (P.Crossing + P.FirstTouch + P.Dribbling + P.Finishing + P.Marking + P.Passing + P.Tackling + P.Technique + P.Heading + P.LongShots + P.Composure + P.Aggression + P.Anticipation + P.OffTheBall + P.Teamwork + P.Concentration + P.Bravery + P.Creativity + P.Decisions + P.Determination + P.Influence + P.Positioning + P.Workrate + P.Flair + P.Acceleration + P.Agility + P.Stamina + P.Balance + P.Strength + P.NaturalFitness + P.Jumping + P.Pace) / 32;

  // ===== Paso 1: fórmula base de las habilidades según la posición registrada =====
  // ===== Step 1: base ability formulas by registered position =====
  // Portero / Goalkeeper
  if (pos == "GK")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 15 + P.Creativity * 0.4 + P.Positioning * 0.4 + P.Workrate * 0.4;
    if (t28 >= 13) attack += 2;
    if (skillAvg >= 13) attack += 2;
    if (P.GoalkeeperRating >= 75) attack += 5;
    attack = toInt32(roundTo(attack / 5, 2, 'AwayFromZero')) * 5;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 66 + P.Marking * 0.65 + P.Tackling * 0.65 + P.Anticipation * 0.65 + P.Positioning * 0.65;
    defence = addSteps(defence, t28, [[15, 2], [17, 2]]);
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 62 + P.Balance * 0.75 + P.Strength * 0.75 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) defence += 2;
    stamina = 45 + P.Stamina * 0.75 + P.NaturalFitness * 0.65 + P.Composure * 0.1;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    stamina = addSteps(stamina, t28, [[15, 2], [16, 2], [17, 2], [18, 1], [19, 1]]);
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 45 + P.Pace * 1.6;
    if (P.Pace >= 13) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 47 + P.Acceleration * 1.8;
    if (P.Acceleration >= 13) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    responsiveness = 60 + P.Anticipation * 0.6 + P.Decisions * 0.61 + P.Concentration * 0.59;
    t28 = (P.Anticipation + P.Decisions + P.Decisions) / 3;
    responsiveness = addSteps(responsiveness, t28, [[17, 2], [19, 2]]);
    responsiveness = (responsiveness * 1.3 + (P.GoalkeeperRating + 10) * 0.7) / 2;
    explosivePower = 66 + P.Agility * 0.9 + P.Technique * 0.1 + P.Pace * 0.1 + P.FirstTouch * 0.2;
    explosivePower = Math.max(explosivePower, 63);
    dribbleAccuracy = 17 + P.Dribbling * 5.9 + P.Technique * 0.5 + P.FirstTouch * 0.5 + P.Flair * 0.3;
    if (P.Dribbling >= 11) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 17 + P.Dribbling * 5 + P.Pace * 0.7 + P.Acceleration * 0.5 + P.Technique * 0.225 + P.Flair * 0.1;
    if (P.Dribbling >= 11) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    shortPassAccuracy = 10 + P.Passing * 2.5 + P.Technique * 0.4 + P.Creativity * 0.3 + P.Teamwork * 0.3 + P.Concentration * 0.1;
    if (P.Passing >= 12) shortPassAccuracy += 2;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassSpeed = 10 + P.Passing * 2 + P.Technique * 1.4 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    if ((P.Passing + P.Technique) / 2 >= 12) shortPassSpeed += 2;
    if (skillAvg >= 13) shortPassSpeed += 2;
    longPassAccuracy = 22 + P.Crossing * 2.6 + P.Passing * 1.8 + P.Technique * 0.2 + (P.GoalkeeperRating - 50) / 2.8;
    if ((P.Passing + P.Technique) / 2 >= 12) longPassAccuracy += 2;
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 30 + bodyBalance / 7 + P.Crossing * 2.2 + P.Passing * 1.6 + P.Technique * 0.2;
    if ((P.Passing + P.Crossing) / 2 >= 12) longPassSpeed += 2;
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 25 + P.Finishing * 2.1 + P.Creativity * 0.1 + P.LongShots * 0.1 + P.Technique * 0.1 + (P.GoalkeeperRating - 50) / 5;
    if (P.Finishing >= 10) shotAccuracy += 2;
    if (P.Finishing >= 13) shotAccuracy += 2;
    if (P.Finishing >= 15) shotAccuracy += 2;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 60 + P.LongShots * 0.75 + P.Technique * 0.5 + P.Strength * 0.3 + (P.GoalkeeperRating - 50) / 2.3;
    if ((P.LongShots + P.Technique) / 2 >= 13) kickingPower += 2;
    if (skillAvg >= 13) kickingPower += 2;
    aux17 = 25 + P.Finishing * 2 + P.LongShots * 0.1 + P.Technique * 0.65 + P.Creativity * 0.1 + (P.GoalkeeperRating - 50) / 5;
    if ((P.Finishing + P.LongShots + P.Technique) / 3 >= 10) aux17 += 2;
    if ((P.Finishing + P.LongShots + P.Technique) / 3 >= 13) aux17 += 2;
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 40 + P.FreeKickTaking * 2.2 + P.Creativity * 0.1 + P.Workrate * 0.1;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (P.FreeKickTaking >= 15) placeKicking += 2;
    if (P.FreeKickTaking >= 17) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    swerve = 37 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 2.1 + P.Technique * 0.2;
    if ((P.Crossing + P.Corners + P.FreeKickTaking) / 3 >= 13) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 25 + P.Heading * 1.4 + P.Finishing * 0.1 + P.Technique * 0.1 + (P.GoalkeeperRating - 50) / 5;
    if (P.Heading >= 16) headerAccuracy += 2;
    if (P.Heading >= 18) headerAccuracy += 2;
    if (P.Heading >= 19) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 57 + P.Jumping * 1.5 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 15 && P.Balance < 15) jump += 2;
    if (P.Jumping >= 16 && P.Balance < 15) jump += 2;
    if (P.Jumping >= 17 && P.Balance < 15) jump += 2;
    if (P.Jumping >= 18 && P.GoalkeeperRating > 70 && P.Balance < 15) jump += 1.5;
    if (P.Jumping >= 19 && P.GoalkeeperRating > 70 && P.Balance < 15) jump += 1.5;
    goalKeeping = 20 + P.GoalkeeperRating * 0.905;
    ballControl = 30 + P.Technique * 1.3 + P.FirstTouch * 0.1 + P.Flair * 0.2 + (P.GoalkeeperRating - 50) / 3;
    if (P.Technique >= 14) ballControl += 2;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 16) ballControl += 2;
    if (P.Technique >= 17) ballControl += 2;
    if (P.Technique >= 18) ballControl += 2;
    if (P.Technique >= 19) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 30 + P.Aggression * 0.9 + P.Composure * 0.7 + P.Determination * 0.7 + P.OffTheBall * 0.2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 15) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 16) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 17) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 19) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 = (aux23 + placeKicking + shotAccuracy) / 3;
    tenacity = 40 + P.Determination * 0.5 + P.Workrate * 0.5 + P.Concentration * 0.6 + P.Teamwork * 0.4 + (P.GoalkeeperRating - 50) / 3;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 15) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 16) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 17) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 18) tenacity += 2;
    if (skillAvg >= 13) tenacity += 2;
  }
  // Defensas centrales y líbero / Centre-backs and sweeper
  if (pos == "CB" || pos == "SWP")
  {
    skillAvg = (P.Crossing + P.FirstTouch + P.Dribbling + P.Finishing + P.Marking + P.Passing + P.Tackling + P.Technique + P.Heading + P.LongShots + P.Composure + P.Aggression + P.Anticipation + P.OffTheBall + P.Teamwork + P.Concentration + P.Bravery + P.Creativity + P.Decisions + P.Determination + P.Influence + P.Positioning + P.Workrate + P.Flair + P.Acceleration + P.Agility + P.Stamina + P.Balance + P.Strength + P.NaturalFitness + P.Jumping + P.Pace) / 32;
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 38 + P.FirstTouch * 0.7 + P.Finishing * 0.7 + P.OffTheBall * 0.7;
    if (t28 >= 13) attack += 2;
    if (skillAvg >= 13) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 40 + P.Marking * 0.65 + P.Tackling * 0.65 + P.Anticipation * 0.65 + P.Positioning * 0.65;
    defence = addSteps(defence, t28, [[15, 2], [17, 2]]);
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 56 + P.Balance * 0.85 + P.Strength * 0.75 + P.Determination * 0.2;
    t28 = (P.Balance + P.Strength) / 2;
    if (t28 >= 15) bodyBalance += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    if (t28 >= 17) bodyBalance += 2;
    if (skillAvg >= 13) defence += 2;
    stamina = 62 + P.Stamina * 0.65 + P.NaturalFitness * 0.45 + P.Composure * 0.15;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    stamina = addSteps(stamina, t28, [[15, 2], [17, 2]]);
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 55 + P.Pace * 1.6;
    if (P.Pace >= 13) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 50 + P.Acceleration * 1.8;
    if (P.Acceleration >= 13) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    responsiveness = 49 + P.Anticipation * 0.85 + P.Decisions * 0.85 + P.Concentration * 0.1;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[13, 2], [15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 13) responsiveness += 2;
    explosivePower = 56 + P.Agility * 0.65 + P.Technique * 0.25 + P.Pace * 0.1 + P.FirstTouch * 0.15 + P.Flair * 0.15;
    if (P.Agility >= 13) explosivePower += 2;
    if (skillAvg >= 13) explosivePower += 2;
    explosivePower = Math.max(explosivePower, 59);
    dribbleAccuracy = 57 + P.Dribbling * 1.1 + P.Technique * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.1;
    if (P.Dribbling >= 11) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 54 + P.Dribbling * 0.55 + P.Pace * 0.2 + P.Acceleration * 0.4 + P.Technique * 0.225 + P.Flair * 0.1;
    if (P.Dribbling >= 11) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    shortPassAccuracy = 53 + P.Passing * 1.1 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 12) shortPassAccuracy += 2;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassSpeed = 52 + P.Passing * 0.7 + P.Technique * 0.6 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    if ((P.Passing + P.Technique) / 2 >= 12) shortPassSpeed += 2;
    if (skillAvg >= 13) shortPassSpeed += 2;
    longPassAccuracy = 49 + P.Crossing * 1.1 + P.Passing * 1.1 + P.Technique * 0.1;
    if ((P.Passing + P.Technique) / 2 >= 12) longPassAccuracy += 2;
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 54 + P.Crossing * 0.9 + P.Passing * 0.8 + P.Technique * 0.1;
    if ((P.Passing + P.Crossing) / 2 >= 12) longPassSpeed += 2;
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 40 + P.Finishing * 2.1 + P.Creativity * 0.1 + P.LongShots * 0.1 + P.Technique * 0.1;
    if (P.Finishing >= 10) shotAccuracy += 2;
    if (P.Finishing >= 13) shotAccuracy += 2;
    if (P.Finishing >= 15) shotAccuracy += 2;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 61 + P.LongShots * 0.75 + P.Technique * 0.7 + P.Strength * 0.2;
    if ((P.LongShots + P.Technique) / 2 >= 13) kickingPower += 2;
    if (skillAvg >= 13) kickingPower += 2;
    aux17 = 47 + P.Finishing * 0.5 + P.LongShots * 0.5 + P.Technique * 0.55 + P.Creativity * 0.1;
    if ((P.Finishing + P.LongShots + P.Technique) / 3 >= 10) aux17 += 2;
    if ((P.Finishing + P.LongShots + P.Technique) / 3 >= 13) aux17 += 2;
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 40 + P.FreeKickTaking * 2.2 + P.Creativity * 0.1 + P.Workrate * 0.1;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (P.FreeKickTaking >= 15) placeKicking += 2;
    if (P.FreeKickTaking >= 17) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    swerve = 37 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 2.1 + P.Technique * 0.2;
    if ((P.Crossing + P.Corners + P.FreeKickTaking) / 3 >= 13) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 55 + P.Heading * 1.3 + P.Finishing * 0.1 + P.Technique * 0.1;
    if (P.Heading >= 16) headerAccuracy += 2;
    if (P.Heading >= 18) headerAccuracy += 2;
    if (P.Heading >= 19) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 52 + P.Jumping * 1.6 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 16) jump += 2;
    if (P.Jumping >= 17) jump += 2;
    if (P.Jumping >= 18) jump += 2;
    if (P.Jumping >= 19) jump += 2;
    if (skillAvg >= 13) jump += 2;
    ballControl = 53 + P.Technique * 1.3 + P.FirstTouch * 0.1 + P.Flair * 0.2;
    if (P.Technique >= 13) ballControl += 2;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 17) ballControl += 2;
    if (P.Technique >= 18) ballControl += 2;
    if (P.Technique >= 19) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 30 + P.Aggression * 0.9 + P.Composure * 0.7 + P.Determination * 0.7 + P.OffTheBall * 0.2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 15) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 16) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 17) aux23 += 2;
    if ((P.Aggression + P.Composure + P.Determination) / 3 >= 19) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    tenacity = 37 + P.Determination * 0.7 + P.Workrate * 0.7 + P.Concentration * 0.7 + P.Teamwork * 0.5;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 15) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 16) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 17) tenacity += 2;
    if ((P.Determination + P.Workrate + P.Concentration) / 3 >= 18) tenacity += 2;
    if (skillAvg >= 13) tenacity += 2;
    goalKeeping = 50;
    teamwork = 41 + P.Teamwork * 2 + P.Decisions * 0.3;
    if (P.Teamwork >= 14) teamwork += 2;
    if (P.Teamwork >= 15) teamwork += 2;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (skillAvg >= 13) teamwork += 2;
  }
  // Laterales / Full-backs
  if (pos == "LB" || pos == "RB")
  {
    skillAvg = (P.Crossing + P.FirstTouch + P.Dribbling + P.Finishing + P.Marking + P.Passing + P.Tackling + P.Technique + P.Heading + P.LongShots + P.Composure + P.Aggression + P.Anticipation + P.OffTheBall + P.Teamwork + P.Concentration + P.Bravery + P.Creativity + P.Decisions + P.Determination + P.Influence + P.Positioning + P.Workrate + P.Flair + P.Acceleration + P.Agility + P.Stamina + P.Balance + P.Strength + P.NaturalFitness + P.Jumping + P.Pace) / 32;
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 53 + P.FirstTouch * 0.4 + P.Finishing * 0.4 + P.OffTheBall * 0.4;
    if (t28 >= 13) attack += 2;
    if (skillAvg >= 13) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 40 + P.Marking * 0.5 + P.Tackling * 0.5 + P.Anticipation * 0.5 + P.Positioning * 0.5;
    defence = addSteps(defence, t28, [[15, 2], [18, 2]]);
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 61 + P.Balance * 0.525 + P.Strength * 0.425 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[15, 2], [17, 2]]);
    if (skillAvg >= 13) defence += 2;
    stamina = 57 + P.Stamina * 0.85 + P.NaturalFitness * 0.6 + P.Composure * 0.2;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    stamina = addSteps(stamina, t28, [[16, 2], [18, 2]]);
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 62 + P.Pace * 1.125;
    if (P.Pace >= 15) topSpeed += 2;
    if (P.Pace >= 17) topSpeed += 2;
    if (P.Pace >= 18) topSpeed += 2;
    if (P.Pace >= 19) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 54 + P.Acceleration * 1.525;
    if (P.Acceleration >= 15) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (P.Acceleration >= 18) aux6 += 2;
    if (P.Acceleration >= 19) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    responsiveness = 52 + P.Anticipation * 0.75 + P.Decisions * 0.65 + P.Concentration * 0.05;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[14, 2], [16, 2]]);
    if (skillAvg >= 13) responsiveness += 2;
    explosivePower = 58 + P.Agility * 0.75 + P.Technique * 0.25 + P.Pace * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.1;
    if (P.Agility >= 15) explosivePower += 2;
    if (skillAvg >= 13) explosivePower += 2;
    dribbleAccuracy = 62 + P.Dribbling * 0.75 + P.Technique * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.1;
    if (P.Dribbling >= 12) dribbleAccuracy += 2;
    if (P.Dribbling >= 15) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 62 + P.Dribbling * 0.5 + P.Pace * 0.1 + P.Acceleration * 0.3 + P.Technique * 0.05 + P.Flair * 0.05;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 12) dribbleSpeed += 2;
    if (t28 > 15) dribbleSpeed += 2;
    if (t28 > 17) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    shortPassAccuracy = 57 + P.Passing * 0.8 + P.Technique * 0.05 + P.Creativity * 0.05 + P.Teamwork * 0.05 + P.Concentration * 0.05;
    if (P.Passing >= 13) shortPassAccuracy += 2;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassSpeed = 52 + P.Passing * 0.6 + P.Technique * 0.6 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    if ((P.Passing + P.Technique) / 2 >= 13) shortPassSpeed += 2;
    if ((P.Passing + P.Technique) / 2 >= 15) shortPassSpeed += 2;
    if ((P.Passing + P.Technique) / 2 >= 17) shortPassSpeed += 2;
    if (skillAvg >= 13) shortPassSpeed += 2;
    longPassAccuracy = 54 + P.Crossing * 0.8 + P.Passing * 0.6 + P.Technique * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[14, 2], [16, 2], [17, 2]]);
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 51 + P.Crossing + P.Passing * 0.85 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 50 + P.Finishing * 1.2 + P.Creativity * 0.1 + P.LongShots * 0.1 + P.Technique * 0.1;
    if (P.Finishing >= 10) shotAccuracy += 2;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 64 + P.LongShots * 0.65 + P.Technique * 0.4 + P.Strength * 0.1;
    t28 = (P.LongShots + P.Technique) / 2;
    kickingPower = addSteps(kickingPower, t28, [[13, 2], [15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 13) kickingPower += 2;
    aux17 = 51 + P.Finishing * 0.35 + P.LongShots * 0.35 + P.Technique * 0.4 + P.Creativity * 0.05;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    aux17 = addSteps(aux17, t28, [[12, 2], [15, 2], [17, 2]]);
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 43 + P.FreeKickTaking * 2.2 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    swerve = 49 + P.Crossing * 0.1 + P.Corners * 0.1 + P.FreeKickTaking * 1.8 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 13) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 53 + P.Heading * 1.2 + P.Finishing * 0.1 + P.Technique * 0.1;
    if (P.Heading >= 14) headerAccuracy += 2;
    if (P.Heading >= 16) headerAccuracy += 2;
    if (P.Heading >= 18) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 58 + P.Jumping * 1.2 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 14) jump += 2;
    if (P.Jumping >= 16) jump += 2;
    if (P.Jumping >= 18) jump += 2;
    if (skillAvg >= 13) jump += 2;
    ballControl = 60 + P.Technique * 1 + P.FirstTouch * 0.05 + P.Flair * 0.15;
    if (P.Technique >= 13) ballControl += 2;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 16) ballControl += 2;
    if (P.Technique >= 17) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 45 + P.Aggression * 0.6 + P.Composure * 0.5 + P.Determination * 0.5 + P.OffTheBall * 0.1;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    aux23 = addSteps(aux23, t28, [[15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) aux23 += 2;
    tenacity = 48 + P.Determination * 0.45 + P.Workrate * 0.45 + P.Concentration * 0.45 + P.Teamwork * 0.25;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[13, 2], [14, 2], [15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) tenacity += 2;
    goalKeeping = 50;
    teamwork = 40 + P.Teamwork * 1.9 + P.Decisions * 0.25;
    if (P.Teamwork >= 15) teamwork += 2;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (P.Teamwork >= 18) teamwork += 2;
    if (P.Teamwork >= 19) teamwork += 2;
    if (skillAvg >= 13) teamwork += 2;
  }
  // Pivote defensivo / Defensive midfielder
  if (pos == "DMF")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 46 + P.FirstTouch * 0.625 + P.Finishing * 0.625 + P.OffTheBall * 0.625;
    if (t28 >= 11) attack += 2;
    if (skillAvg >= 14) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 40 + P.Marking * 0.55 + P.Tackling * 0.55 + P.Anticipation * 0.55 + P.Positioning * 0.56;
    defence = addSteps(defence, t28, [[15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 14) defence += 2;
    bodyBalance = 57 + P.Balance * 0.775 + P.Strength * 0.675 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 14) defence += 2;
    stamina = 58 + P.Stamina * 0.8 + P.NaturalFitness * 0.65 + P.Composure * 0.2;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    if (t28 >= 16) stamina += 2;
    if (skillAvg >= 14) stamina += 2;
    topSpeed = 62 + P.Pace * 1;
    if (P.Pace >= 15) topSpeed += 2;
    if (P.Pace >= 17) topSpeed += 2;
    if (P.Pace >= 19) topSpeed += 2;
    if (skillAvg >= 14) topSpeed += 2;
    aux6 = 54 + P.Acceleration * 1.5;
    if (P.Acceleration >= 15) aux6 += 2;
    if (P.Acceleration >= 19) aux6 += 2;
    if (skillAvg >= 14) aux6 += 2;
    responsiveness = 50 + P.Anticipation * 0.85 + P.Decisions * 0.85 + P.Concentration * 0.05;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 14) responsiveness += 2;
    explosivePower = 53 + P.Agility * 1.1 + P.Technique * 0.2 + P.Pace * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.1;
    if (P.Agility >= 14) explosivePower += 2;
    if (P.Agility >= 15) explosivePower += 2;
    if (P.Agility >= 16) explosivePower += 2;
    if (P.Agility >= 17) explosivePower += 2;
    if (skillAvg >= 14) explosivePower += 2;
    dribbleAccuracy = 51 + P.Dribbling * 1.8 + P.Technique * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.1;
    if (P.Dribbling >= 12) dribbleAccuracy += 2;
    if (skillAvg >= 14) dribbleAccuracy += 2;
    dribbleSpeed = 52 + P.Dribbling * 0.65 + P.Pace * 0.2 + P.Acceleration * 0.5 + P.Technique * 0.2 + P.Flair * 0.1;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 13) dribbleSpeed += 2;
    if (skillAvg >= 14) dribbleSpeed += 2;
    shortPassAccuracy = 45 + P.Passing * 1.75 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (P.Passing >= 19) shortPassAccuracy += 2;
    if (skillAvg >= 14) shortPassAccuracy += 2;
    shortPassSpeed = 52 + P.Passing * 0.89 + P.Technique * 0.85 + P.Teamwork * 0.2 + P.Acceleration * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    shortPassSpeed = addSteps(shortPassSpeed, skillAvg, [[13, 1.7], [14, 1], [15, 1]]);
    longPassAccuracy = 48 + P.Crossing * 1.05 + P.Passing * 0.95 + P.Technique * 0.15;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[14, 2], [17, 2]]);
    if (skillAvg >= 14) longPassAccuracy += 2;
    longPassSpeed = 54 + P.Crossing * 0.9 + P.Passing * 0.85 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[16, 2], [18, 2]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 45 + P.Finishing * 1.75 + P.Creativity * 0.15 + P.LongShots * 0.15 + P.Technique * 0.15;
    if (P.Finishing >= 11) shotAccuracy += 2;
    if (P.Finishing >= 14) shotAccuracy += 2;
    if (skillAvg >= 14) shotAccuracy += 2;
    kickingPower = 55 + P.LongShots * 0.9 + P.Technique * 0.7 + P.Strength * 0.2;
    t28 = (P.LongShots + P.Technique) / 2;
    kickingPower = addSteps(kickingPower, t28, [[14, 2], [15, 2], [17, 2]]);
    if (skillAvg >= 14) kickingPower += 2;
    aux17 = 38 + P.Finishing * 0.725 + P.LongShots * 0.725 + P.Technique * 0.775 + P.Creativity * 0.2;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    if (t28 >= 13) aux17 += 2;
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 38 + P.FreeKickTaking * 2.55 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 14) placeKicking += 2;
    if (skillAvg >= 14) placeKicking += 2;
    swerve = 40 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 2 + P.Technique * 0.2;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 14) swerve += 2;
    if (skillAvg >= 14) swerve += 2;
    headerAccuracy = 49 + P.Heading * 1.6 + P.Finishing * 0.15 + P.Technique * 0.15;
    if (P.Heading >= 13) headerAccuracy += 2;
    if (P.Heading >= 17) headerAccuracy += 2;
    if (skillAvg >= 14) headerAccuracy += 2;
    jump = 57 + P.Jumping * 1.3 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 14) jump += 2;
    if (P.Jumping >= 17) jump += 2;
    if (P.Jumping >= 19) jump += 2;
    if (skillAvg >= 14) jump += 2;
    ballControl = 48 + P.Technique * 1.8 + P.FirstTouch * 0.05 + P.Flair * 0.15;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 16) ballControl += 2;
    if (P.Technique >= 17) ballControl += 2;
    if (P.Technique >= 18) ballControl += 2;
    if (skillAvg >= 14) ballControl += 2;
    aux23 = 36 + P.Aggression * 0.7 + P.Composure * 0.6 + P.Determination * 0.6 + P.OffTheBall * 0.2;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    aux23 = addSteps(aux23, t28, [[16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 14) aux23 += 2;
    tenacity = 39 + P.Determination * 0.675 + P.Workrate * 0.65 + P.Concentration * 0.65 + P.Teamwork * 0.45;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[14, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 14) tenacity += 2;
    goalKeeping = 50;
    teamwork = 37 + P.Teamwork * 2.1 + P.Decisions * 0.35;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (P.Teamwork >= 18) teamwork += 2;
    if (P.Teamwork >= 19) teamwork += 2;
    if (skillAvg >= 14) teamwork += 2;
  }
  // Centrocampista / Central midfielder
  if (pos == "CMF")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 56 + P.FirstTouch * 0.375 + P.Finishing * 0.375 + P.OffTheBall * 0.375;
    attack = addSteps(attack, t28, [[13, 2], [15, 2], [17, 2]]);
    if (skillAvg >= 14) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 38 + P.Marking * 0.55 + P.Tackling * 0.55 + P.Anticipation * 0.55 + P.Positioning * 0.55;
    defence = addSteps(defence, t28, [[14, 2], [16, 2], [18, 2]]);
    if (skillAvg >= 14) defence += 2;
    bodyBalance = 57 + P.Balance * 0.7 + P.Strength * 0.6 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[14, 2], [16, 2], [18, 2]]);
    if (skillAvg >= 14) defence += 2;
    stamina = 54 + P.Stamina * 0.95 + P.NaturalFitness * 0.85 + P.Composure * 0.2;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    if (t28 >= 15) stamina += 2;
    if (skillAvg >= 14) stamina += 2;
    topSpeed = 62 + P.Pace * 1.1;
    if (P.Pace >= 14) topSpeed += 2;
    if (P.Pace >= 17) topSpeed += 2;
    if (skillAvg >= 14) topSpeed += 2;
    aux6 = 55 + P.Acceleration * 1.5;
    if (P.Acceleration >= 14) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (skillAvg >= 14) aux6 += 2;
    responsiveness = 52 + P.Anticipation * 0.8 + P.Decisions * 0.8 + P.Concentration * 0.05;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[14, 2], [16, 2]]);
    if (skillAvg >= 14) responsiveness += 2;
    explosivePower = 51 + P.Agility * 1.1 + P.Technique * 0.3 + P.Pace * 0.1 + P.FirstTouch * 0.15 + P.Flair * 0.1;
    if (P.Agility >= 14) explosivePower += 2;
    if (P.Agility >= 16) explosivePower += 2;
    if (P.Agility >= 18) explosivePower += 2;
    if (skillAvg >= 14) explosivePower += 2;
    dribbleAccuracy = 55 + P.Dribbling * 1.65 + P.Technique * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.125;
    if (P.Dribbling >= 15) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 53 + P.Dribbling * 0.6 + P.Pace * 0.2 + P.Acceleration * 0.5 + P.Technique * 0.2 + P.Flair * 0.1;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 15) dribbleSpeed += 2;
    if (skillAvg >= 14) dribbleSpeed += 2;
    shortPassAccuracy = 52 + P.Passing * 1.25 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 16) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (P.Passing >= 18) shortPassAccuracy += 2;
    if (P.Passing >= 19) shortPassAccuracy += 2;
    if (skillAvg >= 14) shortPassAccuracy += 2;
    shortPassSpeed = 52 + P.Passing * 0.89 + P.Technique * 0.85 + P.Teamwork * 0.2 + P.Acceleration * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    shortPassSpeed = addSteps(shortPassSpeed, skillAvg, [[13, 1.7], [14, 1], [15, 1]]);
    longPassAccuracy = 49 + P.Crossing * 1 + P.Passing * 0.9 + P.Technique * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 14) longPassAccuracy += 2;
    longPassSpeed = 54 + P.Crossing * 0.9 + P.Passing * 0.85 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[16, 2], [18, 2]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 49 + P.Finishing * 1.4 + P.Creativity * 0.15 + P.LongShots * 0.15 + P.Technique * 0.15;
    if (P.Finishing >= 12) shotAccuracy += 2;
    if (skillAvg >= 14) shotAccuracy += 2;
    kickingPower = 59 + P.LongShots * 0.85 + P.Technique * 0.6 + P.Strength * 0.1;
    t28 = (P.LongShots + P.Technique) / 2;
    kickingPower = addSteps(kickingPower, t28, [[14, 2], [16, 2], [18, 2]]);
    if (skillAvg >= 14) kickingPower += 2;
    aux17 = 49 + P.Finishing * 0.5 + P.LongShots * 0.5 + P.Technique * 0.55 + P.Creativity * 0.1;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    aux17 = addSteps(aux17, t28, [[13, 2], [15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 40 + P.FreeKickTaking * 2.4 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (skillAvg >= 14) placeKicking += 2;
    swerve = 42 + P.Crossing * 0.1 + P.Corners * 0.1 + P.FreeKickTaking * 2 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    swerve = addSteps(swerve, t28, [[13, 2], [17, 2]]);
    if (skillAvg >= 14) swerve += 2;
    headerAccuracy = 49 + P.Heading * 1.7 + P.Finishing * 0.15 + P.Technique * 0.15;
    if (P.Heading >= 13) headerAccuracy += 2;
    if (P.Heading >= 15) headerAccuracy += 2;
    if (skillAvg >= 14) headerAccuracy += 2;
    jump = 55 + P.Jumping * 1.6 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 13) jump += 2;
    if (P.Jumping >= 15) jump += 2;
    if (skillAvg >= 14) jump += 2;
    ballControl = 51 + P.Technique * 1.725 + P.FirstTouch * 0.05 + P.Flair * 0.15;
    if (P.Technique >= 14) ballControl += 2;
    if (P.Technique >= 16) ballControl += 2;
    if (P.Technique >= 18) ballControl += 2;
    if (skillAvg >= 14) ballControl += 2;
    aux23 = 40 + P.Aggression * 0.7 + P.Composure * 0.6 + P.Determination * 0.6 + P.OffTheBall * 0.2;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    aux23 = addSteps(aux23, t28, [[15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 14) aux23 += 2;
    tenacity = 43 + P.Determination * 0.6 + P.Workrate * 0.55 + P.Concentration * 0.55 + P.Teamwork * 0.35;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[14, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 14) tenacity += 2;
    goalKeeping = 50;
    teamwork = 34 + P.Teamwork * 2.4 + P.Decisions * 0.2;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (P.Teamwork >= 18) teamwork += 2;
    if (P.Teamwork >= 19) teamwork += 2;
    if (skillAvg >= 14) teamwork += 2;
  }
  // Bandas y extremos / Wide midfielders and wingers
  if (pos == "LMF" || pos == "LWF" || pos == "RMF" || pos == "RWF")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 55 + P.FirstTouch * 0.5 + P.Finishing * 0.55 + P.OffTheBall * 0.5;
    if (t28 >= 13) attack += 2;
    if (skillAvg >= 13) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 36 + P.Marking * 0.45 + P.Tackling * 0.45 + P.Anticipation * 0.45 + P.Positioning * 0.45;
    defence = addSteps(defence, t28, [[13, 2], [15, 2], [17, 2]]);
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 51 + P.Balance * 0.9 + P.Strength * 0.8 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    if (t28 >= 14) bodyBalance += 2;
    if (skillAvg >= 13) defence += 2;
    stamina = 60 + P.Stamina * 0.7 + P.NaturalFitness * 0.6 + P.Composure * 0.2;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    if (t28 >= 15) stamina += 2;
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 61 + P.Pace * 1.325;
    if (P.Pace >= 15) topSpeed += 2;
    if (P.Pace >= 17) topSpeed += 2;
    if (P.Pace >= 19) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 54 + P.Acceleration * 1.725;
    if (P.Acceleration >= 15) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    responsiveness = 50 + P.Anticipation * 0.85 + P.Decisions * 0.85 + P.Concentration * 0.05;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[14, 2], [16, 2]]);
    if (skillAvg >= 13) responsiveness += 2;
    explosivePower = 57 + P.Agility * 0.9 + P.Technique * 0.35 + P.Pace * 0.1 + P.FirstTouch * 0.15 + P.Flair * 0.1;
    if (P.Agility >= 15) explosivePower += 2;
    if (P.Agility >= 17) explosivePower += 2;
    if (skillAvg >= 13) explosivePower += 2;
    dribbleAccuracy = 53 + P.Dribbling * 1.45 + P.Technique * 0.15 + P.FirstTouch * 0.15 + P.Flair * 0.15;
    if (P.Dribbling >= 15) dribbleAccuracy += 2;
    if (P.Dribbling >= 17) dribbleAccuracy += 1.5;
    if (P.Dribbling >= 18) dribbleAccuracy++;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 52 + P.Dribbling * 0.8 + P.Pace * 0.2 + P.Acceleration * 0.8 + P.Technique * 0.2 + P.Flair * 0.1;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 17) dribbleSpeed += 2;
    if (t28 > 18) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    shortPassAccuracy = 46 + P.Passing * 1.6 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (P.Passing >= 18) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassSpeed = 44 + P.Passing * 0.85 + P.Technique * 0.85 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[15, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) shortPassSpeed += 2;
    longPassAccuracy = 50.5 + P.Crossing * 0.95 + P.Passing * 0.85 + P.Technique * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[15, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 51 + P.Crossing * 0.95 + P.Passing * 0.9 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 49 + P.Finishing * 1.5 + P.Creativity * 0.15 + P.LongShots * 0.15 + P.Technique * 0.15;
    if (P.Finishing >= 12) shotAccuracy += 2;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 59 + P.LongShots * 0.8 + P.Technique * 0.6 + P.Strength * 0.1;
    t28 = (P.LongShots + P.Technique) / 2;
    kickingPower = addSteps(kickingPower, t28, [[15, 2], [17, 2], [19, 2]]);
    if (skillAvg >= 13) kickingPower += 2;
    aux17 = 45 + P.Finishing * 0.6 + P.LongShots * 0.6 + P.Technique * 0.65 + P.Creativity * 0.2;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    if (t28 >= 13) aux17 += 2;
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 41 + P.FreeKickTaking * 2.4 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (P.FreeKickTaking >= 17) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    swerve = 46 + P.Crossing * 0.1 + P.Corners * 0.1 + P.FreeKickTaking * 2 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 15) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 49 + P.Heading * 1.7 + P.Finishing * 0.15 + P.Technique * 0.15;
    if (P.Heading >= 13) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 55 + P.Jumping * 1.5 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 13) jump += 2;
    if (skillAvg >= 13) jump += 2;
    ballControl = 49 + P.Technique * 1.825 + P.FirstTouch * 0.1 + P.Flair * 0.15;
    if (P.Technique >= 15) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 51 + P.Aggression * 0.6 + P.Composure * 0.5 + P.Determination * 0.5 + P.OffTheBall * 0.1;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    aux23 = addSteps(aux23, t28, [[15, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) aux23 += 2;
    tenacity = 42 + P.Determination * 0.6 + P.Workrate * 0.55 + P.Concentration * 0.55 + P.Teamwork * 0.35;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[13, 2], [15, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) tenacity += 2;
    goalKeeping = 50;
    teamwork = 38 + P.Teamwork * 2.2 + P.Decisions * 0.2;
    if (P.Teamwork >= 14) teamwork += 2;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (P.Teamwork >= 18) teamwork += 2;
    if (skillAvg >= 13) teamwork += 2;
  }
  // Mediapunta / Attacking midfielder
  if (pos == "AMF")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 53 + P.FirstTouch * 0.61 + P.Finishing * 0.63 + P.OffTheBall * 0.61;
    attack = addSteps(attack, t28, [[15, 2], [18, 2]]);
    if (skillAvg >= 13) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 33 + P.Marking * 0.55 + P.Tackling * 0.55 + P.Anticipation * 0.55 + P.Positioning * 0.55;
    if (t28 >= 13) defence += 2;
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 53 + P.Balance * 0.85 + P.Strength * 0.75 + P.Determination * 0.1;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[13, 2], [15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) defence += 2;
    stamina = 61 + P.Stamina * 0.7 + P.NaturalFitness * 0.6 + P.Composure * 0.2;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    stamina = addSteps(stamina, t28, [[14, 2], [18, 2]]);
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 57 + P.Pace * 1.525;
    if (P.Pace >= 15) topSpeed += 2;
    if (P.Pace >= 16) topSpeed += 2;
    if (P.Pace >= 17) topSpeed += 2;
    if (P.Pace >= 18) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 51 + P.Acceleration * 1.925;
    if (P.Acceleration >= 15) aux6 += 2;
    if (P.Acceleration >= 17) aux6 += 2;
    if (P.Acceleration >= 18) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    responsiveness = 52 + P.Anticipation * 0.85 + P.Decisions * 0.85 + P.Concentration * 0.05;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[14, 2], [16, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) responsiveness += 2;
    explosivePower = 50 + P.Agility * 1.35 + P.Technique * 0.35 + P.Pace * 0.1 + P.FirstTouch * 0.15 + P.Flair * 0.1;
    if (P.Agility >= 15) explosivePower += 2;
    if (P.Agility >= 17) explosivePower += 2;
    if (P.Agility >= 18) explosivePower += 2;
    if (skillAvg >= 13) explosivePower += 2;
    dribbleAccuracy = 55 + P.Dribbling * 1.65 + P.Technique * 0.1 + P.FirstTouch * 0.1 + P.Flair * 0.125;
    if (P.Dribbling >= 15) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleSpeed = 49 + P.Dribbling * 0.85 + P.Pace * 0.25 + P.Acceleration * 0.6 + P.Technique * 0.4 + P.Flair * 0.1;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 15) dribbleSpeed += 2;
    if (t28 > 17) dribbleSpeed += 2;
    if (t28 > 19) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    shortPassAccuracy = 52 + P.Passing * 1.65 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 15) shortPassAccuracy += 2;
    if (P.Passing >= 19) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassSpeed = 47 + P.Passing * 0.9 + P.Technique * 0.9 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[15, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) shortPassSpeed += 2;
    longPassAccuracy = 52 + P.Crossing * 1 + P.Passing * 0.9 + P.Technique * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[15, 2], [18, 2]]);
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 53 + P.Crossing * 0.9 + P.Passing * 0.85 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[16, 2], [18, 2]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 50 + P.Finishing * 1.7 + P.Creativity * 0.1 + P.LongShots * 0.1 + P.Technique * 0.1;
    if (P.Finishing >= 13) shotAccuracy += 2;
    if (P.Finishing >= 18) shotAccuracy += 2;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 59 + P.LongShots * 0.8 + P.Technique * 0.6 + P.Strength * 0.1;
    t28 = (P.LongShots + P.Technique) / 2;
    kickingPower = addSteps(kickingPower, t28, [[15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) kickingPower += 2;
    aux17 = 47 + P.Finishing * 0.6 + P.LongShots * 0.6 + P.Technique * 0.65 + P.Creativity * 0.25;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    aux17 = addSteps(aux17, t28, [[13, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 46 + P.FreeKickTaking * 2.275 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    swerve = 44 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 1.9 + P.Technique * 0.2;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 14) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 52 + P.Heading * 1.6 + P.Finishing * 0.1 + P.Technique * 0.1;
    if (P.Heading >= 13) headerAccuracy += 2;
    if (P.Heading >= 18) headerAccuracy += 2;
    if (P.Heading >= 19) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 54 + P.Jumping * 1.6 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 13) jump += 2;
    if (P.Jumping >= 18) jump += 2;
    if (P.Jumping >= 19) jump += 2;
    if (skillAvg >= 13) jump += 2;
    ballControl = 56 + P.Technique * 1.5 + P.FirstTouch * 0.1 + P.Flair * 0.2;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 18) ballControl += 2;
    if (P.Technique >= 19) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 53 + P.Aggression * 0.625 + P.Composure * 0.525 + P.Determination * 0.525 + P.OffTheBall * 0.125;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    if (t28 >= 14) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    tenacity = 48 + P.Determination * 0.5 + P.Workrate * 0.45 + P.Concentration * 0.45 + P.Teamwork * 0.3;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[14, 2], [15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) tenacity += 2;
    goalKeeping = 50;
    teamwork = 48 + P.Teamwork * 1.6 + P.Decisions * 0.2;
    if (P.Teamwork >= 14) teamwork += 2;
    if (P.Teamwork >= 16) teamwork += 2;
    if (P.Teamwork >= 18) teamwork += 2;
    if (P.Teamwork >= 19) teamwork += 2;
    if (skillAvg >= 13) teamwork += 2;
  }
  // Delanteros / Forwards
  if (pos == "SS" || pos == "CF")
  {
    let t28 = (P.FirstTouch + P.Finishing + P.OffTheBall) / 3;
    attack = 52 + P.FirstTouch * 0.65 + P.Finishing * 0.65 + P.OffTheBall * 0.65;
    attack = addSteps(attack, t28, [[15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) attack += 2;
    t28 = (P.Marking + P.Tackling + P.Anticipation + P.Positioning) / 4;
    defence = 17 + P.Marking * 0.55 + P.Tackling * 0.55 + P.Anticipation * 0.55 + P.Positioning * 0.55;
    defence = addSteps(defence, t28, [[11, 2], [12, 2], [13, 2], [14, 2], [15, 2]]);
    if (skillAvg >= 13) defence += 2;
    bodyBalance = 52 + P.Balance * 0.95 + P.Strength * 0.85 + P.Determination * 0.2;
    t28 = (P.Balance + P.Strength) / 2;
    bodyBalance = addSteps(bodyBalance, t28, [[15, 2], [17, 2]]);
    if (skillAvg >= 13) defence += 2;
    stamina = 57 + P.Stamina * 0.8 + P.NaturalFitness * 0.7 + P.Composure * 0.15;
    t28 = (P.Stamina + P.NaturalFitness) / 2;
    stamina = addSteps(stamina, t28, [[15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) stamina += 2;
    topSpeed = 54 + P.Pace * 1.875;
    if (P.Pace >= 16) topSpeed += 2;
    if (P.Pace >= 19) topSpeed += 2;
    if (P.Pace >= 20) topSpeed += 2;
    if (skillAvg >= 13) topSpeed += 2;
    aux6 = 51 + P.Acceleration * 2.075;
    if (P.Acceleration >= 16) aux6 += 2;
    if (P.Acceleration >= 18) aux6 += 2;
    if (skillAvg >= 13) aux6 += 2;
    aux6 = Math.min(aux6, 99);
    responsiveness = 56 + P.Anticipation * 0.85 + P.Decisions * 0.9 + P.Concentration * 0.1;
    t28 = (P.Anticipation + P.Decisions) / 2;
    responsiveness = addSteps(responsiveness, t28, [[14, 2], [18, 2]]);
    if (skillAvg >= 13) responsiveness += 2;
    explosivePower = 50 + P.Agility * 1.4 + P.Technique * 0.4 + P.Pace * 0.1 + P.FirstTouch * 0.15 + P.Flair * 0.2;
    if (P.Agility >= 15) explosivePower += 2;
    if (P.Agility >= 18) explosivePower += 2;
    if (skillAvg >= 13) explosivePower += 2;
    explosivePower = Math.min(explosivePower, 98);
    dribbleAccuracy = 51 + P.Dribbling * 1.8 + P.Technique * 0.125 + P.FirstTouch * 0.125 + P.Flair * 0.125;
    if (P.Dribbling >= 15) dribbleAccuracy += 2;
    if (skillAvg >= 13) dribbleAccuracy += 2;
    dribbleAccuracy = Math.min(dribbleAccuracy, 98);
    dribbleSpeed = 49 + P.Dribbling * 0.775 + P.Pace * 0.25 + P.Acceleration * 0.65 + P.Technique * 0.275 + P.Flair * 0.1;
    t28 = (P.Dribbling + P.Acceleration + P.Technique) / 3;
    if (t28 > 15) dribbleSpeed += 2;
    if (t28 > 17) dribbleSpeed += 2;
    if (t28 > 18) dribbleSpeed += 2;
    if (t28 > 19) dribbleSpeed += 2;
    if (skillAvg >= 13) dribbleSpeed += 2;
    dribbleSpeed = Math.min(dribbleSpeed, 98);
    shortPassAccuracy = 47 + P.Passing * 1.7 + P.Technique * 0.1 + P.Creativity * 0.1 + P.Teamwork * 0.1 + P.Concentration * 0.1;
    if (P.Passing >= 14) shortPassAccuracy += 2;
    if (P.Passing >= 16) shortPassAccuracy += 2;
    if (P.Passing >= 17) shortPassAccuracy += 2;
    if (P.Passing >= 18) shortPassAccuracy += 2;
    if (skillAvg >= 13) shortPassAccuracy += 2;
    shortPassAccuracy = Math.min(shortPassAccuracy, 98);
    shortPassSpeed = 46 + P.Passing * 0.85 + P.Technique * 0.85 + P.Teamwork * 0.1 + P.Acceleration * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[14, 2], [15, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) shortPassSpeed += 2;
    shortPassSpeed = Math.min(shortPassSpeed, 98);
    longPassAccuracy = 46 + P.Crossing * 1.1 + P.Passing * 0.9 + P.Technique * 0.1;
    t28 = (P.Passing + P.Technique) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[13, 2], [15, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) longPassAccuracy += 2;
    longPassSpeed = 47 + P.Crossing * 0.95 + P.Passing * 0.9 + P.Technique * 0.1;
    t28 = (P.Crossing + P.Passing) / 2;
    longPassSpeed = addSteps(longPassSpeed, t28, [[13, 2], [15, 2], [16, 2], [17, 2], [18, 2]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    shotAccuracy = 53 + P.Finishing * 1.7 + P.Creativity * 0.05 + P.LongShots * 0.05 + P.Technique * 0.05;
    if (P.Finishing >= 15) shotAccuracy += 2;
    if (P.Finishing >= 16) shotAccuracy++;
    if (P.Finishing >= 17) shotAccuracy++;
    if (P.Finishing >= 18) shotAccuracy++;
    if (P.Finishing >= 19) shotAccuracy++;
    if (skillAvg >= 13) shotAccuracy += 2;
    kickingPower = 58 + P.LongShots * 1.45 + P.Strength * 0.35;
    t28 = (P.LongShots + P.Strength) / 2;
    kickingPower = addSteps(kickingPower, t28, [[16, 2], [19, 2]]);
    kickingPower = addSteps(kickingPower, skillAvg, [[13, 1], [14, 1]]);
    aux17 = 55 + P.Finishing * 0.625 + P.LongShots * 0.5 + P.Technique * 0.65 + P.Creativity * 0.15;
    t28 = (P.Finishing + P.LongShots + P.Technique) / 3;
    aux17 = addSteps(aux17, t28, [[16, 2], [19, 2]]);
    if (skillAvg >= 13) aux17 += 2;
    placeKicking = 46 + P.FreeKickTaking * 2 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 13) placeKicking += 2;
    if (P.FreeKickTaking >= 15) placeKicking += 2;
    if (P.FreeKickTaking >= 16) placeKicking += 2;
    if (P.FreeKickTaking >= 17) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    placeKicking = Math.min(placeKicking, 98);
    swerve = 40 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 2.1 + P.Technique * 0.2;
    t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 15) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    headerAccuracy = 47 + P.Heading * 1.9 + P.Finishing * 0.15 + P.Technique * 0.15;
    if (P.Heading >= 15) headerAccuracy += 2;
    if (P.Heading >= 17) headerAccuracy += 2;
    if (P.Heading >= 19) headerAccuracy += 2;
    if (skillAvg >= 13) headerAccuracy += 2;
    jump = 53 + P.Jumping * 1.8 + P.Balance * 0.1 + P.Determination * 0.1;
    if (P.Jumping >= 14) jump += 2;
    if (P.Jumping >= 19) jump += 2;
    if (skillAvg >= 13) jump += 2;
    ballControl = 50 + P.Technique * 1.85 + P.FirstTouch * 0.125 + P.Flair * 0.2;
    if (P.Technique >= 15) ballControl += 2;
    if (P.Technique >= 19) ballControl += 2;
    if (skillAvg >= 13) ballControl += 2;
    aux23 = 57 + P.Aggression * 0.625 + P.Composure * 0.525 + P.Determination * 0.525 + P.OffTheBall * 0.125;
    t28 = (P.Aggression + P.Composure + P.Determination) / 3;
    aux23 = addSteps(aux23, t28, [[15, 2], [19, 2]]);
    if (skillAvg >= 13) aux23 += 2;
    tenacity = 46 + P.Determination * 0.55 + P.Workrate * 0.5 + P.Concentration * 0.5 + P.Teamwork * 0.35;
    t28 = (P.Determination + P.Workrate + P.Concentration) / 3;
    tenacity = addSteps(tenacity, t28, [[15, 2], [16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 13) tenacity += 2;
    goalKeeping = 50;
    teamwork = 49 + P.Teamwork * 1.7 + P.Decisions * 0.25;
    if (P.Teamwork >= 13) teamwork += 2;
    if (P.Teamwork >= 15) teamwork += 2;
    if (P.Teamwork >= 17) teamwork += 2;
    if (P.Teamwork >= 19) teamwork += 2;
    if (skillAvg >= 13) teamwork += 2;
  }

  // ===== Paso 2: ajustes por altura, peso y rasgos físicos =====
  // ===== Step 2: adjustments for height, weight and physique =====
  // Referencia de defensa a partir de la valoración de defensa de FM: DefenderRating/5 + 62. Luego se mezcla: defence = (defence + t29) / 2.
  // Defence reference from FM's defender rating: DefenderRating/5 + 62. Later blended: defence = (defence + t29) / 2.
  let t29 = 1 * (P.DefenderRating / 5) + 62;
  // Referencia de ataque a partir de la habilidad actual (CA): 57/20 × (CA+10)/10; cada posición le suma su propio extra y se mezcla con attack.
  // Attack reference from current ability (CA): 57/20 × (CA+10)/10; each position adds its own extra and blends it with attack.
  let t30 = 57;
  t30 /= 20;
  t30 *= (P.CurrentAbility + 10) / 10;
  // Corrección por altura y peso (solo si se conocen) / Height and weight correction (only when known)
  if (P.Height != 0 && P.Weight != 0)
  {
    let height = P.Height;
    let weight = P.Weight;
    // Índice de complexión: (altura − 100 + peso) / 2. bodyBalance pesa 70% de este índice y 30% su valor previo (bodyBalance×1.3 + t31×0.7)/2.
    // Build index: (height − 100 + weight) / 2. bodyBalance takes 70% of this index (bodyBalance×1.3 + t31×0.7)/2.
    let t31 = (height - 100 + weight) / 2;
    bodyBalance = (bodyBalance * 1.3 + t31 * 0.7) / 2;
    if (pos != "GK")
    {
      // Más bajo = más explosivo: referencia 260 − altura, mezclada con explosivePower (solo jugadores de campo).
      // Shorter = more explosive: reference 260 − height, blended with explosivePower (outfield players only).
      let t32 = 180 - height + 80;
      explosivePower = (explosivePower * 1.3 + t32 * 0.7) / 2;
    }
    // La fuerza de tiro se apoya en el equilibrio corporal ya corregido; los pases largos y cortos dependen de la altura.
    // Kicking power leans on the already corrected body balance; short and long pass speed depend on height.
    kickingPower = (kickingPower * 1.25 + bodyBalance * 0.75) / 2;
    shortPassSpeed = (shortPassSpeed * 1.5 + (P.Height - 100) * 0.5) / 2;
    longPassSpeed = (longPassSpeed * 1.7 + (P.Height - 100) * 0.3) / 2;
    // Velocidad punta: se compara el físico del jugador (peso/altura frente a una referencia de 83) y la edad; se limita entre 66 y 99 y se mezcla (valor + referencia) / 2.
    // Top speed: the player's physique (weight/height against a reference of 83) and age are compared; clamped to 66-99 and blended (value + reference) / 2.
    let t33 = 83 / t31;
    let t34 = height - 100 - weight;
    let t35 = (topSpeed + t34 + 183 - height) * t33;
    t35 = Math.min(t35, 99);
    t35 = Math.max(t35, 66);
    t35 = (t35 + (topSpeed - P.Age / 2)) / 2;
    let t36 = (aux6 + t34 + 183 - height) * ((t33 + 1) / 2);
    if (t36 > 99)
    {
      if (P.Age > 25) t36 = 97;
      else t36 = ((!(P.Age <= 24) || !(t36 >= 100)) ? ((t36 + 97) / 2) : ((t36 + 100) / 2));
    }
    t36 = Math.max(t36, 66);
    t36 = ((!(P.Age > 25)) ? ((t36 + (aux6 - 11)) / 2) : ((t36 + (aux6 - P.Age / 2)) / 2));
    aux6 = (aux6 + t36) / 2;
    topSpeed = (topSpeed + t35) / 2;
    if (pos == "GK")
    {
      // Salto del portero: los porteros bajos suman salto (hasta +t37/1.6) y los muy altos con salto alto lo reducen.
      // Goalkeeper jump: short keepers gain jump (up to +t37/1.6) and very tall keepers with high jump lose some.
      let t37 = 187 - height;
      if (jump > 95)
      {
        if (height > 189) jump -= 5;
      }
      else jump += t37 / 1.6;
      if (jump > 90 && P.GoalkeeperRating < 74)
      {
        if (height > 180)
        {
          t37 = 180 - height;
          jump += t37 / 1.8;
        }
      }
      else if (jump > 90 && ((height >= 190) & (P.GoalkeeperRating >= 74)))
      {
        t37 = (jump + 90) / height;
        jump *= t37;
      }
      else if (jump < 81.2 && height < 183) jump += 3.1;
    }
  }
  // Jugadores de campo: salto, cabeceo y balón parado / Outfield players: jump, heading and set pieces
  if (pos != "GK")
  {
    if (P.Height > 187)
    {
      let t38 = 20;
      t38 /= 215;
      t38 *= P.Height;
      t38 = 20 - t38;
      jump = 2 * ((P.Jumping + t38) / 2) + 55;
    }
    if (P.Height != 0 && P.Weight != 0)
    {
      let height2 = P.Height;
      let weight2 = P.Weight;
      let t39 = (height2 - 100 + weight2) / 2;
      if (skillAvg <= 12.1) headerAccuracy = (headerAccuracy + t39) / 2;
    }
    placeKicking = 50 + P.FreeKickTaking * 2 + P.Creativity * 0.1 + P.Workrate * 0.05;
    if (P.FreeKickTaking >= 16) placeKicking += 2;
    if (P.FreeKickTaking >= 17) placeKicking += 2;
    if (skillAvg >= 13) placeKicking += 2;
    placeKicking = Math.min(placeKicking, 98);
    if (P.FreeKickTaking > 16 && placeKicking <= 80) placeKicking++;
    if (P.FreeKickTaking > 17 && placeKicking <= 85) placeKicking++;
    if (P.FreeKickTaking >= 18 && placeKicking <= 90)
    {
      placeKicking++;
      if (swerve < 85) swerve += 2;
    }
    if (P.FreeKickTaking >= 19 && placeKicking <= 95) placeKicking += 2;
    swerve = 40 + P.Crossing * 0.2 + P.Corners * 0.2 + P.FreeKickTaking * 2.1 + P.Technique * 0.2;
    let t28 = (P.Crossing + P.Corners + P.FreeKickTaking) / 3;
    if (t28 >= 15) swerve += 2;
    if (skillAvg >= 13) swerve += 2;
    // Referencia de reacción: base 60 + Anticipation, Decisions y Concentration, más bonus por tramos; responsiveness = (responsiveness + t40) / 2.
    // Responsiveness reference: base 60 + Anticipation, Decisions and Concentration, plus stepped bonuses; responsiveness = (responsiveness + t40) / 2.
    let t40 = 60 + P.Anticipation * 0.46 + P.Decisions * 0.31 + P.Concentration * 0.46;
    t28 = (P.Anticipation + P.Decisions + P.Concentration) / 3;
    t40 = addSteps(t40, t28, [[13, 2.5], [14, 2.5], [15, 2], [16, 2], [17, 1.5], [18, 1.5]]);
    if (skillAvg >= 13) t40 += 2;
    responsiveness = (responsiveness + t40) / 2;
    ballControl = 53.5 + P.Technique * 1.5 + P.FirstTouch * 0.1 + P.Flair * 0.2;
    if (P.Technique >= 16) ballControl += 1.5;
    if (P.Technique >= 17) ballControl += 1.5;
    if (P.Technique >= 18) ballControl++;
    if (P.Technique >= 19) ballControl++;
    ballControl = addSteps(ballControl, skillAvg, [[12, 1.5], [13, 1.3], [14, 1.1], [15, 1]]);
  }
  teamwork += 3;
  if (pos == "GK")
  {
    t29 *= 1.2;
    defence = (defence + t29) / 2;
    if (jump > 90 && P.Height >= 190 && P.GoalkeeperRating < 70) jump *= 0.9;
    else if (jump > 90 && P.Height >= 190 && P.GoalkeeperRating >= 70) jump *= 0.97;
    else if (jump < 91 && P.Height < 185 && P.GoalkeeperRating >= 77) jump *= 1.04;
    else if (jump < 70 && P.Height <= 185 && P.GoalkeeperRating >= 61) jump *= 1.12;
    else if (jump > 90 && P.Height > 185 && P.Height < 190 && P.GoalkeeperRating < 70) jump *= 0.92;
    if (P.Height != 0 && P.Weight != 0)
    {
      let height3 = P.Height;
      let weight3 = P.Weight;
      let t41 = (height3 - 100 + weight3) / 2;
      let t42 = 80 - t41;
      explosivePower += t42 * 0.5;
    }
    if (teamwork >= 63) teamwork -= 9;
    if (dribbleAccuracy > 75) dribbleAccuracy *= 0.75;
    if (dribbleSpeed > 75) dribbleSpeed *= 0.75;
    if (shortPassAccuracy > 75) shortPassAccuracy *= 0.75;
    if (shortPassSpeed > 75) shortPassSpeed *= 0.75;
  }
  if (pos == "CB" || pos == "SWP")
  {
    t29 *= 1.1;
    if (skillAvg > 12) defence *= 1.02;
    if (skillAvg > 13) defence *= 1.02;
    if (P.Age > 31) defence++;
    if (P.Age > 32) defence *= 1.01;
    if (P.Age > 33) defence *= 1.01;
    if (P.Age > 34) defence *= 1.01;
  }
  if (pos == "SWP")
  {
    attack *= 0.97;
    defence *= 1.03;
    responsiveness *= 1.05;
    longPassAccuracy *= 1.03;
    longPassSpeed *= 1.03;
    shortPassSpeed *= 1.03;
    t30 += 13;
    t30 *= 0.97;
    t30 = Math.max(t30, 50);
    attack = (t30 + attack) / 2;
    defence = (defence + t29) / 2;
    if (teamwork >= 64) teamwork *= 0.92;
    aux23 = 54 + P.Aggression * 0.35 + P.Composure * 0.5 + P.Determination * 0.35 + P.OffTheBall * 0.7;
    let t28 = (P.Aggression + P.OffTheBall) / 2;
    aux23 = addSteps(aux23, t28, [[15, 1], [18, 1]]);
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.85;
  }
  if (pos == "CB")
  {
    t30 += 14;
    t30 = Math.max(t30, 53);
    attack = (t30 + attack) / 2;
    defence = (defence + t29) / 2;
    if (teamwork >= 63) teamwork *= 0.92;
    aux23 = 54 + P.Aggression * 0.35 + P.Composure * 0.5 + P.Determination * 0.35 + P.OffTheBall * 0.7;
    let t28 = (P.Aggression + P.OffTheBall) / 2;
    aux23 = addSteps(aux23, t28, [[15, 1], [18, 1]]);
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.875;
  }
  if (pos == "LB" || pos == "RB")
  {
    stamina *= 1.04;
    bodyBalance *= 1.04;
    defence *= 1.03;
    if (P.Age > 31) defence *= 1.01;
    if (P.Age > 32) defence *= 1.01;
    if (P.Age > 33) defence *= 1.01;
    if (P.Age > 34) defence *= 1.01;
    if (teamwork >= 67) teamwork *= 0.93;
    t30 += 26;
    attack = (t30 + attack) / 2;
    defence = (defence + t29) / 2;
    aux23 = 60 + P.Aggression * 0.15 + P.Composure * 0.45 + P.Determination * 0.15 + P.OffTheBall * 0.9;
    if (P.OffTheBall > 16) aux23 += 2;
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.93;
  }
  if (pos == "WB")
  {
    attack *= 1.04;
    defence *= 0.96;
    topSpeed *= 1.03;
    dribbleSpeed *= 1.02;
    aux6 *= 1.02;
    if (teamwork >= 66) teamwork *= 0.94;
    t30 += 30;
    attack = (t30 + attack) / 2;
    defence = (defence + t29) / 2;
    aux23 = 60 + P.Aggression * 0.15 + P.Composure * 0.45 + P.Determination * 0.15 + P.OffTheBall * 0.9;
    if (P.OffTheBall > 16) aux23 += 2;
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.95;
  }
  if (pos == "DMF")
  {
    t30 += 22;
    attack = (t30 + attack) / 2;
    t29 *= 1.065;
    defence = (defence + t29) / 2;
    aux23 = 54 + P.Aggression * 0.35 + P.Composure * 0.5 + P.Determination * 0.35 + P.OffTheBall * 0.7;
    let t28 = (P.Aggression + P.OffTheBall) / 2;
    aux23 = addSteps(aux23, t28, [[15, 1], [18, 1]]);
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.91;
  }
  if (pos == "LMF" || pos == "RMF")
  {
    bodyBalance *= 1.01;
    if (P.Age < 27)
    {
      topSpeed *= 1.023;
      aux6 *= 1.03;
    }
    kickingPower += 3;
    stamina++;
    t30 += 36;
    t30 *= 0.95;
    attack = (t30 * 0.65 + attack * 1.35) / 2;
    aux23 = 60 + P.Aggression * 0.15 + P.Composure * 0.45 + P.Determination * 0.15 + P.OffTheBall * 0.9;
    if (P.OffTheBall > 16) aux23 += 2;
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 -= 14;
    aux23 *= 1.163;
  }
  if (pos == "CMF")
  {
    dribbleSpeed *= 1.01;
    defence *= 1.023;
    defence = (defence + t29) / 2;
    t30 += 33;
    t30 *= 0.95;
    attack = (t30 * 0.65 + attack * 1.35) / 2;
    aux23 = 54 + P.Aggression * 0.55 + P.Composure * 0.4 + P.Determination * 0.35 + P.OffTheBall * 0.6;
    let t28 = (P.Aggression + P.OffTheBall) / 2;
    aux23 = addSteps(aux23, t28, [[15, 1], [18, 1]]);
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.925;
  }
  if (pos == "AMF")
  {
    if (P.Age < 27)
    {
      topSpeed *= 1.017;
      aux6 *= 1.025;
    }
    t30 += 75;
    t30 *= 0.66;
    attack = (t30 + attack) / 2;
    aux23 = 56 + P.Aggression * 0.35 + P.Composure * 0.5 + P.Determination * 0.35 + P.OffTheBall * 0.7;
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
    aux23 *= 0.95;
  }
  if (pos == "LWF" || pos == "RWF" || pos == "SS" || pos == "CF")
  {
    topSpeed -= 5;
    topSpeed += P.AttackerFast / 10;
    if (bodyBalance <= 65 && skillAvg > 10.5 && P.Age < 28) aux6 += P.AttackerFast / 50;
    if (bodyBalance < 71 && skillAvg > 10.5 && P.Age < 28) aux6 += P.AttackerFast / 50;
    if (bodyBalance < 75 && skillAvg > 10.5 && P.Age < 28) aux6 += P.AttackerFast / 50;
    if (P.Age < 18) aux6 += P.AttackerFast / 20;
    aux23 = 62 + P.Aggression * 0.15 + P.Composure * 0.45 + P.Determination * 0.15 + P.OffTheBall * 0.9;
    if (P.OffTheBall > 18) aux23 += 2;
    if (skillAvg >= 13) aux23 += 2;
  }
  if (pos == "LWF" || pos == "RWF")
  {
    attack *= 1.04;
    defence *= 0.95;
    if (P.Age < 27) topSpeed *= 1.02;
    responsiveness *= 1.02;
    explosivePower *= 1.04;
    dribbleSpeed *= 1.01;
    shortPassAccuracy *= 1.02;
    shortPassSpeed *= 1.02;
    aux17 *= 1.02;
    swerve *= 1.02;
    aux23 -= 14;
    aux23 *= 1.163;
    if (teamwork >= 65) teamwork *= 0.96;
    t30 += 37;
    attack = (t30 + attack) / 2;
  }
  if (pos == "SS")
  {
    defence = P.DefenderRating / 4.5 + (P.Workrate + P.Teamwork + P.Influence + P.Stamina) * 0.75;
    bodyBalance *= 1.02;
    stamina *= 1.03;
    aux6 *= 0.97;
    responsiveness *= 0.98;
    explosivePower *= 1.02;
    dribbleAccuracy *= 1.02;
    dribbleSpeed *= 1.02;
    shortPassSpeed *= 1.025;
    kickingPower *= 1.03;
    aux17 *= 0.97;
    swerve *= 0.99;
    headerAccuracy *= 0.98;
    jump *= 0.97;
    aux23 -= 14;
    aux23 *= 1.163;
    if (teamwork >= 63) teamwork *= 0.97;
    t30 += 38.5;
    attack = (t30 + attack) / 2;
  }
  if (pos == "CF")
  {
    attack += (P.AttackerTarget + P.AttackerFast) / 30 - 2;
    t30 += 40;
    attack = (t30 + attack) / 2;
    defence = 8 + (P.Workrate + P.Teamwork + P.Stamina) * 0.85;
  }

  // ===== Pie débil: precisión = 0.4 × la habilidad del pie malo (1-8); frecuencia = precisión × control de balón / 90 (portero: / 57) =====
  // ===== Weak foot: accuracy = 0.4 × the weaker foot rating (1-8); frequency = accuracy × ball control / 90 (goalkeeper: / 57) =====
  let weakFootAccuracy = ((!(P.StrongerFoot == "Right") && !(P.StrongerFoot == "Right Only")) ? (0.4 * P.RightFoot) : (0.4 * P.LeftFoot));
  let weakFootFrequency = ((!(pos == "GK")) ? (ballControl / 90 * weakFootAccuracy) : (ballControl / 57 * weakFootAccuracy));
  weakFootFrequency = Math.min(weakFootFrequency, 8);
  weakFootAccuracy = Math.max(weakFootAccuracy, 1);
  weakFootFrequency = Math.max(weakFootFrequency, 1);
  out.WeakFootAccuracy = toInt32(weakFootAccuracy);
  out.WeakFootFrequency = toInt32(weakFootFrequency);

  // ===== Paso 4: última pasada de fórmulas por habilidad (cabeceo, tenacidad, trabajo en equipo…) =====
  // ===== Step 4: last pass of per-ability formulas (heading, tenacity, teamwork…) =====
  if (pos != "GK")
  {
    headerAccuracy = 49 + P.Heading * 1.25 + P.Anticipation * 0.25 + bodyBalance / 25 + P.Bravery * 0.25 + P.Positioning * 0.25;
    let t28 = (P.Heading + P.Bravery + P.Anticipation) / 3;
    headerAccuracy = addSteps(headerAccuracy, t28, [[14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    headerAccuracy = addSteps(headerAccuracy, skillAvg, [[13, 1], [14, 1]]);
    shortPassAccuracy = 50 + P.Passing * 0.8 + P.Flair * 0.25 + P.Technique * 0.2 + P.Creativity * 0.3 + P.Teamwork * 0.2 + P.Anticipation * 0.05 + P.Decisions * 0.05;
    if (P.Passing >= 13) shortPassAccuracy += 1.5;
    if (P.Passing >= 14) shortPassAccuracy += 1.5;
    if (P.Passing >= 15) shortPassAccuracy += 1.5;
    if (P.Passing >= 16) shortPassAccuracy += 1.5;
    if (P.Passing >= 17) shortPassAccuracy += 1.5;
    if (P.Passing >= 18) shortPassAccuracy += 1.5;
    if (P.Passing >= 19) shortPassAccuracy += 1.5;
    shortPassSpeed = 52 + P.Passing * 0.99 + P.Creativity * 0.85 + P.Teamwork * 0.2;
    t28 = (P.Passing + P.Creativity + P.Influence) / 3;
    shortPassSpeed = addSteps(shortPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    shortPassSpeed = addSteps(shortPassSpeed, skillAvg, [[13, 1.7], [14, 1], [15, 1]]);
    longPassAccuracy = 50 + P.Crossing * 1.65 + P.Passing * 0.2 + P.Flair * 0.05 + P.Technique * 0.05 + P.Creativity * 0.1 + P.Teamwork * 0.05 + P.Concentration * 0.05 + P.Anticipation * 0.05 + P.Decisions * 0.05;
    t28 = (P.Crossing + P.Corners) / 2;
    longPassAccuracy = addSteps(longPassAccuracy, t28, [[16, 2], [17, 2], [18, 2], [19, 2]]);
    if (skillAvg >= 14) longPassAccuracy += 2;
    longPassSpeed = 52 + P.Crossing * 0.95 + P.Corners * 0.45 + P.Creativity * 0.5 + P.Teamwork * 0.2;
    t28 = (P.Crossing + P.Corners + P.Creativity + P.Influence) / 4;
    longPassSpeed = addSteps(longPassSpeed, t28, [[15, 2], [17, 2], [18, 1], [19, 1]]);
    if (skillAvg >= 13) longPassSpeed += 2;
    if (P.Height > 0)
    {
      shortPassSpeed = (shortPassSpeed * 1.5 + (P.Height - 100) * 0.5) / 2;
      longPassSpeed = (longPassSpeed * 1.5 + (P.Height - 100) * 0.5) / 2;
    }
    else
    {
      shortPassSpeed = (shortPassSpeed * 1.5 + bodyBalance * 0.5) / 2;
      longPassSpeed = (longPassSpeed * 1.5 + bodyBalance * 0.5) / 2;
    }
    dribbleAccuracy = 52 + P.Dribbling * 1.55 + P.Technique * 0.3 + P.FirstTouch * 0.2;
    if (P.Dribbling >= 14) dribbleAccuracy++;
    if (P.Dribbling >= 15) dribbleAccuracy++;
    if (P.Dribbling >= 16) dribbleAccuracy++;
    if (P.Dribbling >= 17) dribbleAccuracy++;
    if (P.Dribbling >= 18) dribbleAccuracy++;
    dribbleAccuracy = addSteps(dribbleAccuracy, skillAvg, [[11, 1], [12, 1]]);
    shotAccuracy = 40 + P.Finishing * 1.45 + P.Anticipation * 0.2 + P.Decisions * 0.2 + P.OffTheBall * 0.45 + P.Technique * 0.2;
    t28 = (P.Finishing + P.Anticipation + P.Decisions + P.OffTheBall + P.Technique) / 5;
    shotAccuracy = addSteps(shotAccuracy, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    shotAccuracy = addSteps(shotAccuracy, skillAvg, [[12, 1], [13, 1], [14, 1]]);
    placeKicking = 45 + P.FreeKickTaking * 2 + P.Crossing * 0.3 + P.LongShots * 0.2 + P.Creativity * 0.15;
    t28 = (2.1 * P.FreeKickTaking + 0.6 * P.Crossing + 0.6 * P.LongShots + 0.6 * P.Creativity) / 4;
    placeKicking = addSteps(placeKicking, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    swerve = 45 + P.Crossing * 1.25 + P.FreeKickTaking * 0.35 + P.Technique * 0.65 + P.Creativity * 0.35;
    t28 = (1.8 * P.Crossing + 0.6 * P.FreeKickTaking + 0.6 * P.Technique + 0.9 * P.Creativity) / 4;
    swerve = addSteps(swerve, t28, [[14, 1], [15, 1], [16, 1], [17, 1], [18, 1]]);
    ballControl = 40 + P.Technique * 0.75 + P.FirstTouch * 0.75 + P.Flair * 0.75 + P.Dribbling * 0.75;
    let t45 = ((P.Composure > P.OffTheBall) ? P.Composure : P.OffTheBall);
    responsiveness = 45 + P.Anticipation * 1 + P.Determination * 0.6 + t45 * 0.8;
    t28 = (P.Anticipation + P.Determination + t45 + P.Concentration + P.Decisions) / 5;
    responsiveness = addSteps(responsiveness, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    if (P.Height != 0 && P.Weight != 0)
    {
      explosivePower = 46 + P.Agility * 0.8 + P.Acceleration * 0.8 + P.Flair * 0.8;
      t28 = (P.Agility + P.Acceleration + P.Flair) / 3;
      explosivePower = addSteps(explosivePower, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
      let t46 = 180 - P.Height + 80;
      let t47 = ((t46 > explosivePower) ? t46 : explosivePower);
      let t48 = ((t46 < explosivePower) ? t46 : explosivePower);
      explosivePower = (t47 * 1.3 + t48 * 0.7) / 2;
    }
    dribbleSpeed = 40 + P.Dribbling * 0.9 + P.Pace * 0.6 + P.Acceleration * 0.6 + P.FirstTouch * 0.6;
    t28 = (P.Dribbling + P.Acceleration + P.FirstTouch) / 3;
    dribbleSpeed = addSteps(dribbleSpeed, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    topSpeed = 40 + P.Pace * 2 + P.Acceleration * 0.7;
    t28 = (P.Pace * 1.3 + P.Acceleration * 0.7) / 2;
    topSpeed = addSteps(topSpeed, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    let t49 = 180 - P.Height + 80;
    if (P.Height == 0) t49 = 180 - (100 + bodyBalance) + 80;
    topSpeed = (t49 + topSpeed * 4) / 5;
    bodyBalance = 45 + P.Strength * 1.5 + P.Balance * 0.5 + P.Bravery * 0.5;
    t28 = (P.Strength * 1.4 + P.Balance * 0.8 + P.Bravery * 0.8) / 3;
    bodyBalance = addSteps(bodyBalance, t28, [[14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    if (P.Height != 0 && P.Weight != 0)
    {
      let height4 = P.Height;
      let weight4 = P.Weight;
      let t50 = (height4 - 100 + weight4) / 2;
      bodyBalance = (t50 + bodyBalance * 2) / 3;
    }
    stamina = 56 + P.Stamina * 1.1 + P.NaturalFitness * 0.2 + P.Workrate * 0.4 + P.Teamwork * 0.2;
    t28 = (P.Stamina + P.NaturalFitness + P.Workrate + P.Teamwork) / 4;
    stamina = addSteps(stamina, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    kickingPower = 54 + P.LongShots * 1.95 + P.Concentration * 0.25 + P.Bravery * 0.3;
    t28 = (P.LongShots + P.Balance + P.Strength) / 3;
    kickingPower = addSteps(kickingPower, t28, [[13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    if (P.Height != 0 && P.Weight != 0)
    {
      let height5 = P.Height;
      let weight5 = P.Weight;
      let t51 = (height5 - 100 + weight5) / 2;
      kickingPower = (t51 + kickingPower) / 2;
    }
    else kickingPower = (kickingPower + bodyBalance) / 2;
    kickingPower = addSteps(kickingPower, skillAvg, [[12, 1], [13, 1], [14, 1]]);
    tenacity = 47 + P.Workrate * 0.5 + P.Bravery * 0.5 + P.Determination * 0.5 + P.Influence * 0.5 + (P.Age - 16) * 0.25;
    t28 = (P.Workrate + P.Bravery + P.Determination + P.Influence + P.Stamina + (P.Age - 16) + P.Teamwork) / 7;
    tenacity = addSteps(tenacity, t28, [[11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    teamwork = 43 + P.Teamwork * 1 + P.Influence * 0.5 + P.FirstTouch * 0.4 + P.Technique * 0.3 + P.Decisions * 0.3;
    t28 = (P.Teamwork + P.Influence + P.FirstTouch + P.Technique + P.Decisions + P.Creativity + P.Passing) / 7;
    teamwork = addSteps(teamwork, t28, [[11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
  }
  else
  {
    tenacity = 47 + P.Workrate * 0.5 + P.Bravery * 0.5 + P.Determination * 0.5 + P.Influence * 0.5 + (P.Age - 16) * 0.25;
    let t28 = (P.Workrate + P.Bravery + P.Determination + P.Influence + P.Stamina + (P.Age - 16) + P.Teamwork) / 7;
    tenacity = addSteps(tenacity, t28, [[11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
    teamwork = 43 + P.Teamwork * 1.5 + P.Influence * 0.6 + P.Decisions * 0.4;
    t28 = (P.Teamwork + P.Influence + P.Decisions + P.Passing) / 4;
    teamwork = addSteps(teamwork, t28, [[11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [18, 1], [19, 1]]);
  }
  

  // ===== Salida: cada habilidad se limita a 1–99 y se redondea al entero (al par si cae en .5) =====
  // ===== Output: each ability is clamped to 1–99 and rounded to an integer (half to even) =====
  const result =
  {
    Attack: attack,
    Defence: defence,
    HeaderAccuracy: headerAccuracy,
    DribbleAccuracy: dribbleAccuracy,
    ShortPassAccuracy: shortPassAccuracy,
    ShortPassSpeed: shortPassSpeed,
    LongPassAccuracy: longPassAccuracy,
    LongPassSpeed: longPassSpeed,
    ShotAccuracy: shotAccuracy,
    PlaceKicking: placeKicking,
    Swerve: swerve,
    BallControl: ballControl,
    GoalKeepingSkill: goalKeeping,
    Responsiveness: responsiveness,
    ExplosivePower: explosivePower,
    DribbleSpeed: dribbleSpeed,
    TopSpeed: topSpeed,
    BodyBalance: bodyBalance,
    Stamina: stamina,
    KickingPower: kickingPower,
    Jump: jump,
    Tenacity: tenacity,
    Teamwork: teamwork
  };
  for (const key in result)
  {
    out[key] = toInt32(Math.max(1, Math.min(result[key], 99)));
  }
  return out;
}

// ===== src/engine/ova.js =====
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

// ===== src/engine/ratings.js =====
// SPDX-License-Identifier: LicenseRef-Wild-Editor-Derived
// ES: Valoraciones derivadas de los atributos FM (PlayerFM).
//     Derivado de la lógica de PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NO está cubierto por la licencia Apache 2.0 de este repositorio; todos los derechos de la fuente original
//     corresponden a su autor. Estado: uso con crédito. Ver NOTICE.md.
// EN: Ratings derived from FM attributes (PlayerFM).
//     Derived from the logic of PES 2013 Editor v2.0 by W!Ld@ (https://pespatchs.com/2013/01/pes-2013-editor-2-0.html).
//     NOT covered by this repository's Apache 2.0 license; all rights in the original source belong to its author.
//     Status: used with credit. See NOTICE.md.
// Regla de oro / Golden rule: do NOT change results. Quirks of the original are intentional.

// Fuente / Source: PES 2013 Editor v2.0 by W!Ld@ (PlayerFM)
// https://pespatchs.com/2013/01/pes-2013-editor-2-0.html
//
// Valoraciones derivadas de los atributos FM / Ratings derived from the FM attributes.
//
// Cómo se calcula / How it is calculated:
//   valoración = (Σ atributo × peso) / divisor × escala
//   rating = (Σ attribute × weight) / divisor × scale
// El divisor normaliza la suma de pesos y la escala lleva el resultado al rango de habilidad (CA) de FM.
// The divisor normalizes the sum of weights and the scale brings the result to FM's ability (CA) range.
// Se guarda en P.<nombre>, como hace el editor. / It is stored in P.<name>, as the editor does.
// Nota: Goalkeeper repite Anticipation y Bravery (rareza del original, se conserva).
// Note: Goalkeeper lists Anticipation and Bravery twice (quirk of the original, kept).

const RATING_FORMULAS =
[
  {
    name: 'RatingFastStriker', divisor: 105000, scale: 540,
    weights:
    [
      ['Crossing', 20],
      ['Dribbling', 80],
      ['Finishing', 100],
      ['FirstTouch', 40],
      ['Heading', 40],
      ['Passing', 60],
      ['Technique', 80],
      ['Anticipation', 40],
      ['Composure', 60],
      ['Concentration', 10],
      ['Creativity', 40],
      ['Decisions', 20],
      ['Influence', 10],
      ['OffTheBall', 80],
      ['Teamwork', 10],
      ['Workrate', 20],
      ['Acceleration', 100],
      ['Agility', 40],
      ['Balance', 20],
      ['Jumping', 20],
      ['Pace', 100],
      ['Stamina', 40],
      ['Strength', 20]
    ]
  },
  {
    name: 'RatingTargetStriker', divisor: 104000, scale: 540,
    weights:
    [
      ['Crossing', 20],
      ['Dribbling', 40],
      ['Finishing', 80],
      ['FirstTouch', 40],
      ['Heading', 100],
      ['Passing', 40],
      ['Technique', 40],
      ['Anticipation', 40],
      ['Bravery', 20],
      ['Composure', 40],
      ['Concentration', 10],
      ['Creativity', 20],
      ['Decisions', 20],
      ['Influence', 10],
      ['OffTheBall', 100],
      ['Positioning', 20],
      ['Teamwork', 10],
      ['Workrate', 20],
      ['Acceleration', 50],
      ['Agility', 30],
      ['Balance', 20],
      ['Jumping', 100],
      ['Pace', 50],
      ['Stamina', 20],
      ['Strength', 100]
    ]
  },
  {
    name: 'RatingDefender', divisor: 107500, scale: 345,
    weights:
    [
      ['FirstTouch', 10],
      ['Heading', 100],
      ['Marking', 80],
      ['Passing', 20],
      ['Tackling', 100],
      ['Technique', 20],
      ['Aggression', 20],
      ['Anticipation', 40],
      ['Bravery', 60],
      ['Composure', 20],
      ['Concentration', 40],
      ['Decisions', 40],
      ['Influence', 20],
      ['Positioning', 80],
      ['Teamwork', 40],
      ['Workrate', 20],
      ['Acceleration', 50],
      ['Agility', 25],
      ['Balance', 20],
      ['Jumping', 80],
      ['Pace', 50],
      ['Stamina', 20],
      ['Strength', 80]
    ]
  },
  {
    name: 'RatingGoalkeeper', divisor: 81000, scale: 529.4117647058824,
    weights:
    [
      ['Anticipation', 10],
      ['Bravery', 40],
      ['Anticipation', 10],
      ['Bravery', 40],
      ['Composure', 10],
      ['Concentration', 40],
      ['Decisions', 20],
      ['Influence', 20],
      ['Positioning', 80],
      ['Teamwork', 20],
      ['Acceleration', 20],
      ['Agility', 40],
      ['Balance', 10],
      ['Jumping', 60],
      ['NaturalFitness', 10],
      ['Strength', 20],
      ['AerialAbility', 40],
      ['CommandOfArea', 40],
      ['Communication', 60],
      ['Eccentricity', -20],
      ['Handling', 100],
      ['OneOnOnes', 40],
      ['Reflexes', 100]
    ]
  }
];

function deriveRatings(P)
{
  for (const f of RATING_FORMULAS)
  {
    let sum = 0;
    for (const [attribute, weight] of f.weights) sum += P[attribute] * weight;
    P[f.name] = sum / f.divisor * f.scale;
  }

  // Valoraciones compuestas y alias, tal como las define el editor.
  // Composite ratings and aliases, exactly as the editor defines them.
  P.CurrentAbility = ((P.RatingFastStriker + P.RatingTargetStriker) / 2 + P.RatingDefender) * 1.51;
  P.GoalkeeperRating = P.RatingGoalkeeper;
  // El editor devuelve RatingTargetStriker cuando attackerFast no está disponible.
  // The editor returns RatingTargetStriker when attackerFast is not available.
  P.AttackerFast = P.RatingTargetStriker;
  P.AttackerTarget = P.RatingTargetStriker;
  P.DefenderRating = P.RatingDefender;
}

// ===== src/model/buildFM.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Lector → modelo FM del editor: huecos de atributos, altura/peso, pies, posiciones.
// EN: Reader → editor FM model: attribute gaps, height/weight, feet, positions.

// ===== Lógica propia (no viene del editor): lector -> modelo FM del editor -> PSD =====
const POS14 = ['GK','SWP','CB','LB','RB','DMF','CMF','LMF','RMF','AMF','LWF','RWF','SS','CF'];
const ATTR_OUTFIELD = {Cro:'Crossing',Dri:'Dribbling',Fin:'Finishing',Fir:'FirstTouch',Hea:'Heading',Lon:'LongShots',Mar:'Marking',Pas:'Passing',Tck:'Tackling',Tec:'Technique',Agg:'Aggression',Ant:'Anticipation',Bra:'Bravery',Cmp:'Composure',Cnt:'Concentration',Dec:'Decisions',Det:'Determination',Fla:'Flair',Ldr:'Influence',OtB:'OffTheBall',Pos:'Positioning',Tea:'Teamwork',Vis:'Creativity',Wor:'Workrate',Acc:'Acceleration',Agi:'Agility',Bal:'Balance',Jum:'Jumping',Nat:'NaturalFitness',Pac:'Pace',Sta:'Stamina',Str:'Strength',Cor:'Corners',Fre:'FreeKickTaking'};
const ATTR_GK = {Aer:'AerialAbility',Cmd:'CommandOfArea',Com:'Communication',Ecc:'Eccentricity',Han:'Handling','1v1':'OneOnOnes',Ref:'Reflexes'};
const DEFAULT_GK_OUTFIELD = 3;   // FMInside no muestra atributos de campo de los porteros
const ABILITY_KEYS = ['Attack','Defence','BodyBalance','Stamina','TopSpeed','Responsiveness','ExplosivePower','DribbleAccuracy','DribbleSpeed','ShortPassAccuracy','ShortPassSpeed','LongPassAccuracy','LongPassSpeed','ShotAccuracy','KickingPower','PlaceKicking','Swerve','HeaderAccuracy','Jump','BallControl','Tenacity','Teamwork','GoalKeepingSkill'];

function estimateWeight(heightCm, strength){
  const h=heightCm/100; const w=h*h*(22.8+(strength-12)/4);
  return Math.max(50, Math.min(110, Math.round(w)));
}

// raw: {name,nationality,age,heightCm,weightKg?,foot,weakStars,attrs{code:val|null},posVals{code:val},moves[],injuryProneness?}
function buildFM(raw){
  const notes=[]; const P={};
  const isGK = (raw.posVals.gk||0) >= 15 && (raw.posVals.gk||0) >= Math.max(0,...Object.entries(raw.posVals).filter(([k])=>k!=='gk').map(([,v])=>v||0));
  const gkPage = raw.attrs.Aer!==undefined || raw.attrs.Han!==undefined;
  for(const [c,f] of Object.entries(ATTR_OUTFIELD)){ const v=raw.attrs[c]; P[f]=(v==null||isNaN(v))?null:v; }
  for(const [c,f] of Object.entries(ATTR_GK)){ const v=raw.attrs[c]; P[f]=(v==null||isNaN(v))?0:v; }
  P.Throwing=(raw.attrs.Thr==null||isNaN(raw.attrs.Thr))?0:raw.attrs.Thr;   // lanzamiento del portero / goalkeeper Throwing
  // huecos
  const mean=(...a)=>a.reduce((x,y)=>x+y,0)/a.length;
  for(const f of Object.values(ATTR_OUTFIELD)){
    if(P[f]!=null) continue;
    if(gkPage){ P[f]=DEFAULT_GK_OUTFIELD; notes.push({k:'gk',f:f,v:DEFAULT_GK_OUTFIELD}); continue; }
    notes.push({k:'dyn',f:f});
  }
  if(P.OffTheBall==null) P.OffTheBall=Math.round(mean(P.Anticipation,P.Decisions,P.Workrate));
  if(P.FreeKickTaking==null) P.FreeKickTaking=Math.max(1,Math.round(P.Technique*0.8));
  if(P.Corners==null) P.Corners=Math.max(1,Math.round(P.Crossing*0.9));
  // Altura desconocida ('Unknown' en FMInside): mediana del PES 2013 original (PES Master: 181 cm de campo, 188 porteros). / Unknown height: PES 2013 median.
  P.Height=raw.heightCm||0; P.Age=raw.age||25;
  if(!(P.Height>0)){ P.Height=isGK?188:181; notes.push({k:'height',v:P.Height}); }
  P.Weight=raw.weightKg>0?raw.weightKg:estimateWeight(P.Height,P.Strength);
  if(!(raw.weightKg>0)) notes.push({k:'weight',v:P.Weight});
  // pies
  const weak=Math.max(1,Math.min(5,raw.weakStars||3))*4;
  if(raw.foot==='Left'){ P.StrongerFoot='Left'; P.LeftFoot=20; P.RightFoot=weak; }
  else if(raw.foot==='Right'){ P.StrongerFoot='Right'; P.RightFoot=20; P.LeftFoot=weak; }
  else { P.StrongerFoot='Right'; P.RightFoot=20; P.LeftFoot=Math.max(weak,16); }
  P.Condition=0;
  deriveRatings(P);
  // posiciones FM -> numeros del editor
  const pv=raw.posVals; const n=k=>pv[k]||0;
  P.pos={GK:n('gk'),SW:0,DC:n('dc'),DR:n('dr'),DL:n('dl'),WBR:n('wbr'),WBL:n('wbl'),DM:n('dm'),MC:n('mc'),MR:n('mr'),ML:n('ml'),AMC:n('amc'),AMR:n('amr'),AML:n('aml'),SS:0,ST:n('st')};
  return {P,notes,isGK};
}

// ===== src/model/grades.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Niveles E–A (rvOf) y letras Técnica/Velocidad/Estado físico/Entereza.
// EN: E–A levels (rvOf) and Technique/Speed/Physical/Mentality letters.

const RV = {E:0,D:1,C:2,B:3,A:4};   // supuesto: el enum del editor no está en el código decompilado
const rvOf = v => v<65.5?RV.E : v<73.5?RV.D : v<81.5?RV.C : v<89.5?RV.B : RV.A;

// ES Las 4 letras de la ficha de PES (Técnica, Velocidad, Estado físico, Entereza), sobre las habilidades PES `o`.
// EN The 4 letter grades of the PES info page (Technique, Speed, Physical, Mentality), over the PES abilities `o`.
// Técnica/Velocidad/Entereza reutilizan exactamente las medias de `awareness` (rT, rS, rR).
// Technique/Speed/Mentality reuse exactly the means used in `awareness` (rT, rS, rR).
// Estado físico: PROPUESTA por calibrar (BodyBalance, Stamina, Jump, KickingPower). / Physical: UNCALIBRATED proposal.
const GRADE_KEYS = ['technique', 'speed', 'physical', 'mentality'];
const GRADE_LETTERS = ['E', 'D', 'C', 'B', 'A'];   // índice = RV / index = RV
function gradeMeans(o){
  return {
    technique: (o.HeaderAccuracy+o.DribbleAccuracy+o.ShortPassAccuracy+o.ShortPassSpeed+o.LongPassAccuracy+o.LongPassSpeed+o.ShotAccuracy+o.PlaceKicking+o.Swerve+o.BallControl)/10,
    speed: (o.Responsiveness+o.ExplosivePower+o.DribbleSpeed+o.TopSpeed)/4,
    physical: (o.BodyBalance+o.Stamina+o.Jump+o.KickingPower)/4,
    mentality: (o.Tenacity+o.Teamwork)/2
  };
}
// Devuelve {technique:{v,level,letter},...} / Returns {technique:{v,level,letter},...}
function computeGrades(o){
  const m = gradeMeans(o), out = {};
  for (const k of GRADE_KEYS) { const level = rvOf(m[k]); out[k] = { v: m[k], level, letter: GRADE_LETTERS[level] }; }
  return out;
}

// ===== src/model/naming.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Nombre de camiseta y gentilicio de nacionalidad (lista del editor).
// EN: Shirt name and nationality label (editor list).

// Lista oficial del editor (cfg/nationality.cfg, filas activas): [país, nacionalidad que muestra el combo]
const NAT_ROWS=[["Albania", "Albanian"], ["Andorra", "Andorran"], ["Armenia", "Armenian"], ["Austria", "Austrian"], ["Azerbaijan", "Azeri"], ["Belarus", "Belarusian"], ["Belgium", "Belgian"], ["Bosnia and Herzegovina", "Bosnian"], ["Bulgaria", "Bulgarian"], ["Croatia", "Croatian"], ["Cyprus", "Cypriot"], ["Czech Republic", "Czech"], ["Denmark", "Danish"], ["England", "English"], ["Estonia", "Estonian"], ["Faroe Islands", "Faroese"], ["Finland", "Finnish"], ["France", "French"], ["Georgia", "Georgian"], ["Germany", "German"], ["Greece", "Greek"], ["Hungary", "Hungarian"], ["Iceland", "Icelander"], ["Ireland", "Irish"], ["Israel", "Israeli"], ["Italy", "Italian"], ["Kazakhstan", "Kazakh"], ["Kosovo", "Kosovan"], ["Latvia", "Latvian"], ["Liechtenstein", "Liechtensteinian"], ["Lithuania", "Lithuanian"], ["Luxembourg", "Luxembourger"], ["Macedonia", "Macedonian"], ["Malta", "Maltese"], ["Moldova", "Moldovan"], ["Monaco", "Monacan"], ["Montenegro", "Montenegrin"], ["Netherlands", "Dutch"], ["Northern Ireland", "Northern Irish"], ["Norway", "Norwegian"], ["Poland", "Polish"], ["Portugal", "Portuguese"], ["Romania", "Romanian"], ["Russia", "Russian"], ["San Marino", "Sammarinese"], ["Scotland", "Scottish"], ["Serbia", "Serbian"], ["Slovakia", "Slovak"], ["Slovenia", "Slovenian"], ["Spain", "Spanish"], ["Sweden", "Swedish"], ["Switzerland", "Swiss"], ["Turkey", "Turkish"], ["Ukraine", "Ukrainian"], ["Wales", "Welsh"], ["Algeria", "Algerian"], ["Angola", "Angolan"], ["Benin", "Beninese"], ["Botswana", "Batswana"], ["Burkina Faso", "Burkinabe"], ["Burundi", "Burundian"], ["Cameroon", "Cameroonian"], ["Cape Verde", "Cape Verdean"], ["Central African Republic", "Central African"], ["Chad", "Chadian"], ["Congo", "Congolese"], ["Dr Congo", "DR. Congolese"], ["Cote d'Ivoire", "Ivorian"], ["Egypt", "Egyptian"], ["Equatorial Guinea", "Equatorial Guinean"], ["Eritrea", "Eritrean"], ["Gabon", "Gabonese"], ["Ghana", "Ghanaian"], ["Guinea", "Guinean"], ["Guinea-Bissau", "Guinean (Bissau)"], ["Kenya", "Kenyan"], ["Liberia", "Liberian"], ["Libya", "Libyan"], ["Madagascar", "Malagasy"], ["Malawi", "Malawian"], ["Mali", "Malian"], ["Mauritania", "Mauritanian"], ["Mauritius", "Mauritian"], ["Morocco", "Moroccan"], ["Mozambique", "Mozambican"], ["Namibia", "Namibian"], ["Niger", "Nigerien"], ["Nigeria", "Nigerian"], ["Republic Gambia", "Gambian"], ["Réunion", "Réunionnais"], ["Rwanda", "Rwandan"], ["Sao Tome and Principe", "Santomean"], ["Senegal", "Senegalese"], ["Sierra Leone", "Sierra Leonean"], ["Somalia", "Somali"], ["South Africa", "South African"], ["South Sudan", "South Sudanese"], ["Sudan", "Sudanese"], ["The Comoros", "Comoran"], ["Togo", "Togolese"], ["Tunisia", "Tunisian"], ["Uganda", "Ugandan"], ["Zambia", "Zambian"], ["Zimbabwe", "Zimbabwean"], ["Antiqua and Barbuda", "Antiguan/Barbudan"], ["Aruba", "Aruban"], ["Barbados", "Barbadian"], ["Bermuda", "Bermudian"], ["Canada", "Canadian"], ["Costa Rica", "Costa Rican"], ["Cuba", "Cuban"], ["Curacao", "Curacaoan"], ["El Salvador", "Salvadoran"], ["Grenada", "Grenadian"], ["Guadeloupe", "Guadeloupean"], ["Guatemala", "Guatemalan"], ["Gyuana", "Guyanese"], ["Haiti", "Haitian"], ["Honduras", "Honduran"], ["Jamaica", "Jamaican"], ["Martinique", "Martinican"], ["Mexico", "Mexican"], ["Montserrat", "Montserratian"], ["Netherlands Antilles", "Dutch Antillean"], ["Panama", "Panamanian"], ["Puerto Rico", "Puerto Rican"], ["St. Maarten", "St. Maartener"], ["Trinidad and Tobago", "Trinidadian/Tobagonian"], ["Turks and Caicos Islands", "Turcs & Caicos Islander"], ["Usa", "American"], ["Argentina", "Argentinian"], ["Bolivia", "Bolivian"], ["Brazil", "Brazilian"], ["Chile", "Chilean"], ["Colombia", "Colombian"], ["Ecuador", "Ecuadorian"], ["Paraguay", "Paraguayan"], ["Peru", "Peruvian"], ["Uruguay", "Uruguayan"], ["Venezuela", "Venezuelan"], ["Afghanistan", "Afghan"], ["Australia", "Australian"], ["Bahrain", "Bahraini"], ["Bangladesh", "Bangladeshi"], ["China", "Chinese"], ["India", "Indian"], ["Indonesia", "Indonesian"], ["Iran", "Iranian"], ["Iraq", "Iraqi"], ["Japan", "Japanese"], ["Jordan", "Jordanian"], ["Kuwait", "Kuwaiti"], ["Kyrgyz Republic", "Kyrgyz"], ["Laos", "Lao"], ["Lebanon", "Lebanese"], ["Malaysia", "Malaysian"], ["Maldives", "Maldivian"], ["North Korea", "North Korean"], ["Oman", "Omani"], ["Pakistan", "Pakistani"], ["Palestine", "Palestinian"], ["Philippines", "Filipino"], ["Qatar", "Qatari"], ["Saudi Arabia", "Saudi"], ["Singapore", "Singaporean"], ["South Korea", "South Korean"], ["Sri Lanka", "Sri Lankan"], ["Syria", "Syrian"], ["Tajikistan", "Tajikistani"], ["Thailand", "Thai"], ["Turkmenistan", "Turkmen"], ["Uae", "Emirati"], ["Uzbekistan", "Uzbek"], ["Vietnam", "Vietnamese"], ["Fiji", "Fijian"], ["New Caledonia", "New Caledonian"], ["New Zealand", "New Zealander"], ["Papua New Guinea", "Papua New Guinean"], ["Samoa", "Samoan"], ["Solomon Islands", "Solomon Islander"], ["Tahiti", "Tahitian"], ["Free Nationality", "Free Nationality"]];
const NAT_ALIAS={'czechia':'czech republic','ivory coast':'cote d ivoire','congo dr':'dr congo','democratic republic of congo':'dr congo','democratic republic of the congo':'dr congo','cape verde islands':'cape verde','cabo verde':'cape verde','republic of ireland':'ireland','eire':'ireland','united states':'usa','united states of america':'usa','united arab emirates':'uae','korea republic':'south korea','republic of korea':'south korea','korea dpr':'north korea','north macedonia':'macedonia','fyr macedonia':'macedonia','gambia':'republic gambia','the gambia':'republic gambia','antigua and barbuda':'antiqua and barbuda','guyana':'gyuana','trinidad and tobago':'trinidad and tobago','curacao':'curacao','st maarten':'st maarten','sint maarten':'st maarten','comoros':'the comoros','central african rep':'central african republic','kyrgyzstan':'kyrgyz republic','turks and caicos is':'turks and caicos islands','bosnia herzegovina':'bosnia and herzegovina','east timor':'timor','reunion':'reunion','china pr':'china','hong kong china pr':'china','macau china pr':'china','sea chinese':'china','bonaire':'netherlands antilles','singh indian':'india','borneo malay':'malaysia','south vietnam':'vietnam'};
function natNorm(s){ return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&amp;|&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim(); }
const NAT_MAP={}; for(const [n,d] of NAT_ROWS) NAT_MAP[natNorm(n)]=d;
function natLabel(name){ if(!name) return 'Free Nationality'; let k=natNorm(name); if(NAT_ALIAS[k]) k=NAT_ALIAS[k]; return NAT_MAP[k]||'Free Nationality'; }
// El editor descarta la última palabra del valor de Nationality (espera 'Nombre ABREV'): siempre añadimos un código para no perder palabras de nombres compuestos

function stripAccents(s){ return s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'SS').replace(/['’`?]/g,''); }
// Nombre de camiseta: apellido con partículas (de, van, van der, di, ter, el, mac…), sin acentos ni símbolos, en mayúsculas.
// Shirt name: surname including particles (de, van, van der, di, ter, el, mac…), no accents or symbols, uppercase.
const SHIRT_PARTICLES=new Set(['de','da','do','dos','das','del','della','di','du','van','von','der','den','ter','ten','op','la','le','el','al','bin','ben','af','zu','mac']);
const SHIRT_SUFFIX=new Set(['jr','jr.','junior','júnior']);
const translit=s=>s.replace(/[ØøǾǿ]/g,m=>m==='Ø'||m==='Ǿ'?'O':'o').replace(/Æ/g,'AE').replace(/æ/g,'ae').replace(/Œ/g,'OE').replace(/œ/g,'oe').replace(/[Ðđ]/g,'D').replace(/ð/g,'d').replace(/Þ/g,'TH').replace(/þ/g,'th').replace(/[Łł]/g,m=>m==='Ł'?'L':'l').replace(/ı/g,'i').replace(/İ/g,'I').replace(/ħ/g,'h').replace(/Ħ/g,'H');
function shirtName(name){
  const parts=name.trim().split(/\s+/).filter(Boolean); if(!parts.length) return '';
  const clean=w=>stripAccents(translit(w)).toUpperCase().replace(/[^A-Z\- .]/g,'').replace(/\.$/,'');
  let k=parts.length-1, tail=[];
  if(k>0&&SHIRT_SUFFIX.has(parts[k].toLowerCase())){ tail=['JR']; k--; }
  const out=[parts[k]];
  while(k>0&&SHIRT_PARTICLES.has(parts[k-1].toLowerCase())){ k--; out.unshift(parts[k]); }
  // El editor de Wild limita el nombre de camiseta a 15 caracteres y cambia los guiones por espacios (hlavni_okno / GeneralSettingsOfPlayer).
  // The Wild editor caps the shirt name at 15 characters and turns hyphens into spaces.
  const fmt=a=>a.map(clean).concat(tail).filter(Boolean).join(' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
  let r=fmt(out);
  if(r.length>15){ const core=out.filter(w=>!SHIRT_PARTICLES.has(w.toLowerCase())); if(core.length&&core.length<out.length) r=fmt(core); }
  if(r.length>15){ const segs=fmt(out).split(' '); r=segs[segs.length-1]; if(tail.length&&segs.length>1) r=segs[segs.length-2]+' JR'; }
  return r.slice(0,15);
}

// ===== src/model/positions.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Posición registrada y secundarias (candidatas, banderas, registro automático).
// EN: Registered and secondary positions (candidates, flags, auto-registration).

function secondaryAuto(fl,pos){ const m={GK:'GK',SWP:'SWP',CB:'CB',LB:'LB',RB:'RB',DMF:'DMF',CMF:'CMF',LMF:'LMF',RMF:'RMF',AM:'AMF',LWF:'LWF',RWF:'RWF',SS:'SS',CF:'CF'}; return Object.keys(m).filter(k=>fl[k]&&m[k]!==pos).map(k=>m[k]); }
// port de YjJuINrj2 (devuelve lista de candidatos)
function registeredCandidates(q){
  let num=10.0, text='';
  const [GK,SW,DC,DR,DL,WBR,WBL,DM,MC,MR,ML,AMC,AMR,AML,SS,ST]=[q.GK,q.SW,q.DC,q.DR,q.DL,q.WBR,q.WBL,q.DM,q.MC,q.MR,q.ML,q.AMC,q.AMR,q.AML,q.SS,q.ST];
  const step=(v,name,extra)=>{ if(v>num){text=name; num=v;} else if(v===num){text+=(text?',':'')+(extra||name);} };
  step(GK,'GK'); step(SW,'SWP'); step(DC,'CB'); step(DL,'LB'); step(DR,'RB');
  if(WBL>num){text='LB,LMF';num=WBL;} else if(WBL===num){text+=',LB,LMF';}
  if(WBR>num){text='RB,RMF';num=WBR;} else if(WBR===num){text+=',RB,RMF';}
  step(DM,'DMF'); step(MC,'CMF'); step(ML,'LMF'); step(MR,'RMF'); step(AMC,'AMF');
  if(AML>num){ text = ST>num?'LWF':(!(ST<num)?'LMF,LWF':'LMF'); num=AML; }
  else if(AML===num){ if(ST>num) text+=',LWF'; else if(!(ST<num)) text = text.includes('LMF')?text+',LWF':text+',LMF,LWF'; else if(!text.includes('LMF')) text+=',LMF'; }
  if(AMR>num){ text = ST>num?'RWF':(!(ST<num)?'RMF,RWF':'RMF'); num=AMR; }
  else if(AMR===num){ if(ST>num) text+=',RWF'; else if(!(ST<num)) text = text.includes('RMF')?text+',RWF':text+',RMF,RWF'; else if(!text.includes('RMF')) text+=',RMF'; }
  if(SS>num){text='SS';num=SS;} else if(SS===num){text+=',SS,SS';}
  if(ST>num){text='CF';} else if(ST===num){text+=',CF';}
  return text.split(',').filter(Boolean);
}
// Familiaridad mínima para contar como posición "primaria" (FM: Natural 18-20, Accomplished 15-17, Competent 10-14).
// Regla propia: el editor de Wild contaba cualquier familiaridad > 9, lo que llena de posiciones poco jugadas.
// Minimum familiarity to count as a "primary" position (FM: Natural 18-20, Accomplished 15-17, Competent 10-14).
// Own rule: Wild's editor counted any familiarity > 9, which fills the list with barely-played positions.
const POS_MIN=15;
function optionalFlags(q,min=POS_MIN-1){
  const f={GK:q.GK>min,SWP:q.SW>min,CB:q.DC>min,LB:q.DL>min,RB:q.DR>min,DMF:q.DM>min,CMF:q.MC>min,LMF:q.ML>min,RMF:q.MR>min,AM:q.AMC>min,LWF:q.AML>min,RWF:q.AMR>min,SS:q.SS>min,CF:q.ST>min};
  if(q.WBL>min){f.LB=true;f.LMF=true;} if(q.WBR>min){f.RB=true;f.RMF=true;}
  return f;
}

// Posición registrada automática: parte de la principal de FM y, mientras alguna posición con familiaridad alta
// de su misma zona tenga más OVA, pasa a ser la principal (recalibrando el ajuste a ese puesto). En empate gana la banda favorita
// (mayor familiaridad en izquierda o derecha; si es igual, el pie).
const SIDE={LB:'L',LMF:'L',LWF:'L',RB:'R',RMF:'R',RWF:'R'};
// Zona por color del editor: portero, defensa, medio, ataque. La promoción nunca sale de la zona de la principal de FM.
const ZONE={GK:'G',SWP:'D',CB:'D',LB:'D',RB:'D',DMF:'M',CMF:'M',LMF:'M',RMF:'M',AMF:'M',LWF:'A',RWF:'A',SS:'A',CF:'A'};
function favoredSide(raw,q){
  const L=Math.max(q.DL,q.WBL,q.ML,q.AML), R=Math.max(q.DR,q.WBR,q.MR,q.AMR);
  return L>R?'L':R>L?'R':(raw.foot==='Left'?'L':raw.foot==='Right'?'R':null);
}
function autoRegistered(raw,{offsets,mode='split',target}){
  const base=computePlayer(raw,{mode}), fav=favoredSide(raw,buildFM(raw).P.pos), main=base.pos;
  let pos=main, f=findFactor(raw,{pos,offsets,mode,target}); const seen=new Set([pos]);
  // SS por rol es la decisión final: acota la elección y ninguna promoción por OVA la deshace.
  // SS by role is the final decision: it narrows the choice and no OVA promotion undoes it.
  for(;main!=='SS';){
    const r=computePlayer(raw,{pos,offsets,global:f.g,mode});
    const rank=p=>r.ovaSame[p]+(SIDE[pos]&&SIDE[p]===fav?0.5:0);   // la banda solo desempata entre posiciones de banda
    const best=[pos,...r.secondaryAuto.filter(p=>ZONE[p]===ZONE[main])].reduce((a,p)=>rank(p)>rank(a)?p:a);
    if(best===pos||seen.has(best)) break;
    seen.add(best); pos=best; f=findFactor(raw,{pos,offsets,mode,target});
  }
  return {pos,g:f.g,diff:f.diff,from:pos===main?null:main};
}

// ===== src/model/awareness.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Niveles de ataque/defensa, forma y tolerancia a lesiones.
// EN: Attack/defence awareness, form and injury tolerance.

function awareness(pos,o,fl,age){
  let aa=2, da=2; const num=Math.abs(o.Attack-o.Defence);
  const spA=0.8*o.Attack+0.2*o.ShotAccuracy, spD=o.Defence;
  const rT=rvOf((o.HeaderAccuracy+o.DribbleAccuracy+o.ShortPassAccuracy+o.ShortPassSpeed+o.LongPassAccuracy+o.LongPassSpeed+o.ShotAccuracy+o.PlaceKicking+o.Swerve+o.BallControl)/10);
  const rS=rvOf((o.Responsiveness+o.ExplosivePower+o.DribbleSpeed+o.TopSpeed)/4);
  const rR=rvOf((o.Tenacity+o.Teamwork)/2);
  switch(pos){
    case 'CF': if((o.Attack>75&&o.Defence<45)||num>30){aa=3; if(o.Defence<40&&o.Tenacity<75)da=1;} else if(o.Attack>=80)aa=3; if(o.Defence>54&&o.Tenacity>85)da=3; break;
    case 'SS': if((o.Attack>75&&o.Defence<45)||num>30){aa=3; if(o.Defence<40&&o.Tenacity<75)da=1;} if(o.Defence>54&&o.Tenacity>85)da=3; break;
    case 'LWF': case 'RWF': if((o.Attack>73&&o.Defence<50)||num>30){aa=3; if(o.Defence<45&&o.Tenacity<75)da=1;} if(o.Defence>58&&o.Tenacity>79)da=3; break;
    case 'AMF': if((o.Attack>72&&o.Defence<63)||num>30){aa=3; if(o.Defence<48&&o.Tenacity<75)da=1;} if(o.Defence>68&&o.Tenacity>78)da=3; break;
    case 'LMF': case 'RMF': if((o.Attack>72&&o.Defence<58)||num>30){aa=3; if(o.Defence<48&&o.Tenacity<75)da=1;} if(o.Defence>66&&o.Tenacity>80)da=3; break;
    case 'CMF': if((o.Attack>71&&o.Defence<64)||num>30)aa=3; if(o.Defence>73&&o.Tenacity>80)da=3; break;
    case 'DMF': if((o.Defence>75&&o.Attack<70)||num>30)da=3; if(o.Attack>70)aa=3; break;
    case 'LB': case 'RB': { aa=3; const t=Math.floor((rT+rS+rR)*20/3);
      if(spA+t+(70-age*2)<133)aa--; if(o.Attack<56&&(rT===RV.E||rR===RV.E))aa--;
      if(spA+spD+t+(70-age*2)>195)da++; break; }
    case 'CB': case 'SWP': { da=3;
      if(o.Attack>60&&(rT>=RV.C||rS>=RV.C)){ let c=0; if(fl.RB)c++; if(fl.LB)c++; if(fl.DMF)c++; if(c<2)aa=3; }
      if(o.Attack<60&&spD>75&&rT<RV.C&&rS<RV.C&&rR<RV.C)aa=1; break; }
    case 'GK': if(o.Attack>=35&&o.Responsiveness>83)aa=3; break;
  }
  return {aa,da};
}
function formByStats(o,pos,age,injury){
  const ovr=ovaByPos(pos,o);
  let n3=(age-10)/18; if(n3>1.34)n3=1.34;
  let n4=n3*3+(ovr-50)/40*3+(o.Tenacity+1-50+o.Teamwork+1-50)/70+(o.Stamina+1-60)/25;
  if(pos!=='GK'){ for(const a of [33,34,35,36,37]) if(age>a)n4--; }
  if(injury==='B')n4*=0.8; else if(injury==='C')n4*=0.5;
  return Math.max(1,Math.min(8,toInt32(n4)));
}
function injuryLetter(v){ if(v==null||isNaN(v))return 'B'; return v<=7?'A':(v<=13?'B':'C'); }

// ===== src/model/cards.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Tarjetas P/S: estilos del editor, tendencias FM, reglas por habilidades, topes.
// EN: P/S cards: editor styles, FM tendencies, ability rules, caps.

function stylesP1to5(P,o,pos,fl,ovr){
  const rwlf=fl.LWF||fl.SS||fl.RWF||fl.LMF||fl.RMF;
  const p1=(P.Composure+P.Creativity+P.Passing+P.Crossing+P.Influence)/5>=16&&(fl.AM||fl.CMF||fl.DMF||fl.SS);
  const p2=o.Defence+3>o.Attack&&o.Tenacity+ovr>155&&(fl.CMF||fl.DMF);
  const p3=P.Dribbling>16.5&&(P.Technique+P.Dribbling+P.FirstTouch+P.Acceleration)/4>16.5&&rwlf;
  const p4=o.Attack>o.Defence+20&&o.AttackAwareness>o.DefenceAwareness&&(P.Marking+P.Workrate)/2<8&&rwlf;
  const p5=!p4&&o.Attack>o.Defence+10&&(o.BallControl+o.ExplosivePower+o.DribbleAccuracy+o.DribbleSpeed+o.TopSpeed)>=425&&rwlf;
  // En el PES 2013 original P03, P04 y P05 casi nunca van juntos (6 % de los ofensivos de élite tiene dos o más): si cumple P03, no se suman P04/P05.
  // In the original PES 2013 P03, P04 and P05 almost never come together (6 % of elite attackers have two or more): P03 excludes P04/P05.
  return {P01:p1||(!!o&&pos!=='GK'&&classicNo10(o)),P02:p2,P03:p3,P04:p4&&!p3,P05:p5&&!p3};
}

// Tendencias FM -> tarjetas (PROPUESTA propia, no del editor)
const MOVE_RULES = [
  ['S02 Outside curve', m=>m.has('Uses Outside Of Foot')||m.has('Curls Ball')],
  ['S06 Long Range Drive', m=>m.has('Shoots From Distance')||m.has('Shoots With Power')],
  ['S17 Scissor Kick', m=>m.has('Attempts Overhead Kicks')],
  ['S24 Lunging Tackle', m=>m.has('Dives Into Tackles')],
  ['S15 Knuckle Shot', (m,P)=>(m.has('Hits Free Kicks With Power')||m.has('Tries Long Range Free Kicks'))&&P.FreeKickTaking>=15],
  // FMInside no siempre muestra los movimientos preferidos del portero (p. ej. Ederson, Throwing 17, no trae ninguno): también Throwing >= 16.
  // En 49 porteros de FM27 (CA >= 60): 3 con movimiento de lanzamiento largo, 3 con Throwing >= 16 (2 coinciden) = 4 de 49 (8 %, igual que el 8,4 % del PES original).
  // FMInside does not always show GK preferred moves (e.g. Ederson, Throwing 17, has none): Throwing >= 16 also counts. In 49 FM27 GKs: 4 of 49 (8 %), matching the original PES 8.4 %.
  ['S26 GK Long Throw', (m,P,pos)=>pos==='GK'&&(m.has('Possesses Long Flat Throw')||m.has('Uses Long Throw To Start Counter Attacks')||P.Throwing>=16)],
  ['S03 Long Throw', (m,P,pos)=>pos!=='GK'&&(m.has('Possesses Long Flat Throw')||m.has('Uses Long Throw To Start Counter Attacks'))],
  ['S12 Scissors Skills', (m,P)=>m.has('Tries Tricks')&&P.Dribbling>=13],
  ['S22 Sombrero', (m,P)=>m.has('Tries Tricks')&&P.Flair>=16&&P.Technique>=16],
  ['S08 Turning Skills', (m,P)=>m.has('Tries Tricks')&&P.Agility>=14],
  ['S18 Heel Flick', (m,P)=>m.has('Tries Tricks')&&P.Flair>=17],
  ['S09 Roulette Skills', m=>m.has('Likes To Beat Opponent Repeatedly')],
  ['S21 Run Around', m=>m.has('Knocks Ball Past Opponent')],
  ['S19 Weighted Pass', (m,P)=>m.has('Tries Killer Balls Often')&&P.Passing>=14],
  ['S01 1-touch Play', m=>m.has('Plays One-Twos')],
  ['P06 Pinpoint Pass', m=>m.has('Tries Killer Balls Often')||m.has('Looks For Pass Rather Than Attempting To Score')],
  ['P07 Early Cross', m=>m.has('Crosses Early')],
  ['P17 Offensive Sideback', (m,P,pos)=>(pos==='LB'||pos==='RB')&&(m.has('Gets Forward Whenever Possible')||m.has('Arrives Late In Opposition Area'))],
  ['P08 Box to Box', (m,P,pos)=>pos!=='LB'&&pos!=='RB'&&(m.has('Gets Forward Whenever Possible')||m.has('Arrives Late In Opposition Area'))],
  ['P09 Incisive Run', m=>m.has('Moves Into Channels')||m.has('Runs With Ball Through The Centre')],
  ['P10 Long Ranger', m=>m.has('Shoots From Distance')],
  ['P11 Enforcer', m=>m.has('Marks Opponent Tightly')||m.has('Winds Up Opponents')],
  ['P12 Goal Poacher', m=>m.has('Gets Into Opposition Area')||m.has('Likes To Try To Break Offside Trap')],
  ['P14 Free Roaming', m=>m.has('Comes Deep To Get Ball')],
  ['P16 Fox in the Box', m=>m.has('Penalty Box Player')],
];
// Reglas por habilidades (sobre las habilidades ya calculadas `o`), entrenadas con 2,345 jugadores del PES 2013 original
// (PES Master): solo las de acierto >= 80 % en esa muestra. Son una PROPUESTA propia, no del editor.
// Rules on the computed abilities `o`, trained on 2,345 original PES 2013 players (PES Master): only those with >= 80 %
// precision on that sample. Own PROPOSAL, not from the editor. Format: [card, (o,pos)=>bool]  (no goalkeepers)
const MID_POS=new Set(['DMF','CMF','AMF','LMF','RMF']);
const STAT_RULES = [
  ['S24 Lunging Tackle',   o=>o.Defence>=85&&o.Attack>=53],                                                // 97 %
  ['P16 Fox in the Box',   (o,pos)=>pos==='CF'&&o.HeaderAccuracy>=88&&o.DribbleAccuracy<=81],              // 90 %
  ['P15 Talisman',         o=>o.ShortPassAccuracy>=86&&o.Stamina>=83&&o.BodyBalance<=77],                  // 86 %
  ['P08 Box to Box',       (o,pos)=>pos==='CMF'&&o.Stamina>=87&&o.Attack<=81],                             // 84 %
  ['P14 Free Roaming',     (o,pos)=>MID_POS.has(pos)&&o.ShotAccuracy>=80&&o.Swerve<=83],                   // 81 %
  ['P11 Enforcer',         o=>o.Stamina>=87&&o.Defence>=75&&o.LongPassSpeed<=80],                          // 81 %
  ['S05 Speed Merchant',   (o,pos,P)=>o.ExplosivePower>=86&&o.DribbleSpeed>=86&&P.Height<=178&&o.Jump<=80], // ~31 % (10/32) en PES real / in real PES
  ['S19 Weighted Pass',    o=>o.ShortPassSpeed>=92&&o.HeaderAccuracy<=72&&o.Attack<=86],                   // 100 % (n=19)
  ['S22 Sombrero',         o=>o.BallControl>=94&&o.TopSpeed<=85&&o.HeaderAccuracy>=57],                    // 100 % (n=47)
];
// P01 Classic No.10: Short Pass Accuracy >= 94 y Defence <= 55 (100 %, n=13) / Short Pass Acc >= 94 and Defence <= 55
const classicNo10=o=>o.ShortPassAccuracy>=94&&o.Defence<=55;
const P_NAMES={P01:'P01 Classic No.10',P02:'P02 Anchor Man',P03:'P03 Trickster',P04:'P04 Darting Run',P05:'P05 Mazing Run'};
// Presupuesto de tarjetas según el PES 2013 original (PES Master, 2,345 jugadores): total y P por OVA y posición.
// Card budget from the original PES 2013 (PES Master, 2,345 players): total and P cards by OVA and position.
// Topes = percentil 90 real: por OVA <75: 3 · 75–79: 3 · 80–84: 5 · 85–89: 6 · 90+: 10; por posición: DEF 3, MID 5, WIDE 7, CF 8, SS 10.
// Caps = real 90th percentile: by OVA ... ; by position ...
const CARD_PREV={"CF":{"P05":7,"P09":5,"P12":22,"P13":9,"P14":4,"P16":22,"P18":4,"S01":39,"S02":20,"S04":4,"S06":8,"S07":3,"S08":14,"S09":22,"S11":8,"S12":9,"S13":3,"S14":4,"S15":5,"S16":9,"S17":20,"S18":5,"S19":3,"S20":9,"S21":5,"S22":8},"SS":{"P01":8,"P03":13,"P04":11,"P05":32,"P09":36,"P10":9,"P12":11,"P13":13,"P14":13,"P18":4,"S01":26,"S02":34,"S04":4,"S05":21,"S06":9,"S07":23,"S08":51,"S09":40,"S10":4,"S11":25,"S12":17,"S13":9,"S14":11,"S15":19,"S16":9,"S17":13,"S18":6,"S20":30,"S21":13,"S22":23},"WIDE":{"P01":2,"P03":7,"P04":13,"P05":22,"P07":8,"P08":8,"P09":18,"P10":7,"P12":3,"P13":2,"P14":16,"P15":10,"P17":3,"S01":9,"S02":25,"S04":3,"S05":5,"S06":3,"S07":5,"S08":24,"S09":30,"S11":9,"S12":11,"S13":10,"S14":7,"S15":5,"S16":2,"S17":3,"S20":9,"S21":6,"S22":6},"MID":{"P02":14,"P06":16,"P08":19,"P10":14,"P11":18,"P14":9,"P15":5,"S01":9,"S02":16,"S08":4,"S09":11,"S11":5,"S13":2,"S15":5,"S17":2,"S19":5,"S20":5,"S22":3,"S24":15},"DEF":{"P04":4,"P06":3,"P07":9,"P10":2,"P17":17,"S02":4,"S03":12,"S08":2,"S09":3,"S24":18}};   // % de jugadores con OVR >= 75 que tienen la tarjeta, por grupo / % of players with OVR >= 75 holding the card, by group
const cardGroup=pos=>pos==='CF'?'CF':pos==='SS'?'SS':(pos==='CMF'||pos==='DMF')?'MID':(pos==='LB'||pos==='RB'||pos==='CB'||pos==='SWP')?'DEF':'WIDE';
// Posiciones que el editor de Wild recomienda para cada tarjeta P (de sus tooltips): una P que sale solo por movimientos de FM no se da fuera de ellas.
// Positions the Wild editor recommends for each P card (from its tooltips): a P card coming only from FM moves is not given outside them.
const CARD_REC={P06:['SWP','CB','RB','LB','DMF','CMF'],P07:['RB','LB','CMF','RMF','LMF','AMF','RWF','LWF'],P08:['DMF','CMF','RMF','LMF','AMF'],P09:['RB','LB','RMF','LMF','AMF','RWF','LWF','SS'],P10:['SWP','CB','RB','LB','DMF','CMF','RMF','LMF','AMF','SS'],P11:['DMF','CMF'],P12:['SS','CF'],P14:['CMF','RMF','LMF','AMF','SS'],P16:['CF'],P17:['LB','RB','CB']};
const CARD_CAP_GROUP={DEF:3,MID:5,WIDE:7,CF:8,SS:10};
const cardCap=(pos,ova)=>{ const band=ova<70?1:ova<80?3:ova<85?5:ova<90?6:10; return Math.min(band,CARD_CAP_GROUP[cardGroup(pos)]); };
function pickCards(P,pos,stylesAuto,moves,max=11,o,ova){
  const all=[]; for(const k of ['P01','P02','P03','P04','P05']) if(stylesAuto[k]) all.push({n:P_NAMES[k],t:0});
  const m=new Set(moves);
  for(const [name,rule] of MOVE_RULES){ if(name[0]==='P'&&CARD_REC[name.slice(0,3)]&&!CARD_REC[name.slice(0,3)].includes(pos)) continue; if(rule(m,P,pos) && !all.some(c=>c.n===name)) all.push({n:name,t:1}); }
  if(o&&pos!=='GK') for(const [name,rule] of STAT_RULES){ if(rule(o,pos,P) && !all.some(c=>c.n===name)) all.push({n:name,t:0}); }
  // En el PES 2013 original el portero solo puede llevar S26 GK Long Throw (261 porteros del CSV: ninguno con otra tarjeta).
  // In the original PES 2013 a goalkeeper can only hold S26 GK Long Throw (261 GKs in the CSV: none with any other card).
  if(pos==='GK'){ for(let k=all.length-1;k>=0;k--) if(all[k].n!=='S26 GK Long Throw') all.splice(k,1); }
  all.forEach((c,i)=>{c.i=i;});
  if(pos==='GK'||ova==null) return {cards:all.slice(0,max).map(c=>c.n), dropped:all.slice(max).map(c=>c.n)};
  // Prioridad: primero estilos del editor y reglas por habilidades (t=0); luego tendencias de FM por frecuencia real en esa posición.
  // Priority: editor styles and ability rules first (t=0); then FM tendencies by real frequency in that position.
  const prev=CARD_PREV[cardGroup(pos)]||{}, pv=c=>prev[c.n.slice(0,3)]||0;
  const order=[...all].sort((a,b)=>a.t-b.t||(a.t===1?pv(b)-pv(a):0)||a.i-b.i);
  const cap=Math.min(max,cardCap(pos,ova)), capP=ova>=90?3:2; const keep=[]; let nP=0;
  for(const c of order){ if(keep.length>=cap) break; if(c.n[0]==='P'){ if(nP>=capP) continue; nP++; } keep.push(c); }
  keep.sort((a,b)=>a.i-b.i);
  return {cards:keep.map(c=>c.n), dropped:all.filter(c=>!keep.includes(c)).map(c=>c.n)};
}

// ES Origen de una tarjeta sugerida (para el tooltip): estilo del editor, tendencia FM y/o regla por habilidades.
// EN Origin of a suggested card (for the tooltip): editor style, FM tendency and/or ability rule.
// Devuelve un subconjunto de ['style','move','stats'] / Returns a subset of ['style','move','stats'].
function cardOrigin(name, r, raw){
  const out = [], m = new Set(raw.moves || []), pos = r.pos;
  if (Object.values(P_NAMES).includes(name)) out.push('style');
  if (MOVE_RULES.some(([n, rule]) => n === name && rule(m, r.P, pos))) out.push('move');
  if (pos !== 'GK' && STAT_RULES.some(([n, rule]) => n === name && rule(r.o, pos, r.P))) out.push('stats');
  return out;
}

// ES Catálogo completo de tarjetas del editor (código + nombre tal como se escribe en el PSD).
// EN Full catalogue of editor cards (code + name as written in the PSD).
const CARD_P_LIST = ['Classic No.10','Anchor Man','Trickster','Darting Run','Mazing Run','Pinpoint Pass','Early Cross','Box to Box','Incisive Run','Long Ranger','Enforcer','Goal Poacher','Dummy Runner','Free Roaming','Talisman','Fox in the Box','Offensive Sideback','Track Back'].map((n, i) => 'P' + String(i + 1).padStart(2, '0') + ' ' + n);
const CARD_S_LIST = ['1-touch Play','Outside curve','Long Throw','Super-Sub','Speed Merchant','Long Range Drive','Shoulder Feint Skills','Turning Skills','Roulette Skills','Flip Flap Skills','Flicking Skills','Scissors Skills','Step On Skills','Deft Touch Skills','Knuckle Shot','Jumping Volley','Scissor Kick','Heel Flick','Weighted Pass','Double Touch','Run Around','Sombrero','180 Drag','Lunging Tackle','Diving Header','GK Long Throw'].map((n, i) => 'S' + String(i + 1).padStart(2, '0') + ' ' + n);

// ===== src/model/level.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Ajuste de nivel por CA (caToPes) y métodos split/scale/uniform.
// EN: CA level adjustment (caToPes) and split/scale/uniform methods.

// ---- Ajuste de nivel (CA) ----------------------------------------------------
const clamp99=v=>Math.max(1,Math.min(99,v));
// Habilidades físicas: dependen de un don absoluto, no del nivel; el método 'split' no las toca.
const PHYSICAL=new Set(['TopSpeed','ExplosivePower','DribbleSpeed','Jump','BodyBalance','Stamina']);
// Donde la regla de Wild favorece al flojo, se toma el valor literal del atributo (lineal 1–20 → 41–98).
const lin=v=>clamp99(3*Math.round(v)+38);
const literalOverrides=P=>({ExplosivePower:Math.round((lin(P.Acceleration)+lin(P.Agility))/2), Teamwork:lin(P.Teamwork), HeaderAccuracy:lin(P.Heading)});
// Métodos de ajuste: reciben la habilidad, si es física y el ajuste g.
const ADJUSTERS={
  split:  (v,phys,g)=>phys?v:50+(v-50)*(1+g/100),   // físicas fijas, el resto se acerca a 50
  scale:  (v,phys,g)=>50+(v-50)*(1+g/100),          // todas se acercan a 50 por igual
  uniform:(v,phys,g)=>v+g                           // mismos puntos a todas
};
const ADJUST_RANGE={split:[-90,50],scale:[-90,50],uniform:[-40,20]};

// CA de FMInside -> OVA equivalente en PES 2013: recta de 54 (CA 40) a 99 (CA 96), es decir OVA ≈ 0.8·CA + 22.
// Calibrada con 130 pares FM27/SoFIFA (CA 43-96) y con el emparejamiento por puestos de los 36 mejores de FM27 contra el PES Master; queda a ±3 de todo lo medido.
// El PES 2013 real no baja de 54 (mínimo en PES Master); el FM llega mucho más abajo.
// FM CA -> PES 2013 OVA: straight line from 54 (CA 40) to 99 (CA 96), i.e. OVA ≈ 0.8*CA + 22; within ±3 of all measurements; PES floor 54.
const PES_MIN_OVA=54, CA_TO_PES_ERR=3;
function caToPes(ca){ return Math.max(PES_MIN_OVA,Math.min(99,Math.round(PES_MIN_OVA+(ca-40)*45/56))); }
// Busca el ajuste g que deja el OVA de la posición registrada más cerca de `target` (empate: el menor |g|).
function findFactor(raw,{pos,offsets,mode='split',target}){
  const [lo,hi]=ADJUST_RANGE[mode]; let best=null,bg=0;
  for(let g=lo;g<=hi;g++){
    const r=computePlayer(raw,{pos,offsets,global:g,mode}); const d=Math.abs(r.ovaSame[r.pos]-target);
    if(best===null||d<best||(d===best&&Math.abs(g)<Math.abs(bg))){best=d;bg=g;}
  }
  return {g:bg,diff:best};
}

// ===== src/model/player.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: computePlayer: orquesta conversión, ajuste, posiciones, tarjetas.
// EN: computePlayer: orchestrates conversion, adjustment, positions, cards.

function computePlayer(raw, opts={}){
  const {P,notes,isGK}=buildFM(raw);
  const cands=registeredCandidates(P.pos);
  const fl=optionalFlags(P.pos);
  // FM no tiene "segundo delantero" como posición, pero sí como ROL ("Second Striker", solo en AMC).
  // FM has no "second striker" position, but it does have it as a ROLE ("Second Striker", AMC only).
  // SS se propone si ese rol está entre los 2 mejores roles de la ficha o a menos de 3 puntos del mejor;
  // SS is proposed if that role is among the page's top 2 roles or within 3 points of the best one;
  // o si el jugador es delantero (ST) y mediapunta (AM C) a la vez (ambos >= 15).
  // or if the player is both a striker (ST) and an attacking mid (AM C), both >= 15.
  const roleSS=(()=>{ const rs=[...(raw.roles||[])].sort((a,b)=>b.score-a.score); if(!rs.length) return false;
    const k=rs.findIndex(r=>r.name==='Second Striker'); return k>=0&&(k<2||rs[k].score>=rs[0].score-3); })();
  // Si "Second Striker" es el rol mejor puntuado entre los roles de AMC, SS pasa a ser la posición registrada.
  // If "Second Striker" is the best-scored role among the AMC roles, SS becomes the registered position.
  const roleSSTop=(()=>{ const am=(raw.roles||[]).filter(r=>(r.positions||[]).includes('amc')).sort((x,y)=>y.score-x.score); return am.length>0&&am[0].name==='Second Striker'; })();
  const ssEligible=!isGK&&((roleSS&&(P.pos.AMC>=POS_MIN||P.pos.ST>=POS_MIN))||(P.pos.ST>=15&&P.pos.AMC>=15));
  if(ssEligible){ fl.SS=true; if(cands.length&&!cands.includes('SS')) cands.push('SS'); }
  // Si ST es solo "competente" (< 15), el rol de segundo delantero manda: CF deja de ser candidato.
  // If ST is only "competent" (< 15), the second-striker role wins: CF is no longer a candidate.
  if(roleSS&&P.pos.ST<15){ const k=cands.indexOf('CF'); if(k>=0&&cands.length>1) cands.splice(k,1); fl.CF=false; }
  // candidatos reales: si no hay ninguno (>10), usa la mejor posición disponible
  let candidates=cands.length?cands:[isGK?'GK':'CMF'];
  const calcFor=pos=>{
    const o=convertFM(P,pos);
    // El editor de Wild reemplaza el salto cuando Height > 187 (escalón de ~12 puntos a los 187 cm; en el PES original el salto casi no depende de la altura).
    // Se promedia con el valor de la fórmula de la posición. / Wild replaces jump when Height > 187 (a ~12-point cliff at 187 cm; in the original PES jump barely depends on height). Averaged with the position formula.
    if(pos!=='GK'&&P.Height>187){ const alt=convertFM({...P,Height:187},pos); o.Jump=(o.Jump+alt.Jump)/2; }
    // Zurdos: en el PES 2013 original el pie débil promedia ~0.8 menos (4.4 vs 5.2 en 2084 jugadores de campo). / Left-footers: real PES 2013 weak foot averages ~0.8 lower.
    if(pos!=='GK'&&raw.foot==='Left'){ o.WeakFootAccuracy=Math.max(1,o.WeakFootAccuracy-1); o.WeakFootFrequency=Math.max(1,o.WeakFootFrequency-1); }
    const base={...o};
    const mode=opts.mode||'split', g=opts.global||0, off=opts.offsets||{}, adj=ADJUSTERS[mode];
    if(mode==='split' && pos!=='GK'){ const lit=literalOverrides(P); Object.assign(o,lit); Object.assign(base,lit); }
    for(const k of ABILITY_KEYS) o[k]=clamp99(Math.round(adj(o[k]||1,PHYSICAL.has(k),g)+(off[k]||0)));
    return {o,base};
  };
  // elegir por mayor OVA entre candidatos si no se fijó
  let pos=opts.pos;
  // El rol "Second Striker" fuerza SS, salvo que el jugador sea ST >= 15 y rinda en CF (OVA sin ajuste) igual o mejor que en SS menos 1 (p. ej. Kane).
  // The "Second Striker" role forces SS, unless the player is ST >= 15 and rates at CF (unadjusted OVA) at least SS minus 1 (e.g. Kane).
  if(!pos&&roleSSTop&&ssEligible&&P.pos.AMC>=POS_MIN){
    pos='SS';
    if(P.pos.ST>=15&&candidates.includes('CF')){ const v=c=>ovaByPos(c,calcFor(c).o); if(v('CF')>=v('SS')-1) pos='CF'; }
  }
  if(!pos){ let best=-Infinity; for(const c of candidates){ const {o}=calcFor(c); const v=ovaByPos(c,o); if(v>best){best=v;pos=c;} } }
  const {o,base}=calcFor(pos);
  const aw=awareness(pos,o,fl,P.Age); o.AttackAwareness=aw.aa; o.DefenceAwareness=aw.da;
  const inj=injuryLetter(raw.injuryProneness);
  const form=formByStats(o,pos,P.Age,inj);
  // La OVA por posición se calcula con las habilidades de la posición registrada elegida
  const ovaSame={}; for(const p of POS14) ovaSame[p]=ovaByPos(p,o);
  const styles=stylesP1to5(P,o,pos,fl,ovaSame[pos]);
  const {cards,dropped}=pickCards(P,pos,styles,raw.moves||[],11,o,ovaSame[pos]);
  // Como secundaria, SS solo se mantiene si su OVA iguala o supera a la de CF y AMF.
  // As a secondary, SS is kept only if its OVA equals or beats CF's and AMF's.
  if(ssEligible&&!roleSS&&pos!=='SS'&&!(ovaSame.SS>=ovaSame.CF&&ovaSame.SS>=ovaSame.AMF)) fl.SS=false;
  const secondary=Array.isArray(opts.secondary)?opts.secondary.filter(p=>p!==pos):secondaryAuto(fl,pos);
  return {P,o,base,pos,secondary,secondaryAuto:secondaryAuto(fl,pos),candidates,ovaSame,flags:fl,inj,form,cards,dropped,notes,weight:P.Weight,height:P.Height};
}

// ===== src/model/glossary.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Glosario: qué hace cada tarjeta y cada habilidad (ES + EN) y en qué posiciones está disponible cada tarjeta P.
//     Textos escritos con palabras propias a partir de wikis/guías de fans de PES 2013 (demirsha-pes13, mynametyo,
//     coibongda, pesmastery); no son documentación oficial de Konami. Donde las fuentes difieren se usa la unión de posiciones.
//     Los nombres de tarjeta en español NO están verificados (salvo P03 y S14, de la captura 6/9).
// EN: Glossary: what each card and ability does (ES + EN) and the positions where each P card is available.
//     Texts written in our own words from PES 2013 fan wikis/guides (demirsha-pes13, mynametyo, coibongda,
//     pesmastery); not official Konami documentation. Where sources differ, the union of positions is used.
//     Spanish card names are NOT verified (except P03 and S14, from screenshot 6/9).

// [descripción EN, descripción ES, posiciones | null = cualquiera / positions | null = any]
const CARD_INFO = {
  P01: ['Static, old-school playmaker: lives on touch and passing rather than pace.', 'El clásico jugador estático que prefiere los toques y pases precisos a la velocidad o el movimiento.', ['CMF', 'AMF']],
  P02: ['Sits deep in front of the back line as a defensive shield.', 'Centrocampista que se queda atrás para defender la zaga.', ['DMF', 'CMF']],
  P03: ['Dribbler who beats defenders with step-overs and feints.', 'Virtuoso del regate que domina todo tipo de amagos para superar a los defensas.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P04: ['Pacey runner who pushes forward and attacks through balls.', 'Jugador rápido al que le gusta avanzar.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P05: ['Quick turns and dummies; sharp changes of direction in tight spaces.', 'Gran regateador al que le gusta utilizar rápidos giros y cambios de ritmo para burlar a los defensas.', ['LWF', 'SS', 'RWF', 'LMF', 'RMF']],
  P06: ['Long-ball specialist who plays quality passes from deep.', 'Experto en el pase largo capaz de dar pases precisos desde su propio campo.', ['DMF', 'CMF', 'LB', 'CB', 'RB']],
  P07: ['Delivers early crosses from the flanks.', 'Un jugador con gran visión de juego capaz de enviar balones al área desde cualquier posición.', ['LWF', 'RWF', 'LMF', 'RMF', 'LB', 'RB']],
  P08: ['Covers the whole pitch all game, attacking and defending.', 'Jugador polivalente e infatigable capaz de moverse por cualquier zona del campo durante todo el partido.', ['LMF', 'DMF', 'CMF', 'AMF', 'RMF']],
  P09: ['Cuts inside from wide areas to create chances.', 'Jugador que le gusta penetrar en el área con el balón controlado.', ['LWF', 'RWF', 'LMF', 'RMF', 'LB', 'RB']],
  P10: ['Looks for space outside the box to shoot from distance.', 'Jugador que no se lo piensa dos veces antes de chutar y busca posición de tiro aun estando lejos de área.', ['LMF', 'DMF', 'CMF', 'AMF', 'RMF', 'LB', 'CB', 'RB']],
  P11: ['Tight, combative marking of opponents in midfield.', 'Jugador correoso cuyo único cometido es mantener a raya a los delanteros rivales.', ['DMF', 'CMF']],
  P12: ['Predatory striker who attacks the space behind the last defender.', 'Jugador que le gusta buscar la espalda del último defensa para romper el fuera de juego.', ['SS', 'CF']],
  P13: ['Runs off the ball to drag defenders away and open space for teammates.', 'Jugador que crea espacios en la defensa para que los aprovechen sus compañeros.', ['SS', 'CF']],
  P14: ['Goal-hungry player who joins the attack at the slightest chance.', 'Jugador con mucho olfato de gol que se lanza al ataque a la mínima oportunidad.', ['LMF', 'CMF', 'AMF', 'RMF']],
  P15: ['Playmaker whose ball carrying lifts his teammates\' attacking play.', 'Jugador carismático capaz de hacer que sus compañeros se crezcan cuando tiene el balón.', ['LMF', 'CMF', 'AMF', 'RMF']],
  P16: ['Lurks in the box waiting for passes or crosses.', 'Delantero centro que se queda acechando en el área rival a la espera de balones.', ['CF']],
  P17: ['Defender who joins the attack.', 'Defensa al que le gusta sumarse al ataque y asediar el área contraria a la mínima oportunidad.', ['LB', 'CB', 'RB']],
  P18: ['Forward who tracks back to press and win the ball.', 'Jugador ofensivo que presiona constantemente al contrario para llevarse el balón.', ['SS', 'CF']],
  S01: ['Better first touch when passing and shooting.', 'Mejora los remates y pases al primer toque.', null],
  S02: ['Better accuracy when striking or passing with the outside of the foot.', 'Aumenta la precisión con el exterior del pie.', null],
  S03: ['Increases the reach of throw-ins.', 'Aumenta el alcance de los saques de banda.', null],
  S04: ['Improves the player\'s performance when he comes on as a substitute.', 'Mejora el rendimiento del jugador cuando entra como suplente.', null],
  S05: ['Allows special turns while running with the ball.', 'Permite hacer giros especiales durante el avance en carrera.', null],
  S06: ['Can hit poisonous dipping lobs from distance: a nightmare for goalkeepers.', 'Jugador capaz de hacer vaselinas envenenadas desde lejos. Una pesadilla para los porteros.', null],
  S07: ['Improves technique and accuracy on the Matthews move and the upper-body feint.', 'Mejora la técnica y la precisión al hacer el movimiento de Matthews y el amago con el torso.', null],
  S08: ['Improves technique and accuracy on the 180° turn.', 'Mejora la técnica y la precisión al hacer el giro de 180º.', null],
  S09: ['Improves technique and accuracy on the roulette and the one-footed roulette.', 'Mejora la técnica y la precisión al hacer la ruleta y la ruleta con un solo pie.', null],
  S10: ['Improves technique and accuracy on the flip-flap and the reverse flip-flap.', 'Mejora la técnica y la precisión al hacer la elástica y la elástica inversa.', null],
  S11: ['Improves technique and accuracy when lifting the ball, or lifting it with the heel.', 'Mejora la técnica y la precisión al alzar el balón o alzar el balón con el talón.', null],
  S12: ['Improves technique and accuracy on feints such as the step-over and reverse step-over.', 'Mejora la técnica y la precisión al hacer amagos, como la bicicleta o la bicicleta inversa.', null],
  S13: ['Improves technique and accuracy on the L dribble, stop-and-go, V feint, backheel feint and sole touches.', 'Mejora la técnica y la precisión al hacer el regate en L, la parada y avance, el amago en V y la finta de tacón, y al tocar el balón con la suela.', null],
  S14: ['Improves technique and accuracy on the sideways cut and the sideways step-over.', 'Mejora la técnica y la precisión al hacer el recorte lateral y la bicicleta lateral.', null],
  S15: ['Improves the accuracy of instep (no-spin) shots.', 'Mejora la precisión de los tiros de empeine.', null],
  S16: ['The player will sometimes attempt volleys in the air.', 'El jugador intentará a veces voleas en el aire.', null],
  S17: ['Improves the accuracy of bicycle kicks.', 'Mejora la precisión de las chilenas.', null],
  S18: ['Increases accuracy on shots and lofted passes.', 'Aumenta la precisión en disparos y pases por alto.', null],
  S19: ['Applies backspin to long passes and lofted through balls.', 'Aplica retroceso en pases largos y pases en profundidad por alto.', null],
  S20: ['Improves technique and accuracy on the double touch.', 'Mejora la técnica y la precisión al hacer el doble toque.', null],
  S21: ['Improves technique and accuracy on the self-pass.', 'Mejora la técnica y la precisión al hacer el autopase.', null],
  S22: ['Improves technique and accuracy when executing a sombrero.', 'Mejora la técnica y precisión al ejecutar un sombrero.', null],
  S23: ['The player uses the inside of the foot for very technical dribbles.', 'El jugador usa el interior del pie para hacer regates muy técnicos.', null],
  S24: ['Improves the effectiveness of hard (lunging) tackles.', 'Mejora la eficacia de las entradas fuertes.', null],
  S25: ['The player will sometimes try to cut the ball out in an unusual way.', 'El jugador a veces intentará cortar el balón de una forma poco usual.', null],
  S26: ['Increases the reach of goal kicks.', 'Aumenta el alcance de los saques de portería.', ['GK']],
};

// ES ¿Está disponible la tarjeta en la posición? Las P según su lista; S26 solo portero; el portero solo puede llevar S26 (regla de pickCards).
// EN Is the card available at the position? P cards by their list; S26 goalkeeper only; a GK can only hold S26 (pickCards rule).
function cardFits(code, pos) {
  if (pos === 'GK') return code === 'S26';
  if (code === 'S26') return false;
  const info = CARD_INFO[code], list = info && info[2];
  return !list || list.includes(pos);
}

// [descripción EN, descripción ES] por clave PES / by PES key
const SKILL_INFO = {
  Attack: ['How suited he is to attacking play: gets into good attacking positions.', 'Qué tan apto es para atacar: se coloca bien en zonas de ataque.'],
  Defence: ['How suited he is to defending: gets into good defensive positions.', 'Qué tan apto es para defender: se coloca bien en zonas defensivas.'],
  HeaderAccuracy: ['How accurately he directs headers.', 'Precisión al dirigir los remates de cabeza.'],
  DribbleAccuracy: ['How well he keeps the ball when dribbling; opponents struggle to take it.', 'Qué tan bien conserva el balón al regatear; al rival le cuesta quitárselo.'],
  ShortPassAccuracy: ['How reliably short passes reach the target.', 'Fiabilidad de los pases cortos al llegar al destino.'],
  ShortPassSpeed: ['How fast his short passes travel.', 'Velocidad a la que viajan sus pases cortos.'],
  LongPassAccuracy: ['How reliably long (high or low) passes reach the target.', 'Fiabilidad de los pases largos (por alto o a ras) al llegar al destino.'],
  LongPassSpeed: ['How fast his long passes travel.', 'Velocidad a la que viajan sus pases largos.'],
  ShotAccuracy: ['How well he aims his shots, including at the corners of the goal.', 'Puntería de sus disparos, incluidos los rincones de la portería.'],
  PlaceKicking: ['Quality of set pieces: free kicks, corners and penalties.', 'Calidad del balón parado: faltas, córners y penaltis.'],
  Swerve: ['How much curl or spin he puts on the ball.', 'Cuánto efecto o rosca le da al balón.'],
  BallControl: ['How well he receives and controls the ball: first touch.', 'Qué tan bien recibe y controla el balón: primer toque.'],
  Responsiveness: ['Reaction time: first to loose balls.', 'Tiempo de reacción: llega primero a los balones sueltos.'],
  ExplosivePower: ['Agility and burst: moves quickly and is hard to catch.', 'Agilidad y arranque: se mueve rápido y es difícil de alcanzar.'],
  DribbleSpeed: ['How fast he can move with the ball.', 'Qué tan rápido se mueve con el balón.'],
  TopSpeed: ['How quickly he reaches his maximum running speed.', 'Qué tan rápido alcanza su velocidad máxima de carrera.'],
  BodyBalance: ['Holds off physical pressure and keeps his balance in challenges.', 'Aguanta la presión física y mantiene el equilibrio en los choques.'],
  Stamina: ['Endurance: how long he keeps his level during the match.', 'Resistencia: cuánto tiempo mantiene su nivel durante el partido.'],
  KickingPower: ['How much power he puts into shots.', 'Potencia que imprime a sus disparos.'],
  Jump: ['Maximum height he reaches when jumping.', 'Altura máxima que alcanza al saltar.'],
  Tenacity: ['Mental strength: copes with fatigue and recovers from it.', 'Fortaleza mental: afronta el cansancio y se recupera de él.'],
  Teamwork: ['How well he works with teammates, getting into positions to receive passes.', 'Qué tan bien juega con sus compañeros, ofreciéndose para recibir pases.'],
  GoalKeepingSkill: ['Overall goalkeeping ability.', 'Habilidad general como portero.'],
};
// Valores pequeños (post-edición) / small values (post-edit)
const EXTRA_INFO = {
  aa: ['Attack awareness (1–3): willingness to join the attack.', 'Actitud ofensiva (1–3): disposición a sumarse al ataque.'],
  da: ['Defence awareness (1–3): willingness to drop back and defend.', 'Actitud defensiva (1–3): disposición a replegarse y defender.'],
  wfa: ['Weak-foot accuracy (1–8): accuracy with the weaker foot.', 'Precisión con el pie malo (1–8).'],
  wff: ['Weak-foot frequency (1–8): how often he uses the weaker foot.', 'Frecuencia de uso del pie malo (1–8).'],
  form: ['Form / consistency (1–8): steadiness of his performances.', 'Regularidad (1–8): constancia de sus actuaciones.'],
  inj: ['Injury tolerance (A/B/C): A is the most resistant.', 'Resistencia a las lesiones (A/B/C): A es la más resistente.'],
};
// Las 4 letras: cómo las calcula este script (media de habilidades -> E<65.5 · D<73.5 · C<81.5 · B<89.5 · A).
// The 4 letters: how this script computes them (mean of abilities -> E<65.5 · D<73.5 · C<81.5 · B<89.5 · A).
const GRADE_INFO = {
  technique: ['Mean of Header, Dribble, Short/Long Pass (acc. and speed), Shot, Place Kicking, Swerve and Ball Control.', 'Media de Cabeza, Regate, Pase corto/largo (prec. y vel.), Tiro, Balón parado, Efecto y Control.'],
  speed: ['Mean of Response, Explosive Power, Dribble Speed and Top Speed.', 'Media de Reacción, Fuerza explosiva, Vel. de regate y Vel. punta.'],
  physical: ['Mean of Body Balance, Stamina, Jump and Kicking Power (uncalibrated proposal).', 'Media de Equilibrio, Resistencia, Salto y Potencia de tiro (propuesta sin calibrar).'],
  mentality: ['Mean of Tenacity and Teamwork.', 'Media de Fortaleza mental y Juego en equipo.'],
};

// ===== src/model/analyze.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Flujo de un jugador: ficha leída -> posición registrada + ajuste por CA -> resultado completo (todo editable).
// EN: Single-player flow: read page -> registered position + CA adjustment -> full (fully editable) result.

// ES opts:
//   pos, secondary   posición registrada fija / secundarias fijas (por defecto automáticas)
//   auto=true        calibra el factor g hacia el OVA objetivo; auto=false usa el factor manual `g`
//   target           OVA objetivo explícito (por defecto caToPes(CA) + bias)
//   mode, offsets    método de ajuste y ajustes por habilidad (se suman al final, sin límite de ±15)
//   post             {aa, da, wfa, wff, form, inj} sobrescribe valores que no entran en las fórmulas
//   cards            lista final de tarjetas (por defecto las sugeridas)
// EN: opts: fixed registered/secondary positions · auto fit toward the target OVA (or manual factor g) ·
//   explicit target OVA (default caToPes(CA)+bias) · adjustment mode and per-ability offsets (no ±15 limit) ·
//   post-overrides for values outside the formulas · final card list (default: suggested).
// Devuelve / Returns: {raw, r, psd, grades, target, auto, g, mode, useAuto, warnings}; r.suggested = tarjetas propuestas / proposed cards.
function analyze(raw, opts = {}) {
  const mode = opts.mode || 'split', offsets = opts.offsets || {};
  const hasCA = raw.ca != null && !isNaN(raw.ca);
  const clampT = v => Math.max(PES_MIN_OVA, Math.min(99, v));
  const target = opts.target != null ? clampT(opts.target) : hasCA ? clampT(caToPes(raw.ca) + (opts.bias || 0)) : null;
  const useAuto = opts.auto !== false && target != null;
  let pos = opts.pos, g = useAuto ? 0 : (opts.g || 0), auto = null;
  if (useAuto) {
    // El ajuste se calibra SIN los offsets manuales: editar una habilidad no recalibra el resto.
    // The fit ignores the manual offsets: editing one ability does not recalibrate the rest.
    if (pos) { const f = findFactor(raw, { pos, offsets: {}, mode, target }); g = f.g; auto = { pos, g, diff: f.diff, from: null, manual: true }; }
    else { auto = autoRegistered(raw, { offsets: {}, mode, target }); pos = auto.pos; g = auto.g; }
  }
  const r = computePlayer(raw, { pos, offsets, global: g, mode, secondary: opts.secondary });
  r.suggested = r.cards.slice();
  const p = opts.post || {};
  if (p.aa != null) r.o.AttackAwareness = p.aa;
  if (p.da != null) r.o.DefenceAwareness = p.da;
  if (p.wfa != null) r.o.WeakFootAccuracy = p.wfa;
  if (p.wff != null) r.o.WeakFootFrequency = p.wff;
  if (p.form != null) r.form = p.form;
  if (p.inj != null) r.inj = p.inj;
  if (opts.cards) r.cards = opts.cards.slice();
  const warnings = [];
  if (raw.injuryProneness==null) warnings.push('noInjury');   // faltan atributos ocultos / hidden attributes missing
  if (!hasCA) warnings.push('noCA');
  return { raw, r, psd: toPSD(raw, r), grades: computeGrades(r.o), target, auto, g, mode, useAuto, warnings };
}

// ===== src/output/psd.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Salida PSD para pegar en el PES 2013 Editor.
// EN: PSD output to paste into the PES 2013 Editor.

const PSD_LABEL = {Attack:'Attack',Defence:'Defence',BodyBalance:'Body Balance',Stamina:'Stamina',TopSpeed:'Top Speed',Responsiveness:'Response',ExplosivePower:'Explosive Power',DribbleAccuracy:'Dribble Accuracy',DribbleSpeed:'Dribble Speed',ShortPassAccuracy:'Short Pass Accuracy',ShortPassSpeed:'Short Pass Speed',LongPassAccuracy:'Long Pass Accuracy',LongPassSpeed:'Long Pass Speed',ShotAccuracy:'Shot Accuracy',KickingPower:'Kicking Power',PlaceKicking:'Place Kicking',Swerve:'Swerve',HeaderAccuracy:'Header Accuracy',Jump:'Jump',BallControl:'Ball Controll',Tenacity:'Tenacity',Teamwork:'Teamwork',GoalKeepingSkill:'Goal Keeping Skills'};

function toPSD(raw,r){
  const L=[];
  L.push('Name: '+raw.name);
  L.push('Shirtname: '+(raw.shirtName!=null?raw.shirtName:shirtName(raw.name)));   // raw.shirtName = edición manual / manual edit
  L.push('Nationality: '+natLabel(raw.nationality));
  L.push('Age: '+r.P.Age);
  L.push('Foot: '+(raw.foot==='Left'?'L':'R'));
  L.push('Height: '+r.height);
  L.push('Weight: '+r.weight);
  L.push('Position: '+r.pos+'*'+(r.secondary&&r.secondary.length?', '+r.secondary.join(', '):''));
  L.push('Attack Awareness: '+r.o.AttackAwareness);
  L.push('Defence Awareness: '+r.o.DefenceAwareness);
  for(const k of ABILITY_KEYS) L.push(PSD_LABEL[k]+': '+Math.round(r.o[k]));
  L.push('Injury Tolerance: '+r.inj);
  L.push('Form: '+r.form);
  L.push('Weak Foot Accuracy: '+r.o.WeakFootAccuracy);
  L.push('Weak Foot Frequency: '+r.o.WeakFootFrequency);
  for(const c of r.cards) L.push(c);
  return L.join('\r\n');
}

// ===== src/reader/fminside.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Lector de la ficha de jugador abierta en FMInside (solo la página del usuario).
// EN: Reader for the FMInside player page the user has open (only that page).

function readPage(doc){
  doc=doc||document;
  const q=(s,r)=> (r||doc).querySelector(s);
  const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const rows=doc.querySelectorAll('tr[data-profile-stat]');
  if(!rows.length) return null;
  const attrs={}; let max=0;
  rows.forEach(tr=>{
    const code=tr.getAttribute('data-profile-stat'); const td=tr.querySelector('.profile-stat-value');
    const v=td?td.getAttribute('data-profile-value'):null;
    const n=(v===null||v==='')?null:Number(v); attrs[code]=(n==null||isNaN(n))?null:n; if(n>max)max=n;
  });
  if(max>20){ for(const k in attrs) if(attrs[k]!=null) attrs[k]=Math.round(attrs[k]/5); }
  const info={}; doc.querySelectorAll('#player li').forEach(li=>{ const k=txt(li.querySelector('.key')).replace(/:$/,''); const v=li.querySelector('.value'); if(k) info[k]=v; });
  const name=txt(q('.player-hero h1'))||txt(q('h1'));
  let nationality=''; doc.querySelectorAll('.player-hero-eyebrow-link').forEach(a=>{ if(a.querySelector('.player-hero-nation-flag')||/\/players\/[a-z]{2,3}(-[a-z]{2,4})?$/i.test(a.getAttribute('href')||'')) { nationality=txt(a); } });
  // Roles de FMInside (JSON embebido): solo fase 1 (con balón) / FMInside roles (embedded JSON): phase 1 only (in possession)
  let roles=[]; try{ const j=JSON.parse((q('script[data-player-profile-data]')||{}).textContent||'{}'); roles=(j.roles||[]).filter(r=>r.phase===1).map(r=>({name:r.name,score:r.score,positions:r.positions})); }catch(e){}
  const canon=(q('link[rel="canonical"]')||{}).href||(doc.location&&doc.location.href)||'';
  const idm=canon.match(/\/players\/[^/]+\/(\d+)/)||canon.match(/\/(\d{4,})-/); const id=idm?idm[1]:'';
  const club=info['Club']?txt(info['Club']):'';
  const ageT=info['Age']?txt(info['Age']):''; const age=parseInt(ageT)||null;
  const hT=info['Height']?txt(info['Height']):''; const heightCm=parseInt(hT)||0;
  const fT=info['Footedness']?txt(info['Footedness']):'';
  const foot=/left/i.test(fT)&&!/right/i.test(fT)?'Left':(/right/i.test(fT)&&!/left/i.test(fT)?'Right':'Either');
  const wf=info['Weak foot']?info['Weak foot'].querySelector('.is-filled'):null; const weakStars=wf?(wf.textContent.match(/★/g)||[]).length:3;
  let posVals={}; try{ const js=JSON.parse(q('script[data-player-profile-data]').textContent); for(const [c,o] of Object.entries(js.positions||{})) posVals[c]=o.value; }catch(e){}
  const moves=[...doc.querySelectorAll('.player-preferred-moves .player-preferred-move-label')].map(txt);
  let injuryProneness=null; const inj=q('#injury-proneness td.stat'); if(inj){ const n=parseInt(txt(inj)); if(!isNaN(n)) injuryProneness=n; }
  // ES Alternativa si el selector original no existe: busca un elemento 'injury' con un número. EN Fallback if the original selector is missing: look for an 'injury' element holding a number.
  if(injuryProneness==null){ for(const el of doc.querySelectorAll('[id*="injur" i],[class*="injur" i],[data-profile-stat*="injur" i]')){ const m=(el.getAttribute('data-profile-value')||el.textContent||'').match(/(\d+)\s*$/); const n=m?parseInt(m[1]):NaN; if(!isNaN(n)&&n>=1&&n<=20){ injuryProneness=n; break; } } }
  const cards=[...doc.querySelectorAll('.player-hero-ratings .card')].map(e=>parseInt(txt(e)));
  return {id,club,roles,name,nationality,age,heightCm,foot,weakStars,attrs,posVals,moves,injuryProneness,ca:isNaN(cards[0])?null:cards[0],pa:isNaN(cards[1])?null:cards[1],loggedIn:injuryProneness!=null||!!q('.player-hidden-attributes #consistency')};
}

// ===== src/ui/i18n.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Textos de la interfaz (ES por defecto, EN opcional) y nombres de posiciones/tarjetas.
// EN: UI strings (ES default, EN optional) and position/card names.

let LANG = 'es';
try { const l = localStorage.getItem('fm2pes_lang'); if (l === 'en' || l === 'es') LANG = l; } catch (e) {}
function setLang(l) { LANG = l; try { localStorage.setItem('fm2pes_lang', l); } catch (e) {} }

const STR = {
  es: {
    title: 'FM → PES 2013', tab1: 'Información del jugador', tab2: 'Habilidad', tab3: 'Habilidad', tab4: 'Posición',
    tab5: 'Características', tab6: 'Hoja de progreso', tab7: 'Cancha',
    country: 'País', team: 'Equipo', age: 'Edad', height: 'Altura', weight: 'Peso', foot: 'Pierna buena',
    ovr: 'Valoración general', technique: 'Técnica', speed: 'Velocidad', physical: 'Estado físico', mentality: 'Entereza',
    attack: 'Ataque', defence: 'Defensa', header: 'Prec. rem. de cabeza', dribbleAcc: 'Habilidad de regate',
    spAcc: 'Precisión de pase corto', spSpd: 'Velocidad de pase corto', lpAcc: 'Precisión de pase largo', lpSpd: 'Velocidad de pase largo',
    shot: 'Precisión en el tiro', placeKick: 'Balón parado', swerve: 'Efecto', ballCtl: 'Control del balón',
    wfAcc: 'Prec. pie malo', wfFreq: 'Uso de pie malo', gk: 'Habilidad de portero', resp: 'Cap. de reacción',
    explosive: 'Fuerza explosiva', dribbleSpd: 'Velocidad de regate',
    topSpeed: 'Velocidad punta', balance: 'Equilibrio', stamina: 'Resistencia', kickPow: 'Potencia de tiro', jump: 'Salto',
    injury: 'Res. a las lesiones', attAtt: 'Actitud ofensiva', defAtt: 'Actitud defensiva', form: 'Regularidad',
    tenacity: 'Fort. mental', teamwork: 'Juego en equipo',
    registered: 'Registrada', secondary: 'Secundaria', unavailable: 'No disponible', setRegistered: 'Registrar', toggleSecondary: 'Secundaria',
    cardsSuggested: 'Tarjetas sugeridas', cardsNone: 'Sin tarjetas sugeridas.', cardsDropped: 'Descartadas por tope',
    originStyle: 'Estilo del editor', originMove: 'Tendencia FM', originStats: 'Regla por habilidades',
    droppedWhy: 'Descartada: tope de tarjetas por OVA/posición', capInfo: 'Tope: %s tarjetas (máx. %s P)',
    progressNote: 'Solo la valoración actual (sin proyección).',
    copyPsd: 'Copiar PSD para PES 2013', collapse: 'Contraer panel', expand: 'Expandir panel', copyFor: 'Pégalo en PES 2013 Editor (Wild)', copyTip: 'Copia el texto PSD para pegarlo en PES 2013 Editor', copied: '¡Copiado!', copyFail: 'No se pudo copiar: selecciona el texto y pulsa Ctrl+C.', resetPsd: 'Restaurar',
    psdTitle: 'PSD (editable antes de copiar)', notes: 'Notas del cálculo', level: 'Ajuste de nivel',
    levelInfo: 'CA FM %s ≈ PES OVA %s (±%s; el piso del PES es 54)', levelBias: 'Sesgo OVA', noCA: 'No se lee el CA: sin ajuste de nivel.',
    warnInjury: 'No encontré la propensión a lesiones en la página: Resistencia a lesiones queda en B (cámbiala arriba si quieres).',
    n_gk: 'Atributo de campo %s de portero: se asume %s (FMInside no lo muestra).', n_dyn: 'Atributo %s sin dato: se estima.',
    n_height: 'Altura desconocida: se asume %s cm.', n_weight: 'Peso estimado: %s kg (FMInside no lo da).',
    minimize: 'Minimizar', lang: 'EN', autoFrom: 'Registrada automática (principal FM: %s)', pitchHint: 'Registrada resaltada; secundarias atenuadas.',
    ovaHere: 'OVA en esa posición', starNote: '★ = valoración ajustada al CA',
    vSkills: 'Habilidades', vPitch: 'Cancha', vProgress: 'Progreso', auto: 'Auto', mode: 'Modo', factor: 'Factor',
    m_split: 'split (físicas fijas)', m_scale: 'scale (todas)', m_uniform: 'uniform (±puntos)', resetAdj: 'Restablecer ajustes',
    posHint: 'Clic: registrada · Mayús+clic: secundaria', dragHint: 'Arrastra cualquier valor para editarlo · doble clic: volver al propuesto',
    others: 'Otros', psdToggle: 'PSD', foot2: 'Pie', availableIn: 'Disponibles en %s', otherCards: 'Otras (no disponibles en esta posición)', tipPositions: 'Posiciones', tipAnyPos: 'Cualquier posición', notAvailable: 'No disponible en %s (puedes elegirla igualmente)', suggestedBy: 'sugerida: %s', nameL: 'Nombre', shirtL: 'Camiseta', natL: 'Nación', recapture: 'Reiniciar captura', recaptureTip: 'Vuelve a leer la ficha y descarta todas las ediciones',
    cardsAll: 'Tarjetas', cardsHint: 'clic = elegir · • = sugerida por el script', cardsRestore: 'Restaurar sugeridas', maxCards: 'Máximo del editor: %s tarjetas (quita una para añadir otra)', capOver: '%s tarjetas elegidas, tope sugerido %s (P: %s)', ovaTarget: 'OVA obj.', ovaTargetTip: 'OVA objetivo del autoajuste (por defecto CA→OVA); escribe otro valor para cambiarlo',
    credits: 'Proyecto de fans, sin afiliación con Konami, Sports Interactive ni FMInside. Fórmulas del motor: <a href="https://pespatchs.com/2013/01/pes-2013-editor-2-0.html" target="_blank" rel="noopener">PES 2013 Editor v2.0 by W!Ld@</a> (uso con crédito). Ajuste de nivel, posición automática, tarjetas, topes y panel: <a href="https://github.com/codiletser/fm-to-pes2013" target="_blank" rel="noopener">codiletser</a> (Apache-2.0). Datos de calibración: PES Master, SoFIFA, FMInside.',
  },
  en: {
    title: 'FM → PES 2013', tab1: 'Player information', tab2: 'Skills', tab3: 'Skills', tab4: 'Position',
    tab5: 'Features', tab6: 'Progress sheet', tab7: 'Pitch',
    country: 'Country', team: 'Team', age: 'Age', height: 'Height', weight: 'Weight', foot: 'Strong foot',
    ovr: 'Overall rating', technique: 'Technique', speed: 'Speed', physical: 'Physical', mentality: 'Mentality',
    attack: 'Attack', defence: 'Defence', header: 'Header accuracy', dribbleAcc: 'Dribble accuracy',
    spAcc: 'Short pass accuracy', spSpd: 'Short pass speed', lpAcc: 'Long pass accuracy', lpSpd: 'Long pass speed',
    shot: 'Shot accuracy', placeKick: 'Place kicking', swerve: 'Swerve', ballCtl: 'Ball control',
    wfAcc: 'Weak foot accuracy', wfFreq: 'Weak foot frequency', gk: 'Goalkeeping skills', resp: 'Response',
    explosive: 'Explosive power', dribbleSpd: 'Dribble speed',
    topSpeed: 'Top speed', balance: 'Body balance', stamina: 'Stamina', kickPow: 'Kicking power', jump: 'Jump',
    injury: 'Injury tolerance', attAtt: 'Attack awareness', defAtt: 'Defence awareness', form: 'Form',
    tenacity: 'Tenacity', teamwork: 'Teamwork',
    registered: 'Registered', secondary: 'Secondary', unavailable: 'Unavailable', setRegistered: 'Register', toggleSecondary: 'Secondary',
    cardsSuggested: 'Suggested cards', cardsNone: 'No suggested cards.', cardsDropped: 'Dropped by cap',
    originStyle: 'Editor style', originMove: 'FM tendency', originStats: 'Ability rule',
    droppedWhy: 'Dropped: card cap by OVA/position', capInfo: 'Cap: %s cards (max %s P)',
    progressNote: 'Current rating only (no projection).',
    copyPsd: 'Copy PSD for PES 2013', collapse: 'Collapse panel', expand: 'Expand panel', copyFor: 'Paste it into PES 2013 Editor (Wild)', copyTip: 'Copies the PSD text to paste into PES 2013 Editor', copied: 'Copied!', copyFail: 'Could not copy: select the text and press Ctrl+C.', resetPsd: 'Reset',
    psdTitle: 'PSD (editable before copying)', notes: 'Calculation notes', level: 'Level adjustment',
    levelInfo: 'FM CA %s ≈ PES OVA %s (±%s; the PES floor is 54)', levelBias: 'OVA bias', noCA: 'CA not found: no level adjustment.',
    warnInjury: 'Injury proneness not found on the page: Injury Tolerance defaults to B (change it above if you want).',
    n_gk: 'Goalkeeper outfield attribute %s: assumed %s (FMInside does not show it).', n_dyn: 'Attribute %s missing: estimated.',
    n_height: 'Unknown height: assuming %s cm.', n_weight: 'Estimated weight: %s kg (FMInside does not give it).',
    minimize: 'Minimize', lang: 'ES', autoFrom: 'Automatic registered (FM main: %s)', pitchHint: 'Registered highlighted; secondaries dimmed.',
    ovaHere: 'OVA at that position', starNote: '★ = rating adjusted to CA',
    vSkills: 'Skills', vPitch: 'Pitch', vProgress: 'Progress', auto: 'Auto', mode: 'Mode', factor: 'Factor',
    m_split: 'split (physicals fixed)', m_scale: 'scale (all)', m_uniform: 'uniform (±points)', resetAdj: 'Reset adjustments',
    posHint: 'Click: registered · Shift+click: secondary', dragHint: 'Drag any value to edit it · double-click: back to the proposed one',
    others: 'Other', psdToggle: 'PSD', foot2: 'Foot', availableIn: 'Available at %s', otherCards: 'Others (not available at this position)', tipPositions: 'Positions', tipAnyPos: 'Any position', notAvailable: 'Not available at %s (you can still choose it)', suggestedBy: 'suggested: %s', nameL: 'Name', shirtL: 'Shirt', natL: 'Nation', recapture: 'Reset capture', recaptureTip: 'Re-reads the page and discards every edit',
    cardsAll: 'Cards', cardsHint: 'click = choose · • = suggested by the script', cardsRestore: 'Restore suggested', maxCards: 'Editor maximum: %s cards (remove one to add another)', capOver: '%s cards chosen, suggested cap %s (P: %s)', ovaTarget: 'Target OVA', ovaTargetTip: 'Auto-fit target OVA (default CA→OVA); type another value to change it',
    credits: 'Fan project, not affiliated with Konami, Sports Interactive or FMInside. Engine formulas: <a href="https://pespatchs.com/2013/01/pes-2013-editor-2-0.html" target="_blank" rel="noopener">PES 2013 Editor v2.0 by W!Ld@</a> (used with credit). Level adjustment, automatic position, cards, caps and panel: <a href="https://github.com/codiletser/fm-to-pes2013" target="_blank" rel="noopener">codiletser</a> (Apache-2.0). Calibration data: PES Master, SoFIFA, FMInside.',
  },
};
// %s posicional / positional %s
function t(k, ...a) { let s = (STR[LANG] && STR[LANG][k] != null) ? STR[LANG][k] : (STR.en[k] != null ? STR.en[k] : k); a.forEach(v => { s = s.replace('%s', v); }); return s; }

// Nombres de posición: los de ES están tomados de la captura 5/9 y 1/9 de PES 2013.
// Position names: the ES ones are taken from PES 2013 screenshots 5/9 and 1/9.
const POS_NAME_ES = { CF: 'Delantero centro', SS: 'Segundo punta', LWF: 'Extremo izquierdo', RWF: 'Extremo derecho', AMF: 'Mediapunta', LMF: 'Interior izquierdo', RMF: 'Interior derecho', CMF: 'Mediocentro', DMF: 'Mediocentro defensivo', LB: 'Lateral izquierdo', RB: 'Lateral derecho', CB: 'Central', SWP: 'Líbero', GK: 'Portero' };
const POS_NAME_EN = { CF: 'Centre forward', SS: 'Second striker', LWF: 'Left wing forward', RWF: 'Right wing forward', AMF: 'Attacking midfielder', LMF: 'Left midfielder', RMF: 'Right midfielder', CMF: 'Centre midfielder', DMF: 'Defensive midfielder', LB: 'Left back', RB: 'Right back', CB: 'Centre back', SWP: 'Sweeper', GK: 'Goalkeeper' };
const POS_CODE_ES = { CF: 'DC', SS: 'SP', LWF: 'EI', RWF: 'ED', AMF: 'MP', LMF: 'II', RMF: 'ID', CMF: 'MC', DMF: 'MCD', LB: 'LI', RB: 'LD', CB: 'DC', SWP: 'LIB', GK: 'PT' };
const posCode = p => LANG === 'es' ? POS_CODE_ES[p] : p;
const posName = p => (LANG === 'es' ? POS_NAME_ES : POS_NAME_EN)[p];
// Orden de la captura 5/9 / Order of screenshot 5/9
const POS_ORDER = ['CF', 'SS', 'LWF', 'RWF', 'AMF', 'LMF', 'RMF', 'CMF', 'DMF', 'LB', 'RB', 'CB', 'SWP', 'GK'];

// Nombres de tarjeta en ES: SOLO los verificados en la captura 6/9. El resto cae al nombre del editor (EN).
// Card names in ES: ONLY those verified in screenshot 6/9. The rest fall back to the editor (EN) name.
const CARD_NAME_ES = {P01: 'Diez clásico', P02: 'Destructor', P03: 'Mago del balón', P04: 'Verticalidad', P05: 'As del eslalon', P06: 'Pasador', P07: 'Centrador', P08: 'Omnipresente', P09: 'Llegador', P10: 'Cañonero', P11: 'Baluarte', P12: 'Cazagoles', P13: 'Señuelo', P14: 'Adicto al gol', P15: 'Adalid', P16: 'Hombre de área', P17: 'Lateral ofensivo', P18: 'Delantero atrasado', S01: 'Juego al primer toque', S02: 'Exterior del pie', S14: 'Hab. toque preciso', S03: 'Saque de banda largo', S04: 'As en la manga', S05: 'Correcaminos', S06: 'Cañonero', S07: 'Amago hábil', S08: 'Giro hábil', S09: 'Ruleta hábil', S10: 'Elástica hábil', S11: 'Alzar hábilmente', S12: 'Bicicleta hábil', S13: 'Pisar hábilmente', S15: 'disparo sin rotación de balón', S16: 'volea voladora', S17: 'bicicleta', S18: 'escorpión', S19: 'pase largo preciso', S20: 'dos toques', S21: 'Auto-pase', S22: 'Sombrero', S23: 'regate de 180º', S24: 'Entrada estirada', S25: 'Cabez. en plancha', S26: 'pase largo portero'};
function cardLabel(full) { const code = full.slice(0, 3); return { code, name: (LANG === 'es' && CARD_NAME_ES[code]) || full.slice(4) }; }

// ===== src/ui/theme.css.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: CSS propio y compacto, inspirado en PES 2013 (sin fuentes, logos ni gráficos de Konami).
//     Colores muestreados de las capturas de docs/reference/.
// EN: Own compact CSS, inspired by PES 2013 (no Konami fonts, logos or graphics).
//     Colours sampled from the screenshots in docs/reference/.

const THEME = {
  gk: '#fbb307', def: '#00b0d5', mid: '#91ce00', fwd: '#a70d0d',     // chapas / position tags
  hi: '#fdd511', mid2: '#d9f54c', low: '#ea3f3c', white: '#faffff',   // valores / values (80+, 75–79, red, default)
  cardP: '#e2ce69', cardS: '#90e361',                                  // tarjetas / cards
  glow: '#1ac4ff',                                                     // acento / accent
  grade: ['#9aa0a6', '#5fcf6b', '#d9f54c', '#ff9f2e', '#ea3f3c'],      // letras E→A (propuesta / proposal)
};
const POS_GROUP_COLOR = p => p === 'GK' ? THEME.gk : (p === 'SWP' || p === 'CB' || p === 'LB' || p === 'RB') ? THEME.def : (p === 'LWF' || p === 'RWF' || p === 'SS' || p === 'CF') ? THEME.fwd : THEME.mid;
const valColor = v => v >= 80 ? THEME.hi : v >= 75 ? THEME.mid2 : THEME.white;

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.wrap{position:fixed;right:12px;bottom:12px;z-index:2147483647;width:780px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);display:flex;flex-direction:column;
  background:rgba(14,16,22,.95);color:${THEME.white};border:1px solid rgba(255,255,255,.14);border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.6);
  font:600 12px/1.2 "Arial Narrow","Roboto Condensed","Segoe UI",system-ui,sans-serif;letter-spacing:.2px;user-select:none}
.wrap.min{width:360px}.wrap.min .body,.wrap.min .copybar .hint{display:none}.copybar .sum{display:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.wrap.min .copybar .sum{display:block}.copybar .ib{flex:0 0 auto}
.body{overflow:auto;padding:8px 10px 6px}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}
.ib{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:3px;padding:1px 7px}
.ib:hover{background:rgba(255,255,255,.18)}
.idrow{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;padding-bottom:6px;border-bottom:2px dotted rgba(255,255,255,.4)}
.idrow label{display:inline-flex;align-items:center;gap:3px;font-weight:400;font-size:11px;opacity:.95}
.idrow input,.idrow select{background:#0a0c10;border:1px solid #444;border-radius:3px;padding:2px 4px;min-width:0}
.idrow .sp{flex:1}
.main{display:grid;grid-template-columns:196px 1fr;gap:12px;padding-top:8px}
.mp{position:relative;width:196px;height:272px;border:2px solid rgba(255,255,255,.8);border-radius:4px;overflow:hidden;
  background:repeating-linear-gradient(#87ae4b 0 27px,#7aa440 27px 54px)}
.ln{position:absolute;border:1px solid rgba(255,255,255,.7);pointer-events:none}
.ln.c{left:0;right:0;top:50%;border-width:1px 0 0}
.ln.ct{left:50%;top:50%;width:44px;height:44px;border-radius:50%;transform:translate(-50%,-50%)}
.ln.bx{left:50%;width:100px;height:36px;transform:translateX(-50%)}.ln.bx.t{top:0;border-top:0}.ln.bx.b{bottom:0;border-bottom:0}
.pc{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:0;background:none;border:0;padding:0;width:40px;line-height:1}
.pc em{font-style:normal;font-weight:800;font-size:13px;text-shadow:0 0 2px #000,0 0 3px #000}
.pc i{font-style:normal;font-size:10px;font-weight:700;background:#262626;border-left:3px solid var(--c);padding:1px 4px;color:#fff;min-width:30px;text-align:center}
.pc.sec i{background:#3a3a3a}
.pc.reg{background:rgba(0,0,0,.35);outline:2px solid ${THEME.glow};outline-offset:1px;border-radius:2px;z-index:2}
.pc.off{opacity:.32;filter:grayscale(.4) brightness(.7)}
.pc:hover{opacity:1;filter:none;z-index:3}
.rt{display:flex;flex-direction:column;gap:6px;min-width:0}
.top{display:flex;align-items:center;gap:8px}
.ovr{display:flex;flex-direction:column;align-items:center;min-width:60px}
.ovr input{text-align:center;font-weight:800}
.ovr small{font-size:9px;font-weight:400;opacity:.65}.ovr .big small{font-size:11px;vertical-align:top}
.gr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1}
.gr div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);padding:2px 6px;display:flex;justify-content:space-between;align-items:center}
.gr span{opacity:.8;font-size:10px}.gr b{font-size:14px;font-style:italic}
.grid{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
.sk{display:grid;grid-template-columns:1fr 54px 22px;align-items:center;gap:5px;height:19px;padding:0 3px;border-radius:2px;cursor:ew-resize;touch-action:none}
.sk:hover{background:linear-gradient(90deg,#1ac4ff2e,transparent)}
.sk .lb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk .vv{text-align:right;font-weight:800}
.sk.mod .lb::after,.dn.mod::after{content:" ●";color:${THEME.glow};font-size:8px}
.bar{height:5px;background:#1b1b1b;border:1px solid #3a3a3a;border-radius:2px;overflow:hidden}.bar i{display:block;height:100%}
.oth{display:flex;flex-wrap:wrap;gap:4px 6px}
.dn{display:inline-flex;gap:5px;align-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:3px;padding:2px 6px;cursor:ew-resize;touch-action:none;font-weight:400;font-size:11px}
.dn:hover{border-color:${THEME.glow}}.dn b{font-weight:800;font-size:13px;min-width:10px;text-align:right}
.hint{font-weight:400;font-size:10px;opacity:.55}
.cardsec{padding-top:8px;margin-top:8px;border-top:1px solid rgba(255,255,255,.12)}
.cardsec h4{margin:0 0 4px;font-size:11px;font-weight:600;display:flex;gap:10px;align-items:baseline}
.cardsec h4 span{font-weight:400;opacity:.65;font-size:10px}
.cards{display:flex;flex-wrap:wrap;gap:3px}
.chip{display:inline-flex;align-items:center;gap:3px;border:1px solid rgba(255,255,255,.18);border-radius:2px;padding:0 5px 0 0;background:rgba(0,0,0,.3);opacity:.5;font-size:11px;height:18px}
.chip .cd{color:var(--c);font-weight:800;padding:0 3px}
.chip:hover{opacity:1}
.chip.on{opacity:1;border-color:var(--c);background:rgba(255,255,255,.06)}.chip.on .cd{background:var(--c);color:#111}
.chip.sug:not(.on){opacity:.85;border-style:dashed;border-color:var(--c)}
.chip.sug::after{content:"•";color:${THEME.glow};margin-left:2px}
.warnc{color:#ff9f2e}
.chip.na{opacity:.28}.chip.na.on{opacity:.9;border-style:dashed}.chip.on.na .cd{background:#ff9f2e}
.sub{font-weight:400;font-size:10px;opacity:.6;margin:5px 0 2px}
.tip{color:${THEME.white};font-family:"Arial Narrow","Roboto Condensed","Segoe UI",system-ui,sans-serif;position:fixed;z-index:2147483647;max-width:310px;background:#07090d;border:1px solid #4a5568;border-radius:4px;padding:6px 8px;font-weight:400;font-size:12px;line-height:1.35;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.6);user-select:none}
.tip b{display:block;font-weight:700;margin-bottom:2px}.tip i{display:block;font-style:normal;opacity:.65;font-size:11px;margin-top:3px}
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:7px 0 2px;border-top:1px solid rgba(255,255,255,.12);margin-top:8px;font-weight:400;font-size:11px}
.ctl label{display:inline-flex;align-items:center;gap:4px}
.ctl input[type=range]{width:90px}.ctl .sp{flex:1}
select,input[type=number]{background:#0a0c10;border:1px solid #444;border-radius:3px;padding:1px 3px}
.warn .x{margin-left:auto;background:none;border:0;color:inherit;cursor:pointer;font-size:13px;padding:0 2px;opacity:.8}.warn{display:flex;gap:8px;align-items:flex-start;background:#5a2a12;border:1px solid #ff9f2e;border-radius:3px;padding:3px 6px;font-weight:400;font-size:11px;margin-bottom:6px}
.copybar{display:flex;align-items:center;gap:10px;padding:8px 10px 0}.wrap.min .copybar{padding-bottom:8px}.copybar .hint{margin-left:auto}.btn.big{padding:4px 14px;flex:0 0 auto}.btn{background:linear-gradient(#2d7de6,#1f5db8);border:0;border-radius:3px;padding:4px 12px;font-weight:700}.btn:hover{filter:brightness(1.15)}
details{margin-top:6px;font-weight:400}details summary{cursor:pointer;font-weight:600}
textarea{width:100%;height:84px;margin-top:4px;background:#0a0c10;color:#cfe8ff;border:1px solid #333;border-radius:3px;font:11px/1.3 ui-monospace,Consolas,monospace;padding:5px;resize:vertical;user-select:text}
.psdln{display:flex;gap:6px;align-items:center;margin-top:4px}.msg{font-size:11px;opacity:.85}
ul{margin:3px 0 0 16px;padding:0;font-size:11px}
.cred{margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.1);font-weight:400;font-size:10px;opacity:.6;line-height:1.35}
.cred a{color:${THEME.glow};text-decoration:none}.cred a:hover{text-decoration:underline}
`;

// ===== src/ui/components.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Componentes del panel (devuelven HTML como texto): barra, letra, chapa, mini estadio, número arrastrable, tarjeta.
// EN: Panel components (return HTML as text): bar, grade, tag, mini stadium, draggable number, card chip.

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ES Barra con el relleno del color del tramo. / EN Bar whose fill takes the tier colour.
function barHTML(v) { const w = Math.max(0, Math.min(100, v)); return `<span class="bar"><i style="width:${w}%;background:${valColor(v)}"></i></span>`; }

// ES Fila de habilidad arrastrable (1–99). `mod` = tiene ajuste manual. / EN Draggable ability row (1–99). `mod` = manually adjusted.
function skillRow(label, v, key, mod) {
  return `<div class="sk${mod ? ' mod' : ''}" data-k="${key}" data-tip="sk:${key}"><span class="lb">${esc(label)}</span>${barHTML(v)}<span class="vv" style="color:${valColor(v)}">${esc(v)}</span></div>`;
}

// ES Número pequeño arrastrable (awareness, pie débil, forma, lesión). / EN Small draggable number (awareness, weak foot, form, injury).
function dnum(label, v, key, mod) { return `<span class="dn${mod ? ' mod' : ''}" data-ex="${key}" data-tip="ex:${key}">${esc(label)}<b>${esc(v)}</b></span>`; }

// ES Letra de grado (E–A). / EN Grade letter (E–A).
function gradeHTML(g) { return `<b style="color:${THEME.grade[g.level]}">${g.letter}</b>`; }

// ES Coordenadas (x, y en %) de cada posición en el mini estadio; arriba = ataque.
// EN Coordinates (x, y in %) of each position on the mini stadium; top = attack.
const MINI_XY = { CF: [50, 10], SS: [50, 23], LWF: [14, 20], RWF: [86, 20], AMF: [50, 36], LMF: [12, 47], RMF: [88, 47], CMF: [50, 49], DMF: [50, 61], LB: [12, 72], RB: [88, 72], CB: [50, 73], SWP: [50, 84], GK: [50, 95] };

// ES Mini estadio: cada posición muestra su OVA. Registrada resaltada, secundarias encendidas, el resto atenuado.
// Clic = registrada · Mayús+clic = secundaria. Admite un jugador (hoy) y se puede ampliar a un 11.
// EN Mini stadium: every position shows its OVA. Registered highlighted, secondaries lit, the rest dimmed.
// Click = registered · Shift+click = secondary. One player today; can grow into a full XI.
function miniPitch(r) {
  const cells = POS_ORDER.map(p => {
    const [x, y] = MINI_XY[p], ova = r.ovaSame[p], cls = p === r.pos ? 'reg' : r.secondary.includes(p) ? 'sec' : 'off';
    return `<button class="pc ${cls}" data-act="pos" data-p="${p}" style="left:${x}%;top:${y}%;--c:${POS_GROUP_COLOR(p)}" data-tip="pos:${p}"><em style="color:${valColor(ova)}">${ova}</em><i>${esc(posCode(p))}</i></button>`;
  }).join('');
  return `<div class="mp"><div class="ln c"></div><div class="ln bx t"></div><div class="ln bx b"></div><div class="ln ct"></div>${cells}</div>`;
}

// ES Chip de tarjeta del catálogo: `on` = elegida, `sug` = sugerida por el script. P dorado, S verde.
// EN Catalogue card chip: `on` = chosen, `sug` = suggested by the script. P gold, S green.
function cardChip(full, { on = false, sug = false, na = false } = {}) {
  const { code, name } = cardLabel(full), color = code[0] === 'P' ? THEME.cardP : THEME.cardS;
  return `<button class="chip${on ? ' on' : ''}${sug ? ' sug' : ''}${na ? ' na' : ''}" style="--c:${color}" data-act="card" data-card="${esc(full)}" data-tip="card:${code}"><span class="cd">${code}</span>${esc(name)}</button>`;
}

// ===== src/ui/panel.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Panel compacto (Shadow DOM), sin encabezado ni pestañas. Todo lo que entra al PSD es editable;
//     por defecto se usa todo lo propuesto por el script.
// EN: Compact panel (Shadow DOM), no header or tabs. Everything that goes into the PSD is editable;
//     by default everything proposed by the script is used.

// ES Copia: GM_setClipboard con respaldo a navigator.clipboard. / EN Copy: GM_setClipboard with navigator.clipboard fallback.
async function copyText(text) {
  try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  return false;
}

// ES Números pequeños editables: clave -> [mín, máx, valor actual]. La lesión es A/B/C (índice 0–2).
// EN Small editable numbers: key -> [min, max]. Injury is A/B/C (index 0–2).
const MAX_CARDS = 11; // ES Límite duro del editor (11 casillas). EN Editor hard limit (11 slots).
const EXTRA_RANGE = { aa: [1, 3], da: [1, 3], wfa: [1, 8], wff: [1, 8], form: [1, 8], inj: [0, 2] };
const INJ = ['A', 'B', 'C'];
const SKILL_ROWS = [
  ['attack', 'Attack'], ['defence', 'Defence'], ['header', 'HeaderAccuracy'], ['dribbleAcc', 'DribbleAccuracy'],
  ['spAcc', 'ShortPassAccuracy'], ['spSpd', 'ShortPassSpeed'], ['lpAcc', 'LongPassAccuracy'], ['lpSpd', 'LongPassSpeed'],
  ['shot', 'ShotAccuracy'], ['placeKick', 'PlaceKicking'], ['swerve', 'Swerve'], ['ballCtl', 'BallControl'],
  ['resp', 'Responsiveness'], ['explosive', 'ExplosivePower'], ['dribbleSpd', 'DribbleSpeed'], ['topSpeed', 'TopSpeed'],
  ['balance', 'BodyBalance'], ['stamina', 'Stamina'], ['kickPow', 'KickingPower'], ['jump', 'Jump'],
  ['tenacity', 'Tenacity'], ['teamwork', 'Teamwork'], ['gk', 'GoalKeepingSkill'],
];

function createPanel(raw0) {
  const host = document.createElement('div'); host.id = 'fm2pes-host';
  const sh = host.attachShadow({ mode: 'open' });
  let cap = raw0;                                    // captura actual de la ficha / current page capture
  const fresh = () => ({ min: false, id: {}, pos: null, secondary: null, auto: true, mode: 'split', g: 0, target: null, offsets: {}, post: {}, cards: null, psd: null, psdOpen: false, msg: '' });
  let st = fresh(), A;
  // ES Ficha efectiva = captura + ediciones de identidad. EN Effective page = capture + identity edits.
  const effRaw = () => ({ ...cap, ...st.id });
  const recompute = () => {
    A = analyze(effRaw(), { pos: st.pos || undefined, secondary: st.secondary || undefined, auto: st.auto, mode: st.mode, g: st.g, target: st.target, offsets: st.offsets, post: st.post, cards: st.cards || undefined });
    st.psd = null;
  };
  recompute();

  const nEdits = () => Object.keys(st.offsets).length + Object.keys(st.post).length + Object.keys(st.id).length + (st.cards ? 1 : 0) + (st.pos ? 1 : 0) + (st.target != null ? 1 : 0);
  const noteText = n => n.k === 'gk' ? t('n_gk', n.f, n.v) : n.k === 'dyn' ? t('n_dyn', n.f) : n.k === 'height' ? t('n_height', n.v) : n.k === 'weight' ? t('n_weight', n.v) : '';
  const extraVal = k => k === 'aa' ? A.r.o.AttackAwareness : k === 'da' ? A.r.o.DefenceAwareness : k === 'wfa' ? A.r.o.WeakFootAccuracy : k === 'wff' ? A.r.o.WeakFootFrequency : k === 'form' ? A.r.form : INJ.indexOf(A.r.inj);

  let render = function () {
    const keepScroll = (sh.querySelector('.body') || {}).scrollTop || 0;
    const { r, grades } = A, eff = effRaw(), ova = r.ovaSame[r.pos], hasTarget = A.target != null, [lo, hi] = ADJUST_RANGE[st.mode];
    const demonym = natLabel(eff.nationality), notes = r.notes.map(noteText).filter(Boolean);
    const shirt = eff.shirtName != null ? eff.shirtName : shirtName(eff.name);
    const ex = [['attAtt', 'aa'], ['defAtt', 'da'], ['wfAcc', 'wfa'], ['wfFreq', 'wff'], ['form', 'form'], ['injury', 'inj']]
      .map(([l, k]) => dnum(t(l), k === 'inj' ? r.inj : extraVal(k), k, st.post[k] != null)).join('');
    // Tarjetas: catálogo completo; elegidas = A.r.cards; sugeridas = A.r.suggested
    const sel = new Set(r.cards), sug = new Set(r.suggested), m = new Set(eff.moves || []);
    const capN = cardCap(r.pos, ova), capP = ova >= 90 ? 3 : 2, nP = r.cards.filter(c => c[0] === 'P').length;
    const fits = c => cardFits(c.slice(0, 3), r.pos), chip = c => cardChip(c, { on: sel.has(c), sug: sug.has(c), na: !fits(c) });
    const allCards = [...CARD_P_LIST, ...CARD_S_LIST], okCards = allCards.filter(fits), otherCards = allCards.filter(c => !fits(c));
    const over = r.cards.length > capN || nP > capP;
    sh.innerHTML = `<style>${CSS}</style><div class="wrap${st.min ? ' min' : ''}"><div class="copybar"><button class="btn big" data-act="copy" title="${esc(t('copyTip'))}">${t('copyPsd')}</button><span class="msg">${esc(st.msg)}</span><span class="hint">${esc(t('copyFor'))}</span><button class="ib" data-act="min" title="${esc(t(st.min ? 'expand' : 'collapse'))}">${st.min ? '▴' : '▾'}</button><span class="sum"><b style="color:${valColor(ova)}">${ova}</b> ${esc(posCode(r.pos))} · ${esc(eff.name)}</span></div>
    <div class="body">
      <div class="idrow">
        <label>${t('nameL')}<input data-id="name" value="${esc(eff.name)}" size="18"></label>
        <label>${t('shirtL')}<input data-id="shirtName" value="${esc(shirt)}" size="10" maxlength="15"></label>
        <label>${t('natL')}<select data-id="nationality">${NAT_ROWS.map(([n, d]) => `<option value="${esc(n)}"${d === demonym ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label>${t('age')}<input type="number" data-id="age" value="${r.P.Age}" min="15" max="50" style="width:46px"></label>
        <label>${t('height')}<input type="number" data-id="heightCm" value="${r.height}" min="100" max="250" style="width:52px"></label>
        <label>${t('weight')}<input type="number" data-id="weightKg" value="${r.weight}" min="30" max="150" style="width:50px"></label>
        <label>${t('foot')}<select data-id="foot"><option value="Right"${eff.foot !== 'Left' ? ' selected' : ''}>${LANG === 'es' ? 'D' : 'R'}</option><option value="Left"${eff.foot === 'Left' ? ' selected' : ''}>${LANG === 'es' ? 'I' : 'L'}</option></select></label>
        <span class="sp"></span>
        <button class="ib" data-act="recapture" title="${esc(t('recaptureTip'))}">↻ ${t('recapture')}</button>
        <button class="ib" data-act="lang">${t('lang')}</button></div>
      ${A.warnings.includes('noInjury') && !st.hideWarn ? `<div class="warn" style="margin-top:6px"><span>${t('warnInjury')}</span><button class="x" data-act="hidewarn" title="×">×</button></div>` : ''}
      <div class="main">
        <div>${miniPitch(r)}<div class="hint" style="margin-top:4px">${esc(t('posHint'))}${A.auto && A.auto.from ? '<br>' + esc(t('autoFrom', A.auto.from)) : ''}</div></div>
        <div class="rt">
          <div class="top"><div class="ovr"><span class="big" style="font-size:28px;font-weight:800;font-style:italic;color:${valColor(ova)}">${hasTarget ? '<small>★</small>' : ''}${ova}</span>
              ${hasTarget ? `<small title="${esc(t('ovaTargetTip'))}">${t('ovaTarget')}</small><input type="number" data-act="target" min="54" max="99" value="${A.target}" ${st.auto ? '' : 'disabled'} style="width:46px">` : ''}</div>
            <div class="gr">${GRADE_KEYS.map(k => `<div data-tip="gr:${k}"><span>${t(k)}</span>${gradeHTML(grades[k])}</div>`).join('')}</div></div>
          <div class="grid">${SKILL_ROWS.map(([l, k]) => skillRow(t(l), Math.round(r.o[k]), k, !!st.offsets[k])).join('')}</div>
          <div class="oth">${ex}</div><div class="hint">${esc(t('dragHint'))}</div>
        </div></div>
      <div class="cardsec"><h4>${t('cardsAll')} <b>${r.cards.length}/${MAX_CARDS}</b> <span>${esc(t('cardsHint'))}</span>${st.cards ? `<button class="ib" data-act="cardsreset">${t('cardsRestore')}</button>` : ''}${over ? `<span class="warnc">${esc(t('capOver', r.cards.length, capN, capP))}</span>` : ''}</h4>
        <div class="sub">${esc(t('availableIn', posName(r.pos)))}</div><div class="cards">${okCards.map(chip).join('')}</div>${otherCards.length ? `<div class="sub">${esc(t('otherCards'))}</div><div class="cards">${otherCards.map(chip).join('')}</div>` : ''}</div>
      <div class="ctl">
        ${A.target != null || cap.ca != null ? `<label><input type="checkbox" data-act="auto" ${st.auto ? 'checked' : ''}>${t('auto')}${raw0.ca != null ? ' (CA ' + raw0.ca + ' → ' + A.target + ')' : ''}</label>` : `<span>${t('noCA')}</span>`}
        ${!st.auto || A.target == null ? `<label>${t('factor')}<input type="range" min="${lo}" max="${hi}" data-act="g" value="${st.g}"><b>${st.g}</b></label>` : ''}
        <label>${t('mode')}<select data-act="mode">${['split', 'scale', 'uniform'].map(x => `<option value="${x}"${x === st.mode ? ' selected' : ''}>${esc(t('m_' + x))}</option>`).join('')}</select></label>
        <span class="sp"></span>${nEdits() ? `<button class="ib" data-act="resetadj">${t('resetAdj')} (${nEdits()})</button>` : ''}
</div>
      <details${st.psdOpen ? ' open' : ''} data-act="psdtoggle"><summary>${t('psdTitle')}</summary>
        <textarea spellcheck="false" data-act="psd" aria-label="PSD">${esc(st.psd != null ? st.psd : A.psd.replace(/\r\n/g, '\n'))}</textarea>
        <div class="psdln"><button class="ib" data-act="reset">${t('resetPsd')}</button></div>${notes.length ? `<ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</details>
      <div class="cred">${t('credits')}</div></div></div>`;
    const b = sh.querySelector('.body'); if (b) b.scrollTop = keepScroll;
  };

  // ---- Arrastre / Dragging ----
  // ES Habilidades: la posición horizontal sobre la barra fija el valor (1–99) y se guarda como offset (valor − base).
  //    Números pequeños: 10 px = 1 paso. Doble clic = volver al valor propuesto.
  // EN Abilities: horizontal position over the bar sets the value (1–99), stored as offset (value − base).
  //    Small numbers: 10 px = 1 step. Double-click = back to the proposed value.
  let drag = null, raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; recompute(); render(); }); };
  function dragTo(x) {
    if (drag.type === 'sk') {
      const v = Math.max(1, Math.min(99, Math.round((x - drag.left) / drag.width * 100))), off = v - drag.base;
      if (off) st.offsets[drag.k] = off; else delete st.offsets[drag.k];
    } else {
      const [lo, hi] = EXTRA_RANGE[drag.k], v = Math.max(lo, Math.min(hi, drag.v0 + Math.round((x - drag.x0) / 10)));
      st.post[drag.k] = drag.k === 'inj' ? INJ[v] : v;
    }
    schedule();
  }
  sh.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const row = e.target.closest('.sk'), dn = e.target.closest('.dn');
    if (row) { const bar = row.querySelector('.bar').getBoundingClientRect(), k = row.dataset.k; drag = { type: 'sk', k, left: bar.left, width: bar.width, base: Math.round(A.r.o[k]) - (st.offsets[k] || 0) }; }
    else if (dn) { const k = dn.dataset.ex; drag = { type: 'dn', k, x0: e.clientX, v0: extraVal(k) }; }
    else return;
    e.preventDefault(); if (drag.type === 'sk') dragTo(e.clientX);
    const move = ev => dragTo(ev.clientX), up = () => { drag = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  sh.addEventListener('dblclick', e => {
    const row = e.target.closest('.sk'), dn = e.target.closest('.dn');
    if (row) delete st.offsets[row.dataset.k]; else if (dn) delete st.post[dn.dataset.ex]; else return;
    recompute(); render();
  });

  sh.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled || el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'DETAILS') return;
    const act = el.dataset.act;
    if (act === 'min') st.min = !st.min;
    else if (act === 'lang') setLang(LANG === 'es' ? 'en' : 'es');
    else if (act === 'recapture') { cap = readPage(document) || cap; st = fresh(); recompute(); }
    else if (act === 'pos') {
      const p = el.dataset.p;
      if (e.shiftKey) {                          // secundaria / secondary
        if (p === A.r.pos) return;
        const cur = A.r.secondary.slice(), i = cur.indexOf(p); if (i >= 0) cur.splice(i, 1); else cur.push(p);
        st.pos = A.r.pos; st.secondary = cur;
      } else if (p === A.r.pos && st.pos) { st.pos = null; st.secondary = null; }   // vuelve a automática / back to automatic
      else { st.pos = p; st.secondary = null; }
      recompute();
    }
    else if (act === 'card') { const c = el.dataset.card, cur = A.r.cards.slice(), i = cur.indexOf(c); if (i >= 0) cur.splice(i, 1); else if (cur.length >= MAX_CARDS) { st.msg = t('maxCards', MAX_CARDS); render(); return; } else cur.push(c); st.msg = ''; cur.sort(); st.cards = cur; recompute(); }
    else if (act === 'cardsreset') { st.cards = null; recompute(); }
    else if (act === 'resetadj') { const keep = st.min; st = fresh(); st.min = keep; recompute(); }
    else if (act === 'hidewarn') { st.hideWarn = true; }
    else if (act === 'reset') { st.psd = null; st.msg = ''; }
    else if (act === 'copy') {
      const ta = sh.querySelector('textarea'); const text = (ta ? ta.value : A.psd).replace(/\r?\n/g, '\r\n');
      st.msg = (await copyText(text)) ? t('copied') : t('copyFail');
    } else return;
    render();
  });
  sh.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.act === 'psdtoggle') st.psdOpen = e.target.open; }, true);
  sh.addEventListener('input', e => { if (e.target.dataset.act === 'psd') st.psd = e.target.value; });
  sh.addEventListener('change', e => {
    const d = e.target.dataset, v = e.target.value;
    if (d.id) {
      const num = x => parseInt(x, 10);
      if (d.id === 'age') st.id.age = Math.max(15, Math.min(50, num(v) || 25));
      else if (d.id === 'heightCm') st.id.heightCm = Math.max(100, Math.min(250, num(v) || 0));
      else if (d.id === 'weightKg') st.id.weightKg = Math.max(30, Math.min(150, num(v) || 0));
      else if (d.id === 'shirtName') { if (v.trim()) st.id.shirtName = v.toUpperCase().slice(0, 15); else delete st.id.shirtName; }
      else st.id[d.id] = v;
    }
    else if (d.act === 'target') { const n = Math.max(54, Math.min(99, parseInt(v, 10) || 54)); st.target = (cap.ca != null && n === Math.max(PES_MIN_OVA, Math.min(99, caToPes(cap.ca)))) ? null : n; }
    else if (d.act === 'auto') { st.auto = e.target.checked; st.g = A.g; }   // al pasar a manual conserva el factor calibrado / keeps the fitted factor
    else if (d.act === 'g') st.g = +v;
    else if (d.act === 'mode') { st.mode = v; const [lo, hi] = ADJUST_RANGE[st.mode]; st.g = Math.max(lo, Math.min(hi, st.g)); }
    else return;
    recompute(); render();
  });

  // ---- Tooltip al pasar el cursor / Hover tooltip ----
  // ES Descripción de tarjetas, habilidades, valores, letras y posiciones (glosario ES/EN). EN Describes cards, abilities, values, grades and positions (ES/EN glossary).
  const tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.hidden = true;
  const L = i => LANG === 'es' ? i[1] : i[0];
  function tipHTML(spec) {
    const [kind, key] = spec.split(':'), r = A.r, eff = effRaw();
    if (kind === 'card') {
      const info = CARD_INFO[key], full = [...CARD_P_LIST, ...CARD_S_LIST].find(c => c.startsWith(key)), lab = cardLabel(full);
      const orig = r.suggested.includes(full) ? cardOrigin(full, r, eff).map(o => t('origin' + o[0].toUpperCase() + o.slice(1))).join(' · ') : '';
      const where = info[2] ? t('tipPositions') + ': ' + info[2].map(p => posCode(p)).join(' ') : t('tipAnyPos');
      const warn = cardFits(key, r.pos) ? '' : '<i class="warnc">' + esc(t('notAvailable', posName(r.pos))) + '</i>';
      return '<b>' + key + ' ' + esc(lab.name) + '</b>' + esc(L(info)) + '<i>' + esc(where) + '</i>' + (orig ? '<i>★ ' + esc(t('suggestedBy', orig)) + '</i>' : '') + warn;
    }
    if (kind === 'sk') { const lbl = SKILL_ROWS.find(x => x[1] === key); return '<b>' + esc(t(lbl[0])) + '</b>' + esc(L(SKILL_INFO[key])); }
    if (kind === 'ex') return '<b>' + esc(t({ aa: 'attAtt', da: 'defAtt', wfa: 'wfAcc', wff: 'wfFreq', form: 'form', inj: 'injury' }[key])) + '</b>' + esc(L(EXTRA_INFO[key]));
    if (kind === 'gr') return '<b>' + esc(t(key)) + '</b>' + esc(L(GRADE_INFO[key]));
    if (kind === 'pos') return '<b>' + esc(posName(key)) + ' (' + esc(posCode(key)) + ')</b>' + esc(t('ovaHere')) + ': ' + r.ovaSame[key];
    return '';
  }
  function showTip(e) {
    const el = !drag && e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tipEl.hidden = true; return; }
    if (tipEl.dataset.k !== el.dataset.tip || tipEl.hidden) { tipEl.innerHTML = tipHTML(el.dataset.tip); tipEl.dataset.k = el.dataset.tip; }
    tipEl.hidden = false;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = (e.clientX + 14 + w > innerWidth ? Math.max(4, e.clientX - w - 14) : e.clientX + 14) + 'px';
    tipEl.style.top = (e.clientY + 16 + h > innerHeight ? Math.max(4, e.clientY - h - 12) : e.clientY + 16) + 'px';
  }
  sh.addEventListener('pointermove', showTip);
  sh.addEventListener('pointerleave', () => { tipEl.hidden = true; });
  const baseRender = render;
  render = function () { baseRender(); tipEl.dataset.k = ''; sh.appendChild(tipEl); };

  render();
  return host;
}

// ===== src/main.js =====
// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Punto de entrada. Solo lee LA PÁGINA que el usuario tiene abierta; no hace peticiones a FMInside.
// EN: Entry point. Only reads THE PAGE the user has open; makes no requests to FMInside.

(function main() {
  if (document.getElementById('fm2pes-host')) return;
  let tries = 0;
  // ES La ficha puede pintarse tarde: se reintenta unos segundos. / EN The page may render late: retry for a few seconds.
  const attempt = () => {
    const raw = readPage(document);
    if (raw) { document.body.appendChild(createPanel(raw)); return; }
    if (++tries < 12) setTimeout(attempt, 500);
  };
  attempt();
})();

})();
