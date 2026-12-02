"""
09 · LA LIAISON EST UN RESSORT
==============================
Pour les cartes : « La liaison-ressort » (épisode 7a) et « L'hydrogène lourd » (épisode 7b).

En haut, une molécule de chlorure d'hydrogène, H–Cl : un petit atome blanc accroché à un
gros atome vert. La liaison se comporte comme un ressort, et la molécule vibre. En bas,
la même molécule où l'hydrogène est remplacé par son frère deux fois plus lourd, le
deutérium : même ressort, masse plus grande, vibration plus lente.

CE QUI EST EXACT
  La raideur de la liaison (516 N/m) est la même dans les deux molécules. Le rapport des
  fréquences vaut la racine du rapport des masses réduites : 1,394. Les chimistes mesurent
  2886 contre 2091 dans leur unité, le cm⁻¹ : un rapport de 1,380. Le petit écart vient de
  ce que la vraie liaison n'est pas un ressort parfait.
  Le chlore, 35 fois plus lourd, ne bouge presque pas : la molécule vibre autour de son
  centre de masse. La longueur de la liaison est la vraie : 1,27 ångström.
CE QUI EST ARRANGÉ
  La boucle montre 7 allers-retours en haut pour 5 en bas : un rapport de 1,400 au lieu
  de 1,394, pour qu'elle se referme. L'étirement est grossi 2,5 fois (--exageration 1
  pour la vraie valeur : un dixième d'ångström). Et le ralenti est gigantesque : la
  vraie molécule vibre 87 000 milliards de fois par seconde.

    blender --background --python 09_liaison_ressort.py -- --animation
    blender --background --python 09_liaison_ressort.py -- --exageration 1 --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

UNITE = 2.0                    # 1 ångström = 2 unités de Blender
LIAISON = 1.2746               # la longueur de la liaison H–Cl, en ångströms
AMPLITUDE = 0.11               # l'étirement de H–Cl, en ångströms
MASSE_H, MASSE_D, MASSE_CL = 1.00783, 2.01410, 34.96885      # en unités de masse atomique
RAYON_H, RAYON_CL = 0.26, 0.42                                # les boules, en ångströms


def options(lecteur):
    lecteur.add_argument("--exageration", type=float, default=2.5,
                         help="grossit l'étirement pour qu'on le voie (1 : la vraie valeur)")


def construire(opts):
    grossi = getattr(opts, "exageration", 2.5)
    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 2.25), largeur=5.6, hauteur=4.5, direction=(0.0, -1.0, 0.12))

    vert = atelier.matiere("chlore", atelier.VERT, rugosite=0.35)
    blanc = atelier.matiere("hydrogene", atelier.BLANC, rugosite=0.35)
    bleute = atelier.matiere("deuterium", "#b9c4d6", rugosite=0.35)
    acier = atelier.matiere("ressort", atelier.ACIER, rugosite=0.3, metal=1.0)

    mu_h = physique.masse_reduite(MASSE_H, MASSE_CL)
    mu_d = physique.masse_reduite(MASSE_D, MASSE_CL)
    # Même énergie de vibration au repos : l'étirement varie comme la masse réduite à la
    # puissance −1/4. Le deutérium, plus lourd, s'écarte un peu moins.
    molecules = []
    for nom, masse, matiere, z, tours, amplitude in (
            ("H", MASSE_H, blanc, 3.3, 7, AMPLITUDE),
            ("D", MASSE_D, bleute, 1.2, 5, AMPLITUDE * (mu_d / mu_h) ** -0.25)):
        chlore = atelier.objet(f"chlore_{nom}", geo.sphere(RAYON_CL * UNITE, meridiens=48, paralleles=24), vert)
        leger = atelier.objet(f"atome_{nom}", geo.sphere(RAYON_H * UNITE, meridiens=48, paralleles=24), matiere)
        ressort = atelier.objet(f"liaison_{nom}", geo.ressort((-1.0, 0.0, z), (1.0, 0.0, z), 0.16, 7, 0.03), acier)
        molecules.append((chlore, leger, ressort, masse, z, tours, amplitude))

    def poser(u):
        for chlore, leger, ressort, masse, z, tours, amplitude in molecules:
            longueur = LIAISON + grossi * amplitude * math.cos(2 * math.pi * tours * u)
            # Le centre de masse ne bouge pas : chaque atome s'en écarte d'autant moins
            # qu'il est lourd.
            x_chlore = -longueur * masse / (masse + MASSE_CL) * UNITE - 1.0
            x_leger = longueur * MASSE_CL / (masse + MASSE_CL) * UNITE - 1.0
            atelier.deplacer(chlore, (x_chlore, 0.0, z))
            atelier.deplacer(leger, (x_leger, 0.0, z))
            atelier.remplacer(ressort, geo.ressort(
                (x_chlore + RAYON_CL * UNITE - 0.03, 0.0, z), (x_leger - RAYON_H * UNITE + 0.03, 0.0, z),
                0.16, 7, 0.03))

    return atelier.Figure(poser, images=140, instant=0.0)


if __name__ == "__main__":
    atelier.lancer("09_liaison_ressort", construire, __doc__, options)
