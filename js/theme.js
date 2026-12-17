/* Sayfa çizilmeden ÖNCE tema ve dil tercihini uygular (yanıp sönmeyi önler).
   Sadece izin verilen değerler kabul edilir; başka bir şey saklanmışsa yok sayılır. */
(function () {
  'use strict';
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    var lang = localStorage.getItem('lang');
    if (lang === 'tr' || lang === 'en') {
      document.documentElement.setAttribute('lang', lang);
    }
  } catch (e) { /* depolama kapalıysa varsayılanlar kullanılır */ }
})();
