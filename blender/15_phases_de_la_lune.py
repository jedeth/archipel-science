"""
15 · LES PHASES DE LA LUNE
==========================
Pour la carte : « Le croissant » (île Ciel, étape 2).

Deux vues de la même chose.
  --vue terre  : la Lune vue depuis la Terre pendant un mois. Nouvelle lune, croissant,
                 premier quartier, pleine lune, dernier quartier, et on recommence.
  --vue espace : vu de très haut. La Terre au centre, la Lune à huit moments de son tour.
                 Chaque Lune a toujours une moitié éclairée, celle qui regarde le Soleil.
                 Un anneau doré suit la Lune du jour.

CE QUI EST EXACT
  La Lune ne change pas : c'est une boule dont le Soleil éclaire toujours la moitié. Ce
  qui change, c'est la part de cette moitié que nous voyons depuis la Terre.
  Elle nous montre toujours la même face (les taches sombres, les « mers ») : elle fait
  un tour sur elle-même pendant qu'elle fait un tour autour de nous.
  Vue de l'hémisphère nord, le premier quartier est éclairé à droite.
CE QUI EST ARRANGÉ
  Les tailles et les distances : en vrai, la Lune est à trente fois le diamètre de la
  Terre. Les ombres sont coupées : avec une orbite bien à plat comme ici, la Terre
  cacherait le Soleil à chaque pleine lune. En vrai l'orbite de la Lune est un peu
  penchée, et les éclipses sont rares. Les taches ne sont pas les vraies mers.
  Dans la vue de l'espace, une faible lueur bleutée éclaire le côté nuit, pour qu'on voie
  les boules entières sur le fond noir. En vrai ce côté est presque noir.

    blender --background --python 15_phases_de_la_lune.py -- --animation
    blender --background --python 15_phases_de_la_lune.py -- --vue espace --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

ORBITE = 3.0                   # le rayon du tour que fait la Lune
RAYON = 0.25                   # le rayon de la Lune


def options(lecteur):
    lecteur.add_argument("--vue", choices=("terre", "espace"), default="terre")


def calotte(rayon, direction, demi_angle, tranches=6, cotes=36):
    """Un morceau de sphère : ce qu'on découpe en tranchant une orange près du bord.
    Il est centré sur « direction » et s'ouvre de « demi_angle » (en radians)."""
    u, v, w = geo.repere(direction)
    sommets, faces = [geo.fois(w, rayon)], []
    for j in range(1, tranches + 1):
        a = demi_angle * j / tranches
        for i in range(cotes):
            b = 2 * math.pi * i / cotes
            sommets.append(geo.plus(geo.fois(w, rayon * math.cos(a)), geo.plus(
                geo.fois(u, rayon * math.sin(a) * math.cos(b)), geo.fois(v, rayon * math.sin(a) * math.sin(b)))))
    for i in range(cotes):                                     # le centre : un éventail
        faces.append((0, 1 + i, 1 + (i + 1) % cotes))
    for j in range(tranches - 1):                              # puis des anneaux
        a, b = 1 + j * cotes, 1 + (j + 1) * cotes
        for i in range(cotes):
            faces.append((a + i, b + i, b + (i + 1) % cotes, a + (i + 1) % cotes))
    return sommets, faces


def les_formes_de_la_lune():
    """La boule, et les taches sombres de la face qui regarde la Terre (ici vers −x)."""
    boule = geo.sphere(RAYON, meridiens=48, paralleles=24)
    mers = geo.fusion(*(calotte(RAYON * 1.01, direction, math.radians(ouverture))
                        for direction, ouverture in (((-1.0, 0.45, 0.4), 24), ((-1.0, -0.4, 0.3), 19),
                                                     ((-1.0, 0.1, -0.45), 15), ((-1.0, -0.55, -0.25), 9))))
    return boule, mers


