"""
L'ATELIER : TOUT CE QUI PARLE À BLENDER
=======================================
Les autres fichiers du dossier commun/ ne font que des calculs. Celui-ci est le seul à donner
des ordres à Blender, par le module « bpy » (Blender Python). Il ne marche donc que dans
Blender. Chaque figure s'en sert de la même façon :

    def construire(opts):
        atelier.decor()                       # le fond crème
        atelier.eclairage(opts)               # les lampes
        atelier.camera(...)                   # le cadrage
        bille = atelier.objet("bille", geo.sphere(0.2), atelier.matiere("rouge", "#d6453d"))

        def poser(u):                         # u va de 0 à 1 le long de la boucle
            atelier.deplacer(bille, (math.cos(2 * math.pi * u), 0, 0))

        return atelier.Figure(poser, images=96)

    atelier.lancer("ma_figure", construire)

BLENDER CHANGE D'UNE VERSION À L'AUTRE. Quelques réglages ont changé de nom entre les
versions 3.6, 4.2 et 5. Pour ceux-là on passe par _essayer() : le réglage est posé s'il
existe, ignoré sinon. La figure sort donc toujours, au pire avec un réglage en moins.
"""
import argparse
import math
import os
import sys
import time

import bpy
from mathutils import Vector

from . import geometrie as geo

# ---- La palette : les couleurs du jeu ------------------------------------------------------------
CREME = "#fdf8ee"        # le papier du jeu
ENCRE = "#3a3f47"        # le gris sombre du carbone, pour tout ce qui est « dessiné »
ROUGE = "#d6453d"        # l'oxygène
BLEU = "#3f6fd1"         # l'azote
VERT = "#3fae49"         # le chlore
BLANC = "#f4f4f4"        # l'hydrogène
OR = "#e0a526"
BOIS = "#b9824f"
ACIER = "#c9ced6"
EAU = "#3d9be0"

DOSSIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # le dossier blender/

# Sous Windows, la console ne connaît pas toujours tous les caractères (« − », « ₂ »). On lui
# demande de les remplacer par « ? » plutôt que d'arrêter le programme sur une erreur.
for _flux in (sys.stdout, sys.stderr):
    try:
        _flux.reconfigure(errors="replace")
    except (AttributeError, ValueError):
        pass


def _essayer(chose, reglage, valeur):
    """Pose un réglage s'il existe dans cette version de Blender. Rend True si c'est fait."""
    if not hasattr(chose, reglage):
        return False
    try:
        setattr(chose, reglage, valeur)
        return True
    except (TypeError, AttributeError, ValueError, RuntimeError):
        return False


def scene():
    return bpy.context.scene


# ---- Les options de la ligne de commande ----------------------------------------------------------

def options(description="", ajouts=None):
    """Lit ce qui suit « -- » sur la ligne de commande. Tout ce qui est avant est pour Blender,
    tout ce qui est après est pour nous :

        blender --background --python 02_pendule.py -- --animation --essai

    « ajouts » est une fonction qui reçoit le lecteur d'options et y ajoute celles de la figure."""
    arguments = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    lecteur = argparse.ArgumentParser(
        prog="blender --background --python <figure>.py --",
        description=description, formatter_class=argparse.RawDescriptionHelpFormatter)
    lecteur.add_argument("--animation", action="store_true",
                         help="rendre toute la boucle, une image PNG par instant")
    lecteur.add_argument("--video", action="store_true",
                         help="rendre toute la boucle dans un fichier MP4 (si Blender sait le faire)")
    lecteur.add_argument("--essai", action="store_true",
                         help="brouillon rapide : image deux fois plus petite, une image sur quatre")
    lecteur.add_argument("--taille", default=None,
                         help="largeur x hauteur, en pixels (1200x900, sauf si la figure propose mieux)")
    lecteur.add_argument("--moteur", choices=("eevee", "cycles"), default=None,
                         help="eevee : rapide ; cycles : plus lent, ombres et verre plus justes")
    lecteur.add_argument("--echantillons", type=int, default=0,
                         help="nombre de passes par image (plus il y en a, plus c'est lisse)")
    lecteur.add_argument("--images", type=int, default=0, help="nombre d'images de la boucle")
    lecteur.add_argument("--instant", type=float, default=None,
                         help="pour l'image fixe : le moment de la boucle, de 0 à 1")
    lecteur.add_argument("--transparent", action="store_true",
                         help="sans décor : fond transparent (pour poser l'image sur une carte)")
    lecteur.add_argument("--lumiere", type=float, default=1.0,
                         help="multiplie la force de toutes les lampes (0.5 : deux fois moins)")
    lecteur.add_argument("--couleurs", choices=("standard", "filmic", "agx"), default="standard",
                         help="standard : les couleurs du jeu, telles quelles")
    lecteur.add_argument("--sortie", default=os.path.join(DOSSIER, "rendus"),
                         help="le dossier où ranger les images")
    lecteur.add_argument("--blend", action="store_true",
                         help="enregistrer aussi la scène dans un fichier .blend")
    lecteur.add_argument("--jeu", action="store_true",
                         help="le format du jeu (TRANCHE-FIGURES-3D.md § 4) : 1280x800, fond "
                              "transparent, marge de 6 %%, la place des légendes dans un .json")
    lecteur.add_argument("--recul", type=float, default=1.0,
                         help="éloigne la caméra (1.1 : 10 %% plus loin), pour une figure trop serrée")
    lecteur.add_argument("--reprendre", action="store_true",
                         help="boucle : ne pas refaire les images déjà écrites (après une coupure)")
    lecteur.add_argument("--glb", action="store_true",
                         help="exporter aussi la figure en modèle .glb (à l'instant de l'image fixe)")
    if ajouts:
        ajouts(lecteur)
    opts, inconnues = lecteur.parse_known_args(arguments)
    if inconnues:
        print("Options ignorées par cette figure :", " ".join(inconnues))
    opts.moteur = opts.moteur or ("cycles" if opts.jeu else "eevee")   # le jeu : Cycles, pour l'attrape-ombre
    if opts.jeu:
        opts.transparent = True
        opts.taille = opts.taille or FORMAT_DU_JEU
    opts.taille_choisie = opts.taille is not None             # voir cadre(), plus bas
    try:
        largeur, hauteur = (int(v) for v in (opts.taille or "1200x900").lower().split("x"))
    except ValueError:
        raise SystemExit("--taille s'écrit comme 1200x900")
    opts.largeur, opts.hauteur = largeur, hauteur
    _ETAT["opts"] = opts
    return opts


