// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Flujo de un jugador: ficha leída -> posición registrada + ajuste por CA -> resultado completo.
// EN: Single-player flow: read page -> registered position + CA adjustment -> full result.

// ES opts: {pos?, secondary?, bias?, auto?=true, mode?='split', g?, offsets?}
//     auto: calibra el factor g hacia el OVA objetivo caToPes(CA)+bias (y elige la posición si no se fija `pos`).
//     auto=false: usa el factor manual `g`. offsets: ajustes manuales por habilidad (−15…+15), se suman al final.
// EN: auto fits the factor g toward the target OVA caToPes(CA)+bias (and picks the position unless `pos` is set).
//     auto=false uses the manual factor `g`. offsets: manual per-ability adjustments (−15…+15), added last.
// Devuelve / Returns: {raw, r, psd, grades, target, auto, g, mode, warnings}
function analyze(raw, opts = {}) {
  const mode = opts.mode || 'split', offsets = opts.offsets || {};
  const hasCA = raw.ca != null && !isNaN(raw.ca);
  const useAuto = opts.auto !== false && hasCA;
  const target = hasCA ? Math.max(PES_MIN_OVA, Math.min(99, caToPes(raw.ca) + (opts.bias || 0))) : null;
  let pos = opts.pos, g = useAuto ? 0 : (opts.g || 0), auto = null;
  if (useAuto) {
    // El ajuste se calibra SIN los offsets manuales: arrastrar una habilidad no recalibra el resto.
    // The fit ignores the manual offsets: dragging one ability does not recalibrate the rest.
    if (pos) { const f = findFactor(raw, { pos, offsets: {}, mode, target }); g = f.g; auto = { pos, g, diff: f.diff, from: null, manual: true }; }
    else { auto = autoRegistered(raw, { offsets: {}, mode, target }); pos = auto.pos; g = auto.g; }
  }
  const r = computePlayer(raw, { pos, offsets, global: g, mode, secondary: opts.secondary });
  const warnings = [];
  if (!raw.loggedIn) warnings.push('notLoggedIn');   // faltan atributos ocultos / hidden attributes missing
  if (!hasCA) warnings.push('noCA');
  return { raw, r, psd: toPSD(raw, r), grades: computeGrades(r.o), target, auto, g, mode, useAuto, warnings };
}
