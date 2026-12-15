// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Panel flotante compacto (Shadow DOM): todo en una vista, ajustes por arrastre, auto-ajuste por CA, PSD plegable.
// EN: Compact floating panel (Shadow DOM): one view, drag adjustments, CA auto-adjust, collapsible PSD.

// Icono propio: chapa de posición / Own icon: position tag.
const LOGO = '<svg class="logo" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="10" fill="#14181f"/><rect x="6" y="14" width="52" height="24" rx="3" fill="#2a2f3a"/><rect x="6" y="14" width="7" height="24" fill="#91ce00"/><text x="35" y="31" text-anchor="middle" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="14" fill="#fff">FM→PES</text><path d="M10 50h40m-8-7 8 7-8 7" fill="none" stroke="#1ac4ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ES Copia: GM_setClipboard con respaldo a navigator.clipboard. / EN Copy: GM_setClipboard with navigator.clipboard fallback.
async function copyText(text) {
  try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  return false;
}

function createPanel(raw) {
  const host = document.createElement('div'); host.id = 'fm2pes-host';
  const sh = host.attachShadow({ mode: 'open' });
  // ES Estado de la UI: pos fija la registrada (null = automática); offsets = ajustes por habilidad.
  // EN UI state: pos fixes the registered position (null = automatic); offsets = per-ability adjustments.
  const st = { view: 'skills', min: false, pos: null, secondary: null, bias: 0, auto: true, mode: 'split', g: 0, offsets: {}, psd: null, psdOpen: false, msg: '' };
  let A;
  const recompute = () => {
    A = analyze(raw, { pos: st.pos || undefined, secondary: st.secondary || undefined, bias: st.bias, auto: st.auto, mode: st.mode, g: st.g, offsets: st.offsets });
    st.psd = null;
  };
  recompute();

  function noteText(n) {
    if (n.k === 'gk') return t('n_gk', n.f, n.v); if (n.k === 'dyn') return t('n_dyn', n.f);
    if (n.k === 'height') return t('n_height', n.v); if (n.k === 'weight') return t('n_weight', n.v); return '';
  }

  function render() {
    const keepScroll = (sh.querySelector('.body') || {}).scrollTop || 0;
    const { r, grades } = A, ova = r.ovaSame[r.pos], hasCA = raw.ca != null;
    const [lo, hi] = ADJUST_RANGE[st.mode], nMod = Object.keys(st.offsets).length;
    const notes = r.notes.map(noteText).filter(Boolean);
    const view = VIEWS.find(v => v[0] === st.view);
    sh.innerHTML = `<style>${CSS}</style><div class="wrap${st.min ? ' min' : ''}">
      <header>${LOGO}<div class="ttl">${esc(raw.name)}<small>${esc(raw.club || '')}</small></div>
        <button class="ib" data-act="lang">${t('lang')}</button><button class="ib" data-act="min" title="${esc(t('minimize'))}">${st.min ? '▢' : '–'}</button></header>
      <div class="body">
        <div class="top"><div class="ovr" style="color:${valColor(ova)}">${A.target != null ? '<small title="' + esc(t('starNote')) + '">★</small>' : ''}${ova}</div>
          <div class="gr">${GRADE_KEYS.map(k => `<div><span>${t(k)}</span>${gradeHTML(grades[k])}</div>`).join('')}</div>
          <div class="meta">${r.P.Age} · ${r.height}cm<br>${r.weight}kg · ${raw.foot === 'Left' ? (LANG === 'es' ? 'I' : 'L') : (LANG === 'es' ? 'D' : 'R')}</div></div>
        <div class="poss">${POS_ORDER.map(p => posTag(p, p === r.pos ? 'reg' : r.secondary.includes(p) ? '' : 'dim', true)).join('')}</div>
        <div class="hint">${esc(t('posHint'))}${A.auto && A.auto.from ? ' · ' + esc(t('autoFrom', A.auto.from)) : ''}</div>
        <div class="views">${VIEWS.map(v => `<button class="v${v[0] === st.view ? ' on' : ''}" data-act="view" data-v="${v[0]}">${t(v[1])}</button>`).join('')}</div>
        ${A.warnings.includes('notLoggedIn') ? `<div class="warn">${t('warnLogin')}</div>` : ''}
        ${view[2](A, st)}
        <div class="cards">${r.cards.map(c => cardChip(c, { origins: cardOrigin(c, r, raw) })).join('') || `<span class="hint">${t('cardsNone')}</span>`}${r.dropped.map(c => cardChip(c, { dropped: true, why: t('droppedWhy') })).join('')}</div>
        <div class="ctl">
          ${hasCA ? `<label><input type="checkbox" data-act="auto" ${st.auto ? 'checked' : ''}>${t('auto')}</label>` : `<span>${t('noCA')}</span>`}
          ${st.auto && hasCA ? `<span title="${esc(t('levelInfo', raw.ca, caToPes(raw.ca), CA_TO_PES_ERR))}">CA ${raw.ca} → ${A.target}</span><label>${t('levelBias')}<input type="number" min="-15" max="15" data-act="bias" value="${st.bias}"></label>`
            : `<label>${t('factor')}<input type="range" min="${lo}" max="${hi}" data-act="g" value="${st.g}"><b>${st.g}</b></label>`}
          <label>${t('mode')}<select data-act="mode">${['split', 'scale', 'uniform'].map(m => `<option value="${m}"${m === st.mode ? ' selected' : ''}>${esc(t('m_' + m))}</option>`).join('')}</select></label>
          ${nMod ? `<button class="ib" data-act="resetadj">${t('resetAdj')} (${nMod})</button>` : ''}
        </div>
        <details${st.psdOpen ? ' open' : ''} data-act="psdtoggle"><summary>${t('psdToggle')}</summary>
          <textarea spellcheck="false" data-act="psd" aria-label="PSD">${esc(st.psd != null ? st.psd : A.psd.replace(/\r\n/g, '\n'))}</textarea>
          <div class="psdln"><button class="btn" data-act="copy">${t('copyPsd')}</button><button class="ib" data-act="reset">${t('resetPsd')}</button><span class="msg">${esc(st.msg)}</span></div>
          ${notes.length ? `<ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</details>
      </div></div>`;
    const b = sh.querySelector('.body'); if (b) b.scrollTop = keepScroll;
  }

  // ---- Arrastre de habilidades / Skill dragging ----
  // ES Arrastrar horizontalmente sobre la fila fija el valor objetivo (0–100 % de la barra); el ajuste es ±15 sobre el valor base.
  // EN Dragging horizontally over a row sets the target value (0–100 % of the bar); adjustment is ±15 over the base value.
  let drag = null, raf = 0;
  function dragTo(x) {
    const f = (x - drag.left) / drag.width, v = Math.max(1, Math.min(99, Math.round(f * 100)));
    const off = Math.max(-15, Math.min(15, v - drag.base));
    if (off) st.offsets[drag.k] = off; else delete st.offsets[drag.k];
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; recompute(); render(); });
  }
  sh.addEventListener('pointerdown', e => {
    const row = e.target.closest('.sk'); if (!row || e.button !== 0) return;
    const bar = row.querySelector('.bar').getBoundingClientRect(), k = row.dataset.k;
    drag = { k, left: bar.left, width: bar.width, base: Math.round(A.r.o[k]) - (st.offsets[k] || 0) };
    e.preventDefault(); dragTo(e.clientX);
    const move = ev => dragTo(ev.clientX), up = () => { drag = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  sh.addEventListener('dblclick', e => {
    const row = e.target.closest('.sk'); if (!row) return;
    delete st.offsets[row.dataset.k]; recompute(); render();
  });

  sh.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const act = el.dataset.act;
    if (act === 'view') st.view = el.dataset.v;
    else if (act === 'min') st.min = !st.min;
    else if (act === 'lang') setLang(LANG === 'es' ? 'en' : 'es');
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
    else if (act === 'resetadj') { st.offsets = {}; recompute(); }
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
    const a = e.target.dataset.act;
    if (a === 'bias') st.bias = Math.max(-15, Math.min(15, parseInt(e.target.value, 10) || 0));
    else if (a === 'auto') { st.auto = e.target.checked; st.g = A.g; }   // al pasar a manual conserva el factor calibrado / keeps the fitted factor
    else if (a === 'g') st.g = +e.target.value;
    else if (a === 'mode') { st.mode = e.target.value; const [lo, hi] = ADJUST_RANGE[st.mode]; st.g = Math.max(lo, Math.min(hi, st.g)); }
    else return;
    recompute(); render();
  });

  render();
  return host;
}
