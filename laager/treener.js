'use strict';
/* Kokkulepped: laagri numbrid, testid, matšinädal ja jõusaali lisa. Kõik arvud ja kuupäevad tulevad privaatse tabeli lehelt Kokkulepped,
   siin on ainult reeglid. Rida: [liik, algus, lõpp, nimi, väärtus, juhis]. Linnukesed ja tulemused lähevad lehele Lisad: {id: väärtus}. */
let LIHAS=0,OHTU=false;
const LIHASED=['ei ole','kerge','tunda','tugev','väga tugev'];
const LR=(A,l)=>A.lepped.filter(x=>x[0]===l),LN=(A,l,d=A.tana)=>LR(A,l).filter(x=>(!x[1]||x[1]<=d)&&(!x[2]||d<=x[2])),arv=(A,n,v)=>{const x=LR(A,'arv').find(y=>y[3]===n),k=x?parseFloat(String(x[4]).replace(',','.')):NaN;return Number.isFinite(k)?k:v};
const lisa=(A,id)=>A.lisad[id]??'',onL=(A,id)=>!!A.lisad[id];
/* Kui tabel kokkuleppeid veel ei tunne, jääb kirje telefoni ja läheb teele siis, kui tabel on valmis. */
function saadaLisa(id,v){if(S.seis&&S.seis.lisad!==undefined)saada({a:'lisa',id,vaartus:v});else{S.lisad={...S.lisad,[id]:v};hoia()}}
const nado=a=>a.length>1?a.slice(0,-1).join(', ')+' ja '+a.at(-1):a[0]||'',vahemik=(a,b)=>a===b||!b?lyh(a):`${lyh(a)}–${lyh(b)}`;
/* Raskeid päevi, mitte trenne: kaks rasket trenni samal päeval on üks raske päev. */
const raskedPaevad=(A,M=nadal(A.tana),kuni=A.tana)=>[...new Set(omad(A).filter(x=>x.d>=M&&x.d<=kuni&&oliRaske(x)).map(x=>x.d))];
const h7=(A,k)=>{const a=A.garmin.paevad.filter(x=>x.d>edasi(A.tana,-7)&&x.d<=A.tana&&x[k]!=null).map(x=>x[k]);return a.length>=3?kesk(a):null};

/* ---- kaalu tempo: nädala keskmine eelmise nädala keskmise vastu ---- */
function tempo(A){if(!LN(A,'tempo').length||A.vait)return null;const v=(a,b)=>A.hommikud.filter(h=>h.kaal!=null&&h.d>=edasi(A.tana,a)&&h.d<=edasi(A.tana,b)).map(h=>h.kaal),n=v(-6,0),q=v(-13,-7);if(n.length<3||q.length<3)return null;
 const lo=arv(A,'tempo alla',.5),hi=arv(A,'tempo üle',1),t=Math.round((kesk(q)-kesk(n))*10)/10;return {t,lo,hi,varv:t>hi?'viga':t<lo?'jalgi':'ok',klass:t>hi?'maas':t<lo?'jalgi':'ok',sona:t>hi?'liiga kiire':t<lo?'aeglane':'koridoris',
  nou:t>hi?'Lisa päevas umbes 150–200 kcal, peamiselt süsivesikuid.':t<lo?'Kui oled ka joonest üleval, võta vähemaks rasva, mitte süsivesikuid.':'Jätka samamoodi.'}}
const tempoTekst=T=>`${T.t>=0?'−':'+'}${k1(Math.abs(T.t))} kg nädalas, ${T.sona}`;
function tempoRiba(A){const T=tempo(A);if(!T)return '';const W=340,max=Math.max(1.5,T.hi*1.5),X=v=>W*Math.max(0,Math.min(max,v))/max,m=Math.max(6,Math.min(W-6,X(T.t))),r=(a,b,c)=>`<rect x="${X(a)+1}" y="14" width="${X(b)-X(a)-2}" height="14" rx="4" fill="var(--${c})"/>`;
 return `<figure><svg class="tempo" viewBox="0 0 ${W} 46" role="img" aria-label="Kaalu tempo ${tempoTekst(T)}">${r(0,T.lo,'jalgi')}${r(T.lo,T.hi,'ok')}${r(T.hi,max,'viga')}<path d="M${m-6} 2h12l-6 9z" fill="var(--ink)"/><rect x="${m-1.5}" y="8" width="3" height="24" fill="var(--ink)"/><text x="0" y="44">0</text><text x="${X(T.lo)}" y="44" text-anchor="middle">${String(T.lo).replace('.',',')}</text><text x="${X(T.hi)}" y="44" text-anchor="middle">${String(T.hi).replace('.',',')} kg</text></svg><p><b class="${T.klass}">${tempoTekst(T)}.</b> ${T.nou}</p></figure>`}
