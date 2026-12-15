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
