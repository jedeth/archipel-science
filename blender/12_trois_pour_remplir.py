"""
12 · TROIS CÔNES POUR UN CYLINDRE
=================================
Pour les cartes : « Trois pour remplir » (île Plein, étape 7) et « La boule dans la
boîte » (île Plein, étape 8).

Un cône de verre, pointe en bas, au-dessus d'un cylindre de même largeur et de même
hauteur. Le cône se remplit au robinet, puis se vide dans le cylindre. Il faut le faire
trois fois, exactement, pour remplir le cylindre.

CE QUI EST EXACT
  Le volume d'un cône est le tiers de celui du cylindre de même base et de même hauteur.
  L'eau ne se perd pas : ce qui sort du cône est exactement ce qui monte dans le cylindre.
  Dans le cône, le niveau ne descend pas régulièrement : il varie comme la racine cubique
  du volume restant. À moitié vide, le cône est encore plein à 79 % de sa hauteur.
  Avec --mode archimede : le cône, la boule et le cylindre de même largeur et de même
  hauteur ont des volumes dans le rapport 1, 2, 3. C'est la découverte dont Archimède
  était le plus fier.
CE QUI EST ARRANGÉ
  L'eau coule à débit constant et le cône se vide par sa pointe comme par un robinet.
  En vrai, il coulerait de moins en moins vite. Le cylindre se vide tout seul à la fin
  pour que la boucle recommence.

    blender --background --python 12_trois_pour_remplir.py -- --animation
    blender --background --python 12_trois_pour_remplir.py -- --mode archimede --animation
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commun import atelier, geometrie as geo, physique

RAYON = 1.0                    # le rayon du cylindre, et de l'ouverture du cône
HAUTEUR = 2.0                  # la hauteur du cylindre, et celle du cône
POINTE = 2.5                   # la hauteur de la pointe du cône
SERRE = 0.97                   # l'eau est un peu plus étroite que le verre qui la contient


def options(lecteur):
    lecteur.add_argument("--mode", choices=("cone", "archimede"), default="cone")


def un_anneau(z, rayon, centre_x=0.0):
    """Un trait de graduation autour d'un verre."""
    points = [(centre_x + rayon * math.cos(2 * math.pi * k / 96), rayon * math.sin(2 * math.pi * k / 96), z)
              for k in range(96)]
    return geo.tube(points, 0.014, cotes=6, ferme=True, normale=(0.0, 0.0, 1.0))


def construire(opts):
    if getattr(opts, "mode", "cone") == "archimede":
        return archimede(opts)
    atelier.cadre(opts, 900, 1200)
    atelier.decor()
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 2.65), largeur=3.2, hauteur=5.6, direction=(0.0, -1.0, 0.16))

    verre = atelier.matiere("verre", "#dfeaf2", rugosite=0.05, alpha=0.16, ombre=False)
    eau = atelier.matiere("eau", atelier.EAU, rugosite=0.1, alpha=0.8)
    encre = atelier.matiere("traits", atelier.ENCRE, rugosite=0.6)
    acier = atelier.matiere("robinet", atelier.ACIER, rugosite=0.3, metal=1.0)

    atelier.objet("cylindre_de_verre", geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, HAUTEUR + 0.1), RAYON,
                                                    cotes=96, bouchons=False), verre)
    atelier.objet("cone_de_verre", geo.cone((0.0, 0.0, POINTE + HAUTEUR), (0.0, 0.0, POINTE), RAYON,
                                            cotes=96, bouchon=False), verre)
    atelier.objet("graduations", geo.fusion(*(un_anneau(HAUTEUR * k / 3, RAYON + 0.005) for k in (1, 2, 3))), encre)
    atelier.objet("bord_du_cone", un_anneau(POINTE + HAUTEUR, RAYON + 0.005), encre)
    # Le robinet : un tuyau coudé qui arrive par la droite.
    haut = POINTE + HAUTEUR + 0.75
    atelier.objet("robinet", geo.fusion(
        geo.cylindre((1.5, 0.0, haut), (0.0, 0.0, haut), 0.09),
        geo.sphere(0.09, (0.0, 0.0, haut)),
        geo.cylindre((0.0, 0.0, haut), (0.0, 0.0, haut - 0.25), 0.09)), acier)
    bec = haut - 0.25
    atelier.legende("le cône", (RAYON + 0.35, 0.0, POINTE + 0.75 * HAUTEUR))
    atelier.legende("le cylindre", (RAYON + 0.35, 0.0, 0.5 * HAUTEUR))

    eau_du_cone = atelier.objet("eau_du_cone", geo.cone((0.0, 0.0, POINTE + 1.0), (0.0, 0.0, POINTE), 0.5), eau)
    eau_du_cylindre = atelier.objet("eau_du_cylindre", geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 1.0), 0.5), eau)
    filet_du_robinet = atelier.objet("filet_du_robinet", geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 1.0), 0.04), eau)
    filet_du_cone = atelier.objet("filet_du_cone", geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 1.0), 0.04), eau)

    def poser(u):
        # La boucle a quatre temps : trois cônes versés l'un après l'autre, puis la vidange.
        temps = min(3, int(4 * u))
        w = 4 * u - temps                                      # où on en est dans ce temps, de 0 à 1
        robinet = verse = False
        if temps < 3:
            if w < 0.30:                                       # le cône se remplit
                dans_le_cone, robinet = physique.douceur(w / 0.30), w > 0.01
                dans_le_cylindre = temps / 3
            elif w < 0.38:                                     # un instant pour le voir plein
                dans_le_cone, dans_le_cylindre = 1.0, temps / 3
            elif w < 0.92:                                     # il se vide dans le cylindre
                parti = (w - 0.38) / 0.54
                dans_le_cone, dans_le_cylindre, verse = 1.0 - parti, (temps + parti) / 3, True
            else:
                dans_le_cone, dans_le_cylindre = 0.0, (temps + 1) / 3
        else:                                                  # le cylindre plein, puis il se vide
            dans_le_cone = 0.0
            dans_le_cylindre = 1.0 - physique.douceur((w - 0.35) / 0.55)

        h_cone = HAUTEUR * physique.niveau_dans_le_cone(dans_le_cone)
        h_cylindre = HAUTEUR * dans_le_cylindre
        atelier.montrer(eau_du_cone, h_cone > 0.02)
        if h_cone > 0.02:
            atelier.remplacer(eau_du_cone, geo.cone((0.0, 0.0, POINTE + h_cone), (0.0, 0.0, POINTE),
                                                    SERRE * RAYON * h_cone / HAUTEUR, cotes=96))
        atelier.montrer(eau_du_cylindre, h_cylindre > 0.01)
        if h_cylindre > 0.01:
            atelier.remplacer(eau_du_cylindre, geo.cylindre((0.0, 0.0, 0.005), (0.0, 0.0, h_cylindre),
                                                            SERRE * RAYON, cotes=96))
        atelier.montrer(filet_du_robinet, robinet)
        if robinet:
            atelier.remplacer(filet_du_robinet, geo.cylindre((0.0, 0.0, bec), (0.0, 0.0, POINTE + h_cone), 0.04, cotes=12))
        atelier.montrer(filet_du_cone, verse)
        if verse:
            atelier.remplacer(filet_du_cone, geo.cylindre((0.0, 0.0, POINTE), (0.0, 0.0, h_cylindre), 0.04, cotes=12))

    return atelier.Figure(poser, images=288, instant=0.40)


