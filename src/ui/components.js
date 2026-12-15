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
