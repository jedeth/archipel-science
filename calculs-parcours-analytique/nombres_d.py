# -*- coding: utf-8 -*-
# Nombres des stations D0 à D2 du parcours analytique (22 novembre 2026).
# Tout est calculé ici pour que chaque valeur du scénario ait une origine vérifiable.
from math import sin, cos, sqrt, pi, cosh, radians, degrees

g, l, m = 9.81, 1.0, 0.1          # pesanteur (m/s²), longueur des tiges (m), masse des billes (kg)

# ---------------------------------------------------------------------------------------------
# 1. Le pendule simple : la tension du fil n'est pas connue d'avance, elle dépend du mouvement.
#    Lâché sans vitesse à l'angle a0 : tension = m g (3 cos a - 2 cos a0).
for a0 in (45.0,):
    haut = m * g * cos(radians(a0))                      # au point de lâcher
    bas = m * g * (3 - 2 * cos(radians(a0)))             # au point le plus bas
    print("pendule lache a %.0f degres : poids %.3f N ; tension de %.3f N (en haut) a %.3f N (en bas)" % (a0, m * g, haut, bas))

# ---------------------------------------------------------------------------------------------
# 2. La recette avec le mauvais signe (L = T + V) sur le ressort du jeu : x'' = +(k/m) x.
k = 4.0; w0 = sqrt(k / m)
for t in (0.25, 0.5, 1.0):
    print("ressort avec T + V : apres %.2f s, la masse lachee a 5 cm est a %.1f cm" % (t, 5 * cosh(w0 * t)))

# ---------------------------------------------------------------------------------------------
# 3. Un intégrateur de Runge-Kutta d'ordre 4, pour un état quelconque (liste de nombres).
def rk4(f, etat, h):
    k1 = f(etat)
    k2 = f([e + h / 2 * d for e, d in zip(etat, k1)])
    k3 = f([e + h / 2 * d for e, d in zip(etat, k2)])
    k4 = f([e + h * d for e, d in zip(etat, k3)])
    return [e + h / 6 * (a + 2 * b + 2 * c + d) for e, a, b, c, d in zip(etat, k1, k2, k3, k4)]

# 3a. Le pendule avec le mauvais signe de V : a'' = +(g/l) sin a. Lâché à 10 degrés.
def pendule_faux(e): return [e[1], (g / l) * sin(e[0])]
e, t, h = [radians(10), 0.0], 0.0, 1e-4
while e[0] < pi: e = rk4(pendule_faux, e, h); t += h
print("pendule avec le mauvais signe, lache a 10 degres : il passe en haut (180 degres) au bout de %.2f s" % t)

# 3b. Le double pendule (masses égales, tiges égales). État : [a1, a2, w1, w2].
#     Les deux équations de Lagrange sont linéaires en a1'' et a2'' : on résout un système 2 x 2.
def double(e):
    a1, a2, w1, w2 = e
    d = a1 - a2
    # 2 a1'' + cos(d) a2'' = -w2² sin(d) - 2 (g/l) sin(a1)
    #   cos(d) a1'' + a2'' = +w1² sin(d) -   (g/l) sin(a2)
    r1 = -w2 * w2 * sin(d) - 2 * (g / l) * sin(a1)
    r2 = w1 * w1 * sin(d) - (g / l) * sin(a2)
    det = 2 - cos(d) ** 2
    return [w1, w2, (r1 - cos(d) * r2) / det, (2 * r2 - cos(d) * r1) / det]

def energie(e):
    a1, a2, w1, w2 = e
    T = m * l * l * (w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * cos(a1 - a2))
    V = -m * g * l * (2 * cos(a1) + cos(a2))
    return T + V

def periode_mesuree(a1, a2, passages=11, h=2e-4):
    # Chronomètre : instants où a1 repasse par zéro en descendant ; dix allers-retours, divisés par dix.
    e, t, instants = [radians(a1), radians(a2), 0.0, 0.0], 0.0, []
    while len(instants) < passages:
        avant = e[0]; e = rk4(double, e, h); t += h
        if avant > 0 >= e[0]: instants.append(t - h * (0 - e[0]) / (avant - e[0]) if avant != e[0] else t)
    return (instants[-1] - instants[0]) / (passages - 1)

r2 = sqrt(2)
for nom, s in (("lent", 2 - r2), ("rapide", 2 + r2)):
    print("mode %s : formule, periode %.3f s (pulsation %.3f rad/s)" % (nom, 2 * pi / sqrt(s * g / l), sqrt(s * g / l)))
