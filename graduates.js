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
  // Compléments : [nom, ville, secteur, profil, note, site, format]
  var B = "Banque / assurance", EN = "Énergie / utilities", IN = "Industrie", RC = "Retail / conso", TT = "Tech / télécoms", ES = "ESN · Conseil", PU = "Public / institutions";
  var GP = "Graduate program", PI = "Parcours d'intégration";
  [
    ["HSBC France", "Paris", B, "Data analysis", "Graduate programme international avec postes data / risques à Paris.", "https://www.hsbc.fr", GP],
    ["Crédit Agricole CIB", "Montrouge", B, "Data engineering", "Banque de financement : programmes jeunes diplômés, IT et data.", "https://www.ca-cib.com", GP],
    ["BPCE", "Paris", B, "Data engineering", "Groupe bancaire : parcours jeunes diplômés data et IT.", "https://groupebpce.com", PI],
    ["La Banque Postale", "Paris", B, "Data analysis", "Parcours d'intégration pour jeunes diplômés, dont data et pilotage.", "https://www.labanquepostale.com", PI],
    ["Crédit Mutuel Arkéa", "Brest / Le Relecq-Kerhuon", B, "Data engineering", "Groupe breton, parcours jeunes diplômés data et IT.", "https://www.arkea.com", PI],
    ["Amundi", "Paris", B, "Data analysis", "Gestion d'actifs : data et pilotage, programme jeunes diplômés.", "https://www.amundi.com", GP],
    ["CNP Assurances", "Paris", B, "Data analysis", "Assurance : données clients et actuariat, parcours d'intégration.", "https://www.cnp.fr", PI],
    ["Allianz France", "Paris La Défense", B, "Data analysis", "Programmes jeunes diplômés, dont data et analytics.", "https://www.allianz.fr", GP],
    ["Generali France", "Paris", B, "Data analysis", "Parcours d'intégration de jeunes diplômés, dont data.", "https://www.generali.fr", PI],
    ["Covéa", "Paris / Le Mans", B, "Data analysis", "Groupe d'assurance mutualiste : parcours jeunes diplômés data.", "https://www.covea.eu", PI],
    ["Groupama", "Paris / régions", B, "Data analysis", "Assurance : parcours d'intégration, postes data en régions.", "https://www.groupama.com", PI],
    ["AG2R La Mondiale", "Paris / Lille", B, "Data analysis", "Protection sociale : parcours jeunes diplômés, site à Lille.", "https://www.ag2rlamondiale.fr", PI],
    ["Allianz Trade", "Paris", B, "Data analysis", "Assurance-crédit : risque et analytics, programme graduate.", "https://www.allianz-trade.fr", GP],
    ["Enedis", "Paris La Défense", EN, "Data engineering", "Gestion du réseau électrique : données de compteurs Linky, parcours d'intégration.", "https://www.enedis.fr", PI],
    ["RTE", "Paris La Défense", EN, "Data analysis", "Réseau de transport d'électricité : données et prévision, parcours jeunes diplômés.", "https://www.rte-france.com", PI],
    ["GRTgaz", "Paris / Lyon", EN, "Data engineering", "Réseau de gaz : données industrielles, parcours jeunes diplômés.", "https://www.grtgaz.com", PI],
    ["Veolia", "Paris / Aubervilliers", EN, "Data analysis", "Eau et déchets : programme graduate et postes data.", "https://www.veolia.com", GP],
    ["Air Liquide", "Paris", EN, "Data engineering", "Gaz industriels : programmes jeunes diplômés, dont data et digital.", "https://www.airliquide.com", GP],
    ["Orano", "Paris / Beaumont-Hague", EN, "Data analysis", "Nucléaire : postes data analyst en alternance et en jeune diplômé.", "https://www.orano.group", PI],
    ["Framatome", "Paris La Défense", EN, "Data analysis", "Ingénierie nucléaire : parcours d'intégration jeunes diplômés.", "https://www.framatome.com", PI],
    ["Safran", "Paris / Île-de-France", IN, "Data engineering", "Aéronautique : programmes jeunes diplômés, data et IA.", "https://www.safran-group.com", GP],
    ["Dassault Systèmes", "Vélizy-Villacoublay", IN, "Data engineering", "Logiciels 3D : parcours jeunes diplômés R&D et data.", "https://www.3ds.com", PI],
    ["Naval Group", "Paris / Lorient / Toulon", IN, "Data analysis", "Défense navale : parcours d'intégration jeunes ingénieurs.", "https://www.naval-group.com", PI],
    ["Alstom", "Saint-Ouen", IN, "Data analysis", "Ferroviaire : programme graduate, postes data et digital.", "https://www.alstom.com", GP],
    ["Valeo", "Paris / régions", IN, "Data engineering", "Équipementier auto : parcours jeunes diplômés data et IT.", "https://www.valeo.com", PI],
    ["Stellantis", "Poissy / Vélizy", IN, "Data engineering", "Constructeur auto : programmes graduate tech et data.", "https://www.stellantis.com", GP],
    ["Legrand", "Limoges", IN, "Data analysis", "Équipement électrique : parcours d'intégration jeunes diplômés.", "https://www.legrand.com", PI],
    ["Saint-Gobain", "Courbevoie", IN, "Data analysis", "Matériaux : programme graduate avec parcours digital et data.", "https://www.saint-gobain.com", GP],
    ["Vinci", "Rueil-Malmaison", IN, "Data analysis", "BTP et concessions : parcours d'intégration, postes data.", "https://www.vinci.com", PI],
    ["Bouygues", "Paris", IN, "Data analysis", "Groupe diversifié : parcours jeunes diplômés data et numérique.", "https://www.bouygues.com", PI],
    ["Sanofi", "Paris / Gentilly / Lyon", IN, "Data analysis", "Santé : Digital & Data, programme graduate en France.", "https://www.sanofi.com/fr", GP],
    ["Servier", "Suresnes", IN, "Data analysis", "Pharma : data et biostatistiques, parcours d'intégration.", "https://servier.com", PI],
    ["Pierre Fabre", "Toulouse / Castres", IN, "Data analysis", "Santé et dermo-cosmétique : parcours jeunes diplômés.", "https://www.pierre-fabre.com", PI],
    ["SNCF", "Saint-Denis / France entière", IN, "Data engineering", "Mobilité : données voyageurs et maintenance, parcours d'intégration.", "https://www.sncf.com", PI],
    ["RATP", "Paris", IN, "Data analysis", "Transports franciliens : parcours jeunes diplômés data.", "https://www.ratp.fr", PI],
    ["Air France-KLM", "Roissy", IN, "Data analysis", "Aérien : revenue management et data, programmes jeunes diplômés.", "https://www.airfranceklm.com", GP],
    ["Danone", "Paris / Rueil", RC, "Data analysis", "Agro-alimentaire : programmes jeunes diplômés (Danone Graduate / Talent).", "https://www.danone.com", GP],
    ["Nestlé France", "Issy-les-Moulineaux", RC, "Data analysis", "Agro-alimentaire : Nestlé Graduate Programme, dont supply chain et data.", "https://www.nestle.fr", GP],
    ["Unilever France", "Rungis", RC, "Data analysis", "Biens de grande consommation : Future Leaders Programme.", "https://www.unilever.fr", GP],
    ["Procter & Gamble France", "Paris", RC, "Data analysis", "Conso : programme jeunes diplômés, dont analytics.", "https://www.pgcareers.com", GP],
    ["Pernod Ricard", "Paris", RC, "Data analysis", "Spiritueux : programme graduate, parcours data / digital.", "https://www.pernod-ricard.com", GP],
    ["Kering", "Paris", RC, "Data analysis", "Luxe : parcours jeunes diplômés, dont data et CRM.", "https://www.kering.com", GP],
    ["Lactalis", "Laval / Paris", RC, "Data analysis", "Produits laitiers : parcours jeunes diplômés supply chain et data.", "https://www.lactalis.fr", PI],
    ["Auchan", "Croix (Lille)", RC, "Data analysis", "Distribution : parcours d'intégration jeunes diplômés, siège à Lille.", "https://www.auchan-recrute.fr", PI],
    ["Leroy Merlin", "Lesquin (Lille)", RC, "Data engineering", "Bricolage : parcours jeunes diplômés data et IT, siège à Lille.", "https://recrutement.leroymerlin.fr", PI],
    ["Fnac Darty", "Ivry-sur-Seine", RC, "Data analysis", "Distribution : parcours d'intégration data et CRM.", "https://www.fnacdarty.com", PI],
    ["Cdiscount", "Bordeaux", RC, "Data engineering", "E-commerce : parcours jeunes diplômés data, siège à Bordeaux.", "https://www.cdiscount.com", PI],
    ["Sodexo", "Issy-les-Moulineaux", RC, "Data analysis", "Services : Sodexo Graduate Programme.", "https://fr.sodexo.com", GP],
    ["Accor", "Issy-les-Moulineaux", RC, "Data analysis", "Hôtellerie : parcours jeunes diplômés, dont data et revenue.", "https://group.accor.com", PI],
    ["Publicis Groupe", "Paris", TT, "Data analysis", "Communication : Publicis Sapient / Epsilon, postes data et analytics.", "https://www.publicisgroupe.com", PI],
    ["Canal+", "Issy-les-Moulineaux", TT, "Data analysis", "Médias : données d'audience et abonnés, parcours jeunes diplômés.", "https://www.groupecanalplus.com", PI],
    ["TF1", "Boulogne-Billancourt", TT, "Data analysis", "Médias : data et audience, parcours jeunes diplômés.", "https://www.groupe-tf1.fr", PI],
    ["Ubisoft", "Montreuil / Paris", TT, "Data analysis", "Jeu vidéo : analytics joueurs, programmes jeunes diplômés.", "https://www.ubisoft.com/fr-fr/company/careers", PI],
    ["Criteo", "Paris", TT, "Data engineering", "Adtech : data engineering à grande échelle, postes juniors.", "https://careers.criteo.com", PI],
    ["Doctolib", "Paris", TT, "Data analysis", "Santé numérique : équipes data, parcours juniors.", "https://careers.doctolib.fr", PI],
    ["Datadog", "Paris", TT, "Data engineering", "Observabilité : ingénierie data, postes new grad à Paris.", "https://careers.datadoghq.com", GP],
    ["Dataiku", "Paris", TT, "Data & IA", "Plateforme data : postes data juniors et programmes d'accueil.", "https://www.dataiku.com/careers", PI],
    ["Mirakl", "Paris / Bordeaux", TT, "Data analysis", "Marketplaces : équipe data analytics, postes juniors.", "https://www.mirakl.com/careers", PI],
    ["Microsoft France", "Issy-les-Moulineaux", TT, "Data & IA", "University hiring : postes data et cloud pour jeunes diplômés.", "https://careers.microsoft.com", GP],
    ["Amazon France", "Clichy / Paris", TT, "Data engineering", "University Graduate : business intelligence engineer et data engineer.", "https://www.amazon.jobs", GP],
    ["IBM France", "Bois-Colombes", TT, "Data & IA", "Programme jeunes diplômés data, IA et conseil.", "https://www.ibm.com/careers", GP],
    ["SAP France", "Levallois-Perret", TT, "Data analysis", "Éditeur : SAP Early Talent, postes data et analytics.", "https://www.sap.com/france/about/careers.html", GP],
    ["Salesforce France", "Paris", TT, "Data analysis", "Éditeur : programmes early careers.", "https://careers.salesforce.com", GP],
    ["Worldline", "Seclin / Paris / Lyon", TT, "Data engineering", "Paiement : parcours jeunes diplômés data, site à Lille.", "https://worldline.com/fr-fr/home/careers", PI],
    ["Eviden (Atos)", "Bezons / Lille", ES, "Data engineering", "Services numériques : parcours jeunes diplômés data et IA.", "https://atos.net/fr/carrieres", PI],
    ["CGI", "France entière", ES, "Data analysis", "Conseil et services : parcours d'intégration BI et data.", "https://www.cgi.com/france/fr-fr/carrieres", PI],
    ["Capgemini Invent", "Paris", ES, "Data & IA", "Conseil data et stratégie : parcours jeunes diplômés.", "https://www.capgemini.com/fr-fr/carrieres", GP],
    ["Wavestone", "Paris / Lille / Lyon", ES, "Data analysis", "Conseil : parcours d'intégration, offres data et cyber.", "https://www.wavestone.com/fr/carrieres", PI],
    ["Sogeti", "Paris / Lille", ES, "Data engineering", "Filiale de Capgemini : parcours jeunes diplômés data et test.", "https://www.sogeti.fr", PI],
    ["Davidson", "Paris / Lille / Nantes", ES, "Data engineering", "ESN : parcours data pour jeunes diplômés.", "https://www.davidson.fr", PI],
    ["Deloitte France", "Paris / régions", ES, "Data analysis", "Audit et conseil : analytics et data, programme jeunes diplômés.", "https://www.deloitte.com/fr/fr/careers.html", GP],
    ["PwC France", "Paris / régions", ES, "Data analysis", "Audit et conseil : postes data analytics pour jeunes diplômés.", "https://www.pwc.fr/fr/carrieres.html", GP],
    ["EY France", "Paris / régions", ES, "Data analysis", "Audit et conseil : data et technologie, programme jeunes diplômés.", "https://www.ey.com/fr_fr/careers", GP],
    ["KPMG France", "Paris / régions", ES, "Data analysis", "Audit et conseil : data et analytics, parcours jeunes diplômés.", "https://www.kpmg.fr/carrieres", GP],
    ["Banque de France", "Paris", PU, "Data analysis", "Statistiques économiques et supervision : parcours jeunes diplômés.", "https://www.banque-france.fr/fr/carrieres", PI],
    ["Caisse des Dépôts", "Paris", PU, "Data analysis", "Institution financière publique : parcours jeunes diplômés data.", "https://www.caissedesdepots.fr", PI],
    ["Bpifrance", "Maisons-Alfort", PU, "Data analysis", "Banque publique d'investissement : parcours jeunes diplômés data.", "https://www.bpifrance.fr", PI]
  ].forEach(function (a) {
    G.push({ id: a[0].toLowerCase().replace(/[^a-z0-9]+/g, ""), n: a[0], v: a[1], s: a[2], p: a[3], q: a[4], url: a[5], f: a[6], site: 1 });
  });
  G.forEach(function (g) { if (!g.f) g.f = "Graduate program"; });

  var nav = document.querySelector(".s-onglets"), main = document.querySelector(".a-main");
  if (!nav || !main) return;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function lien(c, x, h) { var a = el("a", c, x); a.href = h; a.target = "_blank"; a.rel = "noopener"; return a; }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { return {}; } }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }

  var etat = lire(), secteur = "", profil = "", format = "";
  var bouton = el("button", "s-onglet", "Graduate programs ");
  bouton.type = "button"; bouton.setAttribute("aria-pressed", "false");
  var n = el("span", "s-compte", String(G.length)); bouton.appendChild(n);
  nav.appendChild(bouton);

  var panneau = el("section", "gp"); panneau.hidden = true;
  panneau.appendChild(el("p", "gp-intro", "Graduate programs (CDI dès l'entrée, rotations de 12 à 24 mois) et parcours d'intégration de jeunes diplômés, avec des postes en data analysis ou data engineering, dans toute la France. Les candidatures ouvrent en général de l'automne au printemps pour une entrée à la rentrée : vérifie la date sur la page officielle."));
  var f1 = el("div", "gp-filtres"), f2 = el("div", "gp-filtres"), f3 = el("div", "gp-filtres");
  var ul = el("ul", "gp-liste");
  panneau.appendChild(f3); panneau.appendChild(f1); panneau.appendChild(f2); panneau.appendChild(ul);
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
  pastilles(f3, "Tous formats", dedoublon("f"), function (v) { format = v; });
  pastilles(f1, "Tous profils", dedoublon("p"), function (v) { profil = v; });
  pastilles(f2, "Tous secteurs", dedoublon("s"), function (v) { secteur = v; });

  function rendre() {
    ul.textContent = "";
    G.filter(function (g) { return (!profil || g.p === profil) && (!format || g.f === format) && (!secteur || g.s === secteur); })
      .sort(function (a, b) { return (etat[a.id] ? 1 : 0) - (etat[b.id] ? 1 : 0); })
      .forEach(function (g) {
        var li = el("li", "gp-carte" + (etat[g.id] ? " gp-fait" : ""));
        var t = el("div", "gp-tete"); t.appendChild(el("b", "gp-nom", g.n)); t.appendChild(el("span", "a-chip", g.p)); li.appendChild(t);
        li.appendChild(el("p", "gp-format", g.f));
        li.appendChild(el("p", "gp-lieu", g.v + " · " + g.s));
        li.appendChild(el("p", "gp-q", g.q));
        var a = el("div", "gp-actions");
        a.appendChild(lien("s-act s-act--voir", g.site ? "Site de l'entreprise ↗" : "Page officielle ↗", g.url));
        a.appendChild(lien("s-act", "Chercher sur Google ↗", "https://www.google.com/search?q=" + encodeURIComponent(g.n + " programme jeunes diplômés graduate data")));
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
