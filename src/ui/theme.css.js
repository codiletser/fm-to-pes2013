// SPDX-License-Identifier: Apache-2.0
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
  grade: ['#9aa0a6', '#5fcf6b', '#d9f54c', '#ff9f2e', '#ea3f3c'],      // letras E→A (propuesta / proposal)
};
const POS_GROUP_COLOR = p => p === 'GK' ? THEME.gk : (p === 'SWP' || p === 'CB' || p === 'LB' || p === 'RB') ? THEME.def : (p === 'LWF' || p === 'RWF' || p === 'SS' || p === 'CF') ? THEME.fwd : THEME.mid;
const valColor = v => v >= 80 ? THEME.hi : v >= 75 ? THEME.mid2 : THEME.white;

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.wrap{position:fixed;right:12px;bottom:12px;z-index:2147483647;width:780px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);display:flex;flex-direction:column;
  background:rgba(14,16,22,.95);color:${THEME.white};border:1px solid rgba(255,255,255,.14);border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.6);
  font:600 12px/1.2 "Arial Narrow","Roboto Condensed","Segoe UI",system-ui,sans-serif;letter-spacing:.2px;user-select:none}
.wrap.min{width:360px}.wrap.min .body,.wrap.min .copybar .hint{display:none}.copybar .sum{display:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.wrap.min .copybar .sum{display:block}.copybar .ib{flex:0 0 auto}
.body{overflow:auto;padding:8px 10px 6px}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}
.ib{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:3px;padding:1px 7px}
.ib:hover{background:rgba(255,255,255,.18)}
.idrow{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;padding-bottom:6px;border-bottom:2px dotted rgba(255,255,255,.4)}
.idrow label{display:inline-flex;align-items:center;gap:3px;font-weight:400;font-size:11px;opacity:.95}
.idrow input,.idrow select{background:#0a0c10;border:1px solid #444;border-radius:3px;padding:2px 4px;min-width:0}
.idrow .sp{flex:1}
.main{display:grid;grid-template-columns:196px 1fr;gap:12px;padding-top:8px}
.mp{position:relative;width:196px;height:272px;border:2px solid rgba(255,255,255,.8);border-radius:4px;overflow:hidden;
  background:repeating-linear-gradient(#87ae4b 0 27px,#7aa440 27px 54px)}
.ln{position:absolute;border:1px solid rgba(255,255,255,.7);pointer-events:none}
.ln.c{left:0;right:0;top:50%;border-width:1px 0 0}
.ln.ct{left:50%;top:50%;width:44px;height:44px;border-radius:50%;transform:translate(-50%,-50%)}
.ln.bx{left:50%;width:100px;height:36px;transform:translateX(-50%)}.ln.bx.t{top:0;border-top:0}.ln.bx.b{bottom:0;border-bottom:0}
.pc{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:0;background:none;border:0;padding:0;width:40px;line-height:1}
.pc em{font-style:normal;font-weight:800;font-size:13px;text-shadow:0 0 2px #000,0 0 3px #000}
.pc i{font-style:normal;font-size:10px;font-weight:700;background:#262626;border-left:3px solid var(--c);padding:1px 4px;color:#fff;min-width:30px;text-align:center}
.pc.sec i{background:#3a3a3a}
.pc.reg{background:rgba(0,0,0,.35);outline:2px solid ${THEME.glow};outline-offset:1px;border-radius:2px;z-index:2}
.pc.off{opacity:.32;filter:grayscale(.4) brightness(.7)}
.pc:hover{opacity:1;filter:none;z-index:3}
.rt{display:flex;flex-direction:column;gap:6px;min-width:0}
.top{display:flex;align-items:center;gap:8px}
.ovr{display:flex;flex-direction:column;align-items:center;min-width:60px}
.ovr input{text-align:center;font-weight:800}
.ovr small{font-size:9px;font-weight:400;opacity:.65}.ovr .big small{font-size:11px;vertical-align:top}
.gr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1}
.gr div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);padding:2px 6px;display:flex;justify-content:space-between;align-items:center}
.gr span{opacity:.8;font-size:10px}.gr b{font-size:14px;font-style:italic}
.grid{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
.sk{display:grid;grid-template-columns:1fr 54px 22px;align-items:center;gap:5px;height:19px;padding:0 3px;border-radius:2px;cursor:ew-resize;touch-action:none}
.sk:hover{background:linear-gradient(90deg,#1ac4ff2e,transparent)}
.sk .lb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk .vv{text-align:right;font-weight:800}
.sk.mod .lb::after,.dn.mod::after{content:" ●";color:${THEME.glow};font-size:8px}
.bar{height:5px;background:#1b1b1b;border:1px solid #3a3a3a;border-radius:2px;overflow:hidden}.bar i{display:block;height:100%}
.oth{display:flex;flex-wrap:wrap;gap:4px 6px}
.dn{display:inline-flex;gap:5px;align-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:3px;padding:2px 6px;cursor:ew-resize;touch-action:none;font-weight:400;font-size:11px}
.dn:hover{border-color:${THEME.glow}}.dn b{font-weight:800;font-size:13px;min-width:10px;text-align:right}
.hint{font-weight:400;font-size:10px;opacity:.55}
.cardsec{padding-top:8px;margin-top:8px;border-top:1px solid rgba(255,255,255,.12)}
.cardsec h4{margin:0 0 4px;font-size:11px;font-weight:600;display:flex;gap:10px;align-items:baseline}
.cardsec h4 span{font-weight:400;opacity:.65;font-size:10px}
.cards{display:flex;flex-wrap:wrap;gap:3px}
.chip{display:inline-flex;align-items:center;gap:3px;border:1px solid rgba(255,255,255,.18);border-radius:2px;padding:0 5px 0 0;background:rgba(0,0,0,.3);opacity:.5;font-size:11px;height:18px}
.chip .cd{color:var(--c);font-weight:800;padding:0 3px}
.chip:hover{opacity:1}
.chip.on{opacity:1;border-color:var(--c);background:rgba(255,255,255,.06)}.chip.on .cd{background:var(--c);color:#111}
.chip.sug:not(.on){opacity:.85;border-style:dashed;border-color:var(--c)}
.chip.sug::after{content:"•";color:${THEME.glow};margin-left:2px}
.warnc{color:#ff9f2e}
.chip.na{opacity:.28}.chip.na.on{opacity:.9;border-style:dashed}.chip.on.na .cd{background:#ff9f2e}
.sub{font-weight:400;font-size:10px;opacity:.6;margin:5px 0 2px}
.tip{color:${THEME.white};font-family:"Arial Narrow","Roboto Condensed","Segoe UI",system-ui,sans-serif;position:fixed;z-index:2147483647;max-width:310px;background:#07090d;border:1px solid #4a5568;border-radius:4px;padding:6px 8px;font-weight:400;font-size:12px;line-height:1.35;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.6);user-select:none}
.tip b{display:block;font-weight:700;margin-bottom:2px}.tip i{display:block;font-style:normal;opacity:.65;font-size:11px;margin-top:3px}
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:7px 0 2px;border-top:1px solid rgba(255,255,255,.12);margin-top:8px;font-weight:400;font-size:11px}
.ctl label{display:inline-flex;align-items:center;gap:4px}
.ctl input[type=range]{width:90px}.ctl .sp{flex:1}
select,input[type=number]{background:#0a0c10;border:1px solid #444;border-radius:3px;padding:1px 3px}
.warn .x{margin-left:auto;background:none;border:0;color:inherit;cursor:pointer;font-size:13px;padding:0 2px;opacity:.8}.warn{display:flex;gap:8px;align-items:flex-start;background:#5a2a12;border:1px solid #ff9f2e;border-radius:3px;padding:3px 6px;font-weight:400;font-size:11px;margin-bottom:6px}
.copybar{display:flex;align-items:center;gap:10px;padding:8px 10px 0}.wrap.min .copybar{padding-bottom:8px}.copybar .hint{margin-left:auto}.btn.big{padding:4px 14px;flex:0 0 auto}.btn{background:linear-gradient(#2d7de6,#1f5db8);border:0;border-radius:3px;padding:4px 12px;font-weight:700}.btn:hover{filter:brightness(1.15)}
details{margin-top:6px;font-weight:400}details summary{cursor:pointer;font-weight:600}
textarea{width:100%;height:84px;margin-top:4px;background:#0a0c10;color:#cfe8ff;border:1px solid #333;border-radius:3px;font:11px/1.3 ui-monospace,Consolas,monospace;padding:5px;resize:vertical;user-select:text}
.psdln{display:flex;gap:6px;align-items:center;margin-top:4px}.msg{font-size:11px;opacity:.85}
ul{margin:3px 0 0 16px;padding:0;font-size:11px}
.cred{margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.1);font-weight:400;font-size:10px;opacity:.6;line-height:1.35}
.cred a{color:${THEME.glow};text-decoration:none}.cred a:hover{text-decoration:underline}
`;
