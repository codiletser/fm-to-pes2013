// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Tarjetas P/S: estilos del editor, tendencias FM, reglas por habilidades, topes.
// EN: P/S cards: editor styles, FM tendencies, ability rules, caps.

function stylesP1to5(P,o,pos,fl,ovr){
  const rwlf=fl.LWF||fl.SS||fl.RWF||fl.LMF||fl.RMF;
  const p1=(P.Composure+P.Creativity+P.Passing+P.Crossing+P.Influence)/5>=16&&(fl.AM||fl.CMF||fl.DMF||fl.SS);
  const p2=o.Defence+3>o.Attack&&o.Tenacity+ovr>155&&(fl.CMF||fl.DMF);
  const p3=P.Dribbling>16.5&&(P.Technique+P.Dribbling+P.FirstTouch+P.Acceleration)/4>16.5&&rwlf;
  const p4=o.Attack>o.Defence+20&&o.AttackAwareness>o.DefenceAwareness&&(P.Marking+P.Workrate)/2<8&&rwlf;
  const p5=!p4&&o.Attack>o.Defence+10&&(o.BallControl+o.ExplosivePower+o.DribbleAccuracy+o.DribbleSpeed+o.TopSpeed)>=425&&rwlf;
  // En el PES 2013 original P03, P04 y P05 casi nunca van juntos (6 % de los ofensivos de élite tiene dos o más): si cumple P03, no se suman P04/P05.
  // In the original PES 2013 P03, P04 and P05 almost never come together (6 % of elite attackers have two or more): P03 excludes P04/P05.
  return {P01:p1||(!!o&&pos!=='GK'&&classicNo10(o)),P02:p2,P03:p3,P04:p4&&!p3,P05:p5&&!p3};
}

