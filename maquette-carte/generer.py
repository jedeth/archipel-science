# -*- coding: utf-8 -*-
"""
LA MAQUETTE DE LA CARTE
=======================
Ce script dessine la carte du jeu en « fausse perspective » (vue isométrique) : chaque
ligne d'épisodes est une île faite de petits blocs, un sentier y serpente, et chaque
épisode est une étape du sentier, signalée par un pictogramme.

Il ne fait pas partie du jeu : c'est un outil pour fabriquer des images à discuter.
Il écrit des fichiers SVG (un dessin décrit par du texte) dans le dossier « sortie ».

COMMENT LE DESSIN EST FAIT
- Le sol est un damier vu de trois quarts. Une case du damier a deux numéros, u et v.
  La fonction ecran() dit où cette case tombe sur l'image.
- On dessine les cases de l'arrière vers l'avant : une case de devant recouvre ainsi
  celle de derrière. C'est ce qui donne le relief, sans aucun calcul de 3D.
"""
import json
import math
import random
import os

from pictos import PICTOS          # les 25 pictogrammes, dans un fichier à part

# ----------------------------------------------------------------------------------
# 1. LES MESURES D'UNE CASE
# ----------------------------------------------------------------------------------
A = 24     # demi-largeur d'une case à l'écran, en points
B = 12     # demi-hauteur d'une case à l'écran
H = 12     # hauteur d'un « étage » de bloc


def ecran(u, v, z=0.0):
    """Rend la place (x, y) du centre de la case (u, v), posée à la hauteur z.
    Avancer en u, c'est descendre vers la droite ; avancer en v, vers la gauche."""
    return ((u - v) * A, (u + v) * B - z * H)


def cr(c, r):
    """Passe d'une place « colonne, rangée » de l'écran aux numéros (u, v) du damier.
    Plus commode pour poser un décor : la colonne c compte vers la droite, la rangée r
    vers le bas."""
    return ((r + c) // 2, (r - c) // 2)


# Les quatre pas possibles sur un sentier, et la lettre qui les désigne.
PAS = {"D": (1, 0),    # descend vers la droite
       "G": (0, 1),    # descend vers la gauche
       "d": (0, -1),   # monte vers la droite
       "g": (-1, 0)}   # monte vers la gauche

# Les cases que la case T cache quand elle est surélevée : celles qui sont derrière elle.
DERRIERE_PROCHE = [(-1, 0), (0, -1), (-1, -1)]
DERRIERE_LOIN = [(-a, -b) for a in range(3) for b in range(3) if (a, b) != (0, 0)]
# Les six voisines qui épaississent le sentier en île sans trop l'élargir.
VOISINES_ILE = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1)]
VOISINES_4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]

# ----------------------------------------------------------------------------------
# 2. LES COULEURS
# ----------------------------------------------------------------------------------
# Pour chaque sol : deux teintes du dessus (alternées, pour voir le damier), la face
# gauche (éclairée), la face droite (à l'ombre) et la « lèvre » du haut des faces.
SOLS = {
    "herbe": dict(dessus=["#97d45f", "#8ecb56"], gauche="#b9875a", droite="#93653c", levre_g="#74b545", levre_d="#5f9d38"),
    "sable": dict(dessus=["#f6e1a4", "#f0d997"], gauche="#dfc078", droite="#c7a65d", levre_g="#ead08b", levre_d="#d6b870"),
    "roche": dict(dessus=["#c9c4bc", "#c0bbb3"], gauche="#a39e97", droite="#827d77", levre_g="#b3aea6", levre_d="#938e88"),
    "neige": dict(dessus=["#ffffff", "#f3f8fc"], gauche="#c3ced9", droite="#9fabb8", levre_g="#e4ecf3", levre_d="#c9d4de"),
    "eau":   dict(dessus=["#6fd0f0", "#63c7ea"], gauche="#b9875a", droite="#93653c", levre_g="#74b545", levre_d="#5f9d38"),
    "brume": dict(dessus=["#a9c3d6", "#a2bdd1"], gauche="#8eaabf", droite="#7895ab", levre_g="#9bb6ca", levre_d="#86a2b8"),
}
# Le sentier, selon l'état de l'étape à laquelle il mène.
SENTIER = {"traverse": ["#f5b93a", "#ffdc74"], "ouvert": ["#f2a35a", "#fff1cf"], "envue": ["#9fa8a1", "#c3cac4"]}
SOCLE = {"traverse": ("#f2a81d", "#c9860f"), "ouvert": ("#ff8a1f", "#d96c0a"), "envue": ("#9aa39d", "#7e8781")}


def f(x):
    """Écrit un nombre avec une décimale au plus : le fichier reste court."""
    return ("%.1f" % x).rstrip("0").rstrip(".")


def pts(liste):
    """Écrit une liste de points pour un polygone SVG."""
    return " ".join(f(x) + "," + f(y) for x, y in liste)


