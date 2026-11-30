/* Onglet « Sites d'emploi » : plateformes (recherches déjà remplies) et pages carrières / jeunes diplômés
   des entreprises. Les liens des entreprises ont été trouvés et relus un par un ; les plateformes ouvrent
   une recherche déjà remplie (mots-clés data, jeune diplômé). */
(function () {
  "use strict";
  var racine = document.getElementById("tp-sites");
  if (!racine) return;
  function q(s) { return encodeURIComponent(s); }
  var PLATEFORMES = [
    { n: "LinkedIn Emplois", d: "Le plus d'annonces ; filtre « débutant ».", l: [
      ["Graduate program data", "https://www.linkedin.com/jobs/search/?keywords=" + q("graduate program data") + "&location=France"],
      ["Data analyst junior", "https://www.linkedin.com/jobs/search/?keywords=" + q("data analyst junior") + "&location=France"],
      ["Data engineer junior", "https://www.linkedin.com/jobs/search/?keywords=" + q("data engineer junior") + "&location=France"]] },
    { n: "Indeed", d: "Agrégateur ; alertes par e-mail.", l: [
      ["Graduate program data", "https://fr.indeed.com/jobs?q=" + q("graduate program data") + "&l=France"],
      ["Data analyst junior", "https://fr.indeed.com/jobs?q=" + q("data analyst junior") + "&l=France"],
      ["Data engineer junior", "https://fr.indeed.com/jobs?q=" + q("data engineer junior") + "&l=France"]] },
    { n: "Welcome to the Jungle", d: "Entreprises tech et startups, fiches détaillées.", l: [
      ["Graduate program data", "https://www.welcometothejungle.com/fr/jobs?query=" + q("graduate program data")],
      ["Data analyst", "https://www.welcometothejungle.com/fr/jobs?query=" + q("data analyst junior")],
      ["Data engineer", "https://www.welcometothejungle.com/fr/jobs?query=" + q("data engineer junior")]] },
    { n: "HelloWork", d: "Offres cadres et jeunes diplômés.", l: [
      ["Data analyst junior", "https://www.hellowork.com/fr-fr/emploi/recherche.html?k=" + q("data analyst junior")],
      ["Data engineer junior", "https://www.hellowork.com/fr-fr/emploi/recherche.html?k=" + q("data engineer junior")]] },
    { n: "APEC", d: "Cadres et jeunes diplômés bac+5.", l: [
      ["Data analyst junior", "https://www.apec.fr/candidat/recherche-emploi.html/emploi?motsCles=" + q("data analyst junior")],
      ["Data engineer junior", "https://www.apec.fr/candidat/recherche-emploi.html/emploi?motsCles=" + q("data engineer junior")]] },
    { n: "France Travail", d: "Service public de l'emploi.", l: [
      ["Data analyst", "https://candidat.francetravail.fr/offres/recherche?motsCles=" + q("data analyst")]] },
    { n: "Choisir le service public", d: "Offres de la fonction publique.", l: [
      ["Data", "https://choisirleservicepublic.gouv.fr/nos-offres/filtres/mot-cles/data/"]] },
    { n: "JobTeaser", d: "Offres liées à ton école (compte requis).", l: [
      ["Offres", "https://www.jobteaser.com/fr/job-offers"]] },
    { n: "Graduate Programmes (EDHEC)", d: "Base de plus de 1 500 programmes, filtre « Data science, IA, tech ».", l: [
      ["Data science, IA, tech", "https://www.graduate-programmes.com/en/graduate-programmes/function/data-science-ai-tech"],
      ["Toutes les entreprises", "https://www.graduate-programmes.com/en/graduate-programmes/companies"]] },
    { n: "Yuzu · liste des graduate programs", d: "Liste d'entreprises avec un graduate program en France.", l: [
      ["Voir la liste", "https://yuzu.hr/liste-graduate-programs/"]] },
    { n: "iagora", d: "Graduate programmes en France.", l: [
      ["France", "https://www.iagora.com/work/fr/graduate-programmes/a-l-etranger-france"]] },
    { n: "La bonne alternance", d: "Recruteurs probables pour l'alternance.", l: [
      ["Rechercher", "https://labonnealternance.apprentissage.beta.gouv.fr/recherche-emploi"]] }
  ];
  // Entreprises dont la page carrières / jeunes diplômés a été trouvée : [nom, [[libellé, url], ...]]
  var ENT = [
    ["AXA", [["Recrutement AXA France", "https://recrutement.axa.fr"]]],
    ["Accenture", [["Carrières France", "https://www.accenture.com/fr-fr/careers"], ["Recherche d'offres", "https://www.accenture.com/fr-fr/careers/jobdetails"]]],
    ["Air France", [["Jeunes diplômés", "https://corporate.airfrance.com/fr/je-suis-jeune-diplome-0"], ["Programme Next Gen", "https://corporate.airfrance.com/fr/programme-next-gen"]]],
    ["Airbus", [["Programme AGGP", "https://www.airbus.com/en/careers/students-and-graduates/graduates/aggp"], ["Carrières", "https://www.airbus.com/en/careers"]]],
    ["BNP Paribas", [["Graduate programs France", "https://group.bnpparibas/actualite/graduate-programs-bnp-paribas-france"]]],
    ["Capgemini", [["Étudiants et jeunes diplômés", "https://www.capgemini.com/fr-fr/carrieres/parcours-professionnels/etudiants-diplomes/"], ["Offres", "https://careers.capgemini.com"]]],
    ["Danone", [["Early careers France", "https://careers.danone.com/fr/en/early-careers.html"]]],
    ["Deloitte France", [["Étudiants et jeunes diplômés", "https://www.deloitte.com/fr/fr/careers/deloitte-life/development/etudiants-et-jeunes-diplomes.html"], ["Offres", "https://www.deloitte.com/fr/fr/careers/content/job/results.htm"]]],
    ["EDF", [["Recrutement salarié", "https://www.edf.fr/edf-recrute/rejoignez-nous/etapes-de-recrutement/emploi"], ["Alternance, stage, VIE", "https://www.edf.fr/edf-recrute/etre-etudiant/alternance-stage-these-et-vie"]]],
    ["ENGIE", [["Graduate programs", "https://engie.com/en/graduate-programs"], ["Offres", "https://jobs.engie.com"]]],
    ["HSBC", [["Data analytics jeunes diplômés", "https://hsbc.com/careers/students-and-graduates/university-students-and-graduates/data-analytics"], ["Stage France", "https://hsbc.com/careers/students-and-graduates/student-opportunities/france-internship-programme"], ["Alternance France", "https://hsbc.com/careers/students-and-graduates/student-opportunities/france-apprenticeship-programme"]]],
    ["L'Oréal", [["Graduate programs France", "https://careers.loreal.com/fr_FR/content/FranceGradOpp"]]],
    ["LVMH", [["Graduate programs", "https://www.lvmh.com/fr/nous-rejoindre/lvmh-graduate-programs"], ["Offres", "https://www.lvmh.com/join-us/our-job-offers"]]],
    ["Michelin", [["Graduate programs", "https://recrutement.michelin.fr/en/students/our-graduates-programs"]]],
    ["Natixis", [["Recrutement", "https://recrutement.natixis.com"]]],
    ["Orange", [["Offres et carrières", "https://orange.jobs"], ["Graduate Program", "https://orange.jobs/gb/en/orange-graduate-program"], ["Stages France", "https://orange.jobs/gb/en/student/internships-france"], ["Alternance France", "https://orange.jobs/gb/en/student/work-study-programs-france"]]],
    ["Safran", [["Carrières", "https://www.safran-group.com/fr/carrieres/travailler-safran"]]],
    ["Société Générale", [["Étudiants et jeunes diplômés", "https://careers.societegenerale.com/en/students-graduates"], ["Graduate programs", "https://careers.societegenerale.com/en/students-graduates/graduate-programs"]]],
    ["Sopra Steria", [["Offres stage", "https://careers.smartrecruiters.com/SopraSteria1/soprasteria-fr-stage"], ["Offres alternance", "https://careers.smartrecruiters.com/SopraSteria1/soprasteria-fr-alternance"]]],
    ["Thales", [["Jeunes talents France", "https://careers.thalesgroup.com/global/en/france-early-careers"]]],
    ["TotalEnergies", [["Programmes jeunes diplômés", "https://careers.totalenergies.com/en/your-opportunities"], ["Offres", "https://jobs.totalenergies.com"]]],
    ["Veolia", [["Jeunes diplômés", "https://www.veolia.com/fr/carrieres/faire-carriere/alternants-etudiants-jeunes-diplomes"], ["Offres", "https://jobs.veolia.com"]]],
    ["Renault Group", [["Graduate programs", "https://www.renaultgroup.com/en/talent/students/graduate-programs/"], ["Étudiants", "https://www.renaultgroup.com/en/talent/students"]]],
    ["Kering", [["Offres", "https://www.kering.com/en/talent/job-offers"]]],
    ["Volvo Group", [["Offres", "https://jobs.volvogroup.com"]]]
  ];
  // Pages carrières indiquées par les entreprises elles-mêmes sur graduate-programmes.com (fonction data / IA / tech)
  var AUTRES = [["Air Liquide", "https://www.airliquide.com/join-us/stories"], ["Airbus", "https://www.airbus.com/en/careers"], ["Betclic Group", "https://betclicgroup.com/jobs/"], ["BNP Paribas", "https://bnpparibasgt.taleo.net/careersection/mar_fr/jobsearch.ftl"], ["Capgemini", "https://www.capgemini.com/careers/"], ["Framatome", "https://www.framatome.com/fr/candidats/offres-emplois/"], ["Aéroports de Paris", "https://www.parisaeroport.fr/groupe/ressources-humaines"], ["SEB", "https://www.groupeseb-careers.com/Opportunites/Jeunes-talents"], ["Hermès", "https://talents.hermes.com/fr/"], ["Keolis", "https://careers.keolis.com/"], ["Lactalis", "http://www.lactalis.fr/rejoignez-nous/"], ["LVMH", "https://www.lvmh.fr/talents/"], ["Michelin", "http://recrutement.michelin.fr"], ["Plastic Omnium (OPmobility)", "https://careers.opmobility.com/"], ["Saint-Gobain", "https://www.saint-gobain.com/en/careers"], ["Sopra Steria", "https://www.soprasteria.fr/carrieres"], ["TotalEnergies", "https://careers.totalenergies.com/fr"], ["Ubisoft", "https://www.ubisoft.com/en-US/careers/experience.aspx"], ["Veolia", "https://www.veolia.com/en/careers"], ["Eiffage", "http://www.eiffageconstruction.com/travaillez-chez-nous"], ["Vinci", "https://france.vinci-construction.com/fr/nous-rejoindre/construisez-votre-carriere/"], ["Bouygues Bâtiment", "https://www.bouygues.com/lessentiel-talents/"], ["Butagaz", "https://www.butagaz.fr/content/qui-sommes-nous-nous-rejoindre"], ["BayBridgeDigital", "https://www.baybridgedigital.com/careers"], ["Cartier", "https://careers.cartier.com/fr/votre-carriere-chez-cartier"], ["Cerelia", "https://www.cerelia.com/travailler-chez-cerelia/"], ["Colas", "https://www.colas.com/fr/nous-rejoindre"], ["Edenred", "http://www.edenred.com/fr/candidats"], ["ETF", "https://www.etf.fr/nos-carrieres/pourquoi-choisir-etf/"], ["ENGIE Solutions", "https://engiesolutions.me/about-us/careers/"], ["FDJ (La Française des Jeux)", "https://www.fdjunited.com/careers/"], ["Guerlain", "https://www.guerlain.com/fr/fr-fr/c/join-us.html"], ["Newrest", "https://careers.newrest.eu/en"], ["REEL", "https://www.reelinternational.com/a-propos/carrieres/"], ["SNEF", "http://www.snef.fr/carrieres/page_recrute_offres.php"], ["Suez", "https://www.suez.fr/fr-fr/carrieres"], ["Urgo Group", "https://www.urgo-group.com/careers/our-opportunities/"]];
  var deja = ENT.map(function (e) { return e[0].toLowerCase(); });

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function lien(c, x, h) { var a = el("a", c, x); a.href = h; a.target = "_blank"; a.rel = "noopener"; return a; }
  function carte(titre, desc, liens) {
    var li = el("li", "gp-carte");
    li.appendChild(el("b", "gp-nom", titre));
    if (desc) li.appendChild(el("p", "gp-q", desc));
    var a = el("div", "gp-actions");
    liens.forEach(function (x, i) { a.appendChild(lien("s-act" + (i === 0 ? " s-act--voir" : ""), x[0] + " ↗", x[1])); });
    li.appendChild(a); return li;
  }
  var zones = [], chips = el("div", "gp-filtres"), actif = "";
  racine.appendChild(chips);
  function section(titre, court, intro, items) {
    var z = el("div", "sites-zone"); zones.push({ nom: court, z: z });
    z.appendChild(el("h2", "s-h2", titre));
    if (intro) z.appendChild(el("p", "gp-intro", intro));
    var ul = el("ul", "gp-liste"); items.forEach(function (i) { ul.appendChild(i); }); z.appendChild(ul);
    racine.appendChild(z);
  }
  section("Plateformes d'emploi", "Plateformes d'emploi", "Les recherches sont déjà remplies avec des mots-clés data et jeune diplômé : ouvre, puis ajuste la ville et active une alerte.",
    PLATEFORMES.map(function (p) { return carte(p.n, p.d, p.l); }));
  section("Entreprises : pages jeunes diplômés et offres", "Entreprises", "Pages carrières, jeunes diplômés ou offres trouvées pour chaque entreprise.",
    ENT.map(function (e) { return carte(e[0], "", e[1]); }));
  var rest = AUTRES.filter(function (a) { return deja.indexOf(a[0].toLowerCase()) < 0; });
  section("Autres entreprises avec une offre data / IA / tech listée", "Autres entreprises", "Page carrières indiquée par l'entreprise sur graduate-programmes.com (EDHEC) ; c'est la page d'accueil recrutement, pas forcément l'offre.",
    rest.map(function (a) { return carte(a[0], "", [["Page carrières", a[1]]]); }));
  function filtrer() {
    zones.forEach(function (x) { x.z.hidden = !!actif && x.nom !== actif; });
    chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", (b.dataset.nom || "") === actif); });
  }
  [{ nom: "", t: "Tout" }].concat(zones.map(function (x) { return { nom: x.nom, t: x.nom + " (" + x.z.querySelectorAll(".gp-carte").length + ")" }; })).forEach(function (c) {
    var b = el("button", "a-chip s-filtre", c.t); b.type = "button"; b.dataset.nom = c.nom;
    b.addEventListener("click", function () { actif = c.nom; filtrer(); });
    chips.appendChild(b);
  });
  filtrer();
})();
