"""
FABRIQUER DES FORMES, SANS BLENDER
==================================
Blender dessine des « maillages » : une liste de points (les sommets) et une liste de faces.
Une face est la liste des numéros de ses sommets. Par exemple un carré posé au sol :

    sommets = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
    faces   = [(0, 1, 2, 3)]

Ce fichier ne connaît pas Blender. Il ne fait que des calculs, avec le Python de tous les
jours. On peut donc l'essayer sur n'importe quelle machine : c'est ce que font les essais
du dossier tests/. Le fichier atelier.py, lui, donne ces listes à Blender.

TROIS CONVENTIONS, PARTOUT
  1. Un point ou une flèche est un triplet (x, y, z). L'axe z monte vers le ciel.
  2. Un maillage est un couple (sommets, faces).
  3. Les sommets d'une face tournent dans le sens inverse des aiguilles d'une montre quand
     on la regarde de l'extérieur de l'objet. Blender en déduit de quel côté est le dehors.

POURQUOI DES SOMMETS EN DOUBLE ? Blender adoucit les formes en mélangeant les faces qui
partagent un sommet. Sur une boule, c'est ce qu'on veut. Sur l'arête vive d'une boîte, non :
chaque face d'une boîte reçoit donc ses quatre sommets à elle.
"""
import math

# ---- Les flèches (vecteurs) ----------------------------------------------------------------