# ----------------------------------------------------------------------------------
# 3. UNE ÎLE
# ----------------------------------------------------------------------------------
class Ile:
    """Une île : son sentier, ses étapes, son sol, son relief et son décor."""

    def __init__(self, cle, nom, chemin, ids, sol="herbe", couleur="#2a9d6f", graine=1,
                 plage=False, arbres=("conifere",), montagne=None, etang=(), reperes=(),
                 collines=0.22, bosquet=0.5):
        self.cle, self.nom, self.sol, self.couleur = cle, nom, sol, couleur
        self.hasard = random.Random(graine)     # un hasard qui redonne toujours la même île
        self.lire_le_chemin(chemin, ids)
        self.fabriquer_la_terre(plage, montagne, etang, reperes, collines)
        self.planter(arbres, bosquet, reperes)

    # -- le sentier --------------------------------------------------------------
    def lire_le_chemin(self, texte, ids):
        """Lit le sentier écrit en lettres. Chaque lettre de PAS avance d'une case ;
        « * » pose une étape sur la case où l'on se trouve ; « ( » retient la place
        et « ) » y revient : c'est ainsi qu'on écrit un embranchement."""
        place = (0, 0)
        retenues = []
        self.parent = {place: None}      # pour chaque case du sentier, celle d'où l'on vient
        self.stations = {}               # nom de l'épisode -> case
        noms = iter(ids)
        for lettre in texte:
            if lettre in PAS:
                du, dv = PAS[lettre]
                suivante = (place[0] + du, place[1] + dv)
                if suivante not in self.parent:
                    self.parent[suivante] = place
                place = suivante
            elif lettre == "*":
                self.stations[next(noms)] = place
            elif lettre == "(":
                retenues.append(place)
            elif lettre == ")":
                place = retenues.pop()
        self.case_station = {case: nom for nom, case in self.stations.items()}
        # L'étape précédente de chaque étape : on remonte le sentier jusqu'à en croiser une.
        self.precedente = {}
        self.troncon = {}                # case du sentier -> étape à laquelle elle mène
        for nom, case in self.stations.items():
            self.troncon[case] = nom
            c = self.parent[case]
            while c is not None and c not in self.case_station:
                self.troncon[c] = nom
                c = self.parent[c]
            self.precedente[nom] = self.case_station.get(c)

    # -- la terre ----------------------------------------------------------------
    def fabriquer_la_terre(self, plage, montagne, etang, reperes, collines):
        sentier = set(self.parent)
        terre = set()
        for (u, v) in sentier:                       # on épaissit le sentier
            terre.add((u, v))
            for du, dv in VOISINES_ILE:
                terre.add((u + du, v + dv))
        colonnes = [u - v for (u, v) in sentier]     # la colonne d'une case : u - v
        gauche, droite = min(colonnes) - 2, max(colonnes) + 2
        for _ in range(2):                           # la côte pousse un peu, au hasard,
            bord = {(u + du, v + dv) for (u, v) in terre for du, dv in VOISINES_4} - terre
            for case in sorted(bord):                # sans dépasser deux colonnes de chaque côté
                if gauche <= case[0] - case[1] <= droite and self.hasard.random() < 0.38:
                    terre.add(case)
        for rep in reperes:                          # la place des repères (pyramide, phare)
            for case in rep["cases"]:
                terre.add(case)
                for du, dv in VOISINES_4:
                    terre.add((case[0] + du, case[1] + dv))
        for case in etang:
            terre.add(case)
            for du, dv in VOISINES_ILE:
                terre.add((case[0] + du, case[1] + dv))
        # On bouche les trous : une case de mer entourée de terre devient terre.
        for _ in range(2):
            bord = {(u + du, v + dv) for (u, v) in terre for du, dv in VOISINES_4} - terre
            for (u, v) in sorted(bord):
                if sum(((u + du, v + dv) in terre) for du, dv in VOISINES_4) >= 3:
                    terre.add((u, v))

        self.haut = {case: 1 for case in terre}      # hauteur de chaque case, en étages
        self.sol_de = {case: self.sol for case in terre}
        self.reserve = set()                         # cases où rien d'autre ne pousse
        for rep in reperes:
            self.reserve.update(rep["cases"])
        for case in etang:
            self.sol_de[case] = "eau"
            self.reserve.add(case)

        # Les collines : une case peut monter d'un étage si elle ne cache pas le sentier.
        for case in sorted(terre - sentier - self.reserve):
            cache = any((case[0] + du, case[1] + dv) in sentier for du, dv in DERRIERE_PROCHE)
            if not cache and self.hasard.random() < collines:
                self.haut[case] = 2

        # La montagne : un massif à étages, placé derrière tout le reste.
        if montagne:
            cu, cv = montagne["centre"]
            rayon = montagne.get("rayon", 2)
            for du in range(-rayon, rayon + 1):
                for dv in range(-rayon, rayon + 1):
                    case = (cu + du, cv + dv)
                    if case in sentier:
                        continue
                    etage = montagne["sommet"] - 2 * max(abs(du), abs(dv))
                    if max(abs(du), abs(dv)) > 0 and self.hasard.random() < 0.45:
                        etage += 1
                    if etage < 1:
                        continue
                    self.haut[case] = max(self.haut.get(case, 0), etage)
                    self.sol_de[case] = "neige" if etage >= 5 else ("roche" if etage >= 3 else self.sol)
                    if etage >= 3:
                        self.reserve.add(case)

        # La plage : au bord de l'eau, le sol bas devient sable.
        if plage:
            for case in terre:
                bord = any((case[0] + du, case[1] + dv) not in self.haut for du, dv in VOISINES_4)
                if bord and self.haut[case] == 1 and case not in sentier and self.sol_de[case] != "eau":
                    self.sol_de[case] = "sable"

    # -- le décor ----------------------------------------------------------------
    def planter(self, arbres, bosquet, reperes):
        """Pose les arbres et les rochers, là où ils ne cachent pas le sentier."""
        sentier = set(self.parent)
        self.decor = {}                  # case -> nom du dessin à poser dessus
        for rep in reperes:
            self.decor[rep["ancre"]] = rep["dessin"]
        for case in sorted(set(self.haut) - sentier - self.reserve):
            if self.sol_de[case] in ("neige", "roche", "eau"):
                continue
            cache = any((case[0] + du, case[1] + dv) in sentier for du, dv in DERRIERE_LOIN)
            if cache:
                continue
            tirage = self.hasard.random()
            if tirage < bosquet:
                self.decor[case] = self.hasard.choice(arbres)
            elif tirage < bosquet + 0.1:
                self.decor[case] = "rocher"

    # -- la place sur l'image ------------------------------------------------------
    def boite(self):
        """Rend le cadre de l'île autour de sa case (0, 0) : gauche, haut, droite, bas."""
        xs, ys = [], []
        for (u, v), h in self.haut.items():
            x, y = ecran(u, v, h)
            xs += [x - A, x + A]
            ys += [y - B, y + B + h * H]
        return min(xs), min(ys) - 34, max(xs), max(ys)     # 34 : la place des pictogrammes

    def place_station(self, nom):
        u, v = self.stations[nom]
        return ecran(u, v, 1)


