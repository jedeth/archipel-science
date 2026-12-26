"""
LES LOIS DU MOUVEMENT, SANS BLENDER
===================================
Chaque figure animée demande : « où est chaque objet à l'instant t ? ». Ce fichier répond,
avec les lois de la physique et rien d'autre. Il ne connaît pas Blender : les essais du
dossier tests/ vérifient donc ces lois sur n'importe quelle machine.

Toutes les grandeurs sont dans les unités du Système international : mètre, kilogramme,
seconde, radian. Les exceptions sont dites à l'endroit où elles servent.
"""
import math

# L'intensité de la pesanteur, en mètres par seconde carrée.
G_TERRE = 9.81
G_LUNE = 1.62

# ---- Le ressort -------------------------------------------------------------------------------

def periode_ressort(masse, raideur):
    """La durée d'un aller-retour d'une masse au bout d'un ressort : T = 2π √(m / k).
    Quatre fois plus de masse, et l'aller-retour dure deux fois plus longtemps."""
    return 2 * math.pi * math.sqrt(masse / raideur)


def allongement(masse, raideur, g=G_TERRE):
    """De combien le ressort s'allonge quand on y suspend la masse : le poids m g étire le
    ressort jusqu'à ce que la force de rappel k x lui soit égale."""
    return masse * g / raideur


def masse_reduite(m1, m2):
    """Deux masses reliées par un ressort oscillent comme une seule masse, plus petite que
    les deux : m1 m2 / (m1 + m2). Si m2 est énorme, elle vaut presque m1 : m2 sert de mur."""
    return m1 * m2 / (m1 + m2)


# ---- Le pendule ---------------------------------------------------------------------------------

def moyenne_arithmetico_geometrique(a, b):
    """On remplace a et b par leur moyenne ordinaire et par leur moyenne géométrique, et on
    recommence. Les deux nombres se rejoignent très vite. Gauss a montré que cette limite
    donne la période exacte du pendule."""
    while abs(a - b) > 1e-15 * max(abs(a), abs(b)):
        a, b = (a + b) / 2, math.sqrt(a * b)
    return a


def periode_pendule(longueur, g=G_TERRE, amplitude=0.0):
    """La durée exacte d'un aller-retour. Pour un très petit écart c'est T = 2π √(L / g).
    Plus l'écart est grand, plus c'est long : à 90°, 18 % de plus."""
    petite = 2 * math.pi * math.sqrt(longueur / g)
    return petite / moyenne_arithmetico_geometrique(1.0, math.cos(amplitude / 2))


class Pendule:
    """Un pendule lâché sans vitesse à l'angle « amplitude » (en radians, compté depuis la
    verticale). La formule θ = θ0 cos(ωt) n'est vraie que pour les petits angles. Ici le
    mouvement est calculé pas à pas à partir de la vraie loi : θ'' = −(g / L) sin θ.
    C'est donc exact, même à 60°."""

    def __init__(self, longueur, g=G_TERRE, amplitude=math.radians(20), pas=1024):
        self.longueur = longueur
        self.g = g
        self.amplitude = amplitude
        self.periode = periode_pendule(longueur, g, amplitude)
        self._table = self._calculer(pas)

    def _calculer(self, pas):
        """Avance d'un petit pas de temps à la fois (méthode de Runge-Kutta d'ordre 4) et
        note l'angle à chaque pas, sur un aller-retour complet."""
        k = self.g / self.longueur
        dt = self.periode / pas
        angle, vitesse = self.amplitude, 0.0
        table = [angle]
        for _ in range(pas):
            a1, v1 = vitesse, -k * math.sin(angle)
            a2, v2 = vitesse + v1 * dt / 2, -k * math.sin(angle + a1 * dt / 2)
            a3, v3 = vitesse + v2 * dt / 2, -k * math.sin(angle + a2 * dt / 2)
            a4, v4 = vitesse + v3 * dt, -k * math.sin(angle + a3 * dt)
            angle += dt * (a1 + 2 * a2 + 2 * a3 + a4) / 6
            vitesse += dt * (v1 + 2 * v2 + 2 * v3 + v4) / 6
            table.append(angle)
        return table

    def angle(self, t):
        """L'angle à l'instant t (en secondes). À t = 0 le pendule est à son amplitude."""
        pas = len(self._table) - 1
        place = (t / self.periode) % 1.0 * pas
        i = int(place)
        reste = place - i
        return self._table[i] * (1 - reste) + self._table[min(i + 1, pas)] * reste


