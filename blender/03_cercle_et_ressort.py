"""
03 · LE CERCLE ET LE RESSORT
============================
Pour la carte : « Les lunes de Jupiter » (épisode 4).

Au fond, une bille tourne à vitesse constante sur le bord d'un plateau. Devant, une masse
va et vient au bout d'un ressort. Une tige dorée les relie : elle reste toujours bien
droite. Vue de côté, la bille qui tourne et la masse qui oscille font le même mouvement.
C'est ce que Galilée voyait dans sa lunette : les lunes de Jupiter tournent, mais vues par
la tranche elles semblent aller et venir de part et d'autre de la planète.

CE QUI EST EXACT
  La bille fait un tour à vitesse constante. La place de la masse est celle de la bille,
  vue par la tranche : x = R cos(angle). C'est exactement le mouvement d'une masse au bout
  d'un ressort sans frottement.
CE QUI EST ARRANGÉ
  Le ressort est là pour l'image : sa raideur n'est pas calculée. La boucle dure 4 s.

    blender --background --python 03_cercle_et_ressort.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

RAYON = 2.0                    # le rayon du cercle, et l'amplitude de la masse
CENTRE = (0.0, 1.5)            # le centre du plateau (x, y)
DEVANT = -2.0                  # la masse glisse le long de la ligne y = −2
MUR = -4.5                     # le ressort est accroché au mur, en x = −4,5


def construire(opts):
    atelier.decor(fond=9.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(-1.15, 0.5, 0.3), largeur=9.3, hauteur=5.2, direction=(0.0, -1.0, 0.7))

    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    clair = atelier.matiere("plateau", "#f1e6cf", rugosite=0.6)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    rouge = atelier.matiere("rouge", atelier.ROUGE, rugosite=0.35)
    bleu = atelier.matiere("bleu", atelier.BLEU, rugosite=0.35)
    dore = atelier.matiere("tige", atelier.OR, rugosite=0.4, lumiere=0.6)
    encre = atelier.matiere("encre", atelier.ENCRE, rugosite=0.6)

    cx, cy = CENTRE
    # Le plateau : un disque sur un pied, avec le cercle dessiné dessus.
    atelier.objet("pied", geo.cylindre((cx, cy, 0.0), (cx, cy, 0.4), 0.5), bois)
    atelier.objet("plateau", geo.cylindre((cx, cy, 0.4), (cx, cy, 0.5), RAYON + 0.3, cotes=96), clair)
    cercle = [(cx + RAYON * math.cos(2 * math.pi * i / 120), cy + RAYON * math.sin(2 * math.pi * i / 120), 0.5)
              for i in range(120)]
    atelier.objet("cercle", geo.tube(cercle, 0.015, cotes=6, ferme=True, normale=(0, 0, 1)), encre)
    atelier.objet("axe", geo.cylindre((cx, cy, 0.5), (cx, cy, 0.62), 0.07), encre)
    rayon = atelier.objet("rayon", geo.cylindre((cx, cy, 0.56), (cx + RAYON, cy, 0.56), 0.02, cotes=8), encre)
    bille = atelier.objet("bille", geo.sphere(0.2), rouge)

    # Devant : un rail, un mur, la masse et son ressort.
    atelier.objet("rail", geo.pave((-1.1, DEVANT, 0.05), (7.2, 0.7, 0.1)), bois)
    atelier.objet("mur", geo.pave((MUR - 0.1, DEVANT, 0.5), (0.2, 1.1, 1.0)), bois)
    masse = atelier.objet("masse", geo.fusion(
        geo.pave((0.0, 0.0, 0.25), (0.5, 0.5, 0.5)),
        geo.cylindre((0.0, 0.0, 0.5), (0.0, 0.0, 0.6), 0.04)), bleu)
    fil = atelier.objet("ressort", geo.ressort((MUR, DEVANT, 0.35), (RAYON - 0.25, DEVANT, 0.35), 0.16, 14, 0.02), acier)
    tige = atelier.objet("tige", geo.cylindre((RAYON, cy, 0.6), (RAYON, DEVANT, 0.6), 0.022, cotes=8), dore)

    def poser(u):
        angle = 2 * math.pi * u                                # un tour par boucle
        x = cx + RAYON * math.cos(angle)                       # la même valeur pour les deux
        y = cy + RAYON * math.sin(angle)
        atelier.deplacer(bille, (x, y, 0.7))
        atelier.remplacer(rayon, geo.cylindre((cx, cy, 0.56), (x, y, 0.56), 0.02, cotes=8))
        atelier.deplacer(masse, (x, DEVANT, 0.1))
        atelier.remplacer(fil, geo.ressort((MUR, DEVANT, 0.35), (x - 0.25, DEVANT, 0.35), 0.16, 14, 0.02))
        atelier.remplacer(tige, geo.cylindre((x, y, 0.72), (x, DEVANT, 0.72), 0.022, cotes=8))

    return atelier.Figure(poser, images=96, instant=0.12)


if __name__ == "__main__":
    atelier.lancer("03_cercle_et_ressort", construire, __doc__)