# ----------------------------------------------------------------------------------
# 4. LES PETITS DESSINS DU DÉCOR
# ----------------------------------------------------------------------------------
def ombre(rx=8, ry=3.5):
    return '<ellipse cx="0" cy="1" rx="%s" ry="%s" fill="#1d3b2a" opacity=".18"/>' % (rx, ry)


DECORS = {
    "conifere": ombre() +
        '<rect x="-1.6" y="-7" width="3.2" height="8" fill="#7a5230"/>'
        '<path d="M0-23 11-5-11-5Z" fill="#4bab64"/><path d="M0-23 11-5 0-5Z" fill="#37904f"/>'
        '<path d="M0-32 8-15-8-15Z" fill="#5cbd72"/><path d="M0-32 8-15 0-15Z" fill="#43a05b"/>',
    "arbre": ombre() +
        '<rect x="-1.8" y="-9" width="3.6" height="10" fill="#80552f"/>'
        '<circle cx="0" cy="-17" r="10" fill="#5dba5a"/><path d="M0-27a10 10 0 0 1 0 20Z" fill="#46a04b"/>'
        '<circle cx="-3.5" cy="-20" r="3" fill="#8bd77c" opacity=".7"/>',
    "palmier": ombre(7, 3) +
        '<path d="M0 0q4-11-1-21" fill="none" stroke="#a5713d" stroke-width="3.2" stroke-linecap="round"/>'
        '<g fill="none" stroke="#3fa55a" stroke-width="3.4" stroke-linecap="round">'
        '<path d="M-1-21q8-7 15 1"/><path d="M-1-21q-8-7-15 1"/><path d="M-1-21q6-10 12-9"/><path d="M-1-21q-6-10-12-9"/></g>',
    "rocher": '<ellipse cx="0" cy="1" rx="9" ry="3.5" fill="#1d3b2a" opacity=".15"/>'
        '<path d="M-8 1-5-7 1-10 7-5 8 1Z" fill="#b9b4ad"/><path d="M1-10 7-5 8 1 1 1Z" fill="#8f8a84"/>',
    "roseau": '<g fill="none" stroke="#3f9a52" stroke-width="2" stroke-linecap="round">'
        '<path d="M-4 2q-1-8 1-14"/><path d="M0 2q0-9 0-17"/><path d="M4 2q1-7-1-12"/></g>'
        '<ellipse cx="0" cy="-15" rx="1.8" ry="3.5" fill="#8a5a33"/>',
    "phare": ombre(10, 4) +
        '<path d="M-7 0-4.5-36 4.5-36 7 0Z" fill="#fbfbf7"/><path d="M0-36 4.5-36 7 0 0 0Z" fill="#dfe3e6"/>'
        '<path d="M-6.4-9-5.6-19 5.6-19 6.4-9Z" fill="#e5484d"/><path d="M-5-28-4.6-34 4.6-34 5-28Z" fill="#e5484d"/>'
        '<rect x="-4.5" y="-45" width="9" height="9" fill="#ffe27a" stroke="#3a4250" stroke-width="1.2"/>'
        '<path d="M-7-45 0-53 7-45Z" fill="#e5484d"/><path d="M-18-43-6-41-18-38Z" fill="#fff3b0" opacity=".7"/>',
    # La pyramide occupe quatre cases : son ancre est la case de devant.
    "pyramide": '<path d="M-48-12 0 12 0-70Z" fill="#f8da80"/><path d="M0 12 48-12 0-70Z" fill="#d7ad52"/>'
        '<path d="M-48-12 0 12 48-12" fill="none" stroke="#b58c3a" stroke-width="1.5"/>'
        '<g stroke="#e9c467" stroke-width="1"><path d="M-36-27 0-9"/><path d="M-24-41 0-29"/><path d="M-12-56 0-50"/></g>',
    "usine": ombre(14, 5) +
        '<path d="M-16 0v-14l8 5v-5l8 5v-5l8 5V0Z" fill="#c9b8a8" stroke="#6b5a4e" stroke-width="1"/>'
        '<rect x="-14" y="-30" width="5" height="18" fill="#8d7b6e" stroke="#5c4d43" stroke-width="1"/>'
        '<circle cx="-11" cy="-34" r="3.2" fill="#e8e3dc" opacity=".8"/><circle cx="-7" cy="-39" r="4" fill="#e8e3dc" opacity=".6"/>'
        '<rect x="-4" y="-7" width="3" height="3" fill="#ffe27a"/><rect x="4" y="-7" width="3" height="3" fill="#ffe27a"/>',
    "serre": ombre(13, 4.5) +
        '<path d="M-14 0v-12l14-9 14 9V0Z" fill="#d7f2ef" stroke="#4d8f87" stroke-width="1.2" opacity=".92"/>'
        '<path d="M-14-12h28M0-21V0M-7-16.5V0M7-16.5V0" fill="none" stroke="#4d8f87" stroke-width="1"/>'
        '<path d="M-10-3q2-6 5 0M-2-3q2-7 5 0M6-3q2-5 4 0" fill="#58b36b"/>',
    "fusee": ombre(9, 3.5) +
        '<path d="M-5 0-5-24a5 7 0 0 1 10 0V0Z" fill="#f4f1ea" stroke="#3a4250" stroke-width="1.2"/>'
        '<path d="M0-34-5-24h10Z" fill="#e5484d"/><path d="M-5-6-10 2h5Z M5-6l5 8H5Z" fill="#e5484d"/>'
        '<circle cx="0" cy="-16" r="2.4" fill="#49b6e6" stroke="#3a4250" stroke-width="1"/>'
        '<path d="M-3 0q3 7 6 0" fill="#ffb347"/>',
    "colonnes": ombre(12, 4) +
        '<g fill="#f3ead8" stroke="#b9a98a" stroke-width="1"><rect x="-10" y="-22" width="4.5" height="22"/>'
        '<rect x="-2.2" y="-22" width="4.5" height="22"/><rect x="5.5" y="-22" width="4.5" height="22"/>'
        '<path d="M-13-22h26l-13-9Z"/></g>',
}


