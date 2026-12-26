"""
L'USINE DES FIGURES : UNE FILE QUI TOURNE SEULE
===============================================
(TRANCHE-FIGURES-3D.md § 5.) Lancé par le Python ordinaire, pas par Blender :

    py -3.12 fabriquer.py                      toute la file (ce qui a changé seulement)
    py -3.12 fabriquer.py 17-chute5 06-chute3  quelques figures, par leur id
    py -3.12 fabriquer.py --vague 1            une vague
    py -3.12 fabriquer.py --essai 17-chute5    un brouillon, pour regarder (rien n'est noté)
    py -3.12 fabriquer.py --refaire 17-chute5  refaire même si rien n'a changé
    py -3.12 fabriquer.py --planche            réécrire seulement la planche
    py -3.12 fabriquer.py --sans-rendu 17      refaire la conversion depuis les rendus déjà là

Pour chaque figure de figures.json :
  - un Blender à elle (si l'une plante, les autres continuent), avec un délai maximal :
    20 minutes pour l'image (et le modèle .glb), 90 pour la boucle ;
  - la reprise : une figure dont le script et les options n'ont pas changé (son empreinte)
    n'est pas refaite. Après une coupure, relancer la même commande suffit ;
  - la conversion en WebP (Pillow, l'image comme la boucle : voir images_figees) et le contrôle des
    tailles : 120 Ko pour une image, 1 Mo pour une boucle, 1,5 Mo pour un .glb. Au-dessus,
    on baisse la qualité, puis les images par seconde, puis on marque « a-revoir » ;
  - le contrôle de la marge (6 % autour de la figure, au format du jeu) ;
  - un aperçu pour la planche (planche/apercus/, dans git) ; les rendus en pleine taille,
    les boucles et les .glb restent dans rendus/ (hors de git) et se refabriquent ;
  - une ligne dans rendus/file.log, et l'état noté dans figures.json.

À la fin, la planche (planche/LISEZ-MOI.md) est réécrite : c'est la page que Jérôme ouvre sur
son téléphone pour trier.
"""
import argparse
import datetime
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

from PIL import Image, ImageChops, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(ICI, "figures.json")
RENDUS = os.path.join(ICI, "rendus")
PLANCHE = os.path.join(ICI, "planche")
APERCUS = os.path.join(PLANCHE, "apercus")
EMPREINTES = os.path.join(RENDUS, "empreintes.json")
JOURNAL = os.path.join(RENDUS, "file.log")
CARTES = os.path.join(ICI, "..", "jeu-physique", "src", "ocean", "cartes.js")

BLENDER = os.environ.get("BLENDER", r"C:\Program Files\Blender Foundation\Blender 5.1\blender.exe")

DELAI_IMAGE = 20 * 60                 # secondes
DELAI_BOUCLE = 90 * 60
MAX_IMAGE = 120 * 1024                # octets
MAX_BOUCLE = 1024 * 1024
MAX_GLB = 1536 * 1024
MAX_APERCU = 60 * 1024
LARGEUR_APERCU = 800
LARGEUR_BOUCLE = 800                  # la boucle WebP : 800 px de large (assez pour la carte agrandie)
TAILLE_BOUCLE = "800x500"             # la taille du rendu de la boucle
MARGE_VOULUE = 0.06
SEUIL_DE_LA_FIGURE = 24               # alpha au-dessus duquel un pixel est « de la figure »
CREME = (253, 248, 238)               # le papier du jeu (atelier.CREME)
SOMBRE = (43, 47, 54)                 # un fond sombre, pour vérifier que la figure s'y lit aussi

for _flux in (sys.stdout, sys.stderr):
    try:
        _flux.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass


# ---- La file, les empreintes, le journal ----------------------------------------------------------

def lire_json(chemin, defaut):
    try:
        with open(chemin, "rb") as f:
            return json.loads(f.read().decode("utf-8"))
    except FileNotFoundError:
        return defaut


