/* Mes alternances — page perso
   Affiche window.STAGES (offres.js, généré par le bot d'offres) comme une boîte de
   réception : chaque offre a un statut (à trier, gardée, postulé, écartée), une
   vérification des critères, une note, et un suivi de candidature (relance,
   entretien, réponse). Tout est gardé sur l'appareil (localStorage), exportable.
   Aucune dépendance.

   Le haut du fichier (SITE) est propre à ce site ; le moteur en dessous est le même
   que celui de la page des stages. */

/* =================== réglages propres à ce site =================== */
var SITE = {
  cle: "alternance-data-2027:v1",
  nom: "alternance",
  criteres: [["rythme", "Rythme compatible avec le master"], ["debut", "Début en septembre 2027"], ["data", "Missions data / SQL"]],
  villesDynamiques: true,
  typeLabels: { entreprise: "Entreprise", esn: "ESN · Conseil", public: "Public" },
  typeEmployeur: function (o) {
    if (/minist|mairie|ville de |r[ée]gion|d[ée]partement|universit|assembl[ée]e|s[ée]nat|h[ôo]pital|business france|agence (nationale|fran[cç]aise)|caisse (centrale|d.allocations)|cnrs|inria|ademe|insee|urssaf|p[ôo]le emploi|france travail|m[ée]tropole|collectivit|sncf|ratp|la poste|\bcnam\b|\bcaf\b|\bcpam\b|\bchu\b/i.test(o.entreprise)) return "public";
    if (/artefact|ekimetrics|theodo|sfeir|devoteam|capgemini|sopra|accenture|\bcgi\b|\batos\b|onepoint|wavestone|\bsii\b|alten|akkodis|aubay|infotel|ausy|extia|talan|inetum|neurones|\bnrb\b|davidson|hardis|ippon|octo|zenika|consult|conseil|\besn\b|digital|solutions|services? num|data ?(?:lab|value|ikos)|keyrus|cleartelligence|saegus|margo|lesfurets/i.test(o.entreprise)) return "esn";
    return "entreprise";
  },
  ville: function (o) {
    var l = o.lieu || "";
    if (/paris|\b(?:75|92|93|94)\d{3}\b|-\s*(?:75|92|93|94)\s*$|\((?:75|92|93|94)\)|la d[ée]fense|issy|boulogne-billancourt|levallois|nanterre|saint-denis|montreuil|courbevoie|puteaux|neuilly|ivry|montrouge|clichy|pantin|gennevilliers|rueil|saint-ouen|vincennes/i.test(l)) return ["paris", "Paris"];
    if (/lille|roubaix|tourcoing|villeneuve|marcq|croix\b|lomme|ronchin|wasquehal|lambersart|loos|seclin|madeleine|lezennes|halluin|armenti[èe]res|hellemmes|\b59\d{3}\b|-\s*59\s*$|\(59\)/i.test(l)) return ["lille", "Lille"];
    var nom = l.split(",")[0].replace(/\s*\(.*\)/, "").trim();
    if (!nom || /france|remote|t[ée]l[ée]travail/i.test(nom)) nom = "Autre / non précisé";
    return [null, nom];
  },
  contrat: function (o) {
    if (o.signaux && o.signaux.contrat === "alternance") return "alternance";   // lu par le bot dans le texte
    var c = (o.contrat || "") + " " + (o.titre || "");
    if (/alternan|apprenti|professionnalisation|work.?study|co-?op/i.test(c)) return "alternance";
    if (/cdd|fixed|temporary|temporaire|int[ée]rim|mission/i.test(c)) return "cdd";
    if (/\bcdi\b|permanent|ind[ée]termin/i.test(c)) return "cdi";
    return o.signaux && /^(alternance|cdi|cdd)$/.test(o.signaux.contrat) ? o.signaux.contrat : "inconnu";
  },
  contratLabels: { alternance: "Alternance", cdi: "CDI", cdd: "CDD", inconnu: "Contrat non précisé" },
  etoile: "★ Data",
  // bouton en plus sur une offre gardée : préparer CV + lettre avec Claude
  actionGardee: function (o, el) {
    var cand = el("a", "s-act s-act--voir s-prive", "✎ Préparer ma candidature");
    var consigne = "Prépare ma candidature : fais-moi un CV (1 page) et une lettre de motivation sur mesure pour cette offre, "
      + "à partir de mon profil et de l'avancée de mon bootcamp (projet Data). Lis l'annonce au lien ci-dessous, "
      + "n'invente aucune compétence et signale ce qui manque. Format du CV : reprends exactement le modèle LaTeX du projet "
      + "(claude/cv/template-latex.html + build-latex.py : Palatino, en-tête centré, titres à filet, tirets cadratins), "
      + "adapte {{TAGLINE}} et l'ordre des puces à l'offre, PDF A4 1 page.\n\nOffre : " + o.titre + "\nEntreprise : " + o.entreprise
      + (o.lieu ? "\nLieu : " + o.lieu : "") + "\nLien : " + o.url
      + (SITE.compatDe && SITE.compatDe(o) ? "\n\nCompatibilité estimée avec mon profil : " + SITE.fmtNote(SITE.compatDe(o).note) + "/10 (" + SITE.compatDe(o).raisons.map(function (x) { return x.t; }).join(" ; ") + ")." : "")
      + (window.BOOTCAMP ? "\n\nAvancée du bootcamp à jour (" + window.BOOTCAMP.pct + " % des notions) : "
        + window.BOOTCAMP.competences.map(function (c) {
          return c.nom + " : " + (c.acquis.length ? "acquis " + c.acquis.join(", ") : "rien d'acquis")
            + (c.en_cours.length ? " ; en cours " + c.en_cours.join(", ") : "");
        }).join(" | ") + "." : "");
    cand.href = "https://claude.ai/project/01a1e904-56ee-73eb-8e91-44c63cac8d94?q=" + encodeURIComponent(consigne);
    cand.target = "_blank"; cand.rel = "noopener";
    cand.addEventListener("click", function () {
      try { navigator.clipboard.writeText(consigne); } catch (e) { /* le collage manuel reste possible */ }
    });
    return cand;
  },
  // bouton en plus sur une candidature envoyée : préparer l'entretien avec Claude
  actionPostule: function (o, el) {
    var lienP = el("a", "s-act s-prive", "🎤 Préparer l'entretien");
    var consigne = "Prépare-moi à l'entretien pour cette alternance data, à partir de mon profil et de l'avancée de mon bootcamp. "
      + "Lis l'annonce au lien ci-dessous et renseigne-toi sur l'entreprise. Donne-moi : 1) ce que fait l'entreprise et ce qu'elle fait de ses données ; "
      + "2) les 8 questions les plus probables (motivation, alternance et rythme, questions techniques SQL / Excel / Power BI selon l'annonce) "
      + "avec une réponse que JE peux donner, sans inventer de compétence ; 3) un petit exercice SQL du niveau du poste, avec sa correction ; "
      + "4) 4 questions intelligentes à poser au recruteur ; 5) ce qui manque à mon profil pour ce poste et comment en parler honnêtement."
      + "\n\nOffre : " + o.titre + "\nEntreprise : " + o.entreprise + (o.lieu ? "\nLieu : " + o.lieu : "") + "\nLien : " + o.url
      + (window.BOOTCAMP ? "\n\nAvancée du bootcamp (" + window.BOOTCAMP.pct + " % des notions) : "
        + window.BOOTCAMP.competences.map(function (c) {
          return c.nom + " : " + (c.acquis.length ? "acquis " + c.acquis.join(", ") : "rien d'acquis") + (c.en_cours.length ? " ; en cours " + c.en_cours.join(", ") : "");
        }).join(" | ") + "." : "");
    lienP.href = "https://claude.ai/project/01a1e904-56ee-73eb-8e91-44c63cac8d94?q=" + encodeURIComponent(consigne);
    lienP.target = "_blank"; lienP.rel = "noopener";
    lienP.addEventListener("click", function () { try { navigator.clipboard.writeText(consigne); } catch (e) { /* collage manuel */ } });
    return lienP;
  },
  actionToujours: null,
  plan: true,   // carte « Ton plan » : actions du jour + saison de recrutement
  // avancée du bootcamp (écrite depuis Notion par le portfolio) : comparée aux outils de chaque offre
  bootcamp: {
    url: "/bootcamp.json",
    // outil cité dans l'annonce → compétence du bootcamp ("acquis" = déjà maîtrisé avant le bootcamp)
    outils: { SQL: "SQL", Python: "Python", pandas: "Python", "Power BI": "Power BI", DAX: "Power BI", dbt: "Pipeline ETL",
      Docker: "Pipeline ETL", Airflow: "Pipeline ETL", BigQuery: "Pipeline ETL", ETL: "Pipeline ETL", Excel: "acquis", VBA: "acquis" }
  },
  // Note de compatibilité /10 entre chaque offre et ton profil (voir profil.md du dépôt candidatures).
  // Barème : contrat 3 + poste 3 + outils 2 + lieu 1 + niveau 1 (+ début, domaine), puis plafonds.
  compat: {
    seuil: 5,                                   // en dessous : rangée sous « Voir les autres offres »
    plafondHorsAlternance: 4,                   // un CDI / CDD ne peut pas dépasser cette note
    plafondSenior: 3.5,                         // ni un poste confirmé / senior
    plafondHorsData: 3.5,                       // ni un poste hors data (growth, compta…)
    roles: { analyst: 3, bi: 3, analytics_eng: 2.2, data: 1.5, data_eng: 1.6, scientist: 1.2, dev: 0.8, autre: 0.3 },
    roleNoms: { analyst: "Poste de data analyst", bi: "Poste BI", analytics_eng: "Poste d'analytics engineer", data_eng: "Poste de data engineer",
      scientist: "Poste en data science / IA", dev: "Poste de développement", data: "Poste data", autre: "Poste hors data / BI" },
    lieux: { lille: 1, paris: 0.6, autre: 0.2 },
    debutCible: { mois: 9, an: 2027 },          // rentrée du Master SIAD
    domainesProches: ["e-commerce", "produit", "marketing"]   // ton expérience chez Artapisserie
  },
  objectifDefaut: 5,
  textes: {
    // f = féminin (une alternance) ; sert aux accords de la bulle
    des: "alternances", nouv: "nouvelle alternance", nouvP: "nouvelles alternances", f: true,
    bonjour: function (n) { return "Salut ! J'ai repéré " + n + " data / SQL à Lille et Paris. Pense à demander le rythme et la date de début quand tu postules !"; },
    aucune: "Salut ! Je n'ai pas encore trouvé d'alternance pour toi. Je te préviens dès qu'une arrive.",
    bonjourCompat: function (n, k) { return "Salut ! J'ai repéré " + n + " offres data, dont " + k + " vraie" + (k > 1 ? "s" : "") + " alternance" + (k > 1 ? "s" : "")
      + ". Les plus compatibles avec ton profil sont en haut."; },
    gardees: "vérifie le rythme, le début et les missions.",
    relanceObjet: "Candidature en alternance"
  }
};

