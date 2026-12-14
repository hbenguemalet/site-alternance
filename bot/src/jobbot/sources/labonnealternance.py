"""Source : API officielle La bonne alternance (offres d'alternance, service public).

API gratuite, réservée aux usages non lucratifs ; jeton personnel à garder secret
(compte sur https://api.apprentissage.beta.gouv.fr, variable LBA_API_KEY dans .env).

Route : GET /api/job/v1/search?romes=…&latitude=…&longitude=…&radius=…
Réponse : {"jobs": [...], "recruiters": [...]}. On ne garde que `jobs` (offres publiées) :
`recruiters` liste des entreprises « susceptibles de recruter », sans offre.
Schéma relevé dans la doc de l'API et dans alternabot (MIT, github.com/tarikanders/alternabot).
"""

import html
import json
import logging
from pathlib import Path

import httpx

from jobbot.models import Offer

log = logging.getLogger(__name__)

ENDPOINT = "https://api.apprentissage.beta.gouv.fr/api/job/v1/search"
RAYONS = (10, 30, 60, 100)  # seuls rayons acceptés par l'API (km)
SITE = "https://labonnealternance.apprentissage.beta.gouv.fr"


class LBAError(RuntimeError):
    pass


def arrondir_rayon(km: float) -> int:
    return next((r for r in RAYONS if km <= r), RAYONS[-1])


def _get(d, *path, default=None):
    for k in path:
        if not isinstance(d, dict):
            return default
        d = d.get(k)
    return default if d is None else d


def to_offer(job: dict, city_key: str) -> Offer | None:
    title = _get(job, "offer", "title")
    jid = _get(job, "identifier", "id") or _get(job, "identifier", "partner_job_id")
    if not title or not jid:
        return None
    wp = job.get("workplace") or {}
    company = wp.get("brand") or wp.get("name") or wp.get("legal_name")
    loc = wp.get("location") or {}
    location = loc.get("address") or loc.get("city") or ""
    url = _get(job, "apply", "url") or f"{SITE}/recherche?jobId={jid}"
    return Offer(
        source="labonnealternance", source_id=str(jid), title=html.unescape(title).strip(),
        company=(company or "").strip() or None, location=location, url=url,
        description=_get(job, "offer", "description", default="") or "",
        contract="alternance", city_key=city_key,
    )


def to_recruteur(r: dict, city_key: str) -> dict | None:
    """Entreprise « susceptible de recruter en alternance » (algorithme de La bonne alternance) :
    une cible de candidature spontanée. Champs lus de façon tolérante (schéma de l'API v1)."""
    wp = r.get("workplace") or r.get("company") or {}
    nom = wp.get("brand") or wp.get("name") or wp.get("legal_name") or r.get("name")
    if not nom:
        return None
    loc = wp.get("location") or {}
    naf = _get(wp, "domain", "naf", "label") or _get(wp, "naf", "label") or wp.get("naf_label") or ""
    return {
        "nom": html.unescape(str(nom)).strip(), "ville": city_key,
        "adresse": loc.get("address") or loc.get("city") or "",
        "secteur": html.unescape(str(naf)).strip(),
        "taille": str(wp.get("size") or ""),
        "siret": str(wp.get("siret") or ""),
        "url": _get(r, "apply", "url") or "",
        "site": wp.get("website") or "",
    }


def forme(d, profondeur: int = 0):
    """Clés d'une réponse JSON (sans valeurs) pour vérifier le schéma dans les logs."""
    if isinstance(d, dict) and profondeur < 3:
        return {k: forme(v, profondeur + 1) for k, v in list(d.items())[:25]}
    if isinstance(d, list):
        return [len(d), forme(d[0], profondeur + 1) if d else None]
    return type(d).__name__


class LaBonneAlternance:
    name = "labonnealternance"

    def __init__(self, token: str, villes: dict, romes: list[str], rayon_km: int = 30,
                 client: httpx.Client | None = None, recruteurs: Path | None = None, max_recruteurs: int = 80):
        self.token, self.romes = token, romes
        self.rayon = arrondir_rayon(rayon_km)
        # Une recherche par ville qui a des coordonnées dans config.yaml (lat / lon)
        self.points = {k: (v["lat"], v["lon"]) for k, v in villes.items() if "lat" in v and "lon" in v}
        self.client = client or httpx.Client(timeout=20)
        self.recruteurs_path, self.max_recruteurs = recruteurs, max_recruteurs
        self.recruteurs: list[dict] = []
        self._forme_vue = False

    def search(self, lat: float, lon: float) -> dict:
        r = self.client.get(ENDPOINT, params={
            "romes": ",".join(self.romes[:20]), "latitude": lat, "longitude": lon, "radius": self.rayon,
        }, headers={"Authorization": f"Bearer {self.token}", "Accept": "application/json"})
        if r.status_code in (401, 403):
            raise LBAError("jeton La bonne alternance refusé : vérifier LBA_API_KEY dans .env")
        if r.status_code >= 400:
            raise LBAError(f"API La bonne alternance : erreur HTTP {r.status_code}")
        data = r.json()
        if not self._forme_vue:  # une fois par passage : structure de la réponse, pour régler la lecture
            self._forme_vue = True
            log.info("La bonne alternance : structure de la réponse %s", json.dumps(forme(data), ensure_ascii=False)[:1500])
        return data if isinstance(data, dict) else {"jobs": data}

    def fetch(self) -> list[Offer]:
        offers, seen, self.recruteurs, vus = [], set(), [], set()
        for city, (lat, lon) in self.points.items():
            data = self.search(lat, lon)
            jobs = data.get("jobs") or data.get("offers") or []
            got = [o for o in (to_offer(j, city) for j in jobs) if o and o.source_id not in seen]
            seen.update(o.source_id for o in got)
            recs = [x for x in (to_recruteur(r, city) for r in (data.get("recruiters") or data.get("recruteurs") or [])) if x]
            recs = [x for x in recs if x["nom"].lower() not in vus][: self.max_recruteurs]
            vus.update(x["nom"].lower() for x in recs)
            self.recruteurs += recs
            log.info("La bonne alternance [%s] : %d offres, %d entreprises susceptibles de recruter", city, len(got), len(recs))
            offers += got
        if self.recruteurs_path is not None:
            self.recruteurs_path.parent.mkdir(parents=True, exist_ok=True)
            self.recruteurs_path.write_text(json.dumps(self.recruteurs, ensure_ascii=False, indent=1), "utf-8")
        return offers
