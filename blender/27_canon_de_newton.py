"""
27 · LE CANON DE NEWTON
=======================
Pour la carte : « Le canon sur la montagne » (île Ciel, étape 5).

Une très haute montagne sur la Terre, un canon à son sommet, qui tire à l'horizontale. Le
premier boulet, lent, retombe tout près ; le deuxième, plus rapide, va plus loin ; le
troisième, lancé à la vitesse d'orbite, tombe sans jamais toucher le sol : la Terre
s'arrondit sous lui aussi vite qu'il tombe. Il fait le tour et revient au canon. Chaque
boulet laisse sa trace.

CE QUI EST EXACT
  Les trois trajectoires sont calculées : la seule force est l'attraction de la Terre,
  en 1/r² (voir commun/physique.py, tir_du_canon). Le troisième est lancé à la vitesse de
  l'orbite circulaire à la hauteur du canon (environ 8 km/s au ras du sol) ; les deux
  premiers à 70 % et 90 % de cette vitesse. Les trois boulets volent à la même échelle de
  temps : un tour complet, environ 1 h 30 en vrai, dure ici 4 s.
CE QUI EST ARRANGÉ
  La montagne est immense : un dixième du rayon de la Terre, soit 640 km (l'Everest fait
  9 km). Il n'y a pas d'air pour freiner les boulets. C'est l'expérience de pensée de
  Newton (1687) : aucun canon ne tire à 8 km/s.

    blender --background --python 27_canon_de_newton.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique, terre

R = 1.25                       # le rayon de la Terre, en unités de Blender
H = 1.1                        # la hauteur du canon, en rayons de la Terre (depuis le centre)
CENTRE = (0.0, 0.0, 1.55)
VITESSES = (0.7, 0.9, 1.0)   # en part de la vitesse d'orbite
TOUR = 4.0                     # la durée d'un tour, en secondes de la boucle
PAUSE = 0.4
IMAGES = 168                   # 7 s


def construire(opts):
    atelier.eclairage(opts)
    atelier.camera(centre=geo.plus(CENTRE, (0.0, 0.0, 0.05)), largeur=3.4, hauteur=3.3, direction=(0.0, -1.0, 0.12))

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    globe = atelier.globe("terre", R, atelier.matiere_globe("terre", carte), CENTRE)
    # La longitude 15° E tournée vers nous (−y), puis l'Europe (45° N) amenée au sommet : la
    # montagne est posée sur l'Europe, l'Afrique en dessous.
    globe.rotation_mode = "ZYX"
    globe.rotation_euler = (math.radians(-45), 0.0, math.radians(-105))

    roche = atelier.matiere("montagne", "#9b8f80", rugosite=0.9)
    neige = atelier.matiere("neige", "#f4f6f8", rugosite=0.7)
    fonte = atelier.matiere("canon", "#3a3f47", rugosite=0.4, metal=0.7)
    couleurs = ("#e8562f", "#f2a93b", atelier.OR)
    traces_mat = [atelier.matiere(f"trace_{k}", c, rugosite=0.5, lumiere=0.8) for k, c in enumerate(couleurs)]
    boulets_mat = atelier.matiere("boulets", "#2b2e35", rugosite=0.4, metal=0.6)

    # La montagne, au sommet du globe, et le canon tourné vers la droite (+x).
    sommet = geo.plus(CENTRE, (0.0, 0.0, H * R))
    atelier.objet("montagne", geo.cone(geo.plus(CENTRE, (0.0, 0.0, R * 0.9)), geo.plus(sommet, (0.0, 0.0, -0.035)), 0.34, cotes=48), roche)
    atelier.objet("neige", geo.cone(geo.plus(sommet, (0.0, 0.0, -0.075)), geo.plus(sommet, (0.0, 0.0, -0.035)), 0.06, cotes=48), neige)
    atelier.objet("canon", geo.fusion(geo.cylindre(geo.plus(sommet, (-0.03, 0.0, 0.02)), geo.plus(sommet, (0.12, 0.0, 0.02)), 0.022, cotes=16),
                                      geo.sphere(0.03, geo.plus(sommet, (-0.03, 0.0, 0.0)))), fonte)

    # Les trois tirs : les points calculés, convertis en unités de Blender.
    v_orbite = physique.vitesse_en_orbite(H)
    periode = 2 * math.pi * H ** 1.5
    tirs = []
    for k in VITESSES:
        points = physique.tir_du_canon(H, k * v_orbite, pas=0.004)
        tirs.append([(t / periode * TOUR, geo.plus(CENTRE, (x * R, 0.0, z * R))) for t, x, z in points])
    # Les départs, l'un après l'autre.
    departs, t = [], 0.0
    for tir in tirs:
        departs.append(t)
        t += tir[-1][0] + PAUSE
    duree = IMAGES / 24.0

    traces = [atelier.objet(f"trace_{k}", geo.cylindre((0, 0, 0), (0, 0, 0.01), 0.01), traces_mat[k]) for k in range(3)]
    boulets = [atelier.objet(f"boulet_{k}", geo.sphere(0.028), boulets_mat) for k in range(3)]

    def poser(u):
        t = u * duree
        for k, tir in enumerate(tirs):
            vol = t - departs[k]
            if vol <= 0 or t > duree - PAUSE:                    # à la fin, tout s'efface : la boucle repart
                atelier.montrer(traces[k], False)
                atelier.montrer(boulets[k], False)
                continue
            n = sum(1 for tp, _ in tir if tp <= vol)
            n = max(2, min(n, len(tir)))
            chemin = [p for _, p in tir[:n]][::3] + [tir[n - 1][1]]
            # La trace : sans points en double, sinon le tube ne sait pas s'orienter.
            propre = [chemin[0]] + [p for a, p in zip(chemin, chemin[1:]) if geo.distance(a, p) > 1e-6]
            atelier.montrer(traces[k], len(propre) >= 2)
            if len(propre) >= 2:
                atelier.remplacer(traces[k], geo.tube(propre, 0.009, cotes=6))
            atelier.montrer(boulets[k], True)
            atelier.deplacer(boulets[k], tir[n - 1][1])

    atelier.legende("le canon, sur une montagne de 640 km", geo.plus(sommet, (-0.25, 0.0, 0.18)))
    atelier.legende("trop lent : il retombe", geo.plus(tirs[0][-1][1], (0.15, 0.0, 0.18)))
    atelier.legende("plus vite : plus loin", geo.plus(tirs[1][-1][1], (0.3, 0.0, 0.0)))
    atelier.legende("8 km/s : il fait le tour", geo.plus(CENTRE, (0.0, 0.0, -H * R - 0.2)))
    instant = (departs[2] + 0.78 * tirs[2][-1][0]) / duree
    return atelier.Figure(poser, images=IMAGES, instant=instant)


if __name__ == "__main__":
    atelier.lancer("27_canon_de_newton", construire, __doc__)
