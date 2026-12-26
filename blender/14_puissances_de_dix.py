"""
14 · DIX, CENT, MILLE
=====================
Pour la carte : « Compter les zéros » (île Géants, étape 3).

Un petit cube : c'est une unité. Dix unités empilées font une barre. Dix barres côte à
côte font une plaque : cent. Dix plaques l'une derrière l'autre font un gros cube : mille.
Pendant la boucle, la barre s'ouvre en dix unités, la plaque en dix barres, le gros cube
en dix plaques, puis tout se referme.

CE QUI EST EXACT
  On peut compter : il y a vraiment 10, 100 et 1 000 petits cubes. À chaque étape on
  multiplie par dix, et on change de direction : en hauteur, en largeur, en profondeur.
  C'est le matériel de numération des classes, celui qu'on tient dans la main.

    blender --background --python 14_puissances_de_dix.py -- --animation
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

PAS = 0.2                      # la place que prend un petit cube
COTE = 0.188                   # son côté : un petit jour le sépare du voisin
ECART = 0.12                   # de combien les morceaux s'écartent
X_UNITE, X_BARRE, X_PLAQUE, X_CUBE = -3.0, -2.2, -0.4, 2.4


def construire(opts):
    atelier.cadre(opts, 1400, 800)
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.2, 0.0, 1.0), largeur=9.6, hauteur=5.0, direction=(0.35, -1.0, 0.5))

    def rang(i):                                               # la place du i-ème morceau sur dix, centrée
        return (i - 4.5) * PAS

    unite = geo.pave((0.0, 0.0, PAS / 2), (COTE, COTE, COTE))
    barre = geo.fusion(*(geo.deplace(unite, (0.0, 0.0, i * PAS)) for i in range(10)))
    plaque = geo.fusion(*(geo.deplace(barre, (rang(i), 0.0, 0.0)) for i in range(10)))

    atelier.objet("unite", geo.deplace(unite, (X_UNITE, 0.0, 0.0)), atelier.matiere("unite", atelier.OR, rugosite=0.45))
    # Tous les morceaux d'un même tas partagent la même forme : Blender n'en garde qu'une.
    def dix(nom, forme, couleur):
        premier = atelier.objet(f"{nom}_0", forme, atelier.matiere(nom, couleur, rugosite=0.45))
        return [premier] + [atelier.copie(premier, f"{nom}_{i}") for i in range(1, 10)]
    unites = dix("unite_de_la_barre", unite, atelier.VERT)
    barres = dix("barre_de_la_plaque", barre, atelier.BLEU)
    plaques = dix("plaque_du_cube", plaque, atelier.ROUGE)
    # Les légendes, au-dessus de chaque tas : 1, 10, 100, 1 000.
    for texte, x, haut in (("1", X_UNITE, PAS), ("10", X_BARRE, 10 * PAS + 9 * ECART),
                           ("100", X_PLAQUE, 10 * PAS + 0.25), ("1 000", X_CUBE, 10 * PAS + 0.7)):
        atelier.legende(texte, (x, 0.0, haut + 0.35))

    def poser(u):
        referme = 1 - physique.douceur((u - 0.80) / 0.15)      # à la fin, tout se resserre
        e1, e2, e3 = (ECART * physique.douceur((u - debut) / 0.12) * referme for debut in (0.08, 0.26, 0.44))
        for i in range(10):
            atelier.deplacer(unites[i], (X_BARRE, 0.0, i * (PAS + e1)))            # en hauteur
            atelier.deplacer(barres[i], (X_PLAQUE + (i - 4.5) * (PAS + e2), 0.0, 0.0))   # en largeur
            atelier.deplacer(plaques[i], (X_CUBE, (i - 4.5) * (PAS + e3), 0.0))    # en profondeur

    return atelier.Figure(poser, images=144, instant=0.65)


if __name__ == "__main__":
    atelier.lancer("14_puissances_de_dix", construire, __doc__)