def ecrire_json(chemin, donnees):
    texte = json.dumps(donnees, ensure_ascii=False, indent=1) + "\n"
    with open(chemin, "wb") as f:
        f.write(texte.encode("utf-8"))


def ecrire_la_file(file):
    """figures.json garde une figure par ligne : plus facile à relire dans un diff."""
    lignes = ["{", ' "_lisez_moi": ' + json.dumps(file["_lisez_moi"], ensure_ascii=False) + ",", ' "figures": [']
    vague = None
    corps = []
    for fig in file["figures"]:
        if vague is not None and fig.get("vague") != vague:
            corps.append("")
        vague = fig.get("vague")
        corps.append("  " + json.dumps(fig, ensure_ascii=False))
    # Les virgules, sans en mettre avant une ligne vide ni après la dernière figure.
    pleines = [i for i, l in enumerate(corps) if l]
    for i in pleines[:-1]:
        corps[i] += ","
    lignes += corps + [" ]", "}"]
    with open(FILE, "wb") as f:
        f.write(("\n".join(lignes) + "\n").encode("utf-8"))


def noter(message):
    os.makedirs(RENDUS, exist_ok=True)
    ligne = f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S}  {message}"
    print(ligne, flush=True)
    with open(JOURNAL, "ab") as f:
        f.write((ligne + "\n").encode("utf-8"))


def empreinte(fig):
    """Le script, ses options et ses sorties : si rien n'a changé, la figure n'est pas refaite."""
    h = hashlib.sha256()
    with open(os.path.join(ICI, fig["script"]), "rb") as f:
        h.update(f.read())
    h.update(json.dumps([fig.get("options", []), fig["sorties"]]).encode())
    return h.hexdigest()[:16]


def titres_des_cartes():
    """Le titre de chaque carte, lu dans le fichier fabriqué du jeu (sans le modifier)."""
    try:
        with open(CARTES, "rb") as f:
            texte = f.read().decode("utf-8")
    except FileNotFoundError:
        return {}
    return dict(re.findall(r'\{"etape":"([^"]+)".*?"titre":"([^"]+)"', texte))


def ce_qui_est_arrange(script):
    """Le paragraphe « CE QUI EST ARRANGÉ » de l'en-tête du script, en une ligne."""
    with open(os.path.join(ICI, script), "rb") as f:
        texte = f.read().decode("utf-8")
    m = re.search(r"CE QUI EST ARRANG[ÉE]\s*\n(.*?)(?:\n\s*\n|\"\"\")", texte, re.S)
    return " ".join(m.group(1).split()) if m else ""


# ---- Blender ------------------------------------------------------------------------------------------

def lancer_blender(fig, dossier, delai, en_plus):
    """Un Blender pour cette figure. Rend (réussi, durée, message). Si le pilote de la carte
    graphique lâche, la figure est refaite une fois sur le processeur."""
    def carte_lachee(message):
        return "DEVICE_LOST" in message or "Native API" in message

    ok, duree, message = _lancer_blender(fig, dossier, delai, en_plus, processeur=False)
    if not ok and carte_lachee(message) and "--animation" in en_plus:
        # Une boucle : le pilote lâche au hasard au milieu (figure 17, le 26/12). On reprend
        # là où elle s'est arrêtée, deux fois sur la carte, puis sur le processeur.
        for essai in (1, 2):
            noter(f"{fig['id']} : la carte graphique a lâché pendant la boucle, je reprends (essai {essai})")
            ok, d2, message = _lancer_blender(fig, dossier, delai - duree, en_plus + ["--reprendre"], processeur=False)
            duree += d2
            if ok or not carte_lachee(message) or duree >= delai:
                break
        en_plus = en_plus + ["--reprendre"]
    if not ok and carte_lachee(message) and duree < delai:
        noter(f"{fig['id']} : la carte graphique a lâché, je refais sur le processeur")
        ok, d2, message = _lancer_blender(fig, dossier, delai - duree, en_plus, processeur=True)
        duree += d2
    return ok, duree, message