# Le format du jeu : celui du dessin des cartes (16 : 10). La marge laissée tout autour de la
# figure, en part de l'image : la boîte donnée à camera() en occupe au plus 1 − 2 × 6 %.
FORMAT_DU_JEU = "1280x800"
MARGE_DU_JEU = 0.06

# Ce que la figure en cours a déclaré : ses options, sa caméra, ses légendes. Remis à zéro par
# vider(), car tout.py fait plusieurs figures dans le même Blender.
_ETAT = {"opts": None, "camera": None, "legendes": []}


# ---- Repartir d'une scène vide --------------------------------------------------------------------

def vider():
    """Retire tout ce que contient la scène : le cube, la lampe et la caméra de départ, ou la
    figure précédente."""
    en_fenetre = not bpy.app.background
    if en_fenetre and bpy.data.filepath and "figure_molina" not in scene().keys():
        raise RuntimeError(
            "Ce fichier .blend est enregistré et ne vient pas de ces scripts : je ne le vide "
            "pas. Ouvrir un fichier neuf (Fichier, Nouveau) puis relancer.")
    for liste in (bpy.app.handlers.frame_change_pre,):
        for fonction in list(liste):
            if getattr(fonction, "__name__", "") == "_poser_la_figure":
                liste.remove(fonction)
    _ETAT["camera"] = None
    _ETAT["legendes"] = []
    for chose in list(bpy.data.objects):
        bpy.data.objects.remove(chose, do_unlink=True)
    # Les maillages, matières et lampes restés sans objet ne servent plus à rien.
    for tiroir in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for chose in list(tiroir):
            if chose.users == 0:
                tiroir.remove(chose)


# ---- Les matières ----------------------------------------------------------------------------------

def _entree(noeud, noms, valeur):
    """Règle une entrée d'un nœud de matière. Certaines ont changé de nom avec Blender 4 :
    on donne donc plusieurs noms, le premier qui existe est le bon."""
    for nom in noms:
        prise = noeud.inputs.get(nom)
        if prise is not None:
            return _essayer(prise, "default_value", valeur)
    return False


