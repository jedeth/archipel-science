"""
28 · LES DEUX BOSSES D'EAU
==========================
Pour la carte : « La mer qui monte » (île Ciel, étape 7).

La Terre, vue d'un peu au-dessus du pôle nord, enveloppée d'une couche d'eau. Cette eau
fait deux bosses : l'une face à la Lune, l'autre du côté opposé. La Terre tourne dessous
(la flèche dorée) : un même rivage passe sous les deux bosses en un jour, d'où deux marées
hautes par jour.

CE QUI EST EXACT
  Il y a deux bosses, alignées avec la Lune, une de chaque côté de la Terre, de même
  hauteur ; l'enveloppe a la forme d'un ballon de rugby (un ellipsoïde allongé vers la
  Lune). La Terre tourne vers l'est, dans le sens inverse des aiguilles d'une montre vue du
  nord.
CE QUI EST ARRANGÉ
  La hauteur des bosses est énormément exagérée : en vrai, un demi-mètre sur 6 400 km de
  rayon. La Lune est beaucoup trop près et trop grosse (en vrai, à trente diamètres
  terrestres). Les continents freinent l'eau et décalent les marées : on ne le voit pas.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, terre

R = 1.0
CENTRE = (0.0, 0.0, 1.2)
BOSSE = 1.32                   # le grand axe de l'enveloppe d'eau, en rayons (très exagéré)
X_LUNE, R_LUNE = 3.3, 0.27


def construire(opts):
    atelier.eclairage(opts, vers_principale=(-0.3, -0.5, 0.8))
    atelier.camera(centre=(1.25, 0.0, CENTRE[2]), largeur=5.7, hauteur=3.0, direction=(0.05, -0.75, 1.0))

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    globe = atelier.globe("terre", R, atelier.matiere_globe("terre", carte), CENTRE)
    globe.rotation_euler = (0.0, 0.0, math.radians(160))
    eau = atelier.matiere("enveloppe", "#5aa7e6", rugosite=0.15, alpha=0.38, ombre=False)
    lune = atelier.matiere("lune", "#b9b7b1", rugosite=0.9)
    dore = atelier.matiere("rotation", atelier.OR, rugosite=0.4, lumiere=0.5)

    # L'enveloppe d'eau : une sphère étirée le long de la ligne Terre-Lune (x), un peu
    # aplatie ailleurs pour garder le même volume d'eau.
    aplati = 1.0 / math.sqrt(BOSSE)
    sommets, faces = geo.sphere(1.0, meridiens=96, paralleles=48)
    enveloppe = ([(CENTRE[0] + x * R * BOSSE, CENTRE[1] + y * R * max(1.02, aplati * 1.1), CENTRE[2] + z * R * max(1.02, aplati * 1.1))
                  for x, y, z in sommets], faces)
    atelier.objet("enveloppe", enveloppe, eau)
    atelier.objet("lune", geo.sphere(R_LUNE, (X_LUNE, 0.0, CENTRE[2]), meridiens=48, paralleles=24), lune)

    # La flèche de la rotation : un arc au-dessus du pôle nord, dans le sens direct.
    arc = [(CENTRE[0] + 0.55 * math.cos(math.radians(a)), CENTRE[1] + 0.55 * math.sin(math.radians(a)), CENTRE[2] + R * 1.12)
           for a in range(-60, 181, 6)]
    bout = arc[-1]
    pointe = (bout[0] - 0.0, bout[1] - 0.16, bout[2])
    atelier.objet("rotation", geo.fusion(geo.tube(arc, 0.025, cotes=8), geo.cone(bout, pointe, 0.065, cotes=20)), dore)
    atelier.objet("axe", geo.cylindre(geo.plus(CENTRE, (0.0, 0.0, R * 0.9)), geo.plus(CENTRE, (0.0, 0.0, R * 1.25)), 0.02),
                  atelier.matiere("axe", atelier.ACIER, rugosite=0.3, metal=0.9))

    atelier.legende("la Lune (en vrai, trente fois plus loin)", (X_LUNE, 0.0, CENTRE[2] + R_LUNE + 0.3))
    atelier.legende("une bosse d'eau face à la Lune (très exagérée)", (CENTRE[0] + R * BOSSE + 0.1, -0.5, CENTRE[2]))
    atelier.legende("une autre, à l'opposé", (CENTRE[0] - R * BOSSE + 0.3, -0.5, CENTRE[2] - 0.55))
    atelier.legende("la Terre tourne dessous", (CENTRE[0] - 0.2, 0.75, CENTRE[2] + R * 1.25))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("28_marees", construire, __doc__)