class PenduleAuClou:
    """Le pendule de Galilée. Le fil est accroché en O. Un clou est planté à la distance
    « profondeur » sous O. Du côté gauche, le pendule est long. Quand le fil passe la
    verticale il bute sur le clou : du côté droit, seul le bas du fil tourne, autour du clou.

    La bille remonte à droite exactement à la hauteur d'où elle est partie à gauche : c'est
    la conservation de l'énergie. L'angle est donc plus grand à droite."""

    def __init__(self, longueur, profondeur, angle_depart, g=G_TERRE):
        court = longueur - profondeur
        hauteur = longueur * (1 - math.cos(angle_depart))
        if hauteur > court:
            raise ValueError("lâchée de si haut, la bille s'enroulerait autour du clou")
        self.longueur, self.profondeur, self.court = longueur, profondeur, court
        self.hauteur = hauteur
        self.angle_gauche = angle_depart
        self.angle_droit = math.acos(1 - hauteur / court)      # même hauteur, fil plus court
        self._long = Pendule(longueur, g, self.angle_gauche)
        self._court = Pendule(court, g, self.angle_droit)
        # Un aller-retour : une moitié de période longue, une moitié de période courte.
        self.periode = self._long.periode / 2 + self._court.periode / 2

    def etat(self, t):
        """Rend (x, z, au_clou) : la place de la bille par rapport au point O (x vers la
        droite, z vers le haut, donc z négatif) et si le fil appuie sur le clou."""
        t = t % self.periode
        quart_long, demi_court = self._long.periode / 4, self._court.periode / 2
        if t < quart_long:                                    # descente, à gauche
            angle = -self._long.angle(t)
            au_clou = False
        elif t < quart_long + demi_court:                     # montée puis descente, à droite
            angle = self._court.angle(3 * self._court.periode / 4 + (t - quart_long))
            au_clou = True
        else:                                                 # remontée, à gauche
            angle = -self._long.angle(3 * quart_long + (t - quart_long - demi_court))
            au_clou = False
        if au_clou:
            return (self.court * math.sin(angle), -self.profondeur - self.court * math.cos(angle), True)
        return (self.longueur * math.sin(angle), -self.longueur * math.cos(angle), False)


def longueurs_de_la_vague(nombre, duree, premier, g=G_TERRE, amplitude=0.0):
    """La « vague de pendules » : une rangée de pendules de plus en plus courts. Le premier
    fait « premier » allers-retours pendant « duree » secondes, le suivant un de plus, etc.
    Ils partent ensemble, se décalent, dessinent des vagues, et se retrouvent tous ensemble
    à la fin. Rend la longueur de chaque fil : L = g (T / 2π)², corrigée pour l'amplitude."""
    correction = moyenne_arithmetico_geometrique(1.0, math.cos(amplitude / 2))
    longueurs = []
    for n in range(nombre):
        periode = duree / (premier + n)
        longueurs.append(g * (periode * correction / (2 * math.pi)) ** 2)
    return longueurs


# ---- La chute -----------------------------------------------------------------------------------

def duree_de_chute(hauteur, g):
    """Sans air : h = ½ g t², donc t = √(2 h / g). La masse n'apparaît pas."""
    return math.sqrt(2 * hauteur / g)


def chute_libre(hauteur, g, t):
    """La hauteur restante à l'instant t, sans air. L'objet s'arrête au sol."""
    return max(0.0, hauteur - 0.5 * g * t * t)


def chute_freinee(hauteur, g, vitesse_limite, t):
    """Un modèle simple de chute dans l'air, pour un objet très léger comme une plume : l'air
    freine d'autant plus que l'objet va vite, et la vitesse plafonne à « vitesse_limite ».
    C'est un modèle, pas une mesure : une vraie plume tournoie."""
    tau = vitesse_limite / g                               # le temps mis pour plafonner
    return max(0.0, hauteur - vitesse_limite * (t - tau * (1 - math.exp(-t / tau))))


# ---- Le plan incliné (figure 17) -----------------------------------------------------------------

