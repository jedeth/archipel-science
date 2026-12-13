"""
00 · L'ESSAI : À LANCER EN PREMIER
==================================
Cette figure ne sert à aucune carte. Elle vérifie que tout marche sur ta machine : Blender
trouve les fichiers, la lumière est bien réglée, les couleurs sont celles du jeu.

    blender --background --python 00_essai.py
    blender --background --python 00_essai.py -- --animation --essai

CE QUE TU DOIS VOIR dans rendus/00_essai.png : un fond crème sans ligne d'horizon, et posés
dessus, de gauche à droite : une boule blanche, une boule grise, une boule rouge, une boule
d'acier qui brille, un cube de verre, puis un ressort avec une masse dorée.

  Image presque toute blanche : la lumière est trop forte.   Ajouter  -- --lumiere 0.4
  Image sombre et grise      : la lumière est trop faible.   Ajouter  -- --lumiere 2
Le nombre qui donne une belle image ici est à garder pour toutes les autres figures.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo


def construire(opts):
    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 1.0), largeur=9.0, hauteur=3.4)

    # Quatre boules : le blanc et le gris servent à juger la lumière.
    teintes = [("blanc", atelier.BLANC, 0.5, 0.0), ("gris", "#808080", 0.5, 0.0),
               ("rouge", atelier.ROUGE, 0.4, 0.0), ("acier", atelier.ACIER, 0.2, 1.0)]
    for rang, (nom, hexa, rugosite, metal) in enumerate(teintes):
        matiere = atelier.matiere(nom, hexa, rugosite=rugosite, metal=metal)
        atelier.objet("boule_" + nom, geo.sphere(0.5, (-3.6 + 1.3 * rang, 0.0, 0.5)), matiere)

    # Un cube de verre : il doit laisser voir le fond, sans faire d'ombre noire.
    verre = atelier.matiere("verre", "#bfe3f5", rugosite=0.05, alpha=0.25, ombre=False)
    atelier.objet("cube_de_verre", geo.pave((1.9, 0.0, 0.5), (1.0, 1.0, 1.0)), verre)

    # Un ressort accroché à une potence, et une masse au bout.
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    atelier.objet("potence", geo.fusion(
        geo.pave((3.9, 0.0, 0.05), (1.2, 1.0, 0.1)),
        geo.cylindre((4.3, 0.0, 0.1), (4.3, 0.0, 2.3), 0.05),
        geo.cylindre((4.35, 0.0, 2.25), (3.3, 0.0, 2.25), 0.05)), bois)
    acier = atelier.matiere("fil_d_acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    haut = (3.5, 0.0, 2.2)
    fil = atelier.objet("ressort", geo.ressort(haut, (3.5, 0.0, 1.2), 0.14, 10, 0.02), acier)
    masse = atelier.objet("masse", geo.cylindre((0, 0, -0.4), (0, 0, 0), 0.22),
                          atelier.matiere("laiton", atelier.OR, rugosite=0.3, metal=1.0))

    def poser(u):
        # La masse monte et descend une fois par boucle.
        z = 1.1 - 0.3 * math.cos(2 * math.pi * u)
        atelier.deplacer(masse, (3.5, 0.0, z))
        atelier.remplacer(fil, geo.ressort(haut, (3.5, 0.0, z), 0.14, 10, 0.02))

    return atelier.Figure(poser, images=24, instant=0.0)


if __name__ == "__main__":
    atelier.lancer("00_essai", construire, __doc__)
