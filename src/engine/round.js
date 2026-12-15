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