def acceleration_de_la_bille(angle, g=G_TERRE):
    """Une bille pleine qui roule sans glisser sur une pente d'« angle » radians : a = 5/7 g sin θ.
    Les 5/7 : une part de l'énergie part dans la rotation (moment d'inertie 2/5 m r²)."""
    return 5.0 / 7.0 * g * math.sin(angle)


def angle_pour_acceleration(a, g=G_TERRE):
    """La pente qui donne à la bille l'accélération a (l'inverse de la loi ci-dessus)."""
    return math.asin(7.0 * a / (5.0 * g))


def distance_roulee(a, t):
    """Départ à l'arrêt : d = ½ a t². À temps égaux, les distances depuis le départ font
    1, 4, 9, 16… et les écarts entre deux marques 1, 3, 5, 7 (Galilée, 1638)."""
    return 0.5 * a * t * t


# ---- La lumière dans le prisme (figure 25) -------------------------------------------------------

def indice_du_verre(longueur_d_onde_nm):
    """L'indice d'un verre ordinaire (type BK7) selon la couleur, par la loi de Cauchy :
    n = 1,5046 + 4 200 / λ² (λ en nm). 1,517 pour le jaune du sodium (589 nm) ; le violet
    est plus dévié que le rouge parce que son indice est plus grand."""
    return 1.5046 + 4200.0 / longueur_d_onde_nm ** 2


def refracter(direction, normale, n1, n2):
    """La loi de Snell-Descartes, sous forme de vecteurs, dans le plan : « direction » (unitaire)
    arrive sur une surface de « normale » (unitaire, tournée vers le milieu d'où vient la
    lumière). Rend la direction réfractée, ou None si la lumière est réfléchie en entier."""
    cos_i = -(direction[0] * normale[0] + direction[1] * normale[1])
    k = n1 / n2
    sous = 1.0 - k * k * (1.0 - cos_i * cos_i)
    if sous < 0:
        return None
    c = k * cos_i - math.sqrt(sous)
    return (k * direction[0] + c * normale[0], k * direction[1] + c * normale[1])


def traverser_le_prisme(depart, direction, sommets, n):
    """Suit un rayon (dans le plan) qui entre dans le prisme de sommets donnés (un triangle,
    sens inverse des aiguilles d'une montre) et en ressort. Rend (entrée, sortie, direction
    à la sortie), ou None s'il le manque."""
    def croise(p, d, a, b):
        ex, ey = b[0] - a[0], b[1] - a[1]
        det = d[0] * (-ey) - d[1] * (-ex)
        if abs(det) < 1e-12:
            return None
        rx, ry = a[0] - p[0], a[1] - p[1]
        t = (rx * (-ey) - ry * (-ex)) / det
        s = (d[0] * ry - d[1] * rx) / det
        return (t, s) if t > 1e-9 and 0.0 <= s <= 1.0 else None

    def normale_dehors(a, b):
        ex, ey = b[0] - a[0], b[1] - a[1]
        l = math.hypot(ex, ey)
        return (ey / l, -ex / l)                                # à droite d'un côté parcouru dans le sens direct

    cotes = [(sommets[i], sommets[(i + 1) % 3]) for i in range(3)]
    entrees = [(croise(depart, direction, a, b), a, b) for a, b in cotes]
    entrees = [(c[0], a, b) for c, a, b in entrees if c]
    if not entrees:
        return None
    t, a, b = min(entrees)
    entree = (depart[0] + t * direction[0], depart[1] + t * direction[1])
    dedans = refracter(direction, normale_dehors(a, b), 1.0, n)
    sorties = [(croise(entree, dedans, a2, b2), a2, b2) for a2, b2 in cotes if (a2, b2) != (a, b)]
    sorties = [(c[0], a2, b2) for c, a2, b2 in sorties if c]
    t2, a2, b2 = min(sorties)
    sortie = (entree[0] + t2 * dedans[0], entree[1] + t2 * dedans[1])
    nd = normale_dehors(a2, b2)
    dehors = refracter(dedans, (-nd[0], -nd[1]), n, 1.0)
    return entree, sortie, dehors


# ---- Le canon de Newton (figure 27) --------------------------------------------------------------

