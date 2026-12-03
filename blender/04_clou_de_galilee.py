"""
04 · LE CLOU DE GALILÉE
=======================
Pour la carte : « Le clou de Galilée » (épisode 6b).

Un pendule est lâché à gauche. En passant la verticale, son fil bute sur un clou planté à
mi-hauteur : à droite, seul le bas du fil tourne. La bille monte plus raide, plus vite...
et s'arrête exactement à la hauteur d'où elle est partie. La ligne dorée marque cette
hauteur, les deux billes pâles marquent les deux sommets, le pointillé marque le chemin.
L'image fixe montre la bille à droite, en train de monter, le fil plié sur le clou.

CE QUI EST EXACT
  Fil d'un mètre, clou à 50 cm sous l'attache, lâcher à 40°. À droite la bille monte
  jusqu'à 57,9° : c'est l'angle qui la ramène à la même hauteur avec un fil de 50 cm.
  Le mouvement de chaque côté est celui d'un vrai pendule (voir commun/physique.py).
  Un aller-retour dure 1,8 s.
CE QUI EST ARRANGÉ
  La boucle dure 3 s : le mouvement est ralenti 1,7 fois. Aucun frottement.

    blender --background --python 04_clou_de_galilee.py -- --animation
    blender --background --python 04_clou_de_galilee.py -- --depart 30
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ECHELLE = 4.0                  # 1 mètre = 4 unités de Blender
LONGUEUR = 1.0                 # le fil, en mètres
PROFONDEUR = 0.5               # le clou est à 50 cm sous l'attache
HAUT = 4.6                     # la hauteur de l'attache, en unités de Blender


def options(lecteur):
    lecteur.add_argument("--depart", type=float, default=40.0, help="l'angle du lâcher, en degrés (60 au plus)")


def construire(opts):
    e = ECHELLE
    depart = math.radians(min(60.0, max(5.0, getattr(opts, "depart", 40.0))))
    pendule = physique.PenduleAuClou(LONGUEUR, PROFONDEUR, depart)

    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(-0.3, 0.0, 2.65), largeur=6.8, hauteur=5.3, direction=(0.1, -1.0, 0.08))

    planche = atelier.matiere("planche", "#efe2c6", rugosite=0.8)
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.25, metal=1.0)
    encre = atelier.matiere("encre", atelier.ENCRE, rugosite=0.6)
    dore = atelier.matiere("ligne", atelier.OR, rugosite=0.4, lumiere=0.6)
    pale = atelier.matiere("fantome", atelier.ACIER, rugosite=0.5, alpha=0.3, ombre=False)

    attache = (0.0, 0.0, HAUT)
    clou = (0.0, 0.0, HAUT - PROFONDEUR * e)
    # Une planche debout, derrière, dans laquelle sont plantés l'attache et le clou.
    atelier.objet("planche", geo.pave((-0.3, 0.55, 2.6), (7.0, 0.1, 5.2)), planche)
    atelier.objet("pieds", geo.fusion(geo.pave((-3.0, 0.55, 0.05), (0.3, 1.4, 0.1)),
                                      geo.pave((2.4, 0.55, 0.05), (0.3, 1.4, 0.1))), bois)
    atelier.objet("attache", geo.cylindre((0.0, 0.5, HAUT), (0.0, -0.12, HAUT), 0.045), encre)
    atelier.objet("clou", geo.cylindre((0.0, 0.5, clou[2]), (0.0, -0.16, clou[2]), 0.04), acier)

    # La ligne dorée : la hauteur du départ. Les deux billes pâles : les deux sommets.
    z_depart = HAUT - (LONGUEUR - pendule.hauteur) * e
    atelier.objet("hauteur_du_depart", geo.cylindre((-3.4, 0.45, z_depart), (2.8, 0.45, z_depart), 0.018, cotes=8), dore)
    gauche = (-LONGUEUR * e * math.sin(pendule.angle_gauche), 0.0, z_depart)
    droite = (pendule.court * e * math.sin(pendule.angle_droit), 0.0, z_depart)
    atelier.objet("sommets", geo.fusion(geo.sphere(0.24, gauche), geo.sphere(0.24, droite)), pale)

    # Le chemin de la bille, en pointillé sur la planche : un grand arc autour de l'attache,
    # puis un petit arc, deux fois plus serré, autour du clou.
    def pointille(centre, rayon, a1, a2):
        n = max(2, int(abs(a2 - a1) * rayon / 0.13))
        tirets = []
        for i in range(0, n, 2):
            b1, b2 = a1 + (a2 - a1) * i / n, a1 + (a2 - a1) * (i + 1) / n
            tirets.append(geo.cylindre((centre[0] + rayon * math.sin(b1), 0.45, centre[2] - rayon * math.cos(b1)),
                                       (centre[0] + rayon * math.sin(b2), 0.45, centre[2] - rayon * math.cos(b2)),
                                       0.016, cotes=6))
        return geo.fusion(*tirets)

    atelier.objet("chemin", geo.fusion(
        pointille(attache, LONGUEUR * e, -pendule.angle_gauche, 0.0),
        pointille(clou, pendule.court * e, 0.0, pendule.angle_droit)),
        atelier.matiere("chemin", "#a8946c", rugosite=0.8))

    def le_fil(place, au_clou):
        """Un seul brin, ou deux quand le fil appuie sur le clou."""
        if au_clou:
            return geo.fusion(geo.cylindre(attache, clou, 0.012, cotes=8, bouchons=False),
                              geo.cylindre(clou, place, 0.012, cotes=8, bouchons=False))
        return geo.cylindre(attache, place, 0.012, cotes=8, bouchons=False)

    bille = atelier.objet("bille", geo.sphere(0.24), acier)
    fil = atelier.objet("fil", le_fil(gauche, False), encre)

    def poser(u):
        x, z, au_clou = pendule.etat(u * pendule.periode)      # en mètres, depuis l'attache
        place = (x * e, 0.0, HAUT + z * e)
        atelier.deplacer(bille, place)
        atelier.remplacer(fil, le_fil(place, au_clou))

    return atelier.Figure(poser, images=72, instant=0.36)


if __name__ == "__main__":
    atelier.lancer("04_clou_de_galilee", construire, __doc__, options)