const kaaluPiir=(A,d=A.tana)=>{const x=LN(A,'kaalupiir',d)[0];return x?parseFloat(String(x[4]).replace(',','.')):null};
function piiriJutt(A){const p=kaaluPiir(A);if(p==null)return '';const h=A.hommikud.find(x=>x.d===A.tana),k=h&&h.kaal;return `Täna hommikul kuni <b>${k1(p)} kg</b>. ${k==null?'Kaal on veel kirja panemata.':k>p+.04&&LN(A,'taastus').length?`<b class="jalgi">Veel ${k1(k-p)} kg.</b> Kuum vann ainult siis, kui keegi on kõrval.`:k>p+.04?`<b class="maas">Oled ${k1(k-p)} kg üle.</b> Ära kärbi ise juurde, räägi kohe treeneriga.`:`<b class="ok">${k1(k)} kg, graafikus.</b>${LN(A,'taastus').length?' Kaal on käes, lõpeta kohe kuivatamine.':''}`}`}
/* Süsivesikute põrand kehakaalu järgi: kui kalorid ei mahu, tuleb kärbe rasvast, ja rasva põranda juures lähevad kalorid üles. */
function svPorand(A,o){const g=arv(A,'süsivesikuid g/kg',0),kg=kesk(A.hommikud.filter(h=>h.kaal!=null&&h.d>edasi(A.tana,-7)).map(h=>h.kaal))||joonel(A.joon,A.tana),v=A.siht.valk;if(!g||!kg)return o;const min=Math.ceil(g*kg/5)*5;if(o.sv>=min)return o;
 let kcal=o.kcal,rasv=Math.floor((kcal-v*4-min*4)/9);const rp=arv(A,'rasva vähemalt',60);if(rasv<rp){rasv=rp;kcal=Math.ceil((v*4+min*4+rp*9)/50)*50}return {...o,kcal,rasv,sv:min}}

/* ---- jõusaali lisa ---- */
function lisaKarbe(A){const P=[],y=edasi(A.tana,-1),h=A.hommikud.find(x=>x.d===A.tana);if(omad(A).some(x=>x.d===y&&oliRaske(x)))P.push('eile oli raske päev');if(raskedPaevad(A,nadal(A.tana),y).length>=arv(A,'raskeid päevi nädalas',2))P.push('nädala rasked päevad on tehtud');if(margid(A,A.tana,h).some(x=>x.id==='hrv'))P.push('HRV on madal');if(LIHAS>=4)P.push(`lihasvalu on ${LIHAS}`);return P}
const lisaRead=R=>`<ul>${R.map(x=>`<li><b>${e(x[3])}</b><span class="vaik">${e([x[4],x[5]].filter(Boolean).join('. '))}</span></li>`).join('')}</ul>`;
function lisaKast(A){const R=LN(A,'jõulisa');if(!R.length)return '';const P=lisaKarbe(A),L=P.length?R.slice(0,1):R;return `<section><h2>Lõpus lisa, 10–15 min</h2>${P.length?`<p>Täna ainult see, sest ${nado(P)}.</p>`:''}${lisaRead(L)}</section>`}
const lisaRida=(A,d)=>{const R=LN(A,'jõulisa',d);return R.length?` Lõpus 10–15 min: ${e(R.map(x=>`${vaike(x[3])} ${x[4]}`).join(', '))}.`:''};
function lisaKoik(A){const R=LR(A,'jõulisa');if(!R.length)return '';const G={};for(const x of R)(G[x[1]+'|'+x[2]]=G[x[1]+'|'+x[2]]||[]).push(x);return `<section><h2>Lisa jõukavale</h2><p>Iga jõusaalipäeva lõpus 10–15 min.</p><div>${Object.values(G).map(L=>{const on=L[0][1]<=A.tana&&A.tana<=L[0][2];return reas(`${vahemik(L[0][1],L[0][2])}${on?', praegu':''}`,L.map(x=>e(x[3].toLowerCase())).join(', '),lisaRead(L))}).join('')}</div><p class="vaik">Ainult esimene harjutus, kui eile oli raske päev, nädala rasked päevad on tehtud, HRV on madal või lihasvalu on 4–5.</p></section>`}

