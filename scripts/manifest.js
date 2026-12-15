// SPDX-License-Identifier: Apache-2.0
// ES: Orden de concatenación de src/. Todos los archivos comparten un único ámbito (sin módulos),
//     así el motor queda idéntico al original y las referencias cruzadas (findFactor <-> computePlayer) siguen igual.
// EN: Concatenation order of src/. All files share a single scope (no modules), so the engine stays
//     identical to the original and cross references (findFactor <-> computePlayer) keep working.
'use strict';

// Núcleo sin DOM (se prueba en Node) / DOM-free core (tested in Node)
const CORE = [
  'src/engine/round.js',
  'src/engine/convertFM.js',
  'src/engine/ova.js',
  'src/engine/ratings.js',
  'src/model/buildFM.js',
  'src/model/grades.js',
  'src/model/naming.js',
  'src/model/positions.js',
  'src/model/awareness.js',
  'src/model/cards.js',
  'src/model/level.js',
  'src/model/player.js',
  'src/model/glossary.js',
  'src/model/analyze.js',
  'src/output/psd.js',
  'src/reader/fminside.js',
];

// Interfaz (necesita DOM) / UI (needs DOM)
const UI = [
  'src/ui/i18n.js',
  'src/ui/theme.css.js',
  'src/ui/components.js',
  'src/ui/panel.js',
  'src/main.js',
];

// Nombres que expone el núcleo a los tests / Names the core exposes to tests
const CORE_EXPORTS = [
  'toInt32', 'roundTo', 'addSteps', 'convertFM', 'ovaByPos', 'deriveRatings', 'buildFM',
  'computePlayer', 'autoRegistered', 'findFactor', 'caToPes', 'pickCards', 'cardCap', 'toPSD',
  'readPage', 'shirtName', 'natLabel', 'computeGrades', 'rvOf', 'analyze', 'POS14', 'ABILITY_KEYS',
  'PSD_LABEL', 'CARD_INFO', 'SKILL_INFO', 'EXTRA_INFO', 'GRADE_INFO', 'cardFits', 'CARD_P_LIST', 'CARD_S_LIST', 'NAT_ROWS', 'MOVE_RULES', 'STAT_RULES', 'PES_MIN_OVA', 'CA_TO_PES_ERR', 'ZONE', 'SIDE',
];

module.exports = { CORE, UI, CORE_EXPORTS };
