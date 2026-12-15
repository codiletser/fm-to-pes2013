// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Panel compacto (Shadow DOM), sin encabezado ni pestañas. Todo lo que entra al PSD es editable;
//     por defecto se usa todo lo propuesto por el script.
// EN: Compact panel (Shadow DOM), no header or tabs. Everything that goes into the PSD is editable;
//     by default everything proposed by the script is used.

// ES Copia: GM_setClipboard con respaldo a navigator.clipboard. / EN Copy: GM_setClipboard with navigator.clipboard fallback.
async function copyText(text) {
  try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  return false;
}

// ES Números pequeños editables: clave -> [mín, máx, valor actual]. La lesión es A/B/C (índice 0–2).
// EN Small editable numbers: key -> [min, max]. Injury is A/B/C (index 0–2).
const MAX_CARDS = 11; // ES Límite duro del editor (11 casillas). EN Editor hard limit (11 slots).
const EXTRA_RANGE = { aa: [1, 3], da: [1, 3], wfa: [1, 8], wff: [1, 8], form: [1, 8], inj: [0, 2] };
const INJ = ['A', 'B', 'C'];
const SKILL_ROWS = [
  ['attack', 'Attack'], ['defence', 'Defence'], ['header', 'HeaderAccuracy'], ['dribbleAcc', 'DribbleAccuracy'],
  ['spAcc', 'ShortPassAccuracy'], ['spSpd', 'ShortPassSpeed'], ['lpAcc', 'LongPassAccuracy'], ['lpSpd', 'LongPassSpeed'],
  ['shot', 'ShotAccuracy'], ['placeKick', 'PlaceKicking'], ['swerve', 'Swerve'], ['ballCtl', 'BallControl'],
  ['resp', 'Responsiveness'], ['explosive', 'ExplosivePower'], ['dribbleSpd', 'DribbleSpeed'], ['topSpeed', 'TopSpeed'],
  ['balance', 'BodyBalance'], ['stamina', 'Stamina'], ['kickPow', 'KickingPower'], ['jump', 'Jump'],
  ['tenacity', 'Tenacity'], ['teamwork', 'Teamwork'], ['gk', 'GoalKeepingSkill'],
];