/* ---- testid ---- */
let TE=null;
const testid=A=>{const o=[];for(const x of LR(A,'test')){let t=o.find(y=>y.n===x[3]);if(!t)o.push(t={n:x[3],u:x[4],j:x[5],k:[]});const id=`test|${x[3]}|${x[1]}`,v=A.lisad[id];t.k.push({d:x[1],id,v:v===''||v==null?null:+v})}for(const t of o)t.k.sort((a,b)=>a.d<b.d?-1:1);return o};
const testArv=v=>String(Math.round(v*10)/10).replace('.',',');
const testVorm=(t,k)=>TE&&TE.id===k.id?`<div class="testv"><label for="testv">Tulemus, ${e(t.u)}</label><input id="testv" inputmode="decimal" autocomplete="off" value="${e(TE.v)}"><div class="kaks"><button class="nupp" data-testsalv>Salvesta</button><button class="nupp" data-testloobu>Loobu</button></div><p class="jalgi" id="testviga" role="status"></p></div>`:`<button class="link" data-test="${e(k.id)}">${k.v==null?'Pane tulemus kirja':'Muuda tulemust'}</button>`;
function testRida(A,t){const on=t.k.filter(k=>k.v!=null),es=on[0],vi=on.at(-1),puudu=t.k.filter(k=>k.v==null&&k.d<A.tana),jm=t.k.find(k=>k.v==null&&k.d>=A.tana),m=on.length>1?vi.v-es.v:null;
 return reas(e(t.n),[vi?`${lyh(vi.d)} ${testArv(vi.v)} ${e(t.u)}`:'',m!=null?`esimesest testist ${m>=0?'+':'−'}${testArv(Math.abs(m))}`:'',puudu.length?`<span class="jalgi">puudu ${puudu.map(k=>lyh(k.d)).join(', ')}</span>`:'',jm?jm.d===A.tana?"täna":`järgmine ${lyh(jm.d)}`:''].filter(Boolean).join(', '),`<p class="vaik">${e(t.j)}</p><ul>${t.k.map((k,i)=>`<li><b>${paevPikk(k.d)}: ${k.v!=null?`${testArv(k.v)} ${e(t.u)}`:k.d<A.tana?'<span class="jalgi">tulemus puudu</span>':'tulemas'}</b>${k.v!=null&&es&&k!==es?`<span class="vaik">${k.v-es.v>=0?'+':'−'}${testArv(Math.abs(k.v-es.v))} esimesest testist</span><br>`:''}${k.d<=A.tana?testVorm(t,k):''}</li>`).join('')}</ul>`).replace('<details class="reas"',`<details class="reas" data-t="${e(t.n)}"${testLahti===t.n?' open':''}`)}
let testLahti='';
document.addEventListener('toggle',x=>{const d=x.target;if(!d.matches?.('details[data-t]')||!d.isConnected)return;if(d.open)testLahti=d.dataset.t;else if(testLahti===d.dataset.t)testLahti=''},true);
const testKast=A=>{const T=testid(A);return T.length?`<section><h2>Testid</h2><div>${T.map(t=>testRida(A,t)).join('')}</div></section>`:''};
/* Tänased testid ja kuni nädala vanused kirja panemata tulemused. Väsinud või haige kehaga testi ei tehta. */
function testTana(A,tase){const L=testid(A).flatMap(t=>t.k.filter(k=>k.v==null&&k.d<=A.tana&&k.d>edasi(A.tana,-7)).map(k=>({t,k})));if(!L.length)return '';const t=L.some(x=>x.k.d===A.tana);
 return `<section><h2>${t?'Täna on test':'Testi tulemus puudu'}</h2>${tase>=2?'<p>Täna testi ära tee, keha ei ole valmis ja tulemus tuleks vale. Tee see järgmisel heal päeval.</p>':''}<ul>${L.map(({t,k})=>`<li><b>${e(t.n)}${k.d===A.tana?'':`, ${lyh(k.d)}`}</b><span class="vaik">${e(t.j)}</span><br>${testVorm(t,k)}</li>`).join('')}</ul></section>`}

/* ---- linnukesed ---- */
const linnuke=(A,id,p,l,m='')=>`<li class="lk"><button class="lkn" data-linnuke="${e(id)}" aria-pressed="${onL(A,id)}"><i aria-hidden="true">${onL(A,id)?'✓':''}</i><span><b>${e(p)}</b>${l?`<span class="vaik">${e(l)}</span>`:''}${m}</span></button></li>`;
const saunu=A=>{const M=nadal(A.tana);return [...Array(7)].filter((_,i)=>onL(A,`saun|${edasi(M,i)}`)).length};
function saunaKast(A,tase){const x=LN(A,'saun')[0];if(!x||tase>=3)return '';const n=saunu(A),k=parseInt(x[4])||3,on=onL(A,'saun|'+A.tana);if(n>=k&&!on)return '';return `<section><h2>Saun, ${n}/${k} sel nädalal</h2><ul>${linnuke(A,'saun|'+A.tana,'Täna saunas käidud',x[5])}</ul></section>`}

/* ---- matšinädal ---- */
const STOPP='Pearinglus, segadus, higistamine lõppeb või süda taob ebatavaliselt: tule kohe välja ja kutsu abi, ohu korral 112. Kuumas ei ole kunagi üksi.';
const matsiAlgus=A=>LR(A,'päev').map(x=>x[1]).sort()[0]||'',onMats=A=>!!LN(A,'päev').length;
const kellast=(t,m)=>{const x=minut('0000-00-00 '+t)+m;return p2(Math.floor(x/60)%24)+'.'+p2(x%60)};
function taastumisKava(A){const R=LN(A,'taastus');if(!R.length)return '';const id='kaalutud|'+R[0][1],t=String(lisa(A,id));if(!/^\d\d:\d\d$/.test(t))return A.tana===R[0][1]?`<section><h2>Pärast kaalumist</h2><p>Vajuta kohe, kui oled kaalutud, siis näed iga sammu kellaaega.</p><button class="pea" data-kaalutud="${e(id)}">Kaalutud, alusta</button></section>`:'';
 const d=R[0][1],L=R.map((x,i)=>{const m=/^(\d+) min$/.exec(x[3]);return linnuke(A,`tehtud|${d}|taastus ${i+1}`,m?`${kellast(t,+m[1])} ${x[4]}`:`${x[3]}: ${x[4]}`,x[5])});return `<section><h2>Taastumine, kaalutud ${t.replace(':','.')}</h2><ul>${L.join('')}</ul>${A.tana===d?`<button class="link" data-linnuke="${e(id)}">Alusta uuesti</button>`:''}</section>`}
