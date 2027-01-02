'use strict';
/* Kava muutmise ettepanekud, proov: äpp ütleb, mida ta muudaks, kava ise jääb samaks. Üks ettepanek korraga.
   Märgid loetakse siin üks kord, nii otsus kui ka ettepanek kasutavad sama loendit. */
const ln=Math.log,oodHrv=(A,a,b)=>A.garmin.paevad.filter(x=>x.d>a&&x.d<=b&&x.hrv>0).map(x=>ln(x.hrv));
/* Nädala HRV keskmine on alla oma tavalise ala: keskmine miinus pool hajuvust, võrdluseks varasemad ööd. */
function hrvMadal(A,d){const n=oodHrv(A,edasi(d,-7),d),v=oodHrv(A,edasi(d,-67),edasi(d,-7));if(n.length<3||v.length<14)return false;const m=kesk(v),s=Math.sqrt(kesk(v.map(x=>(x-m)**2)));return kesk(n)<m-.5*s}
const vaike=x=>x.replace(/^[A-ZÕÄÖÜ](?![A-Z])/,y=>y.toLowerCase());
function margid(A,d,m){const g=x=>A.garmin.paevad.find(y=>y.d===x)||{},o=g(d),{piir}=A,R=[];
 if(o.uni!=null&&o.rhr!=null&&o.rhr>=piir.rhr)R.push({id:'rhr',k:1,t:`Puhkepulss on ${o.rhr}, piir on ${piir.rhr}.`});
 /* Kaks lühikest ööd loevad kaheks märgiks. Kui lühikesi öid on rohkem järjest, ei tehta igast päevast kerget päeva, vaid võetakse hoog maha. */
 let oid=0;while(oid<7&&(x=>x!=null&&x<piir.uni)(g(edasi(d,-oid)).uni))oid++;
 if(oid)R.push({id:oid>2?'unirida':'uni',k:oid===2?2:1,t:oid>2?`${oid===7?'Vähemalt 7':oid} ööd järjest alla ${k1(piir.uni)} tunni und. Uni annab praegu rohkem kui lisatrenn.`:oid===2?`Kaks ööd järjest alla ${k1(piir.uni)} tunni und.`:'Öö jäi lühikeseks.'});
 /* Üks madal öö ei hoiata, loeb 7 päeva keskmine. */
 const hv=A.garmin.paevad.filter(x=>x.d>edasi(d,-7)&&x.d<=d&&x.hrv>0).map(x=>x.hrv),hk=hv.length>=3?kesk(hv):null;if(hk!=null&&hk<piir.hrv)R.push({id:'hrv',k:1,t:`HRV 7 päeva keskmine on ${k1(hk)}, alla ${piir.hrv}.`});else if(hk!=null&&hrvMadal(A,d))R.push({id:'hrv',k:1,t:'HRV on sel nädalal sinu tavalisest madalam.'});
 if(m&&m.tunne&&m.tunne<=2)R.push({id:'tunne',k:1,t:'Enesetunne on '+TUNNE[m.tunne-1]+'.'});if(m&&m.lihas>=4)R.push({id:'lihas',k:1,t:`Lihasvalu on ${m.lihas}/5.`});return R}
/* Üks kella märk hea tunde juures kava ei muuda. Halb tunne või kõrge puhkepulss võtab hoogu maha, kaks märki teevad päeva kergeks. */
const HOOG=['tunne','rhr','unirida','lihas'];
function margiTase(A,m){const M=margid(A,A.tana,m),k=M.reduce((s,x)=>s+x.k,0),eile=margid(A,edasi(A.tana,-1),A.hommikud.find(x=>x.d===edasi(A.tana,-1)));
 return {M,ohtu:M.some(x=>x.id==='rhr'||x.id==='unirida'||x.id==='uni'&&x.k===2),tase:k>=2?2:M.some(x=>HOOG.includes(x.id))?1:0,jalgi:k===1&&!M.some(x=>HOOG.includes(x.id)),puhka:M.length>=3||M.length>=2&&eile.length>=2}}
