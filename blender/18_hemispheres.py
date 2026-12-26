"""
18 · LES HÉMISPHÈRES DE MAGDEBOURG
==================================
Pour la carte : « Seize chevaux » (île Air, étape 3).

Deux demi-sphères de cuivre, jointes par leurs collerettes. On a pompé l'air du dedans par
le robinet. Deux cordes, accrochées aux anneaux des pôles, tirent chacune de son côté,
tendues : les demi-sphères ne se séparent pas. C'est l'air du dehors qui les plaque l'une
contre l'autre.

CE QUI EST EXACT
  Les deux demi-sphères sont égales, et les cordes tirent dans l'axe, de part et d'autre.
  Les sphères d'Otto von Guericke (1654-1656) avaient un robinet pour pomper l'air, des
  collerettes qui se touchaient, et un anneau à chaque pôle.
CE QUI EST ARRANGÉ
  Pas de chevaux : deux poteaux tiennent les cordes. La sphère mesure ici un mètre de
  diamètre à l'échelle des poteaux ; celles de Guericke faisaient environ 50 cm. On ne voit
  pas le vide : il est dedans.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

R = 0.62                       # le rayon d'une demi-sphère
CENTRE = (0.0, 0.0, 1.35)
X_POTEAU = 2.55


def demi_sphere(rayon, centre, sens, tranches=24, cotes=64):
    """Une demi-sphère fermée par un disque, tournée vers +x (sens = 1) ou −x (sens = −1)."""
    cx, cy, cz = centre
    sommets = [(cx + sens * rayon, cy, cz)]                    # le pôle
    for j in range(1, tranches + 1):
        a = 0.5 * math.pi * j / tranches                       # de 0 (le pôle) à 90° (l'équateur)
        for i in range(cotes):
            b = 2 * math.pi * i / cotes
            sommets.append((cx + sens * rayon * math.cos(a), cy + rayon * math.sin(a) * math.cos(b),
                            cz + rayon * math.sin(a) * math.sin(b)))
    faces = []
    for i in range(cotes):
        f = (0, 1 + i, 1 + (i + 1) % cotes)
        faces.append(f if sens > 0 else f[::-1])
    for j in range(tranches - 1):
        a, b = 1 + j * cotes, 1 + (j + 1) * cotes
        for i in range(cotes):
            f = (a + i, b + i, b + (i + 1) % cotes, a + (i + 1) % cotes)
            faces.append(f if sens > 0 else f[::-1])
    bord = 1 + (tranches - 1) * cotes                          # le disque de l'équateur
    centre_du_disque = len(sommets)
    sommets.append((cx, cy, cz))
    for i in range(cotes):
        f = (centre_du_disque, bord + (i + 1) % cotes, bord + i)
        faces.append(f if sens > 0 else f[::-1])
    return sommets, faces


def anneau(centre, rayon, epaisseur, normale):
    """Un anneau (un tore fin) de « rayon », dans le plan perpendiculaire à « normale »."""
    u, v, _ = geo.repere(normale)
    cercle = [geo.plus(centre, geo.plus(geo.fois(u, rayon * math.cos(2 * math.pi * i / 48)),
                                        geo.fois(v, rayon * math.sin(2 * math.pi * i / 48)))) for i in range(48)]
    return geo.tube(cercle, epaisseur, cotes=10, ferme=True, normale=normale)


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 1.25), largeur=6.2, hauteur=2.7, direction=(0.22, -1.0, 0.32))

    cuivre = atelier.matiere("cuivre", "#c8774a", rugosite=0.32, metal=0.85)
    cuivre_sombre = atelier.matiere("cuivre_sombre", "#a85e38", rugosite=0.32, metal=0.85)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    corde = atelier.matiere("corde", "#c9b48a", rugosite=0.9)
    laiton = atelier.matiere("laiton", atelier.OR, rugosite=0.3, metal=0.9)

    cx, cy, cz = CENTRE
    # Les deux demi-sphères, un cheveu d'écart, et leurs collerettes qui se touchent.
    atelier.objet("demi_sphere_gauche", demi_sphere(R, (cx - 0.012, cy, cz), -1), cuivre)
    atelier.objet("demi_sphere_droite", demi_sphere(R, (cx + 0.012, cy, cz), 1), cuivre_sombre)
    atelier.objet("collerettes", geo.fusion(
        geo.cylindre((cx - 0.06, cy, cz), (cx - 0.008, cy, cz), R + 0.09, cotes=96),
        geo.cylindre((cx + 0.008, cy, cz), (cx + 0.06, cy, cz), R + 0.09, cotes=96)), laiton)

    # Le robinet, sur la demi-sphère de gauche, en haut : par là, on a pompé l'air.
    a = math.radians(55)
    pied = (cx - R * math.cos(a) * 0.55, cy, cz + R * math.sin(a) * 1.05)
    atelier.objet("robinet", geo.fusion(
        geo.cylindre(geo.plus(pied, (0.04, 0.0, -0.12)), geo.plus(pied, (-0.03, 0.0, 0.16)), 0.045),
        geo.cylindre(geo.plus(pied, (-0.03, -0.13, 0.12)), geo.plus(pied, (-0.03, 0.13, 0.12)), 0.022),
        geo.sphere(0.06, geo.plus(pied, (-0.03, 0.0, 0.18)))), laiton)

    # Les anneaux des pôles, les cordes tendues, les poteaux.
    gauche, droite = (cx - R - 0.012, cy, cz), (cx + R + 0.012, cy, cz)
    atelier.objet("tetons", geo.fusion(
        geo.cylindre(gauche, geo.plus(gauche, (-0.1, 0.0, 0.0)), 0.05),
        geo.cylindre(droite, geo.plus(droite, (0.1, 0.0, 0.0)), 0.05)), cuivre)
    r_anneau = 0.13
    atelier.objet("anneaux", geo.fusion(
        anneau(geo.plus(gauche, (-0.1 - r_anneau, 0.0, 0.0)), r_anneau, 0.028, (0.0, 1.0, 0.0)),
        anneau(geo.plus(droite, (0.1 + r_anneau, 0.0, 0.0)), r_anneau, 0.028, (0.0, 1.0, 0.0))), acier)
    bout_g = geo.plus(gauche, (-0.1 - 2 * r_anneau, 0.0, 0.0))
    bout_d = geo.plus(droite, (0.1 + 2 * r_anneau, 0.0, 0.0))
    crochet_g, crochet_d = (-X_POTEAU + 0.1, cy, cz), (X_POTEAU - 0.1, cy, cz)
    atelier.objet("cordes", geo.fusion(
        geo.cylindre(bout_g, crochet_g, 0.03, cotes=12),
        geo.cylindre(bout_d, crochet_d, 0.03, cotes=12)), corde)
    hauteur = cz + 0.4
    atelier.objet("poteaux", geo.fusion(
        geo.pave((-X_POTEAU, cy, hauteur / 2), (0.2, 0.2, hauteur)),
        geo.pave((X_POTEAU, cy, hauteur / 2), (0.2, 0.2, hauteur)),
        geo.pave((-X_POTEAU, cy, 0.05), (0.7, 0.7, 0.1)),
        geo.pave((X_POTEAU, cy, 0.05), (0.7, 0.7, 0.1))), bois)
    atelier.objet("crochets", geo.fusion(
        geo.cylindre((-X_POTEAU + 0.1, cy, cz), (-X_POTEAU + 0.2, cy, cz), 0.04),
        geo.cylindre((X_POTEAU - 0.1, cy, cz), (X_POTEAU - 0.2, cy, cz), 0.04)), acier)

    atelier.legende("une demi-sphère", (cx - R * 0.55, cy, cz - R - 0.28))
    atelier.legende("l'autre demi-sphère", (cx + R * 0.55, cy, cz - R - 0.28))
    atelier.legende("le robinet", geo.plus(pied, (-0.05, 0.0, 0.42)))
    atelier.legende("la corde tendue", ((bout_d[0] + crochet_d[0]) / 2, cy, cz + 0.22))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("18_hemispheres", construire, __doc__)