def _lancer_blender(fig, dossier, delai, en_plus, processeur):
    os.makedirs(dossier, exist_ok=True)
    commande = [BLENDER, "--background", "--python", os.path.join(ICI, fig["script"]), "--",
                "--jeu", *fig.get("options", []), *en_plus, "--sortie", dossier]
    environnement = dict(os.environ, FIGURES_SUR_LE_PROCESSEUR="1") if processeur else None
    debut = time.time()
    try:
        fini = subprocess.run(commande, cwd=ICI, capture_output=True, timeout=delai, env=environnement)
    except subprocess.TimeoutExpired:
        return False, time.time() - debut, f"délai dépassé ({delai // 60} min)"
    duree = time.time() - debut
    sortie = (fini.stdout + fini.stderr).decode("utf-8", "replace")
    with open(os.path.join(dossier, "blender.log"), "wb") as f:
        f.write(sortie.encode("utf-8"))
    if fini.returncode != 0 or "Traceback" in sortie or "Error:" in sortie and "terminé en" not in sortie:
        derniere = [l for l in sortie.splitlines() if l.strip()][-3:]
        return False, duree, "Blender a planté : " + " | ".join(derniere)
    return True, duree, ""


def png_de_l_image(dossier):
    images = [p for p in glob.glob(os.path.join(dossier, "*.png"))]
    return max(images, key=os.path.getmtime) if images else None


# ---- Les images : nettoyer, mesurer, convertir ------------------------------------------------------

def nettoyer(image):
    """Efface le voile presque invisible que l'attrape-ombre laisse sur tout le sol (alpha de
    1 à 5 sur 255) : il ne se voit pas, mais il alourdit le WebP et fausse la marge."""
    alpha = image.getchannel("A").point(lambda a: 0 if a < 6 else a)
    image.putalpha(alpha)
    return image


def marges(image):
    """La plus petite marge vide autour de la figure, en part de l'image (gauche, droite :
    de la largeur ; haut, bas : de la hauteur)."""
    boite = image.getchannel("A").point(lambda a: 255 if a > SEUIL_DE_LA_FIGURE else 0).getbbox()
    if boite is None:
        return 0.0, None
    l, h = image.size
    g, hau, d, b = boite
    return min(g / l, (l - d) / l, hau / h, (h - b) / h), boite


def webp_sous(image, chemin, plafond, qualites=(90, 82, 75, 68, 60, 50, 40)):
    """Écrit le WebP le plus beau qui tient sous le plafond. Rend (taille, qualité) ou
    (taille, None) si même la plus basse qualité dépasse."""
    for q in qualites:
        # Le canal transparent suit la qualité de l'image (sans perte par défaut, il pèse lourd
        # quand le verre laisse une légère transparence partout : figure 10, le 26/12).
        image.save(chemin, "WEBP", quality=q, alpha_quality=min(100, q + 10), method=6)
        taille = os.path.getsize(chemin)
        if taille <= plafond:
            return taille, q
    return taille, None


