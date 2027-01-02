'use strict';
/* Päev sammudena: kõige ees on üks asi, mis tuleb teha järgmisena, selle all kogu päev kellaaegadega.
   Kellaaeg tuleb kavast. Kui kavas kella ei ole, pannakse samm päevas õigesse kohta ja kella ei näidata. */
const lnimi=i=>i.n.replace(/ [A-ZÕÄÖÜ]\S+ga$/,'').replace(/, \d.*$/,'');
const kl=t=>p2(Math.floor(t))+'.'+p2(Math.round((t%1)*60)),onKell=i=>/\d\d\.\d\d/.test(i.t);
const KUJUTLUSI=3,kujutlusi=A=>{const M=nadal(A.tana);return [...Array(7)].filter((_,i)=>onL(A,`tehtud|${edasi(M,i)}|kujutlus`)).length};
/* Trennid, mis täna päriselt tegemata: ilma nendeta, mille äpp soovitab ära jätta. */
function tanaseTrennid(A,tase,E){const ara=E&&!E.tase&&['puhkus','puhkepaev','nadal','jarele'].includes(E.r)?E.muudab:[];
 return A.kava.filter(i=>i.d===A.tana&&!i.v&&kavaLiik(i)!=='Juhendasin'&&!/^(Kaalumine|Matš$)/.test(i.n)&&!ara.includes(i)&&tase<3&&!(tase===2&&i.o)&&!(tase&&OHTU&&i.o))}
