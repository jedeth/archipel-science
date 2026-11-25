# -*- coding: utf-8 -*-
"""Remplit un gabarit d'artboard avec les données des étapes, et l'écrit dans canvas/project.
Usage : python3 remplir.py Main telephone      (nom du gabarit, disposition)"""
import json, re, sys

nom, disposition = sys.argv[1], sys.argv[2]
stations = json.load(open("sortie/stations.json", encoding="utf-8"))[disposition]
titres = {s["id"]: s["titre"] for s in stations}
# Une couleur de texte assez sombre pour se lire sur du blanc, par ligne.
TEXTE = {"Le ressort": "#136f4b", "L'eau": "#0a6b74", "La mesure": "#964f14", "La vague": "#1e5c9e", "Le laboratoire": "#6f2d90"}


def accroche(resume, limite=120):
    """Garde les premières phrases du résumé, tant qu'elles tiennent dans la limite."""
    phrases = re.split(r"(?<=[.?!])\s+", resume)
    garde = phrases[0]
    for p in phrases[1:]:
        if len(garde) + 1 + len(p) > limite:
            break
        garde += " " + p
    return garde


def liens(s):
    """Écrit ce que la fiche dit des liens d'un épisode : « 1 lien allumé · 1 lien à allumer ».
    « s » * (n > 1) ajoute un s seulement quand il y en a plusieurs."""
    morceaux = []
    if s["allumes"]:
        morceaux.append("%d lien%s allumé%s" % (s["allumes"], "s" * (s["allumes"] > 1), "s" * (s["allumes"] > 1)))
    if s["eteints"]:
        morceaux.append("%d lien%s à allumer" % (s["eteints"], "s" * (s["eteints"] > 1)))
    return " · ".join(morceaux)


liste = [dict(id=s["id"], t=s["titre"], a=accroche(s["resume"]), r=s["resume"], ile=s["ile"], c=TEXTE[s["ile"]],
              e=s["etat"], x=s["x"], y=s["y"], av=titres.get(s["avant"], ""), l=liens(s)) for s in stations]
texte = open("gabarits/%s.dc.html" % nom, encoding="utf-8").read()
texte = texte.replace("/*STATIONS*/", json.dumps(liste, ensure_ascii=False, separators=(",", ":")))
pion = next(s for s in stations if s["id"] == "ep4")
texte = texte.replace("/*DEPART*/", str(int(pion["y"] / 100 * 1650 * 390 / 384 - 300)))
assert "{{{" not in texte and "/*" not in texte.split("<script type")[0]
open("canvas/project/%s.dc.html" % nom, "w", encoding="utf-8").write(texte)
print(nom, len(texte), "caractères ;", "départ du défilement :", int(pion["y"] / 100 * 1650 * 390 / 384 - 300))