def matiere(nom, hexa, rugosite=0.5, metal=0.0, alpha=1.0, lumiere=0.0, ombre=True):
    """Une matière : ce qui donne sa couleur et son aspect à un objet.

    hexa     : la couleur, écrite comme sur le web ;
    rugosite : 0 = miroir, 1 = craie ;
    metal    : 1 pour l'acier ou l'or ;
    alpha    : 1 = opaque, 0.2 = verre presque invisible ;
    lumiere  : au-dessus de 0, l'objet brille par lui-même ;
    ombre    : False pour une vitre, qui ne doit pas faire d'ombre."""
    mat = bpy.data.materials.new(nom)
    mat.diffuse_color = geo.couleur(hexa, alpha)            # la couleur dans la vue de travail
    _essayer(mat, "use_nodes", True)
    arbre = mat.node_tree
    if arbre is None:
        return mat
    # On repart de zéro, et on retrouve les nœuds par leur type : leur nom est traduit quand
    # Blender est en français, pas leur type.
    arbre.nodes.clear()
    aspect = arbre.nodes.new("ShaderNodeBsdfPrincipled")
    sortie = arbre.nodes.new("ShaderNodeOutputMaterial")
    arbre.links.new(aspect.outputs[0], sortie.inputs[0])
    _entree(aspect, ["Base Color"], geo.couleur(hexa))
    _entree(aspect, ["Roughness"], rugosite)
    _entree(aspect, ["Metallic"], metal)
    if lumiere > 0:
        _entree(aspect, ["Emission Color", "Emission"], geo.couleur(hexa))
        _entree(aspect, ["Emission Strength"], lumiere)
    if alpha < 1:
        _entree(aspect, ["Alpha"], alpha)
        # Transparence « tramée » : un pixel sur deux, un sur cinq... selon alpha. Elle ne
        # demande aucun tri des objets et marche dans les deux moteurs.
        _essayer(mat, "surface_render_method", "DITHERED")      # Blender 4.2 et suivants
        _essayer(mat, "blend_method", "HASHED")                 # Blender 3 et 4.1
        _essayer(mat, "shadow_method", "HASHED")
    if not ombre:
        _essayer(mat, "shadow_method", "NONE")                  # Blender 3 et 4.1
        mat["sans_ombre"] = True                                # lu par objet(), plus bas
    return mat


def matiere_globe(nom, carte, rugosite=0.6, alpha=1.0):
    """Une matière qui pose une carte plate (longitude en largeur, latitude en hauteur, voir
    commun/terre.py) par les coordonnées de texture de l'objet : celles que globe() écrit.
    L'exporteur glTF les comprend, le .glb garde donc les continents."""
    mat = bpy.data.materials.new(nom)
    _essayer(mat, "use_nodes", True)
    arbre = mat.node_tree
    if arbre is None:
        return mat
    arbre.nodes.clear()
    aspect = arbre.nodes.new("ShaderNodeBsdfPrincipled")
    sortie = arbre.nodes.new("ShaderNodeOutputMaterial")
    texture = arbre.nodes.new("ShaderNodeTexImage")
    try:
        texture.image = bpy.data.images.load(os.path.abspath(carte), check_existing=True)
    except (RuntimeError, AttributeError) as erreur:
        print(f"Carte du globe non chargée ({carte}) : {erreur}")
    _essayer(texture, "extension", "REPEAT")
    arbre.links.new(texture.outputs["Color"], aspect.inputs["Base Color"])
    arbre.links.new(aspect.outputs[0], sortie.inputs[0])
    _entree(aspect, ["Roughness"], rugosite)
    if alpha < 1:                                            # un globe qu'on voit à travers (figure 31)
        _entree(aspect, ["Alpha"], alpha)
        _essayer(mat, "surface_render_method", "DITHERED")
        _essayer(mat, "blend_method", "HASHED")
    return mat


def globe(nom, rayon, mat, centre=(0.0, 0.0, 0.0), meridiens=128, paralleles=64):
    """Une sphère qui porte une carte : chaque coin de face reçoit sa longitude et sa latitude
    comme coordonnées de texture (u de 0 à 1 depuis −180°, v de 0 à 1 depuis le pôle sud).
    Le nord est vers +z, Greenwich vers +x. L'origine de l'objet est au centre du globe."""
    chose = objet(nom, geo.sphere(rayon, meridiens=meridiens, paralleles=paralleles), mat)
    chose.location = centre
    donnees = chose.data
    try:
        couche = donnees.uv_layers.new(name="carte")
        sommets = [tuple(v.co) for v in donnees.vertices]
        boucles = [l.vertex_index for l in donnees.loops]
    except (AttributeError, TypeError):
        return chose                                           # le faux Blender des essais
    for face in donnees.polygons:
        coins = []
        for i in face.loop_indices:
            x, y, z = sommets[boucles[i]]
            u = (math.atan2(y, x) / (2 * math.pi)) + 0.5
            v = math.asin(max(-1.0, min(1.0, z / rayon))) / math.pi + 0.5
            coins.append([i, u, v])
        # Une face à cheval sur −180° / +180° : ses u sautent de 1 à 0. On la recolle (la
        # texture se répète au-delà de 1). Aux pôles, u est pris à la moyenne des autres coins.
        us = [c[1] for c in coins]
        if max(us) - min(us) > 0.5:
            for c in coins:
                if c[1] < 0.5:
                    c[1] += 1.0
        for c in coins:
            couche.data[c[0]].uv = (c[1], c[2])
    return chose


# ---- Les objets ------------------------------------------------------------------------------------

def _remplir(maillage_blender, maillage):
    sommets, faces = maillage
    maillage_blender.from_pydata([tuple(p) for p in sommets], [], [tuple(f) for f in faces])
    # Toutes les faces sont « lissées » : Blender arrondit là où des faces partagent un
    # sommet. Les arêtes vives ont des sommets en double (voir geometrie.py).
    maillage_blender.polygons.foreach_set("use_smooth", [True] * len(faces))
    maillage_blender.update()