/* Kui raskelt kavas trenni teha: sama number läheb ettepanekusse, kava juurde ja päeva juhisesse. */
const lagi=(i,tase)=>{const r=kavaRpe(i);return tase>=2?Math.min(r,5):tase===1?Math.min(r,onRaskeKK(i)?5:Math.max(5,r-2),LIHAS>=4?6:10):r};
const TAHTIS=i=>{const l=kavaLiik(i);return i.v||i.o?0:l==='Sparring'?5:l==='Jõud'?4:l==='Kardio'?(kavaRpe(i)>=7?3:1):2};
const mitteLisa=(A,d)=>{const m=LR(A,'tsükkel').find(x=>/maha/i.test(x[3]));return !!A.kavaLopp&&d>=(m?m[1]:edasi(A.kavaLopp,-13))};
/* Kui tsükkel ise läheb raskemaks, ei ole nädala tõus üllatus: võrreldakse sellega, kui palju kava pidi tõusma. */
function kavaTous(A){const s=n=>koormusPaevad(A,edasi(nadal(A.tana),-7*n)).reduce((a,x)=>a+x.k,0),V=[1,2,3,4].map(s).filter(x=>x);return V.length<3?1:Math.max(1,Math.min(1.25,s(0)/kesk(V)))}
/* Prognoos: mis on tehtud pluss mis on veel kavas, võrreldes nelja eelmise nädala keskmisega. Võrreldakse ainult siis, kui eelmised nädalad on kasutaja enda hinnanguga: pulsi järgi pakutud raskus tuleb madalam ja nädal paistaks siis alati liiga raske. */
function nadalaOotus(A){const M=nadal(A.tana),P=koormusPaevad(A,M),n=P.reduce((s,x)=>s+(x.d<A.tana?x.t:Math.max(x.t,x.k)),0),V=[1,2,3,4].map(i=>koormusPaevad(A,edasi(M,-7*i))).filter(p=>{const T=p.flatMap(x=>x.T).filter(x=>x.seos!=='soojendus'&&x.seos!=='lopp');return T.length>=3&&T.filter(x=>x.rpe!=null).length>=T.length*.7}).map(p=>p.reduce((s,x)=>s+x.t,0)),v=V.length>=3?kesk(V):null;return {n,v,suhe:v?n/v/kavaTous(A):null}}
function paeviJarjest(A){const X=omad(A).filter(x=>x.seos!=='soojendus');let n=0;while(X.some(x=>x.d===edasi(A.tana,-1-n)))n++;return n}
const rida=(i,uus)=>[[i.n,i.t].filter(Boolean).join(', '),uus];
function ettepanek(A,m,d){if(A.vait||A.labi||d.tase>=3||A.pea&&A.pea.tase<2||kavaTehtud(A))return null;
 const valus=m.kohad.some(x=>x!=='Pea'),TT=omad(A).filter(x=>x.d===A.tana&&x.seos!=='soojendus'),K=A.kava.filter(i=>i.d===A.tana&&kavaLiik(i)!=='Juhendasin'&&!i.v&&!TT.some(x=>x.liik===kavaLiik(i)&&x.liik)),teeb=(r,pealk,read,miks)=>read.length?{r,pealk,read:read.map(([a,b])=>[a.replace(/ \+ /g,' ja '),b]),oli:read.map(x=>x[0].replace(/ \+ /g,' ja ')).join(' + '),uus:read.map(x=>x[1]).join(' + '),miks,muudab:read.map(x=>x[2]).filter(Boolean)}:null,J=(i,u)=>[...rida(i,u),i];
 if(d.puhka)return teeb('puhkus','Täna puhka',K.map(i=>J(i,kavaLiik(i)==='Sparring'?'Täna ära tee. Lepi treeneriga uus päev':kavaLiik(i)==='Kardio'&&kavaRpe(i)<=5?'20–30 min väga rahulikult või puhkus':'Täna ära tee')),d.pohjus);
 if(d.tase===2)return teeb('kerge','Tee täna ainult kerge trenn',K.filter(i=>i.o||kavaRpe(i)>5).map(i=>J(i,i.o?'Jäta ära':kavaLiik(i)==='Sparring'?'Sparringu asemel tehnika, kuni 5/10':`Rahulikult, kuni ${lagi(i,2)}/10`)),d.pohjus);
 if(d.tase===1){const ara=i=>OHTU&&i.o,kaal=i=>LIHAS>=4&&kavaLiik(i)==='Jõud',Y0=K.filter(i=>lagi(i,1)<kavaRpe(i)||ara(i)||kaal(i)),Y1=Y0.filter(i=>!i.o||ara(i)||kaal(i)),Y=Y1.length?Y1:Y0,E=teeb('kergemalt',Y.length&&Y.every(ara)?'Jäta õhtune trenn ära':Y.length===1?`Tee täna kergemalt: ${vaike(Y[0].n.split(',')[0])}`:'Tee täna kergemalt',Y.map(i=>J(i,ara(i)?'Jäta täna ära':kaal(i)?'Umbes 80% kaaludest':`${valus&&kavaLiik(i)!=='Kardio'?'Ainult see, mis valu ei tee':'Sama trenn'}, kuni ${lagi(i,1)}/10`)),d.pohjus);return E&&{...E,jaeta:Y.filter(ara)}}
 const jarjest=paeviJarjest(A),spar=K.some(i=>kavaLiik(i)==='Sparring'),O=nadalaOotus(A);
 if(jarjest>=7&&!spar&&!TT.length)return teeb('puhkepaev','Võta täna puhkepäev',K.map(i=>J(i,'Täna ära tee')),`Oled treeninud ${jarjest} päeva järjest.`);
 /* Nädala kohta üks kord, muidu tuleks sama jutt iga päev. */
 const varem=(A.muudatused||[]).some(x=>x.r==='nadal'&&x.d>=nadal(A.tana)&&x.d<A.tana);
 if(O.suhe>1.1){if(varem)return null;const pr=Math.round((O.suhe-1)*100),mk=`Nädal tuleb umbes ${pr}% raskem kui neli eelmist keskmiselt.`,kerge=i=>kavaLiik(i)==='Kardio'&&kavaRpe(i)<=5,o=K.filter(i=>i.o&&!kerge(i));
  /* Rahulikku kardiot ei jäeta ära: see väsitab vähe ja aitab taastuda. Maha võetakse vabatahtlik raske trenn, väga raskel nädalal tehnikatrenni tempo. */
  if(o.length)return teeb('nadal','Jäta täna üks trenn vahele',o.map(i=>J(i,'Jäta ära')),mk);
  const y=O.suhe>1.3&&K.find(i=>['Püsti','Maadlus','MMA'].includes(kavaLiik(i))&&lagi(i,1)<kavaRpe(i));if(y)return {...teeb('nadal','Hoia täna tehnikatrenn kergemana',[J(y,`Sama trenn, kuni ${lagi(y,1)}/10`)],mk),tase:1};return null}
 /* Vahele jäänud sparring või jõutrenn kuni kahe päeva tagant, ainult siis, kui raske päev kõrval ei ole. */
 if(!mitteLisa(A,A.tana)&&!TT.length&&jarjest<6){const X=omad(A),raskeP=n=>A.kava.some(i=>i.d===edasi(A.tana,n)&&(raskeKava(i)||kavaRpe(i)>=8||kavaLiik(i)==='Sparring'))||X.some(x=>x.d===edasi(A.tana,n)&&oliRaske(x));
  if(![-1,0,1].some(n=>raskeP(n)))for(const n of [-1,-2]){const dd=edasi(A.tana,n),i=A.kava.find(i=>i.d===dd&&TAHTIS(i)>=4&&!X.some(x=>x.liik===kavaLiik(i)&&x.d>=dd)&&!X.some(x=>x.d===dd&&!x.liik));
   if(i&&!A.kava.some(y=>y.d>=A.tana&&y.d<=edasi(A.tana,1)&&kavaLiik(y)===kavaLiik(i)))return teeb('jarele','Tee vahele jäänud trenn täna',[[`${i.n}, ${paevLyh(i.d)} jäi vahele`,`Tee täna${K.length?' tänase trenni asemel':''}`],...K.map(y=>J(y,'Jäta ära'))],'Kõrval ei ole rasket päeva, seega mahub see siia.')}}
 return null}
