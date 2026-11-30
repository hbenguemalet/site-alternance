/* Onglet « Graduate programs » : programmes de jeunes diplômés (CDI dès l'entrée, souvent 12 à 24 mois
   de rotations) centrés data analysis / data engineering, partout en France.
   Liste établie à la main : les ouvertures changent chaque année (candidatures souvent de l'automne
   au printemps) ; vérifie toujours la page officielle. « postulé » reste sur l'appareil. */
(function () {
  "use strict";
  var CLE = "alternance-data-2027:graduates";
  var G = [
    { id: "bnp", n: "BNP Paribas", v: "Paris", s: "Banque / assurance", p: "Data engineering", q: "Tech Graduate Program (CIB ITO) : parcours de 18 mois en CDI, dont des postes data scientist et data.", url: "https://group.bnpparibas/en/news/bnp-paribas-graduate-programs-france" },
    { id: "sg", n: "Société Générale", v: "Paris / La Défense", s: "Banque / assurance", p: "Data & IA", q: "Programmes jeunes diplômés (IT, risques, data) avec rotations.", url: "https://careers.societegenerale.com" },
    { id: "ca", n: "Crédit Agricole S.A.", v: "Montrouge", s: "Banque / assurance", p: "Data analysis", q: "Programmes jeunes diplômés dans les métiers data, risques et IT du groupe.", url: "https://groupecreditagricole.jobs" },
    { id: "axa", n: "AXA", v: "Paris", s: "Banque / assurance", p: "Data analysis", q: "AXA Global Graduate Program : rotations, dont des postes data et actuariat.", url: "https://www.axa.com/en/careers" },
    { id: "natixis", n: "Natixis", v: "Paris", s: "Banque / assurance", p: "Data engineering", q: "Programmes jeunes diplômés en banque d'investissement et IT / data.", url: "https://recrutement.natixis.com" },
    { id: "engie", n: "ENGIE", v: "La Garenne-Colombes", s: "Énergie", p: "Data engineering", q: "Young Graduate Program : postes data engineer / GenAI en CDI.", url: "https://careers.engie.com" },
    { id: "edf", n: "EDF", v: "Paris / Saclay", s: "Énergie", p: "Data analysis", q: "Parcours jeunes diplômés dont data et numérique.", url: "https://www.edf.fr/edf-recrute" },
    { id: "total", n: "TotalEnergies", v: "Paris La Défense", s: "Énergie", p: "Data engineering", q: "Programmes jeunes diplômés digital / data.", url: "https://careers.totalenergies.com" },
    { id: "schneider", n: "Schneider Electric", v: "Rueil-Malmaison", s: "Industrie", p: "Data engineering", q: "Programme graduate avec des parcours data et digital.", url: "https://careers.se.com" },
    { id: "airbus", n: "Airbus", v: "Toulouse", s: "Industrie", p: "Data analysis", q: "Programmes jeunes diplômés, dont data et ingénierie numérique.", url: "https://www.airbus.com/en/careers" },
    { id: "volvo", n: "Volvo Group", v: "Saint-Priest (Lyon)", s: "Industrie", p: "Data analysis", q: "Engineering Graduate Program : poste data analyst, CDI dès le départ, diplômé depuis moins de 18 mois.", url: "https://www.volvogroup.com/en/careers" },
    { id: "michelin", n: "Michelin", v: "Clermont-Ferrand", s: "Industrie", p: "Data engineering", q: "Parcours jeunes diplômés dont data science et digital.", url: "https://www.michelin.com/emplois" },
    { id: "renault", n: "Renault Group", v: "Boulogne-Billancourt", s: "Industrie", p: "Data engineering", q: "Programmes jeunes diplômés tech et data.", url: "https://group.renault.com/talents" },
    { id: "thales", n: "Thales", v: "Paris / Toulouse", s: "Industrie", p: "Data & IA", q: "Programmes jeunes diplômés dont data et intelligence artificielle.", url: "https://careers.thalesgroup.com" },
    { id: "loreal", n: "L'Oréal", v: "Clichy", s: "Retail / conso", p: "Data analysis", q: "Programmes France par fonction, dont IT-Tech et data.", url: "https://careers.loreal.com/fr_FR/content/FranceGradOpp" },
    { id: "lvmh", n: "LVMH", v: "Paris", s: "Retail / conso", p: "Data analysis", q: "Programmes jeunes diplômés dans les maisons (digital, CRM, data).", url: "https://www.lvmh.fr/talents" },
    { id: "carrefour", n: "Carrefour", v: "Massy", s: "Retail / conso", p: "Data analysis", q: "Parcours jeunes diplômés data et e-commerce.", url: "https://www.carrefour.com/fr/groupe/carrieres" },
    { id: "decathlon", n: "Decathlon", v: "Villeneuve-d'Ascq", s: "Retail / conso", p: "Data engineering", q: "Parcours jeunes diplômés tech et data au siège lillois.", url: "https://joinus.decathlon.fr" },
    { id: "puig", n: "Puig", v: "Paris (à vérifier)", s: "Retail / conso", p: "Data analysis", q: "Data & Analytics Graduate Program.", url: "https://careers.puig.com/fr/opportunity/30466" },
    { id: "picnic", n: "Picnic", v: "Paris", s: "Retail / conso", p: "Data analysis", q: "Analytics Future Leaders Graduate Program, en CDI.", url: "https://jobs.picnic.app" },
    { id: "orange", n: "Orange", v: "Châtillon / Paris", s: "Télécoms / tech", p: "Data engineering", q: "Programmes jeunes diplômés data et IA.", url: "https://jobs.orange.com" },
    { id: "capgemini", n: "Capgemini", v: "France entière", s: "ESN · Conseil", p: "Data engineering", q: "Graduate programs dans le conseil et la data, plusieurs villes.", url: "https://www.capgemini.com/fr-fr/carrieres" },
    { id: "sopra", n: "Sopra Steria", v: "France entière", s: "ESN · Conseil", p: "Data engineering", q: "Parcours jeunes diplômés data / BI, plusieurs villes.", url: "https://www.soprasteria.fr/carrieres" },
    { id: "accenture", n: "Accenture", v: "Paris / Lille / Lyon", s: "ESN · Conseil", p: "Data & IA", q: "Parcours analyste data / ingénieur data pour jeunes diplômés.", url: "https://www.accenture.com/fr-fr/careers" }
  ];
  var nav = document.querySelector(".s-onglets"), main = document.querySelector(".a-main");
  if (!nav || !main) return;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function lien(c, x, h) { var a = el("a", c, x); a.href = h; a.target = "_blank"; a.rel = "noopener"; return a; }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { return {}; } }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }

  var etat = lire(), secteur = "", profil = "";
  var bouton = el("button", "s-onglet", "Graduate programs ");
  bouton.type = "button"; bouton.setAttribute("aria-pressed", "false");
  var n = el("span", "s-compte", String(G.length)); bouton.appendChild(n);
  nav.appendChild(bouton);

  var panneau = el("section", "gp"); panneau.hidden = true;
  panneau.appendChild(el("p", "gp-intro", "Programmes de jeunes diplômés (CDI dès l'entrée, rotations de 12 à 24 mois) avec des postes en data analysis ou data engineering, dans toute la France. Les candidatures ouvrent en général de l'automne au printemps pour une entrée à la rentrée : vérifie la date sur la page officielle."));
  var f1 = el("div", "gp-filtres"), f2 = el("div", "gp-filtres");
  var ul = el("ul", "gp-liste");
  panneau.appendChild(f1); panneau.appendChild(f2); panneau.appendChild(ul);
  var ref = document.getElementById("s-liste");
  main.insertBefore(panneau, ref);

  function dedoublon(k) { return G.map(function (g) { return g[k]; }).filter(function (v, i, t) { return t.indexOf(v) === i; }); }
  function pastilles(zone, tous, valeurs, set) {
    [""].concat(valeurs).forEach(function (v) {
      var b = el("button", "a-chip s-filtre", v || tous); b.type = "button"; b.setAttribute("aria-pressed", v === "");
      b.addEventListener("click", function () { set(v); zone.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); rendre(); });
      zone.appendChild(b);
    });
  }
  pastilles(f1, "Tous profils", dedoublon("p"), function (v) { profil = v; });
  pastilles(f2, "Tous secteurs", dedoublon("s"), function (v) { secteur = v; });

  function rendre() {
    ul.textContent = "";
    G.filter(function (g) { return (!profil || g.p === profil) && (!secteur || g.s === secteur); })
      .sort(function (a, b) { return (etat[a.id] ? 1 : 0) - (etat[b.id] ? 1 : 0); })
      .forEach(function (g) {
        var li = el("li", "gp-carte" + (etat[g.id] ? " gp-fait" : ""));
        var t = el("div", "gp-tete"); t.appendChild(el("b", "gp-nom", g.n)); t.appendChild(el("span", "a-chip", g.p)); li.appendChild(t);
        li.appendChild(el("p", "gp-lieu", g.v + " · " + g.s));
        li.appendChild(el("p", "gp-q", g.q));
        var a = el("div", "gp-actions");
        a.appendChild(lien("s-act s-act--voir", "Page officielle ↗", g.url));
        a.appendChild(lien("s-act", "Rechercher sur LinkedIn ↗", "https://www.linkedin.com/jobs/search/?keywords=" + encodeURIComponent(g.n + " graduate program data") + "&location=France"));
        var f = el("button", "s-act" + (etat[g.id] ? " s-act--oui" : ""), etat[g.id] ? "✓ Postulé le " + new Date(etat[g.id]).toLocaleDateString("fr-FR") : "J'ai postulé");
        f.type = "button";
        f.addEventListener("click", function () { if (etat[g.id]) delete etat[g.id]; else etat[g.id] = new Date().toISOString(); ecrire(etat); rendre(); });
        a.appendChild(f); li.appendChild(a); ul.appendChild(li);
      });
  }
  rendre();

  var cachables = [".s-filtres", ".s-barre", "#s-liste", "#s-plus"].map(function (s) { return document.querySelector(s); }).filter(Boolean);
  function montrer(on) {
    panneau.hidden = !on;
    cachables.forEach(function (e) { if (on) { e.dataset.gpCache = e.hidden ? "1" : ""; e.hidden = true; } else if (e.dataset.gpCache !== undefined) { e.hidden = e.dataset.gpCache === "1"; delete e.dataset.gpCache; } });
    bouton.setAttribute("aria-pressed", on);
  }
  bouton.addEventListener("click", function () {
    document.querySelectorAll(".s-onglet[data-vue]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    montrer(true);
  });
  nav.querySelectorAll(".s-onglet[data-vue]").forEach(function (b) {
    b.addEventListener("click", function () { if (!panneau.hidden) montrer(false); });
  });
  if (location.hash === "#graduate") bouton.click();
})();
