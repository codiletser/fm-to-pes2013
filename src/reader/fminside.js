// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Lector de la ficha de jugador abierta en FMInside (solo la página del usuario).
// EN: Reader for the FMInside player page the user has open (only that page).

function readPage(doc){
  doc=doc||document;
  const q=(s,r)=> (r||doc).querySelector(s);
  const txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const rows=doc.querySelectorAll('tr[data-profile-stat]');
  if(!rows.length) return null;
  const attrs={}; let max=0;
  rows.forEach(tr=>{
    const code=tr.getAttribute('data-profile-stat'); const td=tr.querySelector('.profile-stat-value');
    const v=td?td.getAttribute('data-profile-value'):null;
    const n=(v===null||v==='')?null:Number(v); attrs[code]=(n==null||isNaN(n))?null:n; if(n>max)max=n;
  });
  if(max>20){ for(const k in attrs) if(attrs[k]!=null) attrs[k]=Math.round(attrs[k]/5); }
  const info={}; doc.querySelectorAll('#player li').forEach(li=>{ const k=txt(li.querySelector('.key')).replace(/:$/,''); const v=li.querySelector('.value'); if(k) info[k]=v; });
  const name=txt(q('.player-hero h1'))||txt(q('h1'));
  let nationality=''; doc.querySelectorAll('.player-hero-eyebrow-link').forEach(a=>{ if(a.querySelector('.player-hero-nation-flag')||/\/players\/[a-z]{2,3}(-[a-z]{2,4})?$/i.test(a.getAttribute('href')||'')) { nationality=txt(a); } });
  // Roles de FMInside (JSON embebido): solo fase 1 (con balón) / FMInside roles (embedded JSON): phase 1 only (in possession)
  let roles=[]; try{ const j=JSON.parse((q('script[data-player-profile-data]')||{}).textContent||'{}'); roles=(j.roles||[]).filter(r=>r.phase===1).map(r=>({name:r.name,score:r.score,positions:r.positions})); }catch(e){}
  const canon=(q('link[rel="canonical"]')||{}).href||(doc.location&&doc.location.href)||'';
  const idm=canon.match(/\/players\/[^/]+\/(\d+)/)||canon.match(/\/(\d{4,})-/); const id=idm?idm[1]:'';
  const club=info['Club']?txt(info['Club']):'';
  const ageT=info['Age']?txt(info['Age']):''; const age=parseInt(ageT)||null;
  const hT=info['Height']?txt(info['Height']):''; const heightCm=parseInt(hT)||0;
  const fT=info['Footedness']?txt(info['Footedness']):'';
  const foot=/left/i.test(fT)&&!/right/i.test(fT)?'Left':(/right/i.test(fT)&&!/left/i.test(fT)?'Right':'Either');
  const wf=info['Weak foot']?info['Weak foot'].querySelector('.is-filled'):null; const weakStars=wf?(wf.textContent.match(/★/g)||[]).length:3;
  let posVals={}; try{ const js=JSON.parse(q('script[data-player-profile-data]').textContent); for(const [c,o] of Object.entries(js.positions||{})) posVals[c]=o.value; }catch(e){}
  const moves=[...doc.querySelectorAll('.player-preferred-moves .player-preferred-move-label')].map(txt);
  let injuryProneness=null; const inj=q('#injury-proneness td.stat'); if(inj){ const n=parseInt(txt(inj)); if(!isNaN(n)) injuryProneness=n; }
  // ES Alternativa si el selector original no existe: busca un elemento 'injury' con un número. EN Fallback if the original selector is missing: look for an 'injury' element holding a number.
  if(injuryProneness==null){ for(const el of doc.querySelectorAll('[id*="injur" i],[class*="injur" i],[data-profile-stat*="injur" i]')){ const m=(el.getAttribute('data-profile-value')||el.textContent||'').match(/(\d+)\s*$/); const n=m?parseInt(m[1]):NaN; if(!isNaN(n)&&n>=1&&n<=20){ injuryProneness=n; break; } } }
  const cards=[...doc.querySelectorAll('.player-hero-ratings .card')].map(e=>parseInt(txt(e)));
  return {id,club,roles,name,nationality,age,heightCm,foot,weakStars,attrs,posVals,moves,injuryProneness,ca:isNaN(cards[0])?null:cards[0],pa:isNaN(cards[1])?null:cards[1],loggedIn:injuryProneness!=null||!!q('.player-hidden-attributes #consistency')};
}
