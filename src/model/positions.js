// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Posición registrada y secundarias (candidatas, banderas, registro automático).
// EN: Registered and secondary positions (candidates, flags, auto-registration).

function secondaryAuto(fl,pos){ const m={GK:'GK',SWP:'SWP',CB:'CB',LB:'LB',RB:'RB',DMF:'DMF',CMF:'CMF',LMF:'LMF',RMF:'RMF',AM:'AMF',LWF:'LWF',RWF:'RWF',SS:'SS',CF:'CF'}; return Object.keys(m).filter(k=>fl[k]&&m[k]!==pos).map(k=>m[k]); }
// port de YjJuINrj2 (devuelve lista de candidatos)
function registeredCandidates(q){
  let num=10.0, text='';
  const [GK,SW,DC,DR,DL,WBR,WBL,DM,MC,MR,ML,AMC,AMR,AML,SS,ST]=[q.GK,q.SW,q.DC,q.DR,q.DL,q.WBR,q.WBL,q.DM,q.MC,q.MR,q.ML,q.AMC,q.AMR,q.AML,q.SS,q.ST];
  const step=(v,name,extra)=>{ if(v>num){text=name; num=v;} else if(v===num){text+=(text?',':'')+(extra||name);} };
  step(GK,'GK'); step(SW,'SWP'); step(DC,'CB'); step(DL,'LB'); step(DR,'RB');
  if(WBL>num){text='LB,LMF';num=WBL;} else if(WBL===num){text+=',LB,LMF';}
  if(WBR>num){text='RB,RMF';num=WBR;} else if(WBR===num){text+=',RB,RMF';}
  step(DM,'DMF'); step(MC,'CMF'); step(ML,'LMF'); step(MR,'RMF'); step(AMC,'AMF');
  if(AML>num){ text = ST>num?'LWF':(!(ST<num)?'LMF,LWF':'LMF'); num=AML; }
  else if(AML===num){ if(ST>num) text+=',LWF'; else if(!(ST<num)) text = text.includes('LMF')?text+',LWF':text+',LMF,LWF'; else if(!text.includes('LMF')) text+=',LMF'; }
  if(AMR>num){ text = ST>num?'RWF':(!(ST<num)?'RMF,RWF':'RMF'); num=AMR; }
  else if(AMR===num){ if(ST>num) text+=',RWF'; else if(!(ST<num)) text = text.includes('RMF')?text+',RWF':text+',RMF,RWF'; else if(!text.includes('RMF')) text+=',RMF'; }
  if(SS>num){text='SS';num=SS;} else if(SS===num){text+=',SS,SS';}
  if(ST>num){text='CF';} else if(ST===num){text+=',CF';}
  return text.split(',').filter(Boolean);
}
// Familiaridad mínima para contar como posición "primaria" (FM: Natural 18-20, Accomplished 15-17, Competent 10-14).
// Regla propia: el editor de Wild contaba cualquier familiaridad > 9, lo que llena de posiciones poco jugadas.
// Minimum familiarity to count as a "primary" position (FM: Natural 18-20, Accomplished 15-17, Competent 10-14).
// Own rule: Wild's editor counted any familiarity > 9, which fills the list with barely-played positions.
const POS_MIN=15;
function optionalFlags(q,min=POS_MIN-1){
  const f={GK:q.GK>min,SWP:q.SW>min,CB:q.DC>min,LB:q.DL>min,RB:q.DR>min,DMF:q.DM>min,CMF:q.MC>min,LMF:q.ML>min,RMF:q.MR>min,AM:q.AMC>min,LWF:q.AML>min,RWF:q.AMR>min,SS:q.SS>min,CF:q.ST>min};
  if(q.WBL>min){f.LB=true;f.LMF=true;} if(q.WBR>min){f.RB=true;f.RMF=true;}
  return f;
}

// Posición registrada automática: parte de la principal de FM y, mientras alguna posición con familiaridad alta
// de su misma zona tenga más OVA, pasa a ser la principal (recalibrando el ajuste a ese puesto). En empate gana la banda favorita
// (mayor familiaridad en izquierda o derecha; si es igual, el pie).
const SIDE={LB:'L',LMF:'L',LWF:'L',RB:'R',RMF:'R',RWF:'R'};
// Zona por color del editor: portero, defensa, medio, ataque. La promoción nunca sale de la zona de la principal de FM.
const ZONE={GK:'G',SWP:'D',CB:'D',LB:'D',RB:'D',DMF:'M',CMF:'M',LMF:'M',RMF:'M',AMF:'M',LWF:'A',RWF:'A',SS:'A',CF:'A'};
function favoredSide(raw,q){
  const L=Math.max(q.DL,q.WBL,q.ML,q.AML), R=Math.max(q.DR,q.WBR,q.MR,q.AMR);
  return L>R?'L':R>L?'R':(raw.foot==='Left'?'L':raw.foot==='Right'?'R':null);
}
function autoRegistered(raw,{offsets,mode='split',target}){
  const base=computePlayer(raw,{mode}), fav=favoredSide(raw,buildFM(raw).P.pos), main=base.pos;
  let pos=main, f=findFactor(raw,{pos,offsets,mode,target}); const seen=new Set([pos]);
  // SS por rol es la decisión final: acota la elección y ninguna promoción por OVA la deshace.
  // SS by role is the final decision: it narrows the choice and no OVA promotion undoes it.
  for(;main!=='SS';){
    const r=computePlayer(raw,{pos,offsets,global:f.g,mode});
    const rank=p=>r.ovaSame[p]+(SIDE[pos]&&SIDE[p]===fav?0.5:0);   // la banda solo desempata entre posiciones de banda
    const best=[pos,...r.secondaryAuto.filter(p=>ZONE[p]===ZONE[main])].reduce((a,p)=>rank(p)>rank(a)?p:a);
    if(best===pos||seen.has(best)) break;
    seen.add(best); pos=best; f=findFactor(raw,{pos,offsets,mode,target});
  }
  return {pos,g:f.g,diff:f.diff,from:pos===main?null:main};
}