# ----------------------------------------------------------------------------------
# 5. DESSINER UNE ÎLE
# ----------------------------------------------------------------------------------
def dessiner_les_hauts_fonds(ile, ox, oy):
    """Le halo d'eau claire autour de l'île : un losange plus grand sous chaque case."""
    sortie = []
    for (u, v) in ile.haut:
        x, y = ecran(u, v, 0)
        x, y = x + ox, y + oy + 6
        sortie.append('<path d="M%s %sl%s %sl%s %sl%s %sZ"/>' % (
            f(x), f(y - B * 2.1), f(A * 2.1), f(B * 2.1), f(-A * 2.1), f(B * 2.1), f(-A * 2.1), f(-B * 2.1)))
    return '<g fill="#7fd6f2" opacity=".42">' + "".join(sortie) + "</g>"


def dessiner_ile(ile, ox, oy, etats):
    """Rend le texte SVG de l'île, posée en (ox, oy). « etats » dit, pour chaque
    épisode, s'il est traversé, ouvert ou seulement en vue."""
    sortie = []
    # De l'arrière vers l'avant : d'abord les petites sommes u + v.
    for (u, v) in sorted(ile.haut, key=lambda c: (c[0] + c[1], c[0] - c[1])):
        h = ile.haut[(u, v)]
        sol = ile.sol_de[(u, v)]
        teintes = SOLS[sol]
        x, y = ecran(u, v, h)
        x, y = x + ox, y + oy
        if sol == "eau":
            y += 4                                   # l'étang est un peu en creux
        # Les deux faces visibles : on ne dessine que ce qui dépasse de la voisine.
        for (du, dv), cote in (((0, 1), "g"), ((1, 0), "d")):
            voisine = ile.haut.get((u + du, v + dv), 0)
            chute = (h - voisine) * H
            if chute <= 0:
                continue
            if cote == "g":
                haut_de_face = [(x - A, y), (x, y + B)]
            else:
                haut_de_face = [(x, y + B), (x + A, y)]
            bas = [(haut_de_face[1][0], haut_de_face[1][1] + chute), (haut_de_face[0][0], haut_de_face[0][1] + chute)]
            sortie.append('<polygon points="%s" fill="%s"/>' % (pts(haut_de_face + bas), teintes["gauche" if cote == "g" else "droite"]))
            levre = [(haut_de_face[1][0], haut_de_face[1][1] + 4), (haut_de_face[0][0], haut_de_face[0][1] + 4)]
            sortie.append('<polygon points="%s" fill="%s"/>' % (pts(haut_de_face + levre), teintes["levre_g" if cote == "g" else "levre_d"]))
            if voisine == 0:                         # au pied de la falaise : l'écume
                sortie.append('<path d="M%s %sL%s %s" stroke="#e9fbff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>' % (
                    f(bas[0][0]), f(bas[0][1]), f(bas[1][0]), f(bas[1][1])))
        # Le dessus de la case.
        losange = [(x, y - B), (x + A, y), (x, y + B), (x - A, y)]
        teinte = teintes["dessus"][(u + v) % 2]
        sur_sentier = (u, v) in ile.parent
        if sur_sentier:
            etat = etats.get(ile.troncon.get((u, v)), "envue")
            teinte = SENTIER[etat][0]
        sortie.append('<polygon points="%s" fill="%s"/>' % (pts(losange), teinte))
        if sur_sentier:                              # un pavé plus clair au milieu de la case
            dedans = [(x, y - B + 2.5), (x + A - 5, y), (x, y + B - 2.5), (x - A + 5, y)]
            sortie.append('<polygon points="%s" fill="%s"/>' % (pts(dedans), SENTIER[etat][1]))
        elif sol == "eau":
            sortie.append('<path d="M%s %sq4-2.5 8 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>' % (f(x - 5), f(y)))
        elif sol == "herbe" and (u * 7 + v * 13) % 5 == 0:
            sortie.append('<path d="M%s %sl1.5-4 1.5 4m3 2 1.5-4 1.5 4" fill="none" stroke="#6fb142" stroke-width="1.3" stroke-linecap="round"/>' % (f(x - 6), f(y)))
        # Le socle rond d'une étape.
        nom = ile.case_station.get((u, v))
        if nom:
            clair, sombre = SOCLE[etats.get(nom, "envue")]
            sortie.append('<ellipse cx="%s" cy="%s" rx="15" ry="7.5" fill="%s"/><ellipse cx="%s" cy="%s" rx="15" ry="7.5" fill="%s"/>' % (
                f(x), f(y + 1.5), sombre, f(x), f(y - 1.5), clair))
            sortie.append('<ellipse cx="%s" cy="%s" rx="8" ry="3.6" fill="#fff" opacity=".45"/>' % (f(x - 2), f(y - 2.6)))
        # Le décor posé sur la case.
        dessin = ile.decor.get((u, v))
        if dessin:
            sortie.append('<g transform="translate(%s %s)">%s</g>' % (f(x), f(y), DECORS[dessin]))
    return "".join(sortie)


