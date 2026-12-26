"""
42 · LE MONTAGE DU TITRAGE
==========================
Pour la carte : « La goutte de trop » (île Douzaine, étape 8).

Le montage d'un titrage : une burette graduée, tenue par une pince à un support, verse goutte
à goutte sa solution dans un erlenmeyer. L'erlenmeyer est posé sur un agitateur magnétique :
un barreau aimanté tourne au fond et mélange. Une goutte tombe du bout de la burette, juste
au-dessus du col. La solution a viré au rose pâle : c'est l'équivalence.

CE QUI EST EXACT
  Le bout de la burette est au-dessus du col de l'erlenmeyer, à l'aplomb du barreau. La
  burette est graduée (un trait tous les millilitres, un trait plus long tous les cinq), son
  zéro en haut ; le niveau de la solution se lit en haut du liquide. Le robinet est en bas.
CE QUI EST ARRANGÉ
  La burette ne porte que 25 graduations (une vraie en a 250, une par dixième de millilitre)
  et aucun chiffre : le jeu les écrira. Le virage au rose est celui de la phénolphtaléine,
  un exemple.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo

X = 0.0                        # l'aplomb de la burette et de l'erlenmeyer
Z_AGITATEUR = 0.32             # le dessus de l'agitateur
H_ERLEN = 0.95
Z_BAS_BURETTE = Z_AGITATEUR + H_ERLEN + 0.22
Z_HAUT_BURETTE = Z_BAS_BURETTE + 2.0
R_BURETTE = 0.06


def erlenmeyer(z0, hauteur, rayon_bas=0.42, rayon_col=0.1, haut_col=0.28):
    """Le profil d'un erlenmeyer, tourné autour de l'axe : un cône tronqué puis un col."""
    return geo.fusion(geo.cylindre((X, 0.0, z0), (X, 0.0, z0 + hauteur - haut_col), rayon_bas, rayon_col, cotes=64, bouchons=False),
                      geo.cylindre((X, 0.0, z0 + hauteur - haut_col), (X, 0.0, z0 + hauteur), rayon_col, cotes=48, bouchons=False),
                      geo.cylindre((X, 0.0, z0), (X, 0.0, z0 + 0.012), rayon_bas, cotes=64))


def construire(opts):
    atelier.decor(fond=4.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.2, 0.0, Z_HAUT_BURETTE / 2 + 0.05), largeur=2.4, hauteur=Z_HAUT_BURETTE + 0.25, direction=(0.3, -1.0, 0.2))

    verre = atelier.matiere("verre", "#d5e4ec", rugosite=0.05, alpha=0.32, ombre=False)
    rose = atelier.matiere("solution", "#f2a7c3", rugosite=0.1, alpha=0.75)
    titrant = atelier.matiere("titrant", "#cfe8f5", rugosite=0.1, alpha=0.7)
    encre = atelier.matiere("graduations", atelier.ENCRE, rugosite=0.6)
    agitateur = atelier.matiere("agitateur", "#eef0f2", rugosite=0.5)
    bouton = atelier.matiere("bouton", "#3a3f47", rugosite=0.5)
    barreau = atelier.matiere("barreau", "#f7f7f4", rugosite=0.3)
    acier = atelier.matiere("support", atelier.ACIER, rugosite=0.35, metal=0.9)
    robinet = atelier.matiere("robinet", "#4f86c0", rugosite=0.4)

    # L'agitateur, le barreau, l'erlenmeyer et sa solution rose.
    atelier.objet("agitateur", geo.pave((X, 0.0, Z_AGITATEUR / 2), (1.15, 0.9, Z_AGITATEUR)), agitateur)
    atelier.objet("boutons", geo.fusion(*(geo.cylindre((X + dx, -0.45, 0.14), (X + dx, -0.5, 0.14), 0.06, cotes=24) for dx in (-0.3, 0.3))), bouton)
    atelier.objet("erlenmeyer", erlenmeyer(Z_AGITATEUR, H_ERLEN), verre)
    niveau = 0.34
    rayon_au_niveau = 0.42 + (0.1 - 0.42) * niveau / (H_ERLEN - 0.28)
    atelier.objet("solution", geo.cylindre((X, 0.0, Z_AGITATEUR + 0.015), (X, 0.0, Z_AGITATEUR + niveau), 0.405, rayon_au_niveau - 0.012, cotes=64), rose)
    atelier.objet("barreau", geo.fusion(geo.cylindre((X - 0.12, 0.0, Z_AGITATEUR + 0.045), (X + 0.12, 0.0, Z_AGITATEUR + 0.045), 0.028, cotes=16),
                                        geo.sphere(0.028, (X - 0.12, 0.0, Z_AGITATEUR + 0.045)), geo.sphere(0.028, (X + 0.12, 0.0, Z_AGITATEUR + 0.045))), barreau)

    # La burette : le tube, ses 25 graduations, le liquide, le robinet, le bout effilé, la goutte.
    atelier.objet("burette", geo.fusion(
        geo.anneau_ouvert(R_BURETTE, R_BURETTE - 0.012, Z_BAS_BURETTE + 0.12, Z_HAUT_BURETTE, 0.0, 2 * math.pi, 10),
        geo.cylindre((X, 0.0, Z_BAS_BURETTE), (X, 0.0, Z_BAS_BURETTE + 0.12), 0.018, R_BURETTE, cotes=24, bouchons=False)), verre)
    haut_gradue, bas_gradue = Z_HAUT_BURETTE - 0.12, Z_BAS_BURETTE + 0.4
    traits = []
    for k in range(26):
        z = haut_gradue - (haut_gradue - bas_gradue) * k / 25
        longueur = 0.07 if k % 5 == 0 else 0.04
        traits.append(geo.cylindre((X - R_BURETTE * 0.7, -R_BURETTE * 0.75, z), (X - R_BURETTE * 0.7 + longueur, -R_BURETTE * 0.75, z), 0.004, cotes=5))
    atelier.objet("graduations", geo.fusion(*traits), encre)
    niveau_burette = haut_gradue - (haut_gradue - bas_gradue) * 12.4 / 25           # 12,4 mL versés
    atelier.objet("titrant", geo.cylindre((X, 0.0, Z_BAS_BURETTE + 0.12), (X, 0.0, niveau_burette), R_BURETTE - 0.014, cotes=24), titrant)
    atelier.objet("robinet", geo.fusion(geo.cylindre((X - 0.12, 0.0, Z_BAS_BURETTE + 0.07), (X + 0.12, 0.0, Z_BAS_BURETTE + 0.07), 0.025, cotes=16),
                                        geo.pave((X + 0.15, 0.0, Z_BAS_BURETTE + 0.07), (0.06, 0.03, 0.1))), robinet)
    atelier.objet("goutte", geo.fusion(geo.sphere(0.03, (X, 0.0, Z_BAS_BURETTE - 0.1)),
                                       geo.cone((X, 0.0, Z_BAS_BURETTE - 0.1), (X, 0.0, Z_BAS_BURETTE - 0.055), 0.026, cotes=16)), titrant)

    # Le support et la pince.
    x_tige = X + 0.55
    atelier.objet("support", geo.fusion(
        geo.pave((x_tige, 0.1, 0.02), (0.55, 0.6, 0.04)),
        geo.cylindre((x_tige, 0.1, 0.0), (x_tige, 0.1, Z_HAUT_BURETTE - 0.1), 0.025),
        geo.cylindre((x_tige, 0.1, Z_HAUT_BURETTE - 0.6), (X, 0.0, Z_HAUT_BURETTE - 0.6), 0.018),
        geo.cylindre((X, 0.0, Z_HAUT_BURETTE - 0.66), (X, 0.0, Z_HAUT_BURETTE - 0.54), R_BURETTE + 0.025, cotes=24)), acier)

    atelier.legende("la burette", (X - 0.4, 0.0, Z_HAUT_BURETTE - 0.4))
    atelier.legende("le niveau se lit ici", (X - 0.45, 0.0, niveau_burette))
    atelier.legende("la goutte", (X - 0.35, 0.0, Z_BAS_BURETTE - 0.1))
    atelier.legende("l'erlenmeyer", (X - 0.65, 0.0, Z_AGITATEUR + 0.5))
    atelier.legende("l'agitateur", (X - 0.75, -0.45, Z_AGITATEUR / 2))
    return atelier.Figure()


if __name__ == "__main__":
    atelier.lancer("42_titrage", construire, __doc__)
