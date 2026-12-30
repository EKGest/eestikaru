// Loeb kokku, mitu korda lehte avati ning vajutati nuppu „Vali aeg“, WhatsAppi, e-kirja ja koostöö PDF-i linki.
// Külastused lähevad tabelisse „RGK lehe loendus“ ja Metricooli (sama päring, mille teeb nende be.js, aga ilma võõra skriptita ja ilma aadressi lisaosata).
// Küpsiseid ei kasuta, seadmesse midagi ei salvesta, külastajat ei tuvasta.
(function () {
  var AADRESS = 'https://script.google.com/macros/s/AKfycbxmDdoNJzTP_du1HiRCt5pkxVnKZoMBSNOV61sm9jdJq8m16Th26OoacjO214v3eJ0uJw/exec';
  function loe(liik) {
    if (navigator.globalPrivacyControl) return;
    try {
      fetch(AADRESS, {
        method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
        body: JSON.stringify({ koht: 'karu', liik: liik, leht: location.pathname.replace(/index\.html$/, '') })
      }).catch(function () {});
    } catch (e) {}
  }
  function kylastus() {
    if (navigator.globalPrivacyControl || navigator.webdriver || location.hostname !== 'eestikaru.ee') return;
    // Tabelisse: 'kylastus' tuldi mujalt, 'edasi' liiguti ühelt meie lehelt teisele. Värskendust ja tagasi-nuppu ei loeta, eelmist aadressi ei saadeta.
    var liikumine = (performance.getEntriesByType('navigation')[0] || {}).type;
    if (liikumine !== 'reload' && liikumine !== 'back_forward')
      loe(document.referrer.indexOf(location.origin + '/') === 0 ? 'edasi' : 'kylastus');
    var p = { hash: '76362953f516c3fd884345b4a38109b2', u: location.origin + location.pathname, bw: innerWidth, bh: innerHeight };
    if (document.referrer) p.ref = document.referrer.split(/[?#]/)[0];
    new Image().src = 'https://tracker.metricool.com/c3po.jpg?' + Object.keys(p).map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&');
  }
  kylastus();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (/^https:\/\/cal\.com\//.test(a.href)) loe('aeg');
    else if (/^https:\/\/wa\.me\//.test(a.href)) loe('whatsapp');
    else if (/^mailto:/.test(a.href)) loe('kiri');
    else if (/koostoo[^/]*\.pdf$/.test(a.href)) loe('pdf');
  });
})();
