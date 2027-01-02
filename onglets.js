/* Onglets principaux : Offres · Candidatures spontanées · Graduate programs · Sites d'emploi · Marché à Lille */
(function () {
  "use strict";
  var CLE = "alternance-data-2027:onglet";
  var boutons = Array.prototype.slice.call(document.querySelectorAll(".tt-onglet"));
  if (!boutons.length) return;
  var noms = boutons.map(function (b) { return b.dataset.panneau; });
  function afficher(nom) {
    if (noms.indexOf(nom) < 0) nom = "offres";
    boutons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.panneau === nom); });
    noms.forEach(function (n) { var p = document.getElementById("tp-" + n); if (p) p.hidden = n !== nom; });
    try { localStorage.setItem(CLE, nom); } catch (e) { /* stockage refusé */ }
    if (history.replaceState) history.replaceState(null, "", "#" + nom);
  }
  boutons.forEach(function (b) { b.addEventListener("click", function () { afficher(b.dataset.panneau); scrollTo(0, 0); }); });
  var depart = location.hash.replace("#", "");
  if (!depart) { try { depart = localStorage.getItem(CLE) || ""; } catch (e) { /* ignoré */ } }
  afficher(depart);
})();
