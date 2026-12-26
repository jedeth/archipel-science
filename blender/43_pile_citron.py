"""
43 · LA PILE AU CITRON
======================
Pour la carte : « Deux métaux dans un citron » (île Rouille, étape 3).

Un citron, une lame de zinc (grise) et une lame de cuivre plantées dedans. Un fil relie les
deux lames à un voltmètre à aiguille, qui dévie : presque un volt. Le long du fil, de petites
boules bleues, les électrons, vont du zinc vers le cuivre (les flèches) : ils quittent le
zinc, passent par le fil et le voltmètre, et rejoignent le cuivre.

CE QUI EST EXACT
  Le sens des électrons dans le fil : du zinc vers le cuivre. Le zinc est la borne −, le
  cuivre la borne + : le fil du zinc va à la borne « COM » du voltmètre (noire), celui du
  cuivre à sa borne + (rouge). L'aiguille dévie un peu moins que la moitié d'un cadran de 2 V.
CE QUI EST ARRANGÉ
  Les électrons sont dessinés énormes et peu nombreux, et le courant d'une pile au citron
  est si faible qu'il ne ferait briller aucune lampe. Le cadran n'a pas de chiffres : le jeu
  les écrira.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

CITRON = (-0.6, 0.0, 0.52)
VOLTMETRE = (1.25, 0.25, 0.0)


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.3, 0.05, 0.75), largeur=3.6, hauteur=2.2, direction=(0.2, -1.0, 0.55))

    citron = atelier.matiere("citron", "#f2d23a", rugosite=0.7)
    zinc = atelier.matiere("zinc", "#a9b0b8", rugosite=0.35, metal=0.9)
    cuivre = atelier.matiere("cuivre", "#c8774a", rugosite=0.3, metal=0.9)
    noir = atelier.matiere("fil_noir", "#2b2e35", rugosite=0.6)
    rouge = atelier.matiere("fil_rouge", atelier.ROUGE, rugosite=0.5)
    boitier = atelier.matiere("boitier", "#f0c43a", rugosite=0.5)
    cadran = atelier.matiere("cadran", "#f7f4ec", rugosite=0.6)
    encre = atelier.matiere("aiguille", atelier.ENCRE, rugosite=0.5)
    bleu = atelier.matiere("electrons", atelier.BLEU, rugosite=0.3, lumiere=0.6)

    # Le citron : une boule allongée, avec ses deux petits bouts.
    cx, cy, cz = CITRON
    sommets, faces = geo.sphere(1.0, meridiens=64, paralleles=32)
    atelier.objet("citron", geo.fusion(([(cx + 0.62 * x, cy + 0.43 * y, cz + 0.43 * z) for x, y, z in sommets], faces),
                                       geo.sphere(0.07, (cx - 0.64, cy, cz)), geo.sphere(0.07, (cx + 0.64, cy, cz))), citron)

    # Les deux lames, plantées, et leurs bornes.
    lame_zinc = (cx - 0.2, cy, cz + 0.2)
    lame_cuivre = (cx + 0.2, cy, cz + 0.2)
    atelier.objet("zinc", geo.pave(geo.plus(lame_zinc, (0.0, 0.0, 0.2)), (0.035, 0.26, 0.62)), zinc)
    atelier.objet("cuivre", geo.pave(geo.plus(lame_cuivre, (0.0, 0.0, 0.2)), (0.035, 0.26, 0.62)), cuivre)
    haut_zinc, haut_cuivre = geo.plus(lame_zinc, (0.0, 0.0, 0.5)), geo.plus(lame_cuivre, (0.0, 0.0, 0.5))

    # Le voltmètre : un boîtier jaune, un cadran incliné, son aiguille, deux bornes.
    vx, vy, vz = VOLTMETRE
    atelier.objet("boitier", geo.pave((vx, vy, 0.3), (0.85, 0.5, 0.6)), boitier)
    atelier.objet("cadran", geo.pave((vx, vy - 0.255, 0.38), (0.62, 0.01, 0.32)), cadran)
    pivot = (vx, vy - 0.265, 0.25)
    deviation = math.radians(-70 + 140 * 0.9 / 2.0)                  # 0,9 V sur un cadran de 2 V
    bout = geo.plus(pivot, (0.25 * math.sin(deviation), 0.0, 0.25 * math.cos(deviation)))
    atelier.objet("aiguille", geo.fusion(geo.cylindre(pivot, bout, 0.008, cotes=6), geo.sphere(0.02, pivot)), encre)
    borne_com, borne_plus = (vx - 0.22, vy - 0.18, 0.6), (vx + 0.22, vy - 0.18, 0.6)
    atelier.objet("bornes", geo.fusion(geo.cylindre(borne_com, geo.plus(borne_com, (0.0, 0.0, 0.07)), 0.035, cotes=16)), noir)
    atelier.objet("borne_plus", geo.cylindre(borne_plus, geo.plus(borne_plus, (0.0, 0.0, 0.07)), 0.035, cotes=16), rouge)

    # Les fils : zinc → COM (noir), cuivre → + (rouge). Le chemin des électrons : zinc, fil noir,
    # voltmètre, fil rouge, cuivre.
    fil_noir = [haut_zinc, geo.plus(haut_zinc, (0.0, 0.0, 0.35)), (0.2, 0.0, 1.45), (vx - 0.22, vy - 0.18, 1.0), geo.plus(borne_com, (0.0, 0.0, 0.07))]
    fil_rouge = [haut_cuivre, geo.plus(haut_cuivre, (0.0, 0.0, 0.2)), (0.35, -0.05, 1.12), (vx + 0.22, vy - 0.18, 0.95), geo.plus(borne_plus, (0.0, 0.0, 0.07))]
    lisse_noir = lisser(fil_noir)
    lisse_rouge = lisser(fil_rouge)
    atelier.objet("fil_noir", geo.tube(lisse_noir, 0.018, cotes=8), noir)
    atelier.objet("fil_rouge", geo.tube(lisse_rouge, 0.018, cotes=8), rouge)

    # Les électrons, le long du chemin, et une flèche sur chacun dans le sens du zinc vers le cuivre.
    chemin = lisse_noir + lisse_rouge[::-1]
    morceaux = []
    for k in range(1, 12):
        i = int(len(chemin) * k / 12)
        p, q = chemin[i], chemin[min(i + 1, len(chemin) - 1)]
        if geo.distance(p, q) < 1e-6:
            continue
        d = geo.unitaire(geo.moins(q, p))
        p = geo.plus(p, (0.0, -0.05, 0.0))
        morceaux.append(geo.sphere(0.035, p, meridiens=16, paralleles=8))
        morceaux.append(geo.cone(geo.plus(p, geo.fois(d, 0.05)), geo.plus(p, geo.fois(d, 0.12)), 0.03, cotes=12))
    atelier.objet("electrons", geo.fusion(*morceaux), bleu)

    atelier.legende("le zinc", geo.plus(lame_zinc, (-0.35, -0.25, 0.25)))
    atelier.legende("le cuivre", geo.plus(lame_cuivre, (0.35, -0.25, 0.1)))
    atelier.legende("les électrons (dessinés énormes)", (0.15, -0.1, 1.6))
    atelier.legende("le voltmètre", (vx, vy - 0.3, -0.05))
    return atelier.Figure()


def lisser(points, n=12):
    """Une courbe douce qui passe par les points (Catmull-Rom) : un fil souple."""
    sortie = []
    etendus = [points[0]] + points + [points[-1]]
    for i in range(1, len(etendus) - 2):
        p0, p1, p2, p3 = etendus[i - 1], etendus[i], etendus[i + 1], etendus[i + 2]
        for k in range(n):
            t = k / n
            sortie.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                       + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t) for j in range(3)))
    sortie.append(points[-1])
    return sortie


if __name__ == "__main__":
    atelier.lancer("43_pile_citron", construire, __doc__)