function trenniAjad(K){const jõud=K.find(i=>kavaLiik(i)==='Jõud'),aeg=i=>algab(i)??(kavaLiik(i)==='Jõud'?17:null),o=K.map(i=>({i,t:aeg(i)}));for(const x of o)if(x.t==null)x.t=jõud&&kavaLiik(x.i)==='Kardio'?aeg(jõud)+1.1:kavaLiik(x.i)==='Kardio'?18:11;return o.sort((a,b)=>a.t-b.t)}
function sammud(A,H,tase,E,onH){const S1=[],k=kell(),TT=omad(A).filter(x=>x.d===A.tana&&x.seos!=='soojendus'),T=trenniAjad(tanaseTrennid(A,tase,E)),pane=o=>S1.push({x:'',tick:'',nupp:'',...o}),T0=T[0],onTeht=i=>{const l=kavaLiik(i);return TT.some(x=>x.liik===l||!l||!x.liik)},tid=n=>`tehtud|${A.tana}|${n}`;
 if(A.labi)return [];
 if(!onH)pane({t:7,n:'Pane hommik kirja',l:'enesetunne, lihasvalu ja kaal',nupp:'<button class="pea" data-muuda="h">Ava</button>'});
 const mats=onMats(A),jb=LN(A,'taastus'),kid0=jb.length?'kaalutud|'+jb[0][1]:'',ka=kid0&&String(lisa(A,kid0));
 if(jb.length&&A.tana===jb[0][1]){if(!/^\d\d:\d\d$/.test(ka))pane({t:9,n:'Kaalumine',l:'Kui kaalutud, vajuta kohe. Siis juhin sind joomisega kellaaja järgi.',nupp:`<button class="pea" data-kaalutud="${e(kid0)}">Kaalutud, alusta</button>`});
  else jb.forEach((x,i)=>{const m=/^(\d+) min$/.exec(x[3]);if(m)pane({t:minut('0000-00-00 '+ka)/60+m[1]/60,kell:1,n:x[4],l:x[5],tick:tid(`taastus ${i+1}`)})})}
 const te=tase<2?testid(A).filter(t=>t.k.some(z=>z.v==null&&z.d===A.tana)):[];const jt=T.find(x=>kavaLiik(x.i)==='Jõud'),tt=jt&&te.every(t=>/jõu/i.test(t.n))?jt:T0;if(te.length)pane({t:tt?Math.max(7.5,tt.t-.2):10,n:'Test: '+te.map((t,i)=>i?vaike(t.n):t.n).join(', '),l:'Soojenduse järel, enne trenni.',nupp:'<button class="pea" data-hyppa="testid">Ava testid</button>',id:'testid',det:sisu(testTana(A,tase,1))});
 T.forEach(({i,t},n)=>{const l=kavaLiik(i),sp=l==='Sparring',te1=onTeht(i),nool=kellaga=>onKell(i)?kellaga:0,peal=vaike(i.n.split(',')[0]);
  if(!n&&!mats&&t>=9&&onKell(i))pane({t:Math.max(7.5,t-2),kell:1,n:t<13?'Söö kerge söök':'Söö korralikult',l:t<13?'Puder ja banaan või muu kerge süsivesik. Trenni ajaks on kõht rahulik.':`60–90 g süsivesikuid (200–300 g keedetud riisi), ${peal} on kell ${kl(t)}.`,tick:tid('söök enne'),aegub:t-.25,valmis:te1,det:soogiDet(A)});
  if(sp&&!mats)pane({t:t-.5,kell:nool(1),n:'Soojendus ja rutiin',l:'Sama mis matšil: soojendus, muusika, hingamine, üks mõte.',nupp:'<button class="pea" data-hyppa="vaim">Ava rutiin</button>',aegub:t+.25,valmis:te1,id:'vaim',det:sisu(vaimTana(A))});
  const r=Math.min(tase?lagi(i,tase):kavaRpe(i),10),f=VOITLUS.includes(l)&&esimene(A);
  pane({t,kell:nool(1),trenn:i,n:lnimi(i),l:[onKell(i)?'':i.t.replace(/,?\s*raskus .*/,''),tase&&LIHAS>=4&&l==='Jõud'?'umbes 80% kaaludest':`kuni ${r}/10`,f?`mõte: ${vaike(f)}`:''].filter(Boolean).join(', '),x:i.j,valmis:te1,nupp:l==='Jõud'?'<button class="pea" data-hyppa="joud">Ava harjutused</button>':'',id:l==='Jõud'?'joud':'',det:trenniDet(A,i,tase)})});
 for(const i of tase?[]:A.kava.filter(i=>i.d===A.tana&&i.v))pane({t:algab(i)??12,n:lnimi(i),l:'soovi korral',vaba:1,det:trenniDet(A,i,tase)});
 {const i=A.kava.find(i=>i.d===A.tana&&i.n==='Matš');if(i){const t=algab(i)??20;pane({t:t-1,kell:1,n:'Soojendus ja rutiin',l:'Sama mis enne sparringuid.',nupp:'<button class="pea" data-hyppa="vaim">Ava rutiin</button>',id:'vaim',det:sisu(vaimTana(A)),aegub:t});pane({t,kell:1,n:'Matš',l:'Mine ja tee oma asja.'})}}
 for(const i of tase<3?A.kava.filter(i=>i.d===A.tana&&kavaLiik(i)==='Juhendasin'):[]){const t=algab(i);pane({t:t??(T.some(x=>kavaLiik(x.i)==='Jõud'&&/pärast eratrenni/.test(x.i.t))?11:15),kell:onKell(i)?1:0,n:i.n,l:i.t.replace(/^\d\d\.\d\d(–\d\d\.\d\d)?,?\s*/,''),x:i.j,tick:tid('eratrenn'+(t??'')),valmis:eraTehtud(A).some(x=>x.d===A.tana&&(t==null||Math.abs(minut(x.id)/60-t)<1)),nupp:`<button class="pea" data-linnuke="${e(tid('eratrenn'+(t??'')))}">Toimus</button><button class="nupp lai" data-linnuke="${e(eraId(i))}">Jäi ära</button>`,oma:1,det:`<p>${e([i.t,i.j].filter(Boolean).join('. '))}</p><p class="vaik">Kestus ja koormus tulevad Garminist ise.</p><button class="link" data-linnuke="${e(eraId(i))}">Jäi ära</button>`})}
 for(const id of Object.keys(A.lisad).filter(k=>k.startsWith(tid('eratrenn'))&&/ ära$/.test(k)&&A.lisad[k]))pane({t:11,n:'Eratrenn jäi ära',tick:id,valmis:1});
 const viim=TT.length?TT[TT.length-1]:null,hind=hindamata(A).filter(x=>x.id.slice(0,10)===A.tana);
 for(const x of hind)pane({t:minut(x.id)/60+(x.min||60)/60,n:'Hinda trenn: '+e(x.nimi),l:'kolm vajutust',nupp:`<button class="pea" data-hinda="${e(x.id)}">Hinda</button>`});
 if(viim&&viim.min&&!mats){const lp=minut(viim.id)/60+viim.min/60;pane({t:lp+.1,n:'Söö pärast trenni',l:'30–40 g valku ja süsivesikuid juurde.',tick:tid('söök pärast'),aegub:lp+2.5,det:soogiDet(A)})}
 if(!mats&&!A.vait){const p=toit(A);if(k>=17&&p.t.length&&p.makro&&p.v>20)pane({t:19,n:`Veel ${p.v} g valku`,l:(s=>s.length?'näiteks '+s[0].n:'')(soovita(p.v,p.k)),nupp:'<button class="pea" data-v="sook">Mida süüa</button>',aegub:22});
  const s=LN(A,'saun')[0];if(s&&tase<2&&(saunu(A)<(parseInt(s[4])||3)||onL(A,'saun|'+A.tana)))pane({t:20,n:`Saun ${saunu(A)}/${parseInt(s[4])||3}`,vaba:raskePaev(A,A.tana)?1:0,l:s[5],det:`<p>${e(s[5])} ${raskePaev(A,A.tana)?'Täna on raske päev, parem päev on homme või ülehomme.':''}</p>`,tick:'saun|'+A.tana})}
 if(!H.haige&&kujutlusi(A)<KUJUTLUSI+(onL(A,tid('kujutlus'))?1:0)&&!onL(A,`tehtud|${edasi(A.tana,-1)}|kujutlus`))pane({t:21,n:'Matš peas läbi',l:`10 minutit, sel nädalal ${kujutlusi(A)}/${KUJUTLUSI}`,tick:tid('kujutlus'),nupp:'<button class="pea" data-hyppa="kujutlus">Ava</button>',id:'kujutlus',det:(onMats(A)?hingKast:'')+kujutlusSisu(A)});
 const u=uniKesk(A),vara=A.oo.uni!=null&&A.oo.uni<A.piir.uni||u!=null&&u<7;pane({t:vara?22.5:23,kell:1,n:'Voodisse',l:A.kava.some(i=>i.d===edasi(A.tana,1)&&(raskeKava(i)||kavaLiik(i)==='Sparring'))?'homme on raske trenn':vara?'uni on jäänud lühikeseks':'iga õhtu samal ajal',uni:1});
 return S1.map(s=>({...s,valmis:s.valmis||!!s.tick&&onL(A,s.tick),moodas:!!s.aegub&&k>s.aegub})).sort((a,b)=>a.t-b.t)}
