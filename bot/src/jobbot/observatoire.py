"""Observatoire du marché data à Lille (onglet « Marché » de la page), CDI et alternance.

Trois sources, réunies dans `marche-donnees.js` (window.MARCHE) à chaque passage du bot :
1. Enquête BMO de France Travail (scripts/bmo_lille.json, mise à jour une fois par an) :
   projets de recrutement des métiers data / informatique dans la métropole lilloise.
2. API La bonne alternance (LBA_API_KEY) : offres d'alternance en ligne autour de Lille,
   métier par métier (codes ROME), avec un relevé par jour gardé dans la mémoire du bot.
3. Les offres repérées par le bot (data/site_<profil>.json) : journal permanent dans
   data/observatoire_offres.json (la page, elle, oublie les offres après 21 jours),
   pour comparer CDI et alternance, Lille et Paris, salaires et outils demandés.

Lancement (dossier bot/, après `jobbot`) : `uv run python -m jobbot.observatoire`
"""

import json
import logging
import os
import re
import statistics
from collections import Counter
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import httpx

from jobbot.signaux import signaux
from jobbot.site import outils
from jobbot.sources.labonnealternance import ENDPOINT, _get

log = logging.getLogger("jobbot.observatoire")

# Métiers suivis sur La bonne alternance. L'API accepte les codes ROME 4.0 et les anciens codes :
# les deux sont interrogés, le relevé dit lesquels renvoient des offres.
ROMES = {
    "M1419": "Data analyst",
    "M1851": "Analyste décisionnel (BI)",
    "M1811": "Data engineer",
    "M1405": "Data scientist",
    "M1403": "Études socio-économiques (chargé d'études)",
    "M1805": "Études et développement informatique",
    "M1802": "Expertise et support SI",
    "M1806": "Conseil et maîtrise d'ouvrage SI",
}
LILLE = (50.6292, 3.0573)
RAYON_KM = 30
GARDER_JOURS_LBA = 400  # relevés quotidiens conservés

RX_LILLE = re.compile(r"\b59\b|\blille|roubaix|tourcoing|villeneuve|marcq|lomme|\bcroix\b|lambersart|seclin|wasquehal|"
                      r"\bhem\b|ronchin|lezennes|\bloos\b|la madeleine|mons-en-bar|faches|wambrechies|hellemmes", re.I)
RX_PARIS = re.compile(r"paris|\b75\b|\b9[234]\b|d[ée]fense|boulogne|courbevoie|puteaux|nanterre|issy|levallois|neuilly|"
                      r"saint-denis|montrouge|ivry|clichy|meudon|montreuil|vincennes|ile-de-france|île-de-france", re.I)


def zone(lieu: str) -> str:
    lieu = lieu or ""
    if RX_LILLE.search(lieu):
        return "lille"
    if RX_PARIS.search(lieu):
        return "paris"
    return "autre"


def salaire_annuel(texte: str) -> float | None:
    """« 40 000 - 60 000 € / an » → 50000 ; « 2 320 € / mois » → 27840. Brut, milieu de fourchette."""
    if not texte:
        return None
    nombres = [float(n.replace(" ", "").replace("\u202f", "").replace("\xa0", "").replace(",", "."))
               for n in re.findall(r"\d[\d \u202f\xa0]*(?:,\d+)?", texte)]
    nombres = [n for n in nombres if n >= 100]
    if not nombres:
        return None
    m = sum(nombres) / len(nombres)
    if re.search(r"mois|mensuel", texte, re.I):
        m *= 12
    elif re.search(r"\bk\b|k€", texte, re.I) and m < 1000:
        m *= 1000
    return m if 18000 <= m <= 200000 else None  # en dessous : gratification ou salaire d'alternant


# ---------- 3. journal des offres repérées par le bot ----------

def journal(site_json: Path, journal_json: Path) -> dict:
    """Ajoute au journal permanent les offres de la page (clé : lien). Le texte n'est pas gardé."""
    tous = json.loads(journal_json.read_text("utf-8")) if journal_json.exists() else {}
    page = json.loads(site_json.read_text("utf-8")) if site_json.exists() else {}
    for url, e in page.items():
        ancien = tous.get(url, {})
        s = signaux(e)
        tous[url] = {
            "titre": e.get("titre", ""), "entreprise": e.get("entreprise") or "", "lieu": e.get("lieu", ""),
            "zone": zone(e.get("lieu", "")), "contrat": s["contrat"], "role": s["role"], "niveau": s["niveau"],
            "salaire": e.get("salaire", ""), "outils": outils(f"{e.get('titre', '')} {e.get('texte', '')}"),
            "premiere": ancien.get("premiere") or e.get("premiere") or e.get("vu"), "vu": e.get("vu"),
        }
    journal_json.parent.mkdir(parents=True, exist_ok=True)
    journal_json.write_text(json.dumps(tous, ensure_ascii=False), "utf-8")
    return tous


