# -*- coding: utf-8 -*-
# Nombres des stations d'entrée du parcours analytique (A1 à A5, C1) — 23 novembre 2026.
# Chaque valeur citée dans PARCOURS-ANALYTIQUE-A1-C1.md sort de ce programme.
# Pour le lancer : python3 nombres_a.py
from math import sqrt, pi, acos, cos, sin, radians

k, m = 4.0, 0.1            # le ressort (N/m) et la masse (kg) du jeu
w = sqrt(k / m)            # la cadence du ressort, en radians par seconde
T = 2 * pi / w             # la durée d'un aller-retour, en secondes

# ---------------------------------------------------------------------------------------------
# A1. La règle « image par image » : x(n+1) = 2 x(n) - x(n-1) - (k/m) h² x(n).
def images(h, nombre):
    """Rend les 'nombre' premières positions (en cm) d'une masse lâchée à 5 cm, au pas h."""
    x = [5.0, 5.0 * (1 - 0.5 * w * w * h * h)]          # l'image 1 : départ sans vitesse
    while len(x) < nombre:
        x.append((2 - w * w * h * h) * x[-1] - x[-2])   # la règle
    return x

x = images(0.05, 11)
print("A1, positions :", [round(a, 3) for a in x[:4]], "... image 10 :", round(x[10], 3))
vitesses = [(x[i + 1] - x[i]) / 0.05 for i in range(3)]  # différence divisée par la durée
print("A1, vitesses entre images (cm/s) :", [round(v, 1) for v in vitesses])
print("A1, changement de vitesse : %.0f cm/s² ; loi du ressort : %.0f cm/s²" % ((vitesses[1] - vitesses[0]) / 0.05, -w * w * x[1]))
for h in (0.025, 0.05, 0.1, 0.2, 0.3, 0.35):
    c = 2 - w * w * h * h                                # le coefficient de la règle
    if abs(c) <= 2:                                      # la règle tourne en rond : elle a une période
        print("A1, pas de %.3f s : periode %.3f s (vraie %.3f)" % (h, 2 * pi / acos(c / 2) * h, T))
    else:                                                # au-delà, les images grandissent sans fin
        print("A1, pas de %.3f s : la regle s'emballe :" % h, [round(a, 1) for a in images(h, 5)])
print("A1, pas limite : %.3f s" % (2 / w))

# A2. La formule, comparée à la règle ; puis un départ quelconque (3 cm et +20 cm/s).
print("A2, formule :", [round(5 * cos(w * n * 0.05), 3) for n in (1, 2, 3, 10)])
print("A2, amplitude pour 3 cm et 20 cm/s : %.2f cm ; pour un lancer a 30 cm/s : %.2f cm" % (sqrt(3 ** 2 + (20 / w) ** 2), 30 / w))

# A3. Les jauges, pour un lâcher à 5 cm.
print("A3, energie : %.1f mJ ; vitesse au milieu : %.1f cm/s" % (1000 * 0.5 * k * 0.05 ** 2, 100 * w * 0.05))

# A4. L'angle et son sinus ; l'avance du témoin des petits angles (périodes : voir nombres_e.py).
for d in (5, 20, 90):
    print("A4, %d degres : angle %.4f rad, sinus %.4f" % (d, radians(d), sin(radians(d))))
print("A4, a 90 degres : avance apres cinq allers-retours %.1f s ; rapport des periodes %.3f" % (5 * (2.368 - 2.006), 2.368 / 2.006))

# A5. Le circuit : condensateur de 10 microfarads chargé sous 5 V, bobine de 0,1 H.
C, L, U = 10e-6, 0.1, 5.0
q = C * U; wc = 1 / sqrt(L * C)
print("A5, periode %.2f ms ; energie du condensateur %.0f microjoules ; de la bobine %.0f microjoules" % (1000 * 2 * pi / wc, 1e6 * q * q / (2 * C), 1e6 * 0.5 * L * (wc * q) ** 2))

# C1. Deux masses reliées par un petit ressort de raideur c.
for c in (0.5, 1.0):
    w2 = sqrt((k + 2 * c) / m)                           # la cadence quand les masses s'opposent
    print("C1, lien de %.1f N/m : cadences %.2f et %.2f rad/s ; periodes %.3f et %.3f s ; passage en %.1f s" % (c, w, w2, T, 2 * pi / w2, pi / (w2 - w)))