const paevaRead=(A,d)=>LN(A,'päev',d).map(x=>linnuke(A,`tehtud|${d}|${x[3]}`,[x[3],x[4]].filter(Boolean).join(': '),x[5])).join('');
function matsKast(A,H){if(!onMats(A))return '';if(H.haige||lukusPea(A))return '<section class="otsus hoia"><h2>Kaalu täna ei langeta</h2><p>Haigena või pärast lööki pähe vett ega toitu ära kärbi ja kuuma ära mine. Joo normaalselt ja räägi kohe treeneri ja arstiga.</p></section>';
 const ts=LN(A,'taastus')[0];if(ts&&onL(A,'kaalutud|'+ts[1]))return taastumisKava(A);
 const p=piiriJutt(A),kuum=LN(A,'päev').some(x=>/vann|saun/i.test(x[3]));return `<section><h2>Tänane kaalukava</h2>${p?`<p>${p}</p>`:''}<ul>${paevaRead(A,A.tana)}</ul>${kuum?`<p class="maas">${STOPP}</p>`:''}</section>`+taastumisKava(A)}
function ostuKast(A){const R=LR(A,'ost'),on=x=>onL(A,'ost|'+x[3]);if(!R.length||A.labi||A.tana<R[0][1]||A.tana>R[0][2]&&(R.every(on)||A.tana>edasi(R[0][2],4)))return '';return `<section><h2>Matšinädala ostud, ${R.filter(on).length}/${R.length}</h2><p class="vaik">Valmis hiljemalt ${lyh(R[0][2])}.</p><ul>${R.map(x=>linnuke(A,'ost|'+x[3],x[3],[x[4],x[5]].filter(Boolean).join('. '))).join('')}</ul></section>`}
function matsiKava(A){const D=[...new Set(LR(A,'päev').map(x=>x[1]))].sort();if(!D.length)return '';const T=LR(A,'taastus');return `<section><h2>Matšinädala kava</h2><div>${D.map(d=>{const p=kaaluPiir(A,d),R=LN(A,'päev',d);return reas(paevPikk(d),`${p!=null?`hommikul kuni ${k1(p)} kg`:''}${p!=null&&R.length?', ':''}${e(R.slice(0,2).map(x=>vaike(x[3])+(x[4]?' '+x[4]:'')).join(', '))}`,`<ul>${R.map(x=>`<li><b>${e([x[3],x[4]].filter(Boolean).join(': '))}</b><span class="vaik">${e(x[5])}</span></li>`).join('')}</ul>${T.length&&T[0][1]===d?`<h3>Pärast kaalumist</h3><ul>${T.map(x=>`<li><b>${e(x[3]==='0 min'?'Kohe':/ min$/.test(x[3])?x[3]+' pärast':x[3])}: ${e(x[4])}</b><span class="vaik">${e(x[5])}</span></li>`).join('')}</ul>`:''}`)}).join('')}</div><p class="maas">${STOPP}</p></section>`}
const tahtTana=A=>{const R=LR(A,'tähtaeg').filter(x=>x[1]===A.tana&&!/test/i.test(x[3]));return R.length?`<section><h2>Täna algab uus asi</h2><ul>${R.map(x=>`<li><b>${e(x[3])}</b><span class="vaik">${e(x[5])}</span></li>`).join('')}</ul></section>`:''};
/* Kõik, mis kokkulepetest täna loeb, ühes järjekorras: matšinädal, testid, saun, ostud. */
const leppedTana=(A,H,tase,J)=>matsKast(A,H)+(tase>=3?'':kokku(vaimTana(A),!J||!J.trenn&&/rutiin/.test(J.n)||onMats(A),'vaim'))+tahtTana(A)+kokku(testTana(A,tase),true,'testid')+kujutlusKast(A,tase)+saunaKast(A,tase)+ostuKast(A);

