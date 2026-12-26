"""
44 · LE CÂBLE SOUS-MARIN, COUCHE PAR COUCHE
==========================================
Pour la carte : « Les câbles sous la mer » (île Paquet, étape 10).

Un câble sous-marin écorché en escalier : chaque couche s'arrête un peu avant celle qu'elle
recouvre, de la gaine du dehors aux fibres du centre. Au centre, quelques fibres optiques
(elles portent la lumière, donc les données) dans un tube de gel ; autour, un conducteur de
cuivre (il alimente les répéteurs), un isolant épais ; puis l'armure, des fils d'acier
torsadés ; et la gaine.

CE QUI EST EXACT
  L'ordre des couches, du centre vers le dehors : fibres, tube et gel, conducteur de cuivre,
  isolant en polyéthylène, armure de fils d'acier torsadés, gaine. La fibre est au centre,
  l'armure dehors : c'est la disposition d'un câble blindé, posé près des côtes.
CE QUI EST ARRANGÉ
  Les épaisseurs sont arrondies, et les fibres, quelques-unes, dessinées bien plus grosses
  qu'en vrai (un cheveu chacune). Au large, le câble n'a pas d'armure : il est gros comme un
  tuyau d'arrosage.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

Z = 0.45                       # la hauteur de l'axe du câble
X_FIN = 2.2                    # le bout des fibres
# Les couches, du centre vers le dehors : (nom, rayon dedans, rayon dehors, où elle s'arrête en x, couleur)
COUCHES = [
    ("tube_de_gel", 0.07, 0.1, 1.75, "#e7eef2"),
    ("cuivre", 0.1, 0.14, 1.3, "#c8774a"),
    ("isolant", 0.14, 0.24, 0.85, "#f4f1ea"),
    ("armure", 0.24, 0.3, 0.4, None),
    ("gaine", 0.3, 0.34, -0.05, "#2b2e35"),
]
X_DEBUT = -1.8


def le_long_de_x(forme):
    """Une forme dessinée le long de l'axe z, couchée le long de x, à la hauteur Z."""
    return geo.deplace(geo.tourne(forme, "y", math.pi / 2), (0.0, 0.0, Z))


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.2, 0.0, Z + 0.05), largeur=4.3, hauteur=1.4, direction=(0.35, -1.0, 0.5))

    for nom, dedans, dehors, fin, couleur in COUCHES:
        if couleur is None:
            continue
        mat = atelier.matiere(nom, couleur, rugosite=0.35 if nom == "cuivre" else 0.6, metal=0.85 if nom == "cuivre" else 0.0,
                              alpha=0.55 if nom == "tube_de_gel" else 1.0)
        atelier.objet(nom, le_long_de_x(geo.anneau_ouvert(dehors, dedans, X_DEBUT, fin, 0.0, 2 * math.pi, 6)), mat)

    # L'armure : des fils d'acier torsadés autour de l'isolant.
    acier = atelier.matiere("armure", atelier.ACIER, rugosite=0.3, metal=0.95)
    _, dedans, dehors, fin, _ = COUCHES[3]
    r_fil = (dehors - dedans) / 2
    r_milieu = dedans + r_fil
    nombre = int(2 * math.pi * r_milieu / (2 * r_fil * 1.05))
    fils = []
    for k in range(nombre):
        points = []
        for i in range(61):
            x = X_DEBUT + (fin - X_DEBUT) * i / 60
            a = 2 * math.pi * k / nombre + 0.9 * x                # torsadés : l'angle tourne avec x
            points.append((x, r_milieu * math.cos(a), Z + r_milieu * math.sin(a)))
        fils.append(geo.tube(points, r_fil * 0.95, cotes=8))
    atelier.objet("fils_d_armure", geo.fusion(*fils), acier)

    # Les fibres optiques, au centre, dont le bout s'allume.
    fibre = atelier.matiere("fibres", "#bfe3f2", rugosite=0.1, alpha=0.8)
    lumiere = atelier.matiere("lumiere", "#7fd4ff", rugosite=0.3, lumiere=4.0)
    bouts, cordons = [], []
    for k, (dy, dz) in enumerate([(0.0, 0.0)] + [(0.04 * math.cos(2 * math.pi * k / 6), 0.04 * math.sin(2 * math.pi * k / 6)) for k in range(6)]):
        cordons.append(geo.cylindre((X_DEBUT, dy, Z + dz), (X_FIN, dy, Z + dz), 0.014, cotes=10))
        bouts.append(geo.sphere(0.016, (X_FIN, dy, Z + dz), meridiens=12, paralleles=6))
    atelier.objet("fibres", geo.fusion(*cordons), fibre)
    atelier.objet("bouts_lumineux", geo.fusion(*bouts), lumiere)

    atelier.legende("les fibres optiques", (X_FIN - 0.15, -0.2, Z + 0.25))
    atelier.legende("en vrai, fines comme un cheveu", (X_FIN - 0.4, -0.2, Z - 0.3))
    atelier.legende("le tube de gel", (1.6, -0.25, Z + 0.3))
    atelier.legende("le cuivre", (1.12, -0.3, Z + 0.35))
    atelier.legende("l'isolant", (0.65, -0.35, Z + 0.42))
    atelier.legende("l'armure d'acier", (0.15, -0.4, Z + 0.48))
    atelier.legende("la gaine", (-0.6, -0.4, Z + 0.52))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("44_cable", construire, __doc__)
