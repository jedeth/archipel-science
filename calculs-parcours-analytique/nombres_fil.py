# -*- coding: utf-8 -*-
"""
LES NOMBRES DU « FIL NUMÉRIQUE » (PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md)
======================================================================
Ce programme calcule ce que donnerait le petit tableur du jeu, station par station, quand
on y écrit une règle « image suivante ». Chaque bloc correspond à une station.

Le tableur ne sait faire que des calculs de proche en proche : une case dépend des cases
du dessus. C'est ce que font les boucles « for » ci-dessous.

Pour le lancer :   python3 nombres_fil.py
Calculé le 23 novembre 2026.
"""
import math

# ---- Les valeurs du jeu ------------------------------------------------------------------
K = 4.0          # la raideur du ressort, en newtons par mètre
M = 0.1          # la masse, en kilogrammes
G = 9.81         # la pesanteur, en mètres par seconde carrée
W0 = math.sqrt(K / M)            # la cadence du ressort : 6,325 radians par seconde
PERIODE = 2 * math.pi / W0       # 0,993 s


def regle(x0, x1, coefficient, nombre):
    """La règle de A1 : image suivante = coefficient × image − image d'avant.
    Rend la liste des 'nombre' premières images."""
    images = [x0, x1]
    while len(images) < nombre:
        images.append(coefficient * images[-1] - images[-2])
    return images


def periode_par_les_passages(valeurs, pas):
    """La durée d'un aller-retour, lue sur une colonne : on cherche deux passages
    successifs par zéro en descendant, en glissant en ligne droite entre deux images."""
    passages = []
    for n in range(len(valeurs) - 1):
        if valeurs[n] > 0 >= valeurs[n + 1]:
            passages.append((n + valeurs[n] / (valeurs[n] - valeurs[n + 1])) * pas)
    return passages[1] - passages[0] if len(passages) >= 2 else None


print("=" * 78)
print("A2 — LE MOUVEMENT DEVINÉ : la règle d'abord, la formule ensuite")
print("=" * 78)
# Le pari de A2 : la masse est à 3 cm, avec un élan de 20 cm/s vers l'extérieur.
x0, v0 = 3.0, 20.0
amplitude = math.sqrt(x0 ** 2 + (v0 / W0) ** 2)
phase = math.atan2(v0 / W0, x0)                    # x = A cos(w t − phase)
print("  formule : amplitude %.3f cm, décalage %.3f rad" % (amplitude, phase))
for pas in (0.05, 0.025, 0.0125):
    vraie_image_1 = amplitude * math.cos(W0 * pas - phase)       # lue sur le film
    colonne = regle(x0, round(vraie_image_1, 2), 2 - (K / M) * pas ** 2, int(1.0 / pas) + 1)
    print("  pas %.4f s : image 1 lue sur le film %.2f cm ; plus grande valeur de la colonne %.3f cm"
          % (pas, vraie_image_1, max(colonne)))
# L'écart entre la règle et la formule, à l'instant 0,5 s, pour la masse lâchée à 5 cm (celle de A1).
print("  L'écart règle − formule à 0,5 s (lâcher à 5 cm, image 1 exacte) :")
precedent = None
for pas in (0.05, 0.025, 0.0125):
    colonne = regle(5.0, 5.0 * math.cos(W0 * pas), 2 - (K / M) * pas ** 2, int(round(0.5 / pas)) + 1)
    ecart = colonne[-1] - 5.0 * math.cos(W0 * 0.5)
    rapport = "" if precedent is None else "  (divisé par %.2f)" % (precedent / ecart)
    print("    pas %.4f s : %.5f cm%s" % (pas, ecart, rapport))
    precedent = ecart
# La période de la règle, pour trois pas.
for pas in (0.05, 0.025, 0.0125):
    periode = 2 * math.pi * pas / (2 * math.asin(W0 * pas / 2))
    print("    pas %.4f s : période de la règle %.4f s, écart %.3f %%" % (pas, periode, (periode / PERIODE - 1) * 100))

