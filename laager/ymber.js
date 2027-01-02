'use strict';
/* Vahele jäänud trenn liigub sobivale päevale ja eratrenn läheb kavasse. Leht Kava tabelis jääb puutumata:
   muudatused on eraldi lehel ja äpp paneb need kava peale, seepärast saab kõik tagasi võtta. */
const kid=i=>(i.alt||i.d)+'|'+i.n,kestJutt=m=>m>=60?`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`:m+' min';
function kavaPeale(kava,U){const o=[],E=U.filter(x=>x.liik==='eratrenn'&&x.uus);for(const i of kava){const u=U.find(x=>x.liik==='tõstetud'&&x.id===kid(i));
  if(/^Eratrenn/.test(i.n)&&E.some(x=>x.uus===i.d&&(!/\d\d\.\d\d/.test(i.t)||!x.kell||i.t.includes(x.kell))))continue;
  if(!u||u.uus===i.d)o.push(i);else if(u.uus)o.push({...i,d:u.uus,alt:i.d,t:i.t.replace(/(\d\d\.\d\d(–\d\d\.\d\d)?|hommik),?\s*/g,'').replace(/,\s*$/,'')})}
 for(const x of E)o.push({d:x.uus,n:'Eratrenn',t:[x.kell,x.min?kestJutt(x.min):'','ainult juhendan'].filter(Boolean).join(', '),j:'',r:false,o:false,v:false,lisa:x.id});return o}
const omaKava=(A,d)=>A.kava.filter(i=>i.d===d&&!i.v&&kavaLiik(i)!=='Juhendasin');
/* Sobiv päev järgmise kuue päeva seast: kerge või vaba, mitte raske päeva eelõhtu, sama liiki trenn ei ole kõrval. Kõige vabam päev võidab, siis varasem. */
/* Raskel nädalal ei tõsteta trenni, mida on sel nädalal juba tehtud. */
const liigaRaske=(A,l)=>nadalaOotus(A).suhe>1.1&&omad(A).some(x=>x.d>=nadal(A.tana)&&x.liik===l);
function sobivPaev(A,i){if(liigaRaske(A,kavaLiik(i)))return '';const l=kavaLiik(i),raske=raskeKava(i)||kavaRpe(i)>=8||l==='Sparring',jb=d=>omaKava(A,d).some(x=>kavaLiik(x)==='Jõud'),P=[];
 for(let n=1;n<=6;n++){const d=edasi(A.tana,n);if(A.kavaLopp&&d>A.kavaLopp||mitteLisa(A,d))break;const K=omaKava(A,d),r=Math.max(0,...K.map(kavaRpe));/* Sama trenn tuleb kavas niikuinii uuesti: siis ei ole mõtet teda selle taha tõsta. */if(K.some(x=>x.n===i.n))break;
  if(r>6||VOITLUS.includes(l)&&K.length&&l!=='Sparring'||K.some(x=>kavaLiik(x)===l)||raskePaev(A,d)||raskePaev(A,edasi(d,1))||raske&&(raskePaev(A,edasi(d,-1))||n===1&&omad(A).some(x=>x.d===A.tana&&oliRaske(x)))||l==='Jõud'&&(jb(edasi(d,-1))||jb(edasi(d,1))))continue;P.push([d,r])}
 return (P.sort((a,b)=>a[1]-b[1]||(a[0]<b[0]?-1:1))[0]||[''])[0]}