def habiller(picto, encre, accent):
    """Remplace les quatre sortes de traits d'un pictogramme par leurs couleurs.
    L'image n'a pas de feuille de style : chaque trait porte ses couleurs sur lui."""
    return (picto.replace('class="t"', 'fill="none" stroke="%s" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' % encre)
                 .replace('class="p"', 'fill="%s" stroke="%s" stroke-width="1.5" stroke-linejoin="round"' % (accent, encre))
                 .replace('class="e"', 'fill="%s"' % encre)
                 .replace('class="c"', 'fill="#fff" stroke="%s" stroke-width="1.5" stroke-linejoin="round"' % encre))


def pastille(nom, x, cy, etat, couleur, rayon=15.5):
    """Dessine la pastille ronde d'un épisode, centrée en (x, cy), avec son pictogramme."""
    gris = etat == "envue"
    encre = "#7f8a86" if gris else "#27303d"
    accent = "#b4bcb7" if gris else couleur
    cerne = {"traverse": couleur, "ouvert": "#ff8a1f", "envue": "#9aa39d"}[etat]
    k = rayon / 15.5 * 0.88                          # la taille du pictogramme suit celle de la pastille
    return ('<circle cx="%s" cy="%s" r="%s" fill="%s" stroke="%s" stroke-width="%s"/>' % (f(x), f(cy), f(rayon), "#eef1ee" if gris else "#fffdf6", cerne, f(rayon / 15.5 * 3.2)) +
            '<g transform="translate(%s %s) scale(%s)"%s>%s</g>' % (f(x - 12 * k), f(cy - 12 * k), f(k), ' opacity=".8"' if gris else "", habiller(PICTOS[nom], encre, accent)))


def dessiner_les_stations(ile, ox, oy, etats, liens):
    """Les pictogrammes au-dessus des étapes : une pastille ronde sur une tige.
    Ils sont dessinés après toutes les îles, pour n'être cachés par rien."""
    sortie = []
    for nom, (u, v) in sorted(ile.stations.items(), key=lambda s: s[1][0] + s[1][1]):
        x, y = ecran(u, v, 1)
        x, y = x + ox, y + oy
        etat = etats[nom]
        cy = y - 25                                  # le centre de la pastille
        if etat == "ouvert":                         # un halo orange : « tu peux y aller »
            sortie.append('<circle cx="%s" cy="%s" r="21.5" fill="#ffab3d" opacity=".38"/>' % (f(x), f(cy)))
        sortie.append('<path d="M%s %sv-9" stroke="%s" stroke-width="2.4" stroke-linecap="round"/>' % (f(x), f(y - 1.5), "#7f8a86" if etat == "envue" else "#27303d"))
        sortie.append(pastille(nom, x, cy, etat, ile.couleur))
        if etat == "traverse":                       # une petite étoile : épisode traversé
            sortie.append('<path transform="translate(%s %s)" d="M0-6 1.8-1.9 6.2-1.6 2.8 1.2 3.9 5.6 0 3.2-3.9 5.6-2.8 1.2-6.2-1.6-1.8-1.9Z" fill="#ffc93c" stroke="#9a6412" stroke-width="1"/>' % (f(x + 12), f(cy - 12)))
        # Les lanternes : une par lien de cet épisode avec une autre ligne.
        mes_liens = [l for l in liens if nom in l["bouts"]]
        for i, lien in enumerate(mes_liens):
            lx = x + (i - (len(mes_liens) - 1) / 2) * 8
            if lien["allume"]:
                sortie.append('<circle cx="%s" cy="%s" r="5.5" fill="#ffd24a" opacity=".45"/><circle cx="%s" cy="%s" r="2.9" fill="#ffd24a" stroke="#9a6412" stroke-width="1"/>' % (f(lx), f(cy + 18.5), f(lx), f(cy + 18.5)))
            else:
                sortie.append('<circle cx="%s" cy="%s" r="2.8" fill="#e3e8e4" stroke="#7f8a86" stroke-width="1"/>' % (f(lx), f(cy + 18.5)))
    return "".join(sortie)


