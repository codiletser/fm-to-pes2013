// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: computePlayer: orquesta conversión, ajuste, posiciones, tarjetas.
// EN: computePlayer: orchestrates conversion, adjustment, positions, cards.

function computePlayer(raw, opts={}){
  const {P,notes,isGK}=buildFM(raw);
  const cands=registeredCandidates(P.pos);
  const fl=optionalFlags(P.pos);
  // FM no tiene "segundo delantero" como posición, pero sí como ROL ("Second Striker", solo en AMC).
  // FM has no "second striker" position, but it does have it as a ROLE ("Second Striker", AMC only).
  // SS se propone si ese rol está entre los 2 mejores roles de la ficha o a menos de 3 puntos del mejor;
  // SS is proposed if that role is among the page's top 2 roles or within 3 points of the best one;
  // o si el jugador es delantero (ST) y mediapunta (AM C) a la vez (ambos >= 15).
  // or if the player is both a striker (ST) and an attacking mid (AM C), both >= 15.
  const roleSS=(()=>{ const rs=[...(raw.roles||[])].sort((a,b)=>b.score-a.score); if(!rs.length) return false;
    const k=rs.findIndex(r=>r.name==='Second Striker'); return k>=0&&(k<2||rs[k].score>=rs[0].score-3); })();
  // Si "Second Striker" es el rol mejor puntuado entre los roles de AMC, SS pasa a ser la posición registrada.
  // If "Second Striker" is the best-scored role among the AMC roles, SS becomes the registered position.
  const roleSSTop=(()=>{ const am=(raw.roles||[]).filter(r=>(r.positions||[]).includes('amc')).sort((x,y)=>y.score-x.score); return am.length>0&&am[0].name==='Second Striker'; })();
  const ssEligible=!isGK&&((roleSS&&(P.pos.AMC>=POS_MIN||P.pos.ST>=POS_MIN))||(P.pos.ST>=15&&P.pos.AMC>=15));
  if(ssEligible){ fl.SS=true; if(cands.length&&!cands.includes('SS')) cands.push('SS'); }
  // Si ST es solo "competente" (< 15), el rol de segundo delantero manda: CF deja de ser candidato.
  // If ST is only "competent" (< 15), the second-striker role wins: CF is no longer a candidate.
  if(roleSS&&P.pos.ST<15){ const k=cands.indexOf('CF'); if(k>=0&&cands.length>1) cands.splice(k,1); fl.CF=false; }
  // candidatos reales: si no hay ninguno (>10), usa la mejor posición disponible
  let candidates=cands.length?cands:[isGK?'GK':'CMF'];
  const calcFor=pos=>{
    const o=convertFM(P,pos);
    // El editor de Wild reemplaza el salto cuando Height > 187 (escalón de ~12 puntos a los 187 cm; en el PES original el salto casi no depende de la altura).
    // Se promedia con el valor de la fórmula de la posición. / Wild replaces jump when Height > 187 (a ~12-point cliff at 187 cm; in the original PES jump barely depends on height). Averaged with the position formula.
    if(pos!=='GK'&&P.Height>187){ const alt=convertFM({...P,Height:187},pos); o.Jump=(o.Jump+alt.Jump)/2; }
    // Zurdos: en el PES 2013 original el pie débil promedia ~0.8 menos (4.4 vs 5.2 en 2084 jugadores de campo). / Left-footers: real PES 2013 weak foot averages ~0.8 lower.
    if(pos!=='GK'&&raw.foot==='Left'){ o.WeakFootAccuracy=Math.max(1,o.WeakFootAccuracy-1); o.WeakFootFrequency=Math.max(1,o.WeakFootFrequency-1); }
    const base={...o};
    const mode=opts.mode||'split', g=opts.global||0, off=opts.offsets||{}, adj=ADJUSTERS[mode];
    if(mode==='split' && pos!=='GK'){ const lit=literalOverrides(P); Object.assign(o,lit); Object.assign(base,lit); }
    for(const k of ABILITY_KEYS) o[k]=clamp99(Math.round(adj(o[k]||1,PHYSICAL.has(k),g)+(off[k]||0)));
    return {o,base};
  };
  // elegir por mayor OVA entre candidatos si no se fijó
  let pos=opts.pos;
  // El rol "Second Striker" fuerza SS, salvo que el jugador sea ST >= 15 y rinda en CF (OVA sin ajuste) igual o mejor que en SS menos 1 (p. ej. Kane).
  // The "Second Striker" role forces SS, unless the player is ST >= 15 and rates at CF (unadjusted OVA) at least SS minus 1 (e.g. Kane).
  if(!pos&&roleSSTop&&ssEligible&&P.pos.AMC>=POS_MIN){
    pos='SS';
    if(P.pos.ST>=15&&candidates.includes('CF')){ const v=c=>ovaByPos(c,calcFor(c).o); if(v('CF')>=v('SS')-1) pos='CF'; }
  }
  if(!pos){ let best=-Infinity; for(const c of candidates){ const {o}=calcFor(c); const v=ovaByPos(c,o); if(v>best){best=v;pos=c;} } }
  const {o,base}=calcFor(pos);
  const aw=awareness(pos,o,fl,P.Age); o.AttackAwareness=aw.aa; o.DefenceAwareness=aw.da;
  const inj=injuryLetter(raw.injuryProneness);
  const form=formByStats(o,pos,P.Age,inj);
  // La OVA por posición se calcula con las habilidades de la posición registrada elegida
  const ovaSame={}; for(const p of POS14) ovaSame[p]=ovaByPos(p,o);
  const styles=stylesP1to5(P,o,pos,fl,ovaSame[pos]);
  const {cards,dropped}=pickCards(P,pos,styles,raw.moves||[],11,o,ovaSame[pos]);
  // Como secundaria, SS solo se mantiene si su OVA iguala o supera a la de CF y AMF.
  // As a secondary, SS is kept only if its OVA equals or beats CF's and AMF's.
  if(ssEligible&&!roleSS&&pos!=='SS'&&!(ovaSame.SS>=ovaSame.CF&&ovaSame.SS>=ovaSame.AMF)) fl.SS=false;
  const secondary=Array.isArray(opts.secondary)?opts.secondary.filter(p=>p!==pos):secondaryAuto(fl,pos);
  return {P,o,base,pos,secondary,secondaryAuto:secondaryAuto(fl,pos),candidates,ovaSame,flags:fl,inj,form,cards,dropped,notes,weight:P.Weight,height:P.Height};
}