/* Järgmine on varaseim tegemata samm. Öösel pärast magamaminekut jääb selleks magamine. */
/* ---- eratrennid: kestus, pulss ja koormus tulevad Garminist, käsitsi märgitakse ainult see, mis jäi ära ---- */
const eraId=i=>`tehtud|${i.d}|eratrenn${algab(i)??''} ära`;
const araJatud=(lisad,K)=>K.filter(i=>kavaLiik(i)!=='Juhendasin'||!lisad[eraId(i)]);
const eraTehtud=A=>trennid(A).filter(x=>x.liik==='Juhendasin');
/* Kas eratrenn loeb ka enda koormuseks: otsustab kell, sinu valik jääb peale. */
const kaasaId=x=>`tehtud|${x.d}|kaasa ${x.id.slice(11)}`;
const kaasa=(A,x)=>{const v=A.lisad[kaasaId(x)];return v?+v===2:!!x.min&&!valeMoot(x)&&(x.pulss>=115||x.gk>=30)};
/* Kavas olnud eratrenn, mille Garmin ära tundis, läheb ise kirja ja hinnangut ei küsi. */
const kavasEra=(A,t)=>A.kava.some(i=>i.d===t.id.slice(0,10)&&kavaLiik(i)==='Juhendasin')&&arvaLiik(A,t)==='Juhendasin';
const eraLogitud=new Set();
function logiEra(A){for(const t of A.garmin.trennid)if(t.id.slice(0,10)>=edasi(A.tana,-1)&&onTrenn(t)&&!hinnang(A,t)&&!seos(A,t)&&!eraLogitud.has(t.id)&&kavasEra(A,t)){eraLogitud.add(t.id);setTimeout(()=>saada({a:'trenn',id:t.id,nimi:t.nimi,rpe:null,keha:'',kohad:[],liik:'Juhendasin',raundid:null,spurdid:false,kovad:null,vasitas:'',vordlus:false,fookus:[]}),0)}}
const eraRida=(A,x)=>{const on=kaasa(A,x);return `<li><b>${paevPikk(x.d)}${x.min?`, ${kestJutt(x.min)}`:''}</b><span class="vaik">${x.min?[`pulss ${num(x.pulss)}`,x.gk||x.koormus?`koormus ${x.gk||x.koormus}`:''].filter(Boolean).join(', '):'käsitsi kirjas'}${x.min?`. ${on?'Loeb ka sinu koormusse.':'Sinu koormusse ei loe.'}`:''}</span><br>${x.min?`<button class="link" data-kaasa="${e(kaasaId(x))}:${on?1:2}">${on?'Ma ei teinud kaasa':'Tegin ise kaasa'}</button> `:''}${x.h?`<button class="link" data-muuda="t${e(x.h.id)}">See ei olnud eratrenn</button>`:''}</li>`};
document.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||!S.seis)return;if('kaasa' in b.dataset){const k=b.dataset.kaasa,n=k.lastIndexOf(':'),y=scrollY;saadaLisa(k.slice(0,n),+k.slice(n+1));joonista();scrollTo(0,y)}else if('erauus' in b.dataset){ERA={d:tana(),kell:'',min:60};vaade='areng';osa='trenn';M=T=null;muuda='';joonista();$('#era').scrollIntoView({block:'start'})}});
const jargmine=L=>L.find(s=>!s.valmis&&!s.moodas&&!s.vaba);
/* Kaardi sisu sammu alla: sama info, mis enne oli eraldi kaardina lehe all. */
const sisu=h=>h.replace(/<\/?section[^>]*>/g,'').replace(/^\s*<h2>.*?<\/h2>/,'').replace(/<(\/?)h2>/g,'<$1h3>');
const soogiDet=A=>{const p=toit(A),P=p.P;return `<p>Päeva siht: ${P.kcal} kcal, valku ${P.valk} g, süsivesikuid ${P.sv} g.${p.t.length&&p.makro?` Söödud: valku ${p.s.v} g, süsivesikuid ${p.s.s} g.`:''}</p><button class="link" data-v="sook">Ava Söök</button>`};
function trenniDet(A,i,tase){const l=kavaLiik(i),m=kavaMark(A,i,tase);return `<p>${e([i.t,i.j].filter(Boolean).join('. '))}${m}${i.alt?` Tõstetud, enne oli ${paevLyh(i.alt)}.`:''}</p>`+(l==='Jõud'?sisu(jouKast(A,i.n))+(x=>x?'<h3>Lõpus lisa, 10–15 min</h3>'+sisu(x):'')(lisaKast(A)):VOITLUS.includes(l)&&!(A.pea&&A.pea.tase)?(x=>x?'<h3>Tähele panna</h3>'+sisu(x):'')(fookusKast(A,'x')):l==='Kardio'?(x=>x?`<p>${x}</p>`:'')(kardioTana(A,tase)):'')}
/* Miks selline otsus: tänane number sinu enda viimase 28 päeva keskmise kõrval. */
function miks(A,H){const P=A.garmin.paevad.filter(x=>x.d<A.tana&&x.d>=edasi(A.tana,-28)),n=(k,f,u)=>{const v=P.map(x=>x[k]).filter(x=>x!=null);return A.oo[k]==null&&!v.length?'':`<tr><td>${u}</td><td>${num(A.oo[k],f)}</td><td>${v.length>=5?f(kesk(v)):'–'}</td></tr>`},t=x=>String(Math.round(x));
 return `<details class="reas miks"><summary><span><b>Miks?</b></span></summary><div class="sisu"><table><tr><th>Näitaja</th><th>Täna</th><th>Tavaliselt</th></tr>${n('uni',k1,'Uni, h')}${n('hrv',t,'HRV')}${n('rhr',t,'Puhkepulss')}<tr><td>Enesetunne</td><td>${H.d?H.tunne+'/5':'–'}</td><td></td></tr><tr><td>Lihasvalu</td><td>${LIHAS?LIHAS+'/5':'–'}</td><td></td></tr></table><button class="link" data-v="areng" data-o="keha">Ava uni ja taastumine</button></div></details>`}