// Tendencias FM -> tarjetas (PROPUESTA propia, no del editor)
const MOVE_RULES = [
  ['S02 Outside curve', m=>m.has('Uses Outside Of Foot')||m.has('Curls Ball')],
  ['S06 Long Range Drive', m=>m.has('Shoots From Distance')||m.has('Shoots With Power')],
  ['S17 Scissor Kick', m=>m.has('Attempts Overhead Kicks')],
  ['S24 Lunging Tackle', m=>m.has('Dives Into Tackles')],
  ['S15 Knuckle Shot', (m,P)=>(m.has('Hits Free Kicks With Power')||m.has('Tries Long Range Free Kicks'))&&P.FreeKickTaking>=15],
  // FMInside no siempre muestra los movimientos preferidos del portero (p. ej. Ederson, Throwing 17, no trae ninguno): también Throwing >= 16.
  // En 49 porteros de FM27 (CA >= 60): 3 con movimiento de lanzamiento largo, 3 con Throwing >= 16 (2 coinciden) = 4 de 49 (8 %, igual que el 8,4 % del PES original).
  // FMInside does not always show GK preferred moves (e.g. Ederson, Throwing 17, has none): Throwing >= 16 also counts. In 49 FM27 GKs: 4 of 49 (8 %), matching the original PES 8.4 %.
  ['S26 GK Long Throw', (m,P,pos)=>pos==='GK'&&(m.has('Possesses Long Flat Throw')||m.has('Uses Long Throw To Start Counter Attacks')||P.Throwing>=16)],
  ['S03 Long Throw', (m,P,pos)=>pos!=='GK'&&(m.has('Possesses Long Flat Throw')||m.has('Uses Long Throw To Start Counter Attacks'))],
  ['S12 Scissors Skills', (m,P)=>m.has('Tries Tricks')&&P.Dribbling>=13],
  ['S22 Sombrero', (m,P)=>m.has('Tries Tricks')&&P.Flair>=16&&P.Technique>=16],
  ['S08 Turning Skills', (m,P)=>m.has('Tries Tricks')&&P.Agility>=14],
  ['S18 Heel Flick', (m,P)=>m.has('Tries Tricks')&&P.Flair>=17],
  ['S09 Roulette Skills', m=>m.has('Likes To Beat Opponent Repeatedly')],
  ['S21 Run Around', m=>m.has('Knocks Ball Past Opponent')],
  ['S19 Weighted Pass', (m,P)=>m.has('Tries Killer Balls Often')&&P.Passing>=14],
  ['S01 1-touch Play', m=>m.has('Plays One-Twos')],
  ['P06 Pinpoint Pass', m=>m.has('Tries Killer Balls Often')||m.has('Looks For Pass Rather Than Attempting To Score')],
  ['P07 Early Cross', m=>m.has('Crosses Early')],
  ['P17 Offensive Sideback', (m,P,pos)=>(pos==='LB'||pos==='RB')&&(m.has('Gets Forward Whenever Possible')||m.has('Arrives Late In Opposition Area'))],
  ['P08 Box to Box', (m,P,pos)=>pos!=='LB'&&pos!=='RB'&&(m.has('Gets Forward Whenever Possible')||m.has('Arrives Late In Opposition Area'))],
  ['P09 Incisive Run', m=>m.has('Moves Into Channels')||m.has('Runs With Ball Through The Centre')],
  ['P10 Long Ranger', m=>m.has('Shoots From Distance')],
  ['P11 Enforcer', m=>m.has('Marks Opponent Tightly')||m.has('Winds Up Opponents')],
  ['P12 Goal Poacher', m=>m.has('Gets Into Opposition Area')||m.has('Likes To Try To Break Offside Trap')],
  ['P14 Free Roaming', m=>m.has('Comes Deep To Get Ball')],
  ['P16 Fox in the Box', m=>m.has('Penalty Box Player')],
];
// Reglas por habilidades (sobre las habilidades ya calculadas `o`), entrenadas con 2,345 jugadores del PES 2013 original
// (PES Master): solo las de acierto >= 80 % en esa muestra. Son una PROPUESTA propia, no del editor.
// Rules on the computed abilities `o`, trained on 2,345 original PES 2013 players (PES Master): only those with >= 80 %
// precision on that sample. Own PROPOSAL, not from the editor. Format: [card, (o,pos)=>bool]  (no goalkeepers)
const MID_POS=new Set(['DMF','CMF','AMF','LMF','RMF']);
const STAT_RULES = [
  ['S24 Lunging Tackle',   o=>o.Defence>=85&&o.Attack>=53],                                                // 97 %
  ['P16 Fox in the Box',   (o,pos)=>pos==='CF'&&o.HeaderAccuracy>=88&&o.DribbleAccuracy<=81],              // 90 %
  ['P15 Talisman',         o=>o.ShortPassAccuracy>=86&&o.Stamina>=83&&o.BodyBalance<=77],                  // 86 %
  ['P08 Box to Box',       (o,pos)=>pos==='CMF'&&o.Stamina>=87&&o.Attack<=81],                             // 84 %
  ['P14 Free Roaming',     (o,pos)=>MID_POS.has(pos)&&o.ShotAccuracy>=80&&o.Swerve<=83],                   // 81 %
  ['P11 Enforcer',         o=>o.Stamina>=87&&o.Defence>=75&&o.LongPassSpeed<=80],                          // 81 %
  ['S05 Speed Merchant',   (o,pos,P)=>o.ExplosivePower>=86&&o.DribbleSpeed>=86&&P.Height<=178&&o.Jump<=80], // ~31 % (10/32) en PES real / in real PES
  ['S19 Weighted Pass',    o=>o.ShortPassSpeed>=92&&o.HeaderAccuracy<=72&&o.Attack<=86],                   // 100 % (n=19)
  ['S22 Sombrero',         o=>o.BallControl>=94&&o.TopSpeed<=85&&o.HeaderAccuracy>=57],                    // 100 % (n=47)
];
// P01 Classic No.10: Short Pass Accuracy >= 94 y Defence <= 55 (100 %, n=13) / Short Pass Acc >= 94 and Defence <= 55
const classicNo10=o=>o.ShortPassAccuracy>=94&&o.Defence<=55;
const P_NAMES={P01:'P01 Classic No.10',P02:'P02 Anchor Man',P03:'P03 Trickster',P04:'P04 Darting Run',P05:'P05 Mazing Run'};
// Presupuesto de tarjetas según el PES 2013 original (PES Master, 2,345 jugadores): total y P por OVA y posición.
// Card budget from the original PES 2013 (PES Master, 2,345 players): total and P cards by OVA and position.
// Topes = percentil 90 real: por OVA <75: 3 · 75–79: 3 · 80–84: 5 · 85–89: 6 · 90+: 10; por posición: DEF 3, MID 5, WIDE 7, CF 8, SS 10.
// Caps = real 90th percentile: by OVA ... ; by position ...
const CARD_PREV={"CF":{"P05":7,"P09":5,"P12":22,"P13":9,"P14":4,"P16":22,"P18":4,"S01":39,"S02":20,"S04":4,"S06":8,"S07":3,"S08":14,"S09":22,"S11":8,"S12":9,"S13":3,"S14":4,"S15":5,"S16":9,"S17":20,"S18":5,"S19":3,"S20":9,"S21":5,"S22":8},"SS":{"P01":8,"P03":13,"P04":11,"P05":32,"P09":36,"P10":9,"P12":11,"P13":13,"P14":13,"P18":4,"S01":26,"S02":34,"S04":4,"S05":21,"S06":9,"S07":23,"S08":51,"S09":40,"S10":4,"S11":25,"S12":17,"S13":9,"S14":11,"S15":19,"S16":9,"S17":13,"S18":6,"S20":30,"S21":13,"S22":23},"WIDE":{"P01":2,"P03":7,"P04":13,"P05":22,"P07":8,"P08":8,"P09":18,"P10":7,"P12":3,"P13":2,"P14":16,"P15":10,"P17":3,"S01":9,"S02":25,"S04":3,"S05":5,"S06":3,"S07":5,"S08":24,"S09":30,"S11":9,"S12":11,"S13":10,"S14":7,"S15":5,"S16":2,"S17":3,"S20":9,"S21":6,"S22":6},"MID":{"P02":14,"P06":16,"P08":19,"P10":14,"P11":18,"P14":9,"P15":5,"S01":9,"S02":16,"S08":4,"S09":11,"S11":5,"S13":2,"S15":5,"S17":2,"S19":5,"S20":5,"S22":3,"S24":15},"DEF":{"P04":4,"P06":3,"P07":9,"P10":2,"P17":17,"S02":4,"S03":12,"S08":2,"S09":3,"S24":18}};   // % de jugadores con OVR >= 75 que tienen la tarjeta, por grupo / % of players with OVR >= 75 holding the card, by group
const cardGroup=pos=>pos==='CF'?'CF':pos==='SS'?'SS':(pos==='CMF'||pos==='DMF')?'MID':(pos==='LB'||pos==='RB'||pos==='CB'||pos==='SWP')?'DEF':'WIDE';
// Posiciones que el editor de Wild recomienda para cada tarjeta P (de sus tooltips): una P que sale solo por movimientos de FM no se da fuera de ellas.
// Positions the Wild editor recommends for each P card (from its tooltips): a P card coming only from FM moves is not given outside them.
const CARD_REC={P06:['SWP','CB','RB','LB','DMF','CMF'],P07:['RB','LB','CMF','RMF','LMF','AMF','RWF','LWF'],P08:['DMF','CMF','RMF','LMF','AMF'],P09:['RB','LB','RMF','LMF','AMF','RWF','LWF','SS'],P10:['SWP','CB','RB','LB','DMF','CMF','RMF','LMF','AMF','SS'],P11:['DMF','CMF'],P12:['SS','CF'],P14:['CMF','RMF','LMF','AMF','SS'],P16:['CF'],P17:['LB','RB','CB']};
const CARD_CAP_GROUP={DEF:3,MID:5,WIDE:7,CF:8,SS:10};
const cardCap=(pos,ova)=>{ const band=ova<70?1:ova<80?3:ova<85?5:ova<90?6:10; return Math.min(band,CARD_CAP_GROUP[cardGroup(pos)]); };
function pickCards(P,pos,stylesAuto,moves,max=11,o,ova){
  const all=[]; for(const k of ['P01','P02','P03','P04','P05']) if(stylesAuto[k]) all.push({n:P_NAMES[k],t:0});
  const m=new Set(moves);
  for(const [name,rule] of MOVE_RULES){ if(name[0]==='P'&&CARD_REC[name.slice(0,3)]&&!CARD_REC[name.slice(0,3)].includes(pos)) continue; if(rule(m,P,pos) && !all.some(c=>c.n===name)) all.push({n:name,t:1}); }
  if(o&&pos!=='GK') for(const [name,rule] of STAT_RULES){ if(rule(o,pos,P) && !all.some(c=>c.n===name)) all.push({n:name,t:0}); }
  // En el PES 2013 original el portero solo puede llevar S26 GK Long Throw (261 porteros del CSV: ninguno con otra tarjeta).
  // In the original PES 2013 a goalkeeper can only hold S26 GK Long Throw (261 GKs in the CSV: none with any other card).
  if(pos==='GK'){ for(let k=all.length-1;k>=0;k--) if(all[k].n!=='S26 GK Long Throw') all.splice(k,1); }
  all.forEach((c,i)=>{c.i=i;});
  if(pos==='GK'||ova==null) return {cards:all.slice(0,max).map(c=>c.n), dropped:all.slice(max).map(c=>c.n)};
  // Prioridad: primero estilos del editor y reglas por habilidades (t=0); luego tendencias de FM por frecuencia real en esa posición.
  // Priority: editor styles and ability rules first (t=0); then FM tendencies by real frequency in that position.
  const prev=CARD_PREV[cardGroup(pos)]||{}, pv=c=>prev[c.n.slice(0,3)]||0;
  const order=[...all].sort((a,b)=>a.t-b.t||(a.t===1?pv(b)-pv(a):0)||a.i-b.i);
  const cap=Math.min(max,cardCap(pos,ova)), capP=ova>=90?3:2; const keep=[]; let nP=0;
  for(const c of order){ if(keep.length>=cap) break; if(c.n[0]==='P'){ if(nP>=capP) continue; nP++; } keep.push(c); }
  keep.sort((a,b)=>a.i-b.i);
  return {cards:keep.map(c=>c.n), dropped:all.filter(c=>!keep.includes(c)).map(c=>c.n)};
}

