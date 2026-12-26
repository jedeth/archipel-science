"""
20 · LE MOTEUR À COURANT CONTINU
================================
Pour la carte : « Ça tourne » (île Aimant, étape 7).

Un moteur ouvert : deux aimants (le nord rouge, le sud bleu), une bobine qui tourne entre
eux sur un axe, et, au bout de l'axe, le collecteur, deux demi-bagues de cuivre sur
lesquelles frottent deux balais reliés à une pile. Les flèches dorées sur la bobine disent
le sens du courant : il s'inverse chaque fois que la bobine passe à la verticale, quand les
balais changent de demi-bague. Du côté de chaque aimant, le courant va donc toujours dans
le même sens, et la bobine continue de tourner.

CE QUI EST EXACT
  Le courant s'inverse deux fois par tour, quand la bobine est verticale : c'est là que les
  fentes du collecteur passent sous les balais. Dans le côté de la bobine qui passe devant
  un aimant, le courant a toujours le même sens.
CE QUI EST ARRANGÉ
  La rotation est très ralentie (un tour en 3 s ; un vrai petit moteur fait des milliers de
  tours par minute) et régulière. Une seule spire épaisse figure toutes les spires de la
  bobine. Les aimants sont droits ; ceux des vrais moteurs épousent la bobine.

    blender --background --python 20_moteur.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

Z = 1.0                        # la hauteur de l'axe
A = 0.62                       # la demi-largeur de la bobine
L = 0.5                        # la demi-longueur de la bobine, le long de l'axe (y)
Y_COLLECTEUR = -0.98
R_COLLECTEUR = 0.14
IMAGES = 72                    # un tour, 3 s


def construire(opts):
    atelier.decor(fond=5.0, sol=-0.1)                         # le sol au pied du socle
    atelier.eclairage(opts)
    atelier.camera(centre=(0.05, -0.6, 0.72), largeur=4.1, hauteur=2.9, direction=(0.55, -1.0, 0.55))

    rouge = atelier.matiere("nord", atelier.ROUGE, rugosite=0.4)
    bleu = atelier.matiere("sud", atelier.BLEU, rugosite=0.4)
    cuivre = atelier.matiere("cuivre", "#c8774a", rugosite=0.3, metal=0.85)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.3, metal=1.0)
    bois = atelier.matiere("bois", "#d9b98c", rugosite=0.7)
    graphite = atelier.matiere("balais", "#33363c", rugosite=0.7)
    fil = atelier.matiere("fils", "#3a3f47", rugosite=0.6)
    pile = atelier.matiere("pile", "#2f6fb5", rugosite=0.45)
    dore = atelier.matiere("courant", atelier.OR, rugosite=0.4, lumiere=0.8)
    isolant = atelier.matiere("isolant", "#e7d9bd", rugosite=0.8)

    # Le socle, les aimants, les paliers de l'axe.
    atelier.objet("socle", geo.pave((0.0, -0.3, -0.05), (2.9, 2.2, 0.1)), bois)
    atelier.objet("aimant_nord", geo.pave((-A - 0.42, 0.0, Z), (0.45, 1.15, 1.0)), rouge)
    atelier.objet("aimant_sud", geo.pave((A + 0.42, 0.0, Z), (0.45, 1.15, 1.0)), bleu)
    atelier.objet("socles_des_aimants", geo.fusion(geo.pave((-A - 0.42, 0.0, (Z - 0.5) / 2), (0.45, 1.15, Z - 0.5)),
                                                   geo.pave((A + 0.42, 0.0, (Z - 0.5) / 2), (0.45, 1.15, Z - 0.5))), bois)
    atelier.objet("paliers", geo.fusion(geo.pave((0.0, 0.85, Z / 2), (0.16, 0.1, Z)), geo.pave((0.0, -1.32, Z / 2), (0.16, 0.1, Z))), bois)

    # Le rotor : l'axe, la bobine, le collecteur, et les flèches du courant.
    rotor = atelier.vide("rotor", (0.0, 0.0, Z))
    atelier.objet("axe", geo.cylindre((0.0, 0.92, 0.0), (0.0, -1.4, 0.0), 0.04), acier, parent=rotor)
    coins = [(A, -L), (A, L), (-A, L), (-A, -L)]
    tour = []
    for k, (x, y) in enumerate(coins):                          # un rectangle aux coins arrondis
        x2, y2 = coins[(k + 1) % 4]
        for i in range(12):
            s = i / 12
            tour.append((x + (x2 - x) * s, y + (y2 - y) * s, 0.0))
    atelier.objet("bobine", geo.fusion(
        geo.tube(tour, 0.055, cotes=10, ferme=True, normale=(0.0, 0.0, 1.0)),
        geo.tube([(A, -L, 0.0), (A * 0.5, -L - 0.2, 0.0), (0.12, Y_COLLECTEUR + 0.12, 0.0)], 0.025, cotes=6),
        geo.tube([(-A, -L, 0.0), (-A * 0.5, -L - 0.2, 0.0), (-0.12, Y_COLLECTEUR + 0.12, 0.0)], 0.025, cotes=6)), cuivre, parent=rotor)
    atelier.objet("moyeu", geo.cylindre((0.0, -L + 0.05, 0.0), (0.0, L - 0.05, 0.0), 0.09), isolant, parent=rotor)

    def demi_bague(debut, fin):
        anneau = geo.anneau_ouvert(R_COLLECTEUR, 0.06, -0.1, 0.1, math.radians(debut), math.radians(fin), 6)
        return geo.deplace(geo.tourne(anneau, "x", -math.pi / 2), (0.0, Y_COLLECTEUR, 0.0))   # son axe devient y
    # Les fentes sont à ±90° : elles passent sous les balais quand la bobine est verticale.
    atelier.objet("collecteur", geo.fusion(demi_bague(-80, 80), demi_bague(100, 260)), cuivre, parent=rotor)

    def fleches(sens):
        """Les flèches du courant sur les deux grands côtés : sens = +1, côté x = +A vers +y."""
        morceaux = []
        for x, s in ((A, sens), (-A, -sens)):
            for y in (-0.22, 0.22):
                a, b = (x, y - 0.1 * s, 0.11), (x, y + 0.1 * s, 0.11)
                morceaux.append(geo.cone(a, b, 0.06, cotes=16))
        return geo.fusion(*morceaux)

    courant_plus = atelier.objet("courant_plus", fleches(1), dore, parent=rotor)
    courant_moins = atelier.objet("courant_moins", fleches(-1), dore, parent=rotor)

    # Les balais, fixes, de part et d'autre du collecteur ; les fils ; la pile.
    for c in (1, -1):
        atelier.objet(f"balai_{c}", geo.pave((c * (R_COLLECTEUR + 0.06), Y_COLLECTEUR, Z), (0.12, 0.1, 0.08)), graphite)
    atelier.objet("porte_balais", geo.fusion(*(geo.pave((c * (R_COLLECTEUR + 0.2), Y_COLLECTEUR, (Z - 0.04) / 2), (0.05, 0.08, Z - 0.04))
                                              for c in (1, -1))), acier)
    x_pile = 0.0
    atelier.objet("pile", geo.fusion(geo.cylindre((x_pile - 0.45, -1.4, 0.16), (x_pile + 0.4, -1.4, 0.16), 0.16, cotes=40),
                                     geo.cylindre((x_pile + 0.4, -1.4, 0.16), (x_pile + 0.47, -1.4, 0.16), 0.06, cotes=20)), pile)
    atelier.objet("fils", geo.fusion(
        geo.tube([(R_COLLECTEUR + 0.22, Y_COLLECTEUR, 0.3), (0.55, -1.2, 0.18), (x_pile + 0.5, -1.4, 0.16)], 0.02, cotes=6),
        geo.tube([(-R_COLLECTEUR - 0.22, Y_COLLECTEUR, 0.3), (-0.6, -1.2, 0.18), (x_pile - 0.47, -1.4, 0.16)], 0.02, cotes=6)), fil)

    def poser(u):
        alpha = 2 * math.pi * u
        atelier.tourner(rotor, alpha, "y")
        # Le côté x = +A est du côté du sud (x > 0) quand cos α > 0 : le courant y va vers +y.
        # Il s'inverse quand la bobine passe à la verticale (cos α change de signe).
        plus = math.cos(alpha) >= 0
        atelier.montrer(courant_plus, plus)
        atelier.montrer(courant_moins, not plus)

    atelier.legende("l'aimant (nord)", (-A - 0.42, -0.6, Z + 0.62))
    atelier.legende("l'aimant (sud)", (A + 0.42, -0.6, Z + 0.62))
    atelier.legende("la bobine", (0.0, 0.0, Z + 0.75))
    atelier.legende("le collecteur", (-0.05, Y_COLLECTEUR - 0.1, Z + 0.32))
    atelier.legende("un balai", (R_COLLECTEUR + 0.45, Y_COLLECTEUR, Z + 0.12))
    atelier.legende("la pile", (x_pile, -1.55, 0.45))
    return atelier.Figure(poser, images=IMAGES, instant=0.1)


if __name__ == "__main__":
    atelier.lancer("20_moteur", construire, __doc__)
