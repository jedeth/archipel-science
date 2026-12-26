"""
39 · LE CUBE, LE GÉANT ET LEURS DOUBLES
=======================================
Pour la carte : « Le géant ne tient pas debout » (île Plein, étape 9).

À gauche, un petit cube et son double : deux fois plus long de côté, il est fait de 8 petits
cubes, et chacune de ses faces de 4 petits carrés. À droite, un petit bonhomme et un géant
de même forme, deux fois plus grand : comme le cube, il a 4 fois plus de peau et 8 fois plus
de volume, donc de poids.

CE QUI EST EXACT
  Le grand cube a un côté double : il compte exactement 8 petits cubes (2 × 2 × 2) et ses
  faces 4 petits carrés (2 × 2). Le géant est le bonhomme agrandi deux fois dans toutes les
  directions : chaque longueur est doublée, rien d'autre ne change.
CE QUI EST ARRANGÉ
  Un petit jour sépare les petits cubes pour qu'on les compte. Les bonshommes sont des
  figurines simples, sans visage.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

C = 0.45                       # le côté du petit cube
JOUR = 0.025


def bonhomme(x, k):
    """Une figurine de 0,9 de haut, agrandie k fois, posée en x. Rend ses morceaux."""
    def g(p):
        return (x + p[0] * k, p[1] * k, p[2] * k)
    jambes = [geo.cylindre(g((dx, 0.0, 0.0)), g((dx, 0.0, 0.38)), 0.05 * k, cotes=16) for dx in (-0.07, 0.07)]
    corps = geo.cylindre(g((0.0, 0.0, 0.36)), g((0.0, 0.0, 0.66)), 0.13 * k, 0.11 * k, cotes=32)
    bras = [geo.cylindre(g((dx, 0.0, 0.62)), g((dx * 1.4, 0.0, 0.38)), 0.04 * k, cotes=12) for dx in (-0.14, 0.14)]
    tete = geo.sphere(0.11 * k, g((0.0, 0.0, 0.79)), meridiens=32, paralleles=16)
    return geo.fusion(*jambes, corps, *bras, tete)


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.1, 0.0, 0.62), largeur=5.0, hauteur=2.2, direction=(0.3, -1.0, 0.45))

    orange = atelier.matiere("petit_cube", "#e8875a", rugosite=0.45)
    bleu = atelier.matiere("grand_cube", "#5b8fd1", rugosite=0.45)
    peau = atelier.matiere("bonhomme", "#e9c79a", rugosite=0.6)
    geant = atelier.matiere("geant", "#d9a46a", rugosite=0.6)

    x_petit, x_grand = -2.05, -1.05
    atelier.objet("petit_cube", geo.pave((x_petit, 0.0, C / 2), (C - JOUR, C - JOUR, C - JOUR)), orange)
    huit = [geo.pave((x_grand + (i - 0.5) * C, (j - 0.5) * C, (k + 0.5) * C), (C - JOUR, C - JOUR, C - JOUR))
            for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    atelier.objet("grand_cube", geo.fusion(*huit), bleu)

    x_b, x_g = 0.95, 2.05
    atelier.objet("bonhomme", bonhomme(x_b, 1.0), peau)
    atelier.objet("geant", bonhomme(x_g, 2.0), geant)

    atelier.legende("× 2 de côté : × 4 de surface, × 8 de volume", ((x_petit + x_grand) / 2, 0.0, 2 * C + 0.45))
    atelier.legende("le bonhomme", (x_b, -0.3, 1.1))
    atelier.legende("le géant : deux fois plus grand", (x_g, -0.3, 2.0))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("39_geant", construire, __doc__)
