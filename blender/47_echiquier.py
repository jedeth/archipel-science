"""
47 · L'ÉCHIQUIER ET SES GRAINS
==============================
Pour la carte : « L'échiquier du roi » (île Géants, étape 1).

Un échiquier. Sur la première case, un grain ; sur la deuxième, deux ; puis 4, 8, 16, 32, 64,
128, 256 et, sur la dixième case, 512 grains. Les tas grossissent vite : chaque case double la
précédente. Les 54 autres cases restent vides : sur la dernière, il faudrait 2⁶³ grains.

CE QUI EST EXACT
  Chaque tas compte exactement le nombre de grains de sa case : 2 puissance (numéro de la
  case − 1), soit 1 023 grains en tout sur les dix premières cases (le script le vérifie en
  les posant).
CE QUI EST ARRANGÉ
  Les grains sont gros (ceux du riz font 6 mm, une case 5 cm) et posés au hasard en tas
  bien ronds. Les cases sont parcourues de gauche à droite, rangée après rangée.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

CASE = 0.42
CASES_REMPLIES = 10
GRAIN = (0.034, 0.014, 0.014)  # la longueur et les deux largeurs d'un grain


def place_de_la_case(n):
    """Le centre de la case n (de 1 à 64), rangée par rangée depuis le coin avant gauche."""
    i, j = (n - 1) % 8, (n - 1) // 8
    return (-3.5 * CASE + i * CASE, -3.5 * CASE + j * CASE)


def tas(n, hasard):
    """Les grains de la case n : 2^(n − 1), posés au hasard dans un cône dont le volume suit le
    nombre de grains."""
    nombre = 2 ** (n - 1)
    cx, cy = place_de_la_case(n)
    volume = nombre * GRAIN[0] * GRAIN[1] * GRAIN[2] / 0.45      # 45 % du tas est fait de grains
    rayon = min(0.19, 0.03 + 0.024 * nombre ** (1 / 3))
    hauteur = max(0.016, 3 * volume / (math.pi * rayon * rayon))
    forme = geo.sphere(1.0, meridiens=8, paralleles=4)
    grains = []
    while len(grains) < nombre:
        r = rayon * math.sqrt(hasard.random())
        a = hasard.uniform(0, 2 * math.pi)
        z_max = hauteur * (1 - r / rayon)
        z = hasard.uniform(0, z_max) if nombre > 1 else 0.0
        orient = hasard.uniform(0, math.pi)
        sommets, faces = forme
        g = [(GRAIN[0] / 2 * x, GRAIN[1] / 2 * y, GRAIN[2] / 2 * zz) for x, y, zz in sommets]
        g = geo.tourne((g, faces), "z", orient)
        g = geo.tourne(g, "y", hasard.uniform(-0.4, 0.4))
        grains.append(geo.deplace(g, (cx + r * math.cos(a), cy + r * math.sin(a), 0.07 + GRAIN[2] / 2 + z)))
    assert len(grains) == 2 ** (n - 1), "le compte des grains doit être exact"
    return grains


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, -0.25, 0.1), largeur=3.7, hauteur=2.6, direction=(0.15, -1.0, 1.05))

    clair = atelier.matiere("cases_claires", "#efd9b4", rugosite=0.6)
    sombre = atelier.matiere("cases_sombres", "#9c6b43", rugosite=0.6)
    bord = atelier.matiere("bord", "#6e4527", rugosite=0.6)
    riz = atelier.matiere("grains", "#f3ead2", rugosite=0.5)

    atelier.objet("bord", geo.pave((0.0, 0.0, 0.025), (8 * CASE + 0.2, 8 * CASE + 0.2, 0.05)), bord)
    cases = {0: [], 1: []}
    for n in range(1, 65):
        x, y = place_de_la_case(n)
        i, j = (n - 1) % 8, (n - 1) // 8
        cases[(i + j) % 2].append(geo.pave((x, y, 0.06), (CASE, CASE, 0.02)))
    atelier.objet("cases_sombres", geo.fusion(*cases[0]), sombre)
    atelier.objet("cases_claires", geo.fusion(*cases[1]), clair)

    hasard = random.Random(64)
    tous = []
    for n in range(1, CASES_REMPLIES + 1):
        tous += tas(n, hasard)
    assert len(tous) == 2 ** CASES_REMPLIES - 1
    atelier.objet("grains", geo.fusion(*tous), riz)

    x1, y1 = place_de_la_case(1)
    x8, y8 = place_de_la_case(8)
    x10, y10 = place_de_la_case(10)
    atelier.legende("1 grain", (x1, y1 - 0.35, 0.07))
    atelier.legende("128", (x8, y8 - 0.35, 0.07))
    atelier.legende("512 grains (dessinés gros)", (x10, y10, 0.55))
    atelier.legende("la dernière case : 2⁶³ grains", (3.5 * CASE, 3.5 * CASE, 0.25))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("47_echiquier", construire, __doc__)
