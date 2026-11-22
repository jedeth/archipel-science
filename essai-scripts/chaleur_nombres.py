"""
Ligne de la chaleur : les nombres des épisodes F1, F3-F4, F6, F7 et F8 (python3, 22 novembre 2026).
Lancer : python3 chaleur_nombres.py
"""
import math, random

print("== F1, Boyle : P x V constant")
for ajout in (0, 76, 152, 228):
    P = 76 + ajout
    print(f"  {ajout:3d} cm de mercure ajoutés : pression {P} cm, volume relatif {76/P:.3f}")
print("  bulle à 10 m (pression double) : volume x2 en surface ; à 30 m (x4) : x4")

print("== F3-F4, les mélanges (Black)")
c_eau, c_hg, L_glace = 4186, 139, 334000
T = (1*80 + 3*20)/4
print(f"  1 kg à 80 °C + 3 kg à 20 °C : {T:.1f} °C")
T = (1*c_hg*80 + 3*c_eau*20)/(1*c_hg + 3*c_eau)
print(f"  1 kg de mercure à 80 °C + 3 kg d'eau à 20 °C : {T:.2f} °C")
print(f"  la masse d'eau qui « vaut » 1 kg de mercure : {c_hg/c_eau*1000:.0f} g")
print(f"  fondre 1 kg de glace = chauffer 1 kg d'eau de {L_glace/c_eau:.0f} °C")
print(f"  Rumford relu par Joule : 4 950 000 / (26,58 x 180) = {4950000/(26.58*180):.1f} ; trop grand de {4950000/(26.58*180)/772*100-100:.0f} %")

print("== F6, le zéro absolu et l'énergie d'un litre d'air")
P0, P100 = 1.0, 1.366
T0 = -100*P0/(P100 - P0)
print(f"  droite P(0)=1, P(100)=1,366 : coupe zéro à {T0:.1f} °C")
E = 1.5*101325*1e-3
print(f"  3/2 P V pour 1 L d'air : {E:.1f} J ; soulever 1 kg de {E/9.81:.1f} m ; {E/3.2e-3:.0f} fois 3,2 mJ")
print(f"  vitesses à énergie égale, O2 et H2 (masses 32 et 2) : rapport {math.sqrt(32/2):.1f}")

print("== F7, le jeu des Ehrenfest")
for n in (4, 10, 20, 100):
    print(f"  {n:3d} billes : {math.comb(n, n//2):.4g} façons d'être moitié-moitié, 1 d'être toutes à gauche")
print("  avec 4 billes : 1, 4, 6, 4, 1")
random.seed(3)
def jeu(n, tirages):
    gauche = n; tout_un_cote = 0; histo = []
    for _ in range(tirages):
        if random.randrange(n) < gauche: gauche -= 1
        else: gauche += 1
        histo.append(gauche)
        if gauche in (0, n): tout_un_cote += 1
    return tout_un_cote/tirages, histo
for n, t in ((4, 200000), (10, 200000), (100, 200000)):
    f, h = jeu(n, t)
    print(f"  {n:3d} billes, {t} tirages : toutes d'un côté une fois sur {1/f:.0f}" if f else f"  {n:3d} billes : jamais toutes d'un côté en {t} tirages")
f, h = jeu(4, 200)
print("  4 billes, 200 tirages, nombre de fois toutes d'un côté :", sum(1 for x in h if x in (0, 4)))
f, h = jeu(100, 200)
print("  100 billes, 200 tirages : à gauche après 50, 100, 200 tirages :", h[49], h[99], h[199])

print("== F8, la marche au hasard")
random.seed(5)
for pas in (25, 100, 400):
    ecarts = []
    for _ in range(20000):
        x = sum(random.choice((-1, 1)) for _ in range(pas))
        ecarts.append(x*x)
    print(f"  {pas:3d} pas : écart moyen quadratique {math.sqrt(sum(ecarts)/len(ecarts)):.1f} pas (racine de {pas} = {math.sqrt(pas):.0f})")

print("== F1, le tableau de Boyle (Defence, 1662), lignes relues")
from fractions import Fraction as Fr
lignes = [(48, Fr(29) + Fr(2, 16), Fr(29) + Fr(2, 16)), (46, Fr(30) + Fr(9, 16), Fr(30) + Fr(6, 16)),
          (44, Fr(31) + Fr(15, 16), Fr(31) + Fr(12, 16)), (42, Fr(33) + Fr(8, 16), Fr(33) + Fr(1, 7)),
          (12, Fr(117) + Fr(9, 16), Fr(116) + Fr(4, 8))]
for A, D, E in lignes:
    print(f"  {A:2d} espaces : pression mesurée {float(D):7.3f} pouces, prévue {float(E):7.3f} ; écart {float((D-E)/E)*100:+.1f} % ; A x D = {float(A*D):7.1f}")

print("== F6, le zéro absolu avec le coefficient de Regnault (0,00367)")
a = 0.00367
print(f"  pression à 100 °C : x {1 + 100*a:.3f} ; zéro à {-1/a:.1f} °C ; aujourd'hui -273,15 °C, écart {(-1/a + 273.15):.2f} °C")
