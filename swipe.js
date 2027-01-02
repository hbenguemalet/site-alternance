/* « Trier en rafale » : les offres à trier, une par une en plein écran. Droite = garder, gauche = écarter.
   Reprend la liste affichée (filtres et tri compris). Les choix passent par window.OFFRES (app.js). */
(function () {
  "use strict";
  var A = window.OFFRES, d = document.getElementById("sw"), lancer = document.getElementById("sw-lancer");
  if (!A || !d || !lancer || !d.showModal) { if (lancer) lancer.remove(); return; }
  d.tabIndex = -1;
  var file = [], rang = 0, faits = [], occupe = false;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function bouton(cls, txt, aria, fn) {
    var b = el("button", cls, txt); b.type = "button"; if (aria) b.setAttribute("aria-label", aria);
    b.addEventListener("click", fn); return b;
  }

  function carte(o) {
    var c = el("article", "sw-carte"), cp = A.compat(o);
    var tete = el("div", "sw-tete"), titres = el("div");
    titres.appendChild(el("h2", "sw-titre", o.titre));
    titres.appendChild(el("p", "sw-ent", [o.entreprise, o.lieu].filter(Boolean).join(" · ")));
    tete.appendChild(titres);
    if (cp) {
      var n = el("div", "s-compat s-compat--" + cp.bande + " sw-note"); n.style.setProperty("--p", cp.note * 10);
      n.appendChild(el("b", null, A.fmtNote(cp.note))); n.appendChild(el("small", null, "/10")); tete.appendChild(n);
    }
    c.appendChild(tete);
    var puces = el("p", "sw-puces");
    [A.contrat(o), o.salaire].concat((o.infos || []).filter(function (t) { return !/non précis/.test(t); }), A.age(o) ? "repérée " + A.age(o) : "")
      .filter(Boolean).forEach(function (t) { puces.appendChild(el("span", "a-chip", t)); });
    c.appendChild(puces);
    if (cp) {
      var ul = el("ul", "sw-raisons");
      cp.raisons.slice().sort(function (a, b) { return b.s - a.s; }).forEach(function (x) { ul.appendChild(el("li", "s-pq--" + (x.s > 0 ? "ok" : x.s < 0 ? "non" : "mid"), x.t)); });
      var pq = el("div", "s-pq"); pq.appendChild(ul); c.appendChild(pq);
    }
    var comp = A.competences(o); if (comp) c.appendChild(comp);
    if (A.manque(o)) c.appendChild(el("p", "s-manque", A.manque(o)));
    var a = el("a", "s-act s-act--voir sw-voir", "Lire l'annonce" + (o.site ? " sur " + o.site : "") + " ↗");
    a.href = o.url; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", function () { A.ouverte(o); });
    c.appendChild(a);
    return c;
  }

  // le contenu est reconstruit à chaque carte : on rend le focus au même bouton, sinon à la fenêtre (clavier, lecteur d'écran)
  function rendre() {
    var actif = d.contains(document.activeElement) && document.activeElement.className;
    dessiner();
    var b = actif && Array.prototype.filter.call(d.querySelectorAll("button"), function (x) { return x.className === actif && !x.disabled; })[0];
    if (d.open) (b || d).focus({ preventScroll: true });
  }
  function dessiner() {
    d.textContent = ""; occupe = false;
    var fini = rang >= file.length;
    var barre = el("div", "sw-barre");
    barre.appendChild(bouton("s-rond", "✕", "Fermer", function () { d.close(); }));
    var prog = el("div", "sw-prog"), plein = el("i"); plein.style.width = (file.length ? rang / file.length * 100 : 100) + "%"; prog.appendChild(plein);
    barre.appendChild(prog);
    barre.appendChild(el("span", "sw-compte", Math.min(rang + 1, file.length) + " / " + file.length));
    d.appendChild(barre);
    if (fini) return bilan();

    var pile = el("div", "sw-pile");
    if (file[rang + 1]) { var fond = carte(file[rang + 1]); fond.classList.add("est-dessous"); fond.inert = true; fond.setAttribute("aria-hidden", "true"); pile.appendChild(fond); }
    var c = carte(file[rang]); pile.appendChild(c); d.appendChild(pile);
    glisser(c);
    var act = el("div", "sw-actions");
    var annuler = bouton("sw-btn sw-btn--petit", "↺", "Revenir à l'offre précédente", retour); annuler.disabled = !faits.length;
    act.appendChild(bouton("sw-btn sw-btn--non", "✕ Écarter", "", function () { choisir("ecarte"); }));
    act.appendChild(annuler);
    act.appendChild(bouton("sw-btn sw-btn--oui", "♥ Garder", "", function () { choisir("interesse"); }));
    d.appendChild(act);
    d.appendChild(el("p", "sw-touches", "Clavier : ← écarter · → garder · ↑ lire l'annonce · Retour arrière pour annuler"));
  }

  function choisir(s) {
    if (occupe || rang >= file.length) return;
    occupe = true;
    var o = file[rang], c = d.querySelector(".sw-carte:not(.est-dessous)");
    A.poser(o, s); faits.push({ o: o, s: s }); rang++;
    if (A.calme) return rendre();
    c.style.transform = ""; c.classList.add(s === "interesse" ? "part-droite" : "part-gauche");
    setTimeout(rendre, 220);
  }
  function retour() {
    if (occupe || !faits.length) return;
    A.poser(faits.pop().o, "trier"); rang--; rendre();
  }

  function glisser(c) {
    var x0 = null, y0 = 0, dx = 0, actif = false;
    c.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("a, button")) return; x0 = e.clientX; y0 = e.clientY; dx = 0; actif = false; });
    c.addEventListener("pointermove", function (e) {
      if (x0 == null || occupe) return;
      dx = e.clientX - x0;
      if (!actif) {
        if (Math.abs(e.clientY - y0) > 14 && Math.abs(dx) < 14) { x0 = null; return; }   // défilement vertical
        if (Math.abs(dx) < 10) return;
        actif = true; c.setPointerCapture(e.pointerId); c.classList.add("est-tiree");
      }
      c.style.transform = "translateX(" + dx + "px) rotate(" + dx / 30 + "deg)";
      c.dataset.sens = dx > 50 ? "oui" : dx < -50 ? "non" : "";
    });
    function fin(e) {
      if (x0 == null) return;
      x0 = null; c.classList.remove("est-tiree");
      if (actif && e.type === "pointerup" && Math.abs(dx) > 90) choisir(dx > 0 ? "interesse" : "ecarte");
      else { c.style.transform = ""; c.dataset.sens = ""; }
    }
    c.addEventListener("pointerup", fin); c.addEventListener("pointercancel", fin);
  }

  // fin de la pile : ce qu'on a gardé, et la suite (CV + lettre adaptés à chaque offre)
  function bilan() {
    var g = faits.filter(function (f) { return f.s === "interesse"; }).map(function (f) { return f.o; });
    var b = el("div", "sw-bilan");
    b.appendChild(el("h2", "sw-titre", g.length ? g.length + (g.length > 1 ? " offres gardées" : " offre gardée") : "Tout est trié"));
    b.appendChild(el("p", "sw-ent", g.length ? "Prépare ton CV et ta lettre pour chacune : Claude les adapte à l'annonce." : "Rien gardé cette fois. Les nouvelles offres arriveront ici."));
    var ul = el("ul", "sw-gardees");
    g.forEach(function (o) {
      var li = el("li"), t = el("div"); t.appendChild(el("b", null, o.titre)); t.appendChild(el("small", null, o.entreprise || "")); li.appendChild(t);
      var p = A.preparer(o); if (p) li.appendChild(p); ul.appendChild(li);
    });
    b.appendChild(ul);
    var bas = el("div", "s-actions");
    if (faits.length) bas.appendChild(bouton("s-act", "↺ Annuler le dernier choix", "", retour));
    bas.appendChild(bouton("s-act s-act--postule", g.length ? "Voir mes gardées" : "Revenir aux offres", "", function () { d.close(); if (g.length) A.voir("interesse"); }));
    b.appendChild(bas); d.appendChild(b);
  }

  lancer.addEventListener("click", function () {
    if (window.LECTURE) return;
    file = A.liste(); rang = 0; faits = [];
    dessiner(); d.showModal(); d.focus(); document.documentElement.classList.add("sw-ouvert");
  });
  d.addEventListener("close", function () { document.documentElement.classList.remove("sw-ouvert"); d.textContent = ""; A.afficher(); });
  d.addEventListener("keydown", function (e) {
    e.stopPropagation();   // les raccourcis de la liste ne doivent pas agir derrière
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === "ArrowRight") choisir("interesse");
    else if (e.key === "ArrowLeft") choisir("ecarte");
    else if (e.key === "Backspace") retour();
    else if (e.key === "ArrowUp") { var a = d.querySelector(".sw-carte:not(.est-dessous) .sw-voir"); if (a) a.click(); }
    else return;
    e.preventDefault();
  });
})();
