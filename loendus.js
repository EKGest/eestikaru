// Loeb kokku, mitu korda vajutati nuppu „Vali aeg“, WhatsAppi, e-kirja ja koostöö PDF-i linki.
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
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (/^https:\/\/cal\.com\//.test(a.href)) loe('aeg');
    else if (/^https:\/\/wa\.me\//.test(a.href)) loe('whatsapp');
    else if (/^mailto:/.test(a.href)) loe('kiri');
    else if (/koostoo[^/]*\.pdf$/.test(a.href)) loe('pdf');
  });
})();