print()
print("=" * 78)
print("A3 — UNE ÉQUATION DANS LES JAUGES : le total, calculé dans le tableur")
print("=" * 78)
for pas in (0.05, 0.025):
    nombre = int(round(1.0 / pas)) + 1
    film = [5.0 * math.cos(W0 * n * pas) for n in range(nombre)]           # en cm
    totaux = []
    for n in range(1, nombre - 1):
        # La vitesse à l'image n : la moyenne des deux vitesses voisines (en m/s).
        vitesse = (film[n + 1] - film[n - 1]) / (2 * pas) / 100
        position = film[n] / 100
        totaux.append((0.5 * M * vitesse ** 2 + 0.5 * K * position ** 2) * 1000)     # en mJ
    print("  pas %.3f s : le total va de %.3f à %.3f mJ (écart %.1f %%)"
          % (pas, min(totaux), max(totaux), (1 - min(totaux) / max(totaux)) * 100))
# Avec les positions arrondies au centième, comme sur le film du jeu.
film = [round(5.0 * math.cos(W0 * n * 0.05), 2) for n in range(21)]
totaux = [(0.5 * M * ((film[n + 1] - film[n - 1]) / 0.1 / 100) ** 2 + 0.5 * K * (film[n] / 100) ** 2) * 1000 for n in range(1, 20)]
print("  film lu au centième, pas 0,05 s : de %.3f à %.3f mJ" % (min(totaux), max(totaux)))
print("  énergie vraie : %.3f mJ ; vitesse au milieu %.1f cm/s" % (0.5 * K * 0.05 ** 2 * 1000, W0 * 5))

print()
print("=" * 78)
print("A4 — UN SEUL NOMBRE POUR LA BILLE : la règle avec le sinus")
print("=" * 78)
L = 1.0
for pas in (0.05, 0.01):
    ligne = []
    for degres in (5, 20, 45, 90):
        depart = math.radians(degres)
        # Lâcher sans vitesse : l'image 1 vaut l'image 0 moins la moitié du terme de rappel.
        angles = [depart, depart - 0.5 * (G / L) * pas ** 2 * math.sin(depart)]
        while len(angles) < int(6.0 / pas):
            angles.append(2 * angles[-1] - angles[-2] - (G / L) * pas ** 2 * math.sin(angles[-1]))
        ligne.append("%d° : %.3f s" % (degres, periode_par_les_passages(angles, pas)))
    print("  pas %.2f s | " % pas + " ; ".join(ligne))
print("  formule des petits angles : %.3f s" % (2 * math.pi * math.sqrt(L / G)))

print()
print("=" * 78)
print("A5 — TROIS COSTUMES : trois pas, une seule colonne")
print("=" * 78)
print("  ressort  : (k/m) h² = 0,1 pour h = %.4f s" % math.sqrt(0.1 / (K / M)))
print("  pendule  : (g/l) h² = 0,1 pour h = %.4f s" % math.sqrt(0.1 / (G / L)))
print("  circuit  : h²/(LC)  = 0,1 pour h = %.4f ms" % (math.sqrt(0.1 * 0.1 * 10e-6) * 1000))
print("  dans les trois cas, h × cadence = %.4f" % math.sqrt(0.1))

print()
print("=" * 78)
print("C1 — DEUX HORLOGES : deux colonnes mêlées, puis la somme et la différence")
print("=" * 78)
C = 0.5
pas = 0.05
a, b = (K / M) * pas ** 2, (C / M) * pas ** 2
print("  coefficients : (k/m)h² = %.4f ; (c/m)h² = %.4f" % (a, b))
x1 = [2.0, 2.0 - 0.5 * (a * 2.0 + b * 2.0)]
x2 = [0.0, 0.0 + 0.5 * b * 2.0]
while len(x1) < 200:
    n1 = 2 * x1[-1] - x1[-2] - a * x1[-1] - b * (x1[-1] - x2[-1])
    n2 = 2 * x2[-1] - x2[-2] - a * x2[-1] - b * (x2[-1] - x1[-1])
    x1.append(n1)
    x2.append(n2)
print("  images 1 à 3 de la masse 1 :", ", ".join("%.3f" % v for v in x1[1:4]), "| de la masse 2 :", ", ".join("%.3f" % v for v in x2[1:4]))
# Quand la masse 1 est-elle presque arrêtée ? On cherche la fenêtre d'un aller-retour (20 images) où elle bouge le moins.
meilleur = min(range(0, 180), key=lambda n: max(abs(v) for v in x1[n:n + 20]))
print("  la masse 1 bouge le moins autour de l'image %d, soit %.2f s (formule : %.2f s)"
      % (meilleur + 10, (meilleur + 10) * pas, math.pi / (math.sqrt((K + 2 * C) / M) - W0)))
