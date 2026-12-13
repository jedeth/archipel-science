"""
13 · LE CÔNE COUPÉ
==================
Pour la carte : « Le cône coupé » (maths, étape m4).

Deux cônes de verre, pointe contre pointe. Un plan rouge les coupe. À plat, la coupe est
un cercle. Le plan penche : le cercle s'allonge en ellipse. Quand le plan est aussi
penché que le bord du cône, l'ellipse s'ouvre : c'est une parabole. S'il penche encore,
il attrape le cône du bas : c'est une hyperbole, en deux branches.

CE QUI EST EXACT
  La courbe dorée est calculée, point par point, comme l'intersection du plan et du cône.
  La parabole apparaît exactement quand le plan est parallèle au bord du cône : ici à
  55,0° de l'horizontale. Ces quatre courbes sont aussi les trajectoires des astres : les
  planètes suivent des ellipses, certaines comètes des hyperboles.
CE QUI EST ARRANGÉ
  Le vrai cône est infini : on n'en voit qu'un morceau, la parabole et l'hyperbole sont
  donc coupées net au bord du verre.

    blender --background --python 13_cone_coupe.py -- --animation
    blender --background --python 13_cone_coupe.py -- --coupe ellipse
    Les coupes : cercle, ellipse, parabole, hyperbole.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

EVASEMENT = 0.7                # à la hauteur z au-dessus de la pointe, le rayon du cône vaut 0,7 z
HAUTEUR = 2.2                  # la hauteur de chaque cône
Z0 = 0.8                       # le plan passe toujours par ce point du cône du haut, devant nous
LIMITE = math.degrees(math.atan(1 / EVASEMENT))               # l'angle de la parabole : 55,0°
COUPES = {"cercle": 0.0, "ellipse": 30.0, "parabole": LIMITE, "hyperbole": 80.0}

# Le déroulé de la boucle : (instant, angle du plan). Entre deux, le plan tourne en douceur.
ETAPES = [(0.0, 0.0), (0.08, 0.0), (0.18, 30.0), (0.26, 30.0), (0.36, LIMITE), (0.46, LIMITE),
          (0.56, 80.0), (0.66, 80.0), (0.92, 0.0), (1.0, 0.0)]


def options(lecteur):
    lecteur.add_argument("--coupe", choices=sorted(COUPES), default=None,
                         help="une image d'une seule coupe, au lieu de la boucle entière")


def angle_du_plan(u):
    for (u0, a0), (u1, a1) in zip(ETAPES, ETAPES[1:]):
        if u <= u1:
            return a0 + (a1 - a0) * physique.douceur((u - u0) / (u1 - u0))
    return 0.0


def dans_la_scene(point):
    """Le calcul est fait avec la pointe du cône à l'origine et le plan qui penche vers la
    droite. Dans la scène, la pointe est en l'air et le plan penche vers le fond."""
    x, y, z = point
    return (-y, x, z + HAUTEUR)


def construire(opts):
    atelier.cadre(opts, 1000, 1200)
    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, HAUTEUR), largeur=4.9, hauteur=5.8, direction=(0.35, -1.0, 0.45))

    verre = atelier.matiere("verre", "#cfdfee", rugosite=0.1, alpha=0.25, ombre=False)
    rouge = atelier.matiere("plan", atelier.ROUGE, rugosite=0.4, alpha=0.35, ombre=False)
    dore = atelier.matiere("courbe", atelier.OR, rugosite=0.3, lumiere=0.6)
    large = EVASEMENT * HAUTEUR
    atelier.objet("cone_du_bas", geo.cone((0.0, 0.0, 0.0), (0.0, 0.0, HAUTEUR), large, cotes=96, bouchon=False), verre)
    atelier.objet("cone_du_haut", geo.cone((0.0, 0.0, 2 * HAUTEUR), (0.0, 0.0, HAUTEUR), large, cotes=96, bouchon=False), verre)
    plan = atelier.objet("plan", geo.pave((0.0, 0.0, 1.0), (1.0, 1.0, 0.01)), rouge)
    courbe = atelier.objet("courbe", geo.sphere(0.05), dore)
    finesse = 180 if getattr(opts, "essai", False) else 720

    def poser_a(angle):
        pente = math.tan(math.radians(angle))
        morceaux = physique.section_du_cone(EVASEMENT, Z0, pente, HAUTEUR, finesse)
        atelier.remplacer(courbe, geo.fusion(*(
            geo.tube([dans_la_scene(p) for p in points], 0.035, cotes=8, ferme=ferme, normale=(0.0, -pente, 1.0))
            for points, ferme in morceaux)))
        # Le plan : un rectangle qui s'arrête un peu au-delà du verre.
        def hauteur(y):                                        # la hauteur du plan à la profondeur y
            return Z0 + pente * (y + EVASEMENT * Z0)
        devant, fond = -HAUTEUR, HAUTEUR
        if pente > 1e-9:
            devant = max(devant, (-HAUTEUR - 0.3 - Z0) / pente - EVASEMENT * Z0)
            fond = min(fond, (HAUTEUR + 0.3 - Z0) / pente - EVASEMENT * Z0)
        coins = [(-1.8, devant, hauteur(devant) + HAUTEUR), (1.8, devant, hauteur(devant) + HAUTEUR),
                 (1.8, fond, hauteur(fond) + HAUTEUR), (-1.8, fond, hauteur(fond) + HAUTEUR)]
        atelier.remplacer(plan, (coins, [(0, 1, 2, 3)]))

    coupe = getattr(opts, "coupe", None)
    if coupe:
        poser_a(COUPES[coupe])
        return atelier.Figure(None, nom=f"13_cone_coupe_{coupe}")
    return atelier.Figure(lambda u: poser_a(angle_du_plan(u)), images=192, instant=0.22)


if __name__ == "__main__":
    atelier.lancer("13_cone_coupe", construire, __doc__, options)
