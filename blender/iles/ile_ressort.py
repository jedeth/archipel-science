"""
L'ÎLE DU RESSORT, EN 3D : LE CADEAU DE NOËL (21/12/2026, CADEAU-ILE-3D.md)
==========================================================================
Une maquette jouet, hors du jeu : l'île du Ressort, modelée en low-poly, avec un sentier qui
monte de la plage au sommet. Dix stations le jalonnent, une par étape de la promenade, de la
sensation (le gros ressort de la plage) à l'analytique (le monolithe du sommet). Le script
écrit deux fichiers dans blender/iles/sortie/ :

  ile_ressort.glb : la scène entière, que l'explorateur (blender/iles/explorateur/) charge pour
                    qu'on s'y promène ; une copie va dans le dossier de l'explorateur ;
  ile_ressort.png : une vue d'ensemble, la première image du cadeau.

CE QUI EST EXACT
  - Le totem de Hooke porte F = k·x, et le monolithe du sommet x″ + ω²x = 0, l'équation de
    l'oscillateur.
  - Le dynamomètre et le gros ressort de la plage : l'allongement et l'écrasement des
    ressorts sont ceux de physique.allongement (m g = k x), puis agrandis à l'échelle du jouet.
  - Le val de l'énergie : les perles violettes sont les places de la bille à intervalles de
    temps égaux, calculées par la loi du mouvement d'une bille sans frottement dans une
    gouttière parabolique. Serrées en haut, où elle va lentement ; espacées en bas, où elle
    va vite.
  - L'arche est une vraie demi-sinusoïde. La tangente du panneau de l'observatoire a la
    pente exacte de la courbe au point touché.
CE QUI EST ARRANGÉ
  - Tout le reste : le relief, la forme de la côte, le tracé du sentier, les couleurs, la
    taille des repères (des jouets agrandis), les arbres et les rochers. Une unité vaut
    environ un mètre de promenade. Les réglages sont ci-dessous, en tête du fichier.
  - Rien ne bouge : l'île est figée, la balançoire et le métronome sont pris à un instant
    de leur va-et-vient.

    blender --background --python ile_ressort.py                 (l'image et le GLB)
    blender --background --python ile_ressort.py -- --essai      (brouillon rapide)
    blender --background --python ile_ressort.py -- --glb-seul   (le GLB, sans image)
La commande toute faite : rendre.ps1, dans ce dossier.
"""
import math
import os
import random
import shutil
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(ICI))                    # le dossier blender/, pour commun/
import bpy                                                  # noqa: E402
from commun import atelier, geometrie as geo, physique      # noqa: E402

SORTIE = os.path.join(ICI, "sortie")
EXPLORATEUR = os.path.join(ICI, "explorateur")
NOM = "ile_ressort"

# ---- Les réglages arrangés : le relief -----------------------------------------------------------
GRAINE = 2512                  # le hasard des arbres, des rochers et des facettes : toujours le même
ETENDUE = 27.0                 # le terrain va de -27 à +27 en x et en y
PAS = 0.8                      # la taille d'une facette du terrain
SOMMET = (0.5, 1.5)            # le point le plus haut de l'île
HAUTEUR = 10.5                 # sa hauteur au-dessus de la mer
PIED = 17.0                    # à cette distance du sommet, la montagne rejoint la plaine
FOND = -1.8                    # le fond de la mer
TOURS = 1.5                    # le sentier fait un tour et demi autour du sommet
DEPART = math.radians(-100)    # la direction de la plage de départ, vue du sommet
FIN = 2.8                      # le sentier s'arrête à cette distance du sommet (le socle)
SENTIER = 0.8                  # la demi-largeur du sentier
REPLAT = (1.0, 2.6)            # le terrain est mis à plat jusqu'à 1 du sentier, plus du tout à 2,6
DECALAGE = 2.9                 # les stations se posent à cette distance du sentier, côté vallée

# ---- Les couleurs ---------------------------------------------------------------------------------
COULEURS = {
    "sable": "#f2dca4", "fond": "#d8c48e", "herbe": "#74c24f", "herbe_claire": "#8fd35e",
    "roche": "#a39e94", "sentier": "#dcb07a", "mer": "#3f9fdc",
    "bois": atelier.BOIS, "noyer": "#7b4a2c", "rouge": atelier.ROUGE, "jaune": atelier.OR,
    "bleu": atelier.BLEU, "acier": atelier.ACIER, "blanc": "#f6f1e6", "encre": atelier.ENCRE,
    "violet": "#8a5cd6", "pierre": "#cfc6b4", "stele": "#b9b2a5", "monolithe": "#363c4e",
    "corde": "#d8c49a", "tronc": "#8a5a35", "feuille_sombre": "#3f8f3a",
    "feuille_claire": "#6fbf45", "rocher": "#8f8a82",
}

# Les dix stations, de la plage au sommet : (titre, ce qu'elle évoque, niveau). L'explorateur les
# lit dans le GLB (les « extras » de chaque repère) : c'est la seule liste.
STATIONS = [
    ("La plage au gros ressort", "On comprime un ressort-jouet : on sent l'énergie.", "Base · sensation"),
    ("Le stand de tir", "Le pistolet à ressort : l'énergie libérée.", "Travail, transfert"),
    ("Le dynamomètre", "On mesure la force : l'échelle, les nombres.", "Quantitatif"),
    ("Le totem de Hooke", "Une stèle gravée F = k·x.", "La loi"),
    ("La balançoire", "L'oscillation commence : réservoir ↔ mouvement.", "Oscillation"),
    ("Le métronome", "La période, le temps qui bat.", "Le temps"),
    ("L'arche sinusoïde", "Une onde figée en arche : la fonction du mouvement.", "La fonction"),
    ("Le val de l'énergie", "Une bille roule : cinétique ↔ potentielle.", "L'énergie"),
    ("L'observatoire de la pente", "La vitesse lue comme la pente de la courbe.", "La dérivée"),
    ("Le sommet analytique", "L'équation différentielle, gravée.", "Légendaire · Lagrange"),
]