def objet(nom, maillage, mat=None, parent=None):
    """Fabrique un objet Blender à partir d'un maillage de geometrie.py et le met en scène."""
    donnees = bpy.data.meshes.new(nom)
    _remplir(donnees, maillage)
    chose = bpy.data.objects.new(nom, donnees)
    scene().collection.objects.link(chose)
    if mat is not None:
        donnees.materials.append(mat)
        if "sans_ombre" in mat.keys():
            _essayer(chose, "visible_shadow", False)
    if parent is not None:
        chose.parent = parent
    return chose


def remplacer(chose, maillage):
    """Donne une nouvelle forme à un objet. Sert aux formes qui changent d'une image à
    l'autre : un ressort qui s'étire, un fil qui suit une bille."""
    donnees = chose.data
    donnees.clear_geometry()                                # garde la matière
    _remplir(donnees, maillage)


def onduler(chose, sommets):
    """Déplace les sommets d'un objet sans toucher à ses faces. Plus rapide que remplacer()
    quand seule la place des points change : une surface d'eau."""
    plat = [v for p in sommets for v in p]
    chose.data.vertices.foreach_set("co", plat)
    chose.data.update()


def copie(chose, nom):
    """Un second objet qui partage la forme et la matière du premier (une autre bille)."""
    jumeau = bpy.data.objects.new(nom, chose.data)
    scene().collection.objects.link(jumeau)
    return jumeau


def vide(nom, position=(0.0, 0.0, 0.0), parent=None):
    """Un objet sans forme : un simple repère, auquel on peut accrocher d'autres objets ou
    que la caméra peut viser."""
    chose = bpy.data.objects.new(nom, None)
    chose.location = position
    scene().collection.objects.link(chose)
    if parent is not None:
        chose.parent = parent
    return chose


def deplacer(chose, position):
    chose.location = position


def tourner(chose, angle, axe="z"):
    """Tourne l'objet autour d'un de ses axes (angle en radians)."""
    rang = "xyz".index(axe)
    angles = [0.0, 0.0, 0.0]
    angles[rang] = angle
    chose.rotation_euler = angles


def montrer(chose, oui):
    """Fait apparaître ou disparaître un objet, à l'écran comme au rendu."""
    chose.hide_render = not oui
    chose.hide_viewport = not oui


def briller(mat, force):
    """Change l'éclat d'une matière faite par matiere(…, lumiere=…) : une lampe qui s'allume
    plus ou moins d'une image à l'autre (figure 21). force = 0 : éteinte."""
    mat["eclat"] = force                                       # lu par les essais
    arbre = getattr(mat, "node_tree", None)
    if arbre is None:
        return
    for noeud in arbre.nodes:
        if getattr(noeud, "bl_idname", "") == "ShaderNodeBsdfPrincipled":
            _entree(noeud, ["Emission Strength"], force)


# ---- Le décor, la lumière, la caméra -----------------------------------------------------------------

def decor(sol=0.0, fond=7.0, largeur=80.0, avant=40.0, hauteur=40.0, rayon=3.0, couleur=CREME,
          mur=True):
    """Le fond des photographes : une grande feuille qui sert de sol, puis remonte en mur par
    un arrondi. Sans coin, pas de ligne d'horizon : l'objet semble posé sur la page.

    sol  : la hauteur du sol ;   fond : la distance du mur, derrière la figure.
    mur  : False pour un sol seul, quand la figure est vue de haut et éclairée par-derrière.
           Sinon le mur, haut de 40, met toute la scène à l'ombre."""
    if getattr(scene().render, "film_transparent", False):
        # Option --transparent : pas de décor. Avec Cycles, un sol invisible qui ne garde que
        # les ombres (« attrape-ombre ») : la figure reste posée, même sur la carte.
        if scene().render.engine == "CYCLES":
            sommets = [(-largeur / 2, -avant, sol), (largeur / 2, -avant, sol),
                       (largeur / 2, avant, sol), (-largeur / 2, avant, sol)]
            sol_seul = objet("attrape_ombre", (sommets, [(0, 1, 2, 3)]), matiere("attrape_ombre", couleur))
            _essayer(sol_seul, "is_shadow_catcher", True)
            sol_seul["hors_du_modele"] = True                  # pas dans le .glb
            return sol_seul
        return None
    profil = [(-avant, sol), (fond - rayon, sol)]
    if mur:
        for i in range(1, 13):
            a = math.pi / 2 * i / 12
            profil.append((fond - rayon + rayon * math.sin(a), sol + rayon - rayon * math.cos(a)))
        profil.append((fond, sol + hauteur))
    else:
        profil[-1] = (avant, sol)
    sommets, faces = [], []
    for y, z in profil:
        sommets += [(-largeur / 2, y, z), (largeur / 2, y, z)]
    for k in range(len(profil) - 1):
        faces.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    return objet("decor", (sommets, faces), matiere("papier", couleur, rugosite=0.95))


