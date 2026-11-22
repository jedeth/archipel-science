# -*- coding: utf-8 -*-
# Nombres des stations E1 à E3 du parcours analytique (23 novembre 2026).
from math import sin, cos, sqrt, pi, exp, log, radians

m, k = 0.1, 4.0                       # la masse (kg) et le ressort (N/m) du jeu
w = sqrt(k / m); T0 = 2 * pi / w

# ---------------------------------------------------------------------------------------------
# E1. Le portrait du ressort : position à l'horizontale, élan p = m v à la verticale.
for A in (0.05, 0.10):
    E = 0.5 * k * A * A; pmax = m * w * A
    print("ressort lache a %.0f cm : energie %.1f mJ ; elan maximal %.4f kg.m/s ; aire de l'ellipse %.5f J.s ; energie x periode = %.5f J.s" % (100 * A, 1000 * E, pmax, pi * A * pmax, E * T0))

# Le portrait du pendule (bille de 100 g, fil de 1 m) : angle et élan p = m l² (vitesse de l'angle).
g, l = 9.81, 1.0
print("pendule : energie de la frontiere (au-dessus du point bas) %.3f J ; elan au point bas sur la frontiere %.3f kg.m²/s" % (2 * m * g * l, m * l * l * 2 * sqrt(g / l)))
def periode_du_pendule(a0_degres, h=2e-5):
    # un quart de période, de l'angle de lâcher jusqu'au point bas, par petits pas (le pas qui tient)
    a, v, t = radians(a0_degres), 0.0, 0.0
    while a > 0:
        v -= h * (g / l) * sin(a); a += h * v; t += h
    return 4 * t
for a0 in (5, 90, 170, 179, 179.9):
    print("pendule lache a %5.1f degres : un aller-retour en %.2f s" % (a0, periode_du_pendule(a0)))
# avec un peu plus d'énergie que la frontière : le pendule tourne ; durée d'un tour
def duree_du_tour(v_bas, h=2e-5):
    a, v, t = 0.0, v_bas, 0.0
    while a < 2 * pi:
        v -= h * (g / l) * sin(a); a += h * v; t += h
    return t
v_front = 2 * sqrt(g / l)
for facteur in (1.01, 1.2):
    print("pendule lance du bas a %.2f fois la vitesse de la frontiere (%.2f rad/s) : un tour en %.2f s" % (facteur, facteur * v_front, duree_du_tour(facteur * v_front)))

# ---------------------------------------------------------------------------------------------
# E2. Les flèches du portrait du ressort : (vitesse de x, vitesse de p) = (p/m, -k x).
for x, p in ((0.05, 0.0), (0.0, m * w * 0.05), (-0.05, 0.0)):
    print("au point (x = %+.2f m, p = %+.4f kg.m/s) : x change de %+.3f m/s, p change de %+.2f N" % (x, p, p / m, -k * x))

# ---------------------------------------------------------------------------------------------
# E3. Une tache d'états de départ : un petit carré de côté 1 cm sur 0,005 kg.m/s, suivi pas à pas.
def aire(points):
    # aire d'un polygone par la formule des lacets
    s = 0.0
    for i in range(len(points)):
        x1, p1 = points[i]; x2, p2 = points[(i + 1) % len(points)]
        s += x1 * p2 - x2 * p1
    return abs(s) / 2
carre = [(0.045, -0.0025), (0.055, -0.0025), (0.055, 0.0025), (0.045, 0.0025)]
print("carre de depart : %.3e J.s" % aire(carre))
for nom, h in (("pas naif", 0.05), ("pas qui tient", 0.05)):
    pts = list(carre); n = int(round(T0 / h))
    for _ in range(n):
        if nom == "pas naif": pts = [(x + h * p / m, p - h * k * x) for x, p in pts]
        else:
            nv = []
            for x, p in pts:
                x2 = x + h * p / m; nv.append((x2, p - h * k * x2))
            pts = nv
    print("%s, apres une periode (%d pas de %.2f s) : aire multipliee par %.3f" % (nom, n, h, aire(pts) / aire(carre)))
# le vrai mouvement, avec frottement : l'aire fond comme exp(-alpha t / m)
alpha = 0.1
print("avec frottement (alpha = %.1f kg/s) : l'aire est divisee par deux toutes les %.2f s ; apres une periode, il en reste %.0f %%" % (alpha, m * log(2) / alpha, 100 * exp(-alpha * T0 / m)))
# l'énergie des deux calculs, rappel de la station (dix périodes)
for h in (0.05, 0.01):
    print("pas de %.2f s : facteur d'aire par pas naif %.4f ; sur dix periodes l'energie est multipliee par %.3g" % (h, 1 + h * h * k / m, (1 + h * h * k / m) ** round(10 * T0 / h)))
