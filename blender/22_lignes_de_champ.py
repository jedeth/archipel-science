"""
22 · LES LIGNES DE CHAMP D'UN AIMANT DROIT
==========================================
Pour la carte : « Le dessin de la limaille » (île Aimant, étape 2).

Un aimant droit est posé sur une plaque. Sur la plaque, la limaille de fer s'aligne sur le
champ et en dessine les lignes, plus serrée près des pôles. Au-dessus, quelques lignes de
champ, dans plusieurs plans autour de l'aimant : elles sortent du pôle nord (rouge) et
rentrent au pôle sud (bleu). Une petite flèche sur chacune dit le sens.

CE QUI EST EXACT
  Les lignes et l'orientation de chaque grain de limaille sont calculées (deux pôles, un
  champ en 1/r² autour de chacun ; voir commun/physique.py, champ_des_poles). Dehors,
  elles vont du nord au sud ; le champ a la même forme dans tous les plans qui passent par
  l'axe de l'aimant. La limaille est plus serrée là où le champ est fort.
CE QUI EST ARRANGÉ
  Le modèle des deux pôles est juste loin de l'aimant, un peu moins tout près de lui. Les
  lignes sont dessinées seulement au-dessus de la plaque, et les grains de limaille sont
  plus gros qu'en vrai. Le rouge pour le nord et le bleu pour le sud sont une convention.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

LONGUEUR, COTE = 2.0, 0.36     # l'aimant
X_POLE = 0.82                  # les pôles, un peu en dedans des bouts
PLAQUE = (5.2, 3.0, 0.04)      # la plaque (longueur, largeur, épaisseur)
GRAINS = 1800


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, -0.05, 0.55), largeur=5.5, hauteur=2.9, direction=(0.12, -1.0, 0.85))

    rouge = atelier.matiere("nord", atelier.ROUGE, rugosite=0.4)
    bleu = atelier.matiere("sud", atelier.BLEU, rugosite=0.4)
    plaque = atelier.matiere("plaque", "#dde4e8", rugosite=0.35)
    fer = atelier.matiere("limaille", "#3d4148", rugosite=0.6, metal=0.4)
    dore = atelier.matiere("lignes", atelier.OR, rugosite=0.4, lumiere=0.4)

    haut_plaque = PLAQUE[2]
    z_axe = haut_plaque + COTE / 2
    atelier.objet("plaque", geo.pave((0.0, 0.0, haut_plaque / 2), PLAQUE), plaque)
    atelier.objet("aimant_nord", geo.pave((LONGUEUR / 4, 0.0, z_axe), (LONGUEUR / 2, COTE, COTE)), rouge)
    atelier.objet("aimant_sud", geo.pave((-LONGUEUR / 4, 0.0, z_axe), (LONGUEUR / 2, COTE, COTE)), bleu)
    poles = [((X_POLE, 0.0, z_axe), 1), ((-X_POLE, 0.0, z_axe), -1)]

    # La limaille : des grains au hasard sur la plaque, gardés plus souvent là où le champ
    # est fort, et tournés selon le champ (sa part dans le plan de la plaque).
    hasard = random.Random(22)
    reference = math.sqrt(sum(c * c for c in physique.champ_des_poles((0.0, 0.0, haut_plaque), poles)))
    grains = []
    l2, w2 = PLAQUE[0] / 2 - 0.08, PLAQUE[1] / 2 - 0.08
    while len(grains) < GRAINS:
        x, y = hasard.uniform(-l2, l2), hasard.uniform(-w2, w2)
        if abs(x) < LONGUEUR / 2 + 0.06 and abs(y) < COTE / 2 + 0.06:
            continue                                            # sous l'aimant
        bx, by, _ = physique.champ_des_poles((x, y, haut_plaque + 0.01), poles)
        force = math.hypot(bx, by)
        if hasard.random() > min(1.0, (force / reference) ** 0.6):
            continue
        dx, dy = 0.04 * bx / force, 0.04 * by / force
        z = haut_plaque + 0.008
        grains.append(geo.cylindre((x - dx, y - dy, z), (x + dx, y + dy, z), 0.007, cotes=5, bouchons=False))
    atelier.objet("limaille", geo.fusion(*grains), fer)

    # Les lignes de champ, au-dessus de la plaque, dans cinq plans autour de l'axe.
    lignes, fleches = [], []
    for phi in (40, 65, 90, 115, 140):
        for theta in (45, 62, 80, 98):                          # plus ouvert, elles sortent du cadre
            t, f = math.radians(theta), math.radians(phi)
            depart = (X_POLE + 0.13 * math.cos(t), 0.13 * math.sin(t) * math.cos(f), z_axe + 0.13 * math.sin(t) * math.sin(f))
            points = physique.ligne_de_champ(depart, poles, pas=0.02, arret=0.13, longueur_max=7.0)
            points = points[::3] + ([points[-1]] if (len(points) - 1) % 3 else [])
            # Ce qui sort de la plaque ou de l'aimant n'est pas dessiné.
            if min(p[2] for p in points) < haut_plaque:
                continue
            # Ni trop haut ni trop loin : la figure doit tenir dans l'image.
            if max(p[2] for p in points) > z_axe + 1.25 or max(abs(p[0]) for p in points) > PLAQUE[0] / 2:
                continue
            lignes.append(geo.tube(points, 0.011, cotes=6, bouchons=True))
            milieu = len(points) // 2
            a, b = points[milieu - 1], points[milieu + 1]
            sens = geo.unitaire(geo.moins(b, a))
            fleches.append(geo.cone(geo.moins(points[milieu], geo.fois(sens, 0.05)), geo.plus(points[milieu], geo.fois(sens, 0.07)), 0.035, cotes=16))
    atelier.objet("lignes", geo.fusion(*lignes), dore)
    atelier.objet("fleches", geo.fusion(*fleches), dore)

    atelier.legende("le pôle nord", (LONGUEUR / 2 + 0.15, -0.35, haut_plaque))
    atelier.legende("le pôle sud", (-LONGUEUR / 2 - 0.15, -0.35, haut_plaque))
    atelier.legende("la limaille", (1.5, -1.25, haut_plaque))
    atelier.legende("une ligne de champ", (0.0, 0.0, z_axe + 1.05))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("22_lignes_de_champ", construire, __doc__)
