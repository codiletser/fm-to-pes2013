// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Vistas del panel compacto: Habilidades (arrastrables), Cancha y Progreso.
// EN: Compact panel views: Skills (draggable), Pitch and Progress.

// Habilidades en el orden del editor; etiqueta i18n + clave PES.
// Abilities in editor order; i18n label + PES key.
const SKILL_ROWS = [
  ['attack', 'Attack'], ['defence', 'Defence'], ['header', 'HeaderAccuracy'], ['dribbleAcc', 'DribbleAccuracy'],
  ['spAcc', 'ShortPassAccuracy'], ['spSpd', 'ShortPassSpeed'], ['lpAcc', 'LongPassAccuracy'], ['lpSpd', 'LongPassSpeed'],
  ['shot', 'ShotAccuracy'], ['placeKick', 'PlaceKicking'], ['swerve', 'Swerve'], ['ballCtl', 'BallControl'],
  ['resp', 'Responsiveness'], ['explosive', 'ExplosivePower'], ['dribbleSpd', 'DribbleSpeed'], ['topSpeed', 'TopSpeed'],
  ['balance', 'BodyBalance'], ['stamina', 'Stamina'], ['kickPow', 'KickingPower'], ['jump', 'Jump'],
  ['tenacity', 'Tenacity'], ['teamwork', 'Teamwork'], ['gk', 'GoalKeepingSkill'],
];

// ES Vista de habilidades: 2 columnas, cada fila se arrastra para ajustar ±15.
// EN Skills view: 2 columns, each row can be dragged to adjust ±15.
function viewSkills(A, st) {
  const o = A.r.o, off = st.offsets;
  const rows = SKILL_ROWS.map(([l, k]) => skillRow(t(l), Math.round(o[k]), k, !!off[k])).join('');
  const oth = [[t('form'), A.r.form], [t('injury'), A.r.inj], [t('attAtt'), o.AttackAwareness], [t('defAtt'), o.DefenceAwareness], [t('wfAcc'), o.WeakFootAccuracy], [t('wfFreq'), o.WeakFootFrequency]]
    .map(([k, v]) => `<span>${esc(k)}<b>${esc(v)}</b></span>`).join('');
  return `<div class="grid">${rows}</div><div class="oth">${oth}</div><div class="hint">${esc(t('dragHint'))}</div>`;
}

// ES Cancha: registrada resaltada, secundarias atenuadas (admite un 11 completo en pitchSVG).
// EN Pitch: registered highlighted, secondaries dimmed (pitchSVG accepts a full XI).
function viewPitch(A) {
  const { raw, r } = A;
  return pitchSVG([{ pos: r.pos, ova: r.ovaSame[r.pos], name: shirtName(raw.name) }, ...r.secondary.map(p => ({ pos: p, ova: r.ovaSame[p], name: '', dim: true }))]);
}

// ES Progreso: valoración actual sobre las franjas (sin proyección). EN Progress: current rating on the bands (no projection).
function viewProgress(A) { return progressSVG(A.r.ovaSame[A.r.pos]) + `<div class="hint" style="text-align:center">${esc(t('progressNote'))}</div>`; }

const VIEWS = [['skills', 'vSkills', viewSkills], ['pitch', 'vPitch', viewPitch], ['progress', 'vProgress', viewProgress]];
