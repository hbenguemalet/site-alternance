#!/usr/bin/env python3
"""Compare offres.js (publié par le robot) à la version d'avant ce passage et écrit alertes.md s'il y a de
nouvelles offres bien notées. Le workflow poste alors un commentaire sur un ticket GitHub : l'appli GitHub
Mobile envoie la notification. Sans IA, sans coût de jetons."""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCORE_MIN = int(os.environ.get("SCORE_MIN", "0"))  # 0 : toutes les nouvelles offres retenues par le robot
MAX_LIGNES = 10
SITE = "https://hbenguemalet.github.io/site-alternance/"

def lire(txt):
    try:
        return json.loads(txt[txt.index("{"): txt.rindex("}") + 1])
    except Exception:
        return None

def offres(data, clefs=("meilleures", "autres")):
    return {o["url"]: o for k in clefs for o in (data or {}).get(k, []) if o.get("url")}

def main():
    base = os.environ.get("BASE_SHA") or os.environ.get("GITHUB_SHA") or "HEAD"
    r = subprocess.run(["git", "show", f"{base}:offres.js"], cwd=ROOT, capture_output=True, text=True)
    avant = lire(r.stdout) if r.returncode == 0 else None
    apres = lire((ROOT / "offres.js").read_text(encoding="utf-8"))
    f = ROOT / "alertes.md"
    nouvelles = []
    if avant is not None and apres is not None:
        anciennes = offres(avant)
        nouvelles = sorted((o for u, o in offres(apres, ("meilleures",)).items() if u not in anciennes and (o.get("score") or 0) >= SCORE_MIN),
                           key=lambda o: -(o.get("score") or 0))
    if nouvelles:
        lignes = [f"- **{o['titre'][:90]}** · {o.get('entreprise','')}, {o.get('lieu','')} · score {o.get('score')} · [voir l'offre]({o['url']})"
                  for o in nouvelles[:MAX_LIGNES]]
        plus = f"\n\n… et {len(nouvelles) - MAX_LIGNES} autres sur le site." if len(nouvelles) > MAX_LIGNES else ""
        n = len(nouvelles)
        f.write_text(f"@hbenguemalet {n} nouvelle{'s' if n > 1 else ''} offre{'s' if n > 1 else ''}{f' (score {SCORE_MIN} ou plus)' if SCORE_MIN else ''} :\n\n"
                     + "\n".join(lignes) + plus + f"\n\n[Ouvrir la page alternance]({SITE})\n", encoding="utf-8")
    elif f.exists():
        f.unlink()
    print(len(nouvelles))
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as o:
            o.write(f"n={len(nouvelles)}\n")

if __name__ == "__main__":
    sys.exit(main())
