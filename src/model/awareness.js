// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: Niveles de ataque/defensa, forma y tolerancia a lesiones.
// EN: Attack/defence awareness, form and injury tolerance.

function awareness(pos,o,fl,age){
  let aa=2, da=2; const num=Math.abs(o.Attack-o.Defence);
  const spA=0.8*o.Attack+0.2*o.ShotAccuracy, spD=o.Defence;
  const rT=rvOf((o.HeaderAccuracy+o.DribbleAccuracy+o.ShortPassAccuracy+o.ShortPassSpeed+o.LongPassAccuracy+o.LongPassSpeed+o.ShotAccuracy+o.PlaceKicking+o.Swerve+o.BallControl)/10);
  const rS=rvOf((o.Responsiveness+o.ExplosivePower+o.DribbleSpeed+o.TopSpeed)/4);
  const rR=rvOf((o.Tenacity+o.Teamwork)/2);
  switch(pos){
    case 'CF': if((o.Attack>75&&o.Defence<45)||num>30){aa=3; if(o.Defence<40&&o.Tenacity<75)da=1;} else if(o.Attack>=80)aa=3; if(o.Defence>54&&o.Tenacity>85)da=3; break;
    case 'SS': if((o.Attack>75&&o.Defence<45)||num>30){aa=3; if(o.Defence<40&&o.Tenacity<75)da=1;} if(o.Defence>54&&o.Tenacity>85)da=3; break;
    case 'LWF': case 'RWF': if((o.Attack>73&&o.Defence<50)||num>30){aa=3; if(o.Defence<45&&o.Tenacity<75)da=1;} if(o.Defence>58&&o.Tenacity>79)da=3; break;
    case 'AMF': if((o.Attack>72&&o.Defence<63)||num>30){aa=3; if(o.Defence<48&&o.Tenacity<75)da=1;} if(o.Defence>68&&o.Tenacity>78)da=3; break;
    case 'LMF': case 'RMF': if((o.Attack>72&&o.Defence<58)||num>30){aa=3; if(o.Defence<48&&o.Tenacity<75)da=1;} if(o.Defence>66&&o.Tenacity>80)da=3; break;
    case 'CMF': if((o.Attack>71&&o.Defence<64)||num>30)aa=3; if(o.Defence>73&&o.Tenacity>80)da=3; break;
    case 'DMF': if((o.Defence>75&&o.Attack<70)||num>30)da=3; if(o.Attack>70)aa=3; break;
    case 'LB': case 'RB': { aa=3; const t=Math.floor((rT+rS+rR)*20/3);
      if(spA+t+(70-age*2)<133)aa--; if(o.Attack<56&&(rT===RV.E||rR===RV.E))aa--;
      if(spA+spD+t+(70-age*2)>195)da++; break; }
    case 'CB': case 'SWP': { da=3;
      if(o.Attack>60&&(rT>=RV.C||rS>=RV.C)){ let c=0; if(fl.RB)c++; if(fl.LB)c++; if(fl.DMF)c++; if(c<2)aa=3; }
      if(o.Attack<60&&spD>75&&rT<RV.C&&rS<RV.C&&rR<RV.C)aa=1; break; }
    case 'GK': if(o.Attack>=35&&o.Responsiveness>83)aa=3; break;
  }
  return {aa,da};
}
function formByStats(o,pos,age,injury){
  const ovr=ovaByPos(pos,o);
  let n3=(age-10)/18; if(n3>1.34)n3=1.34;
  let n4=n3*3+(ovr-50)/40*3+(o.Tenacity+1-50+o.Teamwork+1-50)/70+(o.Stamina+1-60)/25;
  if(pos!=='GK'){ for(const a of [33,34,35,36,37]) if(age>a)n4--; }
  if(injury==='B')n4*=0.8; else if(injury==='C')n4*=0.5;
  return Math.max(1,Math.min(8,toInt32(n4)));
}
function injuryLetter(v){ if(v==null||isNaN(v))return 'B'; return v<=7?'A':(v<=13?'B':'C'); }