/* ---- peatrener: üks vaade kõigest. Värv tuleb ainult siis, kui täna on midagi teha. ---- */
const faas=A=>{const x=LN(A,'faas')[0];if(!x)return '';const n=Math.floor(vahe(x[1],A.tana)/7)+1,k=Math.ceil((vahe(x[1],x[2])+1)/7);return `${e(x[3])}${/laager/i.test(x[3])?`, nädal ${n}/${k}`:''}`};
function treeneriRead(A){const o=[],r=(n,l,t='',x='')=>o.push({n,l,t,x}),h=A.hommikud.find(x=>x.d===A.tana),H=h||{tunne:3,kohad:[],haige:false},mats=onMats(A),K=A.kava.filter(i=>i.d===A.tana),E=LR(A,'eesmärk');
 if(E.length)r('Eesmärk',E.map(x=>{const p=vahe(A.tana,x[1]);return `${e(vaike(x[3]))} ${lyh(x[1])}${p>0?`, ${p} päeva`:p?'':', täna'}`}).join('; ').replace(/^./,x=>x.toUpperCase()),'',`<ul>${E.map(x=>`<li><b>${e(x[3])} ${lyh(x[1])}</b><span class="vaik">${e([x[4],x[5]].filter(Boolean).join('. '))}</span></li>`).join('')}</ul>`);
 const T=tempo(A),v=[...A.hommikud].reverse().find(x=>x.kaal!=null),j=joonel(A.joon,A.tana),p=kaaluPiir(A),yle=p!=null&&h&&h.kaal>p+.04;
 r('Kaal ja tempo',[v?`${k1(v.kaal)} kg (${lyh(v.d)})`:'kaalu ei ole',p!=null?`täna kuni ${k1(p)}`:j?`joon ${k1(j)}`:'',T?tempoTekst(T):''].filter(Boolean).join(', '),yle||T&&T.varv==='viga'?'viga':T&&T.varv==='jalgi'||!A.labi&&(!h||h.kaal==null)?'jalgi':'',`<p>${!A.labi&&(!h||h.kaal==null)?'Tänane kaal on kirja panemata. ':''}${p!=null?piiriJutt(A):kaaluJutt(A)}</p>${tempoRiba(A)}`);
 const hr=h7(A,'hrv'),u=h7(A,'uni'),rh=h7(A,'rhr');r('Taastumine',hr==null&&u==null&&rh==null?'7 päeva keskmiseks on andmeid vähe':'7 päeva: '+[u!=null&&`uni ${k1(u)} h`,hr!=null&&`HRV ${Math.round(hr)}`,rh!=null&&`puhkepulss ${Math.round(rh)}`].filter(Boolean).join(', '),OHTU?'viga':hr!=null&&hr<A.piir.hrv||u!=null&&u<7?'jalgi':'',`<p>${OHTU?'Täna jäta õhtune trenn ära. ':''}${u!=null&&u<7?'Alla 7 tunni: täna voodisse hiljemalt 22.30. ':''}${hr!=null&&hr<A.piir.hrv?`HRV 7 päeva keskmine on alla ${A.piir.hrv}, võta rahulikumalt. `:''}Õhtune trenn jääb ära, kui puhkepulss on ${A.piir.rhr} või kõrgem või kaks ööd järjest on alla ${k1(A.piir.uni)} tunni.</p>`);
 const kv=arv(A,'raskeid päevi nädalas',2),D=raskedPaevad(A),ees=A.kava.filter(i=>i.d>=A.tana&&i.d<=edasi(nadal(A.tana),6)&&!D.includes(i.d)&&(raskeKava(i)||kavaRpe(i)>=8&&kavaLiik(i)==='Sparring')),ep=[...new Set(ees.map(i=>i.d))];
 if(!mats)r('Koormus',`raskeid päevi ${D.length}/${kv}${D.length?' ('+D.map(d=>paevLyh(d)).join(', ')+')':''}`,D.length>kv?'viga':D.length>=kv&&!A.labi?'jalgi':'',`<p>${D.length>kv?'Liiga palju. Nädala lõpuni ainult kerge.':D.length>=kv?'Nädala rasked päevad on täis, lõpuni ainult kerge.':ep.length?`Veel tulemas: ${ep.map(paevLyh).join(', ')}.`:'Sel nädalal rasket päeva rohkem kavas ei ole.'} Kui mõni päev läheb ootamatult raskeks, tee järgmine raske päev keskmiseks.</p>`);
 const ko=H.kohad.filter(x=>x!=='Pea');r('Keha',lukusPea(A)?'löök pähe, trenn on lukus':H.haige?'märgitud haigeks':[LIHAS?`lihasvalu ${LIHAS}/5`:'lihasvalu märkimata',ko.length?'valutab '+ko.join(', ').toLowerCase():''].filter(Boolean).join(', '),H.haige||lukusPea(A)?'viga':LIHAS>=4||ko.length||!LIHAS&&!A.labi?'jalgi':'',`<p>${H.haige||lukusPea(A)?'Täna ära treeni.':LIHAS>=4?'Jõusaalis umbes 80% kaaludest, muu kuni 6/10. Lisast ainult esimene harjutus.':LIHAS?'Lihased lubavad kava järgi teha.':'Pane lihasvalu hommikul kirja.'}</p>${!LIHAS&&!A.labi?'<button class="link" data-hommikule>Pane hommik kirja</button>':''}`);
 const X=testid(A),pu=X.flatMap(t=>t.k.filter(k=>k.v==null&&k.d<A.tana).map(k=>`${vaike(t.n)} ${lyh(k.d)}`)),tt=X.filter(t=>t.k.some(k=>k.v==null&&k.d===A.tana)),jd=X.flatMap(t=>t.k.filter(k=>k.d>A.tana)).map(k=>k.d).sort()[0];
 if(X.length)r('Testid',tt.length?'täna: '+e(tt.map(t=>vaike(t.n)).join(', ')):pu.length?`${pu.length} ${pu.length===1?'tulemus':'tulemust'} puudu`:jd?`järgmine ${lyh(jd)}: ${e(X.filter(t=>t.k.some(k=>k.d===jd)).map(t=>vaike(t.n)).join(', '))}`:'kõik tehtud',!mats&&!A.labi&&(tt.length||X.some(t=>t.k.some(k=>k.v==null&&k.d<A.tana&&k.d>edasi(A.tana,-7))))?'jalgi':'',pu.length?`<p>Tulemus puudu: ${e(pu.join(', '))}. Pane kirja allpool testide all.</p>`:'');
 if(mats)r('Toitumine',e(LN(A,'päev').slice(0,3).map(x=>vaike(x[3])+(x[4]?' '+x[4]:'')).join(', ')),'','<p>Täpne kava on Täna lehel. Kärpimist ise juurde ei tee.</p>');
 else if(!A.labi){const t=toit(A),P=t.P,n=t.t.length&&t.makro&&t.v>30&&new Date().getHours()>=18;r('Toitumine',n?`valku on täna puudu ${t.v} g`:`${P.kcal} kcal, valku ${P.valk} g, süsivesikuid vähemalt ${P.sv} g`,n?'jalgi':'',`<p>${P.mis}. Rasva umbes ${P.rasv} g. Kalorite kärbe tuleb rasvast.</p>${LN(A,'lisand').length?`<ul>${LN(A,'lisand').map(x=>`<li><b>${e(x[3])}: ${e(x[4])}</b><span class="vaik">${e(x[5])}</span></li>`).join('')}</ul>`:''}`)}
 const f=fookus(A);if(f.length)r('Taktika fookus',e(f.map(x=>vaike(x.n)).join('; ')),'',vaataFookust(f));
 const sp=K.some(i=>kavaLiik(i)==='Sparring')&&!omad(A).some(x=>x.d===A.tana&&x.liik==='Sparring');r('Vaimne rutiin',sp?'täna enne sparringut':'enne iga rasket sparringut',sp?'jalgi':'',vaimSisu(A));return o}