def semaine(iso: str) -> str:
    d = datetime.fromisoformat(iso.replace("Z", "+00:00")).date()
    return (d - timedelta(days=d.weekday())).isoformat()


def stats_offres(tous: dict) -> dict:
    """Agrégats par zone : contrats, métiers, outils, employeurs, salaires, offres nouvelles par semaine."""
    out = {"total": len(tous), "depuis": min((e["premiere"] for e in tous.values() if e.get("premiere")), default=None)}
    for z in ("lille", "paris"):
        L = [e for e in tous.values() if e["zone"] == z]
        sal = {c: sorted(s for e in L if e["contrat"] == c and (s := salaire_annuel(e["salaire"])))
               for c in ("cdi", "cdd")}
        out[z] = {
            "n": len(L),
            "contrats": dict(Counter(e["contrat"] for e in L).most_common()),
            "roles": dict(Counter(e["role"] for e in L).most_common()),
            "outils": {c: dict(Counter(t for e in L if e["contrat"] == c for t in e["outils"]).most_common(12))
                       for c in ("cdi", "alternance", "tous")},
            "employeurs": Counter(e["entreprise"] for e in L if e["entreprise"]).most_common(12),
            "semaines": _par_semaine(L),
            "salaires": {c: _quartiles(v) for c, v in sal.items() if v},
            "junior": sum(1 for e in L if e["niveau"] == "junior"),
            "senior": sum(1 for e in L if e["niveau"] == "senior"),
        }
        out[z]["outils"]["tous"] = dict(Counter(t for e in L for t in e["outils"]).most_common(12))
    return out


def _par_semaine(L: list[dict]) -> dict:
    c: dict[str, dict[str, int]] = {}
    for e in L:
        if e.get("premiere"):
            k = "alternance" if e["contrat"] == "alternance" else ("cdi" if e["contrat"] == "cdi" else "autre")
            c.setdefault(semaine(e["premiere"]), {}).setdefault(k, 0)
            c[semaine(e["premiere"])][k] += 1
    return dict(sorted(c.items()))


def _quartiles(v: list[float]) -> dict:
    q = statistics.quantiles(v, n=4) if len(v) >= 4 else [v[0], statistics.median(v), v[-1]]
    return {"n": len(v), "q1": round(q[0], -2), "mediane": round(statistics.median(v), -2), "q3": round(q[-1], -2)}


# ---------- 2. La bonne alternance ----------

def lba_releve(token: str, client: httpx.Client | None = None, lat: float = LILLE[0], lon: float = LILLE[1]) -> dict:
    """Une recherche par métier autour de Lille : nombre d'offres d'alternance et d'entreprises
    « susceptibles de recruter », plus le détail des offres (dédoublonnées entre métiers)."""
    client = client or httpx.Client(timeout=30)
    par_rome, offres, entreprises = {}, {}, set()
    for code in ROMES:
        try:
            r = client.get(ENDPOINT, params={"romes": code, "latitude": lat, "longitude": lon, "radius": RAYON_KM},
                           headers={"Authorization": f"Bearer {token}", "Accept": "application/json"})
        except httpx.HTTPError as e:
            log.warning("La bonne alternance [%s] : %s", code, e)
            continue
        if r.status_code >= 400:
            log.warning("La bonne alternance [%s] : HTTP %s", code, r.status_code)
            continue
        data = r.json() if isinstance(r.json(), dict) else {"jobs": r.json()}
        jobs = data.get("jobs") or []
        recs = data.get("recruiters") or []
        par_rome[code] = {"offres": len(jobs), "entreprises": len(recs)}
        for x in recs:
            wp = x.get("workplace") or x.get("company") or {}
            cle = str(wp.get("siret") or wp.get("name") or wp.get("brand") or "")
            if cle:
                entreprises.add(cle)
        for j in jobs:
            jid = str(_get(j, "identifier", "id") or _get(j, "identifier", "partner_job_id") or "")
            if jid and jid not in offres:
                offres[jid] = lba_offre(j, code)
        log.info("La bonne alternance [%s %s] : %d offres, %d entreprises", code, ROMES[code], len(jobs), len(recs))
    return {"date": date.today().isoformat(), "par_rome": par_rome, "offres": list(offres.values()),
            "entreprises": len(entreprises)}