somme = [u + v for u, v in zip(x1, x2)]
difference = [u - v for u, v in zip(x1, x2)]
print("  période de la somme : %.3f s ; de la différence : %.3f s (formules : %.3f et %.3f s)"
      % (periode_par_les_passages(somme, pas), periode_par_les_passages(difference, pas),
         PERIODE, 2 * math.pi / math.sqrt((K + 2 * C) / M)))

print()
print("=" * 78)
print("D1 — LE MAUVAIS SIGNE, DANS LE TABLEUR")
print("=" * 78)
colonne = regle(5.0, 5.0 * (1 + 0.5 * 0.1), 2 + 0.1, 11)        # image suivante = 2,1 × image − image d'avant
print("  images 0 à 10 :", ", ".join("%.1f" % v for v in colonne))
print("  formule : %.1f cm à 0,25 s ; %.1f cm à 0,5 s" % (5 * math.cosh(W0 * 0.25), 5 * math.cosh(W0 * 0.5)))

print()
print("=" * 78)
print("D3 — LE COMPTEUR, DANS LE TABLEUR")
print("=" * 78)
# La balle : 100 g, lancée vers le haut, revenue dans la main une seconde plus tard.
duree = 1.0
for tranches in (20, 40):
    h = duree / tranches
    vraie = [0.5 * G * (n * h) * (duree - n * h) for n in range(tranches + 1)]          # hauteurs, en mètres

    def compteur(hauteurs):
        """La somme, tranche par tranche : (énergie du mouvement − énergie de position) × durée."""
        total = 0.0
        for n in range(tranches):
            vitesse = (hauteurs[n + 1] - hauteurs[n]) / h
            hauteur_moyenne = (hauteurs[n] + hauteurs[n + 1]) / 2
            total += (0.5 * M * vitesse ** 2 - M * G * hauteur_moyenne) * h
        return total

    base = compteur(vraie)
    print("  %d tranches : compteur du vrai voyage %.4f J·s (formule : %.4f)" % (tranches, base, -M * G ** 2 * duree ** 3 / 24))
    milieu = tranches // 2
    for deplacement in (-0.10, -0.01, 0.01, 0.10):
        autre = list(vraie)
        autre[milieu] += deplacement
        print("     une seule image déplacée de %+.2f m : %.4f J·s (%+.4f)" % (deplacement, compteur(autre), compteur(autre) - base))
    # La règle de A1, pour la balle : image suivante = 2 × image − image d'avant − g h².
    ecart = max(abs(vraie[n + 1] - (2 * vraie[n] - vraie[n - 1] - G * h ** 2)) for n in range(1, tranches))
    print("     le vrai voyage obéit à la règle « 2 × image − image d'avant − g h² » à %.1e m près" % ecart)

# Le ressort, avec deux images libres : le paysage du compteur est-il un creux ou un col ?
print("  Le ressort, de 0 à 5 cm, trois tranches, deux images libres :")
for duree in (0.25, 0.45, 0.474, 0.55, 0.75):
    h = duree / 3
    petite = M / h - K * h           # la plus petite des deux courbures du paysage
    grande = 3 * M / h - K * h
    print("     durée %.3f s : courbures %+.3f et %+.3f  →  %s" % (duree, petite, grande, "un creux" if petite > 0 else "un col"))
print("     le creux devient un col à %.3f s avec trois tranches ; à %.3f s avec des tranches très fines"
      % (3 * math.sqrt(M / K), PERIODE / 2))

print()
print("=" * 78)
print("D4 — LES TRIANGLES, DANS LE TABLEUR")
print("=" * 78)
pas = 0.05
# Le palet : lâché à 10 cm du centre, avec une vitesse de côté de 20 cm/s.
vx = [10.0, 10.0 * math.cos(W0 * pas)]
vy = [0.0, (20.0 / W0) * math.sin(W0 * pas)]
while len(vx) < 21:
    vx.append(1.9 * vx[-1] - vx[-2])
    vy.append(1.9 * vy[-1] - vy[-2])
