"""
11 · LES PARTS DU GÂTEAU
========================
Pour l'île « Les parts du gâteau » (étapes parts1 à parts5).

Un gâteau rond, coupé en parts égales. Quelques parts glissent vers l'extérieur l'une
après l'autre, puis reviennent : trois parts sur huit, c'est la fraction 3/8.

CE QUI EST EXACT
  Toutes les parts ont le même angle, donc la même taille. Avec --compare, le second
  gâteau a le même rayon : on peut comparer les fractions à l'œil (4/8 et 2/4 laissent
  le même vide).

    blender --background --python 11_gateau.py -- --animation
    blender --background --python 11_gateau.py -- --parts 6 --prises 1
    blender --background --python 11_gateau.py -- --parts 8 --prises 4 --compare 4:2 --animation
    blender --background --python 11_gateau.py -- --pizza --parts 4 --prises 1
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

RAYON = 2.0                    # le rayon du gâteau
SORTIE = 0.9                   # de combien une part glisse vers l'extérieur


def options(lecteur):
    lecteur.add_argument("--parts", type=int, default=8, help="en combien de parts le gâteau est coupé")
    lecteur.add_argument("--prises", type=int, default=3, help="combien de parts on prend")
    lecteur.add_argument("--compare", default="", help="un second gâteau à côté, écrit PARTS:PRISES (4:2)")
    lecteur.add_argument("--pizza", action="store_true", help="une pizza à la place du gâteau")


def construire(opts):
    parts = min(24, max(1, getattr(opts, "parts", 8)))
    prises = min(parts, max(0, getattr(opts, "prises", 3)))
    pizza = getattr(opts, "pizza", False)
    gateaux = [(parts, prises)]
    if getattr(opts, "compare", ""):
        try:
            p2, k2 = (int(v) for v in opts.compare.split(":"))
        except ValueError:
            raise SystemExit("--compare s'écrit comme 4:2 (quatre parts, deux prises)")
        p2 = min(24, max(1, p2))
        gateaux.append((p2, min(p2, max(0, k2))))
    deux = len(gateaux) == 2

    if deux:
        atelier.cadre(opts, 1600, 720)
    atelier.decor(fond=9.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, -0.2, 0.3), largeur=13.0 if deux else 6.6, hauteur=4.7,
                   direction=(0.0, -1.0, 0.9))

    if pizza:
        # (nom, couleur, bas, haut, rayon) : la pâte, puis la garniture, un peu en retrait.
        couches = [("pate", "#d9a05b", 0.0, 0.12, RAYON), ("garniture", "#e9b949", 0.12, 0.16, RAYON - 0.18)]
        fruit = ("#b5352c", 0.2)                               # une rondelle de saucisson
    else:
        couches = [("genoise", "#e7c98f", 0.0, 0.35, RAYON), ("creme", "#fbf3df", 0.35, 0.45, RAYON),
                   ("genoise_haut", "#e7c98f", 0.45, 0.8, RAYON), ("glacage", "#6b3f2a", 0.8, 0.88, RAYON)]
        fruit = (atelier.ROUGE, 0.14)                          # une cerise
    matieres = {nom: atelier.matiere(nom, couleur, rugosite=0.7) for nom, couleur, _, _, _ in couches}
    matieres["fruit"] = atelier.matiere("fruit", fruit[0], rugosite=0.3)
    assiette = atelier.matiere("assiette", "#f6f6f2", rugosite=0.25)
    dessus = couches[-1][3]

    mobiles = []                                               # (repère de la part, sa direction, son rang, combien de prises)
    for rang_gateau, (nombre, combien) in enumerate(gateaux):
        cx = (-3.3 + 6.6 * rang_gateau) if deux else 0.0
        atelier.objet(f"assiette_{rang_gateau}", geo.cylindre((cx, 0.0, 0.0), (cx, 0.0, 0.06), RAYON + 0.45, cotes=96), assiette)
        angle = 2 * math.pi / nombre
        # Les parts prises sont devant, face à nous : on commence un peu à gauche du devant.
        debut = -math.pi / 2 - combien * angle / 2
        for n in range(nombre):
            a0, a1 = debut + n * angle, debut + (n + 1) * angle
            milieu = (a0 + a1) / 2
            part = atelier.vide(f"part_{rang_gateau}_{n}", (cx, 0.0, 0.06))
            for nom, _, bas, haut, rayon in couches:
                atelier.objet(f"{nom}_{rang_gateau}_{n}", geo.secteur(rayon, bas, haut, a0, a1),
                              matieres[nom], parent=part)
            # Le fruit, au milieu de la part (sauf si les parts sont trop fines).
            if nombre <= 16:
                place = (0.68 * RAYON * math.cos(milieu), 0.68 * RAYON * math.sin(milieu))
                if pizza:
                    forme = geo.cylindre((place[0], place[1], dessus), (place[0], place[1], dessus + 0.03), fruit[1])
                else:
                    forme = geo.sphere(fruit[1], (place[0], place[1], dessus + fruit[1] * 0.8))
                atelier.objet(f"fruit_{rang_gateau}_{n}", forme, matieres["fruit"], parent=part)
            if n < combien:
                mobiles.append((part, (cx, 0.0, 0.06), (math.cos(milieu), math.sin(milieu)), n, combien))

    def poser(u):
        retour = physique.douceur((u - 0.78) / 0.15)           # à la fin, tout revient
        for part, repos, (dx, dy), n, combien in mobiles:
            depart = 0.08 + 0.4 * n / combien                  # les parts sortent l'une après l'autre
            sortie = SORTIE * physique.douceur((u - depart) / 0.12) * (1 - retour)
            atelier.deplacer(part, (repos[0] + sortie * dx, repos[1] + sortie * dy, repos[2]))

    nom = ("11_pizza" if pizza else "11_gateau") + "".join(f"_{k}_sur_{p}" for p, k in gateaux)
    if (parts, prises, pizza, deux) == (8, 3, False, False):
        nom = None
    return atelier.Figure(poser, images=120, instant=0.65, nom=nom)


if __name__ == "__main__":
    atelier.lancer("11_gateau", construire, __doc__, options)
