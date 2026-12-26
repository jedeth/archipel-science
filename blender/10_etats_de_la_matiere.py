"""
10 · SOLIDE, LIQUIDE, GAZ
=========================
Pour les cartes : « Solide, liquide, gaz » (île Tri, étape 1) et « Les grains qui
gigotent » (île Chaud, étape 7).

Trois boîtes de verre. À gauche le solide : les grains sont rangés et serrés, ils vibrent
sur place. Au milieu le liquide : les grains sont tout aussi serrés, mais ils glissent les
uns sur les autres. À droite le gaz : quelques grains, très éloignés, qui filent en ligne
droite et rebondissent sur les parois.

CE QUI EST EXACT
  Le solide et le liquide contiennent le même nombre de grains (57) et prennent presque la
  même place : c'est pour cela qu'on ne peut comprimer ni l'un ni l'autre. Dans le solide
  les grains gardent leurs voisins, dans le liquide ils en changent. Dans le gaz, ils vont
  tout droit entre deux chocs.
CE QUI EST ARRANGÉ
  Ce sont trois modèles, pas une simulation. Le gaz devrait être mille fois plus vide : on
  ne verrait qu'un grain de temps en temps. Ses grains se traversent sans se cogner entre
  eux. Les vitesses sont choisies pour que la boucle se referme.

    blender --background --python 10_etats_de_la_matiere.py -- --animation
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

RAYON = 0.15                   # le rayon d'un grain
PAS = 0.31                     # la distance entre deux grains qui se touchent presque
COTE = 2.0                     # le côté d'une boîte
BOITES = {"solide": -2.6, "liquide": 0.0, "gaz": 2.6}        # la place de chaque boîte, en x


def la_boite(x):
    """Les douze arêtes d'une boîte, en fils sombres."""
    d, aretes = COTE / 2, []
    for a in (-d, d):
        for b in (-d, d):
            aretes.append(geo.cylindre((x + a, b, 0.0), (x + a, b, COTE), 0.018, cotes=8))
            aretes.append(geo.cylindre((x - d, a, b + d), (x + d, a, b + d), 0.018, cotes=8))
            aretes.append(geo.cylindre((x + a, -d, b + d), (x + a, d, b + d), 0.018, cotes=8))
    return geo.fusion(*aretes)


def une_couche():
    """Dix-neuf places en nid d'abeille : une au centre, six autour, douze autour encore."""
    places = [(0.0, 0.0)]
    for k in range(6):
        a = math.radians(60 * k)
        places.append((PAS * math.cos(a), PAS * math.sin(a)))
        places.append((2 * PAS * math.cos(a), 2 * PAS * math.sin(a)))
        b = math.radians(60 * k + 30)
        places.append((math.sqrt(3) * PAS * math.cos(b), math.sqrt(3) * PAS * math.sin(b)))
    return places


def construire(opts):
    atelier.cadre(opts, 1600, 720)
    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 0.95), largeur=8.3, hauteur=3.1, direction=(0.0, -1.0, 0.4))

    verre = atelier.matiere("verre", "#dfeaf2", rugosite=0.05, alpha=0.12, ombre=False)
    encre = atelier.matiere("aretes", atelier.ENCRE, rugosite=0.6)
    couleurs = {"solide": atelier.BLEU, "liquide": atelier.EAU, "gaz": atelier.ROUGE}
    for nom, x in BOITES.items():
        atelier.objet(f"verre_{nom}", geo.pave((x, 0.0, COTE / 2), (COTE, COTE, COTE)), verre)
        atelier.objet(f"aretes_{nom}", la_boite(x), encre)
        atelier.legende(nom if nom != "gaz" else "gaz (en vrai, mille fois plus vide)", (x, 0.0, COTE + 0.35))

    hasard = random.Random(7)                                  # toujours le même tirage
    modele = None
    grains = {"solide": [], "liquide": [], "gaz": []}

    def un_grain(nom):
        """Tous les grains d'une boîte partagent la même forme : Blender n'en garde qu'une."""
        nonlocal modele
        rang = sum(len(liste) for liste in grains.values())
        if not grains[nom]:
            modele = atelier.objet(f"grain_{nom}_0", geo.sphere(RAYON, meridiens=20, paralleles=10),
                                   atelier.matiere(f"grain_{nom}", couleurs[nom], rugosite=0.35))
            return modele
        return atelier.copie(modele, f"grain_{nom}_{rang}")

    # Le solide : trois couches en nid d'abeille, la deuxième décalée dans les creux.
    for etage in range(3):
        dx, dy = (PAS / 2, PAS * math.sqrt(3) / 6) if etage == 1 else (0.0, 0.0)
        for x, y in une_couche():
            repos = (BOITES["solide"] + x + dx, y + dy, RAYON + etage * PAS * math.sqrt(2.0 / 3.0))
            # Chaque grain tremble à sa façon : un nombre entier de fois par boucle.
            tremble = [(hasard.choice((4, 5, 6, 7)), hasard.uniform(0, 2 * math.pi)) for _ in range(3)]
            grains["solide"].append((un_grain("solide"), repos, tremble))

    # Le liquide : les mêmes 57 grains, en anneaux qui glissent les uns contre les autres.
    for etage in range(3):
        z = RAYON + etage * PAS
        for anneau, (rayon, nombre) in enumerate(((0.0, 1), (0.33, 6), (0.66, 12))):
            sens = (1 if (anneau + etage) % 2 == 0 else -1)
            for k in range(nombre):
                depart = 2 * math.pi * k / nombre + 0.35 * etage
                grains["liquide"].append((un_grain("liquide"), rayon, depart, sens * 2 * math.pi / nombre, z,
                                          hasard.choice((2, 3, 4)), hasard.choice((-1, 1))))

    # Le gaz : huit grains qui vont tout droit et rebondissent.
    bas, haut = -COTE / 2 + RAYON, COTE / 2 - RAYON
    for _ in range(8):
        depart = [hasard.uniform(bas, haut) for _ in range(3)]
        # Par boucle, un nombre entier d'allers-retours dans chaque direction.
        vitesse = [hasard.choice((-3, -2, -1, 1, 2, 3)) * 2 * (haut - bas) for _ in range(3)]
        grains["gaz"].append((un_grain("gaz"), depart, vitesse))

    def poser(u):
        tour = 2 * math.pi * u
        for grain, repos, tremble in grains["solide"]:
            atelier.deplacer(grain, tuple(repos[i] + 0.022 * math.sin(n * tour + phase)
                                          for i, (n, phase) in enumerate(tremble)))
        for grain, rayon, depart, glisse, z, n, signe in grains["liquide"]:
            angle = depart + glisse * u                        # un cran par boucle
            # Chaque grain s'écarte un peu de son anneau, et y revient pile à la fin de la
            # boucle : c'est là qu'il prend la place de son voisin, sans que rien ne saute.
            r = rayon + (0.012 * signe * math.sin(n * tour) if rayon else 0.0)
            atelier.deplacer(grain, (BOITES["liquide"] + r * math.cos(angle), r * math.sin(angle), z))
        for grain, depart, vitesse in grains["gaz"]:
            x, y, z = (physique.va_et_vient(depart[i], vitesse[i], u, bas, haut) for i in range(3))
            atelier.deplacer(grain, (BOITES["gaz"] + x, y, z + COTE / 2))

    return atelier.Figure(poser, images=144, instant=0.1)


if __name__ == "__main__":
    atelier.lancer("10_etats_de_la_matiere", construire, __doc__)
