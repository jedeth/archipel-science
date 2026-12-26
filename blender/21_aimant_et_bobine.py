"""
21 · L'AIMANT ET LA BOBINE
==========================
Pour la carte : « Bouger pour allumer » (île Aimant, étape 8).

Un aimant droit va et vient dans une bobine de fil de cuivre, reliée à une petite lampe.
La lampe brille quand l'aimant bouge vite, au milieu de sa course, et s'éteint aux deux
bouts, là où il s'arrête pour repartir, même s'il est alors tout au fond de la bobine.
Une flèche dorée, au-dessus de l'aimant, montre sa vitesse.

CE QUI EST EXACT
  L'aimant fait un aller-retour régulier (x = A sin ωt). L'éclat de la lampe suit la
  vitesse de l'aimant, pas sa place : il est le plus fort au milieu de la course, nul aux
  deux bouts (voir commun/physique.py, eclat_de_la_lampe). Pareil à l'aller et au retour.
CE QUI EST ARRANGÉ
  L'éclat est pris proportionnel à la vitesse ; en vrai il dépend aussi de la place de
  l'aimant par rapport aux spires, et une lampe ne s'allume qu'au-dessus d'une tension
  seuil. La bobine n'a que quatorze spires, pour qu'on les voie. Le courant change de sens
  à chaque demi-course ; la lampe ne le montre pas.

    blender --background --python 21_aimant_et_bobine.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

Z = 0.55                       # la hauteur de l'axe de la bobine et de l'aimant
X_BOBINE = (0.15, 1.55)        # le début et la fin de la bobine
R_BOBINE, SPIRES = 0.42, 14
LONGUEUR, COTE = 1.3, 0.26     # l'aimant
X0, AMPLITUDE, PERIODE = -0.4, 0.85, 2.0
IMAGES = 48                    # une période, 2 s
LAMPE = (2.45, 0.35)           # la place de la lampe (x, y)


def enroulement(x1, x2, rayon, tours, par_tour=36):
    """Le fil d'une bobine, enroulé à rayon constant autour de l'axe x."""
    n = int(tours * par_tour)
    return [(x1 + (x2 - x1) * i / n, rayon * math.sin(2 * math.pi * tours * i / n),
             Z + rayon * math.cos(2 * math.pi * tours * i / n)) for i in range(n + 1)]


def construire(opts):
    atelier.decor(fond=5.0, sol=-0.1)                         # le sol au pied du socle
    atelier.eclairage(opts)
    atelier.camera(centre=(0.5, 0.1, 0.55), largeur=5.0, hauteur=2.1, direction=(0.12, -1.0, 0.5))

    cuivre = atelier.matiere("cuivre", "#c8774a", rugosite=0.3, metal=0.85)
    carton = atelier.matiere("carton", "#e7d9bd", rugosite=0.9)
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    rouge = atelier.matiere("nord", atelier.ROUGE, rugosite=0.4)
    bleu = atelier.matiere("sud", atelier.BLEU, rugosite=0.4)
    gaine = atelier.matiere("fils", "#3a3f47", rugosite=0.6)
    culot = atelier.matiere("culot", atelier.ACIER, rugosite=0.3, metal=0.9)
    verre = atelier.matiere("ampoule", "#fff1c2", rugosite=0.05, alpha=0.18, ombre=False, lumiere=0.001)
    filament = atelier.matiere("filament", "#ffcc66", rugosite=0.5, lumiere=0.001)
    dore = atelier.matiere("vitesse", atelier.OR, rugosite=0.4, lumiere=0.5)

    # Le socle, le tube de carton, la bobine, le rail où glisse l'aimant.
    atelier.objet("socle", geo.pave((0.35, 0.1, -0.05), (4.6, 1.6, 0.1)), bois)
    tube = geo.anneau_ouvert(R_BOBINE - 0.04, R_BOBINE - 0.08, X_BOBINE[0] - 0.08, X_BOBINE[1] + 0.08, 0.0, 2 * math.pi)
    tube = geo.deplace(geo.tourne(tube, "y", math.pi / 2), (0.0, 0.0, Z))     # son axe devient x
    atelier.objet("tube", tube, carton)
    fil = enroulement(X_BOBINE[0], X_BOBINE[1], R_BOBINE, SPIRES)
    atelier.objet("bobine", geo.tube(fil, 0.032, cotes=8), cuivre)
    atelier.objet("supports", geo.fusion(
        geo.pave((X_BOBINE[0] + 0.15, 0.0, (Z - R_BOBINE) / 2), (0.12, 0.5, Z - R_BOBINE)),
        geo.pave((X_BOBINE[1] - 0.15, 0.0, (Z - R_BOBINE) / 2), (0.12, 0.5, Z - R_BOBINE))), bois)
    z_rail = Z - COTE / 2 - 0.02
    atelier.objet("rail", geo.fusion(
        geo.pave((-0.75, 0.0, z_rail), (2.7, 0.18, 0.04)),
        geo.pave((-1.9, 0.0, z_rail / 2), (0.1, 0.18, z_rail))), bois)

    # La lampe, et les fils qui la relient aux deux bouts de la bobine.
    lx, ly = LAMPE
    atelier.objet("culot", geo.fusion(geo.cylindre((lx, ly, 0.0), (lx, ly, 0.12), 0.22),
                                      geo.cylindre((lx, ly, 0.12), (lx, ly, 0.3), 0.11)), culot)
    atelier.objet("ampoule", geo.sphere(0.24, (lx, ly, 0.5), meridiens=48, paralleles=24), verre)
    atelier.objet("filament", geo.tube([(lx - 0.07 + 0.14 * i / 40, ly, 0.5 + 0.025 * math.sin(i * 1.6)) for i in range(41)],
                                       0.008, cotes=5), filament)
    atelier.objet("fils", geo.fusion(
        geo.tube([fil[0], (X_BOBINE[0], 0.0, Z + R_BOBINE + 0.2), (X_BOBINE[0] + 0.5, 0.45, Z + R_BOBINE + 0.25),
                  (lx - 0.25, ly, 0.35), (lx - 0.1, ly, 0.2)], 0.018, cotes=6),
        geo.tube([fil[-1], (X_BOBINE[1] + 0.15, 0.0, Z + 0.3), (lx - 0.05, ly - 0.25, 0.3), (lx, ly - 0.1, 0.2)], 0.018, cotes=6)), gaine)
    ampoule = atelier.lampe_ponctuelle("lueur", (lx, ly, 0.5), 0.0)

    # L'aimant, et la flèche de sa vitesse.
    aimant = atelier.vide("aimant")
    atelier.objet("nord", geo.pave((LONGUEUR / 4, 0.0, 0.0), (LONGUEUR / 2, COTE, COTE)), rouge, parent=aimant)
    atelier.objet("sud", geo.pave((-LONGUEUR / 4, 0.0, 0.0), (LONGUEUR / 2, COTE, COTE)), bleu, parent=aimant)
    fleche = atelier.objet("fleche", geo.fusion(geo.cylindre((0, 0, 0), (0.8, 0, 0), 0.025),
                                                geo.cone((0.8, 0, 0), (1.0, 0, 0), 0.06)), dore)
    v_max = AMPLITUDE * 2 * math.pi / PERIODE

    def poser(u):
        x, v = physique.va_et_vient_sinus(AMPLITUDE, PERIODE, u * PERIODE)
        atelier.deplacer(aimant, (X0 + x, 0.0, Z))
        eclat = physique.eclat_de_la_lampe(v, v_max)
        atelier.briller(filament, 60.0 * eclat)
        atelier.briller(verre, 6.0 * eclat)
        ampoule.data.energy = 90.0 * eclat
        # La flèche : posée au-dessus de l'aimant, sa longueur suit la vitesse.
        k = abs(v) / v_max
        atelier.montrer(fleche, k > 0.08)
        atelier.deplacer(fleche, (X0 + x - 0.45 * k * (1 if v > 0 else -1), 0.0, Z + COTE / 2 + 0.25))
        fleche.scale = (k * (1 if v > 0 else -1), 1.0, 1.0)

    atelier.legende("l'aimant", aimant, (-0.55, -0.3, -0.35))
    atelier.legende("la bobine", ((X_BOBINE[0] + X_BOBINE[1]) / 2 + 0.2, 0.0, Z + R_BOBINE + 0.3))
    atelier.legende("la lampe", (lx, ly, 0.95))
    return atelier.Figure(poser, images=IMAGES, instant=0.0)


if __name__ == "__main__":
    atelier.lancer("21_aimant_et_bobine", construire, __doc__)
