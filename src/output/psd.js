// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Salida PSD para pegar en el PES 2013 Editor.
// EN: PSD output to paste into the PES 2013 Editor.

const PSD_LABEL = {Attack:'Attack',Defence:'Defence',BodyBalance:'Body Balance',Stamina:'Stamina',TopSpeed:'Top Speed',Responsiveness:'Response',ExplosivePower:'Explosive Power',DribbleAccuracy:'Dribble Accuracy',DribbleSpeed:'Dribble Speed',ShortPassAccuracy:'Short Pass Accuracy',ShortPassSpeed:'Short Pass Speed',LongPassAccuracy:'Long Pass Accuracy',LongPassSpeed:'Long Pass Speed',ShotAccuracy:'Shot Accuracy',KickingPower:'Kicking Power',PlaceKicking:'Place Kicking',Swerve:'Swerve',HeaderAccuracy:'Header Accuracy',Jump:'Jump',BallControl:'Ball Controll',Tenacity:'Tenacity',Teamwork:'Teamwork',GoalKeepingSkill:'Goal Keeping Skills'};

function toPSD(raw,r){
  const L=[];
  L.push('Name: '+raw.name);
  L.push('Shirtname: '+(raw.shirtName!=null?raw.shirtName:shirtName(raw.name)));   // raw.shirtName = edición manual / manual edit
  L.push('Nationality: '+natLabel(raw.nationality));
  L.push('Age: '+r.P.Age);
  L.push('Foot: '+(raw.foot==='Left'?'L':'R'));
  L.push('Height: '+r.height);
  L.push('Weight: '+r.weight);
  L.push('Position: '+r.pos+'*'+(r.secondary&&r.secondary.length?', '+r.secondary.join(', '):''));
  L.push('Attack Awareness: '+r.o.AttackAwareness);
  L.push('Defence Awareness: '+r.o.DefenceAwareness);
  for(const k of ABILITY_KEYS) L.push(PSD_LABEL[k]+': '+Math.round(r.o[k]));
  L.push('Injury Tolerance: '+r.inj);
  L.push('Form: '+r.form);
  L.push('Weak Foot Accuracy: '+r.o.WeakFootAccuracy);
  L.push('Weak Foot Frequency: '+r.o.WeakFootFrequency);
  for(const c of r.cards) L.push(c);
  return L.join('\r\n');
}