def socle(rayon, epaisseur=0.3, couleur=CREME, centre=(0.0, 0.0), sol=0.0, rugosite=0.95):
    """Un socle rond, comme une maquette posée sur la page : son dessus est à la hauteur du
    sol. Au format du jeu, il remplace le décor quand le sol fait partie de l'idée (le sol
    gris de la Lune) : la figure garde son terrain sans emporter un horizon avec elle."""
    x, y = centre
    forme = geo.cylindre((x, y, sol - epaisseur), (x, y, sol), rayon, cotes=96)
    return objet("socle", forme, matiere("socle", couleur, rugosite=rugosite))


def _viser(chose, vers):
    """Oriente un objet pour que son axe Z local pointe dans la direction « vers »."""
    chose.rotation_euler = Vector(vers).to_track_quat("Z", "Y").to_euler()


def soleil(nom, vers_la_lampe, force, flou=8.0, ombre=True, couleur="#ffffff"):
    """Une lampe de type soleil : tous ses rayons sont parallèles. « vers_la_lampe » est la
    direction dans laquelle on la voit depuis la scène. « flou » est son diamètre apparent en
    degrés : plus il est grand, plus le bord des ombres est doux."""
    lampe = bpy.data.lights.new(nom, "SUN")
    lampe.energy = force
    lampe.color = geo.couleur(couleur)[:3]
    _essayer(lampe, "angle", math.radians(flou))
    _essayer(lampe, "use_shadow", ombre)
    _essayer(lampe, "shadow_cascade_max_distance", 60.0)        # Blender 3 : ombres plus nettes
    chose = bpy.data.objects.new(nom, lampe)
    chose.location = geo.fois(geo.unitaire(vers_la_lampe), 30.0)
    _viser(chose, vers_la_lampe)                               # un soleil éclaire vers son −Z
    scene().collection.objects.link(chose)
    return chose


def lampe_ponctuelle(nom, place, puissance, couleur="#ffd98a", rayon=0.1):
    """Une petite lampe qui éclaire tout autour d'elle (une ampoule). Sa puissance se change
    d'une image à l'autre par chose.data.energy."""
    lampe = bpy.data.lights.new(nom, "POINT")
    lampe.energy = puissance
    lampe.color = geo.couleur(couleur)[:3]
    _essayer(lampe, "shadow_soft_size", rayon)
    chose = bpy.data.objects.new(nom, lampe)
    chose.location = place
    scene().collection.objects.link(chose)
    return chose


def ciel(force, couleur="#fffaf0"):
    """La lumière qui vient de partout : elle débouche les ombres."""
    monde = bpy.data.worlds.new("ciel")
    scene().world = monde
    _essayer(monde, "use_nodes", True)
    arbre = monde.node_tree
    if arbre is None:
        return monde
    arbre.nodes.clear()
    fond = arbre.nodes.new("ShaderNodeBackground")
    sortie = arbre.nodes.new("ShaderNodeOutputWorld")
    arbre.links.new(fond.outputs[0], sortie.inputs[0])
    _entree(fond, ["Color"], geo.couleur(couleur))
    _entree(fond, ["Strength"], force)
    return monde


def eclairage(opts, principale=2.5, appoint=0.5, ambiance=0.25,
              vers_principale=(-0.5, -0.6, 0.85), vers_appoint=(0.6, -0.8, 0.5)):
    """L'éclairage de toutes les figures : une lampe principale en haut à gauche, qui fait les
    ombres ; une lampe d'appoint à droite, sans ombre, qui éclaire le côté sombre ; et la
    lumière du ciel. L'option --lumiere multiplie le tout.

    Repère pour régler : une surface blanche, face à un soleil de force 3,14, sort blanche.

    Au format du jeu, avec Cycles, l'ombre portée sur l'attrape-ombre est la seule ombre que
    l'on garde : un soleil plus large et un ciel plus fort la rendent légère et douce."""
    k = getattr(opts, "lumiere", 1.0)
    if getattr(opts, "jeu", False) and scene().render.engine == "CYCLES":
        cle = soleil("lampe_principale", vers_principale, principale * k * 0.8, flou=18.0)
        soleil("lampe_d_appoint", vers_appoint, appoint * k, ombre=False)
        ciel(max(ambiance, 0.7) * k)
        return cle
    cle = soleil("lampe_principale", vers_principale, principale * k)
    soleil("lampe_d_appoint", vers_appoint, appoint * k, ombre=False)
    ciel(ambiance * k)
    return cle


