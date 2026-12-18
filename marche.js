/* Onglet « Marché » : observatoire du marché data à Lille, CDI et alternance.
   Données : marche-donnees.js (window.MARCHE), réécrit par le bot (jobbot.observatoire) à chaque passage.
   Graphiques en HTML/CSS (barres), avec le détail au survol et un tableau sous chaque graphique. */
(function () {
  "use strict";
  var M = window.MARCHE, racine = document.getElementById("tp-marche");
  if (!racine) return;
  if (!M) { racine.innerHTML = '<p class="mk-vide">Les données du marché arrivent au prochain passage du bot.</p>'; return; }

  var nf = new Intl.NumberFormat("fr-FR");
  function n(x) { return nf.format(Math.round(x)); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dateFr(iso) { if (!iso) return ""; var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function variation(a, b) { if (!b) return ""; var v = Math.round(100 * (a - b) / b); return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + " %"; }
  var ROLES = { analyst: "Data analyst", bi: "BI / décisionnel", analytics_eng: "Analytics engineer", data_eng: "Data engineer",
    scientist: "Data scientist / IA", dev: "Développement / cloud", data: "Data (autre)", autre: "Autre" };
  var CONTRATS = { cdi: "CDI", alternance: "Alternance", cdd: "CDD", stage: "Stage", freelance: "Freelance", inconnu: "Non précisé" };

  /* barres horizontales : lignes = [{l: libellé, v: valeur, ref: valeur de comparaison, info: texte}] */
  function barres(lignes, opts) {
    opts = opts || {};
    var max = Math.max.apply(null, lignes.map(function (x) { return Math.max(x.v, x.ref || 0); }).concat([1]));
    var h = '<div class="mk-barres">';
    lignes.forEach(function (x) {
      var titre = x.l + " : " + n(x.v) + (opts.unite || "") + (x.ref != null ? " (" + opts.refNom + " : " + n(x.ref) + ")" : "") + (x.info ? " · " + x.info : "");
      h += '<div class="mk-ligne" tabindex="0" title="' + esc(titre) + '">' +
        '<span class="mk-lib">' + esc(x.l) + '</span>' +
        '<span class="mk-piste"><span class="mk-barre" style="width:' + (100 * x.v / max).toFixed(1) + '%"></span>' +
        (x.ref != null ? '<span class="mk-repere" style="left:' + (100 * x.ref / max).toFixed(1) + '%"></span>' : "") + '</span>' +
        '<span class="mk-val">' + n(x.v) + (opts.unite || "") + (x.badge ? ' <small>' + esc(x.badge) + '</small>' : "") + '</span></div>';
    });
    return h + "</div>";
  }

  function tableau(entetes, lignes) {
    return '<details class="mk-table"><summary>Voir le tableau</summary><div class="mk-defile"><table><thead><tr>' +
      entetes.map(function (e) { return "<th>" + esc(e) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      lignes.map(function (l) { return "<tr>" + l.map(function (c, i) { return (i ? "<td>" : "<th scope=row>") + esc(c) + (i ? "</td>" : "</th>"); }).join("") + "</tr>"; }).join("") +
      "</tbody></table></div></details>";
  }

  function tuile(valeur, libelle, detail) {
    return '<div class="mk-tuile"><b>' + valeur + '</b><span>' + esc(libelle) + '</span>' + (detail ? '<small>' + detail + '</small>' : "") + "</div>";
  }

  function section(titre, intro, corps) {
    return '<section class="mk-bloc"><h3 class="mk-h3">' + esc(titre) + "</h3>" + (intro ? '<p class="mk-intro">' + intro + "</p>" : "") + corps + "</section>";
  }

  /* ---------- données dérivées ---------- */
  var bmo = M.bmo && M.bmo.annees && M.bmo.annees.length ? M.bmo : null;
  var an = bmo ? bmo.annees[0] : null, avant = bmo && bmo.annees[1] ? bmo.annees[1] : null;
  function somme(a, z, champ) { var s = 0; Object.keys(a.metiers).forEach(function (k) { s += a.metiers[k][z][champ]; }); return s; }
  var lba = M.lba && M.lba.date ? M.lba : null;
  var bot = M.bot || {};
  var zoneBot = "lille";

  /* ---------- rendu ---------- */
  function rendre() {
    var h = '<div class="mk-tete"><h2 class="mk-titre">Le marché data à Lille</h2>' +
      '<p class="mk-intro">Combien d\'entreprises recrutent sur des métiers data autour de Lille, en CDI comme en alternance, et ce qu\'elles demandent. ' +
      'Trois sources : l\'enquête officielle de France Travail sur les projets de recrutement, les offres d\'alternance en ligne sur La bonne alternance, et les offres repérées par ton bot. ' +
      '<span class="mk-maj">Mis à jour le ' + esc(dateFr(M.maj)) + ".</span></p></div>";

    /* chiffres clés */
    var t = "";
    if (an) {
      var p = somme(an, "lille", "projets"), d = somme(an, "lille", "difficiles"), p0 = avant ? somme(avant, "lille", "projets") : 0;
      t += tuile(n(p), "projets de recrutement data / informatique en " + an.annee, avant ? variation(p, p0) + " par rapport à " + avant.annee : "");
      t += tuile(pct(d, p) + " %", "de ces projets jugés difficiles", "par les employeurs, " + an.annee);
    }
    if (lba && lba.n) t += tuile(n(lba.n), "offres d'alternance data en ligne", "à " + lba.rayon_km + " km de Lille, le " + esc(dateFr(lba.date)));
    else if (lba && lba.entreprises) t += tuile(n(lba.entreprises), "entreprises susceptibles de prendre un alternant", "à " + lba.rayon_km + " km de Lille (La bonne alternance), aucune offre data publiée ce jour");
    var sal = bot.lille && bot.lille.salaires && bot.lille.salaires.cdi;
    if (sal) t += tuile(n(sal.mediane / 1000) + " k€", "salaire médian des CDI repérés", "brut annuel, sur " + sal.n + " offres affichant un salaire");
    h += '<div class="mk-tuiles">' + t + "</div>";

    h += retenir();

    /* BMO par métier */
    if (an) {
      var codes = Object.keys(an.metiers);
      var lignes = codes.map(function (c) {
        var x = an.metiers[c].lille, r = avant && avant.metiers[c] ? avant.metiers[c].lille.projets : null;
        return { l: bmo.metiers[c].split(" (")[0], v: x.projets, ref: r, badge: x.projets ? pct(x.difficiles, x.projets) + " % difficiles" : "",
          info: x.projets ? pct(x.difficiles, x.projets) + " % jugés difficiles" : "" };
      }).sort(function (a, b) { return b.v - a.v; });
      var tousL = an.tous.lille.projets, tousF = an.tous.france.projets;
      var dataL = somme(an, "lille", "projets"), dataF = somme(an, "france", "projets");
      h += section("Qui veut recruter en " + an.annee + " ?",
        "Projets de recrutement déclarés par les employeurs de la métropole lilloise (bassins de Lille et Roubaix-Tourcoing), tous contrats confondus. " +
        (avant ? 'La barre montre ' + an.annee + ', le trait vertical ' + avant.annee + ". " : "") +
        "Les métiers data et informatique pèsent " + (100 * dataL / tousL).toFixed(1).replace(".", ",") + " % des projets à Lille, contre " +
        (100 * dataF / tousF).toFixed(1).replace(".", ",") + " % en France : Lille est un bon bassin pour ces métiers.",
        legende([["mk-c-barre", String(an.annee)]].concat(avant ? [["mk-c-repere", String(avant.annee)]] : [])) +
        barres(lignes, { refNom: avant ? String(avant.annee) : "" }) +
        tableau(["Métier (FAP)", "Projets " + an.annee, "dont difficiles", avant ? "Projets " + avant.annee : "", "Nord", "Hauts-de-France", "France"],
          codes.map(function (c) {
            var m = an.metiers[c];
            return [bmo.metiers[c], n(m.lille.projets), n(m.lille.difficiles), avant ? n(avant.metiers[c].lille.projets) : "", n(m.nord.projets), n(m.hdf.projets), n(m.france.projets)];
          })));
    }

    /* alternance en ce moment */
    if (lba) {
      var rl = Object.keys(lba.par_rome || {}).filter(function (c) { return lba.par_rome[c].offres || lba.par_rome[c].entreprises; })
        .map(function (c) { var x = lba.par_rome[c]; return { l: lba.romes[c] || c, v: x.entreprises, badge: x.offres + " offre" + (x.offres > 1 ? "s" : ""),
          info: (x.entreprises >= 150 ? "150 ou plus" : x.entreprises) + " entreprises susceptibles de recruter, " + x.offres + " offres publiées" }; })
        .sort(function (a, b) { return b.v - a.v; });
      var corps = '<p class="mk-sous">Entreprises susceptibles de recruter un alternant, par métier (et offres publiées)</p>' +
        (rl.length ? barres(rl) : '<p class="mk-vide">Rien de relevé pour l\'instant.</p>') +
        '<p class="mk-note">L\'API plafonne à 150 entreprises par métier : une barre à 150 veut dire « 150 ou plus ». ' +
        (lba.n ? "" : "Aucune offre d'alternance data n'est publiée en ce moment à " + lba.rayon_km + " km : la plupart sortent entre février et juin pour une rentrée en septembre. ") +
        'Les listes d\'entreprises sont dans l\'onglet « Candidatures spontanées ».</p>';
      var histo = (lba.historique || []).filter(function (x) { return x.offres != null; });
      if (histo.length >= 2 && histo.some(function (x) { return x.offres; })) {
        corps += '<p class="mk-sous">Offres d\'alternance en ligne, jour après jour</p>' + colonnes(histo.slice(-60).map(function (x) {
          return { l: x.date, parts: [["alternance", x.offres]] };
        }), { alternance: "Offres d'alternance" });
      }
      corps += listes([["Niveau visé", lba.diplomes], ["Villes", lba.villes], ["Employeurs", obj(lba.employeurs)]]);
      if (lba.offres && lba.offres.length) {
        corps += '<details class="mk-table"><summary>Les ' + lba.offres.length + ' offres les plus récentes</summary><ul class="mk-offres">' +
          lba.offres.map(function (o) {
            return '<li><a href="' + esc(o.url) + '" target="_blank" rel="noopener">' + esc(o.titre || "Offre") + "</a> · " + esc(o.entreprise) +
              (o.ville ? " · " + esc(o.ville) : "") + (o.diplome ? ' <small>' + esc(o.diplome) + "</small>" : "") + "</li>";
          }).join("") + "</ul></details>";
      }
      h += section("L'alternance en ce moment autour de Lille",
        "Offres d'alternance publiées sur La bonne alternance (service public, qui reprend France Travail et ses partenaires) à " + lba.rayon_km +
        " km de Lille, métier par métier, et entreprises que l'algorithme juge susceptibles de recruter un alternant sans avoir publié d'offre. Relevé du " + esc(dateFr(lba.date)) + ".",
        corps);
    }

    /* offres du bot : CDI vs alternance */
    var B = bot[zoneBot];
    if (B && B.n) {
      var c = B.contrats || {};
      var semaines = Object.keys(B.semaines || {}).map(function (s) {
        var x = B.semaines[s]; return { l: s, parts: [["cdi", x.cdi || 0], ["alternance", x.alternance || 0], ["autre", x.autre || 0]] };
      });
      var corpsB = '<div class="mk-bascule" role="group" aria-label="Ville">' +
        ["lille", "paris"].map(function (z) { return '<button type="button" class="a-chip s-filtre" data-zone="' + z + '" aria-pressed="' + (z === zoneBot) + '">' + (z === "lille" ? "Lille" : "Paris") + "</button>"; }).join("") + "</div>";
      corpsB += '<div class="mk-tuiles mk-tuiles--petit">' +
        tuile(n(B.n), "offres repérées", "depuis le " + esc(dateFr(bot.depuis))) +
        tuile(pct(c.cdi || 0, B.n) + " %", "en CDI", n(c.cdi || 0) + " offres") +
        tuile(pct(c.alternance || 0, B.n) + " %", "en alternance", n(c.alternance || 0) + " offres") +
        tuile(pct(B.senior || 0, B.n) + " %", "demandent de l'expérience", "profil confirmé ou senior") + "</div>";
      if (semaines.length) corpsB += '<p class="mk-sous">Nouvelles offres par semaine</p>' + colonnes(semaines, { cdi: "CDI", alternance: "Alternance", autre: "Autre ou non précisé" });
      corpsB += '<div class="mk-deux"><div><p class="mk-sous">Métiers</p>' + barres(Object.keys(B.roles || {}).map(function (r) { return { l: ROLES[r] || r, v: B.roles[r] }; })) + "</div>" +
        '<div><p class="mk-sous">Outils les plus demandés</p>' + barres(Object.keys(B.outils.tous || {}).slice(0, 10).map(function (o) {
          return { l: o, v: B.outils.tous[o], info: "dont " + ((B.outils.cdi || {})[o] || 0) + " en CDI, " + ((B.outils.alternance || {})[o] || 0) + " en alternance" };
        })) + "</div></div>";
      var s = B.salaires || {};
      if (s.cdi) corpsB += '<p class="mk-sous">Salaires des CDI (brut annuel, milieu de la fourchette affichée)</p>' + fourchette(s.cdi);
      corpsB += listes([["Contrats", obj(Object.keys(c).map(function (k) { return [CONTRATS[k] || k, c[k]]; }))], ["Employeurs les plus présents", obj(B.employeurs)]]);
      h += section("CDI et alternance dans les offres repérées par ton bot",
        "Toutes les offres que le bot a retenues pour toi (alertes HelloWork, Indeed, LinkedIn…, pages carrières, La bonne alternance), gardées dans sa mémoire même après leur retrait. " +
        "C'est un échantillon de ce qui est publié, pas un recensement : il montre surtout ce que demandent les annonces.", corpsB);
    }

    h += section("Sources et limites", "",
      '<ul class="mk-sources">' +
      (bmo ? "<li><b>Enquête BMO " + an.annee + "</b>, France Travail (data.gouv.fr) : intentions d'embauche déclarées par les établissements, tous contrats. Les chiffres sous secret statistique sont comptés à zéro, les totaux sont donc des minimums. Mise à jour une fois par an (avril).</li>" : "") +
      "<li><b>La bonne alternance</b> (API publique) : offres d'alternance en ligne le jour du relevé ; rayon de " + (lba ? lba.rayon_km : 30) + " km autour de Lille.</li>" +
      "<li><b>Offres repérées par le bot</b> : filtrées sur ton profil data, donc pas représentatives de tout le marché ; le contrat est lu dans l'annonce (« non précisé » sinon).</li>" +
      "<li>Les offres CDI officielles par métier (API « Offres d'emploi » de France Travail) ne sont plus ouvertes aux nouveaux comptes depuis octobre 2026.</li></ul>");
    racine.innerHTML = h;
    Array.prototype.forEach.call(racine.querySelectorAll("[data-zone]"), function (b) {
      b.addEventListener("click", function () { zoneBot = b.dataset.zone; rendre(); });
    });
  }

  function obj(paires) { var o = {}; (paires || []).forEach(function (p) { o[p[0]] = p[1]; }); return o; }

  function listes(groupes) {
    return '<div class="mk-listes">' + groupes.filter(function (g) { return g[1] && Object.keys(g[1]).length; }).map(function (g) {
      return '<div><p class="mk-sous">' + esc(g[0]) + "</p><ol>" + Object.keys(g[1]).map(function (k) {
        return "<li><span>" + esc(k) + "</span><b>" + n(g[1][k]) + "</b></li>";
      }).join("") + "</ol></div>";
    }).join("") + "</div>";
  }

  function legende(items) {
    return '<p class="mk-legende">' + items.map(function (i) { return '<span><i class="' + i[0] + '"></i>' + esc(i[1]) + "</span>"; }).join("") + "</p>";
  }

  /* colonnes empilées : [{l: date, parts: [[clé, valeur], …]}] */
  function colonnes(points, noms) {
    var max = Math.max.apply(null, points.map(function (p) { return p.parts.reduce(function (s, x) { return s + x[1]; }, 0); }).concat([1]));
    var cles = Object.keys(noms);
    var h = (cles.length > 1 ? legende(cles.map(function (k) { return ["mk-c-" + k, noms[k]]; })) : "") + '<div class="mk-colonnes" style="--nb:' + points.length + '">';
    points.forEach(function (p) {
      var total = p.parts.reduce(function (s, x) { return s + x[1]; }, 0);
      var titre = (p.l.length === 10 ? "Semaine du " + dateFr(p.l) : p.l) + " : " + p.parts.filter(function (x) { return x[1]; }).map(function (x) { return noms[x[0]] + " " + x[1]; }).join(", ");
      h += '<div class="mk-col" tabindex="0" title="' + esc(titre) + '"><span class="mk-col-n">' + (total || "") + '</span><span class="mk-pile" style="height:' + (100 * total / max).toFixed(1) + '%">' +
        p.parts.filter(function (x) { return x[1]; }).map(function (x) { return '<i class="mk-c-' + x[0] + '" style="flex:' + x[1] + '"></i>'; }).join("") +
        '</span><span class="mk-col-l">' + esc(new Date(p.l).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })) + "</span></div>";
    });
    return h + "</div>";
  }

  function fourchette(s) {
    var min = 25000, max = 80000;
    function x(v) { return Math.max(0, Math.min(100, 100 * (v - min) / (max - min))).toFixed(1) + "%"; }
    return '<div class="mk-salaire" title="' + esc("Un CDI sur deux entre " + n(s.q1) + " € et " + n(s.q3) + " €, médiane " + n(s.mediane) + " € (" + s.n + " offres)") + '">' +
      '<span class="mk-sal-piste"><span class="mk-sal-boite" style="left:' + x(s.q1) + ";width:calc(" + x(s.q3) + " - " + x(s.q1) + ')"></span><span class="mk-sal-med" style="left:' + x(s.mediane) + '"></span></span>' +
      '<span class="mk-sal-axe"><span>25 k€</span><span>50 k€</span><span>80 k€</span></span>' +
      '<p class="mk-note">Un CDI sur deux entre <b>' + n(s.q1 / 1000) + " et " + n(s.q3 / 1000) + " k€</b>, médiane <b>" + n(s.mediane / 1000) + " k€</b> (" + s.n + " offres avec salaire).</p></div>";
  }

  /* quelques phrases tirées des chiffres */
  function retenir() {
    var L = [];
    if (an && avant) {
      var p = somme(an, "lille", "projets"), p0 = somme(avant, "lille", "projets");
      var tous = an.tous.lille.projets, tous0 = avant.tous.lille.projets;
      L.push("Les projets de recrutement data / informatique à Lille passent de " + n(p0) + " en " + avant.annee + " à " + n(p) + " en " + an.annee +
        " (" + variation(p, p0) + "), une baisse plus forte que pour l'ensemble des métiers (" + variation(tous, tous0) + ") : le marché s'est resserré, il faut viser large et relancer.");
      var meilleur = Object.keys(an.metiers).map(function (c) { var x = an.metiers[c].lille; return [c, x.projets ? x.difficiles / x.projets : 0, x.projets]; })
        .filter(function (x) { return x[2] >= 50 && /^(M2X90|M2X93|L5X93|M1X80)$/.test(x[0]); }).sort(function (a, b) { return b[1] - a[1]; })[0];
      if (meilleur) L.push("Métier data où les employeurs peinent le plus à recruter : <b>" + esc(bmo.metiers[meilleur[0]].split(" (")[0]) + "</b> (" + Math.round(100 * meilleur[1]) + " % de projets difficiles) : moins de concurrence pour un candidat.");
    }
    var B = bot.lille;
    if (B && B.n) {
      var c = B.contrats || {};
      L.push("Dans les offres repérées à Lille, " + pct(c.cdi || 0, B.n) + " % sont des CDI et " + pct(c.alternance || 0, B.n) + " % des alternances : " +
        "beaucoup d'alternances ne sont jamais publiées. Une entreprise qui recrute en CDI data prend souvent aussi des alternants (onglet « Candidatures spontanées »).");
      var o = Object.keys(B.outils.tous || {}).slice(0, 4);
      if (o.length) L.push("Outils les plus cités dans ces annonces : " + o.map(esc).join(", ") + ". À mettre en avant sur le CV s'ils font partie du bootcamp.");
    }
    if (lba && lba.n) L.push(n(lba.n) + " offres d'alternance data / informatique sont en ligne en ce moment autour de Lille sur La bonne alternance.");
    else if (lba && lba.entreprises) L.push("Aucune offre d'alternance data publiée en ce moment à " + lba.rayon_km + " km de Lille sur La bonne alternance, mais " + n(lba.entreprises) +
      " entreprises y sont repérées comme susceptibles de prendre un alternant : c'est le moment des candidatures spontanées, avant la vague d'offres du printemps.");
    return L.length ? '<section class="mk-bloc mk-retenir"><h3 class="mk-h3">À retenir</h3><ul>' + L.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></section>" : "";
  }

  rendre();
})();
