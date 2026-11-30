/* Onglet « Graduate programs » : programmes de jeunes diplômés avec un lien direct vers la page
   du programme ou de l'offre sur le site de l'entreprise (liens trouvés et relus un par un).
   Les entreprises sans page de programme data identifiable en France sont dans l'onglet « Sites d'emploi ».
   « Postulé » reste sur l'appareil. Dernière vérification des liens : 30/11/2026. */
(function () {
  "use strict";
  var CLE = "alternance-data-2027:graduates";
  var IDF = "Île-de-France", ARA = "Auvergne-Rhône-Alpes", OCC = "Occitanie", NA = "Nouvelle-Aquitaine", PACA = "Provence-Alpes-Côte d'Azur";
  // r : régions du poste ; st : où en est la campagne ; o / ol : offre ou page complémentaire
  var G = [
    { n: "BNP Paribas", v: "Paris", r: [IDF], p: "Data & tech", st: "Programmes jeunes diplômés ouverts par vagues ; voir la page.",
      q: "Tech Graduate Program (CIB ITO) : parcours accéléré de 18 mois en CDI, avec des postes data scientist.",
      u: "https://group.bnpparibas/actualite/graduate-programs-bnp-paribas-france", ul: "Page des graduate programs",
      o: "https://group.bnpparibas/en/careers/job-offer/tech-graduate-program-cib-ito-business-analyst-w-m-1", ol: "Offre Tech Graduate (CIB ITO)" },
    { n: "Société Générale", v: "Paris / La Défense", r: [IDF], p: "Data & tech", st: "Plusieurs programmes ; offres au fil de l'eau.",
      q: "Graduate programmes (marchés, inspection générale…). L'AI Office de Global Markets à Paris a ouvert un Graduate Program Business Analyst.",
      u: "https://careers.societegenerale.com/en/students-graduates/graduate-programmes/graduate-programme-market-activities", ul: "Graduate Programme Market Activities",
      o: "https://careers.societegenerale.com/en/students-graduates/graduate-programs", ol: "Tous les graduate programs" },
    { n: "ENGIE", v: "La Garenne-Colombes", r: [IDF], p: "Data engineering", st: "S&EM Young Graduate Program : poste data engineer / GenAI publié en mars 2026.",
      q: "Young Graduate Programs en CDI : data engineer / GenAI, IT business analyst, finance.",
      u: "https://engie.com/en/graduate-programs", ul: "Page des graduate programs" },
    { n: "TotalEnergies", v: "Saclay / Solaize (Lyon) / La Défense", r: [IDF, ARA], p: "Data & tech", st: "Candidature depuis la page du programme.",
      q: "OneTech Graduate Program : 2 ans, CDI, rôles techniques multi-énergies avec un intérêt pour le digital et la data.",
      u: "https://careers.totalenergies.com/en/your-opportunities/onetech-graduate-program", ul: "OneTech Graduate Program",
      o: "https://jobs.totalenergies.com/en_US/careers/JobDetail/Ing-nieur-data-et-IA-d-butant-H-F/82933", ol: "Offre ingénieur data et IA débutant" },
    { n: "Schneider Electric", v: "Grenoble", r: [ARA], p: "Data analysis", st: "Offre en ligne ; CDI dès le premier jour.",
      q: "Energy Tech Accelerator Graduate Program : 12 mois, 2 missions de 6 mois, profils science / data analytics.",
      u: "https://www.welcometothejungle.com/en/companies/schneider-electric/jobs/energy-tech-accelerator-graduate-program-grenoble_grenoble", ul: "Offre Energy Tech Accelerator" },
    { n: "L'Oréal", v: "Clichy", r: [IDF], p: "Data & tech", st: "Programmes France par fonction ; voir la page.",
      q: "IT-Tech Graduate Program (data, cloud, cybersécurité…). Profil data / IT / maths bac+5.",
      u: "https://careers.loreal.com/fr_FR/content/FranceGradOpp", ul: "Graduate programs France",
      o: "https://careers.loreal.com/en_US/jobs/JobDetail/IT-Graduate-Corporate-Division/211175", ol: "Offre IT Graduate" },
    { n: "Orange", v: "Île-de-France / Mougins", r: [IDF, PACA], p: "Data & tech", st: "Immersions cloud, data, développement, cybersécurité.",
      q: "Orange Graduate Program : master obtenu depuis moins de 3 ans, parcours avec immersions en data.",
      u: "https://orange.jobs/gb/en/orange-graduate-program", ul: "Orange Graduate Program" },
    { n: "Airbus", v: "Toulouse / Blagnac", r: [OCC], p: "Data & tech", st: "AGGP 2027 : candidatures ouvertes le 7 sept. 2026, fenêtre courte, peut-être clôturée.",
      q: "Airbus Global Graduate Programme : 1 seule candidature, test en ligne, puis assessment centre.",
      u: "https://www.airbus.com/en/careers/students-and-graduates/graduates/aggp", ul: "Page AGGP" },
    { n: "LVMH", v: "Paris", r: [IDF], p: "Data & digital", st: "Programmes SPRING ; voir la page.",
      q: "LVMH SPRING Graduate Programs (dont Product Leaders, avec des rotations digital / data).",
      u: "https://www.lvmh.com/fr/nous-rejoindre/lvmh-graduate-programs", ul: "LVMH Graduate Programs",
      o: "https://www.lvmh.com/en/join-us/lvmh-graduate-programs/lvmh-spring-product-leaders", ol: "SPRING Product Leaders" },
    { n: "Air France", v: "Roissy / Paris", r: [IDF], p: "Data & SI", st: "Pas de candidature séparée : on entre dans le programme en étant embauché en CDI.",
      q: "Programme Next Gen pour jeunes diplômés bac+5 de moins de 3 ans d'expérience ; profils SI et data recherchés.",
      u: "https://corporate.airfrance.com/fr/programme-next-gen", ul: "Programme Next Gen" },
    { n: "HSBC", v: "Paris", r: [IDF], p: "Data analysis", st: "Les places graduate passent surtout par le stage ou l'alternance ; programme listé quand il ouvre.",
      q: "Page « data analytics » des étudiants et jeunes diplômés (page du groupe, pas propre à la France).",
      u: "https://hsbc.com/careers/students-and-graduates/university-students-and-graduates/data-analytics", ul: "Data analytics jeunes diplômés",
      o: "https://hsbc.com/careers/students-and-graduates/student-opportunities/france-internship-programme", ol: "Programme de stage France" },
    { n: "Betclic Group", v: "Bordeaux", r: [NA], p: "Data analysis", st: "Offre de 2026 (stage) ; à surveiller pour la prochaine vague.",
      q: "Internship / Graduate Program Data Analytics, Data Science, Data Intelligence.",
      u: "https://betclic-group.breezy.hr/p/e05afe34ec0001-internship-graduate-program-da-ds-di-f-m", ul: "Offre Graduate Program DA / DS / DI" },
    { n: "Puig", v: "(à vérifier)", r: [], p: "Data analysis", st: "Page d'offre ; vérifie le lieu et l'état.",
      q: "Data & Analytics Graduate Program.",
      u: "https://careers.puig.com/fr/opportunity/30466", ul: "Offre Data & Analytics Graduate Program" },
    { n: "Veolia", v: "Paris / Bordeaux / Lyon", r: [IDF, NA, ARA], p: "Data & digital", st: "Cycle 2025 : candidatures jusqu'au 20 avril, entrée de juillet à octobre ; la campagne suivante suit le même calendrier.",
      q: "Veolia Graduate Program Group (ex. digital project engineer) : formation, mentorat et sessions mensuelles, master ou diplôme d'ingénieur.",
      u: "https://jobs.smartrecruiters.com/veoliaenvironnementsa/743999982919911-graduate-program-group-m-w", ul: "Graduate Program Group",
      o: "https://www.veolia.com/fr/carrieres/faire-carriere/alternants-etudiants-jeunes-diplomes", ol: "Alternants, étudiants, jeunes diplômés" },
    { n: "Renault Group", v: "Boulogne-Billancourt / Le Mans / sites France", r: [IDF], p: "Data & tech", st: "Campagne 2026 lancée ; entrée en septembre, journée de recrutement en dernière étape.",
      q: "Graduate programs en France : 3 postes en rotation sur 2 à 5 ans, dont un parcours Software & Tech et des rôles data / IA.",
      u: "https://www.renaultgroup.com/en/talent/students/graduate-programs/", ul: "Graduate programs Renault Group",
      o: "https://assets.renaultgroup.com/uploads/2024/09/software-tech-graduate-program.pdf", ol: "Brochure Software & Tech" },
    { n: "Kering", v: "Paris", r: [IDF], p: "Data & digital", st: "Programmes Future Tech & Digital ; offres au fil de l'eau.",
      q: "Programmes Tech & Digital et Keys Management Graduate Program, avec des outils d'analyse de données dans les profils.",
      u: "https://www.kering.com/en/talent/job-offers", ul: "Offres Kering",
      o: "https://www.wearedevelopers.com/en/jobs/ext/5620312/kering-corporate-future-tech-digital-internship-programs", ol: "Future Tech & Digital Programs" },
    { n: "Visa", v: "Paris", r: [IDF], p: "Data analysis", st: "Offres sur un site tiers (The Muse, eFinancialCareers) ; à confirmer sur visa.fr.",
      q: "Consulting & Analytics Graduate (français requis) et Data Scientist Graduate à Paris.",
      u: "https://www.themuse.com/jobs/visa/consulting-analytics-graduate-french-speaking", ul: "Offre Consulting & Analytics Graduate",
      o: "https://www.efinancialcareers.com/jobs-France-Paris-Consulting__Analytics_Graduate.id24937201", ol: "Même poste sur eFinancialCareers" },
    { n: "Volvo Group", v: "Saint-Priest (Lyon)", r: [ARA], p: "Data analysis", st: "Clôturé le 15/02/2026 : la prochaine campagne est probablement début 2027.",
      q: "Engineering Graduate Program : data analyst (Automation & Digital Solutions), CDI dès le début, diplômé depuis moins de 18 mois.",
      u: "https://jobs.volvogroup.com/job/Saint-Priest-Engineering-Graduate-Program-2026-Data-Analyst-%28Automation-&-Digital-Solutions%29-69800/1340491055", ul: "Offre 2026 (archive)" }
  ];
  var CRIT = {"BNP Paribas": "Non précisé sur la page : vérifie l'offre Tech Graduate (CIB ITO).", "Société Générale": "Non précisé pour le programme data. L'inspection générale demande un diplôme d'ingénieur, de commerce ou de sciences po, plus un diplôme post-master.", "ENGIE": "Master en ingénierie, commerce ou management (ou équivalent), jeune diplômé.", "TotalEnergies": "Master en sciences d'une école d'ingénieurs ou d'une université ; intérêt pour les énergies nouvelles.", "Schneider Electric": "Profil sciences, data analytics ou équivalent ; droit de travailler en France.", "L'Oréal": "Licence ou master en data, informatique, ingénierie, maths, physique ou économétrie, ou diplôme proche (offre IT).", "Orange": "Master obtenu depuis moins de 3 ans (page 2026). Une ancienne page indiquait moins de 18 mois d'expérience pro : à confirmer.", "Airbus": "Diplômé avant le début du programme, 3 ans d'expérience maximum, toutes nationalités ; une seule candidature.", "LVMH": "Non précisé : vérifie la page du programme SPRING.", "Air France": "Bac+5, moins de 3 ans d'expérience, embauche en CDI cadre.", "HSBC": "Non précisé : les places graduate passent souvent par le stage ou l'alternance.", "Betclic Group": "Non précisé : vérifie l'offre (stage data 2026, à confirmer pour la vague suivante).", "Puig": "Non précisé : vérifie la page de l'offre.", "Volvo Group": "Master, diplômé depuis moins de 18 mois avant le début du programme.", "Veolia": "Master ou diplôme d'ingénieur.", "Renault Group": "Selon le programme : étudiant en dernière année d'école d'ingénieurs ou master 2, ou bac+5 avec 1 à 2 ans d'expérience. Anglais courant parfois demandé.", "Kering": "Étudiant en fin d'études (poste graduate).", "Visa": "Non précisé ; français requis pour le poste Consulting & Analytics."};
  G.forEach(function (g) { g.c = CRIT[g.n] || "Non précisé : vérifie la page officielle."; });
  var racine = document.getElementById("tp-graduate");
  if (!racine) return;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function lien(c, x, h) { var a = el("a", c, x); a.href = h; a.target = "_blank"; a.rel = "noopener"; return a; }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { return {}; } }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { /* ignoré */ } }
  var etat = lire(), region = "", profil = "";

  racine.appendChild(el("h2", "s-h2", "Graduate programs · data & tech (" + G.length + ")"));
  racine.appendChild(el("p", "gp-intro", "Chaque carte mène à la page du programme ou à l'offre sur le site de l'entreprise. Beaucoup de grands groupes n'ont pas de programme data dédié en France : ils embauchent leurs jeunes diplômés par des offres classiques (voir l'onglet « Sites d'emploi »). Les campagnes graduate ouvrent surtout de septembre à mars."));
  var f1 = el("div", "gp-filtres"), f2 = el("div", "gp-filtres"), ul = el("ul", "gp-liste");
  racine.appendChild(f1); racine.appendChild(f2); racine.appendChild(ul);
  function pastilles(zone, tous, valeurs, set) {
    [""].concat(valeurs).forEach(function (v) {
      var b = el("button", "a-chip s-filtre", v || tous); b.type = "button"; b.setAttribute("aria-pressed", v === "");
      b.addEventListener("click", function () { set(v); zone.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); rendre(); });
      zone.appendChild(b);
    });
  }
  function uniques(f) { return G.reduce(function (a, g) { f(g).forEach(function (v) { if (a.indexOf(v) < 0) a.push(v); }); return a; }, []); }
  pastilles(f1, "Tous profils", uniques(function (g) { return [g.p]; }), function (v) { profil = v; });
  pastilles(f2, "Toutes régions", uniques(function (g) { return g.r; }), function (v) { region = v; });

  function rendre() {
    ul.textContent = "";
    G.filter(function (g) { return (!profil || g.p === profil) && (!region || g.r.indexOf(region) >= 0); })
      .sort(function (a, b) { return (etat[a.n] ? 1 : 0) - (etat[b.n] ? 1 : 0); })
      .forEach(function (g) {
        var li = el("li", "gp-carte" + (etat[g.n] ? " gp-fait" : ""));
        var t = el("div", "gp-tete"); t.appendChild(el("b", "gp-nom", g.n)); t.appendChild(el("span", "a-chip", g.p)); li.appendChild(t);
        li.appendChild(el("p", "gp-lieu", g.v));
        li.appendChild(el("p", "gp-q", g.q));
        li.appendChild(el("p", "gp-diplome", "Diplôme : " + g.c));
        li.appendChild(el("p", "gp-st", g.st));
        var a = el("div", "gp-actions");
        a.appendChild(lien("s-act s-act--voir", "Postuler : " + g.ul + " ↗", g.u));
        if (g.o) a.appendChild(lien("s-act", g.ol + " ↗", g.o));
        var f = el("button", "s-act" + (etat[g.n] ? " s-act--oui" : ""), etat[g.n] ? "✓ Postulé le " + new Date(etat[g.n]).toLocaleDateString("fr-FR") : "J'ai postulé");
        f.type = "button";
        f.addEventListener("click", function () { if (etat[g.n]) delete etat[g.n]; else etat[g.n] = new Date().toISOString(); ecrire(etat); rendre(); });
        a.appendChild(f); li.appendChild(a); ul.appendChild(li);
      });
  }
  rendre();
})();
