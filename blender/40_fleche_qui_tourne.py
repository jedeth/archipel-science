"""
40 · LA FLÈCHE QUI TOURNE ET SON OMBRE
======================================
Pour les cartes : « La flèche qui tourne » (île Alternatif, étape 4) et « La vague qui
revient » (île Roue, étape 6).

Une flèche dorée tourne autour d'un axe, à vitesse constante. Sa pointe laisse une trace qui
glisse le long de l'axe, comme le temps qui passe : une hélice. Une lumière parallèle éclaire
la scène de face, et l'ombre de l'hélice sur l'écran du fond est une sinusoïde : la hauteur
de la pointe au fil du temps.

CE QUI EST EXACT
  La lumière est exactement perpendiculaire à l'écran : l'ombre de chaque point garde sa
  hauteur. L'ombre de l'hélice est donc exactement la courbe de A sin(ωt), et l'ombre de la
  flèche, à gauche, sa projection : la valeur de la tension à l'instant présent. Après un
  tour de la flèche, tout revient à l'identique : une période.
CE QUI EST ARRANGÉ
  La trace de la pointe n'existe pas : elle figure le temps qui s'écoule le long de l'axe.
  La rotation est très ralentie (un tour en 3 s ; une tension du secteur fait 50 tours par
  seconde).

    blender --background --python 40_fleche_qui_tourne.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

A = 0.55                       # la longueur de la flèche (l'amplitude)
Z0 = 1.25                      # la hauteur de l'axe
X_FLECHE = -1.7                # la place de la flèche sur l'axe
TOURS_VISIBLES = 2.0           # la longueur de l'hélice, en tours
PAS_DE_L_HELICE = 1.75         # la distance parcourue le long de l'axe pendant un tour
Y_ECRAN = 0.9
IMAGES = 72                    # un tour, 3 s


def construire(opts):
    atelier.decor(fond=5.0)
    k = getattr(opts, "lumiere", 1.0)
    # La lumière qui fait l'ombre vient exactement de face (perpendiculaire à l'écran).
    atelier.soleil("projecteur", (0.0, -1.0, 0.0), 2.6 * k, flou=0.8)
    atelier.soleil("dessus", (-0.3, -0.2, 1.0), 0.8 * k, ombre=False)
    atelier.ciel(0.35 * k)
    atelier.camera(centre=(0.15, 0.2, Z0), largeur=4.5, hauteur=2.3, direction=(0.45, -1.0, 0.32))

    blanc = atelier.matiere("ecran", "#f1ede4", rugosite=0.9)
    dore = atelier.matiere("fleche", atelier.OR, rugosite=0.35, metal=0.6, lumiere=0.2)
    trace = atelier.matiere("helice", atelier.ROUGE, rugosite=0.45, lumiere=0.2)
    acier = atelier.matiere("axe", atelier.ACIER, rugosite=0.3, metal=0.9)
    encre = atelier.matiere("zero", "#9aa2ae", rugosite=0.6)

    x_fin = X_FLECHE + TOURS_VISIBLES * PAS_DE_L_HELICE
    atelier.objet("ecran", geo.pave(((X_FLECHE + x_fin) / 2, Y_ECRAN + 0.02, Z0), (x_fin - X_FLECHE + 0.9, 0.04, 2 * A + 1.0)), blanc)
    atelier.objet("pieds_de_l_ecran", geo.fusion(*(geo.pave((x, Y_ECRAN + 0.02, (Z0 - A - 0.5) / 2), (0.08, 0.3, Z0 - A - 0.5))
                                                   for x in (X_FLECHE - 0.2, x_fin + 0.2))), blanc)
    atelier.objet("axe", geo.cylindre((X_FLECHE - 0.25, 0.0, Z0), (x_fin + 0.1, 0.0, Z0), 0.012, cotes=8), acier)
    atelier.objet("ligne_du_zero", geo.cylindre((X_FLECHE - 0.35, Y_ECRAN - 0.002, Z0), (x_fin + 0.35, Y_ECRAN - 0.002, Z0), 0.006, cotes=6), encre)

    fleche = atelier.vide("fleche", (X_FLECHE, 0.0, Z0))
    atelier.objet("tige", geo.fusion(geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, A - 0.12), 0.022, cotes=12),
                                     geo.cone((0.0, 0.0, A - 0.12), (0.0, 0.0, A), 0.06, cotes=20),
                                     geo.sphere(0.04)), dore, parent=fleche)
    helice = atelier.objet("helice", geo.cylindre((0, 0, 0), (0, 0, 0.01), 0.01), trace)

    def pointe(angle, recul):
        """La pointe de la flèche quand elle faisait cet angle, déplacée de « recul » le long de l'axe."""
        return (X_FLECHE + recul, -A * math.sin(angle), Z0 + A * math.cos(angle))

    def poser(u):
        angle = 2 * math.pi * u                                  # un tour par boucle
        atelier.tourner(fleche, angle, "x")
        n = int(TOURS_VISIBLES * 72)
        points = [pointe(angle - 2 * math.pi * TOURS_VISIBLES * i / n, PAS_DE_L_HELICE * TOURS_VISIBLES * i / n) for i in range(n + 1)]
        atelier.remplacer(helice, geo.tube(points, 0.014, cotes=8))

    atelier.legende("la flèche qui tourne", (X_FLECHE - 0.35, -0.3, Z0 + A + 0.3))
    atelier.legende("sa pointe dessine une hélice", (X_FLECHE + 1.2 * PAS_DE_L_HELICE, -0.7, Z0 - A - 0.15))
    atelier.legende("son ombre : une sinusoïde", (x_fin - 0.4, Y_ECRAN, Z0 + A + 0.35))
    return atelier.Figure(poser, images=IMAGES, instant=0.1)


if __name__ == "__main__":
    atelier.lancer("40_fleche_qui_tourne", construire, __doc__)