/* Juba antud vastus jääb päeva lõpuni samaks, ka siis, kui andmeid hiljem juurde tuleb. */
const kirje=(A,d)=>(A.muudatused||[]).find(x=>x.d===d);
const TEEN='Teen nii',JATAN='Jätan nagu oli',KUSIN='Küsin treenerilt';
let muudaVastust=false;const logitud=new Set();
const kordub=A=>{const n=(A.muudatused||[]).filter(x=>x.d<A.tana&&x.d>edasi(A.tana,-7)&&['kergemalt','kerge','puhkus'].includes(x.r)).length;return n>=3?n:0};
/* Mitu hommikut järjest on sama koht valus olnud. */
function valuJada(A){const h=d=>(A.hommikud.find(x=>x.d===d)||{kohad:[]}).kohad.filter(x=>x!=='Pea');let k=h(A.tana),n=0;while(n<14&&k.length){n++;k=h(edasi(A.tana,-n)).filter(x=>k.includes(x))}return n>=3?` Sama koht valutab juba ${n} hommikut järjest, lase arstil vaadata.`:''}
function muutusKast(A,E,tase){const k=kirje(A,A.tana),v=k&&k.vastus&&!muudaVastust?k:null,read=v?v.oli.split(' + ').map((x,i)=>[x,v.uus.split(' + ')[i]||'']):E.read,jaab=E?A.kava.filter(i=>i.d===A.tana&&!E.muudab.includes(i)):[];
 return `<div class="muutus"><ul>${read.map(([a,b])=>`<li>${v&&v.vastus===JATAN?`<b>${e(a)}</b><span class="vaik">Äpp pakkus: ${e(vaike(b))}</span>`:`<s>${e(a)}</s><b>${e(b)}</b>`}</li>`).join('')}${jaab.map(i=>`<li><b>${e(i.n)}</b><span class="vaik">${e([i.t,i.j].filter(Boolean).join('. '))} ${tase===1&&i.o?'Võid ära jätta.':'Jääb samaks.'}</span></li>`).join('')}</ul>
${kordub(A)?`<p>Viimase 7 päeva jooksul soovitasin juba ${kordub(A)} korda kergemat päeva. Räägi treeneriga, siis tuleb muuta tervet nädalat, mitte ühte päeva.</p>`:''}${v?`<p>Sinu vastus: <b>${e(v.vastus.toLowerCase())}</b>.</p><button class="link" data-vastusuus>Muuda vastust</button>`:`<div class="rida kaks"><button class="nupp" data-vastus="${TEEN}">${TEEN}</button><button class="nupp" data-vastus="${JATAN}">${JATAN}</button></div><button class="link" data-vastus="${KUSIN}">Küsi treenerilt</button><p class="vaik">Proov: kava ise ei muutu. Vastus näitab, kas nõu on õige.</p>`}</div>`}
const muutusKirje=(E,v)=>({a:'muutus',d:tana(),r:E.r,oli:E.oli,uus:E.uus,miks:E.miks,vastus:v||'',oige:''});
/* Iga näidatud ettepanek läheb kirja ka siis, kui sellele ei vastata. */
function logi(A,E){if(!E||!S.seis.muudatused||!A.hommikud.some(x=>x.d===A.tana))return;const k=kirje(A,A.tana),v=[A.tana,E.r,E.uus].join('|');if(k&&(k.vastus||k.r===E.r&&k.uus===E.uus)||logitud.has(v))return;logitud.add(v);setTimeout(()=>saada(muutusKirje(E)),0)}
async function jaga(tekst){try{if(navigator.share){await navigator.share({text:tekst});return true}await navigator.clipboard.writeText(tekst);teade='Tekst on kopeeritud, kleebi see treenerile.'}catch(z){if(z.name!=='AbortError')teade='Jagamine ei õnnestunud. Proovi uuesti.'}return false}
const kusimus=k=>`Tere! Täna on mul kavas: ${k.oli.split(' + ').join('; ')}. Mõtlen muuta nii: ${k.uus.split(' + ').join('; ')}. Põhjus: ${k.miks} Mis sa arvad?`;
/* Nädala tagasivaade: mida äpp pakkus, mida vastasid, mis päriselt tuli ja kas nõu oli õige. */
const kokkuNadal=A=>puhapaevOhtu()?nadal(A.tana):edasi(nadal(A.tana),-7),nadalaMuutused=A=>{const M=kokkuNadal(A);return (A.muudatused||[]).filter(x=>x.d>=M&&x.d<=edasi(M,6)).sort((a,b)=>a.d<b.d?-1:1)};
function parast(A,d){const T=omad(A).filter(x=>x.d===d&&x.seos!=='soojendus'),h=A.hommikud.find(x=>x.d===edasi(d,1));return [T.length?'Tegid: '+T.map(x=>`${e(vaike(x.liik||x.nimi))}${x.rpe!=null?` ${x.rpe}/10`:''}`).join(', '):'Trenni ei teinud',h&&h.tunne?`järgmise hommiku tunne ${h.tunne}/5`:''].filter(Boolean).join(', ')+'.'}
function muutusKokku(A){if(A.vait)return '';const X=nadalaMuutused(A);if(!X.length)return '';
 return `<section><h2>Kas nõu oli õige?</h2><div>${X.map(x=>`<div class="mk"><details><summary><b>${paevLyh(x.d)}</b> ${x.oli.split(' + ').map((a,i)=>`${e(a.split(',')[0])}: ${e(vaike(x.uus.split(' + ')[i]||''))}`).join('; ')}</summary><p class="vaik">${e(x.miks)} ${x.vastus?`Vastasid: ${e(x.vastus.toLowerCase())}.`:'Sa ei vastanud.'} ${parast(A,x.d)}</p></details><div class="rida kaks" role="group" aria-label="Kas ${lyh(x.d)} nõu oli õige">${['Jah','Ei'].map(v=>`<button class="nupp" data-oige="${x.d}:${v}" aria-pressed="${x.oige===v}">${v}</button>`).join('')}</div></div>`).join('')}</div><button class="link" data-kokku>Saada kokkuvõte treenerile</button></section>`}
