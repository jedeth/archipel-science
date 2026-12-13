"""
01 · DEUX RESSORTS, DEUX MASSES
===============================
Pour les cartes : « Le message codé » (épisode 1) et « Peser un astronaute » (épisode 3b).

Deux ressorts identiques pendent à la même potence. À gauche une masse de 100 g, à droite
une masse de 400 g. La masse lourde étire quatre fois plus son ressort, et met deux fois
plus de temps pour un aller-retour : pendant qu'elle en fait un, la légère en fait deux.

CE QUI EST EXACT
  Le ressort est celui de l'épisode 1 : 4,9 cm d'allongement par masse de 100 g, donc une
  raideur de 20 N/m. Allongements : 4,9 cm et 19,6 cm. Périodes : 0,44 s et 0,89 s.
  Les masses ont la taille de vraies masses en laiton. La règle est graduée en centimètres.
CE QUI EST ARRANGÉ
  Le mouvement est ralenti 4,5 fois (la boucle dure 4 s), et rien ne s'amortit.

    blender --background --python 01_ressort.py -- --animation
    blender --background --python 01_ressort.py -- --solo        (la masse de 100 g seule)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ECHELLE = 10.0                 # 1 mètre de la réalité = 10 unités de Blender
RAIDEUR = 20.0                 # en newtons par mètre
LONGUEUR_A_VIDE = 0.12         # le ressort sans masse, en mètres
BARRE = 0.52                   # la hauteur de la barre de la potence, en mètres
# Chaque masse : (kilogrammes, rayon en m, hauteur en m, amplitude du mouvement en m).
# Le laiton pèse 8,5 g par centimètre cube : ces tailles donnent bien 100 g et 400 g.
MASSES = [(0.1, 0.0125, 0.024, 0.03), (0.4, 0.02, 0.0375, 0.05)]


def options(lecteur):
    lecteur.add_argument("--solo", action="store_true", help="un seul ressort, celui de 100 g")


def construire(opts):
    e = ECHELLE
    solo = getattr(opts, "solo", False)
    masses = MASSES[:1] if solo else MASSES
    places = [0.0] if solo else [-0.11, 0.11]               # en mètres, de part et d'autre

    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 2.75), largeur=4.6, hauteur=5.9, direction=(0.3, -1.0, 0.16))

    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    laiton = atelier.matiere("laiton", atelier.OR, rugosite=0.3, metal=1.0)
    encre = atelier.matiere("encre", atelier.ENCRE, rugosite=0.6)
    papier = atelier.matiere("regle", "#f3e2a9", rugosite=0.8)

    # La potence : un socle, un montant à l'arrière, une barre en haut.
    haut = BARRE * e
    atelier.objet("potence", geo.fusion(
        geo.pave((0.0, 0.6, 0.06), (3.6, 2.2, 0.12)),
        geo.cylindre((-1.6, 1.2, 0.12), (-1.6, 1.2, haut + 0.3), 0.06),
        geo.cylindre((1.6, 1.2, 0.12), (1.6, 1.2, haut + 0.3), 0.06),
        geo.cylindre((-1.7, 1.2, haut + 0.25), (1.7, 1.2, haut + 0.25), 0.06),
        geo.cylindre((0.0, 1.2, haut + 0.25), (0.0, 0.0, haut + 0.05), 0.05),
        geo.cylindre((-1.4, 0.0, haut + 0.05), (1.4, 0.0, haut + 0.05), 0.05)), bois)

    # La règle, debout derrière les ressorts : un trait par centimètre, plus long tous les cinq.
    atelier.objet("regle", geo.pave((0.0, 0.5, haut / 2 + 0.1), (0.5, 0.04, haut)), papier)
    traits = []
    for cm in range(0, int(BARRE * 100) + 1):
        long = 0.34 if cm % 10 == 0 else (0.24 if cm % 5 == 0 else 0.14)
        traits.append(geo.pave((-0.25 + long / 2, 0.47, haut + 0.1 - cm / 100 * e), (long, 0.02, 0.012)))
    atelier.objet("graduations", geo.fusion(*traits), encre)

    # Les deux ressorts et leurs masses.
    mobiles = []
    for rang, ((kg, rayon, hauteur, amplitude), x) in enumerate(zip(masses, places)):
        repos = BARRE - LONGUEUR_A_VIDE - physique.allongement(kg, RAIDEUR)   # haut de la masse
        accroche = (x * e, 0.0, haut)
        fil = atelier.objet(f"ressort_{rang}", geo.ressort(accroche, (x * e, 0.0, repos * e), 0.11, 12, 0.014), acier)
        masse = atelier.objet(f"masse_{rang}", geo.fusion(
            geo.cylindre((0, 0, -hauteur * e), (0, 0, 0), rayon * e, cotes=40),
            geo.cylindre((0, 0, 0), (0, 0, 0.06), 0.03)), laiton)
        mobiles.append((fil, masse, accroche, repos, amplitude, physique.periode_ressort(kg, RAIDEUR)))

    # La boucle dure une période de la masse la plus lente.
    duree = max(m[5] for m in mobiles)

    def poser(u):
        t = u * duree                                           # le temps, en secondes
        for fil, masse, accroche, repos, amplitude, periode in mobiles:
            # Lâchée du point le plus bas : z = repos − A cos(2π t / T).
            z = (repos - amplitude * math.cos(2 * math.pi * t / periode)) * e
            atelier.deplacer(masse, (accroche[0], 0.0, z))
            atelier.remplacer(fil, geo.ressort(accroche, (accroche[0], 0.0, z + 0.06), 0.11, 12, 0.014))

    return atelier.Figure(poser, images=96, instant=0.125, nom="01_ressort_solo" if solo else None)


if __name__ == "__main__":
    atelier.lancer("01_ressort", construire, __doc__, options)
