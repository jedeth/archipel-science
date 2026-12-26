"""
29 · LES DEUX ÉCLIPSES
======================
Pour la carte : « L'ombre de la Lune » (île Ciel, étape 13).

En haut, l'éclipse de Soleil : la Lune passe entre le Soleil et la Terre ; derrière elle,
son cône d'ombre (sombre) touche une petite région de la Terre, entouré de la pénombre
(plus claire). En bas, l'éclipse de Lune : la Terre passe entre le Soleil et la Lune, et la
pleine lune entre dans l'ombre de la Terre, où elle rougit.

CE QUI EST EXACT
  L'ordre des astres. La forme des cônes : l'ombre est le cône des tangentes extérieures au
  Soleil et à l'astre qui le cache (elle se resserre jusqu'à une pointe), la pénombre celui
  des tangentes intérieures (elle s'élargit) ; ils sont calculés pour les tailles et les
  distances de la figure. La Lune éclipsée rougit : la lumière rouge, courbée par l'air de
  la Terre, l'atteint encore.
CE QUI EST ARRANGÉ
  Les tailles et les distances sont très rapprochées : en vrai, le Soleil est 400 fois plus
  loin que la Lune, et 400 fois plus large. Elles sont choisies pour que, comme en vrai, la
  pointe de l'ombre de la Lune atteigne à peine la Terre.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, terre

R_SOLEIL, R_TERRE, R_LUNE = 0.75, 0.42, 0.12
X_SOLEIL = -3.1
Z_HAUT, Z_BAS = 2.0, -0.4      # les deux rangées


def cones(x_source, r_source, x_corps, r_corps, longueur):
    """L'ombre et la pénombre derrière un corps éclairé par une source (le long de l'axe x).
    Rend (pointe de l'ombre, [(x, rayon de l'ombre)], [(x, rayon de la pénombre)]), sur
    « longueur » derrière le corps."""
    d = x_corps - x_source
    pointe = x_corps + d * r_corps / (r_source - r_corps)      # tangentes extérieures
    croisement = x_source + d * r_source / (r_source + r_corps)  # tangentes intérieures
    xs = [x_corps + longueur * k / 20 for k in range(21)]
    ombre = [(x, max(0.0, r_corps * (pointe - x) / (pointe - x_corps))) for x in xs if x <= pointe]
    penombre = [(x, r_corps * (x - croisement) / (x_corps - croisement)) for x in xs]
    return pointe, ombre, penombre


def cone_de(profil, z, cotes=48):
    """Un cône (ou un tronc de cône) d'axe x, à partir de son profil [(x, rayon)]."""
    morceaux = []
    for (x1, r1), (x2, r2) in zip(profil, profil[1:]):
        if r1 <= 1e-4 and r2 <= 1e-4:
            continue
        morceaux.append(geo.cylindre((x1, 0.0, z), (x2, 0.0, z), max(r1, 1e-3), max(r2, 1e-3), cotes=cotes, bouchons=False))
    return geo.fusion(*morceaux)


def construire(opts):
    atelier.eclairage(opts, principale=0.0, appoint=0.0, ambiance=0.15)
    atelier.camera(centre=(0.0, 0.0, (Z_HAUT + Z_BAS) / 2), largeur=7.0, hauteur=4.4, direction=(0.0, -1.0, 0.2))

    carte = os.path.join(atelier.DOSSIER, "rendus", "carte_de_la_terre.png")
    os.makedirs(os.path.dirname(carte), exist_ok=True)
    if not os.path.exists(carte):
        terre.carte_plate(carte, largeur=2048, mer="#4a86c5", terre="#7cb562", glace="#eef2f4")
    mat_terre = atelier.matiere_globe("terre", carte)
    soleil = atelier.matiere("soleil", "#ffb52e", rugosite=0.5, lumiere=1.6, ombre=False)   # sa lampe est dedans
    lune = atelier.matiere("lune", "#b9b7b1", rugosite=0.9)
    lune_rouge = atelier.matiere("lune_rouge", "#b5553a", rugosite=0.9, lumiere=0.25)
    ombre = atelier.matiere("ombre", "#1d2027", rugosite=0.9, alpha=0.75, ombre=False)
    penombre = atelier.matiere("penombre", "#5a6070", rugosite=0.9, alpha=0.3, ombre=False)

    # En haut : Soleil, Lune, Terre. La pointe de l'ombre de la Lune touche à peine la Terre.
    x_lune, x_terre = 1.3, 2.45
    for z in (Z_HAUT, Z_BAS):
        atelier.objet(f"soleil_{z}", geo.sphere(R_SOLEIL, (X_SOLEIL, 0.0, z), meridiens=48, paralleles=24), soleil)
        lumiere = atelier.lampe_ponctuelle(f"lumiere_{z}", (X_SOLEIL, 0.0, z), 1800.0, couleur="#fff4dc", rayon=R_SOLEIL)
    atelier.objet("lune_du_haut", geo.sphere(R_LUNE, (x_lune, 0.0, Z_HAUT), meridiens=32, paralleles=16), lune)
    atelier.globe("terre_du_haut", R_TERRE, mat_terre, (x_terre, 0.0, Z_HAUT), meridiens=96, paralleles=48)
    pointe, o, p = cones(X_SOLEIL, R_SOLEIL, x_lune, R_LUNE, x_terre - x_lune)
    atelier.objet("ombre_de_la_lune", cone_de(o, Z_HAUT), ombre)
    atelier.objet("penombre_de_la_lune", cone_de(p, Z_HAUT), penombre)

    # En bas : Soleil, Terre, Lune. La pleine lune est dans l'ombre de la Terre.
    x_terre_b, x_lune_b = 0.35, 2.35
    atelier.globe("terre_du_bas", R_TERRE, mat_terre, (x_terre_b, 0.0, Z_BAS), meridiens=96, paralleles=48)
    atelier.objet("lune_du_bas", geo.sphere(R_LUNE, (x_lune_b, 0.0, Z_BAS), meridiens=32, paralleles=16), lune_rouge)
    _, o, p = cones(X_SOLEIL, R_SOLEIL, x_terre_b, R_TERRE, x_lune_b - x_terre_b + 0.45)
    atelier.objet("ombre_de_la_terre", cone_de(o, Z_BAS), ombre)
    atelier.objet("penombre_de_la_terre", cone_de(p, Z_BAS), penombre)

    atelier.legende("éclipse de Soleil", (X_SOLEIL, 0.0, Z_HAUT + R_SOLEIL + 0.28))
    atelier.legende("tailles et distances pas à l'échelle", (0.0, 0.0, (Z_HAUT + Z_BAS) / 2))
    atelier.legende("éclipse de Lune", (X_SOLEIL, 0.0, Z_BAS + R_SOLEIL + 0.28))
    atelier.legende("la Lune", (x_lune, 0.0, Z_HAUT + 0.42))
    atelier.legende("la Terre", (x_terre, 0.0, Z_HAUT + R_TERRE + 0.22))
    atelier.legende("l'ombre", ((x_lune + pointe) / 2 + 0.1, 0.0, Z_HAUT - 0.28))
    atelier.legende("la pénombre", ((x_lune + x_terre) / 2, 0.0, Z_HAUT + 0.75))
    atelier.legende("la Terre", (x_terre_b, 0.0, Z_BAS + R_TERRE + 0.22))
    atelier.legende("la Lune", (x_lune_b, 0.0, Z_BAS + 0.4))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("29_eclipses", construire, __doc__)