# ---- Le relief : des calculs, sans Blender --------------------------------------------------------

def lisse(u):
    """0 avant 0, 1 après 1, et une marche douce entre les deux."""
    u = min(1.0, max(0.0, u))
    return u * u * (3.0 - 2.0 * u)


def rayon_de_la_cote(angle):
    """La distance du centre au rivage, qui ondule un peu selon la direction."""
    return 20.0 + 0.9 * math.sin(3 * angle + 0.4) + 0.6 * math.cos(5 * angle + 1.3)


def hauteur_naturelle(x, y, bruit=True):
    """Le relief avant le sentier : une montagne autour du sommet, posée sur une île ronde, et un
    peu de bosses. Au large, le fond de la mer."""
    d = math.hypot(x, y)
    terre = lisse((rayon_de_la_cote(math.atan2(y, x)) + 1.0 - d) / 4.5)
    d_sommet = math.hypot(x - SOMMET[0], y - SOMMET[1])
    # Un cône un peu creusé, au sommet aplati (rayon 2) : la pente se répartit tout le long.
    u = min(1.0, max(0.0, (d_sommet - 2.0) / (PIED - 2.0)))
    montagne = HAUTEUR * (1.0 - u) ** 1.5
    bosses = 0.0
    if bruit:
        bosses = (0.32 * math.sin(0.9 * x + 1.3) * math.cos(0.7 * y - 0.4)
                  + 0.18 * math.sin(1.6 * x + 2.1 * y + 0.5)) * lisse(d_sommet / 4.0)
    return FOND + (0.5 + montagne + bosses * terre - FOND) * terre


class Sentier:
    """Le sentier : une spirale qui part de la plage et tourne autour du sommet en montant.
    Il est découpé en petits pas ; chacun connaît sa place, sa hauteur, et la longueur déjà
    parcourue depuis la plage."""

    PAS_DU_SENTIER = 400

    def __init__(self):
        # Le départ : on part du sommet dans la direction DEPART jusqu'à toucher la plage.
        r0 = 4.0
        while hauteur_naturelle(SOMMET[0] + r0 * math.cos(DEPART),
                                SOMMET[1] + r0 * math.sin(DEPART), bruit=False) > 0.55:
            r0 += 0.05
        self.r0 = r0
        self.terrasses = []                         # posées par poser_les_stations()
        self.points, self.hauteurs, self.longueurs = [], [], []
        plus_haut = -math.inf
        for k in range(self.PAS_DU_SENTIER + 1):
            t = k / self.PAS_DU_SENTIER
            r = FIN + (r0 - FIN) * (1.0 - t)
            angle = DEPART + TOURS * 2 * math.pi * t
            p = (SOMMET[0] + r * math.cos(angle), SOMMET[1] + r * math.sin(angle))
            # Le sentier ne redescend jamais : on garde la plus grande hauteur déjà atteinte.
            plus_haut = max(plus_haut, hauteur_naturelle(*p, bruit=False))
            if self.points:
                self.longueurs.append(self.longueurs[-1] + math.dist(p, self.points[-1]))
            else:
                self.longueurs.append(0.0)
            self.points.append(p)
            self.hauteurs.append(plus_haut)
        # L'avancée, pour espacer les stations : moitié le chemin parcouru, moitié la hauteur
        # gagnée. Espacées sur la longueur seule, elles resteraient toutes en bas.
        h0, h1, total = self.hauteurs[0], self.hauteurs[-1], self.longueurs[-1]
        self.avancees = [0.5 * l / total + 0.5 * (h - h0) / (h1 - h0)
                         for l, h in zip(self.longueurs, self.hauteurs)]

    def fraction(self, avancee):
        """La fraction de la longueur du sentier où l'avancée atteint cette valeur."""
        for k in range(1, len(self.avancees)):
            if self.avancees[k] >= avancee:
                a, b = self.avancees[k - 1], self.avancees[k]
                s = (avancee - a) / max(1e-9, b - a)
                return (self.longueurs[k - 1] + s * (self.longueurs[k] - self.longueurs[k - 1])) / self.longueurs[-1]
        return 1.0

    def plus_proche(self, x, y):
        """Le rang du pas le plus proche de (x, y), et sa distance."""
        meilleur, rang = math.inf, 0
        for k, (px, py) in enumerate(self.points):
            d = (px - x) ** 2 + (py - y) ** 2
            if d < meilleur:
                meilleur, rang = d, k
        return rang, math.sqrt(meilleur)

    def au_fil(self, fraction):
        """Le point du sentier à cette fraction de sa longueur : (x, y, z), la direction de la
        marche, et la flèche perpendiculaire tournée vers la montagne."""
        but = fraction * self.longueurs[-1]
        k = 0
        while k < len(self.longueurs) - 2 and self.longueurs[k + 1] < but:
            k += 1
        (ax, ay), (bx, by) = self.points[k], self.points[k + 1]
        s = (but - self.longueurs[k]) / max(1e-9, self.longueurs[k + 1] - self.longueurs[k])
        s = min(1.0, max(0.0, s))
        x, y = ax + (bx - ax) * s, ay + (by - ay) * s
        z = self.hauteurs[k] + (self.hauteurs[k + 1] - self.hauteurs[k]) * s
        n = math.hypot(bx - ax, by - ay)
        marche = ((bx - ax) / n, (by - ay) / n)
        cote = (-marche[1], marche[0])
        if cote[0] * (SOMMET[0] - x) + cote[1] * (SOMMET[1] - y) < 0:
            cote = (-cote[0], -cote[1])
        return (x, y, z), marche, cote


