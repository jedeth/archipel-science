# -*- coding: utf-8 -*-
# =============================================================================
# ASSEMBLER DES PHOTOS D'ÉCRAN EN PLANCHES
# =============================================================================
# Les scripts « jouer_….py » rangent des photos de chaque écran dans le dossier « vues ».
# Ce script en colle plusieurs côte à côte, sur une même image (une « planche »), pour les
# regarder d'un coup d'œil : on voit tout de suite un texte coupé, un dessin qui déborde.
#
# MODE D'EMPLOI, depuis le dossier « vues » :
#
#     python ../planche.py <nom de sortie> <nombre par ligne> <image> <image> ...
#
#   exemple :  python ../planche.py v3-planche 4 v3-1a-vibre.png v3-2b-fort.png v3-5c-tableau.png
#   fabrique : v3-planche-1.png  (puis v3-planche-2.png s'il y a plus de 4 images, etc.)
#
# IL FAUT la bibliothèque Pillow :  pip install pillow
# =============================================================================

import sys                 # pour lire ce qui est écrit après le nom du script
from PIL import Image      # Pillow : ouvrir, redimensionner et coller des images

# sys.argv est la liste des mots de la ligne de commande : [0] est le nom du script, [1] le
# nom de sortie, [2] le nombre d'images par ligne, et tout le reste, les images.
if len(sys.argv) < 4:
    sys.exit("Usage : python planche.py <nom de sortie> <nombre par ligne> <image> <image> ...")
sortie, par_ligne, noms = sys.argv[1], int(sys.argv[2]), sys.argv[3:]

LARGEUR = 384              # la largeur donnée à chaque photo, en points (celle d'un téléphone)
ECART = 8                  # la bande grise entre deux photos

# On ouvre chaque photo, et on la ramène à la même largeur en gardant ses proportions.
images = []
for nom in noms:
    image = Image.open(nom).convert("RGB")
    images.append(image.resize((LARGEUR, round(image.height * LARGEUR / image.width))))

# On avance dans la liste par paquets de « par_ligne » photos : un paquet fait une planche.
for debut in range(0, len(images), par_ligne):
    lot = images[debut:debut + par_ligne]
    # La planche est aussi haute que la plus haute photo du paquet ; son fond est gris.
    planche = Image.new("RGB", (LARGEUR * len(lot) + ECART * (len(lot) - 1), max(i.height for i in lot)), "#888888")
    # enumerate donne à la fois le rang de la photo (0, 1, 2…) et la photo.
    for rang, image in enumerate(lot):
        planche.paste(image, (rang * (LARGEUR + ECART), 0))
    # « // » est la division entière : le premier paquet porte le numéro 1, le suivant 2…
    nom_de_la_planche = sortie + "-" + str(debut // par_ligne + 1) + ".png"
    planche.save(nom_de_la_planche)
    print(nom_de_la_planche, planche.size)