const RUTIIN='Sama soojendus ja hingamine, mis matšil: 4 s sisse, 6 s välja, 1–2 minutit. Siis on matšipäev tuttav.',PEAOHT='Peavalu, iiveldus, valgustundlikkus või segadus: trenn lõpeb kohe ja pead ei löö enne, kui arst lubab.';
function treenerVaade(A){const R=treeneriRead(A),t=R.filter(x=>x.t),pun=t.some(x=>x.t==='viga'),f=faas(A),Z=LR(A,'tähtaeg').filter(x=>(x[2]||x[1])>=A.tana).sort((a,b)=>a[1]<b[1]?-1:1),sona={viga:'tegutse',jalgi:'vaata'};
 return `<section class="otsus t${pun?2:t.length?1:0}"><h2>${t.length?`Täna vajab tähelepanu: ${t.length}`:'Kõik on korras'}</h2><p>${t.length?t.map(x=>x.n.toLowerCase()).join(', ').replace(/^./,x=>x.toUpperCase())+'.':'Täna midagi eraldi teha ei ole.'}${f?` ${f}.`:''}</p></section>
<section><div class="ylal">${R.map(x=>reas(`${x.t?`<i class="tapp ${x.t}" aria-hidden="true"></i>`:''}${x.n}${x.t?` <em class="${x.t==='viga'?'maas':'jalgi'}">${sona[x.t]}</em>`:''}`,x.l,x.x)).join('')}</div></section>${!A.lepped.length?'<section><p>Testid, matšinädal ja tähtajad ilmuvad siia, kui kokkulepped on tabelisse lisatud.</p></section>':''}${vaimKast(A)}${testKast(A)}${Z.length?`<section><h2>Mis tulemas</h2><div>${Z.slice(0,4).map(tahtRida).join('')}</div>${Z.length>4?`<details><summary>Kõik tähtajad</summary><div>${Z.slice(4).map(tahtRida).join('')}</div></details>`:''}</section>`:''}${A.labi?'':matsiKava(A)}`}
const tahtRida=x=>reas(`${vahemik(x[1],x[2])} ${e(x[3])}`,e(x[5]));

/* ---- vaimne osa: hingamine, sama rutiin enne sparringut ja matši, närv numbrina, matši läbimõtlemine ---- */
let HING=null;
const hingLopp=()=>{if(HING){clearInterval(HING.t);HING=null}};
/* 4 s sisse, 6 s välja, 12 korda ehk 2 minutit. */
function hingAlgus(b){if(HING){hingLopp();joonista();return}const k=b.closest('.hing'),a=Date.now();b.textContent='Lõpeta';const samm=()=>{const s=Math.floor((Date.now()-a)/1000),m=s%10,sisse=m<4,u=k.querySelector('.ring');if(s>=120||!k.isConnected){hingLopp();if(k.isConnected){k.querySelector('b').textContent='Valmis';k.querySelector('p').textContent='Kaks minutit tehtud.';b.textContent='Uuesti';u.classList.remove('sisse')}return}
 k.querySelector('b').textContent=sisse?'Sisse':'Välja';k.querySelector('.ring span').textContent=sisse?4-m:10-m;k.querySelector('p').textContent=`Hingamine ${Math.floor(s/10)+1} / 12`;u.classList.toggle('sisse',sisse)};HING={t:setInterval(samm,250)};samm()}