def poser_les_stations(sentier):
    """La place de chaque station : (x, y, hauteur du sol, angle, rayon de sa terrasse). L'avant
    de chaque station (ses y négatifs) regarde le sentier. Les terrasses sont aussi rangées dans
    le sentier : le relief s'y met à plat (voir hauteur(), plus bas)."""
    places = []
    for rang in range(1, 11):
        if rang == 10:                                   # au sommet, face au sentier qui arrive
            (fx, fy, _), _, _ = sentier.au_fil(1.0)
            x, y = SOMMET
            vers = geo.unitaire((x - fx, y - fy, 0))
            places.append((x, y, sentier.hauteurs[-1], math.atan2(-vers[0], vers[1]), 3.6))
            continue
        (px, py, pz), marche, cote = sentier.au_fil(sentier.fraction(0.01 + (rang - 1) * 0.11))
        if rang == 1:
            # Sur la plage, à côté du ponton, l'avant tourné vers le sentier qui part.
            places.append((px - 3.6 * marche[0], py - 3.6 * marche[1], pz,
                           math.atan2(marche[0], -marche[1]), 1.8))
        elif rang == 7:                                  # l'arche enjambe le sentier
            places.append((px, py, pz, math.atan2(-marche[0], marche[1]), 0.0))
        else:
            # Côté vallée : côté montagne, les stations du dernier tour mordraient sur le socle
            # du sommet, et celles du premier tour sur celles du dernier.
            cote = (-cote[0], -cote[1])
            places.append((px + DECALAGE * cote[0], py + DECALAGE * cote[1], pz,
                           math.atan2(-cote[0], cote[1]), 2.3 if rang == 2 else 1.8))
    sentier.terrasses = [(x, y, z, r) for x, y, z, _, r in places if r > 0]
    return places


def hauteur(x, y, sentier):
    """Le relief final : le relief naturel, mis à plat près du sentier et sur la terrasse de
    chaque station. Rend aussi la distance au sentier."""
    rang, d = sentier.plus_proche(x, y)
    poids = 1.0 - lisse((d - REPLAT[0]) / (REPLAT[1] - REPLAT[0]))
    z = hauteur_naturelle(x, y) * (1.0 - poids) + sentier.hauteurs[rang] * poids
    for tx, ty, tz, tr in sentier.terrasses:
        dt = math.hypot(x - tx, y - ty)
        if dt < tr + 2.2:
            w = 1.0 - lisse((dt - tr) / 2.2)
            z = z * (1.0 - w) + tz * w
    return z, d


def pente(x, y, sentier, e=0.4):
    """La pente du terrain en (x, y) : de combien il monte pour un pas de 1."""
    gx = (hauteur(x + e, y, sentier)[0] - hauteur(x - e, y, sentier)[0]) / (2 * e)
    gy = (hauteur(x, y + e, sentier)[0] - hauteur(x, y - e, sentier)[0]) / (2 * e)
    return math.hypot(gx, gy)


def terrain(sentier):
    """Les facettes du terrain, triées par matière : {matière: maillage}. Le terrain est une
    grille aux sommets un peu bousculés, chaque carreau coupé en deux triangles."""
    hasard = random.Random(GRAINE)
    n = int(round(2 * ETENDUE / PAS))
    sommets, distances = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = -ETENDUE + i * PAS, -ETENDUE + j * PAS
            if 0 < i < n and 0 < j < n:
                x += hasard.uniform(-0.3, 0.3) * PAS
                y += hasard.uniform(-0.3, 0.3) * PAS
            z, d = hauteur(x, y, sentier)
            sommets.append((x, y, z))
            distances.append(d)
    tas = {cle: ([], []) for cle in ("sable", "fond", "herbe", "herbe_claire", "roche", "sentier")}
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            b, c, d = a + 1, a + n + 2, a + n + 1
            for tri in (((a, b, c), (a, c, d)) if (i + j) % 2 == 0 else ((a, b, d), (b, c, d))):
                p = [sommets[k] for k in tri]
                if max(q[2] for q in p) < -0.7:
                    continue                       # sous la mer, personne ne le verra
                cz = sum(q[2] for q in p) / 3
                normale = geo.vectoriel(geo.moins(p[1], p[0]), geo.moins(p[2], p[0]))
                nz = normale[2] / geo.norme(normale)
                pres = sum(distances[k] for k in tri) / 3
                if pres < SENTIER and cz > 0.3:
                    cle = "sentier"
                elif cz < -0.15:
                    cle = "fond"
                elif cz < 0.85:
                    cle = "sable"
                elif nz < 0.62 or cz > 9.6:
                    cle = "roche"
                else:
                    cle = "herbe_claire" if hasard.random() < 0.3 else "herbe"
                s, f = tas[cle]
                f.append((len(s), len(s) + 1, len(s) + 2))
                s.extend(p)
    return {cle: m for cle, m in tas.items() if m[1]}


# ---- Une petite écriture en bâtons, pour graver les formules -------------------------------------
# Chaque signe : (largeur, traits). Un trait est une ligne brisée, dans un carré de 1 de haut.
_ZERO = [(0.28 + 0.28 * math.cos(2 * math.pi * k / 12), 0.5 + 0.5 * math.sin(2 * math.pi * k / 12))
         for k in range(13)]