def tir_du_canon(hauteur_de_depart, vitesse, rayon=1.0, gm=1.0, pas=0.002, duree_max=20.0):
    """Un boulet tiré à l'horizontale, à hauteur_de_depart du centre de la Terre (de rayon
    « rayon »), dans le plan (x, z) : le départ est en (0, h), la vitesse vers +x. La seule
    force est l'attraction de la Terre, en GM/r² (Runge-Kutta d'ordre 4). S'arrête quand il
    touche le sol, ou après un tour complet. Rend la liste des (t, x, z)."""
    def acc(x, z):
        r3 = (x * x + z * z) ** 1.5
        return -gm * x / r3, -gm * z / r3

    t, x, z, vx, vz = 0.0, 0.0, hauteur_de_depart, vitesse, 0.0
    points = [(t, x, z)]
    angle_parcouru = 0.0
    while t < duree_max:
        def f(etat):
            x_, z_, vx_, vz_ = etat
            ax, az = acc(x_, z_)
            return (vx_, vz_, ax, az)
        e = (x, z, vx, vz)
        k1 = f(e)
        k2 = f(tuple(e[i] + pas / 2 * k1[i] for i in range(4)))
        k3 = f(tuple(e[i] + pas / 2 * k2[i] for i in range(4)))
        k4 = f(tuple(e[i] + pas * k3[i] for i in range(4)))
        avant = math.atan2(x, z)
        x, z, vx, vz = (e[i] + pas / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(4))
        t += pas
        angle_parcouru += (math.atan2(x, z) - avant + math.pi) % (2 * math.pi) - math.pi
        points.append((t, x, z))
        if x * x + z * z <= rayon * rayon or angle_parcouru >= 2 * math.pi:
            break
    return points


def vitesse_en_orbite(r, gm=1.0):
    """La vitesse d'une orbite circulaire de rayon r : √(GM / r). Au ras du sol, 7,9 km/s."""
    return math.sqrt(gm / r)


# ---- La lumière prisonnière d'une fibre (figure 45) ----------------------------------------------

def angle_limite(n_dedans, n_dehors=1.0):
    """Au-delà de cet angle d'incidence (en radians), plus aucun rayon ne sort : réflexion
    totale. sin i = n_dehors / n_dedans ; 41,8° pour un verre d'indice 1,5."""
    return math.asin(n_dehors / n_dedans)


def rebonds_dans_une_fibre(parois, depart, direction, longueur_max=30.0):
    """Un rayon qui avance dans le plan entre des parois (des segments ((x1, y1), (x2, y2)))
    et s'y réfléchit. Rend (les points de son trajet, l'angle d'incidence à chaque rebond, en
    radians). S'arrête quand il ne rencontre plus de paroi (il sort par le bout)."""
    x, y = depart
    dx, dy = direction
    n = math.hypot(dx, dy)
    dx, dy = dx / n, dy / n
    points, angles = [(x, y)], []
    parcouru = 0.0
    while parcouru < longueur_max:
        meilleur = None
        for (ax, ay), (bx, by) in parois:
            ex, ey = bx - ax, by - ay
            det = -dx * ey + dy * ex
            if abs(det) < 1e-12:
                continue
            rx, ry = ax - x, ay - y
            t = (rx * (-ey) - ry * (-ex)) / det
            s = (dx * ry - dy * rx) / det
            if t > 1e-9 and -1e-9 <= s <= 1 + 1e-9 and (meilleur is None or t < meilleur[0]):
                meilleur = (t, ex, ey)
        if meilleur is None:
            break
        t, ex, ey = meilleur
        x, y = x + t * dx, y + t * dy
        parcouru += t
        l = math.hypot(ex, ey)
        nx, ny = -ey / l, ex / l                                   # la normale à la paroi
        cos_i = abs(dx * nx + dy * ny)
        angles.append(math.acos(min(1.0, cos_i)))
        p = dx * nx + dy * ny
        dx, dy = dx - 2 * p * nx, dy - 2 * p * ny                  # la réflexion
        points.append((x, y))
    points.append((x + dx * 0.3, y + dy * 0.3))
    return points, angles


