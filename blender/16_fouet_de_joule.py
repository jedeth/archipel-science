"""
16 · LE FOUET DE JOULE
======================
Pour la carte : « Le fouet qui chauffe l'eau » (île Chaud, étape 9).

Une masse descend. Sa corde, enroulée sur un tambour, fait tourner un axe ; au bout de
l'axe, des palettes brassent l'eau d'une cuve. La cuve est ouverte par une coupe pour qu'on
voie les palettes dans l'eau. Un thermomètre trempe dans l'eau : sa colonne monte pendant
que la masse descend. Le mouvement perdu par la masse se retrouve en chaleur dans l'eau.

CE QUI EST EXACT
  La corde ne glisse pas : quand la masse descend de 2π r (r, le rayon du tambour), l'axe
  et les palettes font exactement un tour. La masse descend à vitesse presque constante :
  l'eau freine les palettes, comme dans l'expérience de Joule (1845-1850).
CE QUI EST ARRANGÉ
  Joule avait deux masses, deux poulies, et des palettes fixes entre les palettes
  tournantes pour empêcher l'eau de tourner d'un bloc ; ici une seule masse, et les
  palettes tournantes seules. La montée du thermomètre est très exagérée : en vrai,
  quelques dixièmes de degré après une vingtaine de descentes. À la fin, on remonte la
  masse sans faire tourner les palettes (Joule retirait une cheville), et le thermomètre
  redescend pour refermer la boucle.

    blender --background --python 16_fouet_de_joule.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

R_CUVE, EPAIS, H_CUVE = 1.0, 0.06, 1.4      # la cuve de cuivre
H_EAU = 1.12
R_TAMBOUR = 0.18
Z_TAMBOUR = 2.35                            # le milieu du tambour
X_POULIE, R_POULIE = 2.55, 0.17
DESCENTE = 2 * math.pi * R_TAMBOUR          # un tour exactement
Z_MASSE = 1.95                              # le haut de la masse, au départ
OUVERTURE = (-0.5 * math.pi - 0.62, -0.5 * math.pi + 0.62)      # la coupe, face à la caméra
ATTENTE, DESCEND, ARRET, REMONTE = 0.35, 2.6, 0.45, 0.6        # en secondes
IMAGES = 96


def construire(opts):
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(1.05, 0.0, 1.45), largeur=4.7, hauteur=3.3, direction=(0.18, -1.0, 0.42))

    cuivre = atelier.matiere("cuivre", "#c8774a", rugosite=0.35, metal=0.85)
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    encre = atelier.matiere("corde", "#6b5a44", rugosite=0.9)
    plomb = atelier.matiere("masse", "#59606b", rugosite=0.45, metal=0.7)
    eau = atelier.matiere("eau", atelier.EAU, rugosite=0.08, alpha=0.55)
    verre = atelier.matiere("verre", "#e8f0f4", rugosite=0.05, alpha=0.25, ombre=False)
    rouge = atelier.matiere("alcool", atelier.ROUGE, rugosite=0.4)
    laiton = atelier.matiere("palettes", atelier.OR, rugosite=0.35, metal=0.8)

    # La cuve, ouverte face à nous ; son fond ; l'eau, coupée comme la cuve.
    debut, fin = OUVERTURE[1], OUVERTURE[0] + 2 * math.pi
    atelier.objet("socle", geo.pave((0.0, 0.0, 0.04), (2.5, 2.5, 0.08)), bois)
    atelier.objet("cuve", geo.anneau_ouvert(R_CUVE, R_CUVE - EPAIS, 0.08, 0.08 + H_CUVE, debut, fin), cuivre)
    atelier.objet("fond", geo.secteur(R_CUVE, 0.08, 0.14, debut, fin), cuivre)
    atelier.objet("eau", geo.secteur(R_CUVE - EPAIS - 0.003, 0.14, 0.14 + H_EAU, debut, fin), eau)

    # L'axe et les palettes tournent ensemble ; le tambour aussi, sauf à la remontée (la cheville).
    axe = atelier.vide("axe")
    atelier.objet("tige", geo.cylindre((0.0, 0.0, 0.2), (0.0, 0.0, Z_TAMBOUR + 0.45), 0.045), acier, parent=axe)
    palettes = [geo.tourne(geo.pave((0.42, 0.0, 0.72), (0.7, 0.04, 0.85)), "z", k * math.pi / 2) for k in range(4)]
    atelier.objet("palettes", geo.fusion(*palettes), laiton, parent=axe)
    tambour = atelier.vide("tambour")                          # il suit toujours la corde
    atelier.objet("tambour", geo.fusion(
        geo.cylindre((0.0, 0.0, Z_TAMBOUR - 0.13), (0.0, 0.0, Z_TAMBOUR + 0.13), R_TAMBOUR),
        geo.cylindre((0.0, 0.0, Z_TAMBOUR - 0.17), (0.0, 0.0, Z_TAMBOUR - 0.13), R_TAMBOUR + 0.06),
        geo.cylindre((0.0, 0.0, Z_TAMBOUR + 0.13), (0.0, 0.0, Z_TAMBOUR + 0.17), R_TAMBOUR + 0.06)), bois, parent=tambour)
    # Un repère sur le tambour, pour le voir tourner.
    atelier.objet("repere_du_tambour", geo.pave((R_TAMBOUR + 0.005, 0.0, Z_TAMBOUR), (0.02, 0.05, 0.25)), acier, parent=tambour)

    # Le bâti : un montant, une traverse qui tient le haut de l'axe et la poulie.
    y_corde = R_TAMBOUR                                         # la corde quitte le tambour par ce côté
    z_haut = Z_TAMBOUR + 0.62
    atelier.objet("bati", geo.fusion(
        geo.pave((X_POULIE + 0.55, y_corde, z_haut / 2), (0.14, 0.14, z_haut)),
        geo.pave((X_POULIE * 0.5 + 0.3, y_corde, z_haut), (X_POULIE + 0.65, 0.14, 0.12)),
        geo.pave((X_POULIE + 0.55, y_corde, 0.04), (0.6, 0.6, 0.08)),
        geo.cylindre((0.0, y_corde, z_haut), (0.0, 0.0, z_haut), 0.05),
        geo.cylindre((X_POULIE, y_corde, z_haut - 0.06), (X_POULIE, y_corde, Z_TAMBOUR), 0.025)), bois)
    poulie = atelier.vide("poulie", (X_POULIE, y_corde, Z_TAMBOUR - R_POULIE))
    atelier.objet("roue", geo.fusion(
        geo.cylindre((0.0, -0.035, 0.0), (0.0, 0.035, 0.0), R_POULIE),
        geo.pave((0.0, 0.0, 0.0), (R_POULIE * 1.7, 0.08, 0.03))), acier, parent=poulie)

    # La corde : du tambour à la poulie, puis jusqu'à la masse.
    z_corde = Z_TAMBOUR
    x_descente = X_POULIE + R_POULIE
    atelier.objet("corde_horizontale", geo.cylindre((0.0, y_corde, z_corde), (X_POULIE, y_corde, z_corde), 0.012, cotes=8), encre)
    corde = atelier.objet("corde", geo.cylindre((0, 0, 0), (0, 0, 1), 0.012, cotes=8), encre)
    masse = atelier.vide("masse")
    atelier.objet("bloc", geo.fusion(
        geo.cylindre((0.0, 0.0, -0.45), (0.0, 0.0, -0.06), 0.2),
        geo.cylindre((0.0, 0.0, -0.06), (0.0, 0.0, 0.0), 0.05)), plomb, parent=masse)

    # Le thermomètre : un tube de verre, une boule dans l'eau, une colonne rouge.
    x_t, y_t = -0.52, -0.42
    atelier.objet("tube", geo.fusion(
        geo.cylindre((x_t, y_t, 0.32), (x_t, y_t, 2.05), 0.045),
        geo.sphere(0.075, (x_t, y_t, 0.32))), verre)
    atelier.objet("boule_du_thermometre", geo.sphere(0.055, (x_t, y_t, 0.32)), rouge)
    colonne = atelier.objet("colonne", geo.cylindre((0, 0, 0), (0, 0, 1), 0.02, cotes=12), rouge)

    duree = IMAGES / 24.0

    def descente(t):
        """La descente de la masse (de 0 à DESCENTE), et si l'axe suit (pendant la descente)."""
        if t < ATTENTE:
            return 0.0, True
        if t < ATTENTE + DESCEND:
            # Presque constante : un départ et un arrêt doux de 0,25 s, sinon la même vitesse.
            w = (t - ATTENTE) / DESCEND
            return DESCENTE * lissee(w), True
        if t < ATTENTE + DESCEND + ARRET:
            return DESCENTE, True
        return DESCENTE * (1 - physique.douceur((t - ATTENTE - DESCEND - ARRET) / REMONTE)), False

    def lissee(w, bord=0.1):
        """Va de 0 à 1 à vitesse constante, avec un départ et un arrêt doux (de 0 à bord)."""
        v = 1.0 / (1.0 - bord)                                  # la vitesse du palier
        if w < bord:
            return v * w * w / (2 * bord)
        if w > 1 - bord:
            return 1.0 - v * (1 - w) ** 2 / (2 * bord)
        return v * (w - bord / 2)

    def poser(u):
        t = u * duree
        s, l_axe_suit = descente(t)
        angle = s / R_TAMBOUR                                   # sans glissement
        atelier.tourner(axe, angle if l_axe_suit else 2 * math.pi)
        atelier.tourner(tambour, angle)
        atelier.tourner(poulie, -s / R_POULIE, "y")
        # Pendant la remontée, l'axe a déjà fait son tour : on le laisse là (2π vaut 0).
        haut = Z_MASSE - s
        atelier.deplacer(masse, (x_descente, y_corde, haut))
        atelier.remplacer(corde, geo.cylindre((x_descente, y_corde, z_corde - R_POULIE), (x_descente, y_corde, haut),
                                              0.012, cotes=8))
        chaud = s / DESCENTE if l_axe_suit else 1 - physique.douceur((t - ATTENTE - DESCEND - ARRET) / REMONTE)
        sommet = 1.05 + 0.5 * chaud                             # la colonne monte (très exagéré)
        atelier.remplacer(colonne, geo.cylindre((x_t, y_t, 0.35), (x_t, y_t, sommet), 0.02, cotes=12))

    atelier.legende("la masse", (x_descente + 0.45, y_corde, Z_MASSE - DESCENTE * 0.6 - 0.25))
    atelier.legende("les palettes", (0.15, -0.95, 0.55))
    atelier.legende("le thermomètre (sa montée est exagérée)", (x_t - 0.35, y_t, 1.9))
    atelier.legende("l'eau", (-0.75, -0.55, 1.05))
    instant = (ATTENTE + 0.6 * DESCEND) / duree
    return atelier.Figure(poser, images=IMAGES, instant=instant)


if __name__ == "__main__":
    atelier.lancer("16_fouet_de_joule", construire, __doc__)
