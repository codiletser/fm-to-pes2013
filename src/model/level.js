// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Ajuste de nivel por CA (caToPes) y métodos split/scale/uniform.
// EN: CA level adjustment (caToPes) and split/scale/uniform methods.

// ---- Ajuste de nivel (CA) ----------------------------------------------------
const clamp99=v=>Math.max(1,Math.min(99,v));
// Habilidades físicas: dependen de un don absoluto, no del nivel; el método 'split' no las toca.
const PHYSICAL=new Set(['TopSpeed','ExplosivePower','DribbleSpeed','Jump','BodyBalance','Stamina']);
// Donde la regla de Wild favorece al flojo, se toma el valor literal del atributo (lineal 1–20 → 41–98).
const lin=v=>clamp99(3*Math.round(v)+38);
const literalOverrides=P=>({ExplosivePower:Math.round((lin(P.Acceleration)+lin(P.Agility))/2), Teamwork:lin(P.Teamwork), HeaderAccuracy:lin(P.Heading)});
// Métodos de ajuste: reciben la habilidad, si es física y el ajuste g.
const ADJUSTERS={
  split:  (v,phys,g)=>phys?v:50+(v-50)*(1+g/100),   // físicas fijas, el resto se acerca a 50
  scale:  (v,phys,g)=>50+(v-50)*(1+g/100),          // todas se acercan a 50 por igual
  uniform:(v,phys,g)=>v+g                           // mismos puntos a todas
};
const ADJUST_RANGE={split:[-90,50],scale:[-90,50],uniform:[-40,20]};

// CA de FMInside -> OVA equivalente en PES 2013: recta de 54 (CA 40) a 99 (CA 96), es decir OVA ≈ 0.8·CA + 22.
// Calibrada con 130 pares FM27/SoFIFA (CA 43-96) y con el emparejamiento por puestos de los 36 mejores de FM27 contra el PES Master; queda a ±3 de todo lo medido.
// El PES 2013 real no baja de 54 (mínimo en PES Master); el FM llega mucho más abajo.
// FM CA -> PES 2013 OVA: straight line from 54 (CA 40) to 99 (CA 96), i.e. OVA ≈ 0.8*CA + 22; within ±3 of all measurements; PES floor 54.
const PES_MIN_OVA=54, CA_TO_PES_ERR=3;
function caToPes(ca){ return Math.max(PES_MIN_OVA,Math.min(99,Math.round(PES_MIN_OVA+(ca-40)*45/56))); }
// Busca el ajuste g que deja el OVA de la posición registrada más cerca de `target` (empate: el menor |g|).
function findFactor(raw,{pos,offsets,mode='split',target}){
  const [lo,hi]=ADJUST_RANGE[mode]; let best=null,bg=0;
  for(let g=lo;g<=hi;g++){
    const r=computePlayer(raw,{pos,offsets,global:g,mode}); const d=Math.abs(r.ovaSame[r.pos]-target);
    if(best===null||d<best||(d===best&&Math.abs(g)<Math.abs(bg))){best=d;bg=g;}
  }
  return {g:bg,diff:best};
}