const hingKast='<div class="hing"><div class="ring" aria-hidden="true"><span>4</span></div><div><b>Hingamine</b><p class="vaik">4 s ninast sisse, 6 s suust välja, 2 minutit.</p><button class="nupp" data-hing>Alusta</button></div></div>';
const NARV=['rahulik','erk','paras','närvis','väga närvis'];
const narvRead=A=>Object.keys(A.lisad).filter(k=>/^tehtud\|\d{4}-\d\d-\d\d\|närv$/.test(k)&&+A.lisad[k]).map(k=>{const d=k.slice(7,17),x=omad(A).filter(y=>y.d===d&&y.liik==='Sparring').pop();return {d,n:+A.lisad[k],x}}).sort((a,b)=>a.d<b.d?-1:1);
const esimene=A=>{const f=fookus(A)[0];return f?f.n:''};
const RUTIINID=A=>[['soojendus','Sama soojendus','8–10 minutit, alati samas järjekorras.'],['muusika','Sama muusika','Laul, mida kuulad ka enne matši.'],['hingamine','Hingamine','4 s sisse, 6 s välja, 2 minutit.'],['mõte','Üks mõte kaasa',esimene(A)?`Täna: ${vaike(esimene(A))}.`:'Vali üks asi, mitte viis.']];
const KUJUTLUS=A=>['Sissekäik: muusika, tuled, rahvas. Hingad 4 sisse, 6 välja.','Esimene minut: liigud, hoiad keskust, tempo umbes 80%.',...fookus(A).slice(0,2).map(f=>`${f.n}: näed, kuidas see sul välja tuleb.`),'Halb hetk: saad löögi või jääd alla. Hingad, kaitsed ja lähed plaani juurde tagasi.','Viimane raund: oled väsinud ja lähed ikka edasi. Käsi tõuseb.'];
const kujutlus=A=>reas('Matš peas läbi, 10 minutit',`3 korda nädalas, tehtud ${kujutlusi(A)}/${KUJUTLUSI}`,`<ol>${KUJUTLUS(A).map(x=>`<li>${e(x)}</li>`).join('')}</ol>`);
/* Sparringu- ja matšipäeval rutiin linnukestega, matšinädalal hingamine ja läbimõtlemine. */
function vaimTana(A){const mats=LR(A,'eesmärk').some(x=>/^matš/i.test(x[3])&&x[1]===A.tana),sp=A.kava.some(i=>i.d===A.tana&&kavaLiik(i)==='Sparring'),teht=omad(A).some(x=>x.d===A.tana&&x.liik==='Sparring');if(lukusPea(A)||!(mats||sp&&!teht||onMats(A)))return '';const n=+lisa(A,`tehtud|${A.tana}|närv`);
 return `<section><h2>${mats?'Enne matši':sp?'Enne sparringut':'Pea matšiks valmis'}</h2>${mats||sp?`<ul>${RUTIINID(A).map(([k,p,l])=>linnuke(A,`tehtud|${A.tana}|rutiin ${k}`,p,l)).join('')}</ul>`:''}${hingKast}${mats||sp?`<h3>Kui närvis sa oled?</h3><div class="viis" role="group" aria-label="Närv">${NARV.map((t,i)=>`<button data-narv="${i+1}" aria-pressed="${n===i+1}">${i+1}<small>${t}</small></button>`).join('')}</div>${n>=4?'<p>Närv on normaalne, keha läheb käima. Tee hingamine läbi ja alusta esimest raundi 80% peal.</p>':''}`:''}</section>`}
const kujutlusKast=(A,tase)=>tase>=3||A.labi||A.hommikud.some(x=>x.d===A.tana&&x.haige)?'':kokku(`<section><h2>Matš peas läbi, ${kujutlusi(A)}/${KUJUTLUSI} sel nädalal</h2><p>10 minutit, silmad kinni, oma silmade läbi. Hinga enne kaks korda rahulikult.</p><ol>${KUJUTLUS(A).map(x=>`<li>${e(x)}</li>`).join('')}</ol><ul>${linnuke(A,`tehtud|${A.tana}|kujutlus`,'Tehtud','')}</ul></section>`,false,'kujutlus');
function narvJutt(A){const R=narvRead(A);if(!R.length)return '<p class="vaik">Enne sparringut küsin, kui närvis sa oled. Mõne korra järel näed, millise tundega sul kõige paremini läheb.</p>';
 return `<h3>Närv ja sparring</h3><table><tr><th>Päev</th><th>Närv</th><th>Raskus</th><th>Fookus välja</th></tr>${R.slice(-8).map(({d,n,x})=>{const f=x&&x.h&&x.h.fookus||[];return `<tr><td>${lyh(d)}</td><td>${n}/5</td><td>${x&&x.rpe!=null?x.rpe+'/10':'–'}</td><td>${f.length?`${f.filter(y=>y[1]==='Jah').length}/${f.length}`:'–'}</td></tr>`}).join('')}</table>`}
