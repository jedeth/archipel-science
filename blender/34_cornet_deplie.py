"""
34 · LE CORNET QUI SE DÉROULE
=============================
Pour la carte : « Le cornet déplié » (île Maquette, étape 4).

À gauche, un cône (un cornet) se déroule sur la table : sa surface devient une part de
disque, et sa base, un disque qui vient toucher l'arc. À droite, une pyramide abat ses
quatre triangles autour de sa base carrée. Puis tout se replie.

CE QUI EST EXACT
  Le cône se déroule sans s'étirer ni se froisser : à chaque instant, la même part de disque
  est enroulée en un cône de plus en plus ouvert, jusqu'à être à plat. Cette part a pour
  rayon la longueur du côté du cône (1,34 pour un rayon de 0,6 et une hauteur de 1,2) et
  son arc a la longueur du tour de la base, 2 × π × r : 161° de disque. Les triangles de la
  pyramide tournent autour des côtés de la base et se referment en un seul sommet.
CE QUI EST ARRANGÉ
  Le disque de la base glisse jusqu'à sa place dans le patron ; dans un vrai patron, il
  tient à l'arc par un seul point.

    blender --background --python 34_cornet_deplie.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

R, H = 0.6, 1.2                # le cône
L = math.hypot(R, H)           # le côté du cône, rayon de la part de disque
THETA = 2 * math.pi * R / L    # l'angle de la part de disque (son arc vaut 2πR)
X_CONE = -1.25
A, HP = 0.55, 1.0              # la demi-base et la hauteur de la pyramide
X_PYRAMIDE = 1.55
IMAGES = 96


def cone_enroule(p):
    """Le cône déroulé de p (voir geometrie.cone_deroule), posé à sa place sur la table."""
    return geo.deplace(geo.cone_deroule(R, H, p), (X_CONE, 0.0, 0.004))


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.15, -0.55, 0.45), largeur=5.0, hauteur=2.7, direction=(0.12, -1.0, 1.0))

    papier = atelier.matiere("papier_du_cone", "#e9b949", rugosite=0.7)
    disque = atelier.matiere("base_du_cone", "#d99a2b", rugosite=0.7)
    carton = atelier.matiere("pyramide", "#6fa8dc", rugosite=0.7)
    base_p = atelier.matiere("base_pyramide", "#4f86c0", rugosite=0.7)
    dore = atelier.matiere("arc", atelier.ROUGE, rugosite=0.4, lumiere=0.3)

    cone = atelier.objet("cone", cone_enroule(0.0), papier)
    base = atelier.objet("base_du_cone", geo.cylindre((0, 0, 0), (0, 0, 0.012), R, cotes=96), disque)
    arc = atelier.objet("arc", geo.cylindre((0, 0, 0), (0, 0, 0.01), 0.01), dore)

    # La pyramide : sa base, et quatre triangles accrochés chacun à un côté.
    atelier.objet("base_pyramide", geo.pave((X_PYRAMIDE, 0.0, 0.006), (2 * A, 2 * A, 0.012)), base_p)
    hauteur_triangle = math.hypot(A, HP)
    inclinaison = math.atan2(HP, A)
    charnieres = []
    for k in range(4):
        tour = atelier.vide(f"cote_{k}", (X_PYRAMIDE, 0.0, 0.012))
        tour.rotation_euler = (0.0, 0.0, k * math.pi / 2)
        charniere = atelier.vide(f"charniere_{k}", (0.0, -A, 0.0), parent=tour)
        triangle = ([(-A, 0.0, 0.0), (A, 0.0, 0.0), (0.0, -hauteur_triangle, 0.0)], [(0, 1, 2)])                         # une seule face : Blender la peint des deux côtés
        atelier.objet(f"triangle_{k}", triangle, carton, parent=charniere)
        charnieres.append(charniere)

    def poser(u):
        if u < 0.1:
            p = 0.0
        elif u < 0.42:
            p = physique.douceur((u - 0.1) / 0.32)
        elif u < 0.68:
            p = 1.0
        else:
            p = 1 - physique.douceur((u - 0.68) / 0.27)
        atelier.remplacer(cone, cone_enroule(p))
        # Le bord du cône (l'arc de la part de disque), en rouge : il garde sa longueur, 2πR.
        sommets, _ = cone_enroule(p)
        bord = sommets[-73:]
        atelier.remplacer(arc, geo.tube([geo.plus(q, (0.0, 0.0, 0.006)) for q in bord], 0.012, cotes=6))
        # La base glisse de sous le cône jusqu'à toucher le milieu de l'arc.
        fin = (X_CONE, -(L + R + 0.02), 0.0)
        atelier.deplacer(base, geo.entre((X_CONE, 0.0, 0.0), fin, p))
        for charniere in charnieres:
            atelier.tourner(charniere, -(math.pi - inclinaison) * (1 - p), "x")

    atelier.legende("l'arc : 2 × π × r", (X_CONE + 0.8, -1.45, 0.05))
    atelier.legende("la base", (X_CONE - 0.75, -(L + R) - 0.35, 0.05))
    atelier.legende("la pyramide dépliée", (X_PYRAMIDE, 1.1, 0.05))
    return atelier.Figure(poser, images=IMAGES, instant=0.25)


if __name__ == "__main__":
    atelier.lancer("34_cornet_deplie", construire, __doc__)