const kokkuTekst=A=>'Nädala kava muudatused:\n'+nadalaMuutused(A).map(x=>`${paevPikk(x.d)}: ${x.oli.split(' + ').map((a,i)=>`${a} → ${(x.uus.split(' + ')[i]||'').toLowerCase()}`).join('; ')}. ${x.miks} ${x.vastus?`Vastus: ${x.vastus.toLowerCase()}.`:'Vastust ei ole.'}${x.oige?` Kas nõu oli õige: ${x.oige.toLowerCase()}.`:''}`).join('\n');
/* Viis nädalat järjest ilma kergemata: ainult teade, otsustab treener. */
function kergetaPole(A,M){const V=[0,1,2,3,4].map(i=>koormusPaevad(A,edasi(M,-7*i))),t=V.map(p=>p.reduce((s,x)=>s+x.t,0));return V.every(p=>p.filter(x=>x.t).length>=3)&&!t.some(x=>x<kesk(t)*.75)}
/* Raskuse sõnad: sama number tähendab iga kord sama asja. */
const RASKUS=['','väga kerge','väga kerge','kerge, võiksid kohe uuesti teha','kerge, higi tuli','tööd oli, aga rääkida said','tööd oli, rääkisid lühikeste lausetega','raske, kaks samasugust raundi oleks veel jaksanud','raske, üks raund oleks veel jaksanud','matšitempo, rohkem ei oleks jaksanud','täiega, rohkem ei olnud midagi anda'];
/* Kui kellas muudeti suurimat pulssi, ei ole varasemad koormused uutega võrreldavad. */
function mooduVahetus(A){let v=0,d='';for(const p of [...A.pulss].sort((a,b)=>a.id<b.id?-1:1)){const z=tsoonid(p);if(z&&z.max){if(v&&z.max!==v)d=p.id.slice(0,10);v=z.max}}return d}
document.addEventListener('click',async x=>{const b=x.target.closest('button');if(!b)return;const d=b.dataset,y=scrollY;
 if('vastus' in d){const A=andmed(),h=A.hommikud.find(z=>z.d===A.tana)||{tunne:3,kohad:[],haige:false},E=ettepanek(A,h,otsus(h,A));const vana=kirje(A,A.tana),o=E?muutusKirje(E,d.vastus):vana?{a:'muutus',...vana,vastus:d.vastus}:null;if(!o)return;teade='';muudaVastust=false;if(d.vastus===KUSIN)await jaga(kusimus(o));saada(o)}
 else if('vastusuus' in d)muudaVastust=true;
 else if('oige' in d){const [k,v]=d.oige.split(':'),z=kirje(andmed(),k);if(!z)return;saada({a:'muutus',...z,oige:z.oige===v?'':v})}
 else if('kokku' in d){teade='';await jaga(kokkuTekst(andmed()))}else return;
 joonista();scrollTo(0,teade?0:y)});
