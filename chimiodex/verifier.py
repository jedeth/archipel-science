# -*- coding: utf-8 -*-
"""
verifier.py — contrôler les données du Chimiodex
=================================================
    python3 verifier.py donnees/
Vérifie ce qu'un relecteur vérifierait à la main : que chaque carte a un identifiant unique,
un nom, une illustration qui existe ; que chaque réaction respecte Lavoisier (les atomes se
conservent) et conserve les points ; que la recette d'une molécule donne sa formule et que
ses points sont bien ses doublets liants ; qu'un catalyseur rend possible une réaction qui
existe. Sort avec le code 1 à la première famille en défaut, après avoir tout listé.
"""
import sys, os, re, yaml

GANTS = {"H": 1, "O": 2, "C": 4, "N": 3}
def atomes_de(f):
    a = {}
    for el, n in re.findall(r"([A-Z][a-z]?)(\d*)", f): a[el] = a.get(el, 0) + (int(n) if n else 1)
    return a
def doublets(a): return sum(n * GANTS[el] for el, n in a.items()) / 2
def normaliser(eq): return re.sub(r"\s+", " ", eq.replace("→", "->")).replace(" + ", "+").replace(" -> ", "->").strip()

def charger(dossier):
    jeux = {}
    for nom in ("lignees", "molecules", "molecules-evolution", "systeme"):
        with open(os.path.join(dossier, nom + ".yaml"), encoding="utf-8") as f: jeux[nom] = yaml.safe_load(f)
    return jeux

def verifier(dossier):
    jeux = charger(dossier); erreurs = []; ids = set(); n = 0
    for nom, jeu in jeux.items():
        for c in jeu["cartes"]:
            n += 1
            if c["id"] in ids: erreurs.append("identifiant en double : " + c["id"])
            ids.add(c["id"])
            for champ in ("nom", "sous_titre", "illustration", "famille"):
                if not c.get(champ): erreurs.append("%s : champ « %s » vide" % (c["id"], champ))
            chemin = os.path.normpath(os.path.join(dossier, c.get("illustration", "")))
            if not os.path.exists(chemin): erreurs.append("%s : illustration introuvable %s" % (c["id"], chemin))
            if c.get("verso") is not None and not c["verso"].get("sections"): erreurs.append("%s : verso sans section" % c["id"])
    # les molécules
    formules = {}
    for c in jeux["molecules"]["cartes"]:
        ch = c["chimie"]; formules[ch["formule"]] = c["id"]
        if atomes_de(ch["formule"]) != ch["atomes"]: erreurs.append("%s : atomes ≠ formule" % c["id"])
        if dict((el, k) for el, k in ch["recette"]) != ch["atomes"]: erreurs.append("%s : la recette ne donne pas la formule" % c["id"])
        if ch["points"] != doublets(ch["atomes"]): erreurs.append("%s : points %s ≠ doublets %s" % (c["id"], ch["points"], doublets(ch["atomes"])))
        if "geometrie" in ch:
            if [a[0] for a in ch["geometrie"]].count("H") != ch["atomes"].get("H", 0) or len(ch["geometrie"]) != sum(ch["atomes"].values()): erreurs.append("%s : la géométrie n'a pas les bons atomes" % c["id"])
            val = {}
            for a, b, ordre in ch["liaisons"]: val[a] = val.get(a, 0) + ordre; val[b] = val.get(b, 0) + ordre
            for i, at in enumerate(ch["geometrie"]):
                if val.get(i, 0) != GANTS[at[0]]: erreurs.append("%s : l'atome %d (%s) a %d liaison(s) au lieu de %d gant(s)" % (c["id"], i, at[0], val.get(i, 0), GANTS[at[0]]))
    for c in jeux["molecules-evolution"]["cartes"]:
        if c["molecule"] not in ids: erreurs.append("%s : molécule de base inconnue %s" % (c["id"], c["molecule"]))
    # les réactions : Lavoisier, points, molécules connues
    equations = {normaliser(c["chimie"]["equation"]): c["id"] for c in jeux["systeme"]["cartes"] if c["famille"] == "reaction"}
    for c in jeux["systeme"]["cartes"]:
        ch = c["chimie"]
        if c["famille"] == "reaction":
            def total(cote):
                t = {}
                for coef, f in cote:
                    for el, k in atomes_de(f).items(): t[el] = t.get(el, 0) + coef * k
                return t
            g, d = total(ch["reactifs"]), total(ch["produits"])
            if g != d: erreurs.append("%s : Lavoisier n'est pas content, %s ≠ %s" % (c["id"], g, d))
            elif doublets(g) != doublets(d): erreurs.append("%s : les points ne se conservent pas" % c["id"])
            for coef, f in ch["reactifs"] + ch["produits"]:
                if f not in formules and f != "C6H12O6": erreurs.append("%s : la molécule %s n'a pas de carte" % (c["id"], f))
            if not isinstance(ch["energie"], int): erreurs.append("%s : énergie illisible" % c["id"])
        elif c["famille"] == "catalyseur":
            if normaliser(ch["rend_possible"] or "") not in equations: erreurs.append("%s : rend possible une réaction inconnue : %s" % (c["id"], ch["rend_possible"]))
    return n, erreurs

if __name__ == "__main__":
    n, erreurs = verifier(sys.argv[1] if len(sys.argv) > 1 else "donnees")
    for e in erreurs: print("✗", e)
    print("%d cartes, %d erreur(s)" % (n, len(erreurs)))
    sys.exit(1 if erreurs else 0)