function sammuKast(A,H,tase,E,onH){const L=sammud(A,H,tase,E,onH);if(!L.length)return '';const J=jargmine(L),k=kell(),hilineb=J&&J.trenn&&k>J.t+(J.kell?2:5);
 const aeg=s=>s.kell?kl(s.t):'',ees=J&&J.kell&&J.t>k&&!J.uni?(m=>m<60?`${m} min pärast`:`${Math.floor(m/60)} h ${m%60?m%60+' min ':''}pärast`)(Math.round((J.t-k)*60)):'';
 return `<section class="praegu"><p class="silt">${J?`${ees||J.uni||k<J.t-.5?'Järgmisena':'Praegu'}${J.kell&&!hilineb?`, kell ${kl(J.t)}`:''}${ees?` (${ees})`:''}`:'Tänaseks kõik'}</p><h2>${J?hilineb?`Kas ${e(vaike(J.n))} on tehtud?`:e(J.n):'Kõik on tehtud'}</h2>${J?`<p>${hilineb?'Garminist ei ole seda veel tulnud.':e(J.l)}${J.x&&!hilineb?`${J.l?'. ':''}${e(J.x)}`:''}</p>${hilineb?'<button class="pea" data-kasitsi>Jah, pane kirja</button><button class="link" data-hyppa="otsus">Jätan vahele</button>':J.nupp+(J.tick&&!J.oma?`<button class="${J.nupp?'nupp lai':'pea'}" data-linnuke="${e(J.tick)}">Tehtud</button>`:'')}`:'<p>Puhka. Homme hommikul alustame enesetundest.</p>'}
<ol class="paevk">${L.map(s=>`<li class="${s.valmis?'teht':s.moodas?'moodas':s===J?'nyyd':''}">${(x=>s.det?`<details${s.id?` id="${s.id}"`:''}><summary>${x}</summary><div class="sisu">${s.det}</div></details>`:`<div class="srida">${x}</div>`)(`<span>${s.valmis?'✓':aeg(s)||'·'}</span><b>${e(s.n)}${s.vaba?' <em>soovi korral</em>':''}</b>`)}${s.tick?`<button class="lin" data-linnuke="${e(s.tick)}" aria-pressed="${s.valmis}" aria-label="${e(s.n)}, ${s.valmis?'võta tagasi':'tehtud'}"><i aria-hidden="true">${s.valmis?'✓':''}</i></button>`:''}</li>`).join('')}</ol></section>`}
/* Pikk kaart kokku: pealkiri jääb näha, sisu avaneb vajutades. Lahti on see, mida järgmine samm vajab. */
const kokku=(s,lahti,id='')=>s.replace(/^<section>\s*<h2>(.*?)<\/h2>([\s\S]*)<\/section>$/,(_,p,x)=>`<section${id?` id="${id}"`:''} class="kokku"><details${lahti?' open':''}><summary><h2>${p}</h2></summary><div class="sisu">${x}</div></details></section>`);
/* Kasutaja avatud ja suletud read jäävad nii ka siis, kui äpp vahepeal andmeid uuendab. */
let detVaade='';const detVoti=d=>(d.querySelector('summary')?.textContent||'').trim().slice(0,50);
function detSeis(){const v=vaade+osa,o={};if(v===detVaade)document.querySelectorAll('#vaade details').forEach(d=>{if(d.dataset.d!=null&&(d.open?'1':'0')!==d.dataset.d)o[detVoti(d)]=d.open});detVaade=v;return o}
function detTaasta(o){document.querySelectorAll('#vaade details').forEach(d=>{d.dataset.d=d.open?'1':'0';const k=detVoti(d);if(k in o)d.open=o[k]})}