def parois_d_une_fibre(ligne, demi_largeur):
    """Les deux parois (des segments) d'une fibre qui suit la ligne de points donnée."""
    gauche, droite = [], []
    for i, (x, y) in enumerate(ligne):
        a = ligne[max(0, i - 1)]
        b = ligne[min(len(ligne) - 1, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]
        l = math.hypot(tx, ty)
        nx, ny = -ty / l, tx / l
        gauche.append((x + demi_largeur * nx, y + demi_largeur * ny))
        droite.append((x - demi_largeur * nx, y - demi_largeur * ny))
    return list(zip(gauche, gauche[1:])) + list(zip(droite, droite[1:])), gauche, droite


# ---- Les poulies (figure 23) ---------------------------------------------------------------------

def montee_de_la_charge(corde_tiree, brins_qui_portent):
    """La corde ne s'allonge pas : si « brins_qui_portent » brins tiennent la charge (1 avec une
    poulie fixe seule, 2 avec une poulie mobile), elle monte de corde_tiree / brins. La force
    est divisée d'autant : force × distance (le travail) ne change pas."""
    return corde_tiree / brins_qui_portent


# ---- L'aimant qui va et vient (figure 21) --------------------------------------------------------

def va_et_vient_sinus(amplitude, periode, t):
    """Un aller-retour régulier : x = A sin(2π t / T). Rend (x, v). La vitesse est la plus
    grande au milieu de la course, nulle aux deux bouts."""
    w = 2 * math.pi / periode
    return amplitude * math.sin(w * t), amplitude * w * math.cos(w * t)


def eclat_de_la_lampe(vitesse, vitesse_max):
    """L'induction : la tension, donc le courant et l'éclat de la lampe, suit la vitesse de
    l'aimant (la variation du champ dans la bobine), pas sa place. Rend un nombre de 0 à 1.
    Le sens du courant change avec le sens de la vitesse ; l'éclat, lui, n'a pas de sens."""
    return min(1.0, abs(vitesse) / vitesse_max)


# ---- Les ondes à la surface de l'eau -------------------------------------------------------------

def hauteur_de_l_eau(x, y, phase, sources, longueur_d_onde, amplitude):
    """La hauteur de l'eau au point (x, y), quand chaque source fait des ronds dans l'eau.

    sources : une liste de (x, y, décalage). Le décalage, en radians, dit si la source est en
    avance ou en retard sur les autres (pi : elle monte quand l'autre descend).
    phase : où en est le battement, de 0 à 2π pour un aller-retour complet de la source.

    Les hauteurs s'ajoutent : c'est le principe de superposition. Là où deux crêtes arrivent
    ensemble l'eau monte deux fois plus ; là où une crête rencontre un creux, elle reste plate.
    L'amplitude diminue comme 1 / √distance : l'énergie d'un rond se répartit sur un cercle
    de plus en plus grand."""
    k = 2 * math.pi / longueur_d_onde
    z = 0.0
    for sx, sy, decalage in sources:
        r = math.hypot(x - sx, y - sy)
        r_utile = max(r, longueur_d_onde / 4)               # pas de pic infini sur la source
        z += amplitude * math.sqrt(longueur_d_onde / (4 * r_utile)) * math.cos(k * r - phase + decalage)
    return z


# ---- Le cône coupé par un plan --------------------------------------------------------------------

def section_du_cone(evasement, z0, pente, hauteur_max, nombre=720):
    """La courbe où un plan coupe un double cône.

    Le cône a son axe vertical et sa pointe à l'origine : à la hauteur z, son rayon vaut
    evasement × |z|. Le plan passe toujours par le même point Q du cône, à gauche, à la
    hauteur z0, et il penche : sa pente est la tangente de son angle avec l'horizontale.

    En tournant autour de l'axe d'un angle a, le point commun au cône et au plan est à la
    hauteur  z = z0 (1 + pente × evasement) / (1 − pente × evasement × cos a).
      pente × evasement < 1 : le dénominateur ne s'annule jamais, la courbe se referme (ellipse) ;
      pente × evasement = 1 : il s'annule une fois, la courbe part à l'infini (parabole) ;
      pente × evasement > 1 : il change de signe, z devient négatif : une seconde branche
                              apparaît sur la nappe du bas (hyperbole).

    Rend une liste de morceaux. Chaque morceau est (points, ferme). On ne garde que ce qui
    tient entre −hauteur_max et +hauteur_max."""
    e = pente * evasement
    points, bons = [], []
    for i in range(nombre):
        a = 2 * math.pi * i / nombre
        denominateur = 1 - e * math.cos(a)
        if abs(denominateur) < 1e-9:
            points.append(None)
            bons.append(False)
            continue
        z = z0 * (1 + e) / denominateur
        points.append((evasement * z * math.cos(a), evasement * z * math.sin(a), z))
        bons.append(abs(z) <= hauteur_max)
    if all(bons):
        return [(points, True)]
    # On commence juste après un point refusé : aucun morceau n'est coupé en deux.
    depart = bons.index(False) + 1
    morceaux, courant = [], []
    for i in range(nombre):
        j = (depart + i) % nombre
        if bons[j]:
            # Une branche du haut et une branche du bas ne se suivent jamais directement,
            # mais par sûreté on coupe si z change de signe.
            if courant and (courant[-1][2] > 0) != (points[j][2] > 0):
                morceaux.append((courant, False))
                courant = []
            courant.append(points[j])
        elif courant:
            morceaux.append((courant, False))
            courant = []
    if courant:
        morceaux.append((courant, False))
    return [(m, f) for m, f in morceaux if len(m) >= 2]


def niveau_dans_le_cone(fraction):
    """Un cône, pointe en bas, rempli à la fraction « fraction » de son volume. L'eau forme
    un petit cône de même forme. Son volume varie comme le cube de sa hauteur : la hauteur
    de l'eau est donc la racine cubique de la fraction. À moitié plein, l'eau est à 79 %."""
    return max(0.0, fraction) ** (1.0 / 3.0)


# ---- Petits outils pour les boucles ---------------------------------------------------------------

def va_et_vient(depart, vitesse, t, bas, haut):
    """Une bille qui avance en ligne droite et rebondit entre deux murs, sans rien perdre.
    Rend sa place à l'instant t. C'est le mouvement d'un grain de gaz entre deux chocs."""
    largeur = haut - bas
    chemin = (depart - bas + vitesse * t) % (2 * largeur)
    return bas + (chemin if chemin <= largeur else 2 * largeur - chemin)


def douceur(s):
    """Passe de 0 à 1 en démarrant et en s'arrêtant doucement (s va de 0 à 1)."""
    s = min(1.0, max(0.0, s))
    return 0.5 - 0.5 * math.cos(math.pi * s)


# ---- Le champ d'un aimant (figures 22 et 31) -----------------------------------------------------

def champ_des_poles(p, poles):
    """Le champ magnétique en p, pour des pôles ponctuels : une liste de (place, charge), +1
    pour un pôle nord, −1 pour un pôle sud. Chaque pôle donne un champ en 1/r², qui part du
    nord et rentre au sud (le modèle des « masses magnétiques », juste hors de l'aimant).
    L'unité est arbitraire : seule la direction sert à tracer les lignes."""
    bx = by = bz = 0.0
    for (x, y, z), q in poles:
        dx, dy, dz = p[0] - x, p[1] - y, p[2] - z
        r3 = (dx * dx + dy * dy + dz * dz) ** 1.5
        if r3 < 1e-12:
            continue
        bx, by, bz = bx + q * dx / r3, by + q * dy / r3, bz + q * dz / r3
    return bx, by, bz


def ligne_de_champ(depart, poles, pas=0.02, arret=0.1, longueur_max=20.0):
    """Suit le champ depuis « depart », dans son sens (du nord vers le sud), par la méthode de
    Runge-Kutta d'ordre 4. S'arrête à moins de « arret » d'un pôle sud, ou après
    « longueur_max ». Rend la liste des points."""
    def sens(p):
        b = champ_des_poles(p, poles)
        n = math.sqrt(b[0] ** 2 + b[1] ** 2 + b[2] ** 2)
        return (b[0] / n, b[1] / n, b[2] / n) if n > 0 else (0.0, 0.0, 0.0)

    def plus(p, d, k):
        return (p[0] + k * d[0], p[1] + k * d[1], p[2] + k * d[2])

    points = [tuple(depart)]
    p = tuple(depart)
    suds = [place for place, q in poles if q < 0]
    for _ in range(int(longueur_max / pas)):
        k1 = sens(p)
        k2 = sens(plus(p, k1, pas / 2))
        k3 = sens(plus(p, k2, pas / 2))
        k4 = sens(plus(p, k3, pas))
        p = tuple(p[i] + pas / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(3))
        points.append(p)
        if any(math.dist(p, s) < arret for s in suds):
            break
    return points
