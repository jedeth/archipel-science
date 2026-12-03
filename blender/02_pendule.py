"""
02 · LE PENDULE
===============
Pour les cartes : « Le lustre de Pise » (épisode 2) et « L'horloge qui retarde » (épisode 6a).

Trois figures dans ce fichier, au choix avec --mode :

  simple   un pendule d'un mètre devant un rapporteur. Un aller-retour dure 2 secondes :
           la boucle de 48 images est presque en temps réel.
  horloge  deux pendules, l'un quatre fois plus court que l'autre. Le court va exactement
           deux fois plus vite : la période varie comme la racine carrée de la longueur.
  vague    douze pendules de plus en plus courts. Ils partent ensemble, se décalent,
           dessinent des vagues, et se retrouvent tous ensemble à la fin de la boucle.

CE QUI EST EXACT
  Le mouvement n'est pas le « cosinus » des petits angles : il est calculé à partir de la
  vraie loi du pendule (voir commun/physique.py). Les longueurs de la vague sont calculées
  pour que chaque pendule fasse un aller-retour de plus que son voisin pendant la boucle.
CE QUI EST ARRANGÉ
  Aucun frottement. La vague est jouée un peu plus vite que la réalité (16 s en 12 s).

    blender --background --python 02_pendule.py -- --animation
    blender --background --python 02_pendule.py -- --mode horloge --animation
    blender --background --python 02_pendule.py -- --mode vague --animation
    blender --background --python 02_pendule.py -- --amplitude 60      (un grand angle)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique


def options(lecteur):
    lecteur.add_argument("--mode", choices=("simple", "horloge", "vague"), default="simple")
    lecteur.add_argument("--amplitude", type=float, default=0.0,
                         help="l'angle de départ, en degrés (20 par défaut, 15 pour la vague)")


def place_de_la_bille(attache, longueur, angle):
    """La bille est au bout d'un fil de longueur donnée, écarté de « angle » de la verticale.
    Le pendule se balance de gauche à droite (le long de x)."""
    return (attache[0] + longueur * math.sin(angle), attache[1], attache[2] - longueur * math.cos(angle))


def construire(opts):
    mode = getattr(opts, "mode", "simple")
    degres = getattr(opts, "amplitude", 0.0) or (15.0 if mode == "vague" else 20.0)
    amplitude = math.radians(degres)

    atelier.decor()
    atelier.eclairage(opts)
    bois = atelier.matiere("bois", atelier.BOIS, rugosite=0.7)
    acier = atelier.matiere("acier", atelier.ACIER, rugosite=0.25, metal=1.0)
    fil_mat = atelier.matiere("fil", atelier.ENCRE, rugosite=0.6)
    encre = atelier.matiere("encre", atelier.ENCRE, rugosite=0.6)

    pendules = []            # (objet fil, objet bille, attache, longueur à l'écran, mouvement, tours)

    def ajouter(rang, attache, longueur_m, echelle, rayon, tours, matiere):
        """Un pendule de plus. « tours » : combien d'allers-retours il fait pendant la boucle."""
        mouvement = physique.Pendule(longueur_m, physique.G_TERRE, amplitude)
        longueur = longueur_m * echelle
        bas = place_de_la_bille(attache, longueur, amplitude)
        fil = atelier.objet(f"fil_{rang}", geo.cylindre(attache, bas, 0.012, cotes=8, bouchons=False), fil_mat)
        bille = atelier.objet(f"bille_{rang}", geo.sphere(rayon), matiere)
        pendules.append((fil, bille, attache, longueur, mouvement, tours))

    if mode == "vague":
        nombre, premier, duree = 12, 16, 16.0
        echelle = 16.0                                          # 1 m = 16 unités : ils sont petits
        longueurs = physique.longueurs_de_la_vague(nombre, duree, premier, amplitude=amplitude)
        haut = longueurs[0] * echelle + 0.9
        ecart = 0.46
        # Le plus court devant, le plus long au fond.
        for n in range(nombre):
            y = (nombre - 1 - n) * ecart - (nombre - 1) * ecart / 2
            rouge = atelier.matiere(f"bille_{n}", atelier.ROUGE if n % 2 == 0 else atelier.BLEU, rugosite=0.3)
            ajouter(n, (0.0, y, haut), longueurs[n], echelle, 0.19, premier + n, rouge)
        y_bout = (nombre - 1) * ecart / 2 + 0.5
        atelier.objet("portique", geo.fusion(
            geo.cylindre((0.0, -y_bout, haut), (0.0, y_bout, haut), 0.05),
            geo.cylindre((0.0, -y_bout, haut), (-0.9, -y_bout, 0.0), 0.05),
            geo.cylindre((0.0, -y_bout, haut), (0.9, -y_bout, 0.0), 0.05),
            geo.cylindre((0.0, y_bout, haut), (-0.9, y_bout, 0.0), 0.05),
            geo.cylindre((0.0, y_bout, haut), (0.9, y_bout, 0.0), 0.05)), bois)
        atelier.cadre(opts, 960, 1200)                          # une image en hauteur
        # Le portique est profond : ses pieds de devant, plus près de la caméra, descendent
        # plus bas dans l'image que le calcul à plat ne le prévoit. D'où la marge plus large.
        atelier.camera(centre=(0.0, 0.0, haut / 2 - 0.35), largeur=4.6, hauteur=haut + 2.3,
                       direction=(0.3, -1.0, 0.5), marge=1.3)
        images, instant = 288, 0.10
    else:
        echelle = 4.0                                           # 1 m = 4 unités
        haut = 5.0
        if mode == "horloge":
            ajouter(0, (-1.3, 0.0, haut), 1.0, echelle, 0.26, 1, acier)
            ajouter(1, (1.3, 0.0, haut), 0.25, echelle, 0.26, 2, acier)
            attaches = [(-1.3, 0.0, haut), (1.3, 0.0, haut)]
            largeur = 7.2
        else:
            ajouter(0, (0.0, 0.0, haut), 1.0, echelle, 0.26, 1, acier)
            attaches = [(0.0, 0.0, haut)]
            largeur = 5.4
        # La potence : une barre en haut, sur deux montants.
        demi = largeur / 2 - 0.2
        atelier.objet("potence", geo.fusion(
            geo.cylindre((-demi, 0.5, haut + 0.06), (demi, 0.5, haut + 0.06), 0.07),
            geo.cylindre((-demi, 0.5, 0.0), (-demi, 0.5, haut + 0.1), 0.07),
            geo.cylindre((demi, 0.5, 0.0), (demi, 0.5, haut + 0.1), 0.07),
            *[geo.cylindre((x, 0.5, haut + 0.06), (x, -0.02, haut), 0.04) for x, _, _ in attaches]), bois)
        # Le rapporteur : un trait tous les 5 degrés, plus long tous les 10, de −60° à +60°.
        traits = []
        for x, y, z in attaches:
            for d in range(-60, 61, 5):
                a = math.radians(d)
                r1 = 1.5
                r2 = r1 + (0.22 if d % 10 == 0 else 0.12) + (0.1 if d == 0 else 0.0)
                p1 = (x + r1 * math.sin(a), 0.3, z - r1 * math.cos(a))
                p2 = (x + r2 * math.sin(a), 0.3, z - r2 * math.cos(a))
                traits.append(geo.cylindre(p1, p2, 0.014, cotes=6))
        atelier.objet("rapporteur", geo.fusion(*traits), encre)
        atelier.camera(centre=(0.0, 0.0, haut / 2 + 0.15), largeur=largeur, hauteur=haut + 0.9,
                       direction=(0.12, -1.0, 0.08))
        images, instant = 48, 0.0

    def poser(u):
        for fil, bille, attache, longueur, mouvement, tours in pendules:
            # Pendant la boucle, ce pendule fait « tours » allers-retours complets.
            angle = mouvement.angle(u * tours * mouvement.periode)
            place = place_de_la_bille(attache, longueur, angle)
            atelier.deplacer(bille, place)
            atelier.remplacer(fil, geo.cylindre(attache, place, 0.012, cotes=8, bouchons=False))

    nom = None if mode == "simple" else f"02_pendule_{mode}"
    return atelier.Figure(poser, images=images, instant=instant, nom=nom)


if __name__ == "__main__":
    atelier.lancer("02_pendule", construire, __doc__, options)
