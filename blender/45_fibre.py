"""
45 · LE RAYON PRISONNIER D'UNE FIBRE
====================================
Pour la carte : « Le rayon prisonnier » (île Rayon, étape 10).

Une fibre de verre, posée sur la table, fait un coude. Un rayon de lumière rouge y entre par
la gauche et rebondit sur ses parois, treize fois, sans jamais sortir, jusqu'au bout, en haut,
où il ressort. À un rebond, la normale à la paroi (en pointillé) et l'angle d'incidence sont
dessinés : plus de 42°, la lumière est entièrement réfléchie.

CE QUI EST EXACT
  Le trajet est calculé : à chaque rebond, la lumière repart avec l'angle d'incidence (la
  réflexion), et chacun de ces angles dépasse l'angle limite du verre, 41,8° (sin i = 1 ÷ 1,5),
  même dans le coude, où ils sont les plus petits (53° au moins) ; voir commun/physique.py et
  ses essais.
CE QUI EST ARRANGÉ
  La fibre est énorme (une vraie est fine comme un cheveu) et le rayon presque couché le long
  d'elle ; dans une vraie fibre, le cœur et la gaine ont des indices proches, et l'angle
  limite est bien plus grand. Le rayon est un trait lumineux.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

R_COUDE, W = 1.2, 0.085        # le rayon du coude, la demi-largeur du cœur de la fibre
Z = 0.12                       # la hauteur de l'axe de la fibre au-dessus de la table
DEPART, ANGLE = (-2.0, -0.02), 22.0


def ligne_de_la_fibre():
    return ([(-2.0 + 2.0 * i / 20, 0.0) for i in range(20)]
            + [(R_COUDE * math.cos(a), R_COUDE + R_COUDE * math.sin(a)) for a in [-math.pi / 2 + math.pi / 2 * k / 40 for k in range(41)]]
            + [(R_COUDE, R_COUDE + 1.0 * i / 10) for i in range(1, 11)])


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(-0.75, 0.95, Z), largeur=4.6, hauteur=3.0, direction=(0.0, -0.7, 1.0))

    verre = atelier.matiere("fibre", "#cfe6f0", rugosite=0.05, alpha=0.3, ombre=False)
    rayon = atelier.matiere("rayon", "#ff3b2f", rugosite=0.4, lumiere=5.0)
    encre = atelier.matiere("normale", atelier.ENCRE, rugosite=0.6)
    dore = atelier.matiere("angle", atelier.OR, rugosite=0.4, lumiere=0.6)
    lampe = atelier.matiere("laser", "#3a3f47", rugosite=0.4, metal=0.5)

    ligne = ligne_de_la_fibre()
    atelier.objet("fibre", geo.tube([(x, y, Z) for x, y in ligne], W + 0.03, cotes=32), verre)
    parois, _, _ = physique.parois_d_une_fibre(ligne, W)
    points, angles = physique.rebonds_dans_une_fibre(parois, DEPART, (math.cos(math.radians(ANGLE)), math.sin(math.radians(ANGLE))))
    trajet = [(-2.45, DEPART[1] - 0.45 * math.tan(math.radians(ANGLE)), Z)] + [(x, y, Z) for x, y in points]
    atelier.objet("rayon", geo.tube(trajet, 0.012, cotes=8), rayon)
    atelier.objet("laser", geo.cylindre((-2.95, trajet[0][1] - 0.5 * math.tan(math.radians(ANGLE)), Z),
                                        (-2.45, trajet[0][1], Z), 0.07, cotes=24), lampe)

    # Au quatrième rebond : la normale (en pointillé) et l'angle d'incidence (un arc doré).
    k = 4
    p = points[k]
    avant = geo.unitaire(geo.moins((points[k - 1][0], points[k - 1][1], 0.0), (p[0], p[1], 0.0)))
    meilleur = min(parois, key=lambda s: abs((s[1][0] - s[0][0]) * (p[1] - s[0][1]) - (s[1][1] - s[0][1]) * (p[0] - s[0][0])))
    ex, ey = meilleur[1][0] - meilleur[0][0], meilleur[1][1] - meilleur[0][1]
    normale = geo.unitaire((-ey, ex, 0.0))
    if geo.scalaire(normale, avant) < 0:
        normale = geo.fois(normale, -1.0)                         # tournée vers l'intérieur de la fibre
    tirets = [geo.cylindre(geo.plus((p[0], p[1], Z), geo.fois(normale, 0.05 * i)), geo.plus((p[0], p[1], Z), geo.fois(normale, 0.05 * i + 0.03)),
                           0.006, cotes=6) for i in range(5)]
    atelier.objet("normale", geo.fusion(*tirets), encre)
    a0 = math.atan2(normale[1], normale[0])
    a1 = math.atan2(avant[1], avant[0])
    ecart = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
    arc = [(p[0] + 0.12 * math.cos(a0 + ecart * i / 16), p[1] + 0.12 * math.sin(a0 + ecart * i / 16), Z + 0.002) for i in range(17)]
    atelier.objet("angle", geo.tube(arc, 0.007, cotes=6), dore)

    atelier.legende("la fibre de verre (en vrai, fine comme un cheveu)", (-1.0, -0.35, Z))
    atelier.legende(f"{math.degrees(angles[k]):.0f}° : plus de 42°, elle ne sort pas", (p[0] - 0.1, p[1] + 0.42, Z))
    atelier.legende("la lumière rebondit", (R_COUDE + 0.5, R_COUDE - 0.2, Z))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("45_fibre", construire, __doc__)
