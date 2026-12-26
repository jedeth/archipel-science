"""
19 · LE BAROMÈTRE DE TORRICELLI
===============================
Pour la carte : « La colonne de dix mètres » (île Air, étape 7).

Un tube de verre, plein de mercure, est retourné dans une cuve de mercure. Le mercure
descend dans le tube et s'arrête à 76 cm au-dessus de celui de la cuve : au-dessus, il ne
reste rien, le vide. L'air, qui appuie sur la cuve (les flèches), porte la colonne. Une
règle, posée à côté, mesure la hauteur depuis le mercure de la cuve.

CE QUI EST EXACT
  Le tube mesure 90 cm, la colonne 76 cm au-dessus du mercure de la cuve : à l'échelle
  l'un de l'autre et de la règle, graduée tous les 10 cm. C'est la pression de l'air au
  niveau de la mer, 101 300 Pa (Torricelli, 1643). Le haut du mercure est bombé, comme
  pour le vrai mercure dans le verre.
CE QUI EST ARRANGÉ
  Le tube est dessiné plus large qu'en vrai (environ 1 cm de diamètre) pour qu'on voie la
  colonne. Les flèches de l'air sont un dessin : l'air appuie partout, pas seulement là.
  Le mercure est dessiné plus sombre qu'en vrai, pour qu'on le distingue du vide. Le tube
  est tenu par une pince à la règle ; le pied qui porterait l'ensemble n'est pas dessiné.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

E = 3.0                        # 1 mètre = 3 unités de Blender
TUBE = 0.90                    # la longueur du tube, en mètres
COLONNE = 0.76                 # la hauteur du mercure au-dessus de la cuve, en mètres
Z_BAIN = 0.28                  # le dessus du mercure de la cuve
R_CUVE = 0.62
R_DEDANS, R_DEHORS = 0.06, 0.085
Z_BAS_DU_TUBE = 0.1            # le tube trempe dans la cuve


def fleche(bas, longueur, rayon=0.03):
    """Une flèche verticale, pointe en bas, qui touche « bas »."""
    x, y, z = bas
    return geo.fusion(geo.cylindre((x, y, z + 0.12), (x, y, z + longueur), rayon, cotes=12),
                      geo.cone((x, y, z + 0.12), (x, y, z), rayon * 2.6, cotes=24))


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    haut_du_tube = Z_BAS_DU_TUBE + TUBE * E
    atelier.camera(centre=(0.15, 0.0, haut_du_tube / 2 + 0.1), largeur=2.9, hauteur=haut_du_tube + 0.5,
                   direction=(0.25, -1.0, 0.22))

    verre = atelier.matiere("verre", "#d5e4ec", rugosite=0.05, alpha=0.3, ombre=False)
    # Un métal clair refléterait le ciel crème et sortirait blanc, comme le verre vide : un
    # mercure plus sombre se détache du vide au-dessus de lui.
    mercure = atelier.matiere("mercure", "#7b828c", rugosite=0.2, metal=1.0)
    porcelaine = atelier.matiere("cuve", "#f2ede2", rugosite=0.5)
    bois = atelier.matiere("regle", "#e3c897", rugosite=0.7)
    encre = atelier.matiere("graduations", atelier.ENCRE, rugosite=0.6)
    dore = atelier.matiere("repere", atelier.OR, rugosite=0.35, metal=0.6)
    bleu = atelier.matiere("air", atelier.BLEU, rugosite=0.5)
    acier = atelier.matiere("pied", atelier.ACIER, rugosite=0.35, metal=0.9)

    # La cuve et son mercure.
    atelier.objet("cuve", geo.fusion(
        geo.anneau_ouvert(R_CUVE, R_CUVE - 0.05, 0.0, Z_BAIN + 0.08, 0.0, 2 * math.pi),
        geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 0.05), R_CUVE, cotes=96)), porcelaine)
    atelier.objet("bain", geo.cylindre((0.0, 0.0, 0.05), (0.0, 0.0, Z_BAIN), R_CUVE - 0.05, cotes=96), mercure)

    # Le tube, fermé en haut ; le mercure dedans, bombé en haut ; le vide au-dessus.
    atelier.objet("tube", geo.fusion(
        geo.anneau_ouvert(R_DEHORS, R_DEDANS, Z_BAS_DU_TUBE, haut_du_tube, 0.0, 2 * math.pi, pas_en_degres=6.0),
        geo.sphere(R_DEHORS, (0.0, 0.0, haut_du_tube))), verre)
    sommet = Z_BAIN + COLONNE * E
    dome = [(x, y, sommet - 0.03 + (z - sommet + 0.03) * 0.5) for x, y, z in geo.sphere(R_DEDANS * 0.98, (0.0, 0.0, sommet - 0.03))[0]]
    atelier.objet("colonne", geo.fusion(
        geo.cylindre((0.0, 0.0, Z_BAS_DU_TUBE + 0.01), (0.0, 0.0, sommet - 0.03), R_DEDANS * 0.98, cotes=32),
        (dome, geo.sphere(R_DEDANS * 0.98)[1])), mercure)

    # La règle, à côté, son zéro au niveau du mercure de la cuve ; une graduation tous les 10 cm.
    x_r = R_DEHORS + 0.3
    atelier.objet("regle", geo.pave((x_r + 0.09, 0.05, Z_BAIN + 0.5 * (haut_du_tube - Z_BAIN + 0.15)),
                                    (0.18, 0.04, haut_du_tube - Z_BAIN + 0.15)), bois)
    traits = [geo.pave((x_r + (0.05 if k % 5 else 0.07), 0.025, Z_BAIN + k * 0.1 * E), (0.1 if k % 5 else 0.14, 0.012, 0.012))
              for k in range(0, 9)]
    atelier.objet("graduations", geo.fusion(*traits), encre)
    atelier.objet("repere_76", geo.fusion(
        geo.pave((x_r + 0.09, 0.02, sommet), (0.18, 0.015, 0.02)),
        geo.cylindre((R_DEHORS + 0.02, 0.0, sommet), (x_r, 0.02, sommet), 0.008, cotes=8)), dore)
    # Le tube est tenu par la règle (une pince) : un pied à côté ressemblait à un second tube.
    atelier.objet("pince", geo.fusion(
        geo.cylindre((0.0, 0.0, haut_du_tube - 0.62), (0.0, 0.0, haut_du_tube - 0.5), R_DEHORS + 0.02),
        geo.cylindre((R_DEHORS + 0.02, 0.0, haut_du_tube - 0.56), (x_r, 0.04, haut_du_tube - 0.56), 0.02)), acier)

    # L'air appuie sur le mercure de la cuve.
    atelier.objet("air", geo.fusion(*(fleche((R_CUVE * 0.62 * math.cos(a), R_CUVE * 0.62 * math.sin(a), Z_BAIN), 0.5)
                                      for a in (math.radians(200), math.radians(250), math.radians(300)))), bleu)

    atelier.legende("le vide", (-0.32, 0.0, (sommet + haut_du_tube) / 2))
    atelier.legende("76 cm", (x_r + 0.42, 0.0, sommet))
    atelier.legende("le mercure", (-0.35, 0.0, Z_BAIN + 0.55 * COLONNE * E))
    atelier.legende("l'air appuie", (-0.7, -0.45, Z_BAIN + 0.62))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("19_barometre", construire, __doc__)
