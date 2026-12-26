"""
30 · LE GLOBE ET SES DEUX ANGLES
================================
Pour la carte : « Le tour du monde » (île Trésor, étape 3).

Un globe, ses continents, des parallèles et des méridiens tous les 30°. L'équateur et le
méridien de Greenwich sont dorés : c'est d'eux qu'on compte. Un point rouge est repéré par
ses deux angles : sa longitude, l'arc bleu le long de l'équateur depuis Greenwich, et sa
latitude, l'arc vert le long de son méridien depuis l'équateur.

CE QUI EST EXACT
  Les côtes sont celles de Natural Earth (domaine public, au 1/110 000 000). Les parallèles
  et les méridiens sont à leur place, tous les 30°. Le point est à 40° N et 50° E (près de
  Bakou, sur la mer Caspienne) : les deux arcs mesurent exactement ces angles.
CE QUI EST ARRANGÉ
  Les couleurs (mer bleue, terres vertes, glaces blanches) sont celles d'une carte, pas d'une
  photo. Le relief n'est pas dessiné. Paris, l'exemple de la carte (48,9° N, 2,35° E), serait
  trop près de Greenwich pour qu'on voie l'arc de sa longitude : d'où ce point-là.

    blender --background --python 30_globe.py -- --glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, terre

R = 1.3
CENTRE = (0.0, 0.0, 1.55)
LONGITUDE, LATITUDE = 50.0, 40.0
VUE = (28.0, 24.0)             # la longitude et la latitude d'où on regarde


def construire(opts):
    # Pas d'attrape-ombre : sous ce gros globe, l'ombre floue s'étalait jusqu'au bord de l'image.
    atelier.eclairage(opts)
    direction = geo.moins(terre.point(*VUE), (0.0, 0.0, 0.0))
    atelier.camera(centre=CENTRE, largeur=3.3, hauteur=3.3, direction=direction, focale=60.0)

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    sol = atelier.globe("terre", R, atelier.matiere_globe("terre", carte), CENTRE)
    sol["globe"] = True

    trait = atelier.matiere("graticule", "#e9eef2", rugosite=0.5, alpha=0.75)
    dore = atelier.matiere("origines", atelier.OR, rugosite=0.4, metal=0.5, lumiere=0.3)
    bleu = atelier.matiere("longitude", atelier.BLEU, rugosite=0.4, lumiere=0.4)
    vert = atelier.matiere("latitude", "#2f9e44", rugosite=0.4, lumiere=0.4)
    rouge = atelier.matiere("point", atelier.ROUGE, rugosite=0.35)
    acier = atelier.matiere("axe", atelier.ACIER, rugosite=0.3, metal=1.0)
    bois = atelier.matiere("pied", atelier.BOIS, rugosite=0.7)

    def sur_le_globe(points, hausse=1.006):
        return [geo.plus(CENTRE, geo.fois(p, hausse)) for p in points]

    lignes = [geo.tube(sur_le_globe(terre.parallele(lat, R)), 0.006, cotes=5, ferme=True)
              for lat in (-60, -30, 30, 60)]
    lignes += [geo.tube(sur_le_globe(terre.meridien(lon, R)), 0.006, cotes=5) for lon in range(30, 360, 30)]
    atelier.objet("graticule", geo.fusion(*lignes), trait)
    atelier.objet("equateur_et_greenwich", geo.fusion(
        geo.tube(sur_le_globe(terre.parallele(0, R), 1.008), 0.012, cotes=6, ferme=True),
        geo.tube(sur_le_globe(terre.meridien(0, R), 1.008), 0.012, cotes=6)), dore)

    # Les deux angles du point : la longitude le long de l'équateur, la latitude le long de son méridien.
    arc_lon = [terre.point(LONGITUDE * k / 40, 0.0, R) for k in range(41)]
    arc_lat = [terre.point(LONGITUDE, LATITUDE * k / 40, R) for k in range(41)]
    atelier.objet("longitude", geo.tube(sur_le_globe(arc_lon, 1.014), 0.022, cotes=8), bleu)
    atelier.objet("latitude", geo.tube(sur_le_globe(arc_lat, 1.014), 0.022, cotes=8), vert)
    ici = geo.plus(CENTRE, terre.point(LONGITUDE, LATITUDE, R * 1.02))
    atelier.objet("point", geo.sphere(0.05, ici), rouge)

    # L'axe des pôles et le pied.
    atelier.objet("axe", geo.cylindre(geo.plus(CENTRE, (0.0, 0.0, -R - 0.18)), geo.plus(CENTRE, (0.0, 0.0, R + 0.18)), 0.022), acier)
    atelier.objet("pied", geo.fusion(geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 0.06), 0.55, cotes=64),
                                     geo.cylindre((0.0, 0.0, 0.06), (0.0, 0.0, CENTRE[2] - R - 0.15), 0.05)), bois)

    atelier.legende("l'équateur", geo.plus(CENTRE, terre.point(-5.0, -6.0, R * 1.08)))
    atelier.legende("le méridien de Greenwich", geo.plus(CENTRE, terre.point(0.0, 62.0, R * 1.12)))
    atelier.legende("la longitude", geo.plus(CENTRE, terre.point(LONGITUDE / 2, -7.0, R * 1.1)))
    atelier.legende("la latitude", geo.plus(CENTRE, terre.point(LONGITUDE + 9.0, LATITUDE / 2, R * 1.1)))
    atelier.legende("le point", geo.plus(CENTRE, terre.point(LONGITUDE + 6.0, LATITUDE + 8.0, R * 1.12)))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("30_globe", construire, __doc__)