SIGNES = {
    "F": (0.55, [[(0, 0), (0, 1), (0.55, 1)], [(0, 0.52), (0.42, 0.52)]]),
    "=": (0.5, [[(0, 0.36), (0.5, 0.36)], [(0, 0.62), (0.5, 0.62)]]),
    "k": (0.48, [[(0, 0), (0, 1)], [(0.46, 0.66), (0, 0.3)], [(0.14, 0.42), (0.48, 0)]]),
    "·": (0.14, [[(0, 0.47), (0.14, 0.47)]]),
    "x": (0.5, [[(0, 0), (0.5, 0.62)], [(0, 0.62), (0.5, 0)]]),
    "+": (0.5, [[(0.25, 0.12), (0.25, 0.62)], [(0, 0.37), (0.5, 0.37)]]),
    "″": (0.3, [[(0.1, 1.0), (0.03, 0.74)], [(0.3, 1.0), (0.23, 0.74)]]),
    "ω": (0.66, [[(0, 0.62), (0, 0.3), (0.06, 0.08), (0.17, 0), (0.28, 0.08), (0.33, 0.32),
                  (0.38, 0.08), (0.49, 0), (0.6, 0.08), (0.66, 0.3), (0.66, 0.62)]]),
    "²": (0.3, [[(0, 0.92), (0.07, 1.02), (0.2, 1.02), (0.28, 0.93), (0, 0.7), (0.3, 0.7)]]),
    "0": (0.56, [_ZERO]),
    " ": (0.3, []),
}
ENTRE_SIGNES = 0.18


def largeur_du_texte(texte, taille):
    return (sum(SIGNES[c][0] for c in texte) + ENTRE_SIGNES * (len(texte) - 1)) * taille


def graver(texte, taille, epaisseur):
    """Le texte en bâtons carrés, debout dans le plan x-z, centré en x, posé sur z = 0, un peu
    en avant du plan y = 0 (vers les y négatifs) : on le colle sur la face avant d'un objet."""
    morceaux = []
    x = -largeur_du_texte(texte, taille) / 2
    y = -epaisseur
    for c in texte:
        largeur, traits = SIGNES[c]
        for trait in traits:
            points = [(x + u * taille, y, v * taille) for u, v in trait]
            for a, b in zip(points, points[1:]):
                morceaux.append(geo.cylindre(a, b, epaisseur, cotes=4))
            for p in points[1:-1]:                # un petit cube à chaque coude, sans trou
                morceaux.append(geo.pave(p, (2 * epaisseur,) * 3))
        x += (largeur + ENTRE_SIGNES) * taille
    return geo.fusion(*morceaux)


# ---- Le val de l'énergie : la bille dans la gouttière ---------------------------------------------

def bille_dans_la_gouttiere(a, x0, nombre, g=physique.G_TERRE):
    """Une bille glisse sans frottement dans une gouttière z = a x², lâchée sans vitesse en x0.
    Rend ses abscisses à « nombre » instants également espacés, du lâcher jusqu'à l'autre bord.

    La loi du mouvement (l'énergie se conserve, la bille suit la courbe) :
        (1 + 4a²x²) x'' + 4a² x x'² + 2 g a x = 0."""
    def acceleration(x, v):
        return -(4 * a * a * x * v * v + 2 * g * a * x) / (1 + 4 * a * a * x * x)

    dt, x, v, t = 1e-4, x0, 0.0, 0.0
    trajet = [(0.0, x)]
    while True:                                   # Runge-Kutta d'ordre 4, à petits pas
        k1x, k1v = v, acceleration(x, v)
        k2x, k2v = v + k1v * dt / 2, acceleration(x + k1x * dt / 2, v + k1v * dt / 2)
        k3x, k3v = v + k2v * dt / 2, acceleration(x + k2x * dt / 2, v + k2v * dt / 2)
        k4x, k4v = v + k3v * dt, acceleration(x + k3x * dt, v + k3v * dt)
        x += (k1x + 2 * k2x + 2 * k3x + k4x) * dt / 6
        v_avant = v
        v += (k1v + 2 * k2v + 2 * k3v + k4v) * dt / 6
        t += dt
        trajet.append((t, x))
        if t > 0.01 and v_avant > 0 >= v:         # elle s'arrête de l'autre côté : un aller
            break
    duree = trajet[-1][0]
    places, k = [], 0
    for i in range(nombre):
        moment = duree * i / (nombre - 1)
        while k < len(trajet) - 1 and trajet[k + 1][0] < moment:
            k += 1
        places.append(trajet[k][1])
    return places


# ---- Les dix stations : chacune dans son repère, l'avant tourné vers les y négatifs ---------------
# Chaque fonction rend (pièces, hauteur de l'étiquette) ; une pièce est (nom, maillage, matière).

def _ressort_geant():
    ecrase = 2 * physique.allongement(1.0, 40.0)        # la bille de 1 kg sur un ressort de 40 N/m
    haut = 0.25 + 2.6 - ecrase
    return [("socle", geo.cylindre((0, 0, 0), (0, 0, 0.25), 1.25, cotes=8), "bleu"),
            ("ressort", geo.ressort((0, 0, 0.25), (0, 0, haut), 0.7, 7, 0.11, cotes=6, par_tour=14), "rouge"),
            ("plateau", geo.cylindre((0, 0, haut), (0, 0, haut + 0.2), 0.9, cotes=8), "jaune"),
            ("bille", geo.sphere(0.5, (0, 0, haut + 0.7), meridiens=10, paralleles=6), "bleu")], haut + 2.0