def plus(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def moins(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def fois(a, k):
    """La flèche a, rendue k fois plus longue."""
    return (a[0] * k, a[1] * k, a[2] * k)


def scalaire(a, b):
    """Le produit scalaire : il vaut zéro quand les deux flèches sont perpendiculaires."""
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def vectoriel(a, b):
    """Le produit vectoriel : une flèche perpendiculaire aux deux autres."""
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def norme(a):
    """La longueur de la flèche."""
    return math.sqrt(scalaire(a, a))


def distance(a, b):
    return norme(moins(b, a))


def unitaire(a):
    """La même direction, avec une longueur de 1."""
    n = norme(a)
    if n < 1e-12:
        raise ValueError("une flèche de longueur nulle n'a pas de direction")
    return (a[0] / n, a[1] / n, a[2] / n)


def entre(a, b, s):
    """Le point situé à la fraction s du chemin de a vers b (s = 0 : a, s = 1 : b)."""
    return (a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s)


def repere(direction):
    """Trois flèches de longueur 1, perpendiculaires entre elles, la troisième le long de
    « direction ». Elles servent à dessiner un rond autour d'un axe quelconque.
    Les deux premières, u et v, sont choisies pour que u, v, w tournent comme x, y, z."""
    w = unitaire(direction)
    # On part de l'axe le moins aligné avec w : le calcul reste précis.
    aide = (1.0, 0.0, 0.0) if abs(w[0]) < 0.9 else (0.0, 1.0, 0.0)
    u = unitaire(vectoriel(aide, w))
    v = vectoriel(w, u)
    return u, v, w


# ---- Les couleurs ----------------------------------------------------------------------------

def couleur(hexa, alpha=1.0):
    """Une couleur écrite comme sur le web (« #1b6fa3 ») devient les quatre nombres que
    Blender attend : rouge, vert, bleu, opacité.

    Un écran n'affiche pas la lumière de façon proportionnelle : la valeur 128 sur 255 n'est
    pas « moitié de lumière » mais environ un cinquième. Blender calcule avec la vraie
    quantité de lumière. Il faut donc défaire la courbe de l'écran (la norme sRGB), sinon
    toutes les couleurs sortent délavées."""
    hexa = hexa.lstrip("#")
    if len(hexa) != 6:
        raise ValueError("une couleur s'écrit avec six chiffres, comme #1b6fa3")
    lineaire = []
    for i in (0, 2, 4):
        c = int(hexa[i:i + 2], 16) / 255.0
        lineaire.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (lineaire[0], lineaire[1], lineaire[2], alpha)


# ---- Les formes ---------------------------------------------------------------------------------

def sphere(rayon, centre=(0.0, 0.0, 0.0), meridiens=32, paralleles=16):
    """Une boule, découpée comme un globe : des méridiens et des parallèles."""
    cx, cy, cz = centre
    sommets = [(cx, cy, cz + rayon)]                      # le pôle Nord, sommet numéro 0
    for i in range(1, paralleles):
        colatitude = math.pi * i / paralleles                # 0 au pôle Nord, pi au pôle Sud
        z = rayon * math.cos(colatitude)
        r = rayon * math.sin(colatitude)
        for j in range(meridiens):
            longitude = 2 * math.pi * j / meridiens
            sommets.append((cx + r * math.cos(longitude), cy + r * math.sin(longitude), cz + z))
    sommets.append((cx, cy, cz - rayon))                  # le pôle Sud, dernier sommet
    sud = len(sommets) - 1

    def numero(i, j):                                      # le sommet du parallèle i, méridien j
        return 1 + (i - 1) * meridiens + (j % meridiens)

    faces = []
    for j in range(meridiens):                             # la calotte du Nord : des triangles
        faces.append((0, numero(1, j), numero(1, j + 1)))
    for i in range(1, paralleles - 1):                     # les bandes : des quadrilatères
        for j in range(meridiens):
            faces.append((numero(i, j), numero(i + 1, j), numero(i + 1, j + 1), numero(i, j + 1)))
    for j in range(meridiens):                             # la calotte du Sud
        faces.append((sud, numero(paralleles - 1, j + 1), numero(paralleles - 1, j)))
    return sommets, faces


def cylindre(a, b, rayon, rayon_b=None, cotes=32, bouchons=True):
    """Un cylindre du point a au point b. Avec rayon_b, les deux bouts n'ont pas le même
    rayon : c'est un tronc de cône. Avec rayon_b = 0, c'est un cône, pointe en b."""
    if rayon_b is None:
        rayon_b = rayon
    u, v, _ = repere(moins(b, a))

    def rond(centre, r):
        return [plus(centre, plus(fois(u, r * math.cos(2 * math.pi * i / cotes)),
                                  fois(v, r * math.sin(2 * math.pi * i / cotes))))
                for i in range(cotes)]

    sommets, faces = [], []
    sommets += rond(a, rayon)                              # sommets 0 à cotes-1
    if rayon_b > 0:
        sommets += rond(b, rayon_b)                        # sommets cotes à 2*cotes-1
        for i in range(cotes):
            j = (i + 1) % cotes
            faces.append((i, j, cotes + j, cotes + i))
    else:
        sommets.append(b)                                  # la pointe du cône
        for i in range(cotes):
            faces.append((i, (i + 1) % cotes, cotes))
    if bouchons:
        # Chaque bouchon a ses propres sommets : l'arête reste vive (voir en tête du fichier).
        debut = len(sommets)
        sommets.append(a)
        sommets += rond(a, rayon)
        for i in range(cotes):
            faces.append((debut, debut + 1 + (i + 1) % cotes, debut + 1 + i))
        if rayon_b > 0:
            debut = len(sommets)
            sommets.append(b)
            sommets += rond(b, rayon_b)
            for i in range(cotes):
                faces.append((debut, debut + 1 + i, debut + 1 + (i + 1) % cotes))
    return sommets, faces


def cone(base, pointe, rayon, cotes=48, bouchon=True):
    """Un cône : un rond de centre « base », et une pointe."""
    return cylindre(base, pointe, rayon, rayon_b=0.0, cotes=cotes, bouchons=bouchon)


def pave(centre, dimensions):
    """Une boîte droite. dimensions = (largeur en x, profondeur en y, hauteur en z)."""
    cx, cy, cz = centre
    dx, dy, dz = dimensions[0] / 2, dimensions[1] / 2, dimensions[2] / 2
    # Les huit coins. c[i][j][k] : i pour x (0 = à gauche), j pour y, k pour z.
    c = [[[(cx + sx * dx, cy + sy * dy, cz + sz * dz) for sz in (-1, 1)] for sy in (-1, 1)]
         for sx in (-1, 1)]
    six_faces = [
        (c[1][0][0], c[1][1][0], c[1][1][1], c[1][0][1]),   # côté +x
        (c[0][1][0], c[0][0][0], c[0][0][1], c[0][1][1]),   # côté -x
        (c[1][1][0], c[0][1][0], c[0][1][1], c[1][1][1]),   # côté +y
        (c[0][0][0], c[1][0][0], c[1][0][1], c[0][0][1]),   # côté -y
        (c[0][0][1], c[1][0][1], c[1][1][1], c[0][1][1]),   # dessus
        (c[0][1][0], c[1][1][0], c[1][0][0], c[0][0][0]),   # dessous
    ]
    sommets, faces = [], []
    for quatre in six_faces:
        n = len(sommets)
        sommets += list(quatre)
        faces.append((n, n + 1, n + 2, n + 3))
    return sommets, faces


def secteur(rayon, z_bas, z_haut, angle_debut, angle_fin, pas_en_degres=3.0):
    """Une part de gâteau : un morceau de cylindre d'axe vertical, entre deux angles
    (en radians, comptés depuis l'axe x). Sert aussi pour un demi-disque."""
    n = max(2, int(math.ceil(math.degrees(angle_fin - angle_debut) / pas_en_degres)))
    angles = [angle_debut + (angle_fin - angle_debut) * i / n for i in range(n + 1)]
    arc = [(rayon * math.cos(t), rayon * math.sin(t)) for t in angles]
    sommets, faces = [], []

    # Le dessus : un éventail autour du centre.
    d = len(sommets)
    sommets.append((0.0, 0.0, z_haut))
    sommets += [(x, y, z_haut) for x, y in arc]
    faces += [(d, d + 1 + i, d + 2 + i) for i in range(n)]
    # Le dessous : le même, tourné dans l'autre sens.
    d = len(sommets)
    sommets.append((0.0, 0.0, z_bas))
    sommets += [(x, y, z_bas) for x, y in arc]
    faces += [(d, d + 2 + i, d + 1 + i) for i in range(n)]
    # La croûte : le bord arrondi.
    d = len(sommets)
    sommets += [(x, y, z_bas) for x, y in arc]
    sommets += [(x, y, z_haut) for x, y in arc]
    faces += [(d + i, d + i + 1, d + n + 1 + i + 1, d + n + 1 + i) for i in range(n)]
    # Les deux coupes au couteau, du centre vers le bord.
    for (x, y), sens in ((arc[0], 1), (arc[-1], -1)):
        d = len(sommets)
        sommets += [(0.0, 0.0, z_bas), (x, y, z_bas), (x, y, z_haut), (0.0, 0.0, z_haut)]
        faces.append((d, d + 1, d + 2, d + 3) if sens == 1 else (d + 3, d + 2, d + 1, d))
    return sommets, faces


def anneau_ouvert(rayon_dehors, rayon_dedans, z_bas, z_haut, angle_debut, angle_fin, pas_en_degres=4.0):
    """Le mur d'un récipient ouvert par une coupe : un cylindre creux d'axe vertical, entre deux
    angles (en radians, depuis l'axe x). Sert aux écorchés : la cuve du fouet de Joule (16)."""
    n = max(2, int(math.ceil(math.degrees(angle_fin - angle_debut) / pas_en_degres)))
    sommets, faces = [], []
    for i in range(n + 1):
        t = angle_debut + (angle_fin - angle_debut) * i / n
        c, s = math.cos(t), math.sin(t)
        sommets += [(rayon_dehors * c, rayon_dehors * s, z_bas), (rayon_dehors * c, rayon_dehors * s, z_haut),
                    (rayon_dedans * c, rayon_dedans * s, z_haut), (rayon_dedans * c, rayon_dedans * s, z_bas)]
    for i in range(n):
        db, dh, ih, ib = (4 * i + k for k in range(4))
        db2, dh2, ih2, ib2 = (4 * (i + 1) + k for k in range(4))
        faces += [(db, db2, dh2, dh),          # dehors : la face regarde loin de l'axe
                  (dh, dh2, ih2, ih),          # le dessus
                  (ib2, ib, ih, ih2),          # dedans : la face regarde vers l'axe
                  (db2, db, ib, ib2)]          # le dessous
    faces.append((0, 1, 2, 3))                                         # la coupe du début
    d = 4 * n
    faces.append((d + 3, d + 2, d + 1, d))                             # la coupe de la fin
    return sommets, faces


def tube(points, rayon, cotes=10, ferme=False, bouchons=True, normale=None):
    """Un tuyau qui suit une ligne de points : un fil, un ressort, une courbe.

    À chaque point on pose un petit rond, perpendiculaire à la ligne, puis on relie les
    ronds entre eux. La difficulté : que les ronds ne se tordent pas d'un point au suivant.
    On « transporte » donc le rond précédent en le redressant juste ce qu'il faut.

    ferme=True referme la ligne sur elle-même (une ellipse). Pour une courbe plate, donner
    « normale », la flèche perpendiculaire à son plan : aucun risque de torsion."""
    n = len(points)
    if n < 2:
        raise ValueError("il faut au moins deux points pour faire un tuyau")
    # La direction de la ligne en chaque point : du point d'avant vers le point d'après.
    tangentes = []
    for k in range(n):
        if ferme:
            avant, apres = points[(k - 1) % n], points[(k + 1) % n]
        else:
            avant, apres = points[max(k - 1, 0)], points[min(k + 1, n - 1)]
        tangentes.append(unitaire(moins(apres, avant)))

    sommets, faces = [], []
    cote = None
    for k in range(n):
        t = tangentes[k]
        if normale is not None:
            cote = unitaire(normale)
        elif cote is None:
            cote = repere(t)[0]
        else:
            # On retire à l'ancien côté ce qui dépasse le long de la nouvelle direction.
            cote = unitaire(moins(cote, fois(t, scalaire(cote, t))))
        autre = vectoriel(t, cote)
        for i in range(cotes):
            angle = 2 * math.pi * i / cotes
            sommets.append(plus(points[k], plus(fois(cote, rayon * math.cos(angle)),
                                                fois(autre, rayon * math.sin(angle)))))
    ronds = n if ferme else n - 1
    for k in range(ronds):
        a, b = k * cotes, ((k + 1) % n) * cotes
        for i in range(cotes):
            j = (i + 1) % cotes
            faces.append((a + i, a + j, b + j, b + i))
    if bouchons and not ferme:
        for k, sens in ((0, -1), (n - 1, 1)):
            d = len(sommets)
            sommets.append(points[k])
            sommets += sommets[k * cotes:(k + 1) * cotes]
            for i in range(cotes):
                j = (i + 1) % cotes
                faces.append((d, d + 1 + i, d + 1 + j) if sens == 1 else (d, d + 1 + j, d + 1 + i))
    return sommets, faces


def helice(a, b, rayon, tours, par_tour=20):
    """La ligne d'un ressort, du point a au point b : elle tourne autour de l'axe en avançant.
    Aux deux bouts, le rayon diminue jusqu'à zéro pour que le fil rejoigne l'axe."""
    u, v, _ = repere(moins(b, a))
    n = max(8, int(round(tours * par_tour)))
    amorce = 0.5 / tours                                  # un demi-tour pour s'écarter de l'axe
    points = []
    for i in range(n + 1):
        s = i / n
        r = rayon * min(1.0, s / amorce, (1.0 - s) / amorce)
        angle = 2 * math.pi * tours * s
        points.append(plus(entre(a, b, s), plus(fois(u, r * math.cos(angle)),
                                                fois(v, r * math.sin(angle)))))
    return points


def ressort(a, b, rayon, tours, epaisseur, cotes=8, par_tour=20):
    """Un ressort prêt à dessiner : l'hélice, habillée d'un fil rond."""
    return tube(helice(a, b, rayon, tours, par_tour), epaisseur, cotes=cotes)


def grille(nx, ny, x0, x1, y0, y1, hauteur=None):
    """Une nappe de nx par ny carreaux. « hauteur », si on la donne, est une fonction
    (x, y) -> z : la nappe prend alors du relief (une surface d'eau, un sol bosselé).
    Le sommet de la colonne i et de la rangée j porte le numéro j * (nx + 1) + i."""
    sommets = []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            sommets.append((x, y, hauteur(x, y) if hauteur else 0.0))
    faces = []
    for j in range(ny):
        for i in range(nx):
            n = j * (nx + 1) + i
            faces.append((n, n + 1, n + nx + 2, n + nx + 1))
    return sommets, faces


# ---- Assembler et déplacer -----------------------------------------------------------------

def fusion(*maillages):
    """Plusieurs maillages n'en font plus qu'un. Il faut décaler les numéros des sommets."""
    sommets, faces = [], []
    for s, f in maillages:
        d = len(sommets)
        sommets += list(s)
        faces += [tuple(d + i for i in face) for face in f]
    return sommets, faces


def deplace(maillage, fleche):
    sommets, faces = maillage
    return [plus(p, fleche) for p in sommets], faces


def grossit(maillage, k, centre=(0.0, 0.0, 0.0)):
    """Agrandit (k > 1) ou rétrécit (k < 1) autour d'un centre."""
    sommets, faces = maillage
    return [plus(centre, fois(moins(p, centre), k)) for p in sommets], faces


def tourne(maillage, axe, angle):
    """Fait tourner autour de l'axe « x », « y » ou « z », qui passe par l'origine.
    L'angle est en radians ; le sens positif est celui d'une vis qu'on visse vers +axe."""
    c, s = math.cos(angle), math.sin(angle)
    sommets, faces = maillage
    if axe == "x":
        nouveaux = [(x, y * c - z * s, y * s + z * c) for x, y, z in sommets]
    elif axe == "y":
        nouveaux = [(x * c + z * s, y, -x * s + z * c) for x, y, z in sommets]
    elif axe == "z":
        nouveaux = [(x * c - y * s, x * s + y * c, z) for x, y, z in sommets]
    else:
        raise ValueError("l'axe est « x », « y » ou « z »")
    return nouveaux, faces


# ---- Le cône qui se déroule (figure 34) -----------------------------------------------------------

def cone_deroule(rayon, hauteur, p, ns=12, npsi=72):
    """La surface d'un cône (sommet en haut, base sur le plan z = 0, centrée sur l'axe z) qui se
    déroule : p = 0, fermé ; p = 1, à plat. Le patron est une part de disque de rayon L (le côté
    du cône) et d'angle 2πr / L. À chaque instant, cette même part est enroulée en un cône de
    demi-angle beta : un point à la distance s du sommet et à l'angle psi dans la part va à
    l'azimut psi / sin(beta). Aucune longueur ne change : c'est un vrai déroulement. La couture
    est du côté +y ; la part s'ouvre vers −y. La dernière rangée de sommets est le bord (l'arc)."""
    longueur = math.hypot(rayon, hauteur)
    angle = 2 * math.pi * rayon / longueur
    beta0 = math.asin(rayon / longueur)
    beta = beta0 + (math.pi / 2 - beta0) * p
    sb, cb = math.sin(beta), math.cos(beta)
    sommets, faces = [], []
    for i in range(ns + 1):
        s = longueur * i / ns
        for j in range(npsi + 1):
            phi = -math.pi / 2 + angle * (j / npsi - 0.5) / sb
            sommets.append((s * sb * math.cos(phi), s * sb * math.sin(phi), (longueur - s) * cb))
    for i in range(ns):
        for j in range(npsi):
            a, b = i * (npsi + 1) + j, (i + 1) * (npsi + 1) + j
            faces.append((a, b, b + 1, a + 1))
    return sommets, faces


# ---- Projeter sur l'image (la place des légendes) ------------------------------------------------

def projeter(point, oeil, cible, focale, largeur, hauteur, capteur=36.0):
    """La place d'un point de la scène sur l'image, pour une caméra posée en « oeil » qui vise
    « cible », le haut de l'image tourné vers le ciel (+z), comme le fait atelier.camera().

    Rend (x, y) entre 0 et 1 : x depuis le bord gauche, y depuis le bord HAUT (le sens d'une
    page web, où le jeu posera les légendes). Rend None si le point est derrière la caméra.
    Le capteur fait « capteur » mm dans la plus grande dimension de l'image (réglage AUTO de
    Blender)."""
    avant = unitaire(moins(cible, oeil))
    droite = vectoriel(avant, (0.0, 0.0, 1.0))
    if norme(droite) < 1e-9:                                  # la caméra regarde à la verticale
        droite = (1.0, 0.0, 0.0)
    droite = unitaire(droite)
    haut = vectoriel(droite, avant)
    d = moins(point, oeil)
    profondeur = scalaire(d, avant)
    if profondeur <= 1e-9:
        return None
    rapport = largeur / hauteur
    demi = capteur / 2.0 / focale                             # demi-champ à 1 m, grande dimension
    demi_l, demi_h = (demi, demi / rapport) if rapport >= 1 else (demi * rapport, demi)
    x = 0.5 + scalaire(d, droite) / profondeur / (2.0 * demi_l)
    y = 0.5 - scalaire(d, haut) / profondeur / (2.0 * demi_h)
    return x, y


# ---- Vérifier (sert aux essais) ----------------------------------------------------------------

def volume(maillage):
    """Le volume enfermé par un maillage fermé. Il sort négatif si les faces sont tournées
    vers le dedans : c'est ainsi que les essais vérifient le sens de chaque forme."""
    sommets, faces = maillage
    total = 0.0
    for face in faces:
        p0 = sommets[face[0]]
        for i in range(1, len(face) - 1):
            total += scalaire(p0, vectoriel(sommets[face[i]], sommets[face[i + 1]])) / 6.0
    return total
