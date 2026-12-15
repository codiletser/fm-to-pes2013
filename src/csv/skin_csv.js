// SPDX-License-Identifier: Apache-2.0
// © 2026 codiletser — https://github.com/codiletser/fm-to-pes2013
// ES: SIN EMPAQUETAR en v0.1: tono de piel y CSV (modo club, v0.2+).
// EN: NOT BUNDLED in v0.1: skin tone and CSV (club mode, v0.2+).

// ===== Tono de piel estimado (regla general, sin fotos) =====
// 1) País -> tono más frecuente entre los jugadores de ese país (escala del editor, 1 claro … 6 muy oscuro).
// 2) Solo en países de plantel mixto: el apellido puede indicar otro origen (evidencia fuerte, listas cerradas).
const SKIN_TONE_TABLE={
  1:['albania','andorra','armenia','austria','azerbaijan','belarus','belgium','bosnia and herzegovina','bulgaria','croatia','cyprus','czech republic','denmark','england','estonia','faroe islands','finland','france','georgia','germany','greece','hungary','iceland','ireland','israel','italy','kosovo','latvia','liechtenstein','lithuania','luxembourg','macedonia','malta','moldova','monaco','montenegro','netherlands','northern ireland','norway','poland','romania','russia','san marino','scotland','serbia','slovakia','slovenia','spain','sweden','switzerland','ukraine','wales','canada','usa','argentina','uruguay','australia','new zealand','gibraltar','guernsey','jersey','isle of man','free nationality'],
  2:['turkey','portugal','kazakhstan','kyrgyz republic','mongolia','greenland','china','japan','south korea','north korea','chinese taipei','hong kong','macao','thailand','vietnam','laos'],
  3:['tajikistan','turkmenistan','uzbekistan','afghanistan','iran','iraq','lebanon','palestine','jordan','syria','pakistan','nepal','bhutan','cambodia','myanmar','brunei','singapore','indonesia','malaysia','philippines','chile','paraguay'],
  4:['egypt','morocco','algeria','tunisia','libya','yemen','kuwait','oman','bahrain','qatar','saudi arabia','uae','india','bangladesh','sri lanka','maldives','mexico','bolivia','brazil','colombia','peru','venezuela','costa rica','cuba','el salvador','guatemala','honduras','nicaragua','panama','puerto rico','belize','aruba','gyuana','suriname','mauritania','madagascar','mauritius','seychelles','reunion','cape verde','the comoros','ethiopia','eritrea','somalia','djibouti','samoa','american samoa','cook islands','tahiti','tonga','new caledonia','guam'],
  5:['ecuador','dominican republic','haiti','bahamas','barbados','bermuda','grenada','montserrat','guadeloupe','martinique','st kitts and nevis','curacao','netherlands antilles','st maarten','antiqua and barbuda','jamaica','trinidad and tobago','turks and caicos islands','cayman','british virgin islands','anguilla','st lucia','st vincent and grenadines','dominica','kenya','uganda','zambia','zimbabwe','malawi','mozambique','botswana','namibia','south africa','angola','burundi','rwanda','tanzania','lesotho','swaziland','sudan','papua new guinea','fiji','solomon islands','vanuatu'],
  6:['senegal','republic gambia','mali','guinea','guinea bissau','cote d ivoire','burkina faso','ghana','nigeria','togo','benin','liberia','sierra leone','niger','chad','cameroon','gabon','congo','dr congo','equatorial guinea','sao tome and principe','central african republic','south sudan']
};
const SKIN_COUNTRY={}; for(const t in SKIN_TONE_TABLE) for(const n of SKIN_TONE_TABLE[t]) SKIN_COUNTRY[n]=+t;
const SKIN_ALIAS={'turkiye':'turkey','united states':'usa','united states of america':'usa','guyana':'gyuana','ivory coast':'cote d ivoire','st kitts':'st kitts and nevis','saint kitts and nevis':'st kitts and nevis','st vincent':'st vincent and grenadines','saint lucia':'st lucia','brunei darussalam':'brunei','swaziland':'swaziland','eswatini':'swaziland','timor leste':'timor','cayman islands':'cayman','chinese taipei':'chinese taipei','taiwan':'chinese taipei','hong kong china':'hong kong','macau':'macao','gambia':'republic gambia','the gambia':'republic gambia','antigua and barbuda':'antiqua and barbuda','curaçao':'curacao','reunion':'reunion','st lucia':'st lucia','czechia':'czech republic'};
// Países donde el plantel es mixto: aquí el apellido puede corregir al país
const SKIN_MIXED=new Set(['france','england','scotland','wales','northern ireland','ireland','germany','netherlands','belgium','switzerland','austria','italy','spain','portugal','sweden','denmark','norway','finland','canada','australia','new zealand','israel','usa']);
// Grupos de apellidos: lista exacta (token completo), prefijos (≥3 letras, sin ambigüedad) y partículas
const SKIN_GROUPS=[
  {id:'waf',tone:6,exact:'diop ndiaye sarr gueye faye sow diallo thiam mbaye seck niang camara toure traore keita konate sissoko doumbia coulibaly diarra sylla jallow kouyate cisse fofana bamba kone ouattara yao kouassi kouame sangare dembele doucoure haidara diakite bakayoko sanogo soumare tounkara sidibe bagayoko cissokho sakho mendy gassama sambou badji dieng ndoye sagna kante pogba balde embalo diabate dabo drame sy sene ba diatta diedhiou gomis mane'.split(' '),pre:[]},
  {id:'gha_nga',tone:6,exact:'mensah owusu boateng asamoah osei appiah yeboah amoah adjei antwi gyasi acheampong okafor adeyemi chukwu eze okoye obi nwankwo nwosu okonkwo ogbonna iheanacho osimhen adebayo ajayi balogun ndidi onuachu lookman aribo etebo iwobi akpom partey ayew kudus ampadu danso fosu gyan muntari essien opoku quansah addo aidoo kyei'.split(' '),pre:['nwa','okw','chukw','adeb','adey','ogb']},
  {id:'cen_af',tone:6,exact:'mbemba nkunku nkoulou tchouameni tchamba ntcham mbeumo mbia mbom mboma mbock lukaku mukiele kabasele mbokani bakambu kakuta wissa tuanzebe batshuayi lukebakio kongolo kalulu kimpembe matuidi ngadeu ngamaleu ngoumou ngonge ngom ngoy ngonda aboubakar choupo moting onana mvogo etta bassogog mbwana'.split(' '),pre:['mbe','mbo','mbu','nku','nko','tcho','tcha','ntch']},
  {id:'maghreb',tone:4,exact:'benzema mahrez ziyech hakimi boufal amrabat bennacer bentaleb brahimi slimani feghouli belhanda bounou aguerd saiss mazraoui ounahi harit amallah nesyri hajjam bouaddi boudebouz bensebaini belaili atal gouiri aouar zaroury zaidi khazri msakni sliti bouchalakis boulahrouz ghezzal mandi slimane zemmama ounas belaid'.split(' '),pre:['abdel','abder'],particles:['ben','el','al','abdel','abou']},
  {id:'sasia',tone:4,exact:'singh kaur patel sharma kumar sandhu choudhury chowdhury iqbal hussain mahmood siddiqui rahman'.split(' '),pre:[]},
  {id:'easia',tone:2,exact:'nguyen tran pham hoang wong chan cheung chen zhang tanaka suzuki nakamura yamamoto watanabe kobayashi sato ito kato takahashi yoshida matsumoto choi kang cho hwang'.split(' '),pre:[]},
  {id:'carib_nl',tone:5,exact:'wijnaldum seedorf kluivert promes pinas bonevacia dumfries timber malacia martina leerdam jaliens vlap zeefuik janga esajas lachman'.split(' '),pre:[],only:['netherlands']},
  {id:'antilles_fr',tone:5,exact:'thuram malouda lemar zebina fortune sylvestre'.split(' '),pre:[],only:['france']},
  {id:'luso_af',tone:5,exact:'semedo djalo embalo'.split(' '),pre:[],only:['portugal']}
];
// Mestizaje conocido de apellidos que no encajan en ningún grupo (valor intermedio)
const SKIN_MIX_SURNAME={mbappe:5,yamal:4,olise:5,depay:5};
function skinTokens(name){
  return natNorm(name).split(' ').filter(Boolean);
}
// Devuelve {tone, kind:'country'|'surname'|'mixed'|'unknown', group?, token?, country, conf:'high'|'low'}
function estimateSkin(playerName,nationality){
  let k=natNorm(nationality||''); if(SKIN_ALIAS[k]) k=SKIN_ALIAS[k]; if(NAT_ALIAS&&NAT_ALIAS[k]&&!SKIN_COUNTRY[k]) k=NAT_ALIAS[k];
  const base=SKIN_COUNTRY[k]; const known=base!=null;
  const out={tone:known?base:3,kind:known?'country':'unknown',country:k,conf:known?'high':'low'};
  if(!SKIN_MIXED.has(k)) return out;
  out.conf='low';                                 // plantel mixto: el país solo da el caso más frecuente
  const tk=skinTokens(playerName); if(!tk.length) return out;
  const sur=tk.length===1?tk:tk.slice(1);          // el primer token es el nombre de pila
  for(const t of sur) if(SKIN_MIX_SURNAME[t]!=null) return {tone:SKIN_MIX_SURNAME[t],kind:'mixed',token:t,country:k,conf:'low'};
  for(const g of SKIN_GROUPS){
    if(g.only&&g.only.indexOf(k)<0) continue;
    for(let i=0;i<sur.length;i++){
      const t=sur[i];
      if(g.exact.indexOf(t)>=0||g.pre.some(p=>t.length>p.length&&t.startsWith(p)))
        return {tone:g.tone,kind:'surname',group:g.id,token:t,country:k,conf:'high'};
      if(g.particles&&tk.length>1&&i>=0&&g.particles.indexOf(t)>=0&&tk.indexOf(t)>0)
        return {tone:g.tone,kind:'surname',group:g.id,token:t,country:k,conf:'high'};
    }
  }
  return out;
}


