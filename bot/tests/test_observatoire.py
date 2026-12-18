import json

import httpx

from jobbot import observatoire as obs


def test_salaire_annuel():
    assert obs.salaire_annuel("40 000 - 60 000 € / an") == 50000
    assert obs.salaire_annuel("2 320 € / mois") == 27840
    assert obs.salaire_annuel("492,22 - 1 823,03 € / mois") is None  # gratification alternance : hors CDI
    assert obs.salaire_annuel("") is None


def test_zone():
    assert obs.zone("Marcq-en-Barœul - 59") == "lille"
    assert obs.zone("Paris 13e - 75") == "paris"
    assert obs.zone("Meudon - 92") == "paris"
    assert obs.zone("Lyon") == "autre"


def job(i, rome_titre):
    return {"identifier": {"id": f"j{i}"}, "offer": {"title": rome_titre, "target_diploma": {"label": "Bac+5"},
            "publication": {"creation": "2026-12-10T08:00:00Z"}},
            "workplace": {"name": "ACME", "location": {"address": "1 rue X 59000 LILLE"}},
            "contract": {"type": ["Apprentissage"], "start": "2027-09-01"}, "apply": {"url": "https://x/j"}}


def test_construire(tmp_path):
    data, racine = tmp_path / "data", tmp_path
    data.mkdir()
    (data / "site_alternance-data.json").write_text(json.dumps({
        "u1": {"titre": "Data Engineer H/F", "entreprise": "A", "lieu": "Lille - 59", "contrat": "CDI",
               "salaire": "40 000 - 50 000 € / an", "texte": "Python, dbt, GCP", "vu": "2026-12-10T10:00:00+00:00"},
        "u2": {"titre": "Alternance Data Analyst", "entreprise": "B", "lieu": "Paris", "contrat": "",
               "salaire": "", "texte": "Power BI", "vu": "2026-12-11T10:00:00+00:00"}}), "utf-8")

    def reponse(req):
        code = req.url.params["romes"]
        jobs = [job(1, "Alternance data analyst")] if code == "M1419" else []
        if code == "M1805":
            jobs = [job(1, "Alternance data analyst"), job(2, "Alternance dev")]
        recs = [{"workplace": {"siret": f"{code}{i}" if i else "commun"}} for i in range(3)]
        return httpx.Response(200, json={"jobs": jobs, "recruiters": recs})

    client = httpx.Client(transport=httpx.MockTransport(reponse))
    m = obs.construire(racine, data, token="t", client=client)
    assert m["bot"]["lille"]["contrats"] == {"cdi": 1}
    assert m["bot"]["paris"]["contrats"] == {"alternance": 1}
    assert m["bot"]["lille"]["salaires"]["cdi"]["mediane"] == 45000
    assert m["lba"]["n"] == 2  # dédoublonnées entre métiers
    assert m["lba"]["par_rome"]["M1805"] == {"offres": 2, "entreprises": 3}
    assert m["lba"]["villes"] == {"Lille": 2}
    assert m["lba"]["entreprises"] == 1 + 2 * len(obs.ROMES)  # « commun » compté une fois
    assert len(m["lba"]["historique"]) == 1
    # sans jeton : le dernier relevé réussi est réutilisé, le journal garde les offres
    (data / "site_alternance-data.json").write_text("{}", "utf-8")
    m2 = obs.construire(racine, data, token=None)
    assert m2["lba"]["n"] == 2 and m2["bot"]["total"] == 2
