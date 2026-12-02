"""
08 · LES MOLÉCULES DU CHIMIODEX
===============================
Pour les cartes du Chimiodex : l'eau, le méthane, le dioxyde de carbone, l'ammoniac...

La molécule tourne lentement sur elle-même, en boules et bâtons, aux couleurs du jeu :
hydrogène blanc, oxygène rouge, carbone gris sombre, azote bleu.

CE QUI EST EXACT
  Les places des atomes sont celles du jeu (chimiodex/donnees/molecules.yaml) : les
  longueurs des liaisons et les angles sont les vraies valeurs mesurées. Les liaisons
  doubles et triples sont dessinées avec deux et trois bâtons.
  Avec --style compact, chaque atome a son rayon de van der Waals : c'est la place que la
  molécule occupe vraiment, celle que « sent » une autre molécule qui s'approche.
CE QUI EST ARRANGÉ
  En boules et bâtons, les boules sont petites pour laisser voir les liaisons. Un atome
  n'est pas une boule dure et n'a pas de couleur : ce sont des conventions.

    blender --background --python 08_molecule.py -- --animation              (l'eau)
    blender --background --python 08_molecule.py -- --molecule ch4 --animation
    blender --background --python 08_molecule.py -- --toutes                 (une image de chacune)
    blender --background --python 08_molecule.py -- --molecule co2 --style compact
    Les molécules : c2h6, ch3oh, ch4, co2, h2, h2o, n2, nh3, o2.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo
from commun.molecules_donnees import MOLECULES

# Pour chaque atome : sa couleur, son rayon en boules et bâtons (celui du jeu, en ångströms),
# et son rayon de van der Waals.
ATOMES = {
    "H": (atelier.BLANC, 0.32 * 0.75, 1.20),
    "C": (atelier.ENCRE, 0.46 * 0.75, 1.70),
    "N": (atelier.BLEU, 0.44 * 0.75, 1.55),
    "O": (atelier.ROUGE, 0.46 * 0.75, 1.52),
}


def options(lecteur):
    lecteur.add_argument("--molecule", choices=sorted(MOLECULES), default="h2o")
    lecteur.add_argument("--toutes", action="store_true", help="toutes les molécules, l'une après l'autre")
    lecteur.add_argument("--style", choices=("boules", "compact"), default="boules")


def les_batons(a, b, ordre):
    """Une liaison simple : un bâton. Double : deux bâtons l'un au-dessus de l'autre.
    Triple : trois."""
    if ordre == 1:
        return [geo.cylindre(a, b, 0.09, cotes=16)]
    direction = geo.unitaire(geo.moins(b, a))
    # On décale les bâtons vers le haut et vers le bas : on les voit ainsi sous tous les angles.
    haut = (0.0, 0.0, 1.0)
    cote = geo.moins(haut, geo.fois(direction, geo.scalaire(haut, direction)))
    cote = geo.unitaire(cote) if geo.norme(cote) > 1e-6 else (1.0, 0.0, 0.0)
    decalages, rayon = ((-0.11, 0.11), 0.065) if ordre == 2 else ((-0.15, 0.0, 0.15), 0.05)
    return [geo.cylindre(geo.plus(a, geo.fois(cote, d)), geo.plus(b, geo.fois(cote, d)), rayon, cotes=12)
            for d in decalages]


def construire(opts):
    cle = getattr(opts, "molecule", "h2o")
    compact = getattr(opts, "style", "boules") == "compact"
    molecule = MOLECULES[cle]

    # Le jeu compte x vers la droite, y vers le haut, z vers l'œil. Dans Blender, le haut
    # est z et le fond est y : (x, y, z) du jeu devient (x, −z, y).
    places = [(x, -z, y) for _, x, y, z in molecule["atomes"]]
    symboles = [atome[0] for atome in molecule["atomes"]]
    # On centre la molécule sur le milieu de sa boîte.
    milieu = tuple((min(p[i] for p in places) + max(p[i] for p in places)) / 2 for i in range(3))
    places = [geo.moins(p, milieu) for p in places]
    rang = 2 if compact else 1
    etendue = max(geo.norme(p) + ATOMES[s][rang] for p, s in zip(places, symboles))
    hauteur = etendue + 0.35                                   # la molécule flotte au-dessus du sol

    atelier.decor(fond=etendue * 2.5 + 2.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, hauteur), largeur=2.3 * etendue, hauteur=2.3 * etendue,
                   direction=(0.0, -1.0, 0.28))

    # Tout est accroché à un pivot : il suffit de faire tourner le pivot.
    pivot = atelier.vide("pivot", (0.0, 0.0, hauteur))
    for symbole in sorted(set(symboles)):
        couleur, petit, grand = ATOMES[symbole]
        rayon = grand if compact else petit
        boules = [geo.sphere(rayon, p, meridiens=48, paralleles=24) for p, s in zip(places, symboles) if s == symbole]
        atelier.objet(f"atomes_{symbole}", geo.fusion(*boules),
                      atelier.matiere(f"atome_{symbole}", couleur, rugosite=0.35), parent=pivot)
    if not compact:
        batons = []
        for i, j, ordre in molecule["liaisons"]:
            batons += les_batons(places[i], places[j], ordre)
        atelier.objet("liaisons", geo.fusion(*batons),
                      atelier.matiere("liaison", "#9aa1ab", rugosite=0.5), parent=pivot)

    def poser(u):
        atelier.tourner(pivot, 2 * math.pi * u)                 # un tour par boucle

    nom = f"08_molecule_{cle}" + ("_compact" if compact else "")
    return atelier.Figure(poser, images=120, instant=0.07, nom=nom)


if __name__ == "__main__":
    opts = atelier.options(__doc__, options)
    for cle in (sorted(MOLECULES) if opts.toutes else [opts.molecule]):
        opts.molecule = cle
        atelier.lancer(f"08_molecule_{cle}", construire, opts=opts)
