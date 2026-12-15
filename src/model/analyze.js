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