const vaimSisu=A=>`<p>${RUTIIN} Hingamine, matši läbimõtlemine ja närvi tabel on allpool osas Vaimne.</p>`;
const vaimKast=A=>A.labi?'':`<section><h2>Vaimne</h2>${hingKast}<div>${kujutlus(A)}${reas('Rutiin enne iga rasket sparringut','sama, mis matšil',`<ol>${RUTIINID(A).map(([,p,l])=>`<li><b>${p}.</b> ${e(l)}</li>`).join('')}</ol>`)}</div>${narvJutt(A)}</section>`;

/* ---- kokkulepped isikliku lingiga: #k=... jääb telefoni, kuni tabel annab enda omad ---- */
let KOKKU=null;
const KPV=/^\d{4}-\d\d-\d\d$/,tekst=x=>typeof x==='string'&&x.length<400;
function korrasKokku(k){return k&&Array.isArray(k.lepped)&&k.lepped.length<400&&k.lepped.every(r=>Array.isArray(r)&&r.length===6&&r.every(tekst)&&[r[1],r[2]].every(d=>d===''||KPV.test(d)))&&Array.isArray(k.joon)&&k.joon.every(r=>KPV.test(r[0])&&typeof r[1]==='number')&&Array.isArray(k.kava)&&k.kava.every(r=>KPV.test(r[0])&&r.length===4&&r.every(tekst))}
async function loeKokku(){const m=location.hash.match(/^#k=(?:([12])\.)?([\w-]{20,20000})$/);if(!m)return;history.replaceState(null,'',location.pathname);teade='';let kood=m[2];
 /* Pikk link tuleb kahes osas, järjekord ei loe. */
 if(m[1]){const O=JSON.parse(localStorage.getItem('laager-osad')||'{}');O[m[1]]=m[2];if(!O[1]||!O[2]){localStorage.setItem('laager-osad',JSON.stringify(O));teade=`Üks osa kokkulepetest on käes. Mine tagasi ja vajuta ka teist linki.`;joonista();scrollTo(0,0);return}kood=O[1]+O[2];localStorage.removeItem('laager-osad')}
 try{const b=Uint8Array.from(atob(kood.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),k=JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());if(!korrasKokku(k))throw 0;if(!S.v)teade='Ava enne selles brauseris äpp oma isikliku lingiga, siis vajuta kokkulepete linki uuesti.';else KOKKU={lepped:k.lepped,joon:k.joon,kava:k.kava}}catch{teade='Kokkulepete link on vigane. Kopeeri see uuesti tervikuna.'}joonista();scrollTo(0,0)}
addEventListener('hashchange',loeKokku);
const uusKokku=()=>KOKKU?`<section class="teade"><h2>Lisa kokkulepped siia telefoni?</h2><p>${KOKKU.lepped.length} rida: testid, kaal, jõusaali lisa ja matšinädal. Vajuta ainult siis, kui link tuli sulle endale Claude'ilt.</p><button class="pea" data-kokkujah>Lisa</button><button class="link" data-kokkuei>Ära lisa</button></section>`:'';
const joonPeale=(J,K)=>K?J.map(([d,k])=>[d,(K.joon.find(x=>x[0]===d)||[d,k])[1]]):J;
const kokkuKava=(L,K)=>K?L.map(i=>{const m=K.kava.find(x=>x[0]===i.d&&x[1]===i.n);return m?{...i,t:m[2]||i.t,j:m[3]}:i}):L;

document.addEventListener('input',x=>{if(x.target.id==='testv'&&TE)TE.v=x.target.value});
document.addEventListener('click',x=>{const b=x.target.closest('button');if(!b||!S.seis)return;const d=b.dataset,y=scrollY;let fookusele='';
 if('linnuke' in d){const A=andmed();saadaLisa(d.linnuke,onL(A,d.linnuke)?'':1);fookusele=`[data-linnuke="${CSS.escape(d.linnuke)}"]`}
 else if('hing' in d){hingAlgus(b);return}
 else if('narv' in d){const A=andmed(),id='tehtud|'+A.tana+'|närv';saadaLisa(id,+lisa(A,id)===+d.narv?'':+d.narv)}
 else if('kokkujah' in d){S.kokku=KOKKU;KOKKU=null;hoia();vaade='treener';teade='';joonista();scrollTo(0,0);return}
 else if('kokkuei' in d)KOKKU=null;
 else if('kaalutud' in d){const n=new Date();saadaLisa(d.kaalutud,p2(n.getHours())+':'+p2(n.getMinutes()))}
 else if('test' in d){const v=andmed().lisad[d.test];TE={id:d.test,v:v===''||v==null?'':testArv(+v)};fookusele='#testv'}
 else if('testloobu' in d)TE=null;
 else if('testsalv' in d){const s=TE.v.trim().replace(',','.'),n=Number(s);if(s!==''&&!(n>0&&n<1000)){$('#testviga').textContent='Kirjuta number, näiteks 42,5.';$('#testv').focus();return}saadaLisa(TE.id,s===''?'':Math.round(n*10)/10);TE=null}
 else if('hommikule' in d){vaade='tana';muuda='h';M=null;joonista();scrollTo(0,0);return}else return;
 joonista();scrollTo(0,y);if(fookusele)$(fookusele)?.focus({preventScroll:true})});