def lba_offre(j: dict, rome: str) -> dict:
    wp = j.get("workplace") or {}
    loc = wp.get("location") or {}
    contrat = j.get("contract") or {}
    types = contrat.get("type") or []
    diplome = _get(j, "offer", "target_diploma", "label") or _get(j, "offer", "target_diploma") or ""
    return {
        "titre": (_get(j, "offer", "title") or "").strip(),
        "entreprise": (wp.get("brand") or wp.get("name") or wp.get("legal_name") or "").strip(),
        "ville": _ville(loc.get("address") or loc.get("city") or ""),
        "rome": rome,
        "contrat": ", ".join(types) if isinstance(types, list) else str(types),
        "diplome": diplome if isinstance(diplome, str) else "",
        "debut": str(contrat.get("start") or "")[:10],
        "publiee": str(_get(j, "offer", "publication", "creation") or "")[:10],
        "taille": str(wp.get("size") or ""),
        "url": _get(j, "apply", "url") or j.get("lba_url") or "",
    }


def _ville(adresse: str) -> str:
    m = re.search(r"\b\d{5}\s+(.+)$", adresse.strip())
    return (m.group(1) if m else adresse).strip().title()


def lba_historique(releve: dict, chemin: Path) -> list[dict]:
    """Garde un relevé par jour (le dernier du jour remplace le précédent) : totaux seulement."""
    h = json.loads(chemin.read_text("utf-8")) if chemin.exists() else []
    if releve.get("par_rome"):
        ligne = {"date": releve["date"], "offres": len(releve["offres"]), "entreprises": releve.get("entreprises"),
                 "par_rome": {k: v["offres"] for k, v in releve["par_rome"].items()}}
        h = [x for x in h if x["date"] != ligne["date"]] + [ligne]
    h = sorted(h, key=lambda x: x["date"])[-GARDER_JOURS_LBA:]
    chemin.parent.mkdir(parents=True, exist_ok=True)
    chemin.write_text(json.dumps(h, ensure_ascii=False), "utf-8")
    return h


def stats_lba(releve: dict) -> dict:
    O = releve.get("offres") or []
    return {
        "date": releve.get("date"), "n": len(O), "par_rome": releve.get("par_rome") or {},
        "entreprises": releve.get("entreprises"),
        "diplomes": dict(Counter(o["diplome"] or "Non précisé" for o in O).most_common(8)),
        "contrats": dict(Counter(o["contrat"] or "Non précisé" for o in O).most_common(4)),
        "villes": dict(Counter(o["ville"] or "?" for o in O).most_common(8)),
        "employeurs": Counter(o["entreprise"] for o in O if o["entreprise"]).most_common(10),
        "offres": sorted(O, key=lambda o: o["publiee"], reverse=True)[:40],
    }


# ---------- assemblage ----------

def construire(racine: Path, data: Path, profil: str = "alternance-data", token: str | None = None,
               client: httpx.Client | None = None) -> dict:
    """racine : le site (scripts/bmo_lille.json) ; data : la mémoire du bot (branche bot-data)."""
    tous = journal(data / f"site_{profil}.json", data / "observatoire_offres.json")
    releve_path = data / "observatoire_lba.json"
    if token:
        releve = lba_releve(token, client)
        if releve["par_rome"]:
            releve_path.write_text(json.dumps(releve, ensure_ascii=False), "utf-8")
    else:
        log.warning("LBA_API_KEY vide : relevé La bonne alternance non mis à jour")
        releve = {}
    if not releve.get("par_rome") and releve_path.exists():
        releve = json.loads(releve_path.read_text("utf-8"))  # dernier relevé réussi
    histo = lba_historique(releve, data / "observatoire_lba_historique.json")
    bmo_path = racine / "scripts" / "bmo_lille.json"
    return {
        "maj": datetime.now(timezone.utc).isoformat(timespec="minutes"),
        "bmo": json.loads(bmo_path.read_text("utf-8")) if bmo_path.exists() else None,
        "lba": {**stats_lba(releve), "romes": ROMES, "rayon_km": RAYON_KM, "historique": histo} if releve else None,
        "bot": stats_offres(tous),
    }


def ecrire(marche: dict, sortie: Path) -> None:
    sortie.write_text("/* Généré par le bot (jobbot.observatoire) — ne pas modifier à la main. */\n"
                      f"window.MARCHE = {json.dumps(marche, ensure_ascii=False)};\n", "utf-8")


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    racine = Path(os.environ.get("JOBBOT_RACINE", "..")).resolve()
    data = Path(os.environ.get("JOBBOT_DATA", "data"))
    marche = construire(racine, data, token=os.environ.get("LBA_API_KEY") or None)
    ecrire(marche, racine / "marche-donnees.js")
    b = marche["bot"]
    log.info("Observatoire : %d offres au journal (Lille %d, Paris %d), alternance LBA autour de Lille : %s",
             b["total"], b["lille"]["n"], b["paris"]["n"], marche["lba"] and marche["lba"]["n"])


if __name__ == "__main__":
    main()
