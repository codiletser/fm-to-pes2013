// SPDX-License-Identifier: MIT
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: CSS propio y compacto, inspirado en PES 2013 (sin fuentes, logos ni gráficos de Konami).
//     Colores muestreados de las capturas de docs/reference/.
// EN: Own compact CSS, inspired by PES 2013 (no Konami fonts, logos or graphics).
//     Colours sampled from the screenshots in docs/reference/.

const THEME = {
  gk: '#fbb307', def: '#00b0d5', mid: '#91ce00', fwd: '#a70d0d',     // chapas / position tags
  hi: '#fdd511', mid2: '#d9f54c', low: '#ea3f3c', white: '#faffff',   // valores / values (80+, 75–79, red, default)
  cardP: '#e2ce69', cardS: '#90e361',                                  // tarjetas / cards
  glow: '#1ac4ff',                                                     // acento / accent
  bands: ['#623734', '#624c35', '#626237', '#626237', '#376235'],      // franjas de progreso / progress bands
  grade: ['#9aa0a6', '#5fcf6b', '#d9f54c', '#ff9f2e', '#ea3f3c'],      // letras E→A (propuesta / proposal)
};
const POS_GROUP_COLOR = p => p === 'GK' ? THEME.gk : (p === 'SWP' || p === 'CB' || p === 'LB' || p === 'RB') ? THEME.def : (p === 'LWF' || p === 'RWF' || p === 'SS' || p === 'CF') ? THEME.fwd : THEME.mid;
const valColor = v => v >= 80 ? THEME.hi : v >= 75 ? THEME.mid2 : THEME.white;

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.wrap{position:fixed;right:12px;bottom:12px;z-index:2147483647;width:500px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);display:flex;flex-direction:column;
  background:rgba(14,16,22,.94);color:${THEME.white};border:1px solid rgba(255,255,255,.14);border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.6);
  font:600 12px/1.2 "Arial Narrow","Roboto Condensed","Segoe UI",system-ui,sans-serif;letter-spacing:.2px;user-select:none}
.wrap.min{width:auto}
.wrap.min .body{display:none}
.body{overflow:auto;padding:0 10px 8px}
header{display:flex;align-items:center;gap:6px;padding:6px 10px}
header .logo{width:18px;height:18px;flex:none}
header .ttl{flex:1;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
header .ttl small{font-weight:400;opacity:.6;margin-left:6px}
button,select,input{font:inherit;color:inherit}
button{cursor:pointer}
.ib{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:3px;padding:1px 7px}
.ib:hover{background:rgba(255,255,255,.18)}
.ib.on{background:#1ac4ff33;border-color:${THEME.glow}}
.top{display:flex;align-items:center;gap:10px;padding:4px 0 6px;border-bottom:2px dotted rgba(255,255,255,.4)}
.ovr{font-size:34px;font-weight:800;font-style:italic;line-height:1;min-width:54px;text-align:center}
.ovr small{font-size:11px;font-weight:400;vertical-align:top;opacity:.7}
.gr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1}
.gr div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);padding:2px 6px;display:flex;justify-content:space-between;align-items:center}
.gr span{opacity:.8;font-size:10px}.gr b{font-size:14px;font-style:italic}
.meta{font-weight:400;font-size:11px;opacity:.8;text-align:right;line-height:1.3}
.tag{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:16px;padding:0 4px;background:#2a2a2a;border-left:3px solid var(--c);font-size:11px;font-weight:700;border-radius:1px;color:#fff;border-top:0;border-right:0;border-bottom:0}
.tag.dim{opacity:.4}.tag.reg{background:#454545;box-shadow:0 0 0 1px ${THEME.glow}}
button.tag{cursor:pointer}button.tag:hover{filter:brightness(1.4)}
.poss{display:flex;flex-wrap:wrap;gap:3px;padding:6px 0 2px;align-items:center}
.hint{font-weight:400;font-size:10px;opacity:.55;padding:0 0 4px}
.views{display:flex;gap:2px;border-bottom:1px solid rgba(255,255,255,.15);margin-top:4px}
.v{background:transparent;border:0;border-bottom:2px solid transparent;padding:3px 10px;opacity:.6}
.v.on{opacity:1;border-bottom-color:${THEME.glow}}
.grid{display:grid;grid-template-columns:1fr 1fr;column-gap:14px;padding-top:4px}
.sk{display:grid;grid-template-columns:1fr 40px 22px;align-items:center;gap:5px;height:19px;padding:0 3px;border-radius:2px;cursor:ew-resize;touch-action:none}
.sk:hover{background:linear-gradient(90deg,#1ac4ff2e,transparent)}
.sk .lb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sk .vv{text-align:right;font-weight:800}
.sk.mod .lb::after{content:" ●";color:${THEME.glow};font-size:8px}
.bar{height:5px;background:#1b1b1b;border:1px solid #3a3a3a;border-radius:2px;overflow:hidden}
.bar i{display:block;height:100%}
.oth{display:flex;flex-wrap:wrap;gap:3px 12px;padding:5px 3px 0;font-weight:400;font-size:11px}
.oth b{margin-left:3px}
.cards{display:flex;flex-wrap:wrap;gap:4px;padding:6px 0 0}
.chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--c);border-radius:2px;padding:1px 5px 1px 1px;background:rgba(0,0,0,.35)}
.chip .cd{background:var(--c);color:#111;font-weight:800;padding:0 4px;border-radius:1px}
.chip.dropped{opacity:.4;text-decoration:line-through}
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:7px 0 2px;border-top:1px solid rgba(255,255,255,.12);margin-top:6px;font-weight:400;font-size:11px}
.ctl label{display:inline-flex;align-items:center;gap:4px}
input[type=number]{width:46px;background:#0a0c10;border:1px solid #444;border-radius:3px;padding:1px 3px}
select{background:#0a0c10;border:1px solid #444;border-radius:3px;padding:1px 2px}
input[type=range]{width:90px}
.warn{background:#5a2a12;border:1px solid #ff9f2e;border-radius:3px;padding:3px 6px;font-weight:400;font-size:11px;margin-top:5px}
.pitch{width:100%;max-width:260px;height:auto;display:block;margin:6px auto 0;border-radius:4px;border:2px solid rgba(255,255,255,.85)}
.pitch text{font-family:inherit;font-weight:700;paint-order:stroke;stroke:#000;stroke-width:2.2px}
.btn{background:linear-gradient(#2d7de6,#1f5db8);border:0;border-radius:3px;padding:4px 12px;font-weight:700}
.btn:hover{filter:brightness(1.15)}
details{margin-top:6px;font-weight:400}
details summary{cursor:pointer;font-weight:600;opacity:.9}
textarea{width:100%;height:84px;margin-top:4px;background:#0a0c10;color:#cfe8ff;border:1px solid #333;border-radius:3px;font:11px/1.3 ui-monospace,Consolas,monospace;padding:5px;resize:vertical;user-select:text}
.psdln{display:flex;gap:6px;align-items:center;margin-top:4px}
.msg{font-size:11px;opacity:.85}
ul{margin:3px 0 0 16px;padding:0;font-size:11px}
`;
