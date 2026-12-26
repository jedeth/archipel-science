"""
37 · TROIS OMBRES, TROIS VUES
=============================
Pour la carte : « Vu du ciel » (île Maquette, étape 6).

Un solide (une tour : un cylindre coiffé d'un cône, avec un bloc accolé à droite) est tenu en
l'air dans un coin, entre le sol et deux murs. Trois lumières parallèles l'éclairent, chacune
perpendiculaire à un mur : son ombre sur le sol est sa vue de dessus (un disque et un
rectangle), son ombre sur le mur du fond sa vue de face (un rectangle coiffé d'un triangle,
et le bloc), son ombre sur le mur de gauche sa vue de côté (le bloc est caché derrière la tour).

CE QUI EST EXACT
  Les trois lumières sont exactement perpendiculaires aux trois murs : les trois ombres sont
  les trois vues justes d'un seul objet (des projections orthogonales), à la même échelle
  que lui.
CE QUI EST ARRANGÉ
  Trois soleils à la fois n'existent pas ; et le solide flotte sur une tige fine pour que son
  ombre sur le sol ne soit pas cachée par lui.

    blender --background --python 37_trois_ombres.py
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

MUR = 3.2                      # la taille des murs
FOND, GAUCHE = 1.5, -1.5       # la place du mur du fond (y) et du mur de gauche (x)
C = (0.15, -0.2, 1.05)         # le pied de la tour, en l'air
R, H_CYL, H_CONE = 0.38, 0.75, 0.5


def construire(opts):
    k = getattr(opts, "lumiere", 1.0)
    # Trois soleils, chacun perpendiculaire à un mur, aux ombres nettes ; un ciel faible.
    atelier.soleil("du_dessus", (0.0, 0.0, 1.0), 2.4 * k, flou=0.6)
    atelier.soleil("de_face", (0.0, -1.0, 0.0), 2.4 * k, flou=0.6)
    atelier.soleil("de_cote", (1.0, 0.0, 0.0), 2.4 * k, flou=0.6)
    atelier.ciel(0.35 * k)
    atelier.camera(centre=(0.0, 0.0, 1.25), largeur=3.6, hauteur=2.9, direction=(0.75, -1.0, 0.62))

    blanc = atelier.matiere("murs", "#f1ede4", rugosite=0.9)
    tour = atelier.matiere("tour", "#e8875a", rugosite=0.5)
    bloc = atelier.matiere("bloc", "#5b8fd1", rugosite=0.5)
    acier = atelier.matiere("tige", atelier.ACIER, rugosite=0.3, metal=0.9)

    # Le coin : le sol, le mur du fond, le mur de gauche (des plaques minces).
    atelier.objet("sol", geo.pave((GAUCHE + MUR / 2, FOND - MUR / 2, -0.02), (MUR, MUR, 0.04)), blanc)
    atelier.objet("mur_du_fond", geo.pave((GAUCHE + MUR / 2, FOND + 0.02, MUR / 2 - 0.04), (MUR, 0.04, MUR)), blanc)
    atelier.objet("mur_de_gauche", geo.pave((GAUCHE - 0.02, FOND - MUR / 2, MUR / 2 - 0.04), (0.04, MUR, MUR)), blanc)

    # Le solide : un cylindre, un cône dessus, un bloc accolé à droite.
    x, y, z = C
    atelier.objet("cylindre", geo.cylindre((x, y, z), (x, y, z + H_CYL), R, cotes=96), tour)
    atelier.objet("cone", geo.cone((x, y, z + H_CYL), (x, y, z + H_CYL + H_CONE), R, cotes=96), tour)
    atelier.objet("bloc", geo.pave((x + R + 0.25, y, z + 0.2), (0.6, 0.36, 0.4)), bloc)
    atelier.objet("tige", geo.cylindre((x + 0.12, y - 0.12, 0.0), (x + 0.12, y - 0.12, z), 0.012, cotes=8), acier)

    atelier.legende("vue de dessus", (x + 0.25, y - 0.9, 0.0))
    atelier.legende("vue de face", (x + 0.2, FOND, z + H_CYL + H_CONE + 0.35))
    atelier.legende("vue de côté", (GAUCHE, y - 0.2, z + H_CYL + H_CONE + 0.35))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("37_trois_ombres", construire, __doc__)
