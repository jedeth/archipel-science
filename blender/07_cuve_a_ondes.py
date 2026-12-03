"""
07 · LA CUVE À ONDES
====================
Pour la carte : « Deux ondes au même endroit » (île Vagues, étape 5).

Deux pointes battent ensemble à la surface de l'eau. Chacune fait ses ronds. Là où deux
crêtes arrivent ensemble, l'eau monte deux fois plus. Là où une crête rencontre un creux,
l'eau ne bouge pas : on voit des couloirs d'eau calme qui partent en éventail.

CE QUI EST EXACT
  La hauteur de l'eau est la somme des deux ondes, calculée en chaque point de la surface
  (voir hauteur_de_l_eau dans commun/physique.py). Les couloirs calmes sont là où un
  trajet est plus long que l'autre d'une demi-longueur d'onde, ou de trois, ou de cinq.
  Les ronds s'affaiblissent en s'éloignant comme dans une vraie cuve.
CE QUI EST ARRANGÉ
  La hauteur des vagues est exagérée pour qu'on la voie. Les bords n'ont aucun écho : dans
  une vraie cuve on les garnit de mousse pour cela. Une lampe rasante, posée derrière la
  cuve, éclaire le flanc de chaque vague : c'est elle qui fait voir le relief.

    blender --background --python 07_cuve_a_ondes.py -- --animation
    blender --background --python 07_cuve_a_ondes.py -- --sources 1          (une seule pointe)
    blender --background --python 07_cuve_a_ondes.py -- --dephasage 180      (à contretemps)
    blender --background --python 07_cuve_a_ondes.py -- --ecart 3 --longueur 0.5
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

NIVEAU = 0.6                   # la hauteur de l'eau au repos
AMPLITUDE = 0.09               # la hauteur d'une vague près de la pointe
LARGE, PROFOND = 4.0, 3.0      # la cuve va de −4 à 4 en x, de −3 à 3 en y
CARREAUX = (200, 150)          # la finesse de la surface : plus il y en a, plus c'est lisse


def options(lecteur):
    lecteur.add_argument("--sources", type=int, choices=(1, 2), default=2)
    lecteur.add_argument("--dephasage", type=float, default=0.0,
                         help="le retard de la seconde pointe, en degrés (180 : à contretemps)")
    lecteur.add_argument("--ecart", type=float, default=2.0, help="la distance entre les deux pointes")
    lecteur.add_argument("--longueur", type=float, default=0.7, help="la longueur d'onde")


def construire(opts):
    nombre = getattr(opts, "sources", 2)
    dephasage = math.radians(getattr(opts, "dephasage", 0.0))
    ecart = getattr(opts, "ecart", 2.0)
    longueur = max(0.2, getattr(opts, "longueur", 0.7))
    if nombre == 1:
        sources = [(0.0, -1.5, 0.0)]
    else:
        sources = [(-ecart / 2, -1.5, 0.0), (ecart / 2, -1.5, dephasage)]

    # Un sol sans mur : la lampe rasante est derrière la cuve, et un mur au fond mettrait
    # toute la scène à l'ombre. C'est ce qui rendait l'eau terne et le sol gris.
    atelier.decor(mur=False)
    # La lampe du dessus fait les ombres. La lampe rasante, basse, derrière à gauche et sans
    # ombre, accroche le flanc des vagues tourné vers elle et laisse l'autre flanc sombre.
    atelier.eclairage(opts, principale=1.0, appoint=0.0)
    atelier.soleil("lampe_rasante", (-0.5, 0.8, 0.3), 4.0 * getattr(opts, "lumiere", 1.0), ombre=False)
    atelier.camera(centre=(0.0, 0.0, NIVEAU), largeur=10.6, hauteur=6.6, direction=(0.0, -0.8, 1.0))

    eau = atelier.matiere("eau", atelier.EAU, rugosite=0.35)       # plus lisse, les reflets font des griffures
    bord = atelier.matiere("bord", atelier.ENCRE, rugosite=0.5)
    # La barre et les pointes ne font pas d'ombre : un trait sombre en travers de l'eau
    # se lirait comme une vague de plus.
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0, ombre=False)
    potence = atelier.matiere("potence", atelier.ENCRE, rugosite=0.5, ombre=False)

    # La cuve : un fond et quatre parois.
    e = 0.12
    atelier.objet("cuve", geo.fusion(
        geo.pave((0.0, 0.0, 0.1), (2 * LARGE + 2 * e, 2 * PROFOND + 2 * e, 0.2)),
        geo.pave((-LARGE - e / 2, 0.0, 0.45), (e, 2 * PROFOND + 2 * e, 0.7)),
        geo.pave((LARGE + e / 2, 0.0, 0.45), (e, 2 * PROFOND + 2 * e, 0.7)),
        geo.pave((0.0, -PROFOND - e / 2, 0.45), (2 * LARGE, e, 0.7)),
        geo.pave((0.0, PROFOND + e / 2, 0.45), (2 * LARGE, e, 0.7))), bord)

    # La surface de l'eau : une nappe dont on déplace chaque point à chaque image.
    nx, ny = CARREAUX
    if getattr(opts, "essai", False):
        nx, ny = nx // 2, ny // 2
    plat, faces = geo.grille(nx, ny, -LARGE, LARGE, -PROFOND, PROFOND)
    surface = atelier.objet("eau", (plat, faces), eau)

    # Les pointes : une barre au-dessus de la cuve, et une tige par source.
    atelier.objet("barre", geo.fusion(
        geo.cylindre((-LARGE - 0.3, -1.5, 2.0), (LARGE + 0.3, -1.5, 2.0), 0.05),
        geo.cylindre((-LARGE - 0.3, -1.5, 0.0), (-LARGE - 0.3, -1.5, 2.0), 0.05),
        geo.cylindre((LARGE + 0.3, -1.5, 0.0), (LARGE + 0.3, -1.5, 2.0), 0.05)), potence)
    pointes = [atelier.objet(f"pointe_{n}", geo.fusion(geo.cylindre((0, 0, 0.05), (0, 0, 1.6), 0.03, cotes=12),
                                                        geo.sphere(0.07)), acier)
               for n in range(len(sources))]

    def poser(u):
        phase = 2 * math.pi * u                                # un battement par boucle
        atelier.onduler(surface, [
            (x, y, NIVEAU + physique.hauteur_de_l_eau(x, y, phase, sources, longueur, AMPLITUDE))
            for x, y, _ in plat])
        for pointe, (sx, sy, retard) in zip(pointes, sources):
            atelier.deplacer(pointe, (sx, sy, NIVEAU + AMPLITUDE * math.cos(phase - retard)))

    variantes = []
    if nombre == 1:
        variantes.append("une_source")
    if nombre == 2 and abs(math.degrees(dephasage)) > 0.5:
        variantes.append("contretemps")
    nom = "07_cuve_a_ondes_" + "_".join(variantes) if variantes else None
    return atelier.Figure(poser, images=36, instant=0.0, nom=nom)


if __name__ == "__main__":
    atelier.lancer("07_cuve_a_ondes", construire, __doc__, options)