def sur_les_deux_fonds(image, largeur):
    """L'aperçu : la figure posée sur le papier crème à gauche et sur un fond sombre à droite
    (la coupure au milieu), pour juger d'un coup qu'elle se lit sur les deux."""
    hauteur = round(image.height * largeur / image.width)
    petite = image.resize((largeur, hauteur), Image.LANCZOS)
    fond = Image.new("RGBA", (largeur, hauteur), CREME + (255,))
    ImageDraw.Draw(fond).rectangle([largeur // 2, 0, largeur, hauteur], fill=SOMBRE + (255,))
    fond.alpha_composite(petite)
    return fond.convert("RGB")


def avec_les_legendes(apercu, legendes):
    """Pour l'œil de Claude Code seulement (brouillons) : un point rouge à chaque légende."""
    dessin = ImageDraw.Draw(apercu)
    l, h = apercu.size
    for leg in legendes:
        x, y = leg["x"] * l, leg["y"] * h
        dessin.ellipse([x - 6, y - 6, x + 6, y + 6], outline=(220, 30, 30), width=3)
        dessin.text((x + 9, y - 7), leg["legende"], fill=(220, 30, 30))
    return apercu


# ---- La boucle ---------------------------------------------------------------------------------------

def images_de_la_boucle(dossier):
    sous = [d for d in glob.glob(os.path.join(dossier, "*")) if os.path.isdir(d)]
    if not sous:
        return []
    return sorted(glob.glob(os.path.join(max(sous, key=os.path.getmtime), "*.png")))


def images_figees(images, seuil=6):
    """Les images de la boucle, nettoyées, où chaque pixel qui ne bouge presque pas (6 sur 255
    au plus) reprend la valeur de l'image d'avant. Le bruit du rendu fait varier un peu tous
    les pixels d'une image à l'autre ; sans ce figeage, l'encodeur réécrit chaque image en
    entier (figure 17 : 1,8 Mo, contre 120 Ko une fois figée)."""
    sorties, avant = [], None
    for chemin in images:
        im = nettoyer(Image.open(chemin).convert("RGBA"))
        if im.width != LARGEUR_BOUCLE:
            im = im.resize((LARGEUR_BOUCLE, round(im.height * LARGEUR_BOUCLE / im.width)), Image.LANCZOS)
        if avant is not None:
            r, g, b, a = ImageChops.difference(im, avant).split()
            bouge = ImageChops.lighter(ImageChops.lighter(r, g), ImageChops.lighter(b, a)).point(lambda v: 255 if v > seuil else 0)
            im = Image.composite(im, avant, bouge)
        sorties.append(im)
        avant = im
    return sorties


def webp_anime(images, chemin, fps, qualite):
    """Un WebP animé qui boucle (Pillow, qui ne garde d'une image à l'autre que ce qui change).
    images : celles de images_figees(), à 24 images par seconde."""
    choisies = images[::max(1, round(24 / fps))]
    choisies[0].save(chemin, "WEBP", save_all=True, append_images=choisies[1:], duration=round(1000 / fps),
                     loop=0, quality=qualite, alpha_quality=min(100, qualite + 10), method=4, minimize_size=True)
    return os.path.getsize(chemin)


def bande_de_quatre_instants(images, largeur=LARGEUR_APERCU):
    """Pour la planche : quatre instants de la boucle côte à côte, sur le papier crème."""
    choisies = [images[int(len(images) * k / 4)] for k in range(4)]
    case = largeur // 4
    vignettes = []
    for chemin in choisies:
        im = nettoyer(Image.open(chemin).convert("RGBA"))
        h = round(im.height * case / im.width)
        fond = Image.new("RGBA", (case, h), CREME + (255,))
        fond.alpha_composite(im.resize((case, h), Image.LANCZOS))
        vignettes.append(fond)
    bande = Image.new("RGB", (case * 4, vignettes[0].height), CREME)
    for i, v in enumerate(vignettes):
        bande.paste(v.convert("RGB"), (i * case, 0))
        if i:
            ImageDraw.Draw(bande).line([(i * case, 6), (i * case, v.height - 6)], fill=(210, 200, 180), width=1)
    return bande


# ---- Une figure ----------------------------------------------------------------------------------------

def fabriquer(fig, essai=False, sans_rendu=False):
    """Rend (etat, note, bilan) pour cette figure. sans_rendu : reprendre les rendus déjà là
    (seule la conversion est refaite)."""
    ident = fig["id"]
    dossier = os.path.join(RENDUS, "essais" if essai else "", ident)
    os.makedirs(APERCUS, exist_ok=True)
    notes, bilan = [], []

    # 1. L'image (et le modèle à tourner, dans le même Blender).
    en_plus = (["--essai"] if essai else []) + (["--glb"] if "glb" in fig["sorties"] and not essai else [])
    if sans_rendu and png_de_l_image(dossier):
        ok, duree, message = True, 0.0, ""
    else:
        for vieux in glob.glob(os.path.join(dossier, "*.png")):
            os.remove(vieux)
        ok, duree, message = lancer_blender(fig, dossier, DELAI_IMAGE, en_plus)
    bilan.append(f"image {duree:.0f} s")
    if not ok:
        return "a-revoir", message, bilan
    png = png_de_l_image(dossier)
    if png is None:
        return "a-revoir", "aucune image écrite", bilan
    image = nettoyer(Image.open(png).convert("RGBA"))
    marge, boite = marges(image)
    legendes = lire_json(os.path.splitext(png)[0] + ".legendes.json", [])
    if marge < MARGE_VOULUE - 0.01:
        notes.append(f"marge de {marge:.0%} seulement (6 % voulus)")
    hors = [l["legende"] for l in legendes if not (0 <= l["x"] <= 1 and 0 <= l["y"] <= 1)]
    if hors:
        notes.append("légendes hors de l'image : " + ", ".join(hors))
    bilan.append(f"marge {marge:.1%}")

    if essai:
        apercu = avec_les_legendes(sur_les_deux_fonds(image, LARGEUR_APERCU), legendes)
        chemin = os.path.join(dossier, ident + "-brouillon.png")
        apercu.save(chemin)
        bilan.append(chemin)
        return "essai", "; ".join(notes), bilan

    pleine = os.path.join(dossier, ident + ".webp")
    taille, q = webp_sous(image, pleine, MAX_IMAGE)
    bilan.append(f"image {taille // 1024} Ko" + (f" (q{q})" if q else ""))
    if q is None:
        notes.append(f"image de {taille // 1024} Ko, au-dessus de 120 Ko")
    if legendes:
        ecrire_json(os.path.join(dossier, ident + ".legendes.json"), legendes)
    apercu = sur_les_deux_fonds(image, LARGEUR_APERCU)
    t, q = webp_sous(apercu, os.path.join(APERCUS, ident + ".webp"), MAX_APERCU, (80, 72, 64, 56, 48, 40, 32))
    bilan.append(f"aperçu {t // 1024} Ko")

    if "glb" in fig["sorties"]:
        modeles = glob.glob(os.path.join(dossier, "*.glb"))
        if not modeles:
            notes.append("aucun modèle .glb écrit")
        else:
            t = os.path.getsize(modeles[0])
            bilan.append(f"glb {t // 1024} Ko")
            if t > MAX_GLB:
                notes.append(f"modèle de {t // 1024} Ko, au-dessus de 1,5 Mo")

    # 2. La boucle, dans un Blender à elle.
    if "boucle" in fig["sorties"]:
        if sans_rendu and len(images_de_la_boucle(dossier)) >= 4:
            ok, duree, message = True, 0.0, ""
        else:
            for vieux in [d for d in glob.glob(os.path.join(dossier, "*")) if os.path.isdir(d)]:
                shutil.rmtree(vieux)                            # les images d'une boucle d'avant
            # La boucle sort en 800 px de large : on la rend à cette taille (même cadrage, 16 : 10),
            # avec 32 passes. En 1280 x 800, elle prenait une heure sur le processeur (figure 17).
            ok, duree, message = lancer_blender(fig, dossier, DELAI_BOUCLE,
                                                ["--animation", "--taille", TAILLE_BOUCLE, "--echantillons", "32"])
        bilan.append(f"boucle {duree / 60:.1f} min")
        if not ok:
            return "a-revoir", message, bilan
        images = images_de_la_boucle(dossier)
        if len(images) < 4:
            return "a-revoir", "boucle : moins de quatre images", bilan
        chemin = os.path.join(dossier, ident + "-boucle.webp")
        reussi = False
        figees = images_figees(images)
        for fps in (24, 12):
            for qualite in (80, 65, 50, 40):
                t = webp_anime(figees, chemin, fps, qualite)
                if t <= MAX_BOUCLE:
                    reussi = True
                    break
            if reussi:
                break
        bilan.append(f"boucle {t // 1024} Ko ({fps} i/s, q{qualite})")
        if not reussi:
            notes.append(f"boucle de {t // 1024} Ko même à 12 images par seconde")
        bande = bande_de_quatre_instants(images)
        t, _ = webp_sous(bande, os.path.join(APERCUS, ident + "-boucle.webp"), MAX_APERCU, (80, 70, 60, 50, 40))
        bilan.append(f"bande {t // 1024} Ko")

    return ("a-revoir" if notes else "faite"), "; ".join(notes), bilan


# ---- La planche ------------------------------------------------------------------------------------------

def ecrire_la_planche(file):
    titres = titres_des_cartes()
    sorties_lisibles = {"image": "image", "boucle": "boucle", "glb": "à tourner (.glb)"}
    noms_des_vagues = {0: "Vague 0 · les figures qui existent, au format du jeu", 1: "Vague 1 · les machines",
                       2: "Vague 2 · le ciel et la Terre", 3: "Vague 3 · les solides et la géométrie dans l'espace",
                       4: "Vague 4 · la matière et la lumière"}
    faites = [f for f in file["figures"] if f["etat"] in ("faite", "a-revoir") and os.path.exists(os.path.join(APERCUS, f["id"] + ".webp"))]
    lignes = [
        "# Figures 3D : la planche à trier",
        "",
        "*Écrite par `blender/fabriquer.py`. Pour chaque figure : garder, changer (dire quoi), ou jeter. "
        "Une réponse par numéro suffit (« 17 : garder ; 18 : jeter »).*",
        "",
        "Chaque aperçu montre la figure sur le papier du jeu (à gauche) et sur un fond sombre (à droite). "
        "Aucun mot n'est dessiné : les légendes seront posées par le jeu. "
        "Pour une boucle, la bande dessous montre quatre instants.",
        "",
        f"{len(faites)} figure(s) sur {len(file['figures'])} dans la file.",
        "",
    ]
    triees = [f for f in faites if f.get("tri")]
    if triees:
        gardees = sum(1 for f in triees if f["tri"] == "garder")
        lignes += [f"**Tri de Jérôme** : {len(triees)} figure(s) triée(s), dont {gardees} gardée(s).", ""]
    vague = None
    for fig in faites:
        if fig.get("vague") != vague:
            vague = fig.get("vague")
            lignes += [f"## {noms_des_vagues.get(vague, f'Vague {vague}')}", ""]
        cartes = " · ".join(f"« {titres.get(c, c)} » (`{c}`)" for c in fig["cartes"])
        lignes += [f"### {fig['numero']:02d} · {cartes}", "", f"![{fig['id']}](apercus/{fig['id']}.webp)", ""]
        if "boucle" in fig["sorties"] and os.path.exists(os.path.join(APERCUS, fig["id"] + "-boucle.webp")):
            lignes += [f"![{fig['id']}, la boucle en quatre instants](apercus/{fig['id']}-boucle.webp)", ""]
        if "glb" in fig["sorties"] and os.path.exists(os.path.join(APERCUS, fig["id"] + "-glb.webp")):
            lignes += [f"![{fig['id']}, le modèle à tourner, relu par Three.js](apercus/{fig['id']}-glb.webp)", ""]
        lignes.append("- **Sorties** : " + ", ".join(sorties_lisibles[s] for s in fig["sorties"]))
        arrange = ce_qui_est_arrange(fig["script"])
        if arrange:
            lignes.append("- **Ce qui est arrangé** : " + arrange)
        if fig["etat"] == "a-revoir":
            lignes.append("- **À revoir** : " + (fig.get("note") or "?"))
        lignes.append("- **Mon avis** : " + (fig.get("avis") or "(pas encore)"))
        if fig.get("tri"):
            lignes.append("- **Tri de Jérôme** : " + fig["tri"])
        lignes.append("")
    os.makedirs(PLANCHE, exist_ok=True)
    with open(os.path.join(PLANCHE, "LISEZ-MOI.md"), "wb") as f:
        f.write(("\n".join(lignes)).encode("utf-8"))
    poids = sum(os.path.getsize(p) for p in glob.glob(os.path.join(APERCUS, "*.webp")))
    print(f"Planche réécrite : {len(faites)} figure(s), aperçus {poids / 1024:.0f} Ko en tout")


# ---- La file ---------------------------------------------------------------------------------------------

def main():
    lecteur = argparse.ArgumentParser(description="L'usine des figures (voir l'en-tête).")
    lecteur.add_argument("ids", nargs="*", help="les figures à faire (par défaut : toute la file)")
    lecteur.add_argument("--vague", type=int, default=None)
    lecteur.add_argument("--essai", action="store_true", help="un brouillon à regarder, rien n'est noté")
    lecteur.add_argument("--refaire", action="store_true", help="refaire même si rien n'a changé")
    lecteur.add_argument("--planche", action="store_true", help="réécrire seulement la planche")
    lecteur.add_argument("--sans-rendu", action="store_true", help="refaire la conversion depuis les rendus déjà là")
    args = lecteur.parse_args()

    file = lire_json(FILE, None)
    if args.planche:
        ecrire_la_planche(file)
        return
    choisies = [f for f in file["figures"]
                if (not args.ids or f["id"] in args.ids or f["id"].split("-")[0] in args.ids)
                and (args.vague is None or f.get("vague") == args.vague)]
    empreintes = lire_json(EMPREINTES, {})
    plantages = []
    for fig in choisies:
        if not os.path.exists(os.path.join(ICI, fig["script"])):
            print(f"{fig['id']} : le script {fig['script']} n'existe pas encore, je passe")
            continue
        e = empreinte(fig)
        if (not args.essai and not args.refaire and not args.sans_rendu
                and empreintes.get(fig["id"]) == e and fig["etat"] == "faite"):
            print(f"{fig['id']} : rien n'a changé, je passe")
            continue
        if shutil.disk_usage(ICI).free < 10 * 1024 ** 3:
            noter("ARRÊT : moins de 10 Go libres sur le disque")
            break
        debut = time.time()
        etat, note, bilan = fabriquer(fig, essai=args.essai, sans_rendu=args.sans_rendu)
        noter(f"{fig['id']:14s} {etat:9s} {time.time() - debut:6.0f} s  {' · '.join(bilan)}" + (f"  — {note}" if note else ""))
        if args.essai:
            continue
        fig["etat"], fig["note"] = etat, note
        if etat == "faite":
            empreintes[fig["id"]] = e
        ecrire_json(EMPREINTES, empreintes)
        # La file a pu changer pendant le rendu (un avis écrit à la main, des options réglées) :
        # on la relit, et on n'y change que l'état et la note de cette figure.
        a_jour = lire_json(FILE, file)
        for autre in a_jour["figures"]:
            if autre["id"] == fig["id"]:
                autre["etat"], autre["note"] = etat, note
        file = a_jour
        ecrire_la_file(file)
        # Trois plantages de suite pour la même raison : on s'arrête (§ 7).
        plantages = plantages + [note.split(":")[0]] if note.startswith(("Blender a planté", "délai")) else []
        if len(plantages) >= 3 and len(set(plantages[-3:])) == 1:
            noter("ARRÊT : trois figures de suite ont planté pour la même raison")
            break
    if not args.essai:
        ecrire_la_planche(file)


if __name__ == "__main__":
    main()