def cadre(opts, largeur, hauteur):
    """Change le format de l'image pour cette figure : trois boîtes côte à côte demandent
    une image large. À appeler avant camera(). Si l'option --taille a été donnée sur la
    ligne de commande, c'est elle qui décide et cette fonction ne fait rien."""
    if getattr(opts, "taille_choisie", False):
        return
    opts.largeur, opts.hauteur = largeur, hauteur
    reduction = 2 if getattr(opts, "essai", False) else 1
    rendu = scene().render
    rendu.resolution_x = largeur // reduction
    rendu.resolution_y = hauteur // reduction


def camera(centre, largeur, hauteur, direction=(0.0, -1.0, 0.22), focale=50.0, marge=1.1):
    """Pose la caméra pour qu'un cadre de « largeur » sur « hauteur », centré sur « centre »,
    tienne tout entier dans l'image. « direction » va du centre vers la caméra : (0, −1, 0)
    est une vue de face, un z positif fait regarder d'un peu plus haut.

    Rend (caméra, cible). La caméra vise la cible en permanence : déplacer l'une ou l'autre
    suffit à changer le cadrage.

    Au format du jeu (--jeu), la marge est d'au moins 6 % de chaque côté."""
    opts = _ETAT["opts"]
    if opts is not None and getattr(opts, "jeu", False):
        marge = max(marge, 1.0 / (1.0 - 2.0 * MARGE_DU_JEU))
    if opts is not None:
        marge *= getattr(opts, "recul", 1.0)
    rendu = scene().render
    rapport = rendu.resolution_x / rendu.resolution_y
    # Le capteur fait 36 mm dans la plus grande dimension de l'image. La moitié du champ vu
    # à 1 m de distance vaut donc 18 / focale dans cette dimension.
    if rapport >= 1:
        demi_l, demi_h = 18.0 / focale, 18.0 / focale / rapport
    else:
        demi_l, demi_h = 18.0 / focale * rapport, 18.0 / focale
    recul = marge * max(largeur / 2 / demi_l, hauteur / 2 / demi_h)
    donnees = bpy.data.cameras.new("camera")
    donnees.lens = focale
    donnees.clip_start = 0.05
    donnees.clip_end = 500.0
    appareil = bpy.data.objects.new("camera", donnees)
    appareil.location = geo.plus(centre, geo.fois(geo.unitaire(direction), recul))
    scene().collection.objects.link(appareil)
    scene().camera = appareil
    cible = vide("cible_de_la_camera", centre)
    contrainte = appareil.constraints.new("TRACK_TO")
    contrainte.target = cible
    contrainte.track_axis = "TRACK_NEGATIVE_Z"                 # une caméra regarde vers son −Z
    contrainte.up_axis = "UP_Y"
    _ETAT["camera"] = (appareil, cible, focale)
    return appareil, cible


# ---- Les légendes -----------------------------------------------------------------------------------

def legende(texte, ou, decalage=(0.0, 0.0, 0.0)):
    """Déclare une légende : le jeu écrira « texte » à la place de ce point sur l'image.
    Aucun texte n'est dessiné dans l'image (TRANCHE-FIGURES-3D.md § 4) : lisible,
    traduisible et lu à voix haute, il reste au jeu.

    ou       : un point (x, y, z), ou un objet (sa place à l'instant de l'image fixe) ;
    decalage : ajouté au point, pour poser la légende à côté de l'objet plutôt que dessus."""
    _ETAT["legendes"].append((texte, ou, tuple(decalage)))


def places_des_legendes():
    """La place de chaque légende sur l'image, de 0 à 1 (y depuis le haut), calculée depuis la
    caméra telle qu'elle est maintenant. Une légende hors de l'image est signalée."""
    if _ETAT["camera"] is None or not _ETAT["legendes"]:
        return []
    appareil, cible, focale = _ETAT["camera"]
    rendu = scene().render
    places = []
    for texte, ou, decalage in _ETAT["legendes"]:
        point = tuple(ou.location) if hasattr(ou, "location") else tuple(ou)
        point = geo.plus(point, decalage)
        place = geo.projeter(point, tuple(appareil.location), tuple(cible.location), focale,
                             rendu.resolution_x, rendu.resolution_y)
        if place is None:
            print(f"Légende « {texte} » derrière la caméra : ignorée")
            continue
        x, y = place
        if not (0.0 <= x <= 1.0 and 0.0 <= y <= 1.0):
            print(f"Légende « {texte} » hors de l'image ({x:.2f} ; {y:.2f})")
        places.append({"legende": texte, "x": round(x, 3), "y": round(y, 3)})
    return places


def _ecrire_les_legendes(dossier, nom):
    import json
    places = places_des_legendes()
    if not places:
        return
    chemin = os.path.join(dossier, nom + ".legendes.json")
    with open(chemin, "w", encoding="utf-8", newline="\n") as fichier:
        json.dump(places, fichier, ensure_ascii=False, indent=1)
        fichier.write("\n")
    print(f"[{nom}] {len(places)} légende(s) : {chemin}")