aires = [0.5 * abs(vx[n] * vy[n + 1] - vy[n] * vx[n + 1]) for n in range(20)]
print("  images 1 : (%.2f ; %.2f) cm" % (vx[1], vy[1]))
print("  aires des vingt triangles : de %.6f à %.6f cm²" % (min(aires), max(aires)))

print()
print("=" * 78)
print("E — LE PORTRAIT : une vitesse n'est pas attachée à une image")
print("=" * 78)
film = [5.0 * math.cos(W0 * n * 0.05) for n in range(21)]
print("  vitesse entre l'image 0 et l'image 1 : %.1f cm/s, alors que la masse est lâchée sans vitesse" % ((film[1] - film[0]) / 0.05))
print("  décalage d'un demi-pas : %.1f degrés sur le tour du portrait" % math.degrees(W0 * 0.05 / 2))

print()
print("=" * 78)
print("B3 — POUSSER AU BON RYTHME : la bosse, et quand elle disparaît")
print("=" * 78)
racine = math.sqrt(K * M)             # √(k m) = 0,632 kg/s : le frottement pour lequel Q vaut 1
print("  √(k m) = %.4f kg/s ; la bosse disparaît pour Q = %.4f, soit un frottement de %.3f kg/s"
      % (racine, 1 / math.sqrt(2), racine * math.sqrt(2)))
print("  frottement (kg/s) |   Q   | cadence de la bosse (rad/s) | hauteur de la bosse (fois le secouage)")
for frottement in (0.0632, 0.1, 0.2, 0.316, 0.632, 0.8, 0.894, 1.265):
    q = racine / frottement
    if q > 1 / math.sqrt(2):
        cadence = W0 * math.sqrt(1 - 1 / (2 * q * q))
        hauteur = q / math.sqrt(1 - 1 / (4 * q * q))
        print("        %.4f     | %5.2f |          %.3f              |   %.2f" % (frottement, q, cadence, hauteur))
    else:
        print("        %.4f     | %5.2f |   pas de bosse : la réponse ne dépasse jamais le secouage" % (frottement, q))


def reponse(rapport, q):
    """De combien de fois la masse bouge plus que le support : la formule de B3.
    rapport : cadence du secouage divisée par la cadence propre."""
    return 1 / math.sqrt((1 - rapport ** 2) ** 2 + (rapport / q) ** 2)


def amplitude_par_petits_pas(cadence, frottement, pas, duree=30.0, centre=True):
    """Le tableur : la masse part du repos, le support est secoué de 1 cm à la cadence donnée.
    On avance pendant 'duree' secondes et on relève le plus grand écart du dernier tiers.
    centre=True : le frottement est calculé avec la vitesse entre l'image d'avant et l'image
    d'après (règle un peu plus longue). centre=False : avec la vitesse entre l'image d'avant
    et l'image présente (règle plus simple)."""
    a = (K / M) * pas ** 2
    c = (frottement / M) * pas
    x_avant, x = 0.0, 0.0
    plus_grand = 0.0
    nombre = int(duree / pas)
    for n in range(1, nombre):
        support = math.cos(cadence * n * pas)                    # en cm
        if centre:
            suivant = (2 * x - (1 - c / 2) * x_avant - a * (x - support)) / (1 + c / 2)
        else:
            suivant = 2 * x - x_avant - a * (x - support) - c * (x - x_avant)
        x_avant, x = x, suivant
        if n > 2 * nombre // 3:
            plus_grand = max(plus_grand, abs(x))
    return plus_grand


frottement = 0.1
q = racine / frottement
print("  Frottement 0,1 kg/s (Q = %.2f), support secoué de 1 cm. Amplitude de la masse, en cm :" % q)
print("  cadence (rad/s) | formule | tableur h=0,05 (règle simple) | tableur h=0,05 (règle centrée) | tableur h=0,0125 (centrée)")
for cadence in (2.0, 4.0, 5.5, 6.0, 6.29, 6.6, 7.5, 10.0):
    print("      %5.2f       |  %5.2f  |           %5.2f               |            %5.2f               |        %5.2f"
          % (cadence, reponse(cadence / W0, q),
             amplitude_par_petits_pas(cadence, frottement, 0.05, centre=False),
             amplitude_par_petits_pas(cadence, frottement, 0.05, centre=True),
             amplitude_par_petits_pas(cadence, frottement, 0.0125, centre=True)))
