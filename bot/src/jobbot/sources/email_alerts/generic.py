"""Parsers « génériques » des alertes e-mail des sites sans parser dédié.

Principe : on cherche dans le mail les liens qui ressemblent à une page d'offre du site (motif
d'URL propre à chaque site), on prend le texte du lien comme titre, et les lignes voisines de la
carte comme entreprise et lieu. Un lien de suivi qui enveloppe l'URL de l'offre (`?url=https%3A…`)
est déballé ; un lien opaque (jeton seul) est ignoré : on ne publie jamais un lien de suivi.
Si un site change de format, il remonte dans la santé du bot (« 0 offre ») et se règle ici.
"""

import re
from collections.abc import Callable
from urllib.parse import unquote, urljoin

from bs4 import BeautifulSoup

from jobbot.models import Offer
from jobbot.sources.email_alerts.common import card_lines, stable_id

BRUIT = re.compile(
    r"^(salaire|lieu|localisation|entreprise|type de contrat|contrat)\s*:?$|^(voir|candidature facile|postuler|candidater|consulter|d[ée]couvrir|en savoir|afficher|nouveau|new|sponsoris|"
    r"il y a|publi[ée]|aujourd|hier|g[ée]rer|modifier|d[ée]sinscri|se d[ée]sinscrire|unsubscribe|candidature simplifi|"
    r"\d+\s*(?:€|k€|offres?)|[0-9]+%)|"
    r"^(?:cdi|cdd|alternance|stage|apprentissage|temps (?:plein|partiel)|temps complet)$", re.I)
SUIVI_MAX = 120  # liens de suivi suivis au plus par exécution (redirections d'un expéditeur comme Mailjet)
_suivis = {"n": 0}
_client: list = []


def suivre(href: str, rx: re.Pattern) -> str | None:
    """Suit les redirections d'un lien de suivi (sans télécharger les pages) jusqu'à une URL d'offre reconnue."""
    import httpx
    if _suivis["n"] >= SUIVI_MAX:
        return None
    if not _client:
        _client.append(httpx.Client(timeout=6, follow_redirects=False, headers={"User-Agent": "jobbot (offres d'emploi perso)"}))
    url = href
    for _ in range(5):
        _suivis["n"] += 1
        try:
            r = _client[0].get(url)
        except httpx.HTTPError:
            return None
        loc = r.headers.get("location")
        if not (300 <= r.status_code < 400 and loc):
            return None
        url = urljoin(url, loc)
        if rx.search(unquote(url)):
            return url
    return None


def make_parser(source: str, offer_rx: str, id_group: int = 1, canon: Callable[[re.Match], str] | None = None,
                suivi: str | None = None) -> Callable[[str], list[Offer]]:
    """`suivi` : motif des liens de suivi (ex. Mailjet) dont la redirection mène à l'offre ; ils sont suivis
    seulement pour les liens dont le texte ressemble à un titre d'offre."""
    rx = re.compile(offer_rx, re.I)
    rx_suivi = re.compile(suivi, re.I) if suivi else None

    def parse(html: str) -> list[Offer]:
        soup = BeautifulSoup(html, "lxml")
        found: dict[str, tuple[str, str, object]] = {}
        for a in soup.find_all("a", href=True):
            href = unquote(a["href"])
            textes = list(a.stripped_strings)
            # Le titre est le premier texte du lien : les suivants sont le salaire, l'entreprise, le lieu…
            titre = textes[0] if textes and len(textes[0]) >= 6 else " ".join(textes)
            m = rx.search(href)
            if not m and rx_suivi and rx_suivi.search(href) and len(titre) >= 12 and not BRUIT.match(titre):
                final = suivre(a["href"], rx)
                m = rx.search(unquote(final)) if final else None
            if not m or len(titre) < 6 or BRUIT.match(titre):
                continue
            oid = m.group(id_group)
            url = canon(m) if canon else m.group(0)
            if oid not in found or len(titre) > len(found[oid][0]):
                found[oid] = (titre[:160], url, a)
        offers = []
        for oid, (titre, url, a) in found.items():
            lignes = [x for x in card_lines(a, min_lines=3) if x != titre and not BRUIT.match(x)]
            lignes = [x for x in lignes if len(x) <= 70 and re.search(r"\w", x)]   # sans les séparateurs « • »
            entreprise, lieu = (lignes[0] if lignes else None), (lignes[1] if len(lignes) > 1 else "")
            if entreprise and not lieu and " - " in entreprise:  # « Entreprise - Ville » (Adzuna)
                entreprise, lieu = (x.strip() for x in entreprise.rsplit(" - ", 1))
            offers.append(Offer(
                source=source, source_id=oid if len(oid) <= 60 else stable_id(oid), title=titre,
                company=entreprise, location=lieu, url=url,
            ))
        return offers

    return parse


