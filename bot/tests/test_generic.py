from jobbot.sources.email_alerts import route_for
from jobbot.sources.email_alerts.generic import PARSERS
from jobbot.sources.francetravail import to_offer

HTML = """<table><tr><td>
<a href="https://track.x/c?url=https%3A%2F%2Fwww.welcometothejungle.com%2Ffr%2Fcompanies%2Facme%2Fjobs%2Fdata-analyst-alternance_lille&u=1">Data Analyst en alternance</a>
<p>Acme</p><p>Lille</p></td></tr>
<tr><td><a href="https://track.x/opaque/abc123">Un lien de suivi opaque</a><p>X</p><p>Y</p></td></tr></table>"""


def test_wttj_deballe_le_lien_et_ignore_le_suivi():
    offres = PARSERS["wttj"][1](HTML)
    assert len(offres) == 1
    o = offres[0]
    assert o.title == "Data Analyst en alternance" and o.company == "Acme" and o.location == "Lille"
    assert o.url.startswith("https://www.welcometothejungle.com/fr/companies/acme/jobs/")


def test_routes_pour_les_nouveaux_sites():
    for dom in ("welcometothejungle.com", "jooble.org", "adzuna.fr", "apec.fr", "francetravail.fr"):
        assert route_for(f"alertes@{dom}") is not None


def test_france_travail_to_offer():
    o = to_offer({"id": "123ABC", "intitule": "Alternant BI", "entreprise": {"nom": "Foo"},
                  "lieuTravail": {"libelle": "59 - Lille"}}, "lille")
    assert o.source_id == "123ABC" and o.url.endswith("/detail/123ABC") and o.contract == "alternance"


def test_titre_commencant_par_alternance_est_une_offre():
    html = '<table><tr><td><a href="https://www.adzuna.fr/land/ad/4567890123?se=x">Alternance - Data Analyst H/F</a><p>Acme</p><p>Lille</p></td></tr></table>'
    o = PARSERS["adzuna"][1](html)
    assert len(o) == 1 and o[0].title == "Alternance - Data Analyst H/F"


def test_jooble_away_devient_lien_propre_et_titre_seul():
    html = ('<div><a href="https://fr.jooble.org/away/-6086927524?p=1&cid=zz"><b>Data Analyst Alternance H/F</b>'
            '<span>2023 €</span><span>Expectra</span></a><p>Lille</p></div>')
    o = PARSERS["jooble"][1](html)
    assert len(o) == 1 and o[0].title == "Data Analyst Alternance H/F"
    assert o[0].url == "https://fr.jooble.org/desc/-6086927524"


def test_free_work_suit_la_redirection_mailjet(monkeypatch):
    import httpx
    from jobbot.sources.email_alerts import generic

    def h(req):
        if "mjt.lu" in req.url.host:
            return httpx.Response(302, headers={"location": "https://www.free-work.com/fr/tech-it/data-analyst/job-mission/data-analyste-lille?utm=1"})
        return httpx.Response(200)
    monkeypatch.setattr(generic, "_client", [httpx.Client(transport=httpx.MockTransport(h), follow_redirects=False)])
    monkeypatch.setitem(generic._suivis, "n", 0)
    html = '<div><a href="https://039tx.mjt.lu/lnk/abc/def">Data analyste - Social listening</a></div><a href="https://039tx.mjt.lu/lnk/x/y">Se désinscrire de ces alertes</a>'
    o = PARSERS["freework"][1](html)
    assert [x.url for x in o] == ["https://www.free-work.com/fr/tech-it/data-analyst/job-mission/data-analyste-lille"]


def test_separateurs_et_etiquettes_ne_sont_ni_entreprise_ni_lieu():
    html = ('<div><a href="https://fr.jooble.org/away/-6086927524?p=1">Data Analyst Alternance H/F</a>'
            '<p>Expectra</p><p>•</p><p>Lille</p></div>')
    o = PARSERS["jooble"][1](html)[0]
    assert o.company == "Expectra" and o.location == "Lille"
    html = ('<div><a href="https://www.adzuna.fr/land/ad/4567890123">Alternance - Data Analyst H/F</a>'
            '<p>Salaire</p><p>Lieu</p><p>Acme - Lille</p></div>')
    o = PARSERS["adzuna"][1](html)[0]
    assert o.company == "Acme" and o.location == "Lille"