def _exporter_le_modele(dossier, nom):
    """Le modèle .glb, pour les figures « à tourner » : tous les objets visibles, sans le
    décor ni l'attrape-ombre. Les lampes et la caméra restent au jeu."""
    for chose in bpy.data.objects:
        garder = (getattr(chose, "type", "MESH") == "MESH" and not chose.hide_render
                  and chose.name != "decor" and "hors_du_modele" not in chose.keys())
        try:
            chose.select_set(garder)
        except (AttributeError, RuntimeError, TypeError):
            pass
    chemin = os.path.join(dossier, nom + ".glb")
    try:
        bpy.ops.export_scene.gltf(filepath=chemin, export_format="GLB", use_selection=True,
                                  export_cameras=False, export_lights=False, export_apply=True)
        print(f"[{nom}] modèle écrit : {chemin}")
    except (AttributeError, RuntimeError, TypeError) as erreur:
        print(f"[{nom}] modèle .glb non écrit : {erreur}")


# ---- Le rendu --------------------------------------------------------------------------------------

def regler_rendu(opts):
    """Choisit le moteur, la taille de l'image et la façon de traduire la lumière en couleurs."""
    s = scene()
    rendu = s.render
    if opts.moteur == "cycles":
        candidats = ["CYCLES"]
    else:
        candidats = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"]     # son nom a changé deux fois
    for nom in candidats:
        try:
            rendu.engine = nom
            break
        except TypeError:
            continue
    reduction = 2 if opts.essai else 1
    rendu.resolution_x = opts.largeur // reduction
    rendu.resolution_y = opts.hauteur // reduction
    rendu.resolution_percentage = 100
    rendu.film_transparent = bool(opts.transparent)
    rendu.fps = 24
    passes = opts.echantillons or (16 if opts.essai else 64)
    if opts.moteur == "cycles":
        cycles = getattr(s, "cycles", None)                    # absent si Cycles n'est pas installé
        if cycles is None or rendu.engine != "CYCLES":
            print("Cycles n'est pas disponible dans ce Blender : la figure sort avec", rendu.engine)
        else:
            _essayer(cycles, "samples", passes)
            _essayer(cycles, "use_denoising", True)
            if _carte_graphique():
                _essayer(cycles, "device", "GPU")
    else:
        _essayer(s.eevee, "taa_render_samples", passes)
        _essayer(s.eevee, "use_gtao", True)                    # ombre légère dans les creux
        _essayer(s.eevee, "use_soft_shadows", True)            # Blender 3 et 4.1
        _essayer(s.eevee, "shadow_cascade_size", "2048")
        _essayer(s.eevee, "shadow_cube_size", "1024")
    # « Standard » : aucune retouche, les couleurs du jeu sortent telles quelles.
    transformation = {"standard": "Standard", "filmic": "Filmic", "agx": "AgX"}[opts.couleurs]
    if not _essayer(s.view_settings, "view_transform", transformation):
        _essayer(s.view_settings, "view_transform", "Standard")
    _essayer(s.view_settings, "look", "None")
    _format_image(rendu, opts)


def _carte_graphique():
    """Branche Cycles sur la carte graphique, s'il en trouve une (sur le PC de Jérôme : une
    Intel Arc, par oneAPI). Rend False s'il n'y en a pas : Cycles calcule alors sur le
    processeur, plus lentement, mais la figure sort pareille.

    FIGURES_SUR_LE_PROCESSEUR=1 l'en empêche : fabriquer.py s'en sert pour refaire une figure
    quand le pilote de la carte lâche (« DEVICE_LOST », vu le 26/12 sur la figure 10)."""
    if os.environ.get("FIGURES_SUR_LE_PROCESSEUR"):
        return False
    try:
        reglages = bpy.context.preferences.addons["cycles"].preferences
    except (AttributeError, KeyError, TypeError):
        return False
    for genre in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            reglages.compute_device_type = genre
            reglages.get_devices()
        except (TypeError, AttributeError, RuntimeError):
            continue
        cartes = [d for d in reglages.devices if getattr(d, "type", "CPU") == genre]
        if cartes:
            for appareil in reglages.devices:
                appareil.use = appareil in cartes
            print("Cycles calcule sur", ", ".join(d.name for d in cartes))
            return True
    return False


def _format_image(rendu, opts):
    reglages = rendu.image_settings
    _essayer(reglages, "media_type", "IMAGE")                  # Blender 5
    reglages.file_format = "PNG"
    reglages.color_mode = "RGBA" if opts.transparent else "RGB"


