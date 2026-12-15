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
