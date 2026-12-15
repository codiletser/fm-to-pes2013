// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Lector → modelo FM del editor: huecos de atributos, altura/peso, pies, posiciones.
// EN: Reader → editor FM model: attribute gaps, height/weight, feet, positions.

// ===== Lógica propia (no viene del editor): lector -> modelo FM del editor -> PSD =====
const POS14 = ['GK','SWP','CB','LB','RB','DMF','CMF','LMF','RMF','AMF','LWF','RWF','SS','CF'];
const ATTR_OUTFIELD = {Cro:'Crossing',Dri:'Dribbling',Fin:'Finishing',Fir:'FirstTouch',Hea:'Heading',Lon:'LongShots',Mar:'Marking',Pas:'Passing',Tck:'Tackling',Tec:'Technique',Agg:'Aggression',Ant:'Anticipation',Bra:'Bravery',Cmp:'Composure',Cnt:'Concentration',Dec:'Decisions',Det:'Determination',Fla:'Flair',Ldr:'Influence',OtB:'OffTheBall',Pos:'Positioning',Tea:'Teamwork',Vis:'Creativity',Wor:'Workrate',Acc:'Acceleration',Agi:'Agility',Bal:'Balance',Jum:'Jumping',Nat:'NaturalFitness',Pac:'Pace',Sta:'Stamina',Str:'Strength',Cor:'Corners',Fre:'FreeKickTaking'};
const ATTR_GK = {Aer:'AerialAbility',Cmd:'CommandOfArea',Com:'Communication',Ecc:'Eccentricity',Han:'Handling','1v1':'OneOnOnes',Ref:'Reflexes'};
const DEFAULT_GK_OUTFIELD = 3;   // FMInside no muestra atributos de campo de los porteros
const ABILITY_KEYS = ['Attack','Defence','BodyBalance','Stamina','TopSpeed','Responsiveness','ExplosivePower','DribbleAccuracy','DribbleSpeed','ShortPassAccuracy','ShortPassSpeed','LongPassAccuracy','LongPassSpeed','ShotAccuracy','KickingPower','PlaceKicking','Swerve','HeaderAccuracy','Jump','BallControl','Tenacity','Teamwork','GoalKeepingSkill'];

function estimateWeight(heightCm, strength){
  const h=heightCm/100; const w=h*h*(22.8+(strength-12)/4);
  return Math.max(50, Math.min(110, Math.round(w)));
}

// raw: {name,nationality,age,heightCm,weightKg?,foot,weakStars,attrs{code:val|null},posVals{code:val},moves[],injuryProneness?}
function buildFM(raw){
  const notes=[]; const P={};
  const isGK = (raw.posVals.gk||0) >= 15 && (raw.posVals.gk||0) >= Math.max(0,...Object.entries(raw.posVals).filter(([k])=>k!=='gk').map(([,v])=>v||0));
  const gkPage = raw.attrs.Aer!==undefined || raw.attrs.Han!==undefined;
  for(const [c,f] of Object.entries(ATTR_OUTFIELD)){ const v=raw.attrs[c]; P[f]=(v==null||isNaN(v))?null:v; }
  for(const [c,f] of Object.entries(ATTR_GK)){ const v=raw.attrs[c]; P[f]=(v==null||isNaN(v))?0:v; }
  P.Throwing=(raw.attrs.Thr==null||isNaN(raw.attrs.Thr))?0:raw.attrs.Thr;   // lanzamiento del portero / goalkeeper Throwing
  // huecos
  const mean=(...a)=>a.reduce((x,y)=>x+y,0)/a.length;
  for(const f of Object.values(ATTR_OUTFIELD)){
    if(P[f]!=null) continue;
    if(gkPage){ P[f]=DEFAULT_GK_OUTFIELD; notes.push({k:'gk',f:f,v:DEFAULT_GK_OUTFIELD}); continue; }
    notes.push({k:'dyn',f:f});
  }
  if(P.OffTheBall==null) P.OffTheBall=Math.round(mean(P.Anticipation,P.Decisions,P.Workrate));
  if(P.FreeKickTaking==null) P.FreeKickTaking=Math.max(1,Math.round(P.Technique*0.8));
  if(P.Corners==null) P.Corners=Math.max(1,Math.round(P.Crossing*0.9));
  // Altura desconocida ('Unknown' en FMInside): mediana del PES 2013 original (PES Master: 181 cm de campo, 188 porteros). / Unknown height: PES 2013 median.
  P.Height=raw.heightCm||0; P.Age=raw.age||25;
  if(!(P.Height>0)){ P.Height=isGK?188:181; notes.push({k:'height',v:P.Height}); }
  P.Weight=raw.weightKg>0?raw.weightKg:estimateWeight(P.Height,P.Strength);
  if(!(raw.weightKg>0)) notes.push({k:'weight',v:P.Weight});
  // pies
  const weak=Math.max(1,Math.min(5,raw.weakStars||3))*4;
  if(raw.foot==='Left'){ P.StrongerFoot='Left'; P.LeftFoot=20; P.RightFoot=weak; }
  else if(raw.foot==='Right'){ P.StrongerFoot='Right'; P.RightFoot=20; P.LeftFoot=weak; }
  else { P.StrongerFoot='Right'; P.RightFoot=20; P.LeftFoot=Math.max(weak,16); }
  P.Condition=0;
  deriveRatings(P);
  // posiciones FM -> numeros del editor
  const pv=raw.posVals; const n=k=>pv[k]||0;
  P.pos={GK:n('gk'),SW:0,DC:n('dc'),DR:n('dr'),DL:n('dl'),WBR:n('wbr'),WBL:n('wbl'),DM:n('dm'),MC:n('mc'),MR:n('mr'),ML:n('ml'),AMC:n('amc'),AMR:n('amr'),AML:n('aml'),SS:0,ST:n('st')};
  return {P,notes,isGK};
}