class Figure:
    """Ce que rend la fonction construire() d'une figure.

    poser   : une fonction poser(u) qui met chaque objet à sa place pour l'instant u de la
              boucle. u va de 0 (le début) à 1 (la fin, qui est aussi le début). None pour
              une figure immobile ;
    images  : le nombre d'images de la boucle (24 images font une seconde) ;
    instant : pour l'image fixe, le moment de la boucle à photographier ;
    nom     : pour changer le nom du fichier (une variante de la figure)."""

    def __init__(self, poser=None, images=1, instant=0.0, nom=None):
        self.poser = poser
        self.images = images
        self.instant = instant
        self.nom = nom


def lancer(nom, construire, description="", ajouts=None, opts=None):
    """Fabrique la figure, puis :
      dans la fenêtre de Blender : s'arrête là, la barre d'espace joue l'animation ;
      en ligne de commande (--background) : écrit l'image, ou toute la boucle avec --animation.
    """
    debut = time.time()
    if opts is None:
        opts = options(description, ajouts)
    vider()
    regler_rendu(opts)
    figure = construire(opts)
    s = scene()
    nom = figure.nom or nom
    nombre = max(1, opts.images or figure.images)
    s.frame_start, s.frame_end = 1, nombre
    poser = figure.poser or (lambda u: None)

    # Blender appelle cette fonction chaque fois qu'il change d'image : pendant la lecture
    # à l'écran, et pendant le rendu d'une vidéo.
    def _poser_la_figure(scene_courante, *autres):
        poser(((scene_courante.frame_current - 1) % nombre) / nombre)

    bpy.app.handlers.frame_change_pre.append(_poser_la_figure)

    instant = figure.instant if opts.instant is None else opts.instant
    image_fixe = int(round(instant * nombre)) % nombre + 1
    s.frame_set(image_fixe)
    poser((image_fixe - 1) / nombre)
    s["figure_molina"] = nom

    dossier = os.path.abspath(opts.sortie)
    os.makedirs(dossier, exist_ok=True)
    # Les légendes et le modèle : à l'instant de l'image fixe, avant que la boucle ne bouge tout.
    if bpy.app.background or veut_un_film_ou_jeu(opts):
        _ecrire_les_legendes(dossier, nom)
    if getattr(opts, "glb", False):
        _exporter_le_modele(dossier, nom)
    if opts.blend:
        try:
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(dossier, nom + ".blend"))
        except RuntimeError as erreur:
            print("Fichier .blend non enregistré :", erreur)

    veut_un_film = opts.animation or opts.video
    if not bpy.app.background and not veut_un_film:
        print(f"[{nom}] prête. Barre d'espace : jouer la boucle. F12 : rendre l'image.")
        return figure

    if opts.video and figure.poser is not None and _rendre_la_video(s, nom, dossier, opts):
        pass
    elif veut_un_film and figure.poser is not None:
        sous_dossier = os.path.join(dossier, nom)
        os.makedirs(sous_dossier, exist_ok=True)
        pas = 4 if opts.essai else 1
        for i in range(0, nombre, pas):
            s.frame_set(i + 1)
            poser(i / nombre)
            s.render.filepath = os.path.join(sous_dossier, f"{nom}_{i + 1:04d}.png")
            if (getattr(opts, "reprendre", False) and os.path.exists(s.render.filepath)
                    and os.path.getsize(s.render.filepath) > 0):
                continue                                       # déjà rendue avant une coupure
            bpy.ops.render.render(write_still=True)
        print(f"[{nom}] {len(range(0, nombre, pas))} images dans {sous_dossier}")
    else:
        s.render.filepath = os.path.join(dossier, nom + ".png")
        bpy.ops.render.render(write_still=True)
        print(f"[{nom}] image écrite : {s.render.filepath}")
    print(f"[{nom}] terminé en {time.time() - debut:.0f} s")
    return figure


def veut_un_film_ou_jeu(opts):
    """Dans la fenêtre de Blender, on n'écrit rien, sauf si l'on a demandé un rendu."""
    return bool(opts.animation or opts.video or getattr(opts, "jeu", False))


def _rendre_la_video(s, nom, dossier, opts):
    """Essaie d'écrire directement un fichier MP4. Rend False si cette version de Blender
    refuse : on retombe alors sur la suite d'images PNG."""
    rendu = s.render
    try:
        _essayer(rendu.image_settings, "media_type", "VIDEO")   # Blender 5
        rendu.image_settings.file_format = "FFMPEG"
        rendu.ffmpeg.format = "MPEG4"
        rendu.ffmpeg.codec = "H264"
        _essayer(rendu.ffmpeg, "constant_rate_factor", "HIGH")
        rendu.filepath = os.path.join(dossier, nom + "_")
        bpy.ops.render.render(animation=True)
        print(f"[{nom}] vidéo écrite dans {dossier}")
        return True
    except (TypeError, AttributeError, RuntimeError) as erreur:
        print(f"[{nom}] pas de vidéo directe ({erreur}) : je rends des images PNG.")
        _format_image(rendu, opts)
        return False
