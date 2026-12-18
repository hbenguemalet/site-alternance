"""Enquête BMO (France Travail) : projets de recrutement des métiers data / informatique à Lille.

À relancer une fois par an (l'enquête sort en avril) :
    pip install pandas openpyxl
    python3 scripts/bmo_lille.py Base-open-data-BMO-2026.xlsx Base_open_data_BMO_2025.xlsx
Fichiers : https://www.data.gouv.fr/datasets/enquete-besoins-en-main-doeuvre-bmo
Écrit scripts/bmo_lille.json, lu par le bot (jobbot.observatoire) pour l'onglet « Marché ».

met = projets de recrutement, xmet = projets jugés difficiles. Les cases sous secret statistique
(« * ») comptent pour 0 : les totaux sont des minimums.
Métropole lilloise = bassins d'emploi « Lille » et « Roubaix-Tourcoing » (versant nord-est).
"""

import json
import re
import sys
from pathlib import Path

import pandas as pd

METIERS = {  # FAP 2021, du plus proche de la data au plus éloigné
    "M2X90": "Ingénieurs et cadres études & développement informatique (data engineer, data scientist…)",
    "M1X80": "Techniciens études & développement informatique",
    "M2X93": "Experts et consultants en systèmes d'information (BI, data…)",
    "L5X93": "Chargés d'études socio-économiques (chargé d'études, data analyst)",
    "M2X91": "Chefs de projet et directeurs de service informatique",
    "M1X81": "Techniciens production, exploitation, support informatique",
}
BASSINS_LILLE = {"LILLE", "VERSANT N-EST ROUB.TOURC."}


def lire(chemin: str) -> tuple[int, pd.DataFrame]:
    feuille = [s for s in pd.ExcelFile(chemin).sheet_names if "open_data" in s][0]
    d = pd.read_excel(chemin, sheet_name=feuille)
    annee = int(d["annee"].iloc[0])
    d = d.rename(columns={c: "bassin" for c in d.columns if re.fullmatch(r"NOMBE\d+", str(c))})
    for c in ("met", "xmet"):
        d[c] = pd.to_numeric(d[c], errors="coerce").fillna(0)
    d["Dept"], d["REG"] = d["Dept"].astype(str), d["REG"].astype(str)
    return annee, d


def chiffres(d: pd.DataFrame) -> dict:
    return {"projets": int(d.met.sum()), "difficiles": int(d.xmet.sum())}


def zones(d: pd.DataFrame) -> dict:
    return {"lille": d[(d.Dept == "59") & d.bassin.isin(BASSINS_LILLE)], "nord": d[d.Dept == "59"],
            "hdf": d[d.REG == "32"], "france": d}


def resume(chemin: str) -> dict:
    annee, d = lire(chemin)
    out = {"annee": annee, "tous": {}, "metiers": {}}
    for z, dz in zones(d).items():
        out["tous"][z] = chiffres(dz)
        for code in METIERS:
            out["metiers"].setdefault(code, {})[z] = chiffres(dz[dz["Code métier BMO"] == code])
    return out


if __name__ == "__main__":
    annees = sorted((resume(f) for f in sys.argv[1:]), key=lambda x: x["annee"], reverse=True)
    sortie = {"metiers": METIERS, "annees": annees,
              "source": "Enquête Besoins en Main-d'Œuvre, France Travail (data.gouv.fr)"}
    Path(__file__).with_name("bmo_lille.json").write_text(json.dumps(sortie, ensure_ascii=False, indent=1), "utf-8")
    for a in annees:
        print(a["annee"], a["tous"]["lille"], {k: v["lille"] for k, v in a["metiers"].items()})
