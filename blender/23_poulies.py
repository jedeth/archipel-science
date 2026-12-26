"""
23 · LES POULIES
================
Pour la carte : « La corde et les poulies » (île Pousser, étape 8).

Deux montages sous la même poutre, deux charges pareilles. À gauche, une poulie fixe : on
tire la corde d'un mètre, la charge monte d'un mètre. À droite, une poulie fixe et une
poulie mobile : on tire la corde du même mètre, la charge ne monte que d'un demi-mètre,
mais il fallait tirer deux fois moins fort. Les charges pâles gardent leur place de départ.

CE QUI EST EXACT
  La corde ne s'allonge pas : à gauche, un brin porte la charge, elle monte autant qu'on
  tire ; à droite, deux brins la portent, elle monte de la moitié (voir commun/physique.py,
  montee_de_la_charge). Les deux poignées descendent exactement de la même longueur.
  Force × distance, le travail, est le même des deux côtés.
CE QUI EST ARRANGÉ
  On ne voit pas la force : seulement les distances. Les poulies tournent sans frotter,
  la corde ne pèse rien. Le relâchement, à la fin, sert à refermer la boucle.

    blender --background --python 23_poulies.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ZB = 3.2                       # le dessous de la poutre
RP = 0.16                      # le rayon des poulies
TIRE = 1.0                     # la longueur de corde tirée
X_GAUCHE = -1.35               # la poulie fixe de gauche
X_FIXE = 1.75                  # la poulie fixe de droite
X_MOBILE = X_FIXE - 2 * RP     # la poulie mobile, sous elle et un peu à gauche
Z_POULIE = ZB - 0.32           # le centre des poulies fixes
Z_CHARGE_G, Z_MOBILE, Z_POIGNEE = 1.35, 1.95, 1.85
IMAGES = 84
TIRER, TENIR = 0.5, 0.72       # la boucle : on tire jusqu'à 0,5, on tient jusqu'à 0,72, on relâche


def arc(centre, rayon, a1, a2, n=16):
    """Un arc de cercle dans le plan x-z (la corde qui épouse une poulie)."""
    return [(centre[0] + rayon * math.cos(a1 + (a2 - a1) * i / n), 0.0,
             centre[2] + rayon * math.sin(a1 + (a2 - a1) * i / n)) for i in range(n + 1)]


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.45, 0.0, 1.75), largeur=5.9, hauteur=3.4, direction=(0.1, -1.0, 0.18))

    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    corde = atelier.matiere("corde", "#c9b48a", rugosite=0.9)
    fonte = atelier.matiere("charge", "#59606b", rugosite=0.45, metal=0.6)
    pale = atelier.matiere("depart", "#59606b", rugosite=0.6, alpha=0.25, ombre=False)
    rouge = atelier.matiere("poignee", atelier.ROUGE, rugosite=0.5)
    dore = atelier.matiere("tirer", atelier.OR, rugosite=0.4, lumiere=0.5)

    # Le portique.
    atelier.objet("portique", geo.fusion(
        geo.pave((0.2, 0.0, ZB + 0.08), (5.4, 0.22, 0.16)),
        geo.pave((-2.4, 0.0, ZB / 2), (0.16, 0.2, ZB)), geo.pave((2.8, 0.0, ZB / 2), (0.16, 0.2, ZB)),
        geo.pave((-2.4, 0.0, 0.04), (0.7, 0.7, 0.08)), geo.pave((2.8, 0.0, 0.04), (0.7, 0.7, 0.08))), bois)

    def une_poulie(nom, centre):
        roue = atelier.vide(nom, centre)
        atelier.objet(nom + "_roue", geo.fusion(geo.cylindre((0.0, -0.05, 0.0), (0.0, 0.05, 0.0), RP, cotes=48),
                                                 geo.pave((0.0, 0.0, 0.0), (RP * 1.6, 0.11, 0.035))), acier, parent=roue)
        return roue

    # Les poulies fixes et leurs chapes.
    g = une_poulie("poulie_gauche", (X_GAUCHE, 0.0, Z_POULIE))
    f = une_poulie("poulie_fixe", (X_FIXE, 0.0, Z_POULIE))
    atelier.objet("chapes", geo.fusion(*(geo.cylindre((x, 0.0, ZB), (x, 0.0, Z_POULIE), 0.025) for x in (X_GAUCHE, X_FIXE)),
                                       geo.cylindre((X_MOBILE - RP, 0.0, ZB), (X_MOBILE - RP, 0.0, ZB - 0.08), 0.05)), acier)
    m = une_poulie("poulie_mobile", (X_MOBILE, 0.0, Z_MOBILE))

    def une_charge(nom, mat):
        return atelier.objet(nom, geo.fusion(geo.pave((0.0, 0.0, -0.25), (0.38, 0.3, 0.42)),
                                             geo.cylindre((0.0, 0.0, -0.04), (0.0, 0.0, 0.08), 0.03)), mat)

    charge_g, charge_d = une_charge("charge_gauche", fonte), une_charge("charge_droite", fonte)
    depart_g, depart_d = une_charge("depart_gauche", pale), une_charge("depart_droite", pale)
    atelier.deplacer(depart_g, (X_GAUCHE - RP, 0.0, Z_CHARGE_G))
    atelier.deplacer(depart_d, (X_MOBILE, 0.0, Z_MOBILE - RP - 0.25))
    poignees = [atelier.objet(f"poignee_{c}", geo.fusion(geo.cylindre((-0.14, 0.0, 0.0), (0.14, 0.0, 0.0), 0.045),
                                                         geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 0.06), 0.02)), rouge)
                for c in ("gauche", "droite")]
    fleches = [atelier.objet(f"fleche_{c}", geo.fusion(geo.cylindre((0, 0, 0.0), (0, 0, -0.35), 0.022),
                                                       geo.cone((0, 0, -0.35), (0, 0, -0.5), 0.055)), dore)
               for c in ("gauche", "droite")]
    cordes = atelier.objet("cordes", geo.cylindre((0, 0, 0), (0, 0, 1), 0.02), corde)

    def poser(u):
        if u < TIRER:
            tire = TIRE * physique.douceur(u / TIRER)
        elif u < TENIR:
            tire = TIRE
        else:
            tire = TIRE * (1 - physique.douceur((u - TENIR) / (1 - TENIR)))
        z_g = Z_CHARGE_G + physique.montee_de_la_charge(tire, 1)
        z_m = Z_MOBILE + physique.montee_de_la_charge(tire, 2)
        z_p = Z_POIGNEE - tire
        atelier.deplacer(charge_g, (X_GAUCHE - RP, 0.0, z_g))
        atelier.deplacer(m, (X_MOBILE, 0.0, z_m))
        atelier.deplacer(charge_d, (X_MOBILE, 0.0, z_m - RP - 0.25))
        for p, x in zip(poignees, (X_GAUCHE + RP, X_FIXE + RP)):
            atelier.deplacer(p, (x, 0.0, z_p))
        for fl, x in zip(fleches, (X_GAUCHE + RP + 0.28, X_FIXE + RP + 0.28)):
            atelier.deplacer(fl, (x, 0.0, z_p + 0.35))
            atelier.montrer(fl, 0.02 < u < TIRER)
        # Les poulies tournent de la corde qui passe : la gauche et la fixe de droite d'un « tiré »,
        # la mobile de la moitié (elle monte en roulant sur ses deux brins).
        atelier.tourner(g, -tire / RP, "y")
        atelier.tourner(f, -tire / RP, "y")
        atelier.tourner(m, -tire / 2 / RP, "y")
        # Les cordes : gauche (charge → poulie → poignée) ; droite (plafond → mobile → fixe → poignée).
        gauche = ([(X_GAUCHE - RP, 0.0, z_g + 0.08)] + arc((X_GAUCHE, 0.0, Z_POULIE), RP, math.pi, 0.0)
                  + [(X_GAUCHE + RP, 0.0, z_p + 0.06)])
        droite = ([(X_MOBILE - RP, 0.0, ZB - 0.08)] + arc((X_MOBILE, 0.0, z_m), RP, math.pi, 2 * math.pi)
                  + arc((X_FIXE, 0.0, Z_POULIE), RP, math.pi, 0.0) + [(X_FIXE + RP, 0.0, z_p + 0.06)])
        atelier.remplacer(cordes, geo.fusion(geo.tube(gauche, 0.018, cotes=6), geo.tube(droite, 0.018, cotes=6),
                                             geo.cylindre((X_MOBILE, 0.0, z_m), (X_MOBILE, 0.0, z_m - RP - 0.17), 0.022, cotes=8)))

    atelier.legende("une poulie fixe", (X_GAUCHE, 0.0, ZB + 0.45))
    atelier.legende("une poulie fixe et une poulie mobile", ((X_MOBILE + X_FIXE) / 2, 0.0, ZB + 0.45))
    atelier.legende("on tire 1 m", (X_GAUCHE + RP + 0.75, 0.0, Z_POIGNEE - TIRE / 2))
    atelier.legende("on tire 1 m", (X_FIXE + RP + 0.75, 0.0, Z_POIGNEE - TIRE / 2))
    atelier.legende("la charge monte de 1 m", (X_GAUCHE - RP - 0.9, 0.0, Z_CHARGE_G + TIRE / 2 - 0.2))
    atelier.legende("de 50 cm", (X_MOBILE - 0.75, 0.0, Z_MOBILE - RP - 0.2))
    return atelier.Figure(poser, images=IMAGES, instant=(TIRER + TENIR) / 2)


if __name__ == "__main__":
    atelier.lancer("23_poulies", construire, __doc__)