// ES Origen de una tarjeta sugerida (para el tooltip): estilo del editor, tendencia FM y/o regla por habilidades.
// EN Origin of a suggested card (for the tooltip): editor style, FM tendency and/or ability rule.
// Devuelve un subconjunto de ['style','move','stats'] / Returns a subset of ['style','move','stats'].
function cardOrigin(name, r, raw){
  const out = [], m = new Set(raw.moves || []), pos = r.pos;
  if (Object.values(P_NAMES).includes(name)) out.push('style');
  if (MOVE_RULES.some(([n, rule]) => n === name && rule(m, r.P, pos))) out.push('move');
  if (pos !== 'GK' && STAT_RULES.some(([n, rule]) => n === name && rule(r.o, pos, r.P))) out.push('stats');
  return out;
}

// ES Catálogo completo de tarjetas del editor (código + nombre tal como se escribe en el PSD).
// EN Full catalogue of editor cards (code + name as written in the PSD).
const CARD_P_LIST = ['Classic No.10','Anchor Man','Trickster','Darting Run','Mazing Run','Pinpoint Pass','Early Cross','Box to Box','Incisive Run','Long Ranger','Enforcer','Goal Poacher','Dummy Runner','Free Roaming','Talisman','Fox in the Box','Offensive Sideback','Track Back'].map((n, i) => 'P' + String(i + 1).padStart(2, '0') + ' ' + n);
const CARD_S_LIST = ['1-touch Play','Outside curve','Long Throw','Super-Sub','Speed Merchant','Long Range Drive','Shoulder Feint Skills','Turning Skills','Roulette Skills','Flip Flap Skills','Flicking Skills','Scissors Skills','Step On Skills','Deft Touch Skills','Knuckle Shot','Jumping Volley','Scissor Kick','Heel Flick','Weighted Pass','Double Touch','Run Around','Sombrero','180 Drag','Lunging Tackle','Diving Header','GK Long Throw'].map((n, i) => 'S' + String(i + 1).padStart(2, '0') + ' ' + n);