/* =================== moteur (identique sur les deux sites) =================== */
(function () {
  "use strict";

  var DATA = window.STAGES || { meilleures: [], autres: [], liens: [] };
  var T = SITE.textes;
  var JOUR = 24 * 3600 * 1000, DIX_JOURS = 10 * JOUR;
  var AIDES = {
    trier: window.LECTURE ? "Touche la note d'une offre pour voir comment elle est calculée." : matchMedia("(hover: none)").matches ? "Glisse une offre à droite pour la garder, à gauche pour l'écarter." : "Garde les offres qui te plaisent, écarte les autres.",
    interesse: "Vérifie les critères dans l'annonce, puis appuie sur « J'ai postulé ».",
    postule: "Tes candidatures, de la plus récente à la plus ancienne. Note chaque étape : relance, entretien, réponse.",
    ecarte: "Les offres que tu as écartées. Tu peux en remettre une à trier."
  };
  var VIDES = {
    trier: ["Tout est trié", "Les nouvelles offres apparaîtront ici."],
    interesse: ["Aucune offre gardée pour l'instant", "Dans « À trier », appuie sur « Je garde »."],
    postule: ["Pas encore de candidature", "Dans « Gardées », appuie sur « J'ai postulé »."],
    ecarte: ["Rien d'écarté", ""]
  };

  // ---------- petits outils ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function pluriel(n, mot) { return n + " " + mot + (n > 1 ? "s" : ""); }
  function jour(iso) { return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); }
  function accord(n, m, f) { return n > 1 ? (f ? m + "es" : m + "s") : (f ? m + "e" : m); }
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- mémoire de l'appareil ----------
  var memo = { statuts: {}, verif: {}, notes: {}, fiches: {}, vues: {}, prefs: {}, connues: null, derniere: null, refConnues: null, refDate: null };
  try {
    var lu = JSON.parse(localStorage.getItem(SITE.cle) || "null");
    if (lu) memo = Object.assign(memo, lu);
  } catch (e) { /* navigation privée : on repart de zéro */ }
  function sauver() { try { localStorage.setItem(SITE.cle, JSON.stringify(memo)); } catch (e) { /* tant pis */ } miroir(); }

  // ---------- sauvegarde de secours ----------
  // Le navigateur peut vider le localStorage (Safari après quelques jours sans visite, nettoyage du stockage).
  // Chaque changement est donc recopié dans IndexedDB (+ une copie par jour, 7 jours), et le stockage est
  // demandé « persistant » pour que le navigateur ne le supprime pas. Si la mémoire démarre vide alors
  // qu'une copie existe, les choix sont restaurés tout seuls (voir la fin du fichier).
  var IDB_NOM = "memoire:" + SITE.cle, tMiroir = null;
  function idb(mode, fn) {
    return new Promise(function (ok, ko) {
      try {
        var r = indexedDB.open(IDB_NOM, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
        r.onerror = function () { ko(r.error); };
        r.onsuccess = function () {
          var db = r.result, tx = db.transaction("kv", mode), res = fn(tx.objectStore("kv"));
          tx.oncomplete = function () { db.close(); ok(res && res.result); };
          tx.onerror = tx.onabort = function () { db.close(); ko(tx.error); };
        };
      } catch (e) { ko(e); }
    });
  }
  function miroir() {
    if (!window.indexedDB || tMiroir) return;
    tMiroir = setTimeout(function () {
      tMiroir = null;
      if (!Object.keys(memo.statuts).length) return;   // jamais écraser une copie par un état vide
      var copie = JSON.parse(JSON.stringify(memo)), jour = new Date().toISOString().slice(0, 10);
      idb("readwrite", function (st) {
        st.put(copie, "courant"); st.put(copie, "jour:" + jour);
        var k = st.getAllKeys();
        k.onsuccess = function () { k.result.filter(function (x) { return /^jour:/.test(x); }).sort().slice(0, -7).forEach(function (x) { st.delete(x); }); };
      }).catch(function () { /* pas d'IndexedDB (navigation privée) : tant pis */ });
    }, 700);
  }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* tant pis */ }
  var prefs = memo.prefs;
  if (!prefs.objectif) prefs.objectif = SITE.objectifDefaut;
  if (!prefs.tri) prefs.tri = "pertinence";
  if (SITE.compat && !prefs.triCompat) { prefs.tri = "compat"; prefs.triCompat = 1; }   // une fois : la note devient le tri par défaut

  // ---------- les offres ----------
  var NOMS_VILLES = {};
  function preparer(o) {
    o.type = SITE.typeEmployeur(o);
    var v = SITE.ville(o);
    o.ville = v[0] || norm(v[1]);
    NOMS_VILLES[o.ville] = v[1];
    if (SITE.contrat) o.contrat = SITE.contrat(o);
    return o;
  }
  var offres = [], parUrl = {};
  (DATA.meilleures || []).forEach(function (o) { offres.push(Object.assign({ proche: true }, o)); });
  (DATA.autres || []).forEach(function (o) { offres.push(Object.assign({ proche: false }, o)); });
  offres.forEach(function (o) { preparer(o); parUrl[o.url] = o; });

  // Une fiche courte de chaque offre suivie est gardée : quand le bot retire une
  // annonce de sa liste, la candidature reste visible (avec « Plus en ligne »).
  var CHAMPS_FICHE = ["titre", "entreprise", "lieu", "url", "contrat", "salaire", "site", "etoile", "infos", "premiere", "signaux", "outils"];
  function ficher(o) {
    var f = {}; CHAMPS_FICHE.forEach(function (k) { if (o[k] != null) f[k] = o[k]; });
    memo.fiches[o.url] = f;
  }
  Object.keys(memo.statuts).forEach(function (u) {
    if (parUrl[u]) ficher(parUrl[u]);
    else if (memo.fiches[u] && memo.statuts[u].s !== "ecarte") {
      var o = preparer(Object.assign({ proche: true, disparue: true }, memo.fiches[u]));
      offres.push(o); parUrl[u] = o;
    }
  });
  Object.keys(memo.fiches).forEach(function (u) { if (!memo.statuts[u]) delete memo.fiches[u]; });

  // ---------- nouveautés depuis la dernière visite ----------
  // Une « visite » commence après 30 min d'absence : recharger la page ne fait pas
  // disparaître les badges « Nouveau » de la visite en cours.
  var maintenant = Date.now();
  if (!memo.derniere || maintenant - Date.parse(memo.derniere) > 30 * 60 * 1000) {
    memo.refConnues = memo.connues;
    memo.refDate = memo.derniere;
  }
  var premiereVisite = !memo.refConnues;
  var connues = {}; (memo.refConnues || []).forEach(function (u) { connues[u] = 1; });
  var nouvelles = {};
  if (!premiereVisite) offres.forEach(function (o) { if (!o.disparue && !connues[o.url]) nouvelles[o.url] = 1; });
  var visitePrecedente = memo.refDate;
  memo.connues = offres.filter(function (o) { return !o.disparue; }).map(function (o) { return o.url; });
  memo.derniere = new Date(maintenant).toISOString();
  sauver();

  // ---------- état de l'écran ----------
  var vue = "trier", filtre = { ville: "", type: "", contrat: "", rse: false, q: "" }, voirTout = false;
  var curseur = -1; // carte choisie au clavier

  function info(o) { return memo.statuts[o.url] || {}; }

  // ---------- compétences demandées vs avancée du bootcamp ----------
  var BOOT = null;
  var OUTILS_TITRE = [["SQL", /\bsql\b/i], ["Python", /python/i], ["Power BI", /power ?bi/i], ["Excel", /excel/i], ["DAX", /\bdax\b/i],
    ["dbt", /\bdbt\b/i], ["Docker", /docker/i], ["Airflow", /airflow/i], ["BigQuery", /bigquery/i], ["ETL", /\betl\b/i],
    ["Tableau", /tableau software/i], ["Snowflake", /snowflake/i], ["Spark", /\bspark\b/i], ["Databricks", /databricks/i]];
  function outilsOffre(o) {
    if (o.outils) return o.outils;
    return OUTILS_TITRE.filter(function (x) { return x[1].test(o.titre || ""); }).map(function (x) { return x[0]; });
  }
  // état d'un outil : acquis / en cours / à venir / hors (pas au programme du bootcamp)
  function etatOutil(nom) {
    var c = SITE.bootcamp && SITE.bootcamp.outils[nom];
    if (c === "acquis") return { etat: "acquis", pct: 100 };
    if (!c) return { etat: "hors", pct: 0 };
    var comp = BOOT && BOOT.competences.filter(function (x) { return x.nom === c; })[0];
    if (!comp) return { etat: "à venir", pct: 0, comp: c };
    return { etat: comp.etat === "fait" ? "acquis" : comp.etat, pct: comp.pct, comp: c };
  }
  // ---------- note de compatibilité /10 ----------
  var MOIS_NUM = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12,
    january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
  var NOMS_MOIS = ["", "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var RX_MOIS = /(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|january|february|march|april|may|june|july|august|september|october|november|december)\s*(20\d\d)/;
  function debutOffre(o) {
    var txt = norm((o.infos || []).filter(function (x) { return /^D[ée]but/.test(x); }).join(" ") + " " + (o.titre || ""));
    var m = txt.match(RX_MOIS);
    if (m) return { mois: MOIS_NUM[m[1]] || 5, an: +m[2] };
    if ((m = txt.match(/rentree\s*(20\d\d)/))) return { mois: 9, an: +m[1] };
    if ((m = txt.match(/debut\s*:\s*(20\d\d)/))) return { mois: 0, an: +m[1] };
    return null;
  }
  // signaux que le bot publie ; secours simple si la page est plus récente que offres.js
  function signauxOffre(o) {
    if (o.signaux) return o.signaux;
    var c = String(o.contrat || "").toLowerCase();
    return { contrat: /alternan|apprenti/.test(c + " " + norm(o.titre)) ? "alternance" : /cdd/.test(c) ? "cdd" : "cdi", role: "data",
      niveau: /senior|confirm|lead|manager|exp[ée]riment/i.test(o.titre || "") ? "senior" : "", domaines: [] };
  }
  function fmtNote(n) { return n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 1 }); }
  var MAITRISE = { acquis: 1, "en cours": 0.5, "à venir": 0.12, hors: 0 };
  function evaluerCompat(o) {
    var C = SITE.compat; if (!C) return null;
    var sg = signauxOffre(o), r = [], pts = 0, plafond = 10, plafondRaison = "";
    if (sg.contrat === "inconnu" && o.contrat && o.contrat !== "inconnu") sg = Object.assign({}, sg, { contrat: o.contrat });
    function raison(signe, t) { r.push({ s: signe, t: t }); }

    // contrat (3)
    var alt = sg.contrat === "alternance";
    if (alt) { pts += 3; raison(1, "Alternance : c'est ce que tu cherches"); }
    else if (sg.contrat === "inconnu") { pts += 1.5; raison(0, "Type de contrat non précisé"); }
    else {
      pts += 0.4; plafond = C.plafondHorsAlternance;
      plafondRaison = (sg.contrat || "cdi").toUpperCase() + " : tu cherches une alternance (plafonné à " + C.plafondHorsAlternance + "/10)";
      raison(-1, (sg.contrat === "stage" ? "Stage" : sg.contrat.toUpperCase()) + " : pas une alternance");
    }
    // poste (3)
    var rp = C.roles[sg.role] != null ? C.roles[sg.role] : 0.3;
    pts += rp;
    if (rp >= 2.5) raison(1, C.roleNoms[sg.role] + " : ton objectif");
    else if (rp >= 1.2) raison(0, C.roleNoms[sg.role] + " : proche de ton objectif");
    else {
      raison(-1, C.roleNoms[sg.role] + " : éloigné de ton objectif");
      if (rp < 0.5 && C.plafondHorsData < plafond) { plafond = C.plafondHorsData; plafondRaison = plafondRaison || "Poste hors data (plafonné à " + C.plafondHorsData + "/10)"; }
    }
    // niveau (1)
    if (sg.niveau === "senior") {
      pts += 0; plafond = Math.min(plafond, C.plafondSenior);
      raison(-1, "Poste confirmé / senior" + (sg.annees ? " (" + sg.annees + " ans d'expérience demandés)" : ""));
      plafondRaison = plafondRaison || "Poste senior (plafonné à " + C.plafondSenior + "/10)";
    } else if (sg.niveau === "junior" || alt) { pts += 1; raison(1, "Accessible à un profil junior"); }
    else { pts += 0.6; raison(0, "Niveau d'expérience non précisé"); }
    // outils (2) : maîtrise actuelle (Excel…) + avancée du bootcamp
    var outils = outilsOffre(o);
    if (outils.length) {
      var tot = 0, ok = [], cours = [], non = [];
      outils.forEach(function (n) {
        var e = etatOutil(n);
        tot += e.etat === "en cours" ? 0.45 + 0.4 * (e.pct / 100) : MAITRISE[e.etat];
        (e.etat === "acquis" ? ok : e.etat === "en cours" ? cours : non).push(n);
      });
      pts += 2 * tot / outils.length;
      if (ok.length) raison(1, "Tu maîtrises : " + ok.join(", "));
      if (cours.length) raison(0, "Bootcamp en cours : " + cours.join(", "));
      if (non.length) raison(-1, "Pas encore vu : " + non.join(", "));
    } else { pts += 0.9; raison(0, "Outils non précisés dans l'annonce"); }
    // lieu (1)
    var lv = o.ville === "lille" ? "lille" : o.ville === "paris" ? "paris" : "autre";
    pts += C.lieux[lv];
    raison(lv === "lille" ? 1 : lv === "paris" ? 0 : -1, lv === "lille" ? "Métropole lilloise : à côté de chez toi" : lv === "paris" ? "Paris : déménagement à prévoir" : "Lieu éloigné");
    // début
    var d = debutOffre(o);
    if (d && C.debutCible) {
      var ecart = (d.an * 12 + (d.mois || C.debutCible.mois)) - (C.debutCible.an * 12 + C.debutCible.mois);
      var quand = (d.mois ? NOMS_MOIS[d.mois] + " " : "") + d.an;
      if (ecart < -2) { pts -= 2; raison(-1, "Début en " + quand + " : trop tôt pour ta rentrée de " + NOMS_MOIS[C.debutCible.mois] + " " + C.debutCible.an); }
      else if (ecart <= 2) { pts += 0.5; raison(1, "Début en " + quand + " : ça colle avec ta rentrée"); }
      else { pts -= 0.5; raison(-1, "Début en " + quand + " : plus tard que ta rentrée"); }
    }
    // domaine
    var proche = (sg.domaines || []).filter(function (x) { return C.domainesProches.indexOf(x) >= 0; });
    if (proche.length) { pts += 0.5; raison(1, "Domaine proche de ton expérience (" + proche.join(", ") + ")"); }

    var brute = Math.max(0, Math.min(10, pts));
    var note = Math.round(Math.min(brute, plafond) * 2) / 2;
    if (plafondRaison && brute > plafond) raison(-1, plafondRaison);
    var bande = note >= 8 ? "top" : note >= 6.5 ? "bon" : note >= C.seuil ? "moyen" : "bas";
    return { note: note, brute: brute, bande: bande, raisons: r };
  }
  function compat(o) { return o._c || (o._c = evaluerCompat(o)); }
  SITE.compatDe = compat; SITE.fmtNote = fmtNote;   // pour les boutons définis dans la configuration (en haut du fichier)
  function compatibilite(o) { var c = compat(o); return c ? c.note : 0; }
  function compatFine(o) { var c = compat(o); return c ? c.note + c.brute / 100 : 0; }   // départage les offres plafonnées
  function blocCompetences(o) {
    var l = outilsOffre(o);
    if (!SITE.bootcamp || !l.length) return null;
    var p = el("p", "s-skills");
    p.appendChild(el("span", "s-skills-titre", "Demandé :"));
    var noms = { acquis: "acquis", "en cours": "en cours", "à venir": "à venir", hors: "hors bootcamp" };
    l.forEach(function (n) {
      var e = etatOutil(n);
      var c = el("span", "s-sk s-sk--" + (e.etat === "en cours" ? "cours" : e.etat === "à venir" ? "venir" : e.etat), n);
      c.title = n + " : " + noms[e.etat] + (e.etat === "en cours" ? " (" + e.pct + " % de « " + e.comp + " » dans le bootcamp)" : "");
      p.appendChild(c);
    });
    return p;
  }
  function statut(o) { return info(o).s || "trier"; }
  function aRelancer(o) {
    var i = info(o);
    if (i.s !== "postule" || i.reponse || i.entretien || !i.d) return false;
    return Date.now() - Date.parse(i.relance || i.d) > DIX_JOURS;
  }
  function age(o) {
    if (!o.premiere) return null;
    var j = Math.floor((Date.now() - Date.parse(o.premiere)) / JOUR);
    return j <= 0 ? "aujourd'hui" : j === 1 ? "hier" : "il y a " + j + " j";
  }

  function passeFiltres(o) {
    if (filtre.ville && o.ville !== filtre.ville) return false;
    if (filtre.type && o.type !== filtre.type) return false;
    if (filtre.contrat && o.contrat !== filtre.contrat) return false;
    if (filtre.rse && !o.etoile) return false;
    var q = norm(filtre.q);
    return !q || norm(o.titre + " " + o.entreprise + " " + o.lieu + " " + (memo.notes[o.url] || "")).indexOf(q) >= 0;
  }

  // ---------- retour visuel ----------
  var minuteur = null;
  function toast(message, annuler) {
    $("s-toast-txt").textContent = message;
    $("s-toast").hidden = false;
    $("s-toast-annuler").hidden = !annuler;
    $("s-toast-annuler").onclick = function () { annuler(); $("s-toast").hidden = true; };
    clearTimeout(minuteur);
    minuteur = setTimeout(function () { $("s-toast").hidden = true; }, 5000);
  }
  function confettis(depuis) {
    if (calme) return;
    var r = depuis ? depuis.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var couleurs = ["var(--a-accent)", "var(--a-accent-soft)", "#f5b942", "#ef6f6c", "#5aa9e6", "#8fd18f"];
    for (var i = 0; i < 28; i++) {
      var c = el("i", "s-confetti");
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      c.style.left = x + "px"; c.style.top = y + "px";
      c.style.background = couleurs[i % couleurs.length];
      c.style.setProperty("--dx", Math.cos(a) * d + "px");
      c.style.setProperty("--dy", Math.sin(a) * d - 60 + "px");
      c.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      document.body.appendChild(c);
      setTimeout(function (n) { n.remove(); }.bind(null, c), 1100);
    }
  }

  // ---------- changer le statut (avec « Annuler ») ----------
  // sens : "droite" / "gauche" = la carte glisse hors de la liste avant de partir
  function changer(o, s, message, carteEl, sens) {
    if (window.LECTURE) return;
    var avant = memo.statuts[o.url] ? Object.assign({}, memo.statuts[o.url]) : null;
    function appliquer() {
      if (s === "trier") delete memo.statuts[o.url];
      else memo.statuts[o.url] = { s: s, d: new Date().toISOString() };
      if (s !== "trier") ficher(o);
      sauver(); afficher();
      toast(message, function () {
        if (avant) memo.statuts[o.url] = avant; else delete memo.statuts[o.url];
        sauver(); afficher();
      });
    }
    if (carteEl && !calme) {
      carteEl.classList.add("sort-" + (sens || "droite"));
      setTimeout(appliquer, 230);
    } else appliquer();
  }
  // étapes d'une candidature : relance, entretien, réponse
  function etape(o, cle, valeur, message) {
    if (window.LECTURE) return;
    var i = memo.statuts[o.url]; if (!i) return;
    var avant = Object.assign({}, i);
    if (i[cle] && valeur === undefined) delete i[cle];
    else i[cle] = valeur === undefined ? new Date().toISOString() : valeur;
    if (cle === "reponse") i.reponseD = new Date().toISOString();
    sauver(); afficher();
    toast(message, function () { memo.statuts[o.url] = avant; sauver(); afficher(); });
  }

  function bouton(cls, txt, fn, aria) {
    var b = el("button", "s-act " + cls, txt); b.type = "button"; b.addEventListener("click", fn);
    if (aria) b.setAttribute("aria-label", aria);
    return b;
  }

  // ---------- vérification des critères + note ----------
  function blocVerif(o) {
    var v = memo.verif[o.url] || (memo.verif[o.url] = {});
    var bloc = el("div", "s-verif");
    var titre = el("p", "s-verif-titre", "Dans l'annonce, j'ai vérifié :");
    var jauge = el("span", "s-jauge");
    titre.appendChild(jauge);
    bloc.appendChild(titre);
    var alerte = el("p", "s-alerte");
    function majAlerte() {
      var non = SITE.criteres.filter(function (c) { return v[c[0]] === "non"; }).map(function (c) { return c[1].toLowerCase(); });
      var oui = SITE.criteres.filter(function (c) { return v[c[0]] === "ok"; }).length;
      alerte.textContent = non.length ? "Ne colle pas : " + non.join(", ") + ". Tu peux l'écarter." : "";
      alerte.hidden = !non.length;
      jauge.textContent = oui + " / " + SITE.criteres.length;
      jauge.className = "s-jauge" + (oui === SITE.criteres.length ? " est-ok" : "");
    }
    SITE.criteres.forEach(function (c) {
      var ligne = el("div", "s-critere");
      ligne.appendChild(el("span", null, c[1]));
      var tri = el("span", "s-tri"); tri.setAttribute("role", "group"); tri.setAttribute("aria-label", c[1]);
      [["ok", "Oui"], ["non", "Non"]].forEach(function (choix) {
        var b = el("button", null, choix[1]); b.type = "button"; b.dataset.v = choix[0];
        b.setAttribute("aria-pressed", v[c[0]] === choix[0]);
        b.addEventListener("click", function () {
          v[c[0]] = v[c[0]] === choix[0] ? undefined : choix[0];
          tri.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", v[c[0]] === x.dataset.v); });
          sauver(); majAlerte();
        });
        tri.appendChild(b);
      });
      ligne.appendChild(tri);
      bloc.appendChild(ligne);
    });
    majAlerte();
    bloc.appendChild(alerte);
    var note = el("textarea", "s-note");
    note.rows = 1; note.placeholder = "Une note (contact, date limite…)"; note.value = memo.notes[o.url] || "";
    note.setAttribute("aria-label", "Note sur cette offre");
    note.addEventListener("input", function () { memo.notes[o.url] = note.value; sauver(); });
    bloc.appendChild(note);
    return bloc;
  }

  // ---------- suivi d'une candidature ----------
  function rappelICS(o) {
    var i = info(o);
    var base = Date.parse(i.relance || i.d) || Date.now();
    var d = new Date(base + DIX_JOURS);
    function f(x) { return x.toISOString().slice(0, 10).replace(/-/g, ""); }
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mes-offres//FR", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@mes-offres", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART;VALUE=DATE:" + f(d), "DTEND;VALUE=DATE:" + f(new Date(d.getTime() + JOUR)),
      "SUMMARY:Relancer " + (o.entreprise || "la candidature").replace(/[,;\n]/g, " "),
      "DESCRIPTION:" + (o.titre + " — " + o.url).replace(/[,;]/g, " ").replace(/\n/g, " "),
      "BEGIN:VALARM", "TRIGGER:PT9H", "ACTION:DISPLAY", "DESCRIPTION:Relance", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    telecharger("relance-" + norm(o.entreprise || "offre").replace(/[^a-z0-9]+/g, "-") + ".ics", ics, "text/calendar");
  }
  function mailRelance(o) {
    var i = info(o);
    var corps = "Bonjour,\n\nJe me permets de revenir vers vous au sujet de ma candidature au poste « " + o.titre + " »"
      + (i.d ? ", envoyée le " + jour(i.d) : "") + ". Le poste m'intéresse toujours beaucoup et je reste disponible pour un échange "
      + "si mon profil retient votre attention.\n\nBien cordialement,\n";
    return "mailto:?subject=" + encodeURIComponent("Relance — " + T.relanceObjet + " · " + o.titre) + "&body=" + encodeURIComponent(corps);
  }
  function blocSuivi(o, li) {
    var i = info(o);
    var bloc = el("div", "s-suivi-cand");
    var etapes = [["d", "Postulé"], ["relance", "Relancé"], ["entretien", "Entretien"], ["reponse", i.reponse === "non" ? "Refus" : "Réponse"]];
    var frise = el("ol", "s-frise");
    etapes.forEach(function (e) {
      var fait = !!i[e[0]];
      var pas = el("li", "s-pas" + (fait ? " est-fait" : "") + (e[0] === "reponse" && i.reponse ? (i.reponse === "oui" ? " est-oui" : " est-non") : ""));
      pas.appendChild(el("span", "s-pas-pt"));
      pas.appendChild(el("span", "s-pas-nom", e[1]));
      var date = e[0] === "reponse" ? i.reponseD : i[e[0]];
      if (fait && date) pas.appendChild(el("span", "s-pas-date", new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })));
      frise.appendChild(pas);
    });
    bloc.appendChild(frise);

    var acts = el("div", "s-mini-acts");
    if (!i.reponse) {
      acts.appendChild(bouton("s-act--mini" + (i.relance ? " est-on" : ""), i.relance ? "✓ Relancé" : "J'ai relancé", function () { etape(o, "relance", undefined, i.relance ? "Relance retirée" : "Relance notée. Prochain rappel dans 10 jours."); }));
      acts.appendChild(bouton("s-act--mini" + (i.entretien ? " est-on" : ""), i.entretien ? "✓ Entretien" : "Entretien décroché", function (e) {
        var avait = i.entretien;
        etape(o, "entretien", undefined, avait ? "Entretien retiré" : "Un entretien, bravo ! Prépare-toi bien.");
        if (!avait) confettis(e.target);
      }));
      acts.appendChild(bouton("s-act--mini s-act--oui", "Pris·e !", function (e) { etape(o, "reponse", "oui", "Félicitations !!"); confettis(e.target); confettis(li); }));
      acts.appendChild(bouton("s-act--mini s-act--non", "Refus", function () { etape(o, "reponse", "non", "Dommage. Ce n'est que partie remise."); }));
    } else {
      acts.appendChild(bouton("s-act--mini", "Effacer la réponse", function () { var x = memo.statuts[o.url]; delete x.reponseD; etape(o, "reponse", undefined, "Réponse effacée"); }));
    }
    var mail = el("a", "s-act s-act--mini", "✉ Mail de relance"); mail.href = mailRelance(o);
    acts.appendChild(mail);
    if (!i.reponse) acts.appendChild(bouton("s-act--mini", "📅 Rappel agenda", function () { rappelICS(o); toast("Rappel de relance téléchargé : ouvre-le pour l'ajouter à ton agenda."); }));
    bloc.appendChild(acts);
    return bloc;
  }

  // ---------- surligner la recherche ----------
  function surligner(parent, texte) {
    var q = norm(filtre.q).trim();
    if (!q) { parent.textContent = texte; return; }
    // index du texte normalisé → index du texte d'origine (les accents se décomposent)
    var n = "", carte = [];
    for (var i = 0; i < texte.length; i++) {
      var c = norm(texte[i]);
      for (var k = 0; k < c.length; k++) { n += c[k]; carte.push(i); }
    }
    var pos = 0, idx;
    parent.textContent = "";
    while ((idx = n.indexOf(q, pos)) >= 0) {
      var a = carte[idx], b = carte[idx + q.length - 1] + 1, debut = carte[pos] != null ? carte[pos] : texte.length;
      if (a > debut) parent.appendChild(document.createTextNode(texte.slice(debut, a)));
      parent.appendChild(el("mark", null, texte.slice(a, b)));
      pos = idx + q.length;
    }
    var reste = carte[pos] != null ? carte[pos] : texte.length;
    if (reste < texte.length) parent.appendChild(document.createTextNode(texte.slice(reste)));
  }

  // ---------- une carte ----------
  function infosManquantes(o) {
    var l = (o.infos || []).filter(function (t) { return /non précis/.test(t); }).map(function (t) { return t.split(" :")[0].toLowerCase(); });
    return l.length ? "À demander au recruteur : " + l.join(", ") : "";
  }
  function carte(o, rang) {
    var s = statut(o), i = info(o);
    var li = el("li", "s-offre" + (nouvelles[o.url] && s === "trier" ? " est-nouvelle" : "") + (o.disparue ? " est-disparue" : "") + (i.reponse === "oui" ? " est-gagnee" : ""));
    li.tabIndex = -1;
    li.dataset.url = o.url;
    if (!calme) li.style.animationDelay = Math.min(rang, 8) * 35 + "ms";
    var tete = el("div", "s-tete");
    if (aRelancer(o)) tete.appendChild(el("span", "a-chip a-chip--warn", "À relancer ?"));
    if (nouvelles[o.url]) tete.appendChild(el("span", "a-chip a-chip--good", "Nouveau"));
    if (o.disparue) tete.appendChild(el("span", "a-chip a-chip--warn", "Plus en ligne"));
    if (SITE.contrat && o.contrat) tete.appendChild(el("span", "a-chip", SITE.contratLabels[o.contrat] || o.contrat));
    if (o.etoile && SITE.etoile) tete.appendChild(el("span", "a-chip a-chip--good", SITE.etoile));
    if (o.type !== "entreprise") tete.appendChild(el("span", "a-chip", SITE.typeLabels[o.type]));
    if (o.salaire) tete.appendChild(el("span", "a-chip", o.salaire));
    if (o.note) tete.appendChild(el("span", "a-chip a-chip--warn", o.note));
    var ag = age(o);
    if (ag && s === "trier") tete.appendChild(el("span", "s-age", "repérée " + ag));
    if (memo.vues[o.url]) tete.appendChild(el("span", "s-vue", "● déjà ouverte"));
    var cp = compat(o), pq = null, badge = null;
    if (cp) {
      badge = el("button", "s-compat s-compat--" + cp.bande); badge.type = "button";
      badge.style.setProperty("--p", cp.note * 10);
      badge.appendChild(el("b", null, fmtNote(cp.note))); badge.appendChild(el("small", null, "/10"));
      badge.setAttribute("aria-label", "Compatibilité avec ton profil : " + fmtNote(cp.note) + " sur 10. Voir pourquoi.");
      badge.setAttribute("aria-expanded", "false");
      badge.title = "Compatibilité avec ton profil";
      pq = el("div", "s-pq"); pq.hidden = true;
      pq.appendChild(el("p", "s-pq-t", "Pourquoi " + fmtNote(cp.note) + " / 10 ?"));
      var ul = el("ul");
      cp.raisons.forEach(function (x) { ul.appendChild(el("li", "s-pq--" + (x.s > 0 ? "ok" : x.s < 0 ? "non" : "mid"), x.t)); });
      pq.appendChild(ul);
      badge.addEventListener("click", function () { pq.hidden = !pq.hidden; badge.setAttribute("aria-expanded", String(!pq.hidden)); });
    }

    var haut = el("div", "s-haut"), bloc = el("div", "s-corps");
    var h = el("h2", "s-titre"); var a = el("a");
    surligner(a, o.titre);
    a.href = o.url; a.target = "_blank"; a.rel = "noopener"; h.appendChild(a);
    bloc.appendChild(h);
    var meta = el("p", "s-meta");
    surligner(meta, [o.entreprise, o.lieu, o.site ? "via " + o.site : ""].filter(Boolean).join(" · "));
    bloc.appendChild(meta);
    haut.appendChild(bloc);
    if (badge) haut.appendChild(badge);
    li.appendChild(haut);
    // début / rythme / durée : une étiquette quand l'annonce le dit, une seule ligne discrète pour le reste
    var manque = infosManquantes(o);
    (o.infos || []).forEach(function (t) { if (!/non précis/.test(t)) tete.appendChild(el("span", "a-chip a-chip--good", t)); });
    li.appendChild(tete);
    var comp = blocCompetences(o);
    if (comp) li.appendChild(comp);
    if (manque) li.appendChild(el("p", "s-manque", manque));
    if (pq) li.appendChild(pq);

    if (s === "postule") li.appendChild(blocSuivi(o, li));
    if (s === "interesse" || s === "postule") li.appendChild(blocVerif(o));

    var actions = el("div", "s-actions");
    var voir = el("a", "s-act s-act--voir", "Voir l'annonce ↗");
    voir.href = o.url; voir.target = "_blank"; voir.rel = "noopener";
    actions.appendChild(voir);
    function crochet(fn) { try { var r = fn(o, el); if (r) actions.appendChild(r); } catch (e) { if (window.console) console.error(e); } }
    if (SITE.actionToujours) crochet(SITE.actionToujours);
    if (s === "trier") {
      actions.appendChild(bouton("s-act--oui", "♥ Je garde", function () { changer(o, "interesse", "Rangée dans « Gardées »", li, "droite"); }));
      actions.appendChild(bouton("s-act--non", "✕", function () { changer(o, "ecarte", "Offre écartée", li, "gauche"); }, "Pas pour moi"));
    } else if (s === "interesse") {
      if (SITE.actionGardee) crochet(SITE.actionGardee);
      actions.appendChild(bouton("s-act--postule", "J'ai postulé", function (e) { confettis(e.target); changer(o, "postule", "Bravo ! Rangée dans « Postulé »", li, "droite"); }));
      actions.appendChild(bouton("s-act--non", "✕", function () { changer(o, "ecarte", "Offre écartée", li, "gauche"); }, "Finalement pas pour moi"));
    } else if (s === "postule") {
      if (SITE.actionPostule) crochet(SITE.actionPostule);
      actions.appendChild(bouton("", "Annuler la candidature", function () { changer(o, "interesse", "Remise dans « Gardées »", li, "gauche"); }));
    } else {
      actions.appendChild(bouton("", "Remettre à trier", function () { changer(o, "trier", "Remise dans « À trier »", li, "droite"); }));
    }
    li.appendChild(actions);
    li.querySelectorAll('a[href^="http"]').forEach(function (x) {
      if (x.href === o.url) x.addEventListener("click", function () { memo.vues[o.url] = 1; sauver(); });
    });
    if (s === "trier") glisser(li, o);
    return li;
  }

  // ---------- glisser au doigt (À trier) ----------
  function glisser(li, o) {
    var x0 = null, y0 = 0, dx = 0, actif = false;
    li.addEventListener("pointerdown", function (e) {
      if (window.LECTURE || e.pointerType !== "touch" || e.target.closest("button, a, textarea")) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; actif = false;
    });
    li.addEventListener("pointermove", function (e) {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!actif && Math.abs(e.clientY - y0) > 14 && Math.abs(dx) < 14) { x0 = null; return; }
      if (!actif && Math.abs(dx) > 14) { actif = true; li.setPointerCapture(e.pointerId); li.classList.add("est-glisse"); }
      if (actif) {
        li.style.transform = "translateX(" + dx + "px) rotate(" + dx / 40 + "deg)";
        li.dataset.glisse = dx > 50 ? "oui" : dx < -50 ? "non" : "";
      }
    });
    function fin() {
      if (x0 == null) return;
      x0 = null;
      li.classList.remove("est-glisse");
      if (actif && Math.abs(dx) > 90) {
        if (dx > 0) changer(o, "interesse", "Rangée dans « Gardées »", li, "droite");
        else changer(o, "ecarte", "Offre écartée", li, "gauche");
      } else { li.style.transform = ""; li.dataset.glisse = ""; }
      actif = false;
    }
    li.addEventListener("pointerup", fin);
    li.addEventListener("pointercancel", fin);
  }

  // ---------- tableau de bord ----------
  function lundi(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
  function suivi(compte) {
    var zone = $("s-suivi"); if (!zone) return;
    var post = Object.keys(memo.statuts).map(function (u) { return memo.statuts[u]; }).filter(function (i) { return i.s === "postule"; });
    var cetteSemaine = lundi(Date.now());
    var semaine = post.filter(function (i) { return i.d && Date.parse(i.d) >= cetteSemaine; }).length;
    var entretiens = post.filter(function (i) { return i.entretien; }).length;
    var oui = post.filter(function (i) { return i.reponse === "oui"; }).length;
    var obj = prefs.objectif;

    // anneau de l'objectif de la semaine
    var p = Math.min(1, semaine / obj), R = 34, C = 2 * Math.PI * R;
    $("s-anneau-arc").style.strokeDasharray = C;
    $("s-anneau-arc").style.strokeDashoffset = C * (1 - p);
    $("s-anneau-n").textContent = semaine;
    $("s-anneau-obj").textContent = "/ " + obj;
    $("s-suivi").classList.toggle("est-atteint", semaine >= obj);
    $("s-obj-txt").textContent = semaine >= obj ? "Objectif de la semaine atteint !" : "Encore " + pluriel(obj - semaine, "candidature") + " pour l'objectif de la semaine";

    // entonnoir
    var etapes = [["Repérées", offres.length], ["Retenues", compte.interesse + compte.postule], ["Postulé", compte.postule], ["Entretiens", entretiens], ["Pris·e", oui]];
    var max = Math.max(1, offres.length);
    var ent = $("s-entonnoir"); ent.textContent = "";
    etapes.forEach(function (e) {
      var ligne = el("div", "s-ent");
      ligne.appendChild(el("span", "s-ent-nom", e[0]));
      var barre = el("span", "s-ent-barre"); var plein = el("i");
      plein.style.width = (e[1] ? Math.max(2, e[1] / max * 100) : 0) + "%";
      barre.appendChild(plein); ligne.appendChild(barre);
      ligne.appendChild(el("b", "s-ent-n", e[1]));
      ent.appendChild(ligne);
    });

    // 8 dernières semaines
    var hist = $("s-histo"); hist.textContent = "";
    var sem = [];
    for (var k = 7; k >= 0; k--) sem.push(cetteSemaine - k * 7 * JOUR);
    var n = sem.map(function (deb) { return post.filter(function (i) { var t = Date.parse(i.d); return t >= deb && t < deb + 7 * JOUR; }).length; });
    var hmax = Math.max(obj, Math.max.apply(null, n));
    sem.forEach(function (deb, k) {
      var col = el("div", "s-col" + (n[k] >= obj ? " est-ok" : ""));
      var b = el("i"); b.style.height = Math.max(n[k] ? 6 : 2, n[k] / hmax * 100) + "%";
      col.title = "Semaine du " + jour(deb) + " : " + pluriel(n[k], "candidature");
      col.appendChild(el("span", "s-col-n", n[k] || ""));
      col.appendChild(b);
      col.appendChild(el("span", "s-col-j", new Date(deb).toLocaleDateString("fr-FR", { day: "numeric", month: "numeric" })));
      hist.appendChild(col);
    });
    var ligneObj = el("span", "s-histo-obj"); ligneObj.style.bottom = "calc(" + (obj / hmax * 100) + "% * .78 + 18px)";
    hist.appendChild(ligneObj);
    // série de semaines qui atteignent l'objectif (la semaine en cours compte si elle est déjà atteinte)
    var serie = 0;
    for (var s2 = n.length - 1; s2 >= 0; s2--) { if (n[s2] >= obj) serie++; else if (s2 !== n.length - 1) break; }
    $("s-serie").textContent = serie > 1 ? "🔥 " + serie + " semaines d'affilée à l'objectif" : "";
  }

  // ---------- plan d'action du jour + saison de recrutement ----------
  // Ce qu'il y a à faire maintenant, chaque tuile mène à la bonne liste ; et où on en est de la saison.
  var SAISON = {
    debut: "2026-12-01", rentree: "2027-09-01",
    phases: [
      { de: "2026-12-01", nom: "Préparer", conseil: "Peaufine CV et portfolio, dresse ta liste d'entreprises et envoie tes premières candidatures spontanées : les grands groupes ouvrent leurs alternances dès janvier." },
      { de: "2027-02-01", nom: "Pic des offres", conseil: "C'est le moment où il y a le plus d'offres : postule chaque semaine, relance à J+10 et continue les spontanées." },
      { de: "2027-06-01", nom: "Dernières places", conseil: "Les offres restantes partent vite : relance tout le monde, vise les PME et les ESN, et accepte les entretiens rapidement." },
      { de: "2027-09-01", nom: "Rentrée", conseil: "Rentrée du master : les entreprises recrutent encore des alternants jusqu'en octobre." }
    ]
  };
  var CLE_SPONT = SITE.cle.split(":")[0] + ":spontanees";
  function spontaneesSemaine() {
    try {
      var d = JSON.parse(localStorage.getItem(CLE_SPONT) || "{}"), deb = lundi(Date.now());
      return Object.keys(d).filter(function (k) { return Date.parse(d[k]) >= deb; }).length;
    } catch (e) { return 0; }
  }
  function allerA(v, alternance) {
    var chip = document.querySelector('.s-filtre[data-contrat="' + (alternance ? "alternance" : "") + '"]');
    if (chip && chip.getAttribute("aria-pressed") !== "true" && (alternance || filtre.contrat)) chip.click();
    choisirVue(v);
    var nav = document.querySelector(".s-onglets"); if (nav) nav.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" });
  }
  function plan(compte) {
    var zone = $("s-plan"); if (!zone || !SITE.plan) return;
    var maintenant = Date.now(), aTrier = offres.filter(function (o) { return statut(o) === "trier"; });
    var altCompat = aTrier.filter(function (o) { return o.contrat === "alternance" && (!SITE.compat || compatibilite(o) >= SITE.compat.seuil); }).length;
    var nouv = aTrier.filter(function (o) { return nouvelles[o.url]; }).length;
    var relances = offres.filter(aRelancer).length;
    var entretiens = offres.filter(function (o) { var i = info(o); return i.s === "postule" && i.entretien && !i.reponse; }).length;
    var spont = spontaneesSemaine(), objSpont = 3;
    var tuiles = [
      relances && { n: relances, t: "à relancer", d: "Envoyées il y a plus de 10 jours, sans réponse", go: function () { allerA("postule"); }, ton: "warn" },
      entretiens && { n: entretiens, t: "entretien" + (entretiens > 1 ? "s" : "") + " en cours", d: "Prépare-les et note la réponse", go: function () { allerA("postule"); }, ton: "good" },
      compte.interesse && { n: compte.interesse, t: "gardée" + (compte.interesse > 1 ? "s" : "") + " à envoyer", d: "Prépare la candidature et envoie-la", go: function () { allerA("interesse"); } },
      altCompat && { n: altCompat, t: "alternance" + (altCompat > 1 ? "s" : "") + " compatible" + (altCompat > 1 ? "s" : "") + " à trier", d: "Les offres qui collent le plus à ton profil", go: function () { allerA("trier", true); }, ton: "good" },
      nouv && { n: nouv, t: "nouvelle" + (nouv > 1 ? "s" : "") + " offre" + (nouv > 1 ? "s" : ""), d: "Arrivées depuis ta dernière visite", go: function () { allerA("trier"); } },
      { n: spont + "/" + objSpont, t: "spontanées cette semaine", d: spont >= objSpont ? "Objectif atteint, bravo" : "Une entreprise qui recrute en data prend aussi des alternants", go: function () { var b = document.querySelector('.tt-onglet[data-panneau="spontanees"]'); if (b) { b.click(); scrollTo(0, 0); } }, ton: spont >= objSpont ? "good" : "" }
    ].filter(Boolean);

    zone.textContent = "";
    var tete = el("div", "pl-tete");
    tete.appendChild(el("p", "pl-titre", "Ton plan · " + new Date(maintenant).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })));
    var jours = Math.ceil((Date.parse(SAISON.rentree) - maintenant) / JOUR);
    if (jours > 0) tete.appendChild(el("span", "a-chip pl-jours", "J-" + jours + " avant la rentrée"));
    zone.appendChild(tete);

    var grille = el("div", "pl-tuiles");
    tuiles.forEach(function (x) {
      var b = el("button", "pl-tuile" + (x.ton ? " pl-tuile--" + x.ton : "")); b.type = "button";
      b.appendChild(el("b", "pl-n", String(x.n)));
      b.appendChild(el("span", "pl-t", x.t));
      b.appendChild(el("small", "pl-d", x.d));
      b.addEventListener("click", x.go);
      grille.appendChild(b);
    });
    zone.appendChild(grille);

    // frise de la saison : de décembre à la rentrée, avec un repère « aujourd'hui »
    var t0 = Date.parse(SAISON.debut), t1 = Date.parse(SAISON.rentree) + 30 * JOUR;
    var saison = el("details", "pl-saison"), resume = el("summary"); saison.appendChild(resume);
    saison.open = !!prefs.saisonOuverte;
    resume.addEventListener("click", function () { prefs.saisonOuverte = !saison.open; sauver(); });
    var frise = el("div", "pl-frise"); frise.setAttribute("role", "img");
    var courante = SAISON.phases[0];
    SAISON.phases.forEach(function (ph, k) {
      var a = Date.parse(ph.de), b = k + 1 < SAISON.phases.length ? Date.parse(SAISON.phases[k + 1].de) : t1;
      if (maintenant >= a) courante = ph;
      var seg = el("span", "pl-seg pl-seg--" + k + (maintenant >= a && maintenant < b ? " est-courante" : ""), ph.nom);
      seg.style.flexGrow = Math.max(45, (b - a) / JOUR);   // au moins ~6 semaines de large : le nom reste lisible
      frise.appendChild(seg);
    });
    var pos = Math.max(0, Math.min(1, (maintenant - t0) / (t1 - t0)));
    var rep = el("i", "pl-rep" + (pos < .12 ? " pl-rep--g" : pos > .88 ? " pl-rep--d" : "")); rep.style.left = (pos * 100).toFixed(1) + "%"; frise.appendChild(rep);
    frise.setAttribute("aria-label", "Saison de recrutement : phase « " + courante.nom + " »");
    saison.appendChild(frise);
    var mois = el("div", "pl-mois");
    ["déc", "janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept"].forEach(function (m) { mois.appendChild(el("span", null, m)); });
    saison.appendChild(mois);
    saison.appendChild(el("p", "pl-conseil", courante.conseil));
    resume.textContent = "Saison de recrutement : " + courante.nom.toLowerCase();
    zone.appendChild(saison);
  }

  // ---------- affichage ----------
  var anciensComptes = {};
  function trier(liste) {
    if (vue === "trier") {
      var t = prefs.tri;
      liste.sort(function (a, b) {
        if (t === "recentes") return String(b.premiere || "").localeCompare(String(a.premiere || "")) || (b.score || 0) - (a.score || 0);
        if (t === "entreprise") return norm(a.entreprise).localeCompare(norm(b.entreprise));
        if (t === "compat") return compatFine(b) - compatFine(a) || (b.score || 0) - (a.score || 0) || String(b.premiere || "").localeCompare(String(a.premiere || ""));
        return (nouvelles[b.url] ? 1 : 0) - (nouvelles[a.url] ? 1 : 0) || (b.proche ? 1 : 0) - (a.proche ? 1 : 0) || (b.score || 0) - (a.score || 0);
      });
    } else {
      liste.sort(function (a, b) { return String(info(b).d).localeCompare(String(info(a).d)); });
    }
    return liste;
  }
  // ce que montre la liste en cours : filtres appliqués, offres peu compatibles mises de côté
  function listeVisible() {
    var liste = trier(offres.filter(function (o) { return statut(o) === vue && passeFiltres(o); })), cachees = 0;
    if (vue === "trier" && !voirTout && !filtre.q) {
      var visibles = SITE.compat
        ? liste.filter(function (o) { return compatibilite(o) >= SITE.compat.seuil; })
        : liste.filter(function (o) { return o.proche || nouvelles[o.url]; });
      cachees = liste.length - visibles.length;
      liste = visibles;
    }
    return { liste: liste, cachees: cachees };
  }
  function afficher() {
    var compte = { trier: 0, interesse: 0, postule: 0, ecarte: 0 };
    offres.forEach(function (o) { compte[statut(o)]++; });
    Object.keys(compte).forEach(function (k) {
      var c = $("n-" + k); c.textContent = compte[k];
      if (anciensComptes[k] != null && anciensComptes[k] !== compte[k] && !calme) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
      anciensComptes[k] = compte[k];
    });
    bulle(compte);
    suivi(compte);
    plan(compte);

    var res = listeVisible(), liste = res.liste, cachees = res.cachees;
    if (cachees && SITE.compat) $("s-plus-txt").textContent = "Ces offres collent moins à ton profil (CDI, poste confirmé, début trop tôt, lieu…). Touche la note d'une offre pour voir pourquoi.";
    var nbF = (filtre.ville ? 1 : 0) + (filtre.type ? 1 : 0) + (filtre.rse ? 1 : 0), bF = $("s-filtres-btn");
    bF.textContent = nbF ? "Filtres · " + nbF : "Filtres"; bF.classList.toggle("est-actif", nbF > 0);
    $("sw-lancer").hidden = window.LECTURE || vue !== "trier" || !liste.length;
    $("sw-n").textContent = pluriel(liste.length, "offre");

    $("s-aide").textContent = AIDES[vue];
    $("s-tri-zone").hidden = vue !== "trier";
    var ol = $("s-liste"); ol.textContent = "";
    if (!liste.length) {
      var vide = el("li", "s-vide");
      var mini = el("img", "s-mini"); mini.src = "bot.svg"; mini.alt = ""; vide.appendChild(mini);
      var filtres = filtre.ville || filtre.type || filtre.contrat || filtre.rse || filtre.q;
      vide.appendChild(el("strong", null, filtres ? "Aucune offre avec ces filtres" : cachees ? "Les plus compatibles sont triées" : VIDES[vue][0]));
      vide.appendChild(document.createTextNode(filtres ? "Enlève un filtre pour en voir plus." : cachees ? "Il reste des offres moins proches de ton profil, juste en dessous." : VIDES[vue][1]));
      if (filtres) {
        var raz = el("button", "a-btn s-raz", "Enlever les filtres"); raz.type = "button";
        raz.addEventListener("click", razFiltres);
        vide.appendChild(raz);
      }
      ol.appendChild(vide);
    }
    liste.forEach(function (o, k) { ol.appendChild(carte(o, k)); });
    curseur = Math.min(curseur, liste.length - 1);
    marquerCurseur(false);

    $("s-plus").hidden = !cachees;
    $("s-plus-btn").textContent = "Voir " + cachees + " autre" + (cachees > 1 ? "s" : "") + " offre" + (cachees > 1 ? "s" : "");
  }

  // ---------- la bulle du robot ----------
  // Un message principal, le plus utile du moment ; toucher le robot fait défiler des astuces.
  var ASTUCES = [
    "Astuce : touche « ? » sur ordinateur pour voir les raccourcis clavier (j / k pour naviguer, g pour garder, x pour écarter).",
    "Astuce : sur téléphone, glisse une offre vers la droite pour la garder, vers la gauche pour l'écarter.",
    "Astuce : une offre retirée par le bot reste dans tes listes, avec l'étiquette « Plus en ligne ».",
    "Astuce : en bas de page, « Sauvegarder » crée un fichier de tes choix, à réimporter sur un autre appareil.",
    "Astuce : dans « Postulé », le bouton « Rappel agenda » ajoute la relance à J+10 dans ton calendrier.",
    "Astuce : la recherche fouille aussi dans tes notes.",
    "Astuce : la note /10 combine le contrat (3), le poste (3), tes outils (2), le lieu (1) et le niveau demandé (1), plus le début et le domaine."
  ];
  var astuce = -1, messagePrincipal = "";
  function meilleurePiste() {
    if (!SITE.compat) return null;
    var l = offres.filter(function (o) { return statut(o) === "trier"; }).sort(function (a, b) { return compatFine(b) - compatFine(a); });
    var o = l[0];
    return o ? "Ta meilleure piste du moment : « " + o.titre + " » chez " + o.entreprise + ", " + fmtNote(compatibilite(o)) + "/10." : null;
  }
  function bulle(compte) {
    var relances = offres.filter(aRelancer).length;
    var nouvATrier = offres.filter(function (o) { return nouvelles[o.url] && statut(o) === "trier"; }).length;
    var txt;
    if (!offres.length)
      txt = T.aucune;
    else if (premiereVisite && !compte.interesse && !compte.postule && !compte.ecarte)
      txt = SITE.compat ? T.bonjourCompat(offres.length, offres.filter(function (o) { return o.contrat === "alternance"; }).length)
        : T.bonjour(pluriel(offres.length, T.des.replace(/s$/, "")));
    else if (nouvATrier)
      txt = nouvATrier + " " + (nouvATrier > 1 ? T.nouvP : T.nouv) + " depuis ta visite du " + jour(visitePrecedente) + " ! " + (nouvATrier > 1 ? (T.f ? "Elles sont" : "Ils sont") : (T.f ? "Elle est" : "Il est")) + " en haut de « À trier ».";
    else if (relances)
      txt = pluriel(relances, "candidature") + " envoyée" + (relances > 1 ? "s" : "") + " il y a plus de 10 jours. Un petit mail de relance ?";
    else if (compte.interesse)
      txt = pluriel(compte.interesse, "offre") + " " + accord(compte.interesse, "gardé", true) + " t'attend" + (compte.interesse > 1 ? "ent" : "") + " : " + T.gardees;
    else if (compte.postule)
      txt = "Déjà " + pluriel(compte.postule, "candidature") + ", bravo ! Je te préviens dès qu'" + (T.f ? "une " : "un ") + T.nouv + " arrive.";
    else if (compte.trier)
      txt = "Encore " + pluriel(compte.trier, "offre") + " à trier. Garde celles qui te plaisent, écarte les autres.";
    else
      txt = "Tout est trié ! Je te préviens dès qu'" + (T.f ? "une " : "un ") + T.nouv + " arrive.";
    if (txt !== messagePrincipal) { messagePrincipal = txt; astuce = -1; parler(txt); }
  }
  function parler(txt) {
    var b = $("s-bulle");
    if (b.textContent !== txt) { b.textContent = txt; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }
  }
  var robot = document.querySelector(".s-mii-cadre");
  if (robot) {
    robot.setAttribute("role", "button"); robot.tabIndex = 0;
    robot.setAttribute("aria-label", "Une astuce du robot");
    var parle = function () {
      var liste = meilleurePiste() ? [meilleurePiste()].concat(ASTUCES) : ASTUCES;
      astuce = (astuce + 1) % (liste.length + 1);
      parler(astuce === liste.length ? messagePrincipal : liste[astuce]);
      if (!calme) { robot.classList.remove("saute"); void robot.offsetWidth; robot.classList.add("saute"); }
    };
    robot.addEventListener("click", parle);
    robot.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); parle(); } });
  }

  if (DATA.date) $("s-maj").textContent = "Liste mise à jour le " + jour(DATA.date + "T12:00:00Z");

  // ---------- onglets, filtres, tri ----------
  function choisirVue(v) {
    vue = v; curseur = -1;
    document.querySelectorAll(".s-onglet").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.vue === v); });
    afficher();
  }
  document.querySelectorAll(".s-onglet[data-vue]").forEach(function (b) {
    b.addEventListener("click", function () { choisirVue(b.dataset.vue); });
  });
  function groupe(attr) {
    var zone = document.querySelectorAll(".s-filtre[data-" + attr + "]");
    if (!zone.length) return;
    zone[0].parentNode.addEventListener("click", function (e) {
      var b = e.target.closest(".s-filtre[data-" + attr + "]"); if (!b) return;
      filtre[attr] = b.dataset[attr];
      document.querySelectorAll(".s-filtre[data-" + attr + "]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      afficher();
    });
  }
  function razFiltres() {
    filtre = { ville: "", type: "", contrat: "", rse: false, q: "" };
    $("s-cherche").value = "";
    document.querySelectorAll(".s-filtre").forEach(function (x) {
      var attr = ["ville", "type", "contrat"].filter(function (a) { return x.dataset[a] != null; })[0];
      x.setAttribute("aria-pressed", attr ? x.dataset[attr] === "" : "false");
    });
    afficher();
  }
  // pastilles de ville construites d'après les offres, avec leur nombre
  var comptes = {}, comptesContrat = {};
  offres.forEach(function (o) { comptes[o.ville] = (comptes[o.ville] || 0) + 1; comptesContrat[o.contrat] = (comptesContrat[o.contrat] || 0) + 1; });
  var zoneVilles = $("f-villes");
  if (SITE.villesDynamiques && zoneVilles) {
    Object.keys(comptes).sort(function (a, b) { return comptes[b] - comptes[a]; }).forEach(function (k) {
      var b = el("button", "a-chip s-filtre", NOMS_VILLES[k] + " (" + comptes[k] + ")");
      b.type = "button"; b.dataset.ville = k; b.setAttribute("aria-pressed", "false"); zoneVilles.appendChild(b);
    });
  } else {
    document.querySelectorAll(".s-filtre[data-ville]").forEach(function (b) {
      var k = b.dataset.ville; if (k) b.textContent += " (" + (comptes[k] || 0) + ")";
    });
  }
  document.querySelectorAll(".s-filtre[data-contrat]").forEach(function (b) {
    var k = b.dataset.contrat; b.textContent += " (" + (k ? (comptesContrat[k] || 0) : offres.length) + ")";
  });
  groupe("ville"); groupe("type"); groupe("contrat");
  if ($("f-rse")) $("f-rse").addEventListener("click", function () { filtre.rse = !filtre.rse; this.setAttribute("aria-pressed", filtre.rse); afficher(); });
  var attente;
  $("s-cherche").addEventListener("input", function (e) { clearTimeout(attente); attente = setTimeout(function () { filtre.q = e.target.value; afficher(); }, 120); });
  $("s-filtres-btn").addEventListener("click", function () {
    var ouvert = document.querySelector(".s-filtres").classList.toggle("est-ouvert");
    this.setAttribute("aria-expanded", String(ouvert));
  });
  $("s-plus-btn").addEventListener("click", function () { voirTout = true; afficher(); });
  $("s-tri").value = prefs.tri;
  $("s-tri").addEventListener("change", function () { prefs.tri = this.value; sauver(); afficher(); });

  // objectif de la semaine
  function objectif(d) { prefs.objectif = Math.max(1, Math.min(30, prefs.objectif + d)); sauver(); afficher(); }
  $("s-obj-moins").addEventListener("click", function () { objectif(-1); });
  $("s-obj-plus").addEventListener("click", function () { objectif(1); });
  var details = $("s-suivi-details");
  if (prefs.suiviOuvert) details.open = true;
  details.addEventListener("toggle", function () { prefs.suiviOuvert = details.open; sauver(); });

  (DATA.liens || []).forEach(function (l) {
    var a = el("a", null, l[0]); a.href = l[2]; a.target = "_blank"; a.rel = "noopener";
    a.appendChild(el("small", null, l[1]));
    $("s-liens").appendChild(a);
  });

  // ---------- clavier ----------
  function cartes() { return Array.prototype.slice.call(document.querySelectorAll("#s-liste .s-offre")); }
  function marquerCurseur(focus) {
    cartes().forEach(function (c, k) { c.classList.toggle("est-choisie", k === curseur); });
    var c = cartes()[curseur];
    if (c && focus) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: "center", behavior: calme ? "auto" : "smooth" }); }
  }
  function offreCurseur() { var c = cartes()[curseur]; return c ? parUrl[c.dataset.url] : null; }
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) {
      if (e.key === "Escape") t.blur();
      return;
    }
    var k = e.key, n = cartes().length, o, c;
    if (k === "Escape") { $("s-aide-clavier").hidden = true; return; }
    if (k === "?") { $("s-aide-clavier").hidden = !$("s-aide-clavier").hidden; return; }
    var po = document.getElementById("tp-offres"); if (po && po.hidden) return;
    if (k === "/") { e.preventDefault(); $("s-cherche").focus(); return; }
    if (k >= "1" && k <= "4") { choisirVue(["trier", "interesse", "postule", "ecarte"][k - 1]); return; }
    if (k === "j" || k === "ArrowDown" && curseur >= 0) { if (n) { e.preventDefault(); curseur = Math.min(n - 1, curseur + 1); marquerCurseur(true); } return; }
    if (k === "k" || k === "ArrowUp" && curseur >= 0) { if (n) { e.preventDefault(); curseur = Math.max(0, curseur - 1); marquerCurseur(true); } return; }
    o = offreCurseur(); c = cartes()[curseur];
    if (!o || (window.LECTURE && k !== "o" && k !== "Enter")) return;
    var s = statut(o);
    if (k === "o" || k === "Enter") { memo.vues[o.url] = 1; sauver(); window.open(o.url, "_blank", "noopener"); afficher(); }
    else if (k === "g" && s === "trier") changer(o, "interesse", "Rangée dans « Gardées »", c, "droite");
    else if (k === "x" && (s === "trier" || s === "interesse")) changer(o, "ecarte", "Offre écartée", c, "gauche");
    else if (k === "p" && s === "interesse") { confettis(c); changer(o, "postule", "Bravo ! Rangée dans « Postulé »", c, "droite"); }
    else if (k === "u" && s !== "trier") changer(o, s === "postule" ? "interesse" : "trier", "Remise en arrière", c, "gauche");
  });
  $("s-aide-clavier").addEventListener("click", function (e) { if (e.target === this || e.target.closest("button")) this.hidden = true; });
  if ($("s-clavier-btn")) $("s-clavier-btn").addEventListener("click", function () { $("s-aide-clavier").hidden = false; });

  // ---------- sauvegarde / import / CSV ----------
  function telecharger(nom, contenu, type) {
    var a = el("a"); a.download = nom;
    a.href = URL.createObjectURL(new Blob([contenu], { type: type + ";charset=utf-8" }));
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var aujourdhui = new Date().toISOString().slice(0, 10);
  // Fusionne une sauvegarde (fichier ou code) dans la mémoire ; rend le nombre d'offres suivies.
  function fusionner(m) {
    ["statuts", "verif", "notes", "fiches", "vues"].forEach(function (k) { memo[k] = Object.assign({}, memo[k], m[k] || {}); });
    sauver();
    return Object.keys(m.statuts || {}).length;
  }
  // Code à copier-coller : sert à passer les choix de Safari à l'app installée (stockages séparés sur iPhone).
  function codeSauvegarde() {
    var m = {}; ["statuts", "verif", "notes", "fiches", "vues"].forEach(function (k) { m[k] = memo[k]; });
    return "memo1:" + btoa(unescape(encodeURIComponent(JSON.stringify({ site: SITE.cle, memo: m }))));
  }
  function lireCode(t) {
    var d = JSON.parse(decodeURIComponent(escape(atob(String(t).trim().replace(/^memo1:/, "")))));
    if (!d.memo || d.site !== SITE.cle) throw new Error("code");
    return d.memo;
  }
  if ($("s-copier-code")) $("s-copier-code").addEventListener("click", function () {
    var code = codeSauvegarde();
    var ok = function () { toast("Code copié. Ouvre l'autre version du site (Safari ou l'app) et appuie sur « Coller un code »."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, function () { window.prompt("Copie ce code :", code); });
    else window.prompt("Copie ce code :", code);
  });
  // Android / mobiles : la feuille de partage envoie la sauvegarde vers Keep, WhatsApp, Drive, un e-mail… (copie hors de l'appareil)
  if ($("s-partager-code") && navigator.share) {
    $("s-partager-code").hidden = false;
    $("s-partager-code").addEventListener("click", function () {
      navigator.share({ title: "Sauvegarde de mes choix", text: codeSauvegarde() }).catch(function () { /* annulé */ });
    });
  }
  if ($("s-coller-code")) $("s-coller-code").addEventListener("click", function () {
    var t = window.prompt("Colle ici le code de sauvegarde copié depuis l'autre version du site :");
    if (!t) return;
    try {
      var n = fusionner(lireCode(t));
      toast("Choix retrouvés : " + pluriel(n, "offre") + ". Rechargement…");
      setTimeout(function () { location.reload(); }, 900);
    } catch (e) { toast("Ce code n'est pas valide pour cette page."); }
  });
  $("s-export").addEventListener("click", function () {
    telecharger("mes-" + T.des + "-" + aujourdhui + ".json", JSON.stringify({ site: SITE.cle, date: aujourdhui, memo: memo }, null, 1), "application/json");
    toast("Sauvegarde téléchargée. Importe-la sur un autre appareil pour retrouver tes choix.");
  });
  $("s-import").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      try {
        var d = JSON.parse(lecteur.result);
        if (!d.memo || d.site !== SITE.cle) throw new Error("fichier");
        var n = fusionner(d.memo);
        toast("Choix importés : " + pluriel(n, "offre") + ". Rechargement…");
        setTimeout(function () { location.reload(); }, 900);
      } catch (e) { toast("Ce fichier n'est pas une sauvegarde de cette page."); }
    };
    lecteur.readAsText(f);
    this.value = "";
  });
  $("s-csv").addEventListener("click", function () {
    var lignes = [["Statut", "Offre", "Entreprise", "Lieu", "Postulé le", "Relancé le", "Entretien le", "Réponse", "Note", "Lien"]];
    var noms = { interesse: "Gardée", postule: "Postulé", ecarte: "Écartée" };
    function d(x) { return x ? new Date(x).toLocaleDateString("fr-FR") : ""; }
    offres.filter(function (o) { var s = statut(o); return s === "interesse" || s === "postule"; }).forEach(function (o) {
      var i = info(o);
      lignes.push([noms[i.s], o.titre, o.entreprise, o.lieu, i.s === "postule" ? d(i.d) : "", d(i.relance), d(i.entretien), i.reponse === "oui" ? "Oui" : i.reponse === "non" ? "Non" : "", memo.notes[o.url] || "", o.url]);
    });
    var csv = lignes.map(function (l) { return l.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
    telecharger("mes-candidatures-" + aujourdhui + ".csv", "﻿" + csv, "text/csv");
  });

  // ---------- thème clair / sombre ----------
  var bTheme = $("s-theme");
  function majTheme() {
    var sombre = document.documentElement.dataset.theme === "dark";
    bTheme.textContent = sombre ? "☀" : "☾";
    bTheme.setAttribute("aria-label", sombre ? "Passer en thème clair" : "Passer en thème sombre");
    var mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.content = getComputedStyle(document.documentElement).getPropertyValue("--a-bg").trim() || mc.content;
  }
  if (bTheme) {
    majTheme();
    bTheme.addEventListener("click", function () {
      var t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("theme:" + SITE.cle, t); } catch (e) { /* tant pis */ }
      majTheme();
    });
  }

  // avancée du bootcamp : chargée en arrière-plan, la page s'affiche sans l'attendre
  if (SITE.bootcamp) {
    fetch(SITE.bootcamp.url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (b) {
      BOOT = window.BOOTCAMP = b;
      offres.forEach(function (o) { delete o._c; });   // la note dépend de l'avancée du bootcamp
      var enCours = b.competences.filter(function (c) { return c.etat === "en cours"; }).map(function (c) { return c.nom + " (" + c.pct + " %)"; });
      ASTUCES.unshift("Ton bootcamp : " + b.pct + " % des notions acquises" + (enCours.length ? ", en cours : " + enCours.join(", ") : "")
        + (b.en_cours && b.en_cours.notions.length ? ". Tu travailles " + b.en_cours.notions.join(", ") + "." : "."));
      ASTUCES.push("Astuce : chaque offre affiche les outils demandés, en vert ceux que tu maîtrises, en couleur ceux du bootcamp en cours. Trie par « Compétences » pour voir les plus accessibles.");
      afficher();
    }).catch(function () { /* pas de bootcamp.json (page ouverte en local) : on s'en passe */ });
  } else {
    var opt = document.querySelector('#s-tri option[value="compat"]');
    if (opt) opt.remove();
  }
  // ---------- restauration automatique ----------
  // Mémoire vide alors qu'une copie de secours existe : le navigateur a vidé le localStorage. On remet tout.
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  if (!Object.keys(memo.statuts).length && window.indexedDB) {
    idb("readonly", function (st) { return st.get("courant"); }).then(function (c) {
      if (c && c.statuts && Object.keys(c.statuts).length) {
        memo = Object.assign(memo, c); sauver();
        try { sessionStorage.setItem("memo-restauree", String(Object.keys(c.statuts).length)); } catch (e) { /* tant pis */ }
        location.reload();
      } else if (standalone) {
        toast("Page ouverte comme une app : ses choix sont séparés de ceux de Safari. Dans Safari, appuie sur « Copier mon code », puis ici sur « Coller un code ».");
      }
    }).catch(function () { /* tant pis */ });
  }
  try {
    var restauree = sessionStorage.getItem("memo-restauree");
    if (restauree) { sessionStorage.removeItem("memo-restauree"); toast("Tes choix ont été retrouvés (" + pluriel(+restauree, "offre") + " suivie" + (+restauree > 1 ? "s" : "") + ")."); }
  } catch (e) { /* tant pis */ }
  // ce dont le mode « Trier en rafale » (swipe.js) a besoin
  window.OFFRES = {
    liste: function () { return listeVisible().liste; },
    compat: compat, fmtNote: fmtNote, competences: blocCompetences, manque: infosManquantes, age: age,
    contrat: function (o) { return SITE.contratLabels[o.contrat] || o.contrat; },
    poser: function (o, s) {
      if (window.LECTURE) return;
      if (s === "trier") { delete memo.statuts[o.url]; delete memo.fiches[o.url]; }
      else { memo.statuts[o.url] = { s: s, d: new Date().toISOString() }; ficher(o); }
      sauver();
    },
    ouverte: function (o) { memo.vues[o.url] = 1; sauver(); },
    preparer: function (o) { return SITE.actionGardee ? SITE.actionGardee(o, el) : null; },
    afficher: afficher, voir: function (v) { allerA(v); }, calme: calme
  };

  miroir();   // première copie de secours, même sans nouveau choix

  afficher();
})();
