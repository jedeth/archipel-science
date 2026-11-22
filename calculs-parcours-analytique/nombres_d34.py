# -*- coding: utf-8 -*-
# Nombres des stations D3 et D4 du parcours analytique (22 novembre 2026).
from math import sin, cos, sqrt, pi

g, m = 9.81, 0.1                     # pesanteur (m/s²), masse de la balle et du palet (kg)

# ---------------------------------------------------------------------------------------------
# D3. Une balle lancée vers le haut revient dans la main après tau = 1 s.
# Le « compteur » additionne, tout au long du voyage, l'énergie du mouvement moins l'énergie de position.
tau = 1.0
def compteur(trajet, n=200000):
    # Somme par petites tranches (méthode du point milieu) de 1/2 m v² - m g x.
    h, total = tau / n, 0.0
    for i in range(n):
        t = (i + 0.5) * h
        x = trajet(t); v = (trajet(t + 1e-6) - trajet(t - 1e-6)) / 2e-6
        total += (0.5 * m * v * v - m * g * x) * h
    return total
def parabole(H): return lambda t: 4 * H * t * (tau - t) / tau ** 2          # monte à la hauteur H au milieu du voyage
def triangle(H): return lambda t: 2 * H * t / tau if t < tau / 2 else 2 * H * (tau - t) / tau   # vitesse constante, puis demi-tour
H_vrai = g * tau ** 2 / 8
print("vrai trajet : hauteur %.3f m ; vitesse de depart %.3f m/s ; compteur %.4f J.s (formule %.4f)" % (H_vrai, g * tau / 2, compteur(parabole(H_vrai)), -m * g * g * tau ** 3 / 24))
for H in (0.0, 0.6, 1.0, 1.5, 2.0):
    print("parabole de %.1f m : compteur %+.4f J.s" % (H, compteur(parabole(H))))
for H in (0.6, H_vrai, 2.0):
    print("triangle de %.3f m : compteur %+.4f J.s" % (H, compteur(triangle(H))))
print("meilleur triangle : hauteur %.3f m, compteur %.4f J.s" % (g * tau ** 2 / 8, -m * g * g * tau ** 3 / 32))
# une bosse en plus, de travers : le vrai trajet plus eps * sin(2 pi t / tau)
for eps in (0.1, -0.1, 0.3):
    f = lambda t, e=eps: parabole(H_vrai)(t) + e * sin(2 * pi * t / tau)
    print("vrai trajet + bosse de travers de %+.1f m : compteur %+.4f J.s (formule %+.4f)" % (eps, compteur(f), -m * g * g * tau ** 3 / 24 + m * pi ** 2 * eps ** 2 / tau))
# avec le mauvais compteur (T + V) : la pente en eps = 0 n'est pas nulle
print("mauvais compteur (T + V) : pente au vrai trajet %.3f J.s par m/s² ; son creux est a eps = -g, la balle qui 'tombe vers le haut'" % (m * g * tau ** 3 / 3))

# le ressort du jeu : coefficient de la bosse, pour trois durées de voyage
k = 4.0; w = sqrt(k / m)
for T in (0.25, pi / w, 0.75):
    print("ressort, voyage de %.3f s : coefficient %+.3f" % (T, m * (pi ** 2 - w * w * T * T) / (4 * T)))

# ---------------------------------------------------------------------------------------------
# D4. Un palet de 100 g sur une table, tenu au centre par le ressort du jeu (4 N/m).
r0, v0 = 0.10, 0.20                  # lâché à 10 cm du centre, avec une vitesse de côté de 0,20 m/s
a, b = r0, v0 / w                    # demi-axes de l'ellipse parcourue
print("palet : pulsation %.3f rad/s, un tour en %.3f s ; ellipse de %.1f cm sur %.2f cm" % (w, 2 * pi / w, 100 * a, 100 * b))
print("vitesse au plus loin %.2f m/s ; au plus pres %.3f m/s ; rapport %.2f, comme les distances" % (v0, w * a, w * a / v0))
print("m r² phi' = %.4f kg.m²/s ; aire balayee par seconde %.0f cm²/s" % (m * r0 * v0, 1e4 * 0.5 * r0 * v0))
dt = 0.05
for i in (0, 3, 6, 9):
    t1, t2 = i * dt, (i + 1) * dt
    x1, y1, x2, y2 = a * cos(w * t1), b * sin(w * t1), a * cos(w * t2), b * sin(w * t2)
    print("  triangle entre %.2f s et %.2f s : %.2f cm² (distance au centre %.1f cm)" % (t1, t2, 1e4 * 0.5 * abs(x1 * y2 - x2 * y1), 100 * sqrt(x1 * x1 + y1 * y1)))
E = 0.5 * m * v0 ** 2 + 0.5 * k * r0 ** 2
print("energie du palet : %.1f mJ" % (1000 * E))
# la ficelle tirée par le trou : un palet qui tourne en rond à 10 cm, 0,20 m/s ; on raccourcit à 5 cm
r1 = 0.05; v1 = r0 * v0 / r1
print("ficelle : de 10 cm a 5 cm, la vitesse passe de %.2f a %.2f m/s ; tours par seconde de %.3f a %.3f ; energie de %.1f a %.1f mJ" % (v0, v1, v0 / (2 * pi * r0), v1 / (2 * pi * r1), 500 * m * v0 ** 2, 500 * m * v1 ** 2))
