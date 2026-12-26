"""
25 · LE PRISME
==============
Pour la carte : « Sept couleurs dans le blanc » (île Rayon, étape 4).

Sur un banc sombre, une lanterne envoie un rayon de lumière blanche dans un prisme de
verre. À la sortie, le rayon s'ouvre en éventail : rouge, orange, jaune, vert, bleu,
indigo, violet, jusqu'à un écran blanc. Le violet est plus dévié que le rouge.

CE QUI EST EXACT
  Le trajet de chaque couleur est calculé par la loi de Snell-Descartes, à l'entrée et à
  la sortie du prisme (60°), avec l'indice d'un verre ordinaire selon la couleur (loi de
  Cauchy, voir commun/physique.py) : le violet est toujours le plus dévié, le rouge le
  moins. Le rayon blanc arrive sous l'angle du minimum de déviation (pour le jaune).
CE QUI EST ARRANGÉ
  L'écart entre les couleurs est agrandi six fois : en vrai, le violet et le rouge ne
  s'écartent que d'un degré et demi environ, et l'éventail tiendrait dans un trait. Les
  rayons sont dessinés comme de petits tubes lumineux ; sept couleurs sont choisies dans
  un spectre continu.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

H = 0.36                       # la hauteur des rayons au-dessus du banc
COTE = 1.25                    # le côté du prisme
ECART = 6.0                    # l'écart des indices est agrandi six fois (voir l'en-tête)
COULEURS = [(700, "#e03a2f"), (620, "#f08a24"), (580, "#f2d22e"), (530, "#3fae49"),
            (470, "#3f8ad8"), (440, "#4f48c4"), (410, "#8e44c7")]
DISTANCE_ECRAN = 2.1


def construire(opts):
    atelier.decor(fond=5.0, sol=-0.08)                        # le sol au pied du banc
    atelier.eclairage(opts)
    atelier.camera(centre=(0.15, -0.35, 0.3), largeur=6.1, hauteur=2.9, direction=(0.05, -1.0, 1.05))

    ardoise = atelier.matiere("banc", "#2b2e35", rugosite=0.8)
    verre = atelier.matiere("verre", "#e6f2f7", rugosite=0.05, alpha=0.28, ombre=False)
    arete = atelier.matiere("aretes", "#bcd3dc", rugosite=0.2, alpha=0.6, ombre=False)
    lanterne = atelier.matiere("lanterne", "#454a54", rugosite=0.5, metal=0.4)
    blanc = atelier.matiere("lumiere_blanche", "#fffaf0", rugosite=0.5, lumiere=4.0)
    carton = atelier.matiere("ecran", "#f4f1ea", rugosite=0.9)

    # Le banc, la lanterne.
    atelier.objet("banc", geo.pave((0.2, 0.0, -0.04), (6.4, 3.0, 0.08)), ardoise)
    sommets = [(-COTE / 2, -0.36), (COTE / 2, -0.36), (0.0, -0.36 + COTE * math.sqrt(3) / 2)]
    hauteur_prisme = 0.75
    prisme = ([(x, y, 0.0) for x, y in sommets] + [(x, y, hauteur_prisme) for x, y in sommets],
              [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)])
    atelier.objet("prisme", prisme, verre)
    atelier.objet("aretes", geo.fusion(*(geo.cylindre((x, y, 0.0), (x, y, hauteur_prisme), 0.012, cotes=8) for x, y in sommets)), arete)

    # Le rayon blanc arrive sur la face de gauche, à l'incidence du minimum de déviation (jaune).
    n_jaune = physique.indice_du_verre(589)
    i = math.asin(n_jaune * math.sin(math.radians(30)))
    normale = math.radians(150)
    direction = (math.cos(normale + math.pi + i), math.sin(normale + math.pi + i))
    milieu_face = ((sommets[0][0] + sommets[2][0]) / 2, (sommets[0][1] + sommets[2][1]) / 2)
    depart = (milieu_face[0] - 2.2 * direction[0], milieu_face[1] - 2.2 * direction[1])
    angle = math.atan2(direction[1], direction[0])
    boite = geo.deplace(geo.tourne(geo.pave((-0.25, 0.0, H), (0.5, 0.36, 0.42)), "z", angle), (depart[0], depart[1], 0.0))
    atelier.objet("lanterne", geo.fusion(boite, geo.deplace(geo.tourne(geo.pave((-0.25, 0.0, 0.08), (0.3, 0.3, 0.16)), "z", angle),
                                                                     (depart[0], depart[1], 0.0))), lanterne)

    rayons = []
    trajets = {}
    for nm, _ in COULEURS:
        n = n_jaune + ECART * (physique.indice_du_verre(nm) - n_jaune)
        trajets[nm] = physique.traverser_le_prisme(depart, direction, sommets, n)
    entree = trajets[580][0]
    rayons.append(geo.cylindre((depart[0], depart[1], H), (entree[0], entree[1], H), 0.03, cotes=12))
    atelier.objet("rayon_blanc", geo.fusion(*rayons), blanc)

    # L'écran, perpendiculaire au rayon jaune, à DISTANCE_ECRAN de sa sortie.
    _, sortie_j, dehors_j = trajets[580]
    centre_ecran = (sortie_j[0] + DISTANCE_ECRAN * dehors_j[0], sortie_j[1] + DISTANCE_ECRAN * dehors_j[1])
    angle_ecran = math.atan2(dehors_j[1], dehors_j[0])
    ecran = geo.deplace(geo.tourne(geo.fusion(geo.pave((0.0, 0.0, 0.45), (0.04, 1.5, 0.9)),
                                              geo.pave((0.12, 0.0, 0.03), (0.3, 0.6, 0.06))), "z", angle_ecran),
                        (centre_ecran[0], centre_ecran[1], 0.0))
    atelier.objet("ecran", ecran, carton)
    pied_x, pied_y = math.cos(angle_ecran), math.sin(angle_ecran)

    for nm, couleur in COULEURS:
        mat = atelier.matiere(f"lumiere_{nm}", couleur, rugosite=0.5, lumiere=3.0)
        entree, sortie, dehors = trajets[nm]
        # Jusqu'à l'écran : l'intersection du rayon avec le plan de l'écran.
        t = ((centre_ecran[0] - sortie[0]) * pied_x + (centre_ecran[1] - sortie[1]) * pied_y) / (dehors[0] * pied_x + dehors[1] * pied_y)
        bout = (sortie[0] + (t - 0.03) * dehors[0], sortie[1] + (t - 0.03) * dehors[1])
        tache = geo.deplace(geo.tourne(geo.pave((-0.025, 0.0, H), (0.01, 0.07, 0.34)), "z", angle_ecran), (bout[0] + 0.0, bout[1], 0.0))
        atelier.objet(f"couleur_{nm}", geo.fusion(
            geo.cylindre((entree[0], entree[1], H), (sortie[0], sortie[1], H), 0.012, cotes=8),
            geo.cylindre((sortie[0], sortie[1], H), (bout[0], bout[1], H), 0.018, cotes=8),
            tache), mat)

    rouge = trajets[700][1:]
    violet = trajets[410][1:]
    def sur_l_ecran(trajet, decalage):
        sortie, dehors = trajet
        return (sortie[0] + (DISTANCE_ECRAN + 0.35) * dehors[0], sortie[1] + (DISTANCE_ECRAN + 0.35) * dehors[1] + decalage, H)
    atelier.legende("la lumière blanche", ((depart[0] + entree[0]) / 2 - 0.1, (depart[1] + entree[1]) / 2 + 0.35, H))
    atelier.legende("le prisme", (0.0, sommets[2][1] + 0.3, hauteur_prisme))
    atelier.legende("le rouge", sur_l_ecran(rouge, 0.12))
    atelier.legende("le violet", sur_l_ecran(violet, -0.12))
    atelier.legende("l'écart des couleurs est agrandi six fois", (centre_ecran[0] - 0.3, centre_ecran[1] - 1.2, 0.0))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("25_prisme", construire, __doc__)
