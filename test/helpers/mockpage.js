// SPDX-License-Identifier: Apache-2.0
// ES: Página de jugador SIMULADA con los mismos selectores que lee `readPage` (no es una captura real de FMInside).
// EN: MOCK player page using the same selectors `readPage` reads (NOT a real FMInside capture).
'use strict';

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderMockHTML(raw, { script = '/dist/fm-to-pes2013.user.js' } = {}) {
  const rows = Object.entries(raw.attrs).filter(([, v]) => v != null)
    .map(([c, v]) => `<tr data-profile-stat="${esc(c)}"><td class="profile-stat-value" data-profile-value="${v}">${v}</td></tr>`).join('');
  const positions = {}; for (const [k, v] of Object.entries(raw.posVals)) positions[k] = { value: v };
  const json = JSON.stringify({ roles: (raw.roles || []).map(r => ({ ...r, phase: 1 })), positions });
  const stars = '★'.repeat(raw.weakStars || 3);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(raw.name)} mock</title>
<link rel="canonical" href="https://fminside.net/players/9-fm-27/${raw.id}-mock"></head>
<body style="background:#222;color:#ccc;font:14px sans-serif"><h3>MOCK FMInside page (test fixture)</h3>
<div class="player-hero"><a class="player-hero-eyebrow-link" href="/players/xx"><span class="player-hero-nation-flag"></span>${esc(raw.nationality)}</a><h1>${esc(raw.name)}</h1>
<div class="player-hero-ratings"><span class="card">${raw.ca ?? ''}</span><span class="card">${raw.pa ?? ''}</span></div></div>
<div id="player"><ul>
<li><span class="key">Club:</span><span class="value">${esc(raw.club)}</span></li>
<li><span class="key">Age:</span><span class="value">${raw.age}</span></li>
<li><span class="key">Height:</span><span class="value">${raw.heightCm ? raw.heightCm + ' cm' : 'Unknown'}</span></li>
<li><span class="key">Footedness:</span><span class="value">${raw.foot}</span></li>
<li><span class="key">Weak foot:</span><span class="value"><span class="is-filled">${stars}</span></span></li></ul></div>
<table>${rows}</table>
<div class="player-preferred-moves">${(raw.moves || []).map(m => `<span class="player-preferred-move-label">${esc(m)}</span>`).join('')}</div>
${raw.injuryProneness != null ? `<table id="injury-proneness"><tr><td class="stat">${raw.injuryProneness}</td></tr></table>` : ''}
${raw.loggedIn ? '<div class="player-hidden-attributes"><span id="consistency">1</span></div>' : ''}
<script type="application/json" data-player-profile-data>${json.replace(/</g, '\\u003c')}</script>
<script src="${script}"></script></body></html>`;
}
module.exports = { renderMockHTML };
