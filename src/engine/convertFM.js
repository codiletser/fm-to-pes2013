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