function createPanel(raw0) {
  const host = document.createElement('div'); host.id = 'fm2pes-host';
  const sh = host.attachShadow({ mode: 'open' });
  let cap = raw0;                                    // captura actual de la ficha / current page capture
  const fresh = () => ({ min: false, id: {}, pos: null, secondary: null, auto: true, mode: 'split', g: 0, target: null, offsets: {}, post: {}, cards: null, psd: null, psdOpen: false, msg: '' });
  let st = fresh(), A;
  // ES Ficha efectiva = captura + ediciones de identidad. EN Effective page = capture + identity edits.
  const effRaw = () => ({ ...cap, ...st.id });
  const recompute = () => {
    A = analyze(effRaw(), { pos: st.pos || undefined, secondary: st.secondary || undefined, auto: st.auto, mode: st.mode, g: st.g, target: st.target, offsets: st.offsets, post: st.post, cards: st.cards || undefined });
    st.psd = null;
  };
  recompute();

  const nEdits = () => Object.keys(st.offsets).length + Object.keys(st.post).length + Object.keys(st.id).length + (st.cards ? 1 : 0) + (st.pos ? 1 : 0) + (st.target != null ? 1 : 0);
  const noteText = n => n.k === 'gk' ? t('n_gk', n.f, n.v) : n.k === 'dyn' ? t('n_dyn', n.f) : n.k === 'height' ? t('n_height', n.v) : n.k === 'weight' ? t('n_weight', n.v) : '';
  const extraVal = k => k === 'aa' ? A.r.o.AttackAwareness : k === 'da' ? A.r.o.DefenceAwareness : k === 'wfa' ? A.r.o.WeakFootAccuracy : k === 'wff' ? A.r.o.WeakFootFrequency : k === 'form' ? A.r.form : INJ.indexOf(A.r.inj);

  let render = function () {
    const keepScroll = (sh.querySelector('.body') || {}).scrollTop || 0;
    const { r, grades } = A, eff = effRaw(), ova = r.ovaSame[r.pos], hasTarget = A.target != null, [lo, hi] = ADJUST_RANGE[st.mode];
    const demonym = natLabel(eff.nationality), notes = r.notes.map(noteText).filter(Boolean);
    const shirt = eff.shirtName != null ? eff.shirtName : shirtName(eff.name);
    const ex = [['attAtt', 'aa'], ['defAtt', 'da'], ['wfAcc', 'wfa'], ['wfFreq', 'wff'], ['form', 'form'], ['injury', 'inj']]
      .map(([l, k]) => dnum(t(l), k === 'inj' ? r.inj : extraVal(k), k, st.post[k] != null)).join('');
    // Tarjetas: catálogo completo; elegidas = A.r.cards; sugeridas = A.r.suggested
    const sel = new Set(r.cards), sug = new Set(r.suggested), m = new Set(eff.moves || []);
    const capN = cardCap(r.pos, ova), capP = ova >= 90 ? 3 : 2, nP = r.cards.filter(c => c[0] === 'P').length;
    const fits = c => cardFits(c.slice(0, 3), r.pos), chip = c => cardChip(c, { on: sel.has(c), sug: sug.has(c), na: !fits(c) });
    const allCards = [...CARD_P_LIST, ...CARD_S_LIST], okCards = allCards.filter(fits), otherCards = allCards.filter(c => !fits(c));
    const over = r.cards.length > capN || nP > capP;
    sh.innerHTML = `<style>${CSS}</style><div class="wrap${st.min ? ' min' : ''}"><div class="copybar"><button class="btn big" data-act="copy" title="${esc(t('copyTip'))}">${t('copyPsd')}</button><span class="msg">${esc(st.msg)}</span><span class="hint">${esc(t('copyFor'))}</span><button class="ib" data-act="min" title="${esc(t(st.min ? 'expand' : 'collapse'))}">${st.min ? '▴' : '▾'}</button><span class="sum"><b style="color:${valColor(ova)}">${ova}</b> ${esc(posCode(r.pos))} · ${esc(eff.name)}</span></div>
    <div class="body">
      <div class="idrow">
        <label>${t('nameL')}<input data-id="name" value="${esc(eff.name)}" size="18"></label>
        <label>${t('shirtL')}<input data-id="shirtName" value="${esc(shirt)}" size="10" maxlength="15"></label>
        <label>${t('natL')}<select data-id="nationality">${NAT_ROWS.map(([n, d]) => `<option value="${esc(n)}"${d === demonym ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label>${t('age')}<input type="number" data-id="age" value="${r.P.Age}" min="15" max="50" style="width:46px"></label>
        <label>${t('height')}<input type="number" data-id="heightCm" value="${r.height}" min="100" max="250" style="width:52px"></label>
        <label>${t('weight')}<input type="number" data-id="weightKg" value="${r.weight}" min="30" max="150" style="width:50px"></label>
        <label>${t('foot')}<select data-id="foot"><option value="Right"${eff.foot !== 'Left' ? ' selected' : ''}>${LANG === 'es' ? 'D' : 'R'}</option><option value="Left"${eff.foot === 'Left' ? ' selected' : ''}>${LANG === 'es' ? 'I' : 'L'}</option></select></label>
        <span class="sp"></span>
        <button class="ib" data-act="recapture" title="${esc(t('recaptureTip'))}">↻ ${t('recapture')}</button>
        <button class="ib" data-act="lang">${t('lang')}</button></div>
      ${A.warnings.includes('noInjury') && !st.hideWarn ? `<div class="warn" style="margin-top:6px"><span>${t('warnInjury')}</span><button class="x" data-act="hidewarn" title="×">×</button></div>` : ''}
      <div class="main">
        <div>${miniPitch(r)}<div class="hint" style="margin-top:4px">${esc(t('posHint'))}${A.auto && A.auto.from ? '<br>' + esc(t('autoFrom', A.auto.from)) : ''}</div></div>
        <div class="rt">
          <div class="top"><div class="ovr"><span class="big" style="font-size:28px;font-weight:800;font-style:italic;color:${valColor(ova)}">${hasTarget ? '<small>★</small>' : ''}${ova}</span>
              ${hasTarget ? `<small title="${esc(t('ovaTargetTip'))}">${t('ovaTarget')}</small><input type="number" data-act="target" min="54" max="99" value="${A.target}" ${st.auto ? '' : 'disabled'} style="width:46px">` : ''}</div>
            <div class="gr">${GRADE_KEYS.map(k => `<div data-tip="gr:${k}"><span>${t(k)}</span>${gradeHTML(grades[k])}</div>`).join('')}</div></div>
          <div class="grid">${SKILL_ROWS.map(([l, k]) => skillRow(t(l), Math.round(r.o[k]), k, !!st.offsets[k])).join('')}</div>
          <div class="oth">${ex}</div><div class="hint">${esc(t('dragHint'))}</div>
        </div></div>
      <div class="cardsec"><h4>${t('cardsAll')} <b>${r.cards.length}/${MAX_CARDS}</b> <span>${esc(t('cardsHint'))}</span>${st.cards ? `<button class="ib" data-act="cardsreset">${t('cardsRestore')}</button>` : ''}${over ? `<span class="warnc">${esc(t('capOver', r.cards.length, capN, capP))}</span>` : ''}</h4>
        <div class="sub">${esc(t('availableIn', posName(r.pos)))}</div><div class="cards">${okCards.map(chip).join('')}</div>${otherCards.length ? `<div class="sub">${esc(t('otherCards'))}</div><div class="cards">${otherCards.map(chip).join('')}</div>` : ''}</div>
      <div class="ctl">
        ${A.target != null || cap.ca != null ? `<label><input type="checkbox" data-act="auto" ${st.auto ? 'checked' : ''}>${t('auto')}${raw0.ca != null ? ' (CA ' + raw0.ca + ' → ' + A.target + ')' : ''}</label>` : `<span>${t('noCA')}</span>`}
        ${!st.auto || A.target == null ? `<label>${t('factor')}<input type="range" min="${lo}" max="${hi}" data-act="g" value="${st.g}"><b>${st.g}</b></label>` : ''}
        <label>${t('mode')}<select data-act="mode">${['split', 'scale', 'uniform'].map(x => `<option value="${x}"${x === st.mode ? ' selected' : ''}>${esc(t('m_' + x))}</option>`).join('')}</select></label>
        <span class="sp"></span>${nEdits() ? `<button class="ib" data-act="resetadj">${t('resetAdj')} (${nEdits()})</button>` : ''}
</div>
      <details${st.psdOpen ? ' open' : ''} data-act="psdtoggle"><summary>${t('psdTitle')}</summary>
        <textarea spellcheck="false" data-act="psd" aria-label="PSD">${esc(st.psd != null ? st.psd : A.psd.replace(/\r\n/g, '\n'))}</textarea>
        <div class="psdln"><button class="ib" data-act="reset">${t('resetPsd')}</button></div>${notes.length ? `<ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</details>
      <div class="cred">${t('credits')}</div></div></div>`;
    const b = sh.querySelector('.body'); if (b) b.scrollTop = keepScroll;
  };

  // ---- Arrastre / Dragging ----
  // ES Habilidades: la posición horizontal sobre la barra fija el valor (1–99) y se guarda como offset (valor − base).
  //    Números pequeños: 10 px = 1 paso. Doble clic = volver al valor propuesto.
  // EN Abilities: horizontal position over the bar sets the value (1–99), stored as offset (value − base).
  //    Small numbers: 10 px = 1 step. Double-click = back to the proposed value.
  let drag = null, raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; recompute(); render(); }); };
  function dragTo(x) {
    if (drag.type === 'sk') {
      const v = Math.max(1, Math.min(99, Math.round((x - drag.left) / drag.width * 100))), off = v - drag.base;
      if (off) st.offsets[drag.k] = off; else delete st.offsets[drag.k];
    } else {
      const [lo, hi] = EXTRA_RANGE[drag.k], v = Math.max(lo, Math.min(hi, drag.v0 + Math.round((x - drag.x0) / 10)));
      st.post[drag.k] = drag.k === 'inj' ? INJ[v] : v;
    }
    schedule();
  }
  sh.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const row = e.target.closest('.sk'), dn = e.target.closest('.dn');
    if (row) { const bar = row.querySelector('.bar').getBoundingClientRect(), k = row.dataset.k; drag = { type: 'sk', k, left: bar.left, width: bar.width, base: Math.round(A.r.o[k]) - (st.offsets[k] || 0) }; }
    else if (dn) { const k = dn.dataset.ex; drag = { type: 'dn', k, x0: e.clientX, v0: extraVal(k) }; }
    else return;
    e.preventDefault(); if (drag.type === 'sk') dragTo(e.clientX);
    const move = ev => dragTo(ev.clientX), up = () => { drag = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  sh.addEventListener('dblclick', e => {
    const row = e.target.closest('.sk'), dn = e.target.closest('.dn');
    if (row) delete st.offsets[row.dataset.k]; else if (dn) delete st.post[dn.dataset.ex]; else return;
    recompute(); render();
  });

  sh.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled || el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'DETAILS') return;
    const act = el.dataset.act;
    if (act === 'min') st.min = !st.min;
    else if (act === 'lang') setLang(LANG === 'es' ? 'en' : 'es');
    else if (act === 'recapture') { cap = readPage(document) || cap; st = fresh(); recompute(); }
    else if (act === 'pos') {
      const p = el.dataset.p;
      if (e.shiftKey) {                          // secundaria / secondary
        if (p === A.r.pos) return;
        const cur = A.r.secondary.slice(), i = cur.indexOf(p); if (i >= 0) cur.splice(i, 1); else cur.push(p);
        st.pos = A.r.pos; st.secondary = cur;
      } else if (p === A.r.pos && st.pos) { st.pos = null; st.secondary = null; }   // vuelve a automática / back to automatic
      else { st.pos = p; st.secondary = null; }
      recompute();
    }
    else if (act === 'card') { const c = el.dataset.card, cur = A.r.cards.slice(), i = cur.indexOf(c); if (i >= 0) cur.splice(i, 1); else if (cur.length >= MAX_CARDS) { st.msg = t('maxCards', MAX_CARDS); render(); return; } else cur.push(c); st.msg = ''; cur.sort(); st.cards = cur; recompute(); }
    else if (act === 'cardsreset') { st.cards = null; recompute(); }
    else if (act === 'resetadj') { const keep = st.min; st = fresh(); st.min = keep; recompute(); }
    else if (act === 'hidewarn') { st.hideWarn = true; }
    else if (act === 'reset') { st.psd = null; st.msg = ''; }
    else if (act === 'copy') {
      const ta = sh.querySelector('textarea'); const text = (ta ? ta.value : A.psd).replace(/\r?\n/g, '\r\n');
      st.msg = (await copyText(text)) ? t('copied') : t('copyFail');
    } else return;
    render();
  });
  sh.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.act === 'psdtoggle') st.psdOpen = e.target.open; }, true);
  sh.addEventListener('input', e => { if (e.target.dataset.act === 'psd') st.psd = e.target.value; });
  sh.addEventListener('change', e => {
    const d = e.target.dataset, v = e.target.value;
    if (d.id) {
      const num = x => parseInt(x, 10);
      if (d.id === 'age') st.id.age = Math.max(15, Math.min(50, num(v) || 25));
      else if (d.id === 'heightCm') st.id.heightCm = Math.max(100, Math.min(250, num(v) || 0));
      else if (d.id === 'weightKg') st.id.weightKg = Math.max(30, Math.min(150, num(v) || 0));
      else if (d.id === 'shirtName') { if (v.trim()) st.id.shirtName = v.toUpperCase().slice(0, 15); else delete st.id.shirtName; }
      else st.id[d.id] = v;
    }
    else if (d.act === 'target') { const n = Math.max(54, Math.min(99, parseInt(v, 10) || 54)); st.target = (cap.ca != null && n === Math.max(PES_MIN_OVA, Math.min(99, caToPes(cap.ca)))) ? null : n; }
    else if (d.act === 'auto') { st.auto = e.target.checked; st.g = A.g; }   // al pasar a manual conserva el factor calibrado / keeps the fitted factor
    else if (d.act === 'g') st.g = +v;
    else if (d.act === 'mode') { st.mode = v; const [lo, hi] = ADJUST_RANGE[st.mode]; st.g = Math.max(lo, Math.min(hi, st.g)); }
    else return;
    recompute(); render();
  });

  // ---- Tooltip al pasar el cursor / Hover tooltip ----
  // ES Descripción de tarjetas, habilidades, valores, letras y posiciones (glosario ES/EN). EN Describes cards, abilities, values, grades and positions (ES/EN glossary).
  const tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.hidden = true;
  const L = i => LANG === 'es' ? i[1] : i[0];
  function tipHTML(spec) {
    const [kind, key] = spec.split(':'), r = A.r, eff = effRaw();
    if (kind === 'card') {
      const info = CARD_INFO[key], full = [...CARD_P_LIST, ...CARD_S_LIST].find(c => c.startsWith(key)), lab = cardLabel(full);
      const orig = r.suggested.includes(full) ? cardOrigin(full, r, eff).map(o => t('origin' + o[0].toUpperCase() + o.slice(1))).join(' · ') : '';
      const where = info[2] ? t('tipPositions') + ': ' + info[2].map(p => posCode(p)).join(' ') : t('tipAnyPos');
      const warn = cardFits(key, r.pos) ? '' : '<i class="warnc">' + esc(t('notAvailable', posName(r.pos))) + '</i>';
      return '<b>' + key + ' ' + esc(lab.name) + '</b>' + esc(L(info)) + '<i>' + esc(where) + '</i>' + (orig ? '<i>★ ' + esc(t('suggestedBy', orig)) + '</i>' : '') + warn;
    }
    if (kind === 'sk') { const lbl = SKILL_ROWS.find(x => x[1] === key); return '<b>' + esc(t(lbl[0])) + '</b>' + esc(L(SKILL_INFO[key])); }
    if (kind === 'ex') return '<b>' + esc(t({ aa: 'attAtt', da: 'defAtt', wfa: 'wfAcc', wff: 'wfFreq', form: 'form', inj: 'injury' }[key])) + '</b>' + esc(L(EXTRA_INFO[key]));
    if (kind === 'gr') return '<b>' + esc(t(key)) + '</b>' + esc(L(GRADE_INFO[key]));
    if (kind === 'pos') return '<b>' + esc(posName(key)) + ' (' + esc(posCode(key)) + ')</b>' + esc(t('ovaHere')) + ': ' + r.ovaSame[key];
    return '';
  }
  function showTip(e) {
    const el = !drag && e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tipEl.hidden = true; return; }
    if (tipEl.dataset.k !== el.dataset.tip || tipEl.hidden) { tipEl.innerHTML = tipHTML(el.dataset.tip); tipEl.dataset.k = el.dataset.tip; }
    tipEl.hidden = false;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = (e.clientX + 14 + w > innerWidth ? Math.max(4, e.clientX - w - 14) : e.clientX + 14) + 'px';
    tipEl.style.top = (e.clientY + 16 + h > innerHeight ? Math.max(4, e.clientY - h - 12) : e.clientY + 16) + 'px';
  }
  sh.addEventListener('pointermove', showTip);
  sh.addEventListener('pointerleave', () => { tipEl.hidden = true; });
  const baseRender = render;
  render = function () { baseRender(); tipEl.dataset.k = ''; sh.appendChild(tipEl); };

  render();
  return host;
}
