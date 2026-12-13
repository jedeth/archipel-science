"""
UN APERÇU SANS BLENDER
======================
Dessine grossièrement une figure, sans Blender : des facettes plates, sans ombres portées,
sans reflets ni verre. Cela suffit pour vérifier qu'une figure est bien cadrée, que rien
ne sort de l'image et que les objets sont à leur place. Ce n'est pas le rendu final.

Il faut Pillow (pip install pillow). Depuis le dossier blender/ :

    python -m tests.apercu 02_pendule.py --mode vague        une figure, avec ses options
    python -m tests.apercu 12_trois_pour_remplir.py --instant 0.4
    python -m tests.apercu --tout                            toutes les figures

Les images vont dans le dossier apercus/.
"""
import contextlib
import io
import math
import os
import sys

from tests import faux_bpy, outils

DOSSIER_DES_APERCUS = os.path.join(outils.DOSSIER, "apercus")


def _matrice(angles):
    """La rotation d'un objet de Blender (angles autour de x, puis y, puis z)."""
    (cx, sx), (cy, sy), (cz, sz) = ((math.cos(a), math.sin(a)) for a in angles)
    return ((cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz),
            (cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz),
            (-sy, sx * cy, cx * cy))


def _dans_le_monde(chose, point):
    """La place d'un point d'un objet, en tenant compte de ses parents."""
    while chose is not None:
        m = _matrice(chose.rotation_euler)
        point = tuple(sum(m[i][j] * point[j] for j in range(3)) + chose.location[i] for i in range(3))
        chose = chose.parent
    return point


def dessiner(bpy, chemin, reduction=1):
    """Dessine la scène telle qu'elle est posée dans le faux bpy."""
    from PIL import Image, ImageDraw
    from commun import geometrie as geo

    scene = bpy.context.scene
    largeur = int(scene.render.resolution_x) // reduction
    hauteur = int(scene.render.resolution_y) // reduction
    appareil = scene.camera
    cible = next(c for c in bpy.data.objects if c.name == "cible_de_la_camera")
    oeil = tuple(appareil.location)
    avant = geo.unitaire(geo.moins(tuple(cible.location), oeil))
    droite = geo.unitaire(geo.vectoriel(avant, (0.0, 0.0, 1.0)))
    haut = geo.vectoriel(droite, avant)
    echelle = max(largeur, hauteur) / 2 / (18.0 / float(appareil.data.lens))

    lampe = next((c for c in bpy.data.objects if c.name in ("lampe_principale", "soleil")), None)
    vers_la_lampe = geo.unitaire(tuple(lampe.location)) if lampe else (-0.5, -0.6, 0.85)

    fond = (5, 7, 15)                                          # sans décor : le noir de l'espace
    facettes = []
    for chose in bpy.data.objects:
        if chose.hide_render or not isinstance(chose.data, faux_bpy.FauxMaillage) or not chose.data.sommets:
            continue
        teinte = (0.6, 0.6, 0.6, 1.0)
        if chose.data.matieres:
            teinte = tuple(chose.data.matieres[0].diffuse_color)
        points = [_dans_le_monde(chose, p) for p in chose.data.sommets]
        if max(max(abs(v) for v in p) for p in points) > 25:   # le décor : trop grand pour être dessiné
            fond = tuple(int(255 * v) for v in teinte[:3])
            continue
        vus = []
        for p in points:
            d = geo.moins(p, oeil)
            vus.append((geo.scalaire(d, droite), geo.scalaire(d, haut), geo.scalaire(d, avant)))
        for face in chose.data.faces:
            if min(vus[i][2] for i in face) < 0.05:
                continue                                       # derrière l'œil
            a, b, c = points[face[0]], points[face[1]], points[face[2]]
            normale = geo.vectoriel(geo.moins(b, a), geo.moins(c, a))
            if geo.norme(normale) < 1e-12:
                continue
            normale = geo.unitaire(normale)
            if geo.scalaire(normale, geo.moins(oeil, a)) < 0:  # on éclaire le côté qu'on voit
                normale = geo.fois(normale, -1.0)
            clair = 0.4 + 0.6 * max(0.0, geo.scalaire(normale, vers_la_lampe))
            if lampe is not None and lampe.name == "soleil":   # dans l'espace, le côté nuit est noir
                clair = 0.06 + 0.94 * max(0.0, geo.scalaire(normale, vers_la_lampe))
            couleur = tuple(int(255 * min(1.0, v * clair)) for v in teinte[:3]) + (int(255 * teinte[3]),)
            contour = [(largeur / 2 + vus[i][0] / vus[i][2] * echelle,
                        hauteur / 2 - vus[i][1] / vus[i][2] * echelle) for i in face]
            facettes.append((sum(vus[i][2] for i in face) / len(face), contour, couleur))

    image = Image.new("RGB", (largeur, hauteur), fond)
    pinceau = ImageDraw.Draw(image, "RGBA")
    for _, contour, couleur in sorted(facettes, key=lambda f: -f[0]):   # du plus loin au plus près
        pinceau.polygon(contour, fill=couleur)
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    image.save(chemin)
    return chemin


def apercu(script, arguments=(), dossier=DOSSIER_DES_APERCUS, reduction=1):
    """Fait tourner une figure avec le faux Blender et dessine ce qu'elle a posé."""
    with contextlib.redirect_stdout(io.StringIO()):
        bpy, _ = outils.lancer(script, list(arguments), os.path.join(dossier, "_rendus"))
    nom = os.path.splitext(os.path.basename(bpy.journal[-1][0]))[0]
    return dessiner(bpy, os.path.join(dossier, nom + ".png"), reduction)


# Les variantes regardées avec --tout, en plus de la figure par défaut.
VARIANTES = {
    "01_ressort.py": [["--solo"]],
    "02_pendule.py": [["--mode", "horloge"], ["--mode", "vague"]],
    "06_marteau_et_plume.py": [["--astre", "terre"]],
    "07_cuve_a_ondes.py": [["--sources", "1"]],
    "08_molecule.py": [["--molecule", "ch4"], ["--molecule", "co2"], ["--molecule", "ch3oh", "--style", "compact"]],
    "11_gateau.py": [["--parts", "8", "--prises", "4", "--compare", "4:2"], ["--pizza", "--parts", "4", "--prises", "1"]],
    "12_trois_pour_remplir.py": [["--mode", "archimede"]],
    "13_cone_coupe.py": [["--coupe", "hyperbole"]],
    "15_phases_de_la_lune.py": [["--vue", "espace"]],
}


if __name__ == "__main__":
    arguments = sys.argv[1:]
    if not arguments or arguments[0] in ("-h", "--help"):
        print(__doc__)
    elif arguments[0] == "--tout":
        for script in outils.scripts():
            for variante in [[]] + VARIANTES.get(script, []):
                print(apercu(script, variante))
    else:
        print(apercu(arguments[0], arguments[1:]))
