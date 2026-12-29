'use strict';
/* Andmed, kava ja sihid tulevad privaatsest tabelist isikliku võtmega. Siin failis neid ei ole. */
const TUNNE=['halb','kehv','okei','hea','väga hea'],KOHT=['Pea','Kael','Õlg','Käsi','Selg','Põlv','Jalg'];
const TOIDUD=[{n:'150 g küpsetatud kanafileed',v:46,k:250},{n:'400 g maitsestamata skyri',v:44,k:250},{n:'purk tuunikala omas mahlas (120 g)',v:29,k:130},{n:'3 muna',v:19,k:220}],LISA=[{n:'200 g keedetud riisi',v:5,k:260},{n:'banaan',v:1,k:100},{n:'peotäis pähkleid (30 g)',v:6,k:180}];
const $=q=>document.querySelector(q),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),k1=n=>n.toFixed(1).replace('.',','),VOTI='laager-1';
const p2=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,tana=()=>iso(new Date()),edasi=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10),vahe=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),lyh=d=>+d.slice(8)+'.'+d.slice(5,7);
const kesk=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
let S={v:'',seis:null,jrk:[]};try{S={...S,...JSON.parse(localStorage.getItem(VOTI)||'{}')}}catch{}
const hoia=()=>{try{localStorage.setItem(VOTI,JSON.stringify(S))}catch{}};
{const m=location.hash.match(/^#v=([0-9a-f]{40})$/);if(m){if(m[1]!==S.v)S={v:m[1],seis:null,jrk:[]};hoia();history.replaceState(null,'',location.pathname)}}
let vaade='tana',M=null,T=null,muuda='',viga='',teade='',laeb=false,paigaldus=null,siinPush=true;

/* ---- ühendus: kirje jääb telefoni järjekorda, kuni tabel on selle vastu võtnud ---- */
async function kysi(o){const c=new AbortController(),t=setTimeout(()=>c.abort(),40000);try{const r=await fetch(API,{method:'POST',body:JSON.stringify({...o,v:S.v}),signal:c.signal}),j=await r.json();if(!j.ok)throw Object.assign(Error(j.viga),{kood:j.viga});return j}finally{clearTimeout(t)}}
async function synk(){if(!S.v||!API||laeb)return;laeb=true;try{let x=null;
  while(S.jrk.length){const o=S.jrk[0];try{x=await kysi(o)}catch(z){if(!['vigane','kuupaev'].includes(z.kood))throw z;teade='Üht vana kirjet ei võetud vastu, see jäi salvestamata.'}S.jrk=S.jrk.filter(y=>y!==o);hoia()}
  if(!x)x=await kysi({a:'seis'});const {ok,...s}=x;S.seis=s;viga=''}
 catch(z){viga=z.kood==='voti'?'voti':'levi'}laeb=false;hoia();if(!pooleli())joonista();else olek();if(S.jrk.length&&!viga)synk()}
function saada(o){S.jrk=S.jrk.filter(x=>!(x.a===o.a&&(x.d||x.id)===(o.d||o.id)));S.jrk.push(o);hoia();synk()}
/* Mida äpp näitab: tabeli seis ja selle peal veel saatmata kirjed. */
function andmed(){const s=S.seis,h=[...s.hommikud],r=[...s.hinnangud];for(const o of S.jrk){const [l,k]=o.a==='hommik'?[h,'d']:[r,'id'],i=l.findIndex(x=>x[k]===o[k]);if(i>=0)l.splice(i,1);l.push(o)}
 h.sort((a,b)=>a.d<b.d?-1:1);return {...s,hommikud:h,hinnangud:r,tana:tana(),oo:s.garmin.paevad.find(x=>x.d===tana())||{},eile:s.garmin.paevad.find(x=>x.d===edasi(tana(),-1))||{}}}
const minut=id=>+id.slice(11,13)*60+ +id.slice(14,16);
/* Käsitsi kirja pandud trenn (nimi "Trenn") loetakse sama päeva Garmini trenni hinnanguks, kui see tehti kuni 5 tundi pärast algust. */
const hinnang=(A,t)=>A.hinnangud.find(h=>h.id===t.id)||A.hinnangud.find(h=>h.nimi==='Trenn'&&h.id.slice(0,10)===t.id.slice(0,10)&&minut(h.id)>=minut(t.id)&&minut(h.id)<=minut(t.id)+300);
const hindamata=A=>A.garmin.trennid.filter(t=>t.id.slice(0,10)>=edasi(A.tana,-1)&&t.min>=15&&!/kõndi|jalut/i.test(t.nimi)&&!hinnang(A,t)).sort((a,b)=>a.id<b.id?-1:1);
const pooleli=()=>vaade==='tana'&&((M&&(M.tunne||M.kaal!=null||M.valu||M.haige))||(T&&(T.rpe||T.keha)));

/* ---- reeglid: piirid tulevad tabelist ---- */
function otsus(m,A){const p=[],{oo,eile,piir}=A;let tase=0;const t=(n,x)=>{tase=Math.max(tase,n);p.push(x)};
 if(m.haige)t(3,'Märkisid end haigeks.');if(m.kohad.includes('Pea'))t(3,'Märkisid pea.');
 if(oo.rhr!=null&&oo.rhr>=piir.rhr)t(2,`Puhkepulss on ${oo.rhr}, piir on ${piir.rhr}.`);
 if(oo.uni!=null&&oo.uni<piir.uni){if(eile.uni!=null&&eile.uni<piir.uni)t(2,`Kaks ööd järjest alla ${k1(piir.uni)} tunni und.`);else t(1,'Öö jäi lühikeseks.')}
 if(oo.hrv!=null&&oo.hrv<piir.hrv)t(1,`HRV on ${oo.hrv}, alla ${piir.hrv}.`);if(m.tunne<=2)t(1,'Enesetunne on '+TUNNE[m.tunne-1]+'.');
 const muu=m.kohad.filter(x=>x!=='Pea');if(muu.length)t(1,'Valutab: '+muu.join(', ').toLowerCase()+'.');
 const on=[oo.uni!=null&&'uni',oo.hrv!=null&&'HRV',oo.rhr!=null&&'puhkepulss'].filter(Boolean);
 let miks=p.join(' ');if(!p.length)miks=on.length?`Korras on ${[...on,'enesetunne'].join(', ')}.`:'Enesetunne on korras.';if(oo.uni==null)miks+=' Öö uneandmeid Garminist ei ole, otsus on ilma nendeta.';
 return {tase,pealk:['Tee kava järgi','Tee kergemalt','Ainult kerge päev','Täna ära treeni'][tase],miks}}
const valuJutt=k=>!k.length?'':k.includes('Pea')?'Löök pähe: sparringut ega trenni ei tee enne, kui arst on lubanud. Peavalu, pearingluse, iivelduse või segaduse korral mine kohe arsti juurde, ohu korral helista 112.':'Jäta vahele kõik, mis valu teeb, ja ütle treenerile enne trenni. Terav valu, turse või paar päeva kestev valu: lase arstil vaadata.';
function joonel(j,d){if(!j.length||d<j[0][0])return null;for(let i=1;i<j.length;i++)if(d<=j[i][0])return j[i-1][1]+(j[i][1]-j[i-1][1])*vahe(j[i-1][0],d)/(vahe(j[i-1][0],j[i][0])||1);return null}
function kaaluJutt(A){const v=(a,b)=>A.hommikud.filter(h=>h.kaal!=null&&h.d>=edasi(A.tana,a)&&h.d<=edasi(A.tana,b)).map(h=>h.kaal),n=v(-6,0),q=v(-13,-7),siht=joonel(A.joon,A.tana);
 if(A.joon.length&&siht==null&&A.tana>A.joon[0][0])return 'Kaalu viimane osa käib treeneri kava järgi. Äpp siin nõu ei anna.';
 if(n.length<3)return `Viimase 7 päeva kohta on ${n.length} kaalumist. Võrdluseks on vaja vähemalt 3.`;
 const a=kesk(n),b=q.length>=3?kesk(q):null,alg=`Nädala keskmine on ${k1(a)} kg`+(b?`, eelmisel nädalal ${k1(b)} kg`:'')+(siht?`. Joon on täna ${k1(siht)} kg.`:'.');
 if(b&&b-a>1)return alg+' Langus on üle 1 kg nädalas. Räägi treeneriga, enne kui edasi langetad.';if(!siht)return alg;
 return alg+(Math.abs(a-siht)<=.5?' Oled graafikus.':a>siht?' Oled joonest üleval. Arutage treeneriga, kas midagi muuta.':' Oled joonest all. Ära langeta kiiremini.')}
function toit(A){const t=A.toit.filter(x=>x.d===A.tana),s=t.reduce((a,x)=>({k:a.k+x.k,v:a.v+x.v,s:a.s+x.s,r:a.r+x.r}),{k:0,v:0,s:0,r:0});for(const k in s)s[k]=Math.round(s[k]);return {t,s,k:A.siht.kcal-s.k,v:A.siht.valk-s.v,makro:!t.length||t.some(x=>x.v||x.s||x.r)}}
function soovita(vk,kc){const o=[];for(const [l,vaja] of [[TOIDUD,()=>vk>12],[LISA,()=>vk<=12&&kc>120]])for(const x of l)if(vaja()&&kc>=x.k-40&&o.length<5){o.push(x);vk-=x.v;kc-=x.k}return o}

/* ---- vaated ---- */
const kohad=(a,nimi)=>`<div class="rida" role="group" aria-label="Kus valutab">${KOHT.map(x=>`<button class="nupp" data-${nimi}="${x}" aria-pressed="${a.includes(x)}">${x}</button>`).join('')}</div>`;
const num=(x,f=String)=>x==null?'–':f(x);
const garminKast=A=>`<section><h2>Öö Garminist</h2><div class="garmin"><div><b>${num(A.oo.uni,x=>k1(x)+' h')}</b><span>uni</span></div><div><b>${num(A.oo.hrv)}</b><span>HRV</span></div><div><b>${num(A.oo.rhr)}</b><span>puhkepulss</span></div></div><p class="vaik">${A.oo.uni==null?'Öö andmed ei ole veel kohal. Ava telefonis Garmin Connect, et kell sünkrooniks. Siia jõuavad need hiljem ise.':''} ${A.garmin.aeg?`Garminist uuendatud ${lyh(A.garmin.aeg.slice(0,10))} kell ${e(A.garmin.aeg.slice(11,16).replace(':','.'))}.`:'Garmini tabel ei vasta praegu.'}</p></section>`;
function hommikVorm(A){const v=[...A.hommikud].reverse().find(x=>x.kaal!=null),kg=M.kaal!=null?M.kaal:v&&v.kaal;return `<section><h2>Kuidas enesetunne on?</h2>
<div class="viis" role="group" aria-label="Enesetunne">${TUNNE.map((t,i)=>`<button data-tunne="${i+1}" aria-pressed="${M.tunne===i+1}">${i+1}<small>${t}</small></button>`).join('')}</div>
<h3>Kaal</h3><div class="kaal"><button class="nupp" data-kg="-0.1" aria-label="0,1 kg vähem">−</button><input id="kg" inputmode="decimal" autocomplete="off" aria-label="Kaal kilogrammides" class="${M.kaal==null?'vana':''}" value="${kg?k1(kg):''}"><button class="nupp" data-kg="0.1" aria-label="0,1 kg rohkem">+</button></div>
<p class="vaik" id="kgjutt">${M.kaal==null?'Hall number on eelmine kaal. Kui sa seda ei puutu, tänast kaalu kirja ei lähe.':'See kaal läheb tänase alla kirja.'}</p>
<div class="rida">${M.kaal==null&&kg?'<button class="nupp" data-sama>Sama mis eelmine</button>':''}<button class="nupp" data-valu aria-pressed="${M.valu}">Midagi valutab</button><button class="nupp" data-haige aria-pressed="${M.haige}">Olen haige</button></div>${M.valu?kohad(M.kohad,'mk'):''}
<button class="pea" id="salvh" ${M.tunne&&(!M.valu||M.kohad.length)?'':'disabled'}>${!M.tunne?'Vali enesetunne':M.valu&&!M.kohad.length?'Vali, kus valutab':'Salvesta'}</button></section>`}
function trennVorm(){const t=T.t;return `<section><div><h2>Kui raske trenn oli?</h2><p class="vaik">${t.kasitsi?'Garminist ei ole seda trenni veel tulnud, hinnang salvestub ikka.':`${t.id.slice(0,10)===tana()?'':'Eile, '}${e(t.nimi)} ${t.id.slice(11).replace(':','.')}, ${t.min} min${t.pulss?`, keskmine pulss ${t.pulss}`:''}.`}</p></div>
<div class="viis" role="group" aria-label="Raskus 1 kuni 10">${[...Array(10)].map((_,i)=>`<button data-rpe="${i+1}" aria-pressed="${T.rpe===i+1}">${i+1}${({0:'<small>kerge</small>',4:'<small>paras</small>',9:'<small>täiega</small>'})[i]||''}</button>`).join('')}</div>
<h3>Keha pärast trenni</h3><div class="rida">${['Hea','Väsinud','Valus'].map(x=>`<button class="nupp" data-keha="${x}" aria-pressed="${T.keha===x}">${x}</button>`).join('')}</div>
${T.keha==='Valus'?kohad(T.kohad,'tk'):''}<button class="pea" id="salvt" ${T.rpe&&T.keha&&(T.keha!=='Valus'||T.kohad.length)?'':'disabled'}>${!T.rpe?'Vali raskus':!T.keha?'Vali, kuidas keha on':T.keha==='Valus'&&!T.kohad.length?'Vali, kus valutab':'Salvesta'}</button>${t.kasitsi||muuda?'<button class="link" data-loobu>Loobu</button>':''}</section>`}
const trennJutt=x=>[x.rpe>=8?'Raske trenn. Täna rohkem tempot ei lisa ja mine õigel ajal magama.':x.rpe<=3?'Kerge trenn.':'Raskus jäi keskele.',valuJutt(x.kohad)].filter(Boolean).join(' ');
function kavaKast(A,d,tase,pealk){const k=A.kava.filter(x=>x.d===d);return `<section><h2>${pealk}</h2>${k.length?`<ul>${k.map(i=>`<li><b>${e(i.n)}</b><span class="vaik">${e([i.t,i.j].filter(Boolean).join('. '))}${i.v?' Soovi korral.':''}</span>${tase?`<span class="m"> ${tase===3?'Täna ära tee.':tase===2?(i.o||i.v?'Jäta täna ära.':'Ainult rahulikult, ilma tempota.'):(i.o||i.v?'Võid ära jätta.':i.r?'Tee tehniliselt, ilma täistempota.':'Hoia tagasi.')}</span>`:''}</li>`).join('')}</ul>`:'<p>Trenni ei ole, puhkepäev.</p>'}</section>`}
function tanaVaade(A){let o='';const h=A.hommikud.find(x=>x.d===A.tana),uus=hindamata(A);
 if(muuda.startsWith('t')&&T)o+=trennVorm();
 else if(uus.length){if(!T||T.t.id!==uus[0].id)T={t:uus[0],rpe:0,keha:'',kohad:[]};o+=trennVorm()}else T=null;
 if(!h||muuda==='h'){if(!M)M=h?{...h,kohad:[...h.kohad],valu:!!h.kohad.length}:{tunne:0,kaal:null,valu:false,kohad:[],haige:false};const v=hommikVorm(A);o=new Date().getHours()<14&&!muuda.startsWith('t')?v+o:o+v;return o+(h?'':garminKast(A))}
 const d=otsus(h,A),v=valuJutt(h.kohad);
 o+=`<section class="otsus ${d.tase>1?'hoia':''}"><h2>${d.pealk}</h2><p>${d.miks}${v?' '+v:''}${h.haige?' Puhka. Palaviku korral küsi arstilt, millal tagasi tulla.':''}</p><button class="link" data-muuda="h">Muuda hommikut</button></section>`;
 for(const x of A.hinnangud.filter(x=>x.id.slice(0,10)===A.tana).sort((a,b)=>a.id<b.id?-1:1))o+=`<section><h2>${e(x.nimi)}: ${x.rpe}/10, ${x.keha.toLowerCase()}</h2><p>${trennJutt(x)}</p><button class="link" data-muuda="t${e(x.id)}">Muuda</button></section>`;
 o+=kavaKast(A,A.tana,d.tase,'Tänane kava');if(!uus.length&&!T)o+='<button class="nupp lai" data-kasitsi>Pane trenn käsitsi kirja</button>';
 const p=toit(A);if(p.t.length)o+=`<section><h2>Söögist on puudu</h2><p class="suur">${p.makro?`${Math.max(0,p.v)} g valku`:`${Math.max(0,p.k)} kcal`}</p>${p.makro?`<p class="vaik">ja ${Math.max(0,p.k)} kcal päeva sihist.</p>`:''}<button class="link" data-v="sook">Mida süüa?</button></section>`;
 if(h.kaal!=null)o+=`<section><h2>Kaal ${k1(h.kaal)} kg</h2><p>${kaaluJutt(A)}</p></section>`;
 o+=garminKast(A)+kavaKast(A,edasi(A.tana,1),0,'Homme');
 if(A.push&&'PushManager' in window)o+=`<section><h2>Meeldetuletus</h2><p>${A.teavitus&&siinPush?'Sees. Hommikul kella 8 ja 9 vahel, kui enesetunne on kirjas puudu, ja õhtul kella 20 ja 21 vahel, kui trenn on hindamata.':'Telefon tuletab hommikul enesetunnet ja õhtul hindamata trenni meelde.'}</p><button class="${A.teavitus&&siinPush?'link':'pea'}" data-push>${A.teavitus&&siinPush?'Lülita välja':'Lülita sisse'}</button></section>`;
 return o}
const paar=A=>'lifedashboard://pair#v=1&url='+encodeURIComponent(API+'?t='+A.toiduVoti)+'&secret='+A.toiduVoti.slice(0,20)+'&name=P%C3%A4evalogi&sources=health_connect';
const abiSeis=A=>{const m=A.abi||'',mis=m.slice(17),kell=m?`${lyh(m.slice(0,10))} kell ${m.slice(11,16).replace(':','.')}`:'';return `<section><h2>${!m?'Abiäpp ei ole veel ühenduses':mis==='tühi'?'Abiäpp saadab, aga söök puudub':'Abiäpp on ühendatud'}</h2><p>${!m?'Life Dashboardist ei ole siia midagi jõudnud. Tee allpool olevad sammud.':`Viimane märk tuli ${kell}. ${A.toituOlnud?'':'Sööki ei ole veel tulnud. Kontrolli, et MyFitnessPalis on Health Connect ühendatud ja Life Dashboardis on What to send all Nutrition sees. Siis logi üks söök ja vajuta Life Dashboardis Sync Now.'}`}</p><button class="nupp lai" data-uuenda>Kontrolli uuesti</button></section>`};
const juhend=A=>abiSeis(A)+`<section><h2>${A.toituOlnud?'Ühenda uuesti':'Ühenda MyFitnessPal'}</h2><p>Seda on vaja teha üks kord, kulub umbes 5 minutit. Tasuta MyFitnessPalist piisab.</p><ol>
<li><b>MyFitnessPalis</b> ava Rohkem (More), siis Apps & Devices, otsi Health Connect, vajuta Connect ja luba kõik.</li>
<li><b>Laadi abiäpp Life Dashboard.</b> Fail app-release.apk laaditakse kohe alla. Ava see teatest või kaustast Allalaadimised. Kui telefon küsib, luba Chrome'il äppe paigaldada. Google Plays maksab sama äpp raha, siin on see tasuta.<a class="pea" href="https://github.com/owen282000/life-dashboard-companion-app/releases/latest/download/app-release.apk" target="_blank" rel="noopener">Laadi alla</a></li>
<li><b>Ühenda abiäpp siia.</b> Kui see on paigaldatud, vajuta nuppu ja siis Pair.<a class="pea" href="${e(paar(A))}">Ühenda</a></li>
<li><b>Abiäpis</b> vali Health all What to send ainult <b>Nutrition</b>, vajuta Grant ja luba ka taustal lugemine. Siis Sync Now.</li></ol></section>`;
function sookVaade(A){const p=toit(A),s=p.s,ohtu=new Date().getHours()>=19;if(!A.toituOlnud)return juhend(A);
 const abi=`<section><details><summary>MyFitnessPali ühendus</summary><p>Viimane söök jõudis kohale ${A.toit.length?lyh(A.toit.map(x=>x.d).sort().pop()):'üle nädala tagasi'}. Kui söögid ei tule, ava abiäpp ja vajuta Sync Now.</p><button class="link" data-juhend>Näita ühendamise samme</button></details></section>`;
 if(muuda==='j')return juhend(A);
 if(!p.t.length)return `<section><h2>Täna ei ole veel midagi kirjas</h2><p>Logi söök MyFitnessPalis nagu tavaliselt, siia jõuab see ise umbes veerand tunniga.</p><p class="vaik">Päeva siht: ${A.siht.kcal} kcal, valku vähemalt ${A.siht.valk} g, rasva kuni ${A.siht.rasv} g.</p></section>`+abi;
 const r=(n,x,y,u)=>`<div class="riba"><p><span>${n}</span><b>${x} / ${y} ${u}</b></p><i><u style="width:${Math.min(100,x/y*100)}%"></u></i></div>`,so=p.makro?soovita(p.v,p.k):[],raske=A.kava.some(x=>x.d===A.tana&&x.r);
 return `<section><h2>${!p.makro?`Puudu on ${Math.max(0,p.k)} kcal`:p.v>0?`Puudu on ${p.v} g valku`:'Valk on täis'}</h2>${p.makro?r('Valk, vähemalt',s.v,A.siht.valk,'g'):''}${r('Kalorid',s.k,A.siht.kcal,'kcal')}${p.makro?r('Rasv, kuni',s.r,A.siht.rasv,'g'):''}<p class="vaik">${p.makro?`Süsivesikuid ${s.s} g.${raske?' Täna on raske trenn, süsivesikuid ei kärbi.':''}`:'MyFitnessPal saatis ainult kalorid. Valku vaata sealt.'}</p></section>
${so.length?`<section><h2>${ohtu?'Täna veel':'Ülejäänud päevaks'}</h2><ul>${so.map(x=>`<li><b>${x.n}</b><span class="vaik">umbes ${x.v} g valku, ${x.k} kcal</span></li>`).join('')}</ul>${ohtu&&p.k>900?'<p>Õhtu kohta on palju puudu. Vaata enne üle, kas kõik söögid said MyFitnessPali kirja.</p>':''}</section>`:''}
<section><h2>MyFitnessPalist</h2><ul>${p.t.map(x=>`<li><b>${e(x.n)}</b><span class="vaik">${Math.round(x.k)} kcal${p.makro?`, valku ${Math.round(x.v)} g, süsivesikuid ${Math.round(x.s)} g, rasva ${Math.round(x.r)} g`:''}</span></li>`).join('')}</ul></section>`+abi}
const read=A=>[...Array(15)].map((_,i)=>{const d=edasi(A.tana,i-14),h=A.hommikud.find(x=>x.d===d),g=A.garmin.paevad.find(x=>x.d===d);return {d,kaal:h&&h.kaal!=null?h.kaal:null,uni:g&&g.uni!=null?g.uni:null,tunne:h?h.tunne:null}});
function arengVaade(A){const R=read(A),u=kesk(R.map(x=>x.uni)),T5=A.garmin.trennid.map(t=>({t,h:hinnang(A,t)})).filter(x=>x.h).sort((a,b)=>a.t.id<b.t.id?1:-1).slice(0,8);
 return `<section><h2>Kaal</h2><p>${kaaluJutt(A)}</p>${R.some(x=>x.kaal!=null)?'<figure><svg id="gkaal" role="img" aria-label="Hommikukaal kahe nädala jooksul"></svg><p class="vaik" id="jkaal" aria-live="polite">Joon on 7 päeva keskmine, täpid üksikud hommikud. Puuduta täppi.</p></figure>':''}</section>
<section><h2>Uni</h2>${u?`<p>Kahe nädala keskmine on ${k1(u)} tundi, ${R.filter(x=>x.uni!=null).length} öö pealt.</p><figure><svg id="guni" role="img" aria-label="Uni tundides kahe nädala jooksul"></svg><p class="vaik" id="juni" aria-live="polite">Katkendjoon on ${k1(A.piir.uni)} tundi. Puuduta tulpa.</p></figure>`:'<p>Uneandmeid ei ole. Kanna kella ka öösel.</p>'}</section>
<section><h2>Trenn ja tunne</h2>${T5.length?`<table><tr><th>Trenn</th><th>Sinu hinnang</th><th>Koormus</th></tr>${T5.map(x=>`<tr><td>${lyh(x.t.id.slice(0,10))} ${e(x.t.nimi)}</td><td>${x.h.rpe}/10</td><td>${num(x.t.koormus)}</td></tr>`).join('')}</table>`:'<p>Pärast esimest hinnatud trenni on siin kõrvuti sinu hinnang ja Garmini koormus.</p>'}<p class="vaik">Kui sama koormus hakkab raskem tunduma, võib taastumine maha jääda.</p></section>
<section><details><summary>Kõik numbrid tabelina</summary><table><tr><th>Päev</th><th>Tunne</th><th>Kaal, kg</th><th>Uni, h</th></tr>${R.reverse().map(x=>`<tr><td>${lyh(x.d)}</td><td>${num(x.tunne)}</td><td>${num(x.kaal,k1)}</td><td>${num(x.uni,k1)}</td></tr>`).join('')}</table></details></section>`}
function graafik(id,R,k,piir){const g=$('#'+id);if(!g)return;const uni=k==='uni',a=R.map(x=>x[k]),W=g.clientWidth,H=170,L=34,B=22,v=a.filter(x=>x!=null),lo=uni?0:Math.floor(Math.min(...v)-.3),hi=uni?Math.max(10,Math.ceil(Math.max(...v))):Math.ceil(Math.max(...v)+.3),X=i=>L+10+(W-L-20)*i/14,Y=n=>8+(H-B-8)*(hi-n)/(hi-lo),st=uni?5:Math.ceil((hi-lo)/5);g.setAttribute('viewBox',`0 0 ${W} ${H}`);let o='';
 for(let n=lo;n<=hi;n+=st)o+=`<line x1="${L}" x2="${W}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--joon)"/><text x="${L-8}" y="${Y(n)+4}" text-anchor="end">${n}</text>`;
 for(const i of [0,7,14])o+=`<text x="${X(i)}" y="${H-3}" text-anchor="${i===14?'end':i?'middle':'start'}">${i===14?'täna':lyh(R[i].d)}</text>`;
 if(uni){const w=Math.min(18,(W-L)/15-4);a.forEach((n,i)=>{if(n!=null)o+=`<path d="M${X(i)-w/2} ${Y(0)}V${Y(n)+4}q0-4 4-4h${w-8}q4 0 4 4V${Y(0)}z" fill="var(--kuld)"/>`});o+=`<line x1="${L}" x2="${W}" y1="${Y(piir)}" y2="${Y(piir)}" stroke="var(--ink)" stroke-dasharray="5 4"/>`}
 else{const pt=a.map((_,i)=>{const q=a.slice(Math.max(0,i-6),i+1).filter(x=>x!=null);return q.length>=3?X(i)+','+Y(kesk(q)):''}).filter(Boolean);o+=`<polyline fill="none" stroke="var(--kuld)" stroke-width="2.5" stroke-linejoin="round" points="${pt.join(' ')}"/>`;a.forEach((n,i)=>{if(n!=null)o+=`<circle cx="${X(i)}" cy="${Y(n)}" r="4" fill="var(--ink)" stroke="var(--pind)" stroke-width="2"/>`})}
 g.innerHTML=o;g.onpointermove=g.onpointerdown=q=>{const i=Math.max(0,Math.min(14,Math.round((q.clientX-g.getBoundingClientRect().left-L-10)/(W-L-20)*14)));$(uni?'#juni':'#jkaal').textContent=(i===14?'Täna':lyh(R[i].d))+': '+(a[i]==null?'andmed puuduvad':k1(a[i])+(uni?' tundi':' kg'))}}
const olekuTekst=()=>viga==='levi'?(S.jrk.length?'Ühendust ei ole. Sinu kirje on telefonis alles ja läheb ise teele, kui levi tagasi on.':'Ühendust ei ole, näitan viimati saadud andmeid.'):viga==='voti'?'See link enam ei kehti. Ava äpp uuesti oma tabeli lehelt "Minu link".':teade;
function olek(){let b=$('#olek');const t=olekuTekst();if(!t){b&&b.remove();return}if(!b){b=document.createElement('section');b.id='olek';b.className='teade';b.setAttribute('role','status');$('#vaade').prepend(b)}b.innerHTML=`<p>${e(t)}</p>`}
let paevSeis=tana();
function joonista(){$('#pealk').textContent=vaade==='tana'?(new Date().getHours()<11?'Tere hommikust':'Täna'):{sook:'Söök',areng:'Areng'}[vaade];
 $('#kuup').textContent=new Intl.DateTimeFormat('et-EE',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
 document.querySelectorAll('nav button').forEach(b=>b.dataset.v===vaade?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));$('nav').hidden=!S.v;
 if(!S.v)$('#vaade').innerHTML='<section><h2>Ava äpp oma isikliku lingiga</h2><p>Link on sinu Google\'i tabelis lehel "Minu link". Selle lingita ei ole siin midagi näha.</p></section>';
 else if(!S.seis)$('#vaade').innerHTML=viga?'':'<section><p>Laen andmeid. Esimene kord võtab mõne sekundi.</p></section>';
 else{const A=andmed();$('#vaade').innerHTML=(paigaldus?'<section class="teade"><p>Pane äpp telefoni avaekraanile, siis avaneb see ühe vajutusega.</p><button class="pea" data-paigalda>Paigalda</button></section>':'')+{tana:tanaVaade,sook:sookVaade,areng:arengVaade}[vaade](A);if(vaade==='areng'){const R=read(A);graafik('gkaal',R,'kaal');graafik('guni',R,'uni',A.piir.uni)}}
 olek()}

/* ---- sisestus ---- */
const lyl=(a,x)=>a.includes(x)?a.filter(y=>y!==x):[...a,x],kgArv=()=>parseFloat($('#kg').value.replace(',','.'));
function loeKg(){if(M.kaal==null)return true;const n=kgArv();if(n>=40&&n<=200){M.kaal=Math.round(n*10)/10;return true}$('#kgjutt').textContent='Kontrolli kaalu, näiteks 81,9.';$('#kg').focus();return false}
document.addEventListener('input',x=>{if(x.target.id==='kg'){M.kaal=x.target.value.trim()===''?null:(kgArv()||0);x.target.className='';$('#kgjutt').textContent=M.kaal==null?'Kaalu täna kirja ei lähe.':'See kaal läheb tänase alla kirja.'}});
document.addEventListener('click',async x=>{const b=x.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,y=scrollY;let yles=0;
 if('v' in d){vaade=d.v;muuda='';M=T=null;yles=1}else if('tunne' in d)M.tunne=+d.tunne;
 else if('kg' in d){if(!loeKg())return;const v=M.kaal==null?kgArv():M.kaal;if(!(v>0)){$('#kg').focus();return}M.kaal=Math.round((v+ +d.kg)*10)/10}
 else if('sama' in d)M.kaal=kgArv();else if('valu' in d){M.valu=!M.valu;if(!M.valu)M.kohad=[]}else if('haige' in d)M.haige=!M.haige;else if('mk' in d)M.kohad=lyl(M.kohad,d.mk);
 else if('rpe' in d)T.rpe=+d.rpe;else if('keha' in d){T.keha=d.keha;if(d.keha!=='Valus')T.kohad=[]}else if('tk' in d)T.kohad=lyl(T.kohad,d.tk);
 else if('muuda' in d){muuda=d.muuda;M=null;if(muuda[0]==='t'){const A=andmed(),h=A.hinnangud.find(z=>z.id===muuda.slice(1)),t=A.garmin.trennid.find(z=>z.id===h.id);T={t:t||{id:h.id,nimi:h.nimi,kasitsi:true},rpe:h.rpe,keha:h.keha,kohad:[...h.kohad]}}yles=1}
 else if('kasitsi' in d){const n=new Date();T={t:{id:`${tana()} ${p2(n.getHours())}:${p2(n.getMinutes())}`,nimi:'Trenn',kasitsi:true},rpe:0,keha:'',kohad:[]};muuda='t';yles=1}
 else if('loobu' in d){T=null;muuda='';yles=1}else if('juhend' in d){muuda='j';yles=1}
 else if('uuenda' in d){b.disabled=true;b.textContent='Kontrollin';await synk();joonista();return}
 else if('paigalda' in d){const p=paigaldus;paigaldus=null;joonista();await p.prompt();return}
 else if('push' in d){b.disabled=true;await lylitaPush();return}
 else if(b.id==='salvh'){if(!loeKg())return;const o={a:'hommik',d:tana(),tunne:M.tunne,kaal:M.kaal,kohad:M.kohad,haige:M.haige};M=null;muuda='';teade='';saada(o);yles=1}
 else if(b.id==='salvt'){const o={a:'trenn',id:T.t.id,nimi:T.t.nimi,rpe:T.rpe,keha:T.keha,kohad:T.kohad};T=null;muuda='';teade='';saada(o);yles=1}else return;
 const key=[...b.attributes].find(z=>z.name.startsWith('data-'));joonista();scrollTo(0,yles?0:y);if(!yles&&key){const f=$(`#vaade [${key.name}="${CSS.escape(key.value)}"]`);if(f)f.focus({preventScroll:true})}});
async function lylitaPush(){const s=S.seis;try{const r=await navigator.serviceWorker.ready;let aadress='';
  if(s.teavitus&&siinPush)await (await r.pushManager.getSubscription())?.unsubscribe();
  else{if(await Notification.requestPermission()!=='granted')throw Error('Telefon ei luba teavitusi. Luba need Chrome\'i seadetes selle lehe juures.');aadress=(await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(s.push.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))})).endpoint}
  const {ok,...v}=await kysi({a:'teavitus',aadress});S.seis=v;siinPush=!!aadress;teade='';hoia()}catch(z){teade=/^Telefon/.test(z.message)?z.message:'Meeldetuletuse muutmine ei õnnestunud. Proovi uuesti.'}joonista();scrollTo(0,0)}
addEventListener('beforeinstallprompt',x=>{x.preventDefault();paigaldus=x;if(S.v&&!pooleli())joonista()});addEventListener('appinstalled',()=>{paigaldus=null;if(!pooleli())joonista()});
addEventListener('online',synk);document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(paevSeis!==tana()){paevSeis=tana();M=T=null;muuda='';joonista()}synk()});
let laius=innerWidth;addEventListener('resize',()=>{if(innerWidth!==laius){laius=innerWidth;if(vaade==='areng')joonista()}});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.ready.then(r=>r.pushManager?.getSubscription()).then(s=>{siinPush=!!s&&Notification.permission==='granted';if(S.seis&&!pooleli())joonista()}).catch(()=>{})}
joonista();synk();
