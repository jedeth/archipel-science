"""
31 · LA TERRE EST UN AIMANT
===========================
Pour la carte : « La Terre est un aimant » (île Aimant, étape 4).

Un globe qu'on voit à travers. Dedans, un aimant droit figure l'aimant de la Terre : son
pôle sud (bleu) est du côté du pôle Nord géographique, son axe un peu penché sur celui de
la Terre. Autour, les lignes de champ, calculées, sortent de l'hémisphère sud et rentrent
dans l'hémisphère nord. Sur l'Europe, une boussole : son aiguille (le bout rouge, son pôle
nord) s'aligne sur le champ et montre le nord.

CE QUI EST EXACT
  Le pôle de l'aimant terrestre qui est près du pôle Nord géographique est un pôle SUD :
  c'est lui qui attire le pôle nord de l'aiguille. L'axe magnétique est penché d'environ 11°
  sur l'axe de rotation, vers le Canada. Les lignes sont calculées (deux pôles ; voir
  commun/physique.py) ; dehors, elles vont du sud vers le nord. L'aiguille est tournée
  selon le champ calculé à l'endroit de la boussole.
CE QUI EST ARRANGÉ
  Il n'y a pas d'aimant droit dans la Terre : le champ vient des mouvements du fer liquide
  de son noyau ; vu de loin, il ressemble à celui d'un aimant. La boussole est énorme. Le
  vent solaire, qui déforme le champ très loin de la Terre, n'est pas dessiné.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique, terre

R = 1.1
CENTRE = (0.0, 0.0, 1.5)
POLE_GEOMAGNETIQUE = (-72.0, 79.0)       # longitude, latitude du pôle sud de l'aimant (au nord)
BOUSSOLE = (6.0, 46.0)                    # sur l'Europe
VUE = (-8.0, 22.0)


def construire(opts):
    atelier.eclairage(opts)
    atelier.camera(centre=CENTRE, largeur=5.9, hauteur=4.4, direction=terre.point(*VUE), focale=55.0)

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    atelier.globe("terre", R, atelier.matiere_globe("terre", carte, alpha=0.42), CENTRE)
    rouge = atelier.matiere("nord", atelier.ROUGE, rugosite=0.4)
    bleu = atelier.matiere("sud", atelier.BLEU, rugosite=0.4)
    dore = atelier.matiere("lignes", atelier.OR, rugosite=0.4, lumiere=0.5)
    acier = atelier.matiere("axe", atelier.ACIER, rugosite=0.3, metal=0.9)
    blanc = atelier.matiere("boitier", "#f2efe8", rugosite=0.5)

    # L'aimant de la Terre : son pôle sud (bleu, charge −1) vers le nord géographique.
    m = terre.point(*POLE_GEOMAGNETIQUE)
    sud = geo.plus(CENTRE, geo.fois(m, 0.42 * R))
    nord = geo.plus(CENTRE, geo.fois(m, -0.42 * R))
    poles = [(nord, 1), (sud, -1)]
    atelier.objet("aimant_sud", geo.cylindre(CENTRE, geo.plus(CENTRE, geo.fois(m, 0.55 * R)), 0.13, cotes=24), bleu)
    atelier.objet("aimant_nord", geo.cylindre(geo.plus(CENTRE, geo.fois(m, -0.55 * R)), CENTRE, 0.13, cotes=24), rouge)
    atelier.objet("axe_de_rotation", geo.cylindre(geo.plus(CENTRE, (0.0, 0.0, -R - 0.25)), geo.plus(CENTRE, (0.0, 0.0, R + 0.25)), 0.015), acier)

    # Les lignes de champ : parties du pôle nord de l'aimant (au sud), gardées seulement dehors.
    u, v, w = geo.repere(geo.fois(m, -1.0))
    morceaux = []
    for phi in range(0, 360, 45):
        for theta in (30, 48, 66):
            t, f = math.radians(theta), math.radians(phi + (20 if theta == 48 else 0))
            direction = geo.plus(geo.fois(w, math.cos(t)), geo.plus(geo.fois(u, math.sin(t) * math.cos(f)), geo.fois(v, math.sin(t) * math.sin(f))))
            depart = geo.plus(nord, geo.fois(direction, 0.12))
            points = physique.ligne_de_champ(depart, poles, pas=0.02, arret=0.12, longueur_max=12.0)
            if max(geo.distance(p, CENTRE) for p in points) > 2.6 * R:
                continue                                            # trop loin : hors de l'image
            dehors, courant = [], []
            for p in points[::2]:
                if geo.distance(p, CENTRE) > R * 1.01:
                    courant.append(p)
                elif courant:
                    dehors.append(courant)
                    courant = []
            if courant:
                dehors.append(courant)
            for bout in dehors:
                if len(bout) >= 3:
                    morceaux.append(geo.tube(bout, 0.009, cotes=6))
                    i = len(bout) // 2
                    d = geo.unitaire(geo.moins(bout[i + 1], bout[i - 1]))
                    morceaux.append(geo.cone(geo.moins(bout[i], geo.fois(d, 0.04)), geo.plus(bout[i], geo.fois(d, 0.06)), 0.028, cotes=12))
    atelier.objet("lignes_de_champ", geo.fusion(*morceaux), dore)

    # La boussole, posée sur l'Europe, son aiguille selon le champ (sa part horizontale).
    ici = geo.plus(CENTRE, terre.point(BOUSSOLE[0], BOUSSOLE[1], R))
    haut = geo.unitaire(geo.moins(ici, CENTRE))
    b = physique.champ_des_poles(ici, poles)
    horizontal = geo.unitaire(geo.moins(b, geo.fois(haut, geo.scalaire(b, haut))))
    centre_b = geo.plus(ici, geo.fois(haut, 0.03))
    atelier.objet("boitier", geo.cylindre(geo.plus(ici, geo.fois(haut, -0.01)), centre_b, 0.15, cotes=48), blanc)
    dessus = geo.plus(centre_b, geo.fois(haut, 0.012))
    atelier.objet("aiguille_nord", geo.cone(dessus, geo.plus(dessus, geo.fois(horizontal, 0.13)), 0.028, cotes=12), rouge)
    atelier.objet("aiguille_sud", geo.cone(dessus, geo.plus(dessus, geo.fois(horizontal, -0.13)), 0.028, cotes=12), blanc)

    # La droite de l'image, pour écarter les légendes du globe (la caméra regarde depuis VUE).
    vue = terre.point(*VUE)
    droite = geo.unitaire((-vue[1], vue[0], 0.0))
    atelier.legende("le pôle Nord géographique", geo.plus(CENTRE, (0.0, 0.0, R + 0.42)))
    atelier.legende("un pôle sud d'aimant", geo.plus(CENTRE, geo.fois(m, 0.55 * R + 0.05)))
    atelier.legende("la boussole (dessinée énorme)", geo.plus(ici, geo.fois(droite, 1.0)))
    atelier.legende("une ligne de champ", geo.plus(CENTRE, geo.plus(geo.fois(droite, -1.75 * R), (0.0, 0.0, 0.2))))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("31_terre_aimant", construire, __doc__)