def archimede(opts):
    """Le cône, la boule et le cylindre, chacun à côté du verre qui mesure son volume."""
    r = 0.8                                                    # le rayon commun ; la hauteur commune vaut 2 r
    atelier.cadre(opts, 1600, 640)
    atelier.decor(fond=5.0)
    atelier.eclairage(opts)
    atelier.camera(centre=(0.0, 0.0, 0.85), largeur=12.4, hauteur=2.5, direction=(0.0, -1.0, 0.3))

    verre = atelier.matiere("verre", "#dfeaf2", rugosite=0.05, alpha=0.16, ombre=False)
    eau = atelier.matiere("eau", atelier.EAU, rugosite=0.1, alpha=0.8)
    encre = atelier.matiere("traits", atelier.ENCRE, rugosite=0.6)
    solides = {
        "cone": (geo.cone((0.0, 0.0, 0.0), (0.0, 0.0, 2 * r), r, cotes=96), atelier.OR),
        "boule": (geo.sphere(r, (0.0, 0.0, r), meridiens=64, paralleles=32), atelier.ROUGE),
        "cylindre": (geo.cylindre((0.0, 0.0, 0.0), (0.0, 0.0, 2 * r), r, cotes=96), atelier.VERT),
    }
    niveaux = []
    for rang, (nom, (forme, couleur)) in enumerate(solides.items()):
        x = -4.2 + 4.2 * rang
        atelier.objet(nom, geo.deplace(forme, (x - 0.95, 0.0, 0.0)), atelier.matiere(nom, couleur, rugosite=0.4))
        atelier.objet(f"verre_{nom}", geo.cylindre((x + 0.95, 0.0, 0.0), (x + 0.95, 0.0, 2 * r + 0.08), r,
                                                   cotes=96, bouchons=False), verre)
        atelier.objet(f"traits_{nom}", geo.fusion(*(un_anneau(2 * r * k / 3, r + 0.005, x + 0.95) for k in (1, 2, 3))), encre)
        niveau = atelier.objet(f"eau_{nom}", geo.cylindre((x + 0.95, 0.0, 0.0), (x + 0.95, 0.0, 1.0), SERRE * r), eau)
        niveaux.append((niveau, x + 0.95, (rang + 1) / 3))     # un tiers, deux tiers, trois tiers
        atelier.legende({"cone": "le cône", "boule": "la boule", "cylindre": "le cylindre"}[nom],
                        (x - 0.95, 0.0, 2 * r + 0.45))

    def poser(u):
        # Les trois verres se remplissent ensemble, à la même vitesse : le premier s'arrête
        # au tiers, le deuxième aux deux tiers, le troisième est plein.
        monte = min(1.0, max(0.0, (u - 0.05) / 0.45))
        redescend = physique.douceur((u - 0.82) / 0.13)
        for niveau, x, part in niveaux:
            h = 2 * r * min(part, monte) * (1 - redescend)
            atelier.montrer(niveau, h > 0.01)
            if h > 0.01:
                atelier.remplacer(niveau, geo.cylindre((x, 0.0, 0.005), (x, 0.0, h), SERRE * r, cotes=96))

    return atelier.Figure(poser, images=144, instant=0.65, nom="12_boule_dans_la_boite")


if __name__ == "__main__":
    atelier.lancer("12_trois_pour_remplir", construire, __doc__, options)
