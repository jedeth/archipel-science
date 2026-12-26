"""
41 · LE CRISTAL DE SEL
======================
Pour la carte : « Le sel de table » (île Tableau, étape 9).

Un petit cube du cristal de sel : 27 ions, qui alternent dans les trois directions, Na⁺
(petits, violets) et Cl⁻ (gros, verts). Au centre, un ion Na⁺ et ses six voisins Cl⁻ sont mis
en avant, reliés à lui par des traits dorés : en haut, en bas, devant, derrière, à gauche, à
droite. Les autres ions sont pâles.

CE QUI EST EXACT
  L'alternance : chaque ion n'a pour voisins que des ions de l'autre signe, six, aux
  sommets d'un octaèdre. Le rapport des rayons : Na⁺ 102 pm, Cl⁻ 181 pm. La distance entre
  deux voisins, 282 pm, à la même échelle.
CE QUI EST ARRANGÉ
  Les ions sont dessinés à 45 % de leur taille (tous à la même échelle entre eux) : en vrai,
  ils se touchent, et l'ion du centre serait caché. Les traits dorés ne sont pas des
  liaisons à part : chaque ion attire tous ses voisins. Les couleurs sont une convention.

    blender --background --python 41_sel.py -- --glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

D = 0.62                       # la distance entre deux voisins (282 pm), en unités de Blender
TAILLE = 0.45                  # les ions sont dessinés à 45 % de leur rayon vrai
R_NA = 102 / 282 * D * TAILLE
R_CL = 181 / 282 * D * TAILLE
Z = 0.9


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, Z), largeur=2.3, hauteur=2.0, direction=(0.75, -1.0, 0.6))

    na = atelier.matiere("sodium", "#9b6fd1", rugosite=0.35)
    cl = atelier.matiere("chlore", atelier.VERT, rugosite=0.35)
    na_pale = atelier.matiere("sodium_pale", "#9b6fd1", rugosite=0.5, alpha=0.3, ombre=False)
    cl_pale = atelier.matiere("chlore_pale", atelier.VERT, rugosite=0.5, alpha=0.3, ombre=False)
    dore = atelier.matiere("voisins", atelier.OR, rugosite=0.4, lumiere=0.3)
    trait = atelier.matiere("reseau", "#aeb5c0", rugosite=0.5, alpha=0.5, ombre=False)

    centre = (0.0, 0.0, Z)
    ions = {"na": [], "cl": [], "na_pale": [], "cl_pale": []}
    reseau = []
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1):
                p = (i * D, j * D, Z + k * D)
                sodium = (i + j + k) % 2 == 0                   # le centre (0, 0, 0) est un Na⁺
                voisin = abs(i) + abs(j) + abs(k) == 1
                au_centre = i == j == k == 0
                forme = geo.sphere(R_NA if sodium else R_CL, p, meridiens=32, paralleles=16)
                cle = ("na" if sodium else "cl") + ("" if (voisin or au_centre) else "_pale")
                ions[cle].append(forme)
                for di, dj, dk in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):           # le réseau, en traits pâles
                    if i + di <= 1 and j + dj <= 1 and k + dk <= 1:
                        q = ((i + di) * D, (j + dj) * D, Z + (k + dk) * D)
                        reseau.append(geo.cylindre(p, q, 0.008, cotes=6))
    for cle, mat in (("na", na), ("cl", cl), ("na_pale", na_pale), ("cl_pale", cl_pale)):
        atelier.objet("ions_" + cle, geo.fusion(*ions[cle]), mat)
    atelier.objet("reseau", geo.fusion(*reseau), trait)
    voisins = [(D, 0, 0), (-D, 0, 0), (0, D, 0), (0, -D, 0), (0, 0, D), (0, 0, -D)]
    atelier.objet("six_voisins", geo.fusion(*(geo.cylindre(centre, geo.plus(centre, v), 0.018, cotes=10) for v in voisins)), dore)

    atelier.legende("un ion Na⁺", geo.plus(centre, (0.0, -0.12, -0.22)))
    atelier.legende("un de ses six voisins Cl⁻", geo.plus(centre, (0.0, -D, D * 0.0 + 0.3)))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("41_sel", construire, __doc__)