def construire(opts):
    vue = getattr(opts, "vue", "terre")
    k = getattr(opts, "lumiere", 1.0)
    # Pas de décor : le ciel est noir. Le Soleil est très loin, à droite : ses rayons
    # arrivent tous dans la même direction. Il ne fait pas d'ombre portée (voir plus haut).
    atelier.soleil("soleil", (1.0, 0.0, 0.0), 3.0 * k, flou=0.5, ombre=False)
    atelier.ciel(0.02 * k, "#05070f")
    gris = atelier.matiere("lune", "#c9c6bf", rugosite=0.9)
    sombre = atelier.matiere("mers", "#7d7b78", rugosite=0.9)
    boule, mers = les_formes_de_la_lune()

    def une_lune(nom):
        pivot = atelier.vide(nom, (ORBITE, 0.0, 0.0))
        atelier.objet(f"{nom}_boule", boule, gris, parent=pivot)
        atelier.objet(f"{nom}_mers", mers, sombre, parent=pivot)
        return pivot

    def place(tour):                                           # où est la Lune après « tour » tours
        return (ORBITE * math.cos(2 * math.pi * tour), ORBITE * math.sin(2 * math.pi * tour), 0.0)

    if vue == "terre":
        atelier.cadre(opts, 900, 900)
        lune = une_lune("lune")
        # La caméra est sur la Terre, au centre, et suit la Lune des yeux.
        appareil, cible = atelier.camera(centre=(ORBITE, 0.0, 0.0), largeur=1.1, hauteur=1.1,
                                         direction=(-1.0, 0.0, 0.0), focale=85.0)
        appareil.location = (0.0, 0.0, 0.0)

        def poser(u):
            atelier.deplacer(lune, place(u))
            atelier.tourner(lune, 2 * math.pi * u)             # toujours la même face vers nous
            atelier.deplacer(cible, place(u))

        return atelier.Figure(poser, images=96, instant=0.14, nom="15_phases_de_la_lune")

    # Vue de l'espace, de très haut. Une lueur faible, du côté opposé au Soleil, laisse
    # deviner la moitié dans la nuit : sans elle, elle se confond avec le ciel.
    atelier.soleil("lueur", (-1.0, -0.3, 0.8), 0.3 * k, ombre=False, couleur="#9db4e0")
    atelier.camera(centre=(0.3, 0.0, 0.0), largeur=9.0, hauteur=7.2, direction=(0.0, -0.55, 1.0))
    atelier.objet("terre", geo.sphere(0.6, meridiens=64, paralleles=32), atelier.matiere("terre", "#2f6fb5", rugosite=0.6))
    for n in range(8):                                         # huit moments du mois
        lune = une_lune(f"lune_{n}")
        atelier.deplacer(lune, place(n / 8))
        atelier.tourner(lune, 2 * math.pi * n / 8)
    trait = atelier.matiere("orbite", "#55607a", lumiere=1.0)
    cercle = [(ORBITE * math.cos(2 * math.pi * i / 180), ORBITE * math.sin(2 * math.pi * i / 180), 0.0) for i in range(180)]
    atelier.objet("orbite", geo.tube(cercle, 0.012, cotes=6, ferme=True, normale=(0.0, 0.0, 1.0)), trait)
    jaune = atelier.matiere("rayons", "#ffd34d", lumiere=2.0)
    atelier.objet("rayons_du_soleil", geo.fusion(*(
        geo.fusion(geo.cylindre((5.0, y, 0.0), (4.25, y, 0.0), 0.025), geo.cone((4.25, y, 0.0), (4.0, y, 0.0), 0.08))
        for y in (-2.4, -1.2, 0.0, 1.2, 2.4))), jaune)
    # Le repère du jour : un anneau doré autour de la Lune, et un trait depuis la Terre.
    dore = atelier.matiere("repere", atelier.OR, lumiere=1.5)
    aiguille = atelier.vide("aiguille")
    anneau = [(ORBITE + 0.42 * math.cos(2 * math.pi * i / 64), 0.42 * math.sin(2 * math.pi * i / 64), 0.0) for i in range(64)]
    atelier.objet("anneau", geo.tube(anneau, 0.025, cotes=8, ferme=True, normale=(0.0, 0.0, 1.0)), dore, parent=aiguille)
    atelier.objet("trait", geo.cylindre((0.7, 0.0, 0.0), (ORBITE - 0.5, 0.0, 0.0), 0.015), dore, parent=aiguille)

    atelier.legende("la Terre", (0.0, -1.0, 0.0))
    atelier.legende("la Lune (en vrai, bien plus loin et plus petite)", place(0.125), (-0.2, -0.7, 0.0))
    atelier.legende("la lumière du Soleil", (4.5, 3.0, 0.0))

    def poser_l_aiguille(u):
        atelier.tourner(aiguille, 2 * math.pi * u)

    return atelier.Figure(poser_l_aiguille, images=96, instant=0.125, nom="15_phases_de_la_lune_espace")


if __name__ == "__main__":
    atelier.lancer("15_phases_de_la_lune", construire, __doc__, options)
