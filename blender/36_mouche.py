"""
36 · LA MOUCHE DANS LA BOÎTE
============================
Pour la carte : « La mouche dans la boîte » (île Maquette, étape 3).

Une boîte de verre, graduée le long de ses trois arêtes qui partent d'un même coin :
l'origine. Une mouche est posée en l'air, au point (3 ; 1 ; 2). Ses trois nombres sont trois
chemins, bout à bout, depuis l'origine : 3 en long (rouge), puis 1 en large (vert), puis 2 en
haut (bleu). Des pointillés pâles la rattachent au fond de la boîte.

CE QUI EST EXACT
  La boîte mesure 4 en long, 3 en large, 3 en haut ; les graduations sont à chaque unité. La
  mouche est exactement en (3 ; 1 ; 2) : abscisse 3, ordonnée 1, altitude 2, et les trois
  chemins mesurent 3, 1 et 2.
CE QUI EST ARRANGÉ
  La mouche est grosse (une unité vaut ici quelques centimètres) et ne bouge pas. Les
  couleurs des trois axes sont un choix.

    blender --background --python 36_mouche.py -- --glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

U = 0.5                        # une unité de la boîte, en unités de Blender
LONG, LARGE, HAUT = 4, 3, 3
MOUCHE = (3, 1, 2)
ORIGINE = (-1.0, -0.75, 0.0)


def ici(x, y, z):
    return (ORIGINE[0] + x * U, ORIGINE[1] + y * U, ORIGINE[2] + z * U)


def pointilles(a, b, rayon=0.008, pas=0.08):
    n = max(2, int(geo.distance(a, b) / pas))
    return geo.fusion(*(geo.cylindre(geo.entre(a, b, i / n), geo.entre(a, b, (i + 0.55) / n), rayon, cotes=6)
                        for i in range(n)))


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=geo.plus(ici(2, 1.5, 1.4), (0.0, 0.0, 0.0)), largeur=3.2, hauteur=2.4, direction=(-0.55, -1.0, 0.62))

    verre = atelier.matiere("verre", "#d5e4ec", rugosite=0.05, alpha=0.12, ombre=False)
    arete = atelier.matiere("aretes", "#7e8a99", rugosite=0.5)
    encre = atelier.matiere("graduations", atelier.ENCRE, rugosite=0.6)
    noir = atelier.matiere("mouche", "#22252b", rugosite=0.4, metal=0.3)
    ailes = atelier.matiere("ailes", "#cfe0ea", rugosite=0.1, alpha=0.45, ombre=False)
    rouge = atelier.matiere("abscisse", atelier.ROUGE, rugosite=0.4, lumiere=0.3)
    vert = atelier.matiere("ordonnee", "#2f9e44", rugosite=0.4, lumiere=0.3)
    bleu = atelier.matiere("altitude", atelier.BLEU, rugosite=0.4, lumiere=0.3)
    pale = atelier.matiere("rappels", "#8a93a6", rugosite=0.5)
    dore = atelier.matiere("origine", atelier.OR, rugosite=0.4, metal=0.6)

    # La boîte : le verre, les douze arêtes, les graduations sur les trois arêtes de l'origine.
    atelier.objet("verre", geo.pave(ici(LONG / 2, LARGE / 2, HAUT / 2), (LONG * U, LARGE * U, HAUT * U)), verre)
    coins = [ici(x, y, z) for x in (0, LONG) for y in (0, LARGE) for z in (0, HAUT)]
    aretes = [geo.cylindre(a, b, 0.012, cotes=8) for i, a in enumerate(coins) for b in coins[i + 1:]
              if sum(1 for p, q in zip(a, b) if abs(p - q) > 1e-9) == 1]
    atelier.objet("aretes", geo.fusion(*aretes), arete)
    traits = []
    for k in range(1, LONG + 1):
        traits.append(geo.cylindre(ici(k, 0, 0), geo.plus(ici(k, 0, 0), (0.0, -0.08, 0.0)), 0.01, cotes=6))
    for k in range(1, LARGE + 1):
        traits.append(geo.cylindre(ici(0, k, 0), geo.plus(ici(0, k, 0), (-0.08, 0.0, 0.0)), 0.01, cotes=6))
    for k in range(1, HAUT + 1):
        traits.append(geo.cylindre(ici(0, 0, k), geo.plus(ici(0, 0, k), (-0.06, -0.06, 0.0)), 0.01, cotes=6))
    atelier.objet("graduations", geo.fusion(*traits), encre)
    atelier.objet("origine", geo.sphere(0.045, ici(0, 0, 0)), dore)

    # Les trois chemins, bout à bout : 3 en long, 1 en large, 2 en haut.
    x, y, z = MOUCHE
    atelier.objet("en_long", geo.cylindre(ici(0, 0, 0), ici(x, 0, 0), 0.022, cotes=10), rouge)
    atelier.objet("en_large", geo.cylindre(ici(x, 0, 0), ici(x, y, 0), 0.022, cotes=10), vert)
    atelier.objet("en_haut", geo.cylindre(ici(x, y, 0), ici(x, y, z), 0.022, cotes=10), bleu)
    atelier.objet("rappels", geo.fusion(pointilles(ici(0, y, 0), ici(x, y, 0)), pointilles(ici(0, 0, z), ici(x, 0, z)),
                                        pointilles(ici(x, 0, z), ici(x, y, z))), pale)

    # La mouche, en (3 ; 1 ; 2).
    m = ici(x, y, z)
    corps = ([(m[0] + 1.6 * px, m[1] + py, m[2] + pz) for px, py, pz in geo.sphere(0.085)[0]], geo.sphere(0.085)[1])
    atelier.objet("mouche", geo.fusion(corps, geo.sphere(0.06, geo.plus(m, (0.15, 0.0, 0.01)))), noir)
    aile = ([(0.0, 0.0, 0.0), (-0.12, 0.13, 0.04), (-0.16, 0.05, 0.03)], [(0, 1, 2), (0, 2, 1)])
    atelier.objet("ailes", geo.fusion(geo.deplace(aile, geo.plus(m, (0.0, 0.03, 0.04))),
                                      geo.deplace(([(px, -py, pz) for px, py, pz in aile[0]], aile[1]), geo.plus(m, (0.0, -0.03, 0.04)))), ailes)

    atelier.legende("l'origine", geo.plus(ici(0, 0, 0), (-0.25, -0.25, -0.05)))
    atelier.legende("3 en long", geo.plus(ici(x / 2, 0, 0), (0.0, -0.32, 0.0)))
    atelier.legende("1 en large", geo.plus(ici(x, y / 2, 0), (0.32, -0.1, 0.0)))
    atelier.legende("2 en haut", geo.plus(ici(x, y, z / 2), (0.28, 0.0, 0.0)))
    atelier.legende("la mouche (3 ; 1 ; 2)", geo.plus(m, (0.0, 0.0, 0.32)))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("36_mouche", construire, __doc__)
