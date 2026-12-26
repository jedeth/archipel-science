"""
35 · TRANCHER LES SOLIDES
=========================
Pour la carte : « Trancher le fromage » (île Maquette, étape 5).

Trois solides en fromage, chacun tranché par un plan, les deux morceaux un peu écartés : la
section, la figure plane laissée par la coupe, est en rouge. À gauche, un pavé coupé
parallèlement à une face : un rectangle. Au milieu, un cylindre coupé parallèlement à sa
base : un disque. À droite, un cylindre coupé le long de son axe : un rectangle.

CE QUI EST EXACT
  Les sections sont celles du cours : le rectangle du pavé a les dimensions de la face à
  laquelle la coupe est parallèle (0,8 × 0,8) ; le disque a le rayon du cylindre ; le
  rectangle du cylindre coupé le long de l'axe a pour côtés son diamètre et sa hauteur.
CE QUI EST ARRANGÉ
  Les morceaux sont écartés pour qu'on voie la section ; un vrai couteau les laisserait
  collés. Le fromage n'a pas de trous.

    blender --background --python 35_sections.py -- --glb
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

ECART = 0.28                   # l'écart entre les deux morceaux
R, H = 0.45, 1.1               # les cylindres
EP = 0.004                     # l'épaisseur de la peinture rouge de la section


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 0.62), largeur=6.4, hauteur=2.2, direction=(0.35, -1.0, 0.6))

    fromage = atelier.matiere("fromage", "#f3d27a", rugosite=0.75)
    croute = atelier.matiere("croute", "#e2b04f", rugosite=0.8)
    rouge = atelier.matiere("section", atelier.ROUGE, rugosite=0.5)

    # Le pavé (1,4 × 0,8 × 0,8), coupé par le plan x = 0,3 : une face de 0,8 × 0,8 en section.
    x0, coupe = -2.35, 0.3
    gauche = geo.pave((x0 + (-0.7 + coupe) / 2, 0.0, 0.4), (coupe + 0.7, 0.8, 0.8))
    droite = geo.pave((x0 + ECART + (coupe + 0.7) / 2, 0.0, 0.4), (0.7 - coupe, 0.8, 0.8))
    atelier.objet("pave", geo.fusion(gauche, droite), fromage)
    atelier.objet("section_du_pave", geo.fusion(
        geo.pave((x0 + coupe + EP / 2, 0.0, 0.4), (EP * 2, 0.8, 0.8)),
        geo.pave((x0 + coupe + ECART - EP / 2, 0.0, 0.4), (EP * 2, 0.8, 0.8))), rouge)

    # Le cylindre coupé parallèlement à sa base, à mi-hauteur : un disque.
    x1, mi = 0.0, H / 2
    atelier.objet("cylindre_couche", geo.fusion(
        geo.cylindre((x1, 0.0, 0.0), (x1, 0.0, mi), R, cotes=96),
        geo.cylindre((x1, 0.0, mi + ECART), (x1, 0.0, H + ECART), R, cotes=96)), fromage)
    atelier.objet("croute_du_dessus", geo.cylindre((x1, 0.0, H + ECART - 0.01), (x1, 0.0, H + ECART + 0.005), R * 1.002, cotes=96), croute)
    atelier.objet("section_disque", geo.fusion(
        geo.cylindre((x1, 0.0, mi), (x1, 0.0, mi + EP), R * 1.002, cotes=96),
        geo.cylindre((x1, 0.0, mi + ECART - EP), (x1, 0.0, mi + ECART), R * 1.002, cotes=96)), rouge)

    # Le cylindre coupé le long de son axe : deux demi-cylindres, un rectangle de 0,9 × 1,1.
    x2 = 2.25
    demi_gauche = geo.deplace(geo.secteur(R, 0.0, H, math.pi / 2, 3 * math.pi / 2, 2.0), (x2 - ECART / 2, 0.0, 0.0))
    demi_droite = geo.deplace(geo.secteur(R, 0.0, H, -math.pi / 2, math.pi / 2, 2.0), (x2 + ECART / 2, 0.0, 0.0))
    atelier.objet("cylindre_debout", geo.fusion(demi_gauche, demi_droite), fromage)
    atelier.objet("croute_des_demi", geo.fusion(
        geo.deplace(geo.secteur(R * 1.002, H - 0.01, H + 0.005, math.pi / 2, 3 * math.pi / 2, 2.0), (x2 - ECART / 2, 0.0, 0.0)),
        geo.deplace(geo.secteur(R * 1.002, H - 0.01, H + 0.005, -math.pi / 2, math.pi / 2, 2.0), (x2 + ECART / 2, 0.0, 0.0))), croute)
    atelier.objet("section_rectangle", geo.fusion(
        geo.pave((x2 - ECART / 2 + EP, 0.0, H / 2), (EP * 2, 2 * R * 1.002, H)),
        geo.pave((x2 + ECART / 2 - EP, 0.0, H / 2), (EP * 2, 2 * R * 1.002, H))), rouge)

    atelier.legende("un rectangle", (x0 + coupe + ECART / 2, -0.75, 0.95))
    atelier.legende("un disque", (x1, -0.85, mi + ECART / 2))
    atelier.legende("un rectangle", (x2, -0.8, H + 0.3))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("35_sections", construire, __doc__)