print("mode lent, lacher 5 et %.2f degres : dix allers-retours en %.2f s" % (5 * r2, 10 * periode_mesuree(5, 5 * r2)))
print("mode rapide, lacher 5 et -%.2f degres : dix allers-retours en %.2f s" % (5 * r2, 10 * periode_mesuree(5, -5 * r2)))
print("mode lent a 30 et %.1f degres : dix allers-retours en %.2f s (les petits angles ne sont plus petits)" % (30 * r2, 10 * periode_mesuree(30, 30 * r2)))
w_lent, w_rapide = sqrt((2 - r2) * g / l), sqrt((2 + r2) * g / l)
print("lacher quelconque : le mouvement revient a son dessin de depart toutes les %.2f s" % (2 * pi / (w_rapide - w_lent)))

# 3c. Lâcher quelconque aux petits angles (5 et 0 degrés) : amplitude de la bille du haut au fil du temps.
e, t, h = [radians(5), 0.0, 0.0, 0.0], 0.0, 2e-4
e0 = energie(e); pire = 0.0
while t < 20: e = rk4(double, e, h); t += h; pire = max(pire, abs(energie(e) - e0))
print("energie sur 20 s (petits angles) : ecart maximal %.2e J pour une energie de reference de %.3f J" % (pire, e0))

# 3d. Grands angles : deux lâchers presque identiques (120 et 120,1 degrés pour les deux tiges).
def ecart_au_fil_du_temps(da, h=1e-4, fin=20.0, seuil=30.0):
    A = [radians(120), radians(120), 0.0, 0.0]; B = [radians(120 + da), radians(120 + da), 0.0, 0.0]
    t, eA0, pire = 0.0, energie(A), 0.0; jalons = {}
    while t < fin:
        A = rk4(double, A, h); B = rk4(double, B, h); t += h
        pire = max(pire, abs(energie(A) - eA0))
        ecart = abs(degrees(A[1] - B[1]))
        for s in (1.0, seuil):
            if s not in jalons and ecart > s: jalons[s] = t
        if seuil in jalons: break
    return jalons, pire, eA0
for da in (0.1, 0.01):
    jalons, pire, eA0 = ecart_au_fil_du_temps(da)
    print("lachers a 120 et %.2f degres : ecart de 1 degre apres %.1f s, de 30 degres apres %.1f s (energie : ecart %.1e J sur %.2f J)" % (120 + da, jalons.get(1.0, -1), jalons.get(30.0, -1), pire, eA0))
# la même mesure avec un pas deux fois plus petit, pour savoir si ces durées sont fiables
jalons, pire, eA0 = ecart_au_fil_du_temps(0.1, h=5e-5)
print("  controle, pas deux fois plus petit : 1 degre apres %.1f s, 30 degres apres %.1f s" % (jalons.get(1.0, -1), jalons.get(30.0, -1)))

# ---------------------------------------------------------------------------------------------
# 4. Le circuit : bobine de 0,1 H, condensateur de 10 microfarads.
Lb, C = 0.1, 10e-6
print("circuit : pulsation %.0f rad/s, periode %.2f ms, frequence %.0f Hz" % (1 / sqrt(Lb * C), 2 * pi * sqrt(Lb * C) * 1000, 1 / (2 * pi * sqrt(Lb * C))))
print("pendule simple de 1 m : periode %.3f s" % (2 * pi * sqrt(l / g)))

# ---------------------------------------------------------------------------------------------
# 5. Les deux danses à plusieurs amplitudes : à partir de quel angle la mesure s'écarte-t-elle
#    de la formule des petits angles ? (C'est ce qui a fait choisir 2 degrés pour l'épreuve de D2.)
for a in (1, 2, 3, 5):
    lent = 10 * periode_mesuree(a, a * r2)        # les deux tiges du même côté
    rapide = 10 * periode_mesuree(a, -a * r2)     # les deux tiges en opposition
    print("lacher %d et %.2f degres : dix allers-retours en %.2f s (danse lente) et %.2f s (danse rapide)" % (a, a * r2, lent, rapide))

# 6. Le pari de D2 : les deux tiges alignées à 5 degrés restent-elles alignées ?
e, t, h, pire = [radians(5), radians(5), 0.0, 0.0], 0.0, 2e-4, 0.0
while t < 10:
    e = rk4(double, e, h); t += h
    if abs(t - 0.5) < h / 2:                       # l'instant affiché dans l'étape « mesure »
        print("tiges alignees a 5 degres, apres 0,5 s : %.2f degres en haut, %.2f degres en bas" % (degrees(e[0]), degrees(e[1])))
    pire = max(pire, abs(degrees(e[0] - e[1])))
print("tiges alignees a 5 degres : l'ecart entre les deux angles atteint %.1f degres en dix secondes" % pire)
