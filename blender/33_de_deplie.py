"""
33 · LE DÉ QUI SE DÉPLIE
========================
Pour la carte : « Le dé à plat » (île Maquette, étape 1).

Un dé s'ouvre sur ses charnières : ses faces s'abattent l'une après l'autre jusqu'à former
un patron en croix, d'un seul morceau, puis il se referme. Les points du dé sont dessinés :
sur le patron, deux faces opposées (1 et 6, 2 et 5, 3 et 4) ne se touchent jamais. L'image
fixe montre le dé à moitié ouvert.

CE QUI EST EXACT
  Chaque face tourne autour de son arête, d'un quart de tour, et le patron est l'un des
  onze patrons du cube (la croix « 1-4-1 »). Les faces opposées font 7 : 1 et 6, 2 et 5,
  3 et 4 ; sur le patron, elles ne partagent aucune arête.
CE QUI EST ARRANGÉ
  Le dé s'ouvre par le haut et se déplie en l'air, au-dessus de la table, pour qu'on voie
  ses points des deux côtés du mouvement. Les faces ont une épaisseur et un petit jour entre
  elles, pour qu'on les distingue.

    blender --background --python 33_de_deplie.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

S = 1.0                        # le côté du dé
Z = 1.0                        # le dessus du dé (la face 6), qui reste en place
JOUR = 0.02                    # le petit jour entre deux faces
IMAGES = 96
# Les points de chaque face, en part du côté, depuis son centre.
POINTS = {
    1: [(0, 0)],
    2: [(-1, -1), (1, 1)],
    3: [(-1, -1), (0, 0), (1, 1)],
    4: [(-1, -1), (-1, 1), (1, -1), (1, 1)],
    5: [(-1, -1), (-1, 1), (0, 0), (1, -1), (1, 1)],
    6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)],
}


def face(n, centre):
    """Une face plate de côté S, centrée sur « centre » (dans le repère de sa charnière), le
    dessus vers +z, avec ses points posés sur le dessus."""
    cx, cy = centre
    plaque = geo.pave((cx, cy, 0.0), (S - 2 * JOUR, S - 2 * JOUR, 0.05))
    points = [geo.cylindre((cx + 0.27 * S * a, cy + 0.27 * S * b, 0.024), (cx + 0.27 * S * a, cy + 0.27 * S * b, 0.034), 0.075 * S, cotes=24)
              for a, b in POINTS[n]]
    return plaque, geo.fusion(*points)


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.25, 0.65), largeur=3.7, hauteur=2.5, direction=(0.45, -1.0, 0.9))

    blanc = atelier.matiere("de", "#f7f4ec", rugosite=0.4)
    noir = atelier.matiere("points", "#2b2e35", rugosite=0.5)
    rouge = atelier.matiere("un", atelier.ROUGE, rugosite=0.5)            # le point du 1, rouge comme sur les vrais dés

    def poser_une_face(nom, n, charniere, centre, parent=None):
        pivot = atelier.vide("charniere_" + nom, charniere, parent=parent)
        plaque, points = face(n, centre)
        atelier.objet("face_" + nom, plaque, blanc, parent=pivot)
        atelier.objet("points_" + nom, points, rouge if n == 1 else noir, parent=pivot)
        return pivot

    # Le dessus (6) reste en place ; les quatre côtés pendent de ses arêtes ; le dessous (1)
    # pend de l'arête du fond (5). Dépliés, ils forment la croix 1-4-1.
    dessus = poser_une_face("dessus", 6, (0.0, 0.0, Z), (0.0, 0.0))
    devant = poser_une_face("devant", 2, (0.0, -S / 2, Z), (0.0, -S / 2))
    fond = poser_une_face("fond", 5, (0.0, S / 2, Z), (0.0, S / 2))
    gauche = poser_une_face("gauche", 3, (-S / 2, 0.0, Z), (-S / 2, 0.0))
    droite = poser_une_face("droite", 4, (S / 2, 0.0, Z), (S / 2, 0.0))
    dessous = poser_une_face("dessous", 1, (0.0, S, 0.0), (0.0, S / 2), parent=fond)
    # Un pied, sous le dessus, sur lequel le dé ouvert reste en l'air.
    atelier.objet("pied", geo.fusion(geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 0.04), 0.35, cotes=48),
                                     geo.cylindre((0.0, 0.0, 0.04), (0.0, 0.0, Z - 0.03), 0.03)),
                  atelier.matiere("pied", atelier.ACIER, rugosite=0.3, metal=0.9))

    def poser(u):
        # Fermé, il s'ouvre, reste ouvert, se referme.
        if u < 0.1:
            p = 0.0
        elif u < 0.42:
            p = physique.douceur((u - 0.1) / 0.32)
        elif u < 0.68:
            p = 1.0
        else:
            p = 1 - physique.douceur((u - 0.68) / 0.27)
        quart = math.pi / 2 * (1 - p)                            # 0 : à plat ; π/2 : fermé
        atelier.tourner(devant, quart, "x")
        atelier.tourner(fond, -quart, "x")
        atelier.tourner(gauche, -quart, "y")
        atelier.tourner(droite, quart, "y")
        # Le dessous se replie un peu après les autres, pour qu'on le voie venir.
        atelier.tourner(dessous, -math.pi / 2 * (1 - physique.douceur(min(1.0, p * 1.4))), "x")

    atelier.legende("le patron : six carrés d'un seul morceau", (0.0, 1.9, Z + 0.05))
    atelier.legende("1 et 6 : faces opposées", (0.95, 1.2, Z))
    return atelier.Figure(poser, images=IMAGES, instant=0.3)


if __name__ == "__main__":
    atelier.lancer("33_de_deplie", construire, __doc__)
