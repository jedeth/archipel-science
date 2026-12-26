"""
38 · EMPILER LES ÉTAGES
=======================
Pour la carte : « Empiler les étages » (île Plein, étape 5).

Une boîte de verre de 4 cubes de long, 3 de large et 3 de haut se remplit de petits cubes,
un étage après l'autre : 4 × 3 = 12 cubes par étage, trois étages, 36 cubes. Chaque étage a
sa couleur. L'image fixe montre deux étages pleins et le troisième qui commence.

CE QUI EST EXACT
  Les cubes sont tous pareils et remplissent la boîte sans trou ni chevauchement : 12 par
  étage, 3 étages, 36 en tout, longueur × largeur × hauteur.
CE QUI EST ARRANGÉ
  Les cubes descendent en glissant doucement, sans rebond ; un petit jour les sépare pour
  qu'on les compte. À la fin, la boîte se vide d'un coup pour que la boucle recommence.

    blender --background --python 38_etages.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

LONG, LARGE, HAUT = 4, 3, 3
C = 0.42                       # le côté d'un cube
JOUR = 0.02
IMAGES = 144                   # 6 s
REMPLIR = 0.82                 # la part de la boucle où la boîte se remplit
CHUTE = 0.9                    # la hauteur d'où tombe un cube


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    largeur, profondeur, hauteur = LONG * C, LARGE * C, HAUT * C
    atelier.camera(centre=(0.0, 0.0, hauteur / 2 + 0.25), largeur=2.9, hauteur=2.3, direction=(0.55, -1.0, 0.8))

    verre = atelier.matiere("verre", "#d5e4ec", rugosite=0.05, alpha=0.14, ombre=False)
    arete = atelier.matiere("aretes", "#7e8a99", rugosite=0.5)
    couleurs = [atelier.matiere(f"etage_{k}", c, rugosite=0.45) for k, c in enumerate(("#e8875a", "#5b8fd1", "#6dbb63"))]

    x0, y0 = -largeur / 2, -profondeur / 2
    atelier.objet("verre", geo.fusion(
        geo.pave((0.0, 0.0, -0.01), (largeur + 0.04, profondeur + 0.04, 0.02)),
        geo.pave((0.0, profondeur / 2 + 0.01, hauteur / 2), (largeur + 0.04, 0.02, hauteur)),
        geo.pave((-largeur / 2 - 0.01, 0.0, hauteur / 2), (0.02, profondeur, hauteur)),
        geo.pave((largeur / 2 + 0.01, 0.0, hauteur / 2), (0.02, profondeur, hauteur)),
        geo.pave((0.0, -profondeur / 2 - 0.01, hauteur / 2), (largeur + 0.04, 0.02, hauteur))), verre)
    coins = [(x, y, z) for x in (x0, -x0) for y in (y0, -y0) for z in (0.0, hauteur)]
    aretes = [geo.cylindre(a, b, 0.01, cotes=8) for i, a in enumerate(coins) for b in coins[i + 1:]
              if sum(1 for p, q in zip(a, b) if abs(p - q) > 1e-9) == 1]
    atelier.objet("aretes", geo.fusion(*aretes), arete)

    # Les 36 cubes, dans l'ordre où ils tombent : étage par étage, rangée par rangée.
    cubes = []
    for etage in range(HAUT):
        for j in range(LARGE - 1, -1, -1):                      # du fond vers l'avant
            for i in range(LONG):
                place = (x0 + (i + 0.5) * C, y0 + (j + 0.5) * C, (etage + 0.5) * C)
                cube = atelier.objet(f"cube_{len(cubes)}", geo.pave((0.0, 0.0, 0.0), (C - JOUR, C - JOUR, C - JOUR)), couleurs[etage])
                cubes.append((cube, place))
    n = len(cubes)

    def poser(u):
        for k, (cube, (x, y, z)) in enumerate(cubes):
            debut = REMPLIR * k / n                             # quand ce cube commence à tomber
            dure = REMPLIR / n * 2.5                            # sa chute recouvre celle des voisins
            s = (u - debut) / dure
            visible = s > 0 and u < 0.97
            atelier.montrer(cube, visible)
            atelier.deplacer(cube, (x, y, z + CHUTE * (1 - physique.douceur(min(1.0, max(0.0, s))))))

    atelier.legende("4 en long", (0.0, y0 - 0.35, 0.0))
    atelier.legende("3 en large", (-x0 + 0.35, 0.0, 0.0))
    atelier.legende("3 étages", (x0 - 0.35, y0, hauteur / 2))
    instant = REMPLIR * (2 * LONG * LARGE + 4) / n
    return atelier.Figure(poser, images=IMAGES, instant=instant)


if __name__ == "__main__":
    atelier.lancer("38_etages", construire, __doc__)
