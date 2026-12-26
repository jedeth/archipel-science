"""
LA TERRE : LES CONTINENTS ET LES COORDONNÉES
============================================
Sans Blender. Les côtes viennent de Natural Earth (commun/continents.json, écrit par
continents.mjs). Elles sont dessinées sur une carte plate (longitude en largeur, latitude en
hauteur : la « projection équirectangulaire »), que l'atelier enroule ensuite sur une sphère.

Repère des globes : l'axe des pôles est z (le nord en haut), la longitude 0 (Greenwich) est
du côté +x, la longitude 90° E du côté +y.
"""
import json
import math
import os

ICI = os.path.dirname(os.path.abspath(__file__))


def anneaux():
    with open(os.path.join(ICI, "continents.json"), "rb") as f:
        return json.loads(f.read().decode("utf-8"))["anneaux"]


def point(longitude, latitude, rayon=1.0, centre=(0.0, 0.0, 0.0)):
    """Le point du globe à cette longitude et cette latitude (en degrés)."""
    lo, la = math.radians(longitude), math.radians(latitude)
    return (centre[0] + rayon * math.cos(la) * math.cos(lo),
            centre[1] + rayon * math.cos(la) * math.sin(lo),
            centre[2] + rayon * math.sin(la))


def deroule(anneau):
    """Une côte qui traverse la longitude 180° saute de +180 à −180 : on la « déroule » pour
    qu'elle reste continue (des longitudes au-delà de 180 si besoin)."""
    sortie = [list(anneau[0])]
    for lon, lat in anneau[1:]:
        precedente = sortie[-1][0]
        while lon - precedente > 180:
            lon -= 360
        while lon - precedente < -180:
            lon += 360
        sortie.append([lon, lat])
    return sortie


def carte_plate(chemin, largeur=2048, mer="#3f7fc0", terre="#6fae5a", glace=None):
    """Dessine les continents sur une carte plate de largeur × largeur/2 pixels et l'écrit en
    PNG. « glace » : une couleur pour l'Antarctique et le Groenland (au-delà de 60° de
    latitude moyenne), ou None. Rend le chemin."""
    from PIL import Image, ImageDraw
    hauteur = largeur // 2
    image = Image.new("RGB", (largeur, hauteur), mer)
    dessin = ImageDraw.Draw(image)

    def pixel(lon, lat):
        return ((lon + 180.0) / 360.0 * largeur, (90.0 - lat) / 180.0 * hauteur)

    for anneau in anneaux():
        a = deroule(anneau)
        lat_moyenne = sum(abs(lat) for _, lat in a) / len(a)
        couleur = glace if glace and lat_moyenne > 60 else terre
        # Une côte qui fait le tour du monde (l'Antarctique) se referme par le pôle.
        if abs(a[-1][0] - a[0][0]) > 300:
            pole = -90.0 if sum(lat for _, lat in a) < 0 else 90.0
            a = a + [[a[-1][0], pole], [a[0][0], pole]]
        for decalage in (-360, 0, 360):                        # déroulée, elle peut dépasser d'un bord
            dessin.polygon([pixel(lon + decalage, lat) for lon, lat in a], fill=couleur)
    image.save(chemin)
    return chemin


def part_des_terres(chemin, terre="#6fae5a"):
    """La part de la surface du globe couverte par la couleur « terre » sur la carte plate
    (chaque ligne pèse cos(latitude)). Sert aux essais : environ 29 % en vrai."""
    from PIL import Image
    image = Image.open(chemin).convert("RGB")
    l, h = image.size
    cible = tuple(int(terre[i:i + 2], 16) for i in (1, 3, 5))
    px = image.load()
    total = couvert = 0.0
    for j in range(0, h, 2):
        poids = math.cos(math.radians(90.0 - (j + 0.5) / h * 180.0))
        for i in range(0, l, 4):
            total += poids
            if px[i, j] == cible:
                couvert += poids
    return couvert / total


def parallele(latitude, rayon=1.0, n=180):
    """Un parallèle : le cercle de latitude donnée."""
    return [point(360.0 * k / n, latitude, rayon) for k in range(n)]


def meridien(longitude, rayon=1.0, n=90):
    """Un méridien : le demi-cercle d'un pôle à l'autre."""
    return [point(longitude, -90.0 + 180.0 * k / n, rayon) for k in range(n + 1)]