def _stand_de_tir():
    pieces = [("comptoir", geo.pave((0, 0, 0.55), (2.8, 0.9, 1.1)), "bois"),
              ("toit", geo.pave((0, 0.2, 2.68), (3.2, 1.5, 0.16)), "rouge"),
              ("bandeau", geo.pave((0, -0.52, 2.45), (3.2, 0.08, 0.3)), "blanc"),
              ("lanceur", geo.cylindre((0, -0.2, 1.22), (0, 0.75, 1.22), 0.11, cotes=8), "acier"),
              ("ressort", geo.ressort((0, -0.6, 1.22), (0, -0.2, 1.22), 0.09, 5, 0.025, cotes=5), "jaune"),
              ("projectile", geo.sphere(0.1, (0, 0.86, 1.22), meridiens=8, paralleles=5), "rouge"),
              ("poteau", geo.cylindre((0, 2.1, 0), (0, 2.1, 1.3), 0.08, cotes=6), "bois")]
    for x in (-1.3, 1.3):
        pieces.append((f"montant{'g' if x < 0 else 'd'}", geo.cylindre((x, 0.35, 1.1), (x, 0.35, 2.6), 0.08, cotes=6), "bois"))
    for rayon, y, couleur in ((0.75, 2.0, "blanc"), (0.55, 1.97, "rouge"), (0.35, 1.94, "blanc"), (0.15, 1.91, "rouge")):
        pieces.append((f"cible{rayon}", geo.cylindre((0, y, 1.85), (0, y - 0.05, 1.85), rayon, cotes=12), couleur))
    return pieces, 3.4


def _dynamometre():
    tire = 3 * physique.allongement(0.5, 25.0)          # 500 g au bout d'un ressort de 25 N/m
    pieces = [("pied", geo.pave((0, 0.1, 0.1), (1.4, 1.2, 0.2)), "bois"),
              ("potence", geo.cylindre((-0.5, 0.3, 0.2), (-0.5, 0.3, 3.45), 0.1, cotes=6), "bois"),
              ("bras", geo.cylindre((-0.6, 0.3, 3.4), (0.45, 0.3, 3.4), 0.08, cotes=6), "bois"),
              ("crochet", geo.cylindre((0.3, 0.3, 3.4), (0.3, 0.3, 3.1), 0.03, cotes=5), "acier"),
              ("tube", geo.cylindre((0.3, 0.3, 3.1), (0.3, 0.3, 1.7), 0.2, cotes=8), "blanc"),
              ("tige", geo.cylindre((0.3, 0.3, 1.7), (0.3, 0.3, 1.7 - tire), 0.03, cotes=5), "acier"),
              ("masse", geo.cylindre((0.3, 0.3, 1.7 - tire), (0.3, 0.3, 1.2 - tire), 0.28, cotes=8), "jaune"),
              ("index", geo.pave((0.3, 0.08, 2.5 - tire), (0.32, 0.05, 0.05)), "rouge")]
    for k in range(7):
        z = 1.8 + 0.2 * k
        pieces.append((f"trait{k}", geo.cylindre((0.3, 0.3, z), (0.3, 0.3, z + 0.025), 0.205, cotes=8), "encre"))
    return pieces, 4.3


def _totem_de_hooke():
    face = -0.275
    graphe = [geo.cylindre((-0.55, face - 0.03, 0.6), (0.6, face - 0.03, 0.6), 0.03, cotes=4),
              geo.cylindre((-0.55, face - 0.03, 0.6), (-0.55, face - 0.03, 1.5), 0.03, cotes=4)]
    return [("stele", geo.pave((0, 0, 1.45), (1.5, 0.55, 2.9)), "stele"),
            ("chapeau", geo.pave((0, 0, 3.0), (1.7, 0.72, 0.2)), "stele"),
            ("boule", geo.sphere(0.2, (0, 0, 3.3), meridiens=8, paralleles=5), "jaune"),
            ("loi", geo.deplace(graver("F=k·x", 0.45, 0.035), (0, face, 1.95)), "jaune"),
            ("axes", geo.fusion(*graphe), "encre"),
            ("droite", geo.cylindre((-0.55, face - 0.05, 0.6), (0.5, face - 0.05, 1.45), 0.035, cotes=4), "violet")], 4.0


def _balancoire():
    angle = math.radians(22)                          # un instant du va-et-vient
    corde = 2.1
    yc, zc = -corde * math.sin(angle), 2.8 - corde * math.cos(angle)
    pieces = [("barre", geo.cylindre((-1.65, 0, 2.8), (1.65, 0, 2.8), 0.1, cotes=6), "rouge"),
              ("siege", geo.pave((0, yc, zc), (1.1, 0.45, 0.08)), "jaune")]
    for x in (-1.5, 1.5):
        for y in (-0.8, 0.8):
            pieces.append((f"pied{x}{y}", geo.cylindre((x, y, 0), (x, 0, 2.8), 0.09, cotes=6), "bois"))
    for x in (-0.45, 0.45):
        pieces.append((f"corde{x}", geo.cylindre((x, 0, 2.8), (x, yc, zc + 0.04), 0.03, cotes=4), "corde"))
    return pieces, 3.8


def _metronome():
    corps = geo.tourne(geo.cylindre((0, 0, 0.16), (0, 0, 2.4), 0.95, rayon_b=0.32, cotes=4), "z", math.pi / 4)
    pivot = (0, -0.8, 0.6)
    angle = math.radians(18)
    bout = geo.plus(pivot, (2.5 * math.sin(angle), 0, 2.5 * math.cos(angle)))
    return [("socle", geo.pave((0, 0, 0.08), (2.0, 2.0, 0.16)), "bois"),
            ("corps", corps, "noyer"),
            ("tige", geo.cylindre(pivot, bout, 0.04, cotes=5), "acier"),
            ("curseur", geo.cylindre(geo.entre(pivot, bout, 0.6), geo.entre(pivot, bout, 0.72), 0.16, cotes=6), "jaune"),
            ("axe", geo.sphere(0.08, pivot, meridiens=8, paralleles=5), "rouge")], 3.6


