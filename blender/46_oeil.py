"""
46 · L'ŒIL EN COUPE
===================
Pour la carte : « L'œil, un appareil photo » (île Rayon, étape 14).

Un œil coupé en deux, la moitié avant retirée : la cornée (le hublot bombé, devant), l'iris
(bleu) et son trou, la pupille, le cristallin (la lentille), et au fond la rétine (l'écran),
d'où part le nerf optique. Devant l'œil, une flèche debout. Deux rayons partent de sa pointe
et de son pied, passent par le centre du cristallin sans être déviés, et vont sur la
rétine : l'image de la flèche y est petite et à l'envers.

CE QUI EST EXACT
  Le cristallin est à 17 mm de la rétine ; l'œil mesure 24 mm de diamètre, à la même
  échelle. Les rayons qui passent par le centre optique ne sont pas déviés : l'image est
  renversée, et sa taille est celle de la flèche multipliée par 17 mm ÷ sa distance au
  cristallin.
CE QUI EST ARRANGÉ
  La flèche est tout près (35 mm) pour tenir dans l'image ; à cette distance un vrai œil ne
  voit pas net. La cornée dévie aussi la lumière : seul le cristallin est pris en compte. Les
  couleurs sont celles d'un schéma.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

MM = 0.1                       # 1 mm = 0,1 unité de Blender
RE = 12 * MM                   # le rayon de l'œil
X_CRISTALLIN = RE - 17 * MM    # 17 mm devant la rétine (le fond de l'œil, en x = RE)
Z = 1.0                        # la hauteur de l'axe optique
X_OBJET, H_OBJET = X_CRISTALLIN - 35 * MM, 0.75


def demi_sphere(rayon, centre, tranches=24, cotes=48, ouverture=math.pi):
    """La moitié arrière (y ≥ 0) d'une sphère : on la voit de l'intérieur depuis −y.
    « ouverture » : la part du tour gardée autour de l'axe x (π : toute la moitié)."""
    cx, cy, cz = centre
    sommets, faces = [], []
    for j in range(tranches + 1):
        a = math.pi * j / tranches                               # de −x à +x
        for i in range(cotes + 1):
            b = ouverture * i / cotes                            # de +z, par +y, à −z
            sommets.append((cx - rayon * math.cos(a), cy + rayon * math.sin(a) * math.sin(b), cz + rayon * math.sin(a) * math.cos(b)))
    for j in range(tranches):
        for i in range(cotes):
            p, q = j * (cotes + 1) + i, (j + 1) * (cotes + 1) + i
            faces.append((p, q, q + 1, p + 1))
    return sommets, faces


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts, vers_principale=(-0.4, -0.8, 0.6))
    atelier.camera(centre=(-1.6, 0.0, Z), largeur=6.0, hauteur=2.9, direction=(-0.15, -1.0, 0.25))

    blanc = atelier.matiere("sclerotique", "#f4f1ea", rugosite=0.6)
    retine = atelier.matiere("retine", "#e0705a", rugosite=0.7)
    cornee = atelier.matiere("cornee", "#d9ecf5", rugosite=0.05, alpha=0.35, ombre=False)
    bleu = atelier.matiere("iris", "#3f6fd1", rugosite=0.5)
    cristallin = atelier.matiere("cristallin", "#f3e6b8", rugosite=0.1, alpha=0.6, ombre=False)
    nerf = atelier.matiere("nerf", "#e9c25a", rugosite=0.6)
    rouge = atelier.matiere("fleche", atelier.ROUGE, rugosite=0.4)
    dore = atelier.matiere("rayons", atelier.OR, rugosite=0.4, lumiere=1.0)
    gris = atelier.matiere("pied", "#9aa2ae", rugosite=0.6)

    c = (0.0, 0.0, Z)
    atelier.objet("sclerotique", demi_sphere(RE, c), blanc)
    atelier.objet("retine", demi_sphere(RE - 0.03, c), retine)
    atelier.objet("bord_coupe", geo.deplace(geo.tourne(geo.anneau_ouvert(RE, RE - 0.03, -0.004, 0.004, -math.pi / 2, math.pi / 2, 4), "x", math.pi / 2), c), blanc)
    # La cornée : une calotte bombée, devant. L'iris : un anneau, avec la pupille au milieu.
    cornee_forme = demi_sphere(7.8 * MM, (-RE + 7.8 * MM - 2.2 * MM, 0.0, Z), tranches=12, cotes=24)
    s, f = cornee_forme
    garde = [(x, y, z) for x, y, z in s]
    atelier.objet("cornee", ([(min(x, -RE + 3 * MM), y, z) for x, y, z in garde], f), cornee)
    x_iris = X_CRISTALLIN - 1.2 * MM
    iris = geo.deplace(geo.tourne(geo.anneau_ouvert(5.6 * MM, 1.8 * MM, -0.01, 0.01, -math.pi / 2, math.pi / 2, 4), "y", math.pi / 2), (x_iris, 0.0, Z))
    atelier.objet("iris", iris, bleu)
    s, f = geo.sphere(1.0, meridiens=48, paralleles=24)
    atelier.objet("cristallin", ([(X_CRISTALLIN + 2.0 * MM * x, max(0.0, 4.6 * MM * y), Z + 4.6 * MM * z) for x, y, z in s], f), cristallin)
    atelier.objet("nerf_optique", geo.cylindre((RE - 0.05, 0.12, Z - 0.12), (RE + 0.55, 0.12, Z - 0.22), 0.14, cotes=24), nerf)

    # La flèche, debout devant l'œil, et son image sur la rétine (petite, à l'envers).
    atelier.objet("fleche", geo.fusion(geo.cylindre((X_OBJET, 0.0, Z), (X_OBJET, 0.0, Z + H_OBJET - 0.12), 0.025, cotes=12),
                                       geo.cone((X_OBJET, 0.0, Z + H_OBJET - 0.12), (X_OBJET, 0.0, Z + H_OBJET), 0.07, cotes=20)), rouge)
    atelier.objet("pied", geo.fusion(geo.cylindre((X_OBJET, 0.0, 0.0), (X_OBJET, 0.0, Z), 0.015, cotes=8),
                                     geo.cylindre((X_OBJET, 0.0, 0.0), (X_OBJET, 0.0, 0.03), 0.2, cotes=32)), gris)
    centre_optique = (X_CRISTALLIN, 0.0, Z)
    pente = -H_OBJET / (X_CRISTALLIN - X_OBJET)
    distance_image = RE - 0.03 - X_CRISTALLIN
    bas_image = (X_CRISTALLIN + distance_image * math.cos(math.atan(pente)), 0.0, Z + distance_image * pente)
    atelier.objet("rayons", geo.fusion(geo.cylindre((X_OBJET, -0.01, Z + H_OBJET), geo.plus(bas_image, (0.0, -0.01, 0.0)), 0.009, cotes=8),
                                       geo.cylindre((X_OBJET, -0.01, Z), (RE - 0.03, -0.01, Z), 0.009, cotes=8)), dore)
    image = geo.fusion(geo.cylindre((RE - 0.035, -0.01, Z), geo.plus(bas_image, (0.0, -0.01, 0.06)), 0.014, cotes=10),
                       geo.cone(geo.plus(bas_image, (0.0, -0.01, 0.07)), geo.plus(bas_image, (0.0, -0.01, 0.0)), 0.035, cotes=16))
    atelier.objet("image", image, rouge)

    atelier.legende("la flèche", (X_OBJET - 0.35, 0.0, Z + H_OBJET * 0.6))
    atelier.legende("la cornée", (-RE - 0.25, 0.0, Z + 0.55))
    atelier.legende("la pupille", (x_iris - 0.05, 0.0, Z + 0.75))
    atelier.legende("le cristallin", (X_CRISTALLIN + 0.05, 0.0, Z - 0.65))
    atelier.legende("la rétine", (RE + 0.2, 0.0, Z + 0.75))
    atelier.legende("l'image, à l'envers", (RE + 0.35, 0.0, bas_image[2] - 0.15))
    atelier.legende("17 mm", ((X_CRISTALLIN + RE) / 2, 0.0, Z + 0.15))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("46_oeil", construire, __doc__)
