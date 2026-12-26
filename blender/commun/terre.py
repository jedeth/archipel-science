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


def _couleur(texte):
    return bytes(int(texte[i:i + 2], 16) for i in (1, 3, 5))


def dessiner_la_carte(largeur=2048, mer="#3f7fc0", terre="#6fae5a", glace=None):
    """Les continents sur une carte plate de largeur × largeur/2 pixels, en Python pur (le
    Python de Blender n'a pas Pillow) : rend les lignes de l'image, de haut en bas, chacune un
    bytearray RGB. « glace » : une couleur pour l'Antarctique et le Groenland (au-delà de 60°
    de latitude moyenne), ou None. Un pixel est terre si son centre est dans une côte."""
    hauteur = largeur // 2
    c_mer, c_terre = _couleur(mer), _couleur(terre)
    c_glace = _couleur(glace) if glace else c_terre
    lignes = [bytearray(c_mer * largeur) for _ in range(hauteur)]

    def pixel(lon, lat):
        return ((lon + 180.0) / 360.0 * largeur, (90.0 - lat) / 180.0 * hauteur)

    for anneau in anneaux():
        a = deroule(anneau)
        lat_moyenne = sum(abs(lat) for _, lat in a) / len(a)
        couleur = c_glace if glace and lat_moyenne > 60 else c_terre
        # Une côte qui fait le tour du monde (l'Antarctique) se referme par le pôle.
        if abs(a[-1][0] - a[0][0]) > 300:
            pole = -90.0 if sum(lat for _, lat in a) < 0 else 90.0
            a = a + [[a[-1][0], pole], [a[0][0], pole]]
        for decalage in (-360, 0, 360):                        # déroulée, elle peut dépasser d'un bord
            sommets = [pixel(lon + decalage, lat) for lon, lat in a]
            # Remplissage par lignes : chaque côté du polygone coupe les lignes qu'il traverse
            # (au centre des pixels) ; on remplit entre les coupures prises deux à deux.
            coupures = {}
            for (x1, y1), (x2, y2) in zip(sommets, sommets[1:] + sommets[:1]):
                if y1 == y2:
                    continue
                if y1 > y2:
                    x1, y1, x2, y2 = x2, y2, x1, y1
                j = max(0, math.ceil(y1 - 0.5))
                while j < hauteur and j + 0.5 < y2:
                    coupures.setdefault(j, []).append(x1 + (j + 0.5 - y1) * (x2 - x1) / (y2 - y1))
                    j += 1
            for j, xs in coupures.items():
                xs.sort()
                ligne = lignes[j]
                for xa, xb in zip(xs[0::2], xs[1::2]):
                    i0 = min(largeur, max(0, math.ceil(xa - 0.5)))
                    i1 = min(largeur, max(0, math.ceil(xb - 0.5)))
                    if i1 > i0:
                        ligne[3 * i0:3 * i1] = couleur * (i1 - i0)
    return lignes


def ecrire_png(chemin, lignes):
    """Écrit des lignes RGB (des bytearray de même longueur) en PNG, sans Pillow."""
    import struct
    import zlib
    largeur, hauteur = len(lignes[0]) // 3, len(lignes)

    def morceau(sorte, donnees):
        return (struct.pack(">I", len(donnees)) + sorte + donnees
                + struct.pack(">I", zlib.crc32(sorte + donnees) & 0xFFFFFFFF))

    brut = b"".join(b"\x00" + bytes(l) for l in lignes)
    with open(chemin, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + morceau(b"IHDR", struct.pack(">IIBBBBB", largeur, hauteur, 8, 2, 0, 0, 0))
                + morceau(b"IDAT", zlib.compress(brut, 9))
                + morceau(b"IEND", b""))
    return chemin


def carte_plate(chemin, largeur=2048, mer="#3f7fc0", terre="#6fae5a", glace=None):
    """Dessine les continents sur une carte plate (dessiner_la_carte) et l'écrit en PNG.
    Rend le chemin."""
    return ecrire_png(chemin, dessiner_la_carte(largeur, mer, terre, glace))


def part_des_terres(lignes, terre="#6fae5a"):
    """La part de la surface du globe couverte par la couleur « terre » sur la carte plate
    (les lignes de dessiner_la_carte ; chaque ligne pèse cos(latitude)). Sert aux essais :
    environ 29 % en vrai."""
    h, l = len(lignes), len(lignes[0]) // 3
    cible = _couleur(terre)
    total = couvert = 0.0
    for j in range(0, h, 2):
        poids = math.cos(math.radians(90.0 - (j + 0.5) / h * 180.0))
        for i in range(0, l, 4):
            total += poids
            if lignes[j][3 * i:3 * i + 3] == cible:
                couvert += poids
    return couvert / total


def parallele(latitude, rayon=1.0, n=180):
    """Un parallèle : le cercle de latitude donnée."""
    return [point(360.0 * k / n, latitude, rayon) for k in range(n)]


def meridien(longitude, rayon=1.0, n=90):
    """Un méridien : le demi-cercle d'un pôle à l'autre."""
    return [point(longitude, -90.0 + 180.0 * k / n, rayon) for k in range(n + 1)]