def _arche_sinusoide():
    """Elle enjambe le sentier : son x local est en travers du sentier."""
    portee, haut = 2.4, 3.3
    arche = [(-portee + 2 * portee * k / 40, 0, haut * math.sin(math.pi * k / 40)) for k in range(41)]
    onde = [(-portee + 2 * portee * u, 0, haut * math.sin(math.pi * u) + 0.55 + 0.2 * math.sin(8 * math.pi * u))
            for u in (0.1 + 0.8 * k / 80 for k in range(81))]
    return [("arche", geo.tube(arche, 0.2, cotes=8, normale=(0, 1, 0)), "violet"),
            ("onde", geo.tube(onde, 0.07, cotes=6, normale=(0, 1, 0)), "jaune"),
            ("piedg", geo.pave((-portee, 0, -0.35), (0.7, 0.7, 1.3)), "pierre"),
            ("piedd", geo.pave((portee, 0, -0.35), (0.7, 0.7, 1.3)), "pierre")], 4.6


def _val_de_l_energie():
    a, z0, bille = 0.35, 0.45, 0.22
    surface = geo.grille(16, 2, -2.0, 2.0, -0.8, 0.8, lambda x, y: z0 + a * x * x)
    dessous = ([(x, y, z - 0.12) for x, y, z in surface[0]], [tuple(reversed(f)) for f in surface[1]])
    places = bille_dans_la_gouttiere(a, -1.6, 10)
    perles = [geo.sphere(0.07, (x, 0, z0 + a * x * x + bille), meridiens=6, paralleles=4) for x in places[1:]]
    x0 = places[0]
    return [("gouttiere", geo.fusion(surface, dessous), "bleu"),
            ("appuis", geo.fusion(*[geo.cylindre((x, 0, 0), (x, 0, z0 + a * x * x - 0.1), 0.1, cotes=6)
                                     for x in (-1.9, 0.0, 1.9)]), "bois"),
            ("bille", geo.sphere(bille, (x0, 0, z0 + a * x0 * x0 + bille), meridiens=10, paralleles=6), "rouge"),
            ("perles", geo.fusion(*perles), "violet")], 3.0


def _observatoire():
    y = -0.26 - 0.03                                  # devant le panneau

    def courbe(s):
        return 1.3 + 0.9 * s * s

    touche = 0.4
    pente_exacte = 1.8 * touche                       # la dérivée de 1,3 + 0,9 s² en s = 0,4
    trace = [(1.9 + s, y, courbe(s)) for s in (-0.7 + 1.4 * k / 24 for k in range(25))]
    tangente = [(1.9 + touche + d, y - 0.02, courbe(touche) + pente_exacte * d) for d in (-0.3, 0.3)]
    return [("tour", geo.cylindre((0, 0.4, 0), (0, 0.4, 2.3), 1.0, cotes=8), "blanc"),
            ("coupole", geo.sphere(1.0, (0, 0.4, 2.3), meridiens=10, paralleles=6), "bleu"),
            ("lunette", geo.cylindre((0, -0.1, 2.9), (0, -1.25, 3.6), 0.17, cotes=8), "acier"),
            ("poteau", geo.cylindre((1.9, -0.2, 0), (1.9, -0.2, 1.25), 0.07, cotes=6), "bois"),
            ("panneau", geo.pave((1.9, -0.2, 1.75), (1.7, 0.12, 1.1)), "blanc"),
            ("courbe", geo.tube(trace, 0.025, cotes=4, normale=(0, 1, 0)), "encre"),
            ("tangente", geo.cylindre(tangente[0], tangente[1], 0.03, cotes=4), "violet"),
            ("point", geo.sphere(0.06, (1.9 + touche, y - 0.03, courbe(touche)), meridiens=8, paralleles=5), "rouge")], 4.6


def _sommet_analytique():
    """Le monolithe : son socle à marches est posé à part (il fait partie du sol)."""
    face = -0.3
    equation = "x″+ω²x=0"
    taille = 2.0 / largeur_du_texte(equation, 1.0)
    # L'équation à hauteur des yeux ; l'anneau tourne plus haut, pour ne pas la cacher.
    anneau = [(2.1 * math.cos(u), 2.1 * math.sin(u) * math.cos(0.35), 3.7 + 2.1 * math.sin(u) * math.sin(0.35))
              for u in (2 * math.pi * k / 48 for k in range(48))]
    pieces = [("monolithe", geo.pave((0, 0, 0.6 + 1.9), (2.4, 0.6, 3.8)), "monolithe"),
              ("equation", geo.deplace(graver(equation, taille, 0.04), (0, face, 1.75)), "jaune"),
              ("anneau", geo.tube(anneau, 0.09, cotes=6, ferme=True), "jaune")]
    for k in range(4):
        u = math.pi / 4 + k * math.pi / 2
        pieces.append((f"lanterne{k}", geo.sphere(0.18, (2.3 * math.cos(u), 2.3 * math.sin(u), 0.5),
                                                   meridiens=8, paralleles=5), "lanterne"))
    return pieces, 6.3


FABRIQUES = [_ressort_geant, _stand_de_tir, _dynamometre, _totem_de_hooke, _balancoire,
             _metronome, _arche_sinusoide, _val_de_l_energie, _observatoire, _sommet_analytique]