/* ---- teavituste tekstid: push tuleb ilma sisuta, õige lause valib telefon selle nimekirja järgi ---- */
function teated(A){const o=[],hm=t=>p2(Math.floor(t))+':'+p2(Math.round(t%1*60)),pane=(d,a,l,t,b)=>o.push({d,a:hm(a),l:hm(l),t,b});
 for(let n=0;n<8;n++){const d=edasi(A.tana,n);if(A.kavaLopp&&d>A.kavaLopp)break;const K=A.kava.filter(i=>i.d===d&&!i.v&&kavaLiik(i)!=='Juhendasin'),te=testid(A).filter(t=>t.k.some(k=>k.d===d&&k.v==null)),ta=LR(A,'tähtaeg').filter(x=>x[1]===d&&!/test/i.test(x[3])),h=A.hommikud.find(x=>x.d===d),haige=h&&h.haige||lukusPea(A),p=kaaluPiir(A,d);
  const mis=K.map(i=>lnimi(i)+(onKell(i)?' '+/\d\d\.\d\d/.exec(i.t)[0]:'')).join(', ');
  pane(d,7,9.1,p!=null?`Hommikukaal kuni ${k1(p)} kg`:'Kuidas enesetunne on?',haige?'Pane hommik kirja.':`${mis?`Täna: ${mis}.`:'Täna on puhkepäev.'}${te.length?` Test: ${te.map(t=>vaike(t.n)).join(', ')}.`:''} Pane hommik kirja.`);
  if(haige)continue;
  for(const i of K.filter(onKell)){if(n===0&&OHTU&&i.o)continue;const t=algab(i),l=kavaLiik(i);pane(d,t-1.34,t-.5,`${i.n.split(',')[0]} ${kl(t)}`,l==='Sparring'?`Söö kerge, siis sama soojendus ja hingamine.${esimene(A)?` Mõte: ${vaike(esimene(A))}.`:''}`:l==='Jõud'?`Võta süsivesikuid juurde.${lisaRida(A,d)}`:`Kuni ${kavaRpe(i)}/10.${esimene(A)?` Mõte: ${vaike(esimene(A))}.`:''}`)}
  /* Pärast trenniridu: kui samal ajal on trenn tulemas, räägib teade trennist, testi nimetas juba hommikune. */
  if(te.length||ta.length)pane(d,9.11,10.2,te.length?'Täna on test':ta[0][3],te.length?te.map((t,i)=>i?vaike(t.n):t.n).join(', ')+'. Soojenduse järel, enne trenni.':ta.map(x=>x[5]).join(' '));
  const tl=LN(A,'taastus',d),kt=tl.length&&String(A.lisad['kaalutud|'+d]||'');if(/^\d\d:\d\d$/.test(kt))for(const x of tl){const m=/^(\d+) min$/.exec(x[3]);if(m&&+m[1]){const t=minut('0000-00-00 '+kt)/60+m[1]/60;pane(d,t,t+.4,x[4],x[5])}}
  const v=LN(A,'päev',d).find(x=>x[3]==='Vesi');if(v)for(const t of [11,15,19])pane(d,t,t+.5,`Vesi: täna ${v[4]}`,'Joo ühtlaselt, mitte korraga. Peavalu või segadus: lõpeta ja otsi abi.');
  if(A.kava.some(i=>i.d===edasi(d,1)&&(raskeKava(i)||kavaLiik(i)==='Sparring')))pane(d,21.9,22.6,'Hakka magama minema','Homme on raske trenn. Telefon käest ja voodisse.')}
 return o}
let teateJalg='';async function hoiaTeated(A){try{const j=JSON.stringify(teated(A));if(j===teateJalg||!window.caches)return;teateJalg=j;await (await caches.open('teated-1')).put('/teated',new Response(j))}catch{}}
document.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||!('hyppa' in b.dataset))return;const s=document.getElementById(b.dataset.hyppa);if(!s)return;const d=s.matches('details')?s:s.querySelector('details');if(d)d.open=true;s.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