# Où est la bosse du tableur ? On balaie finement.
for pas, centre, nom in ((0.05, False, "règle simple, h = 0,05"), (0.05, True, "règle centrée, h = 0,05"), (0.0125, True, "règle centrée, h = 0,0125")):
    meilleure = max((amplitude_par_petits_pas(6.0 + i * 0.01, frottement, pas, centre=centre), 6.0 + i * 0.01) for i in range(0, 61))
    print("  %s : bosse à %.2f rad/s, haute de %.2f cm (formule : %.2f rad/s, %.2f cm)"
          % (nom, meilleure[1], meilleure[0], W0 * math.sqrt(1 - 1 / (2 * q * q)), q / math.sqrt(1 - 1 / (4 * q * q))))
# Combien de temps avant que le mouvement soit installé ?
print("  le mouvement de départ s'éteint : divisé par %.1f toutes les %.1f s ; moins de 1 %% après %.1f s (%d lignes au pas de 0,05 s)"
      % (math.e, 2 * M / frottement, 2 * M / frottement * math.log(100), int(2 * M / frottement * math.log(100) / 0.05)))
# La surface : quelques hauteurs, pour le dessin.
print("  La surface (hauteur selon le rapport des cadences et selon Q) :")
print("     Q \\ rapport |  0,5    0,8    0,9    1,0    1,1    1,5    2,0")
for q in (0.5, 0.707, 1, 2, 5, 10):
    print("     %6.3f      | " % q + "  ".join("%5.2f" % reponse(r, q) for r in (0.5, 0.8, 0.9, 1.0, 1.1, 1.5, 2.0)))

print()
print("=" * 78)
print("D2 — LES DEUX DANSES : deux colonnes, aux petits angles")
print("=" * 78)
pas = 0.05
c = (G / L) * pas ** 2
print("  coefficient (g/l) h² = %.5f" % c)
for nom, depart1, depart2 in (("même côté", 2.0, 2.0 * math.sqrt(2)), ("côtés opposés", 2.0, -2.0 * math.sqrt(2))):
    # Lâcher sans vitesse : l'image 1 vaut l'image 0 plus la moitié du premier changement.
    t1 = [depart1, depart1 - 0.5 * c * (2 * depart1 - depart2)]
    t2 = [depart2, depart2 + 0.5 * c * (2 * depart1 - 2 * depart2)]
    while len(t1) < 200:
        n1 = 2 * t1[-1] - t1[-2] - c * (2 * t1[-1] - t2[-1])
        n2 = 2 * t2[-1] - t2[-2] + c * (2 * t1[-1] - 2 * t2[-1])
        t1.append(n1)
        t2.append(n2)
    rapports = [t2[n] / t1[n] for n in (10, 30, 50) if abs(t1[n]) > 0.05]
    print("  %s : période %.3f s ; le rapport des deux angles reste à %s"
          % (nom, periode_par_les_passages(t1, pas), ", ".join("%.3f" % r for r in rapports)))
print("  formules : %.3f s et %.3f s" % (2 * math.pi / math.sqrt((2 - math.sqrt(2)) * G / L), 2 * math.pi / math.sqrt((2 + math.sqrt(2)) * G / L)))

print()
print("=" * 78)
print("LA MÉTHODE D'EULER (le « pas qui triche » de E3), pour comparer avec la règle de A1")
print("=" * 78)
# Un pas d'Euler multiplie l'amplitude par √(1 + (cadence × pas)²).
for pas in (0.05, 0.025, 0.0125):
    lignes = int(round(0.5 / pas))
    facteur = (1 + (W0 * pas) ** 2) ** (lignes / 2)
    print("  pas %.4f s : après 0,5 s (%d lignes), l'amplitude est multipliée par %.3f (trop grande de %.1f %%)"
          % (pas, lignes, facteur, (facteur - 1) * 100))
# Les premières images de la règle au mauvais signe (D1), avec deux décimales.
colonne = regle(5.0, 5.25, 2.1, 11)
print("  D1, mauvais signe :", " ; ".join("%.3f" % v for v in colonne[:6]), "… image 10 :", "%.1f" % colonne[10])