# ---- Les arbres et les rochers -------------------------------------------------------------------

def sapin(hasard):
    k = hasard.uniform(0.8, 1.3)
    tronc = geo.cylindre((0, 0, -0.3), (0, 0, 0.8 * k), 0.18 * k, cotes=5)
    feuilles = geo.fusion(geo.cone((0, 0, 0.6 * k), (0, 0, 2.3 * k), 1.0 * k, cotes=6),
                          geo.cone((0, 0, 1.5 * k), (0, 0, 2.9 * k), 0.72 * k, cotes=6))
    return tronc, feuilles, "sombre"


def feuillu(hasard):
    k = hasard.uniform(0.8, 1.25)
    tronc = geo.cylindre((0, 0, -0.3), (0, 0, 1.2 * k), 0.16 * k, cotes=5)
    boule = geo.sphere(0.95 * k, (0, 0, 1.75 * k), meridiens=7, paralleles=4)
    return tronc, boule, "clair"


def rocher(hasard):
    k = hasard.uniform(0.4, 1.0)
    sommets, faces = geo.sphere(1.0, meridiens=6, paralleles=4)
    bosse = [(x * k * 1.2 * hasard.uniform(0.8, 1.15), y * k * hasard.uniform(0.8, 1.15),
              z * k * 0.7 * hasard.uniform(0.8, 1.15)) for x, y, z in sommets]
    return geo.tourne((bosse, faces), "z", hasard.uniform(0, math.pi))


# ---- La scène, dans Blender -----------------------------------------------------------------------

def construire(opts):
    """Fabrique l'île. Rend la liste des objets à exporter dans le GLB."""
    sentier = Sentier()
    hasard = random.Random(GRAINE + 1)
    mat = {cle: atelier.matiere(cle, hexa, rugosite=0.9) for cle, hexa in COULEURS.items()}
    mat["mer"] = atelier.matiere("mer", COULEURS["mer"], rugosite=0.6)
    mat["lanterne"] = atelier.matiere("lanterne", "#ffd77a", rugosite=0.5, lumiere=3.0)
    a_exporter = []

    def piece(nom, maillage, cle):
        """Un objet aux faces plates : c'est le style low-poly."""
        chose = atelier.objet(nom, maillage, mat[cle])
        chose.data.polygons.foreach_set("use_smooth", [False] * len(maillage[1]))
        a_exporter.append(chose)
        return chose

    def placer(maillage, angle, origine):
        return geo.deplace(geo.tourne(maillage, "z", angle), origine)

    # Le terrain (tout ce qui s'appelle « sol_… » se marche, dans l'explorateur) et la mer. Les
    # stations sont placées d'abord : le terrain se met à plat autour d'elles.
    stations = poser_les_stations(sentier)
    for cle, maillage in terrain(sentier).items():
        piece(f"sol_{cle}", maillage, cle)
    piece("mer", ([(-450, -450, 0), (450, -450, 0), (450, 450, 0), (-450, 450, 0)], [(0, 1, 2, 3)]), "mer")

    # Le ponton, au départ du sentier, qui avance dans la mer.
    (bx, by, _), _, _ = sentier.au_fil(0.0)
    dehors = geo.unitaire((bx - SOMMET[0], by - SOMMET[1], 0))
    angle_ponton = math.atan2(-dehors[0], dehors[1])
    planches = [geo.pave((0, y, 0.55), (1.9, 0.36, 0.12)) for y in (-1.5 + 0.42 * k for k in range(26))]
    planches.append(geo.pave((0, 3.75, 0.47), (1.8, 10.6, 0.06)))
    piece("sol_ponton", placer(geo.fusion(*planches), angle_ponton, (bx, by, 0)), "bois")
    poteaux = [geo.cylindre((x, y, FOND), (x, y, 0.95), 0.1, cotes=6) for x in (-0.9, 0.9) for y in (1.0, 3.5, 6.0, 8.5)]
    poteaux += [geo.cylindre((x, 0.8, 0.95), (x, 8.6, 0.95), 0.05, cotes=5) for x in (-0.9, 0.9)]
    piece("ponton_poteaux", placer(geo.fusion(*poteaux), angle_ponton, (bx, by, 0)), "noyer")
    piece("ponton_lanterne", placer(geo.sphere(0.2, (0.9, 9.0, 1.15), meridiens=8, paralleles=5),
                                    angle_ponton, (bx, by, 0)), "lanterne")
    depart = atelier.vide("depart", geo.plus((bx, by, 0), geo.tourne(([(0, 8.2, 0.61)], []), "z", angle_ponton)[0][0]))
    a_exporter.append(depart)

    # Les dix stations, chacune sur une dalle de pierre, au milieu de sa terrasse.
    places = []
    for rang, ((x, y, z, angle, rayon), fabrique, (titre, evoque, niveau)) in enumerate(
            zip(stations, FABRIQUES, STATIONS), start=1):
        pieces, etiquette = fabrique()
        if rayon > 0:
            dalle = [geo.cylindre((0, 0, z - 0.5), (0, 0, z + 0.12), rayon, cotes=8)]
            if rang == 10:                               # au sommet, deux marches de plus
                dalle += [geo.cylindre((0, 0, z + 0.12), (0, 0, z + 0.42), 2.7, cotes=8),
                          geo.cylindre((0, 0, z + 0.42), (0, 0, z + 0.72), 1.9, cotes=8)]
            piece(f"sol_socle_{rang:02d}", placer(geo.fusion(*dalle), angle + math.pi / 8, (x, y, 0)), "pierre")
            z += 0.12
        places.append((x, y))
        for nom, maillage, cle in pieces:
            piece(f"s{rang:02d}_{nom}", placer(maillage, angle, (x, y, z)), cle)
        repere = atelier.vide(f"station_{rang:02d}", (x, y, z + etiquette))
        repere["numero"], repere["titre"], repere["evoque"], repere["niveau"] = rang, titre, evoque, niveau
        a_exporter.append(repere)

    # Des arbres et des rochers, loin du sentier, des stations et du ponton.
    def libre(x, y, marge_sentier, marge_station):
        if sentier.plus_proche(x, y)[1] < marge_sentier:
            return False
        if any(math.hypot(x - sx, y - sy) < marge_station for sx, sy in places):
            return False
        return math.hypot(x - bx, y - by) > 4.0

    troncs, sombres, clairs, cailloux = [], [], [], []
    essais = 0
    while len(troncs) < 60 and essais < 4000:
        essais += 1
        x, y = hasard.uniform(-21, 21), hasard.uniform(-21, 21)
        z = hauteur(x, y, sentier)[0]
        if not (1.1 < z < 8.6) or not libre(x, y, 2.4, 4.2) or pente(x, y, sentier) > 1.0:
            continue
        tronc, feuilles, sorte = (sapin if hasard.random() < 0.55 else feuillu)(hasard)
        troncs.append(geo.deplace(tronc, (x, y, z)))
        (sombres if sorte == "sombre" else clairs).append(geo.deplace(feuilles, (x, y, z)))
    essais = 0
    while len(cailloux) < 26 and essais < 4000:
        essais += 1
        x, y = hasard.uniform(-21, 21), hasard.uniform(-21, 21)
        z = hauteur(x, y, sentier)[0]
        if not (0.2 < z < 9.5) or not libre(x, y, 1.6, 3.6):
            continue
        cailloux.append(geo.deplace(rocher(hasard), (x, y, z - 0.15)))
    piece("arbres_troncs", geo.fusion(*troncs), "tronc")
    if sombres:
        piece("arbres_sapins", geo.fusion(*sombres), "feuille_sombre")
    if clairs:
        piece("arbres_feuillus", geo.fusion(*clairs), "feuille_claire")
    piece("rochers", geo.fusion(*cailloux), "rocher")

    # La lumière : un soleil chaud, un peu bas, et un ciel bleu clair qui débouche les ombres.
    k = getattr(opts, "lumiere", 1.0)
    atelier.soleil("soleil", (-0.55, -0.75, 0.5), 3.4 * k, flou=2.0, couleur="#ffe4bd")
    atelier.soleil("contre_jour", (0.7, 0.5, 0.6), 0.5 * k, ombre=False, couleur="#cfe2ff")
    atelier.ciel(0.85 * k, couleur="#bcdcf5")
    # La caméra : en léger plongé depuis le sud-ouest, l'île entière et le sentier qui monte.
    atelier.camera(centre=(0.5, -1.5, 3.5), largeur=50.0, hauteur=27.0,
                   direction=(-0.38, -1.0, 0.36), focale=35.0, marge=1.0)
    return a_exporter