# ----------------------------------------------------------------------------------
# 6. LE MONDE : LES ÎLES, LA MER, LES LIENS
# ----------------------------------------------------------------------------------
def fabriquer_les_iles():
    """Les quatre îles des lignes déjà codées, et deux îlots dans la brume."""
    return {
        "ressort": Ile("ressort", "Le ressort",
                       "*ddd*ggg*(gg*)ddg*ddg*(dd*)ggd*(gg*)ddg*(dd*)",
                       ["ep1", "ep2", "ep3a", "ep3b", "ep4", "ep5a", "ep5b", "ep6a", "ep6b", "ep7a", "ep7b"],
                       sol="herbe", couleur="#1f9d6b", graine=11, arbres=("conifere", "conifere", "arbre"), bosquet=0.4,
                       montagne=dict(centre=cr(1, -25), sommet=6, rayon=2)),
        "mesure": Ile("mesure", "La mesure",
                      "*DDD*GGGG*GDD*DDD*GGD*",
                      ["m1", "m2", "m3", "m4", "m5", "m6"],
                      sol="sable", couleur="#c2702a", graine=5, arbres=("palmier",), collines=0.12, bosquet=0.3,
                      reperes=[dict(dessin="pyramide", ancre=cr(-3, 5), cases=[cr(-3, 3), cr(-2, 4), cr(-4, 4), cr(-3, 5)]),
                               dict(dessin="colonnes", ancre=cr(4, 10), cases=[cr(4, 10)])]),
        "vague": Ile("vague", "La vague",
                     "*GGG*DDD*DGG*GDD*DDG*",
                     ["v1", "v2", "v3", "v4", "v5", "v6"],
                     sol="herbe", couleur="#2b78c5", graine=8, plage=True, arbres=("arbre", "palmier"), bosquet=0.35,
                     reperes=[dict(dessin="phare", ancre=cr(4, 16), cases=[cr(4, 16)])]),
        "eau": Ile("eau", "L'eau",
                   "*DDD*",
                   ["c1", "c2"],
                   sol="herbe", couleur="#0e9aa7", graine=4, arbres=("arbre", "roseau"), bosquet=0.45,
                   etang=[cr(-1, 3), cr(0, 4), cr(-2, 4), cr(-1, 5)]),
        "labo": Ile("labo", "Le laboratoire",
                    "*ddd*ggg*ddd*ggg*ddg*(gg*)ddg*ddg*(dd*)ggd*ggd*(gg*)ddg*ddg*(dd*)ggd*ddg*",
                    ["x-h2", "x-h2o", "x-nh3", "x-ch4", "x-o2", "x-feu-h2", "x-co2", "x-feu-ch4", "x-electrolyse",
                     "x-sabatier", "x-ch3oh", "x-feu-ch3oh", "x-n2", "x-c2h6", "x-feu-c2h6", "x-haber", "x-methanol", "x-photosynthese"],
                    sol="herbe", couleur="#8e3fb5", graine=17, arbres=("arbre", "rocher"), bosquet=0.3, collines=0.18,
                    reperes=[dict(dessin="fusee", ancre=(-5, -8), cases=[(-5, -8)]),
                             dict(dessin="usine", ancre=(-13, -19), cases=[(-13, -19), (-13, -20)]),
                             dict(dessin="serre", ancre=(-20, -21), cases=[(-20, -21), (-20, -22)])]),
        "brume1": Ile("brume1", "", "DDG", [], sol="brume", graine=21, arbres=("rocher",), bosquet=0, collines=0.5),
        "brume2": Ile("brume2", "", "GDD", [], sol="brume", graine=22, arbres=("rocher",), bosquet=0, collines=0.5),
    }


# Les dix liens de CARTE.md entre des épisodes déjà codés (5.1 et 5.2).
LIENS = [("m1", "ep5b"), ("m2", "ep1"), ("m2", "c1"), ("m3", "ep6a"), ("m4", "ep3a"),
         ("m4", "ep6b"), ("m5", "ep4"), ("m6", "ep1"), ("m6", "ep2"), ("ep5a", "c2"),
         ("x-electrolyse", "c1"), ("x-feu-h2", "c2"), ("x-co2", "ep7a")]
# L'état imaginé pour la maquette : six épisodes déjà traversés.
TRAVERSES = {"ep1", "ep2", "ep3a", "m1", "m2", "c1", "c2", "x-h2", "x-h2o", "x-nh3", "x-ch4", "x-o2", "x-feu-h2"}
CHOISIE = "ep4"


def etats_du_jeu(iles):
    """Calcule l'état de chaque épisode : traversé, ouvert (le précédent est traversé,
    ou c'est le premier de son île), ou seulement en vue."""
    etats = {}
    for ile in iles.values():
        for nom in ile.stations:
            avant = ile.precedente[nom]
            if nom in TRAVERSES:
                etats[nom] = "traverse"
            elif avant is None or avant in TRAVERSES:
                etats[nom] = "ouvert"
            else:
                etats[nom] = "envue"
    return etats