/* Mis on täna veel tegemata. Kardio pärast jõusaali käib jõutrenniga kaasas. */
function jataRead(A){const T=omad(A).filter(x=>x.d===A.tana&&x.seos!=='soojendus'),K=omaKava(A,A.tana).filter(i=>!T.some(x=>x.liik===kavaLiik(i)||!x.liik)),j=K.find(i=>kavaLiik(i)==='Jõud');return K.filter(i=>!(j&&onKergeKK(i))).map(i=>i===j?[i,...K.filter(onKergeKK)]:[i])}
const nimed=G=>G.map((i,n)=>e(n?vaike(i.n):i.n)).join(' ja ');
function tosta(A,G,ise){const d=sobivPaev(A,G[0]);for(const i of G)saada({a:'umber',liik:'tõstetud',id:kid(i),paev:i.alt||i.d,n:i.n,uus:i!==G[0]&&d&&omaKava(A,d).some(x=>kavaLiik(x)==='Kardio')?'':d,kell:'',min:null,ise:!!ise,m:tana()})}
const jataNupp=A=>{const R=jataRead(A);return !R.length||A.vait||lukusPea(A)?'':muuda==='vahele'&&R.length>1?`<p><b>Mille jätad vahele?</b></p>${R.map((G,n)=>`<button class="nupp" data-jata="${n}">${nimed(G)}</button>`).join('')}<button class="link" data-eijata>Loobu</button>`:`<button class="link" data-jata="${R.length>1?'vali':0}">Jätan täna trenni vahele</button>`};
/* Mis tõsteti täna: kuhu, miks ja nupp tagasivõtmiseks. */
function umberKast(A){const X=A.umber.filter(x=>x.liik==='tõstetud'&&x.uus!==x.paev&&(x.paev===A.tana||x.m===A.tana&&(!x.uus||x.uus>A.tana)));if(!X.length||A.vait)return '';const G={};for(const x of X)(G[x.paev]=G[x.paev]||[]).push(x);
 return Object.entries(G).map(([p,Y])=>{const y=Y.find(x=>x.uus)||Y[0],muu=y.uus&&omaKava(A,y.uus).some(i=>!i.alt);return `<section><h2>${y.uus?`Uus päev: ${paevPikk(y.uus).toLowerCase()}`:'Jääb vahele'}</h2><p>${nimed(Y.filter(x=>x.uus||!y.uus))}${p===A.tana?'':` (${paevLyh(p)} jäi tegemata)`}. ${y.uus?`See päev on ${muu?'kerge':'sinu enda trennidest vaba'} ja järgmisel päeval rasket trenni ei ole.`:(nadalaOotus(A).suhe>1.1?'Soovitan selle ära jätta, nädal on juba tavalisest raskem.':'Soovitan selle ära jätta, lähipäevil ei ole kerget päeva, kuhu see sobiks.')+' Jätka kava järgi.'}</p><button class="link" data-tagasi="${p}">${p===A.tana?'Võta tagasi, teen ikka täna':'Võta tagasi, tegin selle ära'}</button></section>`}).join('')}
/* Eile jäi jõutrenn või sparring tegemata: äpp tõstab selle ise, kui Garmini andmed on värsked. */
const tostetud=new Set();
function iseTosta(A,E){if(A.vait||lukusPea(A)||E&&E.r==='jarele'||!A.seisUmber||!(A.garmin.aeg||'').startsWith(A.tana)||!A.hommikud.some(x=>x.d===A.tana&&!x.haige))return;const y=edasi(A.tana,-1),T=omad(A).filter(x=>x.d===y&&x.seos!=='soojendus'),K=omaKava(A,y),j=K.find(i=>kavaLiik(i)==='Jõud');
 for(const i of K.filter(i=>TAHTIS(i)>=4&&!T.some(x=>x.liik===kavaLiik(i)||!x.liik)&&!A.umber.some(x=>x.id===kid(i)&&x.uus===x.paev))){const v=kid(i)+A.tana;if(tostetud.has(v))continue;tostetud.add(v);const G=i===j?[i,...K.filter(k=>onKergeKK(k)&&!T.some(x=>x.liik==='Kardio'))]:[i];setTimeout(()=>tosta(A,G,true),0)}}