# source → (domaine d'expédition, motif de l'URL de l'offre ; le groupe 1 est l'identifiant)
SITES: dict[str, tuple[str, str]] = {
    "wttj": ("welcometothejungle.com", r"https://www\.welcometothejungle\.com/fr/companies/[\w-]+/jobs/([\w-]+)"),
    "jooble": ("jooble.org", r"https://fr\.jooble\.org/(?:desc|away|emploi)/(-?\d+)"),
    "adzuna": ("adzuna.fr", r"https://www\.adzuna\.fr/(?:details|land/ad)/(\d+)"),
    "freework": ("free-work.com", r"https://www\.free-work\.com/fr/[\w/-]*?/job-mission/([\w-]+)"),
    "jobijoba": ("jobijoba.com", r"https://www\.jobijoba\.com/fr/[\w/-]*?/([\w-]{12,})"),
    "meteojob": ("meteojob.com", r"https://www\.meteojob\.com/(?:jobs|offre)[\w/-]*?/([\w-]{8,})"),
    "wizbii": ("wizbii.com", r"https://www\.wizbii\.com/offre-emploi/([\w-]+)"),
    "jobteaser": ("jobteaser.com", r"https://www\.jobteaser\.com/fr/job-offers/([\w-]+)"),
    "walt": ("walt.community", r"https://(?:www\.)?walt\.community/(?:job|offre)s?/([\w-]+)"),
    "apec": ("apec.fr", r"https://www\.apec\.fr/candidat/recherche-emploi\.html/emploi/detail-offre/([\w]+)"),
    "francetravail": ("francetravail.fr", r"https://candidat\.francetravail\.fr/offres/recherche/detail/(\w+)"),
    "unejeune": ("1jeune1solution.gouv.fr", r"https://www\.1jeune1solution\.gouv\.fr/(?:apprentissage|emplois)/([\w-]+)"),
    "studyrama": ("studyrama-emploi.com", r"https://www\.studyrama-emploi\.com/[\w/-]*?offre[\w/-]*?-(\d+)"),
    "letudiant": ("letudiant.fr", r"https://www\.letudiant\.fr/jobs-stages-alternance/[\w/-]*?-(\d+)\.html"),
    "regionsjob": ("regionsjob.com", r"https://www\.regionsjob\.com/[\w/-]*?offre[\w/-]*?-(\d+)"),
    "labonnealternance": ("apprentissage.beta.gouv.fr", r"https://labonnealternance\.apprentissage\.beta\.gouv\.fr/[\w/?=&.-]*?jobId=([\w-]+)"),
    "bnp": ("jobalerts.bnpparibas.com", r"https://group\.bnpparibas/(?!mail/)[\w-]+/[\w-]+/([\w-]{12,})"),
    "glassdoor": ("glassdoor.fr", r"https://www\.glassdoor\.fr/job-listing/[\w/.-]*?jobListingId=(\d+)"),
}
CANON = {"jooble": lambda m: f"https://fr.jooble.org/desc/{m.group(1)}"}
SUIVI = {"freework": r"mjt\.lu/lnk/"}
PARSERS = {src: (dom, make_parser(src, rx, canon=CANON.get(src), suivi=SUIVI.get(src))) for src, (dom, rx) in SITES.items()}
