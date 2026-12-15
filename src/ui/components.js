// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Componentes del panel (devuelven HTML/SVG como texto): barra, letra, chapa de posición, mini mapa, cancha, tarjeta.
// EN: Panel components (return HTML/SVG as text): bar, grade, position tag, mini map, pitch, card chip.

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ES Barra con el relleno del color del tramo. / EN Bar whose fill takes the tier colour.
function barHTML(v) { const w = Math.max(0, Math.min(100, v)); return `<span class="bar"><i style="width:${w}%;background:${valColor(v)}"></i></span>`; }

// ES Fila de habilidad: etiqueta, barra opcional y valor. / EN Ability row: label, optional bar and value.
// `key` activa el arrastre y `mod` marca que tiene ajuste manual. / `key` enables dragging, `mod` marks a manual adjustment.
function skillRow(label, v, key, mod) {
  return `<div class="sk${mod ? ' mod' : ''}" data-k="${key}"><span class="lb">${esc(label)}</span>${barHTML(v)}<span class="vv" style="color:${valColor(v)}">${esc(v)}</span></div>`;
}

// ES Letra de grado (E–A). / EN Grade letter (E–A).
function gradeHTML(g) { return `<b style="color:${THEME.grade[g.level]}">${g.letter}</b>`; }

// ES Chapa de posición con franja de color por zona. / EN Position tag with zone colour stripe.
function posTag(p, cls = '', btn = false) {
  const tag = btn ? 'button' : 'span';
  return `<${tag} class="tag ${cls}" style="--c:${POS_GROUP_COLOR(p)}"${btn ? ` data-act="pos" data-p="${p}" title="${esc(posName(p))}"` : ''}>${esc(posCode(p))}</${tag}>`;
}

// ES Mini mapa de posiciones (ficha de información): registrada resaltada, secundarias encendidas, resto atenuado.
// EN Small position map (info page): registered highlighted, secondaries lit, the rest dimmed.
const MINIMAP_ROWS = [['LWF', 'SS', 'CF', 'RWF'], ['LMF', 'DMF', 'CMF', 'AMF', 'RMF'], ['LB', 'SWP', 'CB', 'RB'], ['GK']];
function miniMap(reg, secondary) {
  return `<div class="mm">${MINIMAP_ROWS.map(row => `<div class="r">${row.map(p => posTag(p, p === reg ? 'reg' : secondary.includes(p) ? '' : 'dim')).join('')}</div>`).join('')}</div>`;
}

// ES Chip de tarjeta: P dorado, S verde; atenuado si fue descartada por tope.
// EN Card chip: P gold, S green; dimmed when dropped by the cap.
function cardChip(full, { origins = [], dropped = false, why = '' } = {}) {
  const { code, name } = cardLabel(full);
  const color = code[0] === 'P' ? THEME.cardP : THEME.cardS;
  const tip = dropped ? why : origins.map(o => t('origin' + o[0].toUpperCase() + o.slice(1))).join(' · ');
  return `<span class="chip${dropped ? ' dropped' : ''}" style="--c:${color}" title="${esc(tip)}"><span class="cd">${code}</span>${esc(name)}</span>`;
}

// ES Coordenadas de cada posición en la cancha (x: izq→der, y: arriba=ataque; 0–100).
// EN Position coordinates on the pitch (x: left→right, y: top = attack; 0–100).
const PITCH_XY = { GK: [50, 91], SWP: [50, 80], CB: [50, 72], LB: [13, 68], RB: [87, 68], DMF: [50, 59], CMF: [50, 48], LMF: [13, 45], RMF: [87, 45], AMF: [50, 35], LWF: [15, 22], RWF: [85, 22], SS: [50, 24], CF: [50, 12] };