def dessiner_le_monde(largeur, hauteur, places, nuages=(), bateaux=(), graine=3, courbures=None, etiquettes=None):
    """Assemble l'image entière. « places » dit où poser le coin haut-gauche de chaque île."""
    iles = fabriquer_les_iles()
    episodes = json.load(open(os.path.join(os.path.dirname(__file__), "episodes.json"), encoding="utf-8"))
    etats = etats_du_jeu(iles)
    liens = [dict(bouts=(a, b), allume=(a in TRAVERSES and b in TRAVERSES)) for a, b in LIENS]

    # Où tombe la case (0, 0) de chaque île, et le cadre de chaque île sur l'image.
    origine, cadres = {}, {}
    for cle, (px, py) in places.items():
        g, h, d, b = iles[cle].boite()
        origine[cle] = (px - g, py - h)
        cadres[cle] = (px, py, px + d - g, py + b - h)

    s = []
    s.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' % (largeur, hauteur, largeur, hauteur))
    s.append('<defs><linearGradient id="mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#49b6e6"/><stop offset="1" stop-color="#2f8fd0"/></linearGradient></defs>')
    s.append('<rect width="%d" height="%d" fill="url(#mer)"/>' % (largeur, hauteur))

    # Les vaguelettes, semées au hasard, hors des îles.
    hasard = random.Random(graine)
    vagues = []
    for _ in range(int(largeur * hauteur / 5200)):
        x, y = hasard.uniform(8, largeur - 26), hasard.uniform(8, hauteur - 8)
        if any(c[0] - 14 < x < c[2] + 4 and c[1] + 20 < y < c[3] + 10 for c in cadres.values()):
            continue
        vagues.append('<path d="M%s %sq4-3.5 8 0t8 0"/>' % (f(x), f(y)))
    s.append('<g fill="none" stroke="#dff6ff" stroke-width="1.6" stroke-linecap="round" opacity=".5">' + "".join(vagues) + "</g>")

    ordre = sorted(places, key=lambda c: cadres[c][3])           # les îles du fond d'abord
    for cle in ordre:
        s.append(dessiner_les_hauts_fonds(iles[cle], *origine[cle]))
    for x, y in bateaux:
        s.append('<g transform="translate(%s %s)"><path d="M-9 0h18l-3.5 5h-11Z" fill="#8a5a33"/><path d="M0-1V-15L9-3Z" fill="#fff"/><path d="M-1-2V-12L-7-3Z" fill="#ffe9c9"/></g>' % (f(x), f(y)))
    for cle in ordre:
        brume = cle.startswith("brume")
        s.append('<g%s>' % (' opacity=".8"' if brume else ""))
        s.append(dessiner_ile(iles[cle], *origine[cle], etats))
        s.append("</g>")

    # Les liens allumés : un arc doré entre les deux épisodes.
    place = {}
    for cle in places:
        for nom in iles[cle].stations:
            x, y = iles[cle].place_station(nom)
            place[nom] = (x + origine[cle][0], y + origine[cle][1] - 25)
    for lien in liens:
        if not lien["allume"]:
            continue
        (x1, y1), (x2, y2) = place[lien["bouts"][0]], place[lien["bouts"][1]]
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        dx, dy = x2 - x1, y2 - y1
        long = math.hypot(dx, dy)
        k = (courbures or {}).get("-".join(lien["bouts"]), 0.22)     # de combien l'arc se bombe
        cx, cy = mx - dy * k, my + dx * k - 14
        chemin = "M%s %sQ%s %s %s %s" % (f(x1), f(y1), f(cx), f(cy), f(x2), f(y2))
        s.append('<path d="%s" fill="none" stroke="#7a4a00" stroke-width="5.5" stroke-linecap="round" opacity=".28"/>'
                 '<path d="%s" fill="none" stroke="#ffd24a" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/>' % (chemin, chemin))

    # Le pion du joueur, sur la case du sentier juste avant l'étape choisie.
    for cle in places:
        ile = iles[cle]
        if CHOISIE in ile.stations:
            case = ile.parent[ile.stations[CHOISIE]]
            x, y = ecran(case[0], case[1], 1)
            x, y = x + origine[cle][0], y + origine[cle][1]
            s.append('<g transform="translate(%s %s)"><ellipse cx="0" cy="1" rx="8" ry="3.5" fill="#1d3b2a" opacity=".25"/>'
                     '<g><path d="M-6.5 0q0-13 6.5-13t6.5 13Z" fill="#e5484d"/><path d="M0-13q6.5 0 6.5 13h-6.5Z" fill="#c2343a"/>'
                     '<circle cx="0" cy="-17" r="5.6" fill="#ffd9b0" stroke="#c2343a" stroke-width="1.4"/></g></g>' % (f(x), f(y)))

    for cle in ordre:
        if iles[cle].stations:
            s.append(dessiner_les_stations(iles[cle], *origine[cle], etats, liens))

    # Le nom de chaque île, sur une banderole ; un point d'interrogation sur les îlots.
    for cle in ordre:
        g, h, d, b = cadres[cle]
        if cle.startswith("brume"):
            mx, my = (g + d) / 2, (h + b) / 2 + 10
            for rx, ry, voile in ((0.50, 30, .22), (0.42, 22, .26), (0.30, 14, .3)):     # trois voiles : la brume
                s.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#fff" opacity="%s"/>' % (f(mx), f(my), f((d - g) * rx), ry, voile))
            s.append('<g transform="translate(%s %s)"><circle r="12" fill="#fffdf6" stroke="#55718a" stroke-width="2.4"/>'
                     '<text y="5" font-size="15" font-weight="800" fill="#3f5a72" text-anchor="middle">?</text></g>' % (f(mx), f(my - 6)))
        else:
            nom = iles[cle].nom
            ex, ey = (etiquettes or {}).get(cle, ((g + d) / 2, b + 4))
            long = len(nom) * 8.6 + 26
            s.append('<g transform="translate(%s %s)"><rect x="%s" y="-13" width="%s" height="26" rx="13" fill="#fffdf6" stroke="%s" stroke-width="2.2"/>'
                     '<text y="5" font-size="13.5" font-weight="800" fill="#1f2430" text-anchor="middle">%s</text></g>' % (
                f(ex), f(ey), f(-long / 2), f(long), iles[cle].couleur, nom))

    for x, y, taille in nuages:
        s.append('<g transform="translate(%s %s) scale(%s)"><path d="M-30 8a11 11 0 0 1 4-21 15 15 0 0 1 28-4 12 12 0 0 1 20 9 9 9 0 0 1-2 17Z" fill="#fff" opacity=".85"/></g>' % (f(x), f(y), f(taille)))
    s.append("</svg>")
    return "".join(s), dict(iles=iles, etats=etats, cadres=cadres, place=place, liens=liens, episodes=episodes)


