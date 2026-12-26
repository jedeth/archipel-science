"""
32 · LA BALLE LÂCHÉE DU HAUT DU MÂT
===================================
Pour la carte : « Le boulet et le mât » (île Chute, étape 7).

Un bateau avance à vitesse constante. Un marin lâche une balle du haut du mât. Vue du quai
(c'est notre place), la balle avance avec le bateau en tombant : ses places, toutes les
dixièmes de seconde (les balles pâles), dessinent une courbe, une parabole. Elle tombe au
pied du mât, qui a avancé pendant ce temps (le mât pâle marque sa place au moment du lâcher).

CE QUI EST EXACT
  La balle garde la vitesse horizontale du bateau (3 m/s) et tombe en chute libre
  (9,81 m/s²) du haut du mât, à 4 m au-dessus du pont : elle met 0,90 s et touche le pont au
  pied du mât, qui a avancé de 2,7 m. Les balles pâles sont ses places exactes, tous les
  dixièmes de seconde : une parabole. Le mouvement est en temps réel.
CE QUI EST ARRANGÉ
  Pas d'air, pas de vagues, pas de roulis. Le bateau entre par la gauche et sort par la
  droite ; la boucle recommence avec un bateau neuf.

    blender --background --python 32_bateau_et_mat.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

E = 0.6                        # 1 mètre = 0,6 unité de Blender
V = 3.0                        # la vitesse du bateau, en m/s
MAT = 4.0                      # la hauteur du mât au-dessus du pont, en m
PONT = 0.22                    # la hauteur du pont au-dessus de l'eau, en unités
X_DEPART = -4.4                # le mât au début de la boucle, en unités
LACHER = 1.45                  # l'instant du lâcher, en s
IMAGES = 96                    # 4 s
CACHE = 0.12                   # au tout début et à la toute fin, le bateau est hors du cadre


def construire(opts):
    atelier.decor(fond=5.0, sol=-0.1)
    atelier.eclairage(opts)
    atelier.camera(centre=(-0.35, 0.0, 1.35), largeur=5.6, hauteur=3.1, direction=(0.0, -1.0, 0.12))

    eau = atelier.matiere("eau", "#4a90d0", rugosite=0.2)
    coque = atelier.matiere("coque", "#2f5e8c", rugosite=0.5)
    bois = atelier.matiere("pont", atelier.BOIS, rugosite=0.7)
    blanc = atelier.matiere("voile", "#f4f1ea", rugosite=0.8)
    rouge = atelier.matiere("balle", atelier.ROUGE, rugosite=0.35)
    pale = atelier.matiere("places", atelier.ROUGE, rugosite=0.5, alpha=0.35, ombre=False)
    mat_pale = atelier.matiere("mat_pale", atelier.BOIS, rugosite=0.6, alpha=0.3, ombre=False)

    atelier.objet("mer", geo.pave((-0.35, 0.6, -0.05), (6.2, 2.0, 0.1)), eau)

    # Le bateau, dessiné autour de son mât (l'origine est au pied du mât, sur le pont).
    bateau = atelier.vide("bateau")
    longueur, largeur = 2.3, 0.75
    coque_forme = ([(-longueur / 2, -largeur / 2, PONT), (longueur / 2 + 0.45, 0.0, PONT), (-longueur / 2, largeur / 2, PONT),
                    (-longueur / 2 + 0.2, -largeur / 2 + 0.12, -0.1), (longueur / 2 + 0.1, 0.0, -0.1), (-longueur / 2 + 0.2, largeur / 2 - 0.12, -0.1),
                    (longueur / 2, -largeur / 2, PONT), (longueur / 2, largeur / 2, PONT)], [])
    s, _ = coque_forme
    faces = [(0, 6, 1, 7, 2), (3, 5, 4), (0, 3, 4, 6), (6, 4, 1), (1, 4, 7), (7, 4, 5, 2), (2, 5, 3, 0)]
    pieces = [atelier.objet("coque", (s, faces), coque, parent=bateau)]
    pieces.append(atelier.objet("pont", geo.pave((0.0, 0.0, PONT + 0.015), (longueur - 0.1, largeur - 0.1, 0.03)), bois, parent=bateau))
    haut = PONT + MAT * E
    pieces.append(atelier.objet("mat", geo.cylindre((0.0, 0.0, PONT), (0.0, 0.0, haut + 0.15), 0.035), bois, parent=bateau))
    voile = ([(0.06, 0.0, PONT + 0.35), (0.06, 0.0, haut - 0.1), (1.1, 0.0, PONT + 0.35)], [(0, 1, 2), (0, 2, 1)])
    pieces.append(atelier.objet("voile", voile, blanc, parent=bateau))

    balle = atelier.objet("balle", geo.sphere(0.06), rouge)
    duree_chute = physique.duree_de_chute(MAT, physique.G_TERRE)
    places = []
    for k in range(int(duree_chute / 0.1) + 1):
        t = LACHER + 0.1 * k
        x = X_DEPART + V * t * E
        z = PONT + 0.06 + physique.chute_libre(MAT, physique.G_TERRE, 0.1 * k) * E
        places.append((t, atelier.objet(f"place_{k}", geo.sphere(0.055, (x, 0.0, z)), pale)))
    x_lacher = X_DEPART + V * LACHER * E
    mat_du_lacher = atelier.objet("mat_au_lacher", geo.cylindre((x_lacher, 0.0, PONT), (x_lacher, 0.0, haut + 0.15), 0.035), mat_pale)

    duree = IMAGES / 24.0

    def poser(u):
        t = u * duree
        visible = CACHE < u < 1 - CACHE
        x_mat = X_DEPART + V * t * E
        atelier.deplacer(bateau, (x_mat, 0.0, 0.0))
        for chose in pieces + [balle, bateau]:                  # (cacher le vide ne cache pas ses enfants)
            atelier.montrer(chose, visible)
        # La balle : en haut du mât jusqu'au lâcher, puis la chute (elle garde la vitesse du bateau).
        chute = max(0.0, t - LACHER)
        z = PONT + 0.06 + physique.chute_libre(MAT, physique.G_TERRE, chute) * E
        atelier.deplacer(balle, (x_mat, 0.0, z if chute > 0 else haut + 0.06))
        for quand, place in places:
            atelier.montrer(place, visible and t >= quand)
        atelier.montrer(mat_du_lacher, visible and t >= LACHER)

    atelier.legende("vue du quai : une courbe", (x_lacher + 0.55, 0.0, haut - 0.35))
    atelier.legende("au pied du mât", (x_lacher + V * duree_chute * E + 0.55, 0.0, PONT + 0.3))
    atelier.legende("le mât, au moment du lâcher", (x_lacher - 0.55, 0.0, haut + 0.4))
    instant = (LACHER + duree_chute + 0.25) / duree
    return atelier.Figure(poser, images=IMAGES, instant=instant)


if __name__ == "__main__":
    atelier.lancer("32_bateau_et_mat", construire, __doc__)
