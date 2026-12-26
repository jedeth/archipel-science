"""
26 · LA TERRE PENCHÉE ET LES SAISONS
====================================
Pour la carte : « La Terre penchée » (île Ciel, étape 3).

Le Soleil au milieu, la Terre en quatre places de son tour : juin, septembre, décembre,
mars. Son axe (la tige qui traverse les pôles) est penché de 23,4° et garde la même
direction toute l'année : les quatre tiges sont parallèles. En juin, le nord penche vers le
Soleil et l'hémisphère nord est le plus éclairé : c'est l'été chez nous. En décembre, c'est
l'inverse. Le Soleil éclaire vraiment la scène : chaque Terre a sa moitié de nuit.

CE QUI EST EXACT
  L'inclinaison de l'axe, 23,4°, et sa direction fixe dans l'espace. Le sens du tour (vu du
  nord, la Terre tourne autour du Soleil en sens inverse des aiguilles d'une montre), et
  l'ordre des mois. En juin, le pôle nord penche vers le Soleil.
CE QUI EST ARRANGÉ
  Les tailles et les distances : en vrai, le Soleil est 109 fois plus large que la Terre, et
  à 150 millions de km. L'orbite est un cercle (elle est presque un cercle). Une faible
  lumière éclaire le côté nuit, pour qu'on voie les Terres entières.

    blender --background --python 26_saisons.py -- --glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, terre

INCLINAISON = 23.4
ORBITE = 2.7
R_TERRE, R_SOLEIL = 0.36, 0.55
Z = 1.0
# Les quatre places : l'angle sur l'orbite (depuis +x, sens direct vu du nord) et le mois. L'axe
# penche vers +x : la Terre placée en −x a le nord tourné vers le Soleil (juin).
PLACES = [(180, "juin"), (270, "septembre"), (0, "décembre"), (90, "mars")]


def construire(opts):
    atelier.eclairage(opts, principale=0.0, appoint=0.0, ambiance=0.05)
    atelier.camera(centre=(0.0, -0.1, Z), largeur=6.9, hauteur=3.9, direction=(0.18, -1.0, 0.62))

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    mat_terre = atelier.matiere_globe("terre", carte)
    soleil = atelier.matiere("soleil", "#ffb52e", rugosite=0.5, lumiere=1.6, ombre=False)   # sa lampe est dedans
    acier = atelier.matiere("axes", atelier.ACIER, rugosite=0.3, metal=0.8, lumiere=0.15)
    trait = atelier.matiere("orbite", "#8a93a6", rugosite=0.5, lumiere=0.6)

    atelier.objet("soleil", geo.sphere(R_SOLEIL, (0.0, 0.0, Z), meridiens=48, paralleles=24), soleil)
    lumiere = atelier.lampe_ponctuelle("lumiere_du_soleil", (0.0, 0.0, Z), 3000.0, couleur="#fff4dc", rayon=R_SOLEIL)
    lumiere["hors_du_modele"] = True
    cercle = [(ORBITE * math.cos(2 * math.pi * k / 180), ORBITE * math.sin(2 * math.pi * k / 180), Z) for k in range(180)]
    atelier.objet("orbite", geo.tube(cercle, 0.008, cotes=5, ferme=True, normale=(0.0, 0.0, 1.0)), trait)

    penche = math.radians(INCLINAISON)
    axe = (math.sin(penche), 0.0, math.cos(penche))
    for angle, mois in PLACES:
        a = math.radians(angle)
        centre = (ORBITE * math.cos(a), ORBITE * math.sin(a), Z)
        globe = atelier.globe(f"terre_{mois}", R_TERRE, mat_terre, centre, meridiens=96, paralleles=48)
        # Le globe tourne d'abord sur son axe (pour montrer l'Europe), puis son axe se penche.
        globe.rotation_mode = "ZYX"                           # tourner sur soi (z), puis pencher (y)
        globe.rotation_euler = (0.0, penche, math.radians(200 - angle))
        atelier.objet(f"axe_{mois}", geo.cylindre(geo.moins(centre, geo.fois(axe, R_TERRE + 0.16)),
                                                  geo.plus(centre, geo.fois(axe, R_TERRE + 0.16)), 0.012, cotes=8), acier)
        atelier.legende(mois, (centre[0], centre[1], Z - R_TERRE - 0.3))       # sous chaque Terre

    atelier.legende("le Soleil (tailles et distances pas à l'échelle)", (0.0, 0.0, Z - R_SOLEIL - 0.25))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("26_saisons", construire, __doc__)
