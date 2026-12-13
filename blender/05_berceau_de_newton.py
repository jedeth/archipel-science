"""
05 · LE BERCEAU DE NEWTON
=========================
Pour la carte : « Le carambolage » (île Pousser, étape 9).

Cinq billes d'acier pendent côte à côte. On écarte celle de gauche et on la lâche : elle
frappe la rangée, s'arrête net, et c'est la bille de droite qui part, seule. Elle revient,
frappe, et la première repart. Le mouvement et l'énergie traversent les trois billes du
milieu sans les bouger.

CE QUI EST EXACT
  Chaque bille qui se balance suit la vraie loi du pendule (12 cm sous les rails, lâcher
  à 35°). Dans un choc parfait entre billes identiques, la bille qui arrive s'arrête et
  celle qui était au repos repart avec la même vitesse : c'est ce qui est montré.
CE QUI EST ARRANGÉ
  C'est le berceau idéal. Dans un vrai, les billes du milieu frémissent et tout s'arrête
  en une minute. Le mouvement est ralenti deux fois (un aller-retour réel dure 0,71 s).

    blender --background --python 05_berceau_de_newton.py -- --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

ECHELLE = 30.0                 # 1 mètre = 30 unités : le berceau fait une vingtaine de cm
RAYON = 0.35                   # le rayon d'une bille, en unités de Blender
LONGUEUR = 0.12                # des rails au centre des billes, en mètres
ECART_DES_RAILS = 1.2          # les deux rails sont en y = −1,2 et y = +1,2
NOMBRE = 5


def construire(opts):
    longueur = LONGUEUR * ECHELLE
    repos = RAYON + 0.5                                         # la hauteur du centre des billes
    haut = repos + longueur                                     # la hauteur des rails
    mouvement = physique.Pendule(LONGUEUR, physique.G_TERRE, math.radians(35))

    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, haut / 2 + 0.1), largeur=8.6, hauteur=haut + 0.9,
                   direction=(0.3, -1.0, 0.22))

    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.15, metal=1.0)
    fil_mat = atelier.matiere("fil", atelier.ENCRE, rugosite=0.6)

    # Le portique : un socle, quatre montants, deux rails.
    morceaux = [geo.pave((0.0, 0.0, 0.1), (6.0, 3.2, 0.2))]
    for y in (-ECART_DES_RAILS, ECART_DES_RAILS):
        morceaux.append(geo.cylindre((-2.7, y, haut), (2.7, y, haut), 0.06))
        for x in (-2.7, 2.7):
            morceaux.append(geo.cylindre((x, y, 0.2), (x, y, haut), 0.06))
    atelier.objet("portique", geo.fusion(*morceaux), bois)

    def les_fils(x0, centre):
        """Deux fils en V, des deux rails jusqu'à la bille : elle ne peut se balancer que
        de gauche à droite."""
        return geo.fusion(
            geo.cylindre((x0, -ECART_DES_RAILS, haut), centre, 0.01, cotes=6, bouchons=False),
            geo.cylindre((x0, ECART_DES_RAILS, haut), centre, 0.01, cotes=6, bouchons=False))

    billes = []
    for n in range(NOMBRE):
        x0 = (n - (NOMBRE - 1) / 2) * 2 * RAYON               # les billes se touchent
        bille = atelier.objet(f"bille_{n}", geo.sphere(RAYON, meridiens=48, paralleles=24), acier)
        atelier.deplacer(bille, (x0, 0.0, repos))
        fils = atelier.objet(f"fils_{n}", les_fils(x0, (x0, 0.0, repos)), fil_mat)
        billes.append((bille, fils, x0))

    def poser(u):
        # L'angle d'un pendule seul qui ferait tout le trajet : négatif à gauche, positif à
        # droite. La bille de gauche le suit tant qu'il est négatif, celle de droite ensuite.
        angle = -mouvement.angle(u * mouvement.periode)
        for n in (0, NOMBRE - 1):
            bille, fils, x0 = billes[n]
            a = min(angle, 0.0) if n == 0 else max(angle, 0.0)
            centre = (x0 + longueur * math.sin(a), 0.0, haut - longueur * math.cos(a))
            atelier.deplacer(bille, centre)
            atelier.remplacer(fils, les_fils(x0, centre))

    return atelier.Figure(poser, images=36, instant=0.0)


if __name__ == "__main__":
    atelier.lancer("05_berceau_de_newton", construire, __doc__)