// ===== CSV para "Import CSV" del PES 2013 EDITOR 2.0 (121 columnas, cabecera idéntica a PlayerPES.GetCsvHeadingLine) =====
const CSV_POS_COLS=['GK','SW','CB','LB','RB','DMF','CMF','LMF','RMF','AMF','LWF','RWF','SS','CF'];
const CSV_S=['1-touch Play','Outside curve','Long Throw','Super-Sub','Speed Merchant','Long Range Drive','Shoulder Feint Skills','Turning Skills','Roulette Skills','Flip Flap Skills','Flicking Skills','Scissors Skills','Step On Skills','Deft Touch Skills','Knuckle Shot','Jumping Volley','Scissor Kick','Heel Flick','Weighted Pass','Double Touch','Run Around','Sombrero','180 Drag','Lunging Tackle','Diving Header','GK Long Throw'];
const CSV_P=['Classic No.10','Anchor Man','Trickster','Darting Run','Mazing Run','Pinpoint Pass','Early Cross','Box to Box','Incisive Run','Long Ranger','Enforcer','Goal Poacher','Dummy Runner','Free Roaming','Talisman','Fox in the Box','Offensive Sideback','Track Back'];
const CSV_ABIL_COLS=['Attack','Defence','Header Accuracy','Dribble Accuracy','Short Pass Accuracy','Short Pass Speed','Long Pass Accuracy','Long Pass Speed','Shot Accuracy','Place Kicking','Swerve','Ball Controll','Goal Keeping Skills','Response','Explosive Power','Dribble Speed','Top Speed','Body Balance','Stamina','Kicking Power','Jump','Tenacity','Teamwork'];
const CSV_HEADER=(()=>{
  const h=['INDEX','Name','Shirtname','Japanese Player Name','Spacing','Commentary','Age','Nationality','Foot','Weight','Height','Form','Weak Foot Accuracy','Weak Foot Frequency','Injury Tolerance','Growth Type','Market Price'];
  CSV_POS_COLS.forEach((p,i)=>h.push(p+' '+i));
  h.push('Position',...CSV_ABIL_COLS);
  CSV_S.forEach((n,i)=>h.push('S'+String(i+1).padStart(2,'0')+' '+n));
  CSV_P.forEach((n,i)=>h.push('P'+String(i+1).padStart(2,'0')+' '+n));
  h.push('Attack Awareness','Defence Awareness','Skin Color','Skin Texture','Face Mode','Linked Face','Face Slot','Linked Hair','Hair Slot','Boots','Untucked Shirt','Tight Kit','Gloves','Dribble Style','Free Kick Style','Penalty Kick Style','Drop Kick Style','Goal Celebration Style #1','Goal Celebration Style #2','CLUB TEAM','NUMBER','NATIONAL TEAM');
  return h;
})();
const CSV_DELIMS=[';',',','.','|','/','\t','\\'];
// Texto seguro: ASCII (el editor lee con la codificación de Windows y PES no dibuja otros signos)
function csvAscii(s){
  return String(s==null?'':s).replace(/ł/g,'l').replace(/Ł/g,'L').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/ø/g,'o').replace(/Ø/g,'O').replace(/æ/g,'ae').replace(/Æ/g,'AE').replace(/œ/g,'oe').replace(/Œ/g,'OE').replace(/ð/g,'d').replace(/þ/g,'th').replace(/ı/g,'i').replace(/ß/g,'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\x20-\x7e]/g,'').replace(/\s+/g,' ').trim();
}
// El editor busca la nacionalidad por el NOMBRE del país de nationality.cfg (no por el gentilicio del PSD)
function natCsvName(n){
  if(!n) return 'Free Nationality';
  let k=natNorm(n); if(NAT_ALIAS[k]) k=NAT_ALIAS[k];
  for(const row of NAT_ROWS) if(natNorm(row[0])===k) return row[0];
  return 'Free Nationality';
}
// Aleatorios con semilla fija (id de FMInside + nombre): cada descarga da lo mismo
function csvSeed(raw){ const s=String(raw.id||'')+'|'+String(raw.name||''); let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function csvRng(seed){ let a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
// Precio de mercado 0–7 según la OVA de la posición registrada (mismos tramos que la herramienta de Nacho)
function csvMarket(ova){ return ova>=85?7:ova>=80?6:ova>=75?5:ova>=70?4:ova>=65?3:2; }
// raw: lectura de la página; r: resultado de computePlayer con la posición, el ajuste y las secundarias ya fijados
function buildCsvRow(raw,r){
  const rng=csvRng(csvSeed(raw)); const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
  const sk=estimateSkin(raw.name,raw.nationality);
  const flags=new Set([r.pos,...(r.secondary||[])]);
  const codes=new Set((r.cards||[]).map(c=>c.slice(0,3)));
  const lbl2key={}; for(const k of Object.keys(PSD_LABEL)) lbl2key[PSD_LABEL[k]]=k;
  const isGK=r.pos==='GK';
  const V={};
  V['INDEX']=raw.id||''; V['Name']=csvAscii(raw.name); V['Shirtname']=shirtName(raw.name); V['Japanese Player Name']=csvAscii(raw.name);
  V['Spacing']=3; V['Commentary']=0; V['Age']=r.P.Age; V['Nationality']=natCsvName(raw.nationality);
  V['Foot']=raw.foot==='Left'?'L':'R'; V['Weight']=r.weight; V['Height']=r.height; V['Form']=r.form;
  V['Weak Foot Accuracy']=r.o.WeakFootAccuracy; V['Weak Foot Frequency']=r.o.WeakFootFrequency; V['Injury Tolerance']=r.inj;
  V['Growth Type']=12; V['Market Price']=csvMarket(r.ovaSame[r.pos]);
  CSV_POS_COLS.forEach((p,i)=>{ const code=p==='SW'?'SWP':p; V[p+' '+i]=flags.has(code)?1:0; });
  // El editor lee la posición registrada con Enum.Parse; SWP se registra como CB (la marca SW se conserva arriba)
  V['Position']=r.pos==='SWP'?'CB':r.pos;
  for(const c of CSV_ABIL_COLS){ const k=lbl2key[c]; V[c]=Math.round(r.o[k]); }
  CSV_S.forEach((n,i)=>{ const h='S'+String(i+1).padStart(2,'0')+' '+n; V[h]=codes.has(h.slice(0,3))?1:0; });
  CSV_P.forEach((n,i)=>{ const h='P'+String(i+1).padStart(2,'0')+' '+n; V[h]=codes.has(h.slice(0,3))?1:0; });
  V['Attack Awareness']=r.o.AttackAwareness; V['Defence Awareness']=r.o.DefenceAwareness;
  V['Skin Color']=sk.tone; V['Skin Texture']=1; V['Face Mode']='Default'; V['Linked Face']=0; V['Face Slot']=131; V['Linked Hair']=0; V['Hair Slot']=4414;
  V['Boots']=ri(0,41); V['Untucked Shirt']=ri(0,1); V['Tight Kit']=ri(0,1); V['Gloves']=isGK?1:0;
  V['Dribble Style']=ri(0,3); V['Free Kick Style']=ri(0,10); V['Penalty Kick Style']=ri(0,5); V['Drop Kick Style']=ri(0,3);
  V['Goal Celebration Style #1']=ri(0,115); V['Goal Celebration Style #2']=ri(0,115);
  V['CLUB TEAM']=csvAscii(raw.club||''); V['NUMBER']=7; V['NATIONAL TEAM']=natCsvName(raw.nationality);
  return CSV_HEADER.map(h=>V[h]===undefined?'0':String(V[h]));
}
// rows: arrays de 121 celdas; devuelve el texto del archivo (cabecera + filas, saltos de línea de Windows)
function csvText(rows,delim){
  const D=delim||';';
  const clean=s=>String(s).split(D).join('').replace(/[\r\n]+/g,' ');
  const lines=[CSV_HEADER.join(D).toUpperCase()];
  for(const row of rows) lines.push(row.map(clean).join(D));
  return lines.join('\r\n')+'\r\n';
}
// Bytes en Windows-1252 (solo la nacionalidad "Réunion" lleva un signo fuera de ASCII)
function csvBytes(text){ const u=new Uint8Array(text.length); for(let i=0;i<text.length;i++){ const c=text.charCodeAt(i); u[i]=c<256?c:63; } return u; }
