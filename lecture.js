/* Mode lecture : par défaut le site est en consultation seule (aucun bouton de modification).
   Le propriétaire le débloque sur son appareil avec le lien privé « #debloquer=CODE ».
   Attention : c'est un réglage d'affichage, pas une sécurité. Les choix de chacun restent de toute façon
   dans son propre navigateur et ne changent jamais le site des autres. */
(function () {
  "use strict";
  var K = "alternance-data-2027:proprio", H = "46fcc08934b06dff7ce3d464f7ba87571b559108d4eddde3a4cbeb72f5ac3997";
  var racine = document.documentElement;
  function sha(t) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    });
  }
  var proprio = false;
  try { proprio = localStorage.getItem(K) === H; } catch (e) { /* stockage refusé : lecture seule */ }
  window.LECTURE = !proprio;
  if (window.LECTURE) racine.dataset.lecture = "1";
  var m = location.hash.match(/debloquer=([^&]+)/);
  if (m && window.crypto && crypto.subtle) {
    var essai = decodeURIComponent(m[1]);
    sha(essai).then(function (h) {
      try { if (h === H) localStorage.setItem(K, H); } catch (e) { /* ignoré */ }
      history.replaceState(null, "", location.pathname + location.search);
      location.reload();
    });
  } else if (/verrouiller/.test(location.hash)) {
    try { localStorage.removeItem(K); } catch (e) { /* ignoré */ }
    history.replaceState(null, "", location.pathname + location.search);
    location.reload();
  }
})();