// ES Cancha con chapa de posición + OVA + nombre (sin círculos). `players` = [{pos, ova, name, dim}] — admite un 11 completo.
// EN Pitch with position tag + OVA + name (no circles). `players` = [{pos, ova, name, dim}] — ready for a full XI.
function pitchSVG(players) {
  const W = 340, H = 460, stripes = [];
  for (let i = 0; i < 10; i++) stripes.push(`<rect x="0" y="${i * H / 10}" width="${W}" height="${H / 10}" fill="${i % 2 ? '#7aa440' : '#87ae4b'}"/>`);
  const line = 'fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.5"';
  const field = `${stripes.join('')}<rect x="6" y="6" width="${W - 12}" height="${H - 12}" ${line}/><line x1="6" y1="${H / 2}" x2="${W - 6}" y2="${H / 2}" stroke="rgba(255,255,255,.85)" stroke-width="1.5"/>
    <circle cx="${W / 2}" cy="${H / 2}" r="34" ${line}/><rect x="${W / 2 - 70}" y="6" width="140" height="62" ${line}/><rect x="${W / 2 - 70}" y="${H - 68}" width="140" height="62" ${line}/>
    <rect x="${W / 2 - 32}" y="6" width="64" height="24" ${line}/><rect x="${W / 2 - 32}" y="${H - 30}" width="64" height="24" ${line}/>`;
  const marks = players.map(p => {
    const [px, py] = PITCH_XY[p.pos], x = px * W / 100, y = py * H / 100, c = POS_GROUP_COLOR(p.pos), o = p.dim ? .45 : 1;
    const label = posCode(p.pos);
    return `<g opacity="${o}"><text x="${x}" y="${y - 12}" text-anchor="middle" font-size="15" fill="${p.ova >= 80 ? THEME.hi : p.ova >= 75 ? THEME.mid2 : '#fff'}">${p.ova}</text>
      <rect x="${x - 17}" y="${y - 8}" width="34" height="14" fill="#262626"/><rect x="${x - 17}" y="${y - 8}" width="3" height="14" fill="${c}"/>
      <text x="${x + 1}" y="${y + 3}" text-anchor="middle" font-size="10" fill="#fff" stroke="none">${esc(label)}</text>
      ${p.name ? `<text x="${x}" y="${y + 21}" text-anchor="middle" font-size="12" fill="#fff">${esc(p.name)}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="pitch" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${field}${marks}</svg>`;
}

// ES Hoja de progreso: franjas de color, eje Y 40–100, punto con la valoración actual (sin proyección).
// EN Progress sheet: colour bands, Y axis 40–100, dot with the current rating (no projection).
function progressSVG(ova) {
  const W = 300, H = 340, L = 40, T = 12, B = 34, pw = W - L - 12, ph = H - T - B;
  const y = v => T + (100 - v) / 60 * ph;           // 40..100
  const bands = THEME.bands.map((c, i) => { const hi = 100 - i * 5, lo = hi - 5; return `<rect x="${L}" y="${y(hi)}" width="${pw}" height="${y(lo) - y(hi)}" fill="${c}"/>`; }).join('');
  const grid = [40, 50, 60, 70, 80, 90, 100].map(v => `<line x1="${L}" y1="${y(v)}" x2="${L + pw}" y2="${y(v)}" stroke="rgba(255,255,255,.08)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#8a8a8a">${v}</text>`).join('');
  const dot = `<line x1="${L}" y1="${y(ova)}" x2="${L + 14}" y2="${y(ova)}" stroke="${THEME.glow}" stroke-width="2"/><circle cx="${L + 14}" cy="${y(ova)}" r="5" fill="${THEME.glow}"/><circle cx="${L + 14}" cy="${y(ova)}" r="10" fill="${THEME.glow}" opacity=".25"/>`;
  const xl = [['2013', L], ['2018', L + pw / 2], ['2023', L + pw]].map(([s, x]) => `<text x="${x}" y="${H - 10}" text-anchor="${s === '2013' ? 'start' : s === '2023' ? 'end' : 'middle'}" font-size="12" fill="#8a8a8a">${s}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:260px;background:#131313;border-radius:4px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">${bands}${grid}${dot}${xl}</svg>`;
}