/* Eratrennid nädala kava all ja nende lisamine. */
let ERA=null;
function eraKast(A){const M=nadal(A.tana),K=A.kava.filter(i=>kavaLiik(i)==='Juhendasin'&&i.d>=M&&i.d<=edasi(A.tana,7)).sort((a,b)=>a.d+a.t<b.d+b.t?-1:1);
 if(ERA)return `<section id="era"><h2>Lisa eratrenn</h2><h3>Päev</h3><div class="kaheksa"><div class="rida">${[...Array(8)].map((_,n)=>edasi(A.tana,n)).map(d=>`<button class="nupp" data-erad="${d}" aria-pressed="${ERA.d===d}">${paevLyh(d)}</button>`).join('')}</div></div><h3><label for="erakell">Kell</label></h3><input id="erakell" type="time" value="${ERA.kell}"><h3>Kestus</h3><div class="kaks">${[60,90,120].map(m=>`<button class="nupp" data-eram="${m}" aria-pressed="${ERA.min===m}">${kestJutt(m)}</button>`).join('')}</div><button class="pea" data-erasalv>Lisa kavasse</button><button class="link" data-eraloobu>Loobu</button></section>`;
 const D=eraTehtud(A).filter(x=>x.d>=edasi(M,-7)&&x.d<=A.tana).reverse(),N=D.filter(x=>x.d>=M),AR=Object.keys(A.lisad).filter(k=>A.lisad[k]&&/^tehtud\|[\d-]{10}\|eratrenn.* ära$/.test(k)&&k.slice(7,17)>=M).sort();
 return `<section><h2>Eratrennid</h2>${N.length?`<p>Sel nädalal tehtud ${N.length}${(m=>m?`, kokku ${kestJutt(m)}`:'')(N.reduce((a,x)=>a+(x.min||0),0))}.</p>`:''}${K.length?`<ul>${K.map(i=>`<li><b>${paevPikk(i.d)}</b><span class="vaik">${e(i.t)}</span>${i.d<=A.tana&&!eraTehtud(A).some(x=>x.d===i.d)?`<br><button class="link" data-linnuke="${e(eraId(i))}">Jäi ära</button>`:''}${i.lisa&&i.d>=A.tana?`<br><button class="link" data-eramaha="${e(i.lisa)}">Võta maha</button>`:''}</li>`).join('')}</ul>`:'<p>Sel nädalal kavas ei ole.</p>'}${AR.map(k=>`<p class="korvuti"><span>${paevPikk(k.slice(7,17))}: jäi ära</span><button class="nupp" data-linnuke="${e(k)}">Võta tagasi</button></p>`).join('')}${D.length?`<details class="reas"><summary><span><b>Tehtud, kella järgi</b><br><span class="vaik">see ja eelmine nädal</span></span></summary><div class="sisu"><ul>${D.map(x=>eraRida(A,x)).join('')}</ul></div></details>`:''}<p class="vaik">Kestus ja koormus tulevad Garminist, kava aeg on umbkaudne. Kui pulss oli 115 või kõrgem või koormus vähemalt 30, loen eratrenni ka sinu koormuse sisse.</p><button class="link" data-era>Lisa eratrenn</button></section>`}
document.addEventListener('input',x=>{if(x.target.id==='erakell'&&ERA)ERA.kell=x.target.value});
document.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||!S.seis)return;const d=b.dataset,A=andmed();let y=scrollY;
 if('jata' in d){if(d.jata==='vali')muuda='vahele';else{const G=jataRead(A)[+d.jata];muuda='';if(G)tosta(A,G);y=0}}
 else if('eijata' in d)muuda='';
 else if('tagasi' in d){for(const u of A.umber.filter(u=>u.liik==='tõstetud'&&u.paev===d.tagasi))saada({a:'umber',...u,uus:u.paev,m:tana()})}
 else if('era' in d)ERA={d:'',kell:'',min:60};else if('eraloobu' in d)ERA=null;
 else if('erad' in d)ERA.d=d.erad;else if('eram' in d)ERA.min=+d.eram;
 else if('erasalv' in d){if(!ERA.d)return puuduVali(b,'erad','Vali päev');const kell=ERA.kell.replace(':','.');saada({a:'umber',liik:'eratrenn',id:`${ERA.d}|Eratrenn ${kell||'kellata'}`,paev:ERA.d,n:'Eratrenn',uus:ERA.d,kell,min:ERA.min,ise:false,m:tana()});ERA=null}
 else if('eramaha' in d){const u=A.umber.find(u=>u.id===d.eramaha);if(u)saada({a:'umber',...u,uus:'',m:tana()})}else return;
 joonista();if('era' in d)$('#era').scrollIntoView({block:'start'});else scrollTo(0,y)});
