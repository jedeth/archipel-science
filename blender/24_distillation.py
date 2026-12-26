"""
24 · LA DISTILLATION
====================
Pour la carte : « Faire bouillir pour trier » (île Tri, étape 7).

Le montage de la distillation, de gauche à droite : le mélange bout dans un ballon posé
sur un chauffe-ballon ; la vapeur monte dans la tête, où un thermomètre lit sa température ;
elle descend dans le réfrigérant, un tube entouré d'eau froide, où elle redevient liquide ;
les gouttes tombent dans un bécher. L'eau froide entre par le bas du réfrigérant et
ressort par le haut (les flèches bleues).

CE QUI EST EXACT
  L'eau froide entre par le bas du réfrigérant et ressort par le haut : à contre-courant
  de la vapeur, et le manchon reste plein. La boule du thermomètre est à la hauteur du
  départ vers le réfrigérant : il lit la température de la vapeur qui part, pas celle du
  liquide. Le réfrigérant descend vers le bécher.
CE QUI EST ARRANGÉ
  Les pinces et les supports sont simplifiés (un seul support tient le réfrigérant), les
  tuyaux d'eau s'arrêtent court. Les bulles du ballon sont dessinées immobiles.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

BALLON = (-1.9, 0.0, 0.76)
R_BALLON = 0.42
Z_DEPART = 1.62                # la hauteur du départ vers le réfrigérant
HAUT_REFRIGERANT = (-1.48, 0.0, 1.47)
BAS_REFRIGERANT = (0.95, 0.0, 0.68)
BECHER = (1.22, 0.0, 0.0)


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(-0.35, 0.0, 1.12), largeur=4.5, hauteur=2.65, direction=(0.1, -1.0, 0.25))

    verre = atelier.matiere("verre", "#d5e4ec", rugosite=0.05, alpha=0.34, ombre=False)
    melange = atelier.matiere("melange", "#b06aa3", rugosite=0.1, alpha=0.7)
    distillat = atelier.matiere("distillat", "#cfe8f5", rugosite=0.1, alpha=0.6)
    eau = atelier.matiere("eau_froide", atelier.EAU, rugosite=0.1, alpha=0.32, ombre=False)
    chauffe = atelier.matiere("chauffe_ballon", "#4a4f58", rugosite=0.5, metal=0.3)
    braise = atelier.matiere("braise", "#e8562f", rugosite=0.5, lumiere=1.5)
    tuyau = atelier.matiere("tuyaux", "#5d6470", rugosite=0.7)
    acier = atelier.matiere("support", atelier.ACIER, rugosite=0.35, metal=0.9)
    rouge = atelier.matiere("alcool", atelier.ROUGE, rugosite=0.4)
    bleu = atelier.matiere("fleches", atelier.BLEU, rugosite=0.4, lumiere=0.3)

    bx, by, bz = BALLON
    # Le chauffe-ballon et le ballon, avec son mélange (le dessus aplati) et ses bulles.
    atelier.objet("chauffe_ballon", geo.cylindre((bx, by, 0.0), (bx, by, bz - R_BALLON + 0.03), 0.5, cotes=64), chauffe)
    atelier.objet("braise", geo.cylindre((bx, by, bz - R_BALLON + 0.03), (bx, by, bz - R_BALLON + 0.045), 0.3, cotes=48), braise)
    atelier.objet("ballon", geo.sphere(R_BALLON, BALLON, meridiens=48, paralleles=24), verre)
    niveau = bz - 0.08
    sommets, faces = geo.sphere(R_BALLON * 0.96, BALLON, meridiens=48, paralleles=24)
    atelier.objet("melange", ([(x, y, min(z, niveau)) for x, y, z in sommets], faces), melange)
    hasard = random.Random(24)
    bulles = [geo.sphere(hasard.uniform(0.018, 0.04), (bx + hasard.uniform(-0.22, 0.22), by + hasard.uniform(-0.2, 0.0),
                                                        hasard.uniform(bz - 0.3, niveau - 0.03)), meridiens=10, paralleles=6)
              for _ in range(14)]
    atelier.objet("bulles", geo.fusion(*bulles), distillat)

    # Le col, la tête, le thermomètre.
    haut_tete = Z_DEPART + 0.2
    atelier.objet("col", geo.deplace(geo.anneau_ouvert(0.09, 0.075, 0.0, haut_tete - bz - R_BALLON + 0.05, 0.0, 2 * math.pi, 10),
                                             (bx, by, bz + R_BALLON - 0.05)), verre)
    z_boule = Z_DEPART - 0.02
    atelier.objet("thermometre", geo.fusion(
        geo.cylindre((bx, by, z_boule), (bx, by, haut_tete + 0.65), 0.028),
        geo.cylindre((bx, by, haut_tete - 0.02), (bx, by, haut_tete + 0.06), 0.1)), verre)
    atelier.objet("colonne", geo.fusion(geo.sphere(0.03, (bx, by, z_boule)),
                                        geo.cylindre((bx, by, z_boule), (bx, by, haut_tete + 0.32), 0.012, cotes=10)), rouge)

    # Le départ vers le réfrigérant, le réfrigérant (tube intérieur et manchon d'eau).
    atelier.objet("depart", geo.cylindre((bx, by, Z_DEPART), HAUT_REFRIGERANT, 0.065, cotes=24), verre)
    axe = geo.unitaire(geo.moins(BAS_REFRIGERANT, HAUT_REFRIGERANT))
    long = geo.distance(BAS_REFRIGERANT, HAUT_REFRIGERANT)
    debut_manchon = geo.plus(HAUT_REFRIGERANT, geo.fois(axe, 0.3))
    fin_manchon = geo.plus(HAUT_REFRIGERANT, geo.fois(axe, long - 0.35))
    atelier.objet("tube_interieur", geo.cylindre(HAUT_REFRIGERANT, BAS_REFRIGERANT, 0.06, cotes=24), verre)
    atelier.objet("manchon", geo.cylindre(debut_manchon, fin_manchon, 0.17, cotes=48), verre)
    atelier.objet("eau_du_manchon", geo.cylindre(geo.plus(debut_manchon, geo.fois(axe, 0.02)), geo.moins(fin_manchon, geo.fois(axe, 0.02)),
                                                 0.155, cotes=48), eau)

    # L'entrée d'eau en bas (sous le manchon), la sortie en haut (au-dessus).
    pres_du_bas = geo.moins(fin_manchon, geo.fois(axe, 0.12))
    pres_du_haut = geo.plus(debut_manchon, geo.fois(axe, 0.12))
    entree_bas = geo.plus(pres_du_bas, (0.0, 0.0, -0.32))
    sortie_haut = geo.plus(pres_du_haut, (0.0, 0.0, 0.32))
    atelier.objet("embouts", geo.fusion(geo.cylindre(pres_du_bas, entree_bas, 0.035, cotes=12),
                                        geo.cylindre(pres_du_haut, sortie_haut, 0.035, cotes=12)), verre)
    atelier.objet("tuyaux", geo.fusion(
        geo.tube([entree_bas, geo.plus(entree_bas, (0.0, 0.0, -0.18)), geo.plus(entree_bas, (0.25, 0.0, -0.32))], 0.045, cotes=10),
        geo.tube([sortie_haut, geo.plus(sortie_haut, (0.0, 0.0, 0.16)), geo.plus(sortie_haut, (0.28, 0.0, 0.26))], 0.045, cotes=10)), tuyau)

    def fleche(depuis, vers):
        d = geo.unitaire(geo.moins(vers, depuis))
        pointe = geo.moins(vers, geo.fois(d, 0.12))
        return geo.fusion(geo.cylindre(depuis, pointe, 0.022, cotes=10), geo.cone(pointe, vers, 0.055, cotes=20))

    atelier.objet("fleches", geo.fusion(
        fleche(geo.plus(entree_bas, (0.24, -0.12, -0.42)), geo.plus(entree_bas, (0.05, -0.12, -0.05))),
        fleche(geo.plus(sortie_haut, (0.04, -0.12, 0.06)), geo.plus(sortie_haut, (0.3, -0.12, 0.38)))), bleu)

    # La fin du réfrigérant, la goutte, le bécher et le distillat.
    cx, cy, _ = BECHER
    bout = (cx, cy, 0.62)
    atelier.objet("allonge", geo.fusion(geo.cylindre(BAS_REFRIGERANT, bout, 0.055, cotes=20),
                                        geo.cylindre(bout, (cx, cy, 0.5), 0.045, cotes=20)), verre)
    atelier.objet("becher", geo.deplace(geo.fusion(geo.anneau_ouvert(0.33, 0.31, 0.0, 0.5, 0.0, 2 * math.pi, 6),
                                                         geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 0.02), 0.33, cotes=48)), (cx, cy, 0.0)), verre)
    atelier.objet("distillat", geo.fusion(geo.cylindre((cx, cy, 0.02), (cx, cy, 0.17), 0.305, cotes=48),
                                          geo.sphere(0.03, (cx, cy, 0.4))), distillat)

    # Le support du réfrigérant.
    milieu = geo.plus(HAUT_REFRIGERANT, geo.fois(axe, long / 2))
    atelier.objet("support", geo.fusion(
        geo.cylindre((milieu[0], 0.5, 0.0), (milieu[0], 0.5, 1.75), 0.03),
        geo.cylindre((milieu[0], 0.5, milieu[2]), (milieu[0], 0.0, milieu[2]), 0.02),
        geo.pave((milieu[0], 0.5, 0.02), (0.45, 0.35, 0.04))), acier)

    atelier.legende("le ballon", (bx - 0.62, by, bz - 0.05))
    atelier.legende("le thermomètre", (bx - 0.45, by, haut_tete + 0.45))
    atelier.legende("le réfrigérant", geo.plus(milieu, (0.15, 0.0, 0.42)))
    atelier.legende("l'eau froide entre", geo.plus(entree_bas, (-0.55, -0.12, -0.3)))
    atelier.legende("et ressort", geo.plus(sortie_haut, (0.6, -0.12, 0.3)))
    atelier.legende("le bécher", (cx + 0.55, cy, 0.25))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("24_distillation", construire, __doc__)