# ----------------------------------------------------------------------------------
# 7. LES DEUX DISPOSITIONS : TÉLÉPHONE (EN HAUTEUR) ET ORDINATEUR (EN LARGEUR)
# ----------------------------------------------------------------------------------
TELEPHONE = dict(largeur=384, hauteur=2560,
                 places=dict(brume1=(192, 14), brume2=(4, 58), vague=(48, 208), ressort=(48, 566),
                             eau=(142, 1046), mesure=(8, 1262), labo=(40, 1660)),
                 nuages=[(70, 36, 1.0), (318, 196, .75), (336, 590, .7), (52, 1196, .8), (300, 1700, .8)],
                 bateaux=[(352, 540), (36, 1120), (344, 1470), (40, 2520)],
                 courbures={"m2-ep1": -0.3, "m2-c1": 0.25, "x-feu-h2-c2": -0.35},
                 etiquettes=dict(vague=(92, 520), ressort=(300, 1020), eau=(330, 1226), mesure=(248, 1612), labo=(290, 2530)))
ORDINATEUR = dict(largeur=1320, hauteur=900,
                  places=dict(mesure=(24, 356), ressort=(346, 196), eau=(60, 96), vague=(668, 330),
                              brume1=(786, 44), brume2=(600, 16), labo=(1000, 60)),
                  nuages=[(330, 70, 1.1), (560, 150, .8), (930, 300, .8)],
                  bateaux=[(330, 716), (650, 250), (944, 716)],
                  courbures={"m2-ep1": 0.25, "m2-c1": 0.25, "x-feu-h2-c2": -0.3},
                  etiquettes=dict(vague=(880, 690), ressort=(580, 700), eau=(250, 300), mesure=(92, 720), labo=(1180, 885)))


def diagnostic(monde):
    """Imprime ce qu'il faut pour régler la disposition : cadres, écarts entre étapes."""
    for cle, c in monde["cadres"].items():
        print("  %-8s cadre %4d,%4d -> %4d,%4d  (%d x %d)" % (cle, c[0], c[1], c[2], c[3], c[2] - c[0], c[3] - c[1]))
    noms = list(monde["place"])
    pire = min((math.hypot(monde["place"][a][0] - monde["place"][b][0], monde["place"][a][1] - monde["place"][b][1]), a, b)
               for i, a in enumerate(noms) for b in noms[i + 1:])
    print("  étapes les plus proches : %.0f points (%s, %s)" % pire)


def planche_des_pictos(monde):
    """Une planche des 25 pictogrammes en grand, rangés par île, avec le titre de l'épisode."""
    iles, episodes = monde["iles"], monde["episodes"]
    pas_x, pas_y, marge = 150, 128, 34
    s, y = [], marge
    for cle in ("ressort", "eau", "mesure", "vague", "labo"):
        ile = iles[cle]
        noms = list(ile.stations)
        s.append('<text x="%d" y="%d" font-size="19" font-weight="800" fill="%s">%s</text>' % (marge, y + 8, ile.couleur, ile.nom))
        y += 30
        for i, nom in enumerate(noms):
            x = marge + 46 + (i % 6) * pas_x
            yy = y + 34 + (i // 6) * pas_y
            s.append(pastille(nom, x, yy, "traverse", ile.couleur, rayon=31))
            mots, lignes = episodes[nom]["titre"].split(" "), [""]
            for mot in mots:                         # on coupe le titre en lignes de 17 lettres au plus
                if len(lignes[-1]) + len(mot) > 17 and lignes[-1]:
                    lignes.append("")
                lignes[-1] = (lignes[-1] + " " + mot).strip()
            for j, ligne in enumerate(lignes):
                s.append('<text x="%s" y="%s" font-size="13" font-weight="600" fill="#1f2430" text-anchor="middle">%s</text>' % (f(x), f(yy + 50 + j * 16), ligne))
        y += ((len(noms) - 1) // 6 + 1) * pas_y + 14
    largeur, hauteur = marge * 2 + 6 * pas_x - 58, y
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">'
            '<rect width="%d" height="%d" fill="#f7f5ef"/>%s</svg>' % (largeur, hauteur, largeur, hauteur, largeur, hauteur, "".join(s))), (largeur, hauteur)


if __name__ == "__main__":
    ici = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(os.path.join(ici, "sortie"), exist_ok=True)
    donnees = {}
    for nom, disposition in (("telephone", TELEPHONE), ("ordinateur", ORDINATEUR)):
        svg, monde = dessiner_le_monde(**disposition)
        with open(os.path.join(ici, "sortie", "carte-%s.svg" % nom), "w", encoding="utf-8") as fichier:
            fichier.write(svg)
        print(nom, ":", len(svg) // 1024, "ko")
        diagnostic(monde)
        # Les données dont la page a besoin pour poser un bouton sur chaque étape.
        stations = []
        for cle, ile in monde["iles"].items():
            for ep in ile.stations:
                x, y = monde["place"][ep]
                mes = [l for l in monde["liens"] if ep in l["bouts"]]
                stations.append(dict(id=ep, ile=ile.nom, couleur=ile.couleur, etat=monde["etats"][ep], avant=ile.precedente[ep],
                                     x=round(x / disposition["largeur"] * 100, 2), y=round(y / disposition["hauteur"] * 100, 2),
                                     allumes=sum(l["allume"] for l in mes), eteints=sum(not l["allume"] for l in mes),
                                     titre=monde["episodes"][ep]["titre"], resume=monde["episodes"][ep]["resume"]))
        donnees[nom] = stations
    planche, taille = planche_des_pictos(monde)
    open(os.path.join(ici, "sortie", "planche-pictos.svg"), "w", encoding="utf-8").write(planche)
    print("planche :", taille)
    json.dump(donnees, open(os.path.join(ici, "sortie", "stations.json"), "w", encoding="utf-8"), ensure_ascii=False)
