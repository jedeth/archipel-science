"""
06 · LE MARTEAU ET LA PLUME
===========================
Pour la carte : « Le marteau et la plume » (île Chute, étape 3).

Sur la Lune, en 1971, l'astronaute David Scott lâche en même temps un marteau et une plume
de faucon. Il n'y a pas d'air : ils tombent côte à côte et touchent le sol ensemble.

CE QUI EST EXACT
  Sur la Lune : pesanteur de 1,62 m/s², lâcher à 1,60 m, chute de 1,41 s pour les deux.
  La chute est montrée en temps réel. Le jalon est gradué tous les 20 cm.
  Avec --astre terre : pesanteur de 9,81 m/s², le marteau tombe en 0,57 s.
CE QUI EST ARRANGÉ
  Sur la Terre, la plume suit un modèle simple : l'air la freine et sa vitesse plafonne à
  0,8 m/s. Une vraie plume tournoie et dérive. Rien ne rebondit. La remontée, à la fin,
  sert seulement à refermer la boucle.

    blender --background --python 06_marteau_et_plume.py -- --animation
    blender --background --python 06_marteau_et_plume.py -- --astre terre --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ECHELLE = 2.5                  # 1 mètre = 2,5 unités de Blender
HAUTEUR = 1.6                  # la hauteur du lâcher, en mètres
ATTENTE = 0.5                  # en secondes : on regarde, puis il lâche
REMONTEE = 0.6                 # en secondes : la fin de la boucle


def options(lecteur):
    lecteur.add_argument("--astre", choices=("lune", "terre"), default="lune")


def la_plume():
    """Une plume debout, face à nous : une tige fine (le rachis) et une lame en amande.
    Son point le plus bas est à la hauteur 0."""
    demi_long, demi_haut, n = 0.38, 0.1, 24
    bord = [(demi_long * math.cos(2 * math.pi * i / n), demi_haut * math.sin(2 * math.pi * i / n) + demi_haut)
            for i in range(n)]
    sommets, faces = [], []
    for y, sens in ((-0.004, 1), (0.004, -1)):                 # une face devant, une face derrière
        d = len(sommets)
        sommets.append((0.0, y, demi_haut))
        sommets += [(x, y, z) for x, z in bord]
        for i in range(n):
            j = (i + 1) % n
            faces.append((d, d + 1 + i, d + 1 + j) if sens == 1 else (d, d + 1 + j, d + 1 + i))
    rachis = geo.cylindre((-demi_long - 0.12, 0.0, demi_haut), (demi_long, 0.0, demi_haut), 0.012, cotes=8)
    return geo.fusion((sommets, faces), rachis)


def le_marteau():
    """Un marteau tenu par le manche, la tête en bas. Son point le plus bas est à la hauteur 0."""
    return geo.fusion(geo.pave((0.0, 0.0, 0.07), (0.34, 0.12, 0.14)),
                      geo.cylindre((0.0, 0.0, 0.14), (0.0, 0.0, 0.85), 0.04))


def construire(opts):
    e = ECHELLE
    astre = getattr(opts, "astre", "lune")
    k = getattr(opts, "lumiere", 1.0)
    g = physique.G_LUNE if astre == "lune" else physique.G_TERRE
    haut = HAUTEUR * e

    if astre == "lune":
        # Un sol gris jusqu'à l'horizon, un ciel noir, un soleil dur et bas : pas d'air,
        # donc pas de lumière qui vient du ciel.
        atelier.decor(fond=150.0, largeur=400.0, hauteur=0.5, rayon=0.4, couleur="#9a9690")
        atelier.soleil("soleil", (-0.7, -0.5, 0.45), 3.0 * k, flou=0.6)
        atelier.soleil("reflet_du_sol", (0.5, -0.8, 0.2), 0.25 * k, ombre=False)
        atelier.ciel(0.0, "#000000")
        images = 78                                            # 3,25 s
    else:
        atelier.decor()
        atelier.eclairage(opts)
        images = 89                                            # 3,7 s : la plume est lente
    duree = images / 24.0
    atelier.camera(centre=(0.0, 0.0, haut / 2 + 0.35), largeur=4.6, hauteur=haut + 1.3,
                   direction=(0.12, -1.0, 0.1))

    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    blanc = atelier.matiere("blanc", atelier.BLANC, rugosite=0.7)
    rouge = atelier.matiere("rouge", atelier.ROUGE, rugosite=0.6)
    plumage = atelier.matiere("plume", "#8a6a4a", rugosite=0.9)

    # Le jalon : un piquet rayé, une bande tous les 20 cm.
    bandes = {0: [], 1: []}
    for n in range(9):
        bas = n * 0.2 * e
        bandes[n % 2].append(geo.cylindre((0.0, 0.5, bas), (0.0, 0.5, bas + 0.2 * e), 0.05))
    atelier.objet("jalon_rouge", geo.fusion(*bandes[0]), rouge)
    atelier.objet("jalon_blanc", geo.fusion(*bandes[1]), blanc)

    marteau = atelier.objet("marteau", le_marteau(), acier)
    plume = atelier.objet("plume", la_plume(), plumage)

    def hauteur_du_marteau(t):
        return physique.chute_libre(HAUTEUR, g, t)

    def hauteur_de_la_plume(t):
        if astre == "lune":
            return physique.chute_libre(HAUTEUR, g, t)         # pas d'air : la même loi
        return physique.chute_freinee(HAUTEUR, g, 0.8, t)

    def poser(u):
        t = u * duree                                           # le temps, en secondes
        for chose, loi, x in ((marteau, hauteur_du_marteau, -0.9), (plume, hauteur_de_la_plume, 0.9)):
            if t < ATTENTE:
                h = HAUTEUR
            elif t < duree - REMONTEE:
                h = loi(t - ATTENTE)
            else:
                h = HAUTEUR * physique.douceur((t - (duree - REMONTEE)) / REMONTEE)
            atelier.deplacer(chose, (x, 0.0, h * e))

    nom = None if astre == "lune" else "06_marteau_et_plume_terre"
    return atelier.Figure(poser, images=images, instant=0.38, nom=nom)


if __name__ == "__main__":
    atelier.lancer("06_marteau_et_plume", construire, __doc__, options)