def exporter(objets, chemin):
    """Écrit le GLB : seulement l'île (pas la caméra ni les lampes), avec les « extras » des
    repères (le titre de chaque station)."""
    for chose in bpy.data.objects:
        chose.select_set(False)
    for chose in objets:
        chose.select_set(True)
    reglages = dict(filepath=chemin, export_format="GLB", use_selection=True, export_extras=True,
                    export_yup=True, export_apply=True, export_cameras=False, export_lights=False)
    try:
        bpy.ops.export_scene.gltf(**reglages)
    except TypeError as erreur:                        # un réglage inconnu de ce Blender
        print("Export GLB, réglages réduits :", erreur)
        bpy.ops.export_scene.gltf(filepath=chemin, export_format="GLB", use_selection=True)
    print(f"[{NOM}] scène écrite : {chemin}")


def principal():
    def ajouts(lecteur):
        lecteur.add_argument("--glb-seul", action="store_true", help="exporter la scène sans rendre l'image")
        lecteur.add_argument("--sans-glb", action="store_true", help="rendre l'image sans exporter la scène")
    opts = atelier.options(__doc__, ajouts)
    if opts.sortie == os.path.join(atelier.DOSSIER, "rendus"):
        opts.sortie = SORTIE                             # l'île range ses fichiers chez elle
    if not opts.taille_choisie:
        opts.largeur, opts.hauteur = 1600, 1000
    atelier.vider()
    atelier.regler_rendu(opts)
    objets = construire(opts)
    bpy.context.scene["figure_molina"] = NOM
    dossier = os.path.abspath(opts.sortie)
    os.makedirs(dossier, exist_ok=True)
    if not opts.sans_glb:
        glb = os.path.join(dossier, NOM + ".glb")
        exporter(objets, glb)
        if dossier == os.path.abspath(SORTIE) and os.path.exists(glb):
            shutil.copyfile(glb, os.path.join(EXPLORATEUR, NOM + ".glb"))
            print(f"[{NOM}] copie pour l'explorateur : {os.path.join(EXPLORATEUR, NOM + '.glb')}")
    if opts.blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(dossier, NOM + ".blend"))
    if not bpy.app.background:
        print(f"[{NOM}] prête. F12 : rendre l'image.")
        return
    if not opts.glb_seul:
        bpy.context.scene.render.filepath = os.path.join(dossier, NOM + ".png")
        bpy.ops.render.render(write_still=True)
        print(f"[{NOM}] image écrite : {bpy.context.scene.render.filepath}")


if __name__ == "__main__":
    principal()
