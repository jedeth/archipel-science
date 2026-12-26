"""
17 · LE PLAN INCLINÉ
====================
Pour la carte : « La pente qui ralentit le temps » (île Chute, étape 5).

Une bille roule sur une planche en pente douce. Des marques dorées sont posées là où elle
passe toutes les demi-secondes : à 10, 40, 90 et 160 cm du départ. Les distances font
1, 4, 9, 16 : comme les carrés de 1, 2, 3, 4. L'image fixe montre la bille arrivée à la
dernière marque, et, en pâle, ses places aux instants d'avant.

CE QUI EST EXACT
  Une bille pleine qui roule sans glisser descend avec a = 5/7 g sin θ. La pente vaut
  6,56° : a = 0,8 m/s², donc d = ½ a t² donne 10, 40, 90 et 160 cm à 0,5, 1, 1,5 et 2 s.
  Les écarts entre deux marques font 10, 30, 50, 70 cm : les nombres impairs (Galilée,
  1638). La bille tourne exactement de ce qu'elle roule. Le mouvement est en temps réel.
CE QUI EST ARRANGÉ
  La bille s'arrête net contre la butée, et la remontée, à la fin, sert seulement à refermer
  la boucle. Les billes pâles ne sont là que pour garder les places. La planche de Galilée
  mesurait une douzaine de coudées (environ 6 m) ; celle-ci fait 1,85 m.

    blender --background --python 17_plan_incline.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ECHELLE = 2.5                  # 1 mètre = 2,5 unités de Blender
A = 0.8                        # l'accélération de la bille, en m/s²
PAS = 0.5                      # une marque toutes les demi-secondes
MARQUES = 4                    # 10, 40, 90, 160 cm
RAYON = 0.11                   # la bille, en unités de Blender (4,4 cm)
LARGEUR = 0.55                 # la planche, en unités
EPAISSEUR = 0.1
DEBUT, FIN = -0.12, 1.73       # la planche, en mètres le long de la pente (0 : le départ)
X0, Z0 = -2.05, 0.95           # le départ, sur le dessus de la planche
ATTENTE, ROULE, ARRET, RETOUR = 0.4, PAS * MARQUES, 1.0, 0.6       # les temps de la boucle, en s
IMAGES = 96                    # 4 s


def construire(opts):
    e = ECHELLE
    angle = physique.angle_pour_acceleration(A)
    pente = (math.cos(angle), 0.0, -math.sin(angle))           # vers le bas de la planche
    normale = (math.sin(angle), 0.0, math.cos(angle))          # perpendiculaire au dessus

    def sur_la_planche(s, hauteur=0.0, y=0.0):
        """Le point à s mètres du départ, le long du dessus de la planche."""
        p = geo.plus((X0, 0.0, Z0), geo.fois(pente, s * e))
        return geo.plus(geo.plus(p, geo.fois(normale, hauteur)), (0.0, y, 0.0))

    def couche(forme, s):
        """Une forme dessinée à plat, inclinée comme la planche et posée à s mètres."""
        return geo.deplace(geo.tourne(forme, "y", angle), sur_la_planche(s))

    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    milieu = sur_la_planche((DEBUT + FIN) / 2)
    atelier.camera(centre=(milieu[0], 0.0, milieu[2] * 0.92), largeur=5.6, hauteur=2.1,
                   direction=(-0.12, -1.0, 0.42))

    bois = atelier.matiere("planche", atelier.BOIS, rugosite=0.7)
    pieds = atelier.matiere("pieds", "#8f6038", rugosite=0.8)
    dore = atelier.matiere("marques", atelier.OR, rugosite=0.35, metal=0.6)
    encre = atelier.matiere("depart", atelier.ENCRE, rugosite=0.6)
    rouge = atelier.matiere("bille", atelier.ROUGE, rugosite=0.35)
    blanc = atelier.matiere("bande", atelier.BLANC, rugosite=0.5)
    pale = atelier.matiere("fantome", atelier.ROUGE, rugosite=0.5, alpha=0.3, ombre=False)

    # La planche, ses deux pieds, la butée.
    longueur = (FIN - DEBUT) * e
    planche = geo.pave(((DEBUT + FIN) / 2 * e, 0.0, -EPAISSEUR / 2), (longueur, LARGEUR, EPAISSEUR))
    atelier.objet("planche", geo.deplace(geo.tourne(planche, "y", angle), (X0, 0.0, Z0)), bois)
    jambes = []
    for s in (0.0, FIN - 0.12):
        x, _, z = sur_la_planche(s, -EPAISSEUR)
        jambes.append(geo.pave((x, 0.0, z / 2), (0.16, LARGEUR * 0.8, z)))
    atelier.objet("pieds", geo.fusion(*jambes), pieds)
    butee = MARQUES ** 2 * A * PAS ** 2 / 2 + RAYON / e        # le bord de la bille à l'arrêt
    atelier.objet("butee", couche(geo.pave((0.05, 0.0, 0.07), (0.1, LARGEUR, 0.14)), butee), pieds)

    # Le départ (un trait sombre) et les quatre marques dorées, aux places exactes.
    atelier.objet("trait_du_depart", couche(geo.pave((0.0, 0.0, 0.006), (0.025, LARGEUR * 1.02, 0.012)), 0.0), encre)
    places = [physique.distance_roulee(A, PAS * k) for k in range(MARQUES + 1)]     # 0 ; 0,1 ; 0,4 ; 0,9 ; 1,6 m
    atelier.objet("marques", geo.fusion(*(
        couche(geo.pave((0.0, 0.0, 0.01), (0.03, LARGEUR * 1.04, 0.02)), s) for s in places[1:])), dore)
    atelier.legende("le départ", sur_la_planche(0.0, 2 * RAYON + 0.28))
    for k, s in enumerate(places[1:], start=1):
        atelier.legende(str(k * k), sur_la_planche(s, y=-LARGEUR / 2 - 0.3))

    # La bille : rouge, avec une bande blanche pour qu'on la voie tourner. Les billes pâles.
    bille = atelier.vide("bille")
    atelier.objet("boule", geo.sphere(RAYON, meridiens=48, paralleles=24), rouge, parent=bille)
    cercle = [(0.0, RAYON * 1.003 * math.cos(2 * math.pi * i / 64), RAYON * 1.003 * math.sin(2 * math.pi * i / 64))
              for i in range(64)]
    atelier.objet("bande", geo.tube(cercle, 0.012, cotes=6, ferme=True, normale=(1.0, 0.0, 0.0)), blanc, parent=bille)
    fantomes = []
    for k, s in enumerate(places[:-1]):
        f = atelier.objet(f"fantome_{k}", geo.sphere(RAYON * 0.98, sur_la_planche(s, RAYON)), pale)
        fantomes.append((f, PAS * k))

    duree = IMAGES / 24.0

    def ou_est_la_bille(t):
        """Rend (s en mètres, temps de roulement depuis le départ, ou None après l'arrêt)."""
        if t < ATTENTE:
            return 0.0, -1.0
        if t < ATTENTE + ROULE:
            return physique.distance_roulee(A, t - ATTENTE), t - ATTENTE
        fin = places[-1]
        if t < ATTENTE + ROULE + ARRET:
            return fin, ROULE
        retour = physique.douceur((t - ATTENTE - ROULE - ARRET) / RETOUR)
        return fin * (1 - retour), None

    def poser(u):
        t = u * duree
        s, roule = ou_est_la_bille(t)
        atelier.deplacer(bille, sur_la_planche(s, RAYON))
        bille.rotation_euler = (0.0, s * e / RAYON + angle, 0.0)   # elle tourne de ce qu'elle roule
        for f, quand in fantomes:
            # Une bille pâle reste là où la bille est passée à son instant, jusqu'au retour.
            atelier.montrer(f, roule is not None and roule > quand + 1e-9)

    instant = (ATTENTE + ROULE + 0.5 * ARRET) / duree            # arrivée à la dernière marque
    return atelier.Figure(poser, images=IMAGES, instant=instant)


if __name__ == "__main__":
    atelier.lancer("17_plan_incline", construire, __doc__)
