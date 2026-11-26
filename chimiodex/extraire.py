# -*- coding: utf-8 -*-
"""
extraire.py — tirer les données C, H, O, N des cartes HTML de l'archive Chimiodex
=================================================================================
Les 804 cartes de l'archive sont des pages HTML mises en page à la main : une carte, un
fichier, des styles en ligne. Ce programme lit les 80 fichiers qui concernent le carbone,
l'hydrogène, l'oxygène et l'azote, reconnaît chaque bloc à son style (une pastille est
ronde, une illustration contient un SVG, un verso commence par un bandeau noir...), et
écrit cinq fichiers YAML au format du générateur de planches, plus un bloc « chimie » que
le générateur ignore et que le jeu lira.

    python3 extraire.py /chemin/vers/8-Canevas-artifact donnees/ illustrations/

Il n'utilise que la bibliothèque standard de Python. Relancer le programme refait tout :
les choix faits à la main (le nom « Don Carbonio ») sont dans CHOIX_DE_JEROME, en bas,
pour ne pas être perdus à la prochaine extraction.
"""
import re, sys, os, json
from html.parser import HTMLParser

# ---------------------------------------------------------------------------------------
# 1. Lire le HTML en un arbre, en gardant l'ordre du texte et des enfants
# ---------------------------------------------------------------------------------------
class Noeud:
    def __init__(s, tag, attrs):
        s.tag, s.attrs, s.contenu, s.svg = tag, dict(attrs), [], None
    @property
    def enfants(s): return [c for c in s.contenu if isinstance(c, Noeud)]
    def style(s):
        d = {}
        for part in s.attrs.get("style", "").split(";"):
            if ":" in part:
                k, v = part.split(":", 1); d[k.strip()] = v.strip()
        return d

class Lecteur(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.racine = Noeud("racine", []); s.pile = [s.racine]; s.actif = False; s.svg_prof = 0; s.svg_buf = None
    def handle_starttag(s, tag, attrs):
        if tag == "x-dc": s.actif = True; return
        if not s.actif: return
        if s.svg_prof or tag == "svg":
            if tag == "svg":
                n = Noeud("svg", attrs); s.pile[-1].contenu.append(n); s.svg_noeud = n; s.svg_buf = []
            s.svg_prof += 1; s.svg_buf.append(s.get_starttag_text()); return
        n = Noeud(tag, attrs); s.pile[-1].contenu.append(n)
        if tag not in ("br", "img", "link", "meta"): s.pile.append(n)
    def handle_startendtag(s, tag, attrs): s.handle_starttag(tag, attrs)
    def handle_endtag(s, tag):
        if tag == "x-dc": s.actif = False; return
        if not s.actif: return
        if s.svg_prof:
            s.svg_buf.append("</%s>" % tag); s.svg_prof -= 1
            if s.svg_prof == 0: s.svg_noeud.svg = "".join(s.svg_buf); s.svg_buf = None
            return
        for i in range(len(s.pile) - 1, 0, -1):
            if s.pile[i].tag == tag: del s.pile[i:]; break
    def handle_data(s, d):
        if not s.actif: return
        if s.svg_prof: s.svg_buf.append(d); return
        s.pile[-1].contenu.append(d)

def lire(chemin):
    l = Lecteur(); l.feed(open(chemin, encoding="utf-8").read()); return l.racine

def texte(n):
    """Tout le texte d'un nœud, espaces normalisés."""
    morceaux = []
    for c in n.contenu:
        morceaux.append(c if isinstance(c, str) else (" " if c.tag == "br" else texte(c)))
    return re.sub(r"\s+", " ", "".join(morceaux)).strip()

def html_simple(n):
    """Le texte d'un nœud en gardant <b>, <i>, <br> : ce que les gabarits acceptent."""
    out = []
    for c in n.contenu:
        if isinstance(c, str): out.append(c)
        elif c.tag == "br": out.append("<br>")
        elif c.tag in ("b", "i", "strong", "em"):
            t = "b" if c.tag in ("b", "strong") else "i"; out.append("<%s>%s</%s>" % (t, html_simple(c), t))
        else: out.append(html_simple(c))
    s = re.sub(r"[ \t\n]+", " ", "".join(out)).strip()
    return re.sub(r"\s*<br>\s*", "<br>", s)

INDICES = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
def formule_plate(t): return t.translate(INDICES).replace("→", "->").strip()

# ---------------------------------------------------------------------------------------
# 2. Reconnaître les blocs à leur style
# ---------------------------------------------------------------------------------------
STYLES_SECTION = {"#ffffff": "blanc", "#e3efe2": "vert", "#fff3d6": "jaune", "#f7dcd9": "rouge", "#dde8f3": "bleu", "#ece6da": "gris", "#e3f0e2": "vert", "#ffe2c2": "jaune"}

def est_pastille(n): return n.style().get("border-radius") == "999px"
def est_bangers(n): return "Bangers" in n.style().get("font-family", "")
def taille(n):
    m = re.match(r"([\d.]+)px", n.style().get("font-size", "0")); return float(m.group(1)) if m else 0
def a_svg(n): return any(c.tag == "svg" for c in n.enfants)
def svg_de(n): return next(c.svg for c in n.enfants if c.tag == "svg")

def lire_pastilles(bloc):
    """Un conteneur de pastilles → liste de textes ou de {texte, fond, encre}."""
    out = []
    for p in bloc.enfants:
        if not est_pastille(p): continue
        st = p.style(); fond = st.get("background"); encre = st.get("color")
        if fond in ("#ece6da", None) and encre in (None, "#141210"): out.append(texte(p))
        else: out.append({"texte": texte(p), "fond": fond, "encre": encre or "#141210"})
    return out

def lire_stats(bloc): return [[texte(c.enfants[0]), texte(c.enfants[1])] for c in bloc.enfants if len(c.enfants) >= 2]

def lire_capacites(bloc):
    out = []
    for c in bloc.enfants:
        if len(c.enfants) < 2: continue
        tete, corps = c.enfants[0], c.enfants[1]
        if len(tete.enfants) < 2: continue
        out.append({"type": texte(tete.enfants[0]), "nom": texte(tete.enfants[1]), "texte": html_simple(corps)})
    return out

def lire_pied(bloc):
    """Le pied : « Chimiodex · … » à gauche, « ↻ Retourne… » ou « Révélation suivante » à droite."""
    ligne = bloc
    while len([c for c in ligne.enfants if c.tag == "div"]) == 1: ligne = [c for c in ligne.enfants if c.tag == "div"][0]
    divs = [c for c in ligne.enfants if c.tag == "div"]
    if len(divs) >= 2: return texte(divs[0]), texte(divs[1])
    return texte(ligne), ""

def panneau_de(racine):
    cadre = next(c for c in racine.enfants if c.tag == "div")
    return cadre, next(c for c in cadre.enfants if c.tag == "div")

# ---------------------------------------------------------------------------------------
# 3. Une face « lycée » (800 × 1120) : recto ou verso des lignées et des cartes Système
# ---------------------------------------------------------------------------------------
def lire_face_lycee(chemin):
    racine = lire(chemin); cadre, panneau = panneau_de(racine)
    carte = {"couleur": cadre.style().get("background")}
    verso = {}
    for bloc in panneau.enfants:
        st = bloc.style(); enfants = bloc.enfants; tx = texte(bloc)
        if a_svg(bloc):
            carte["illustration_svg"] = svg_de(bloc); carte["fond_illustration"] = st.get("background"); continue
        if "grid-template-columns" in st:
            carte["stats"] = lire_stats(bloc); continue
        if st.get("background") == "#141210":                       # le bandeau noir d'un verso
            ligne1 = enfants[0]
            for c in ligne1.enfants:
                if est_bangers(c): verso["titre"] = texte(c)
                elif est_pastille(c): verso["element"] = texte(c)
                elif texte(c): verso["sous_titre"] = texte(c)
            if len(enfants) > 1: verso["ligne"] = texte(enfants[1])
            continue
        if st.get("border", "").startswith("3px solid") and st.get("background") in STYLES_SECTION and len(enfants) >= 2:
            verso.setdefault("sections", []).append({"titre": texte(enfants[0]), "texte": html_simple(enfants[1]), "style": STYLES_SECTION[st["background"]]})
            continue
        if st.get("font-style") == "italic" and tx.startswith("«"):
            verso["citation"] = tx.strip("« »").strip(); continue
        if tx.startswith("Révélation de"):
            carte["revelation"] = tx.split(":", 1)[1].strip(); continue
        if enfants and any(est_pastille(p) for p in enfants[0].enfants) or (enfants and est_pastille(enfants[0])):
            conteneur = enfants[0] if not est_pastille(enfants[0]) else bloc
            carte["pastilles"] = lire_pastilles(conteneur)
            for c in enfants:
                if c is conteneur or est_pastille(c): continue
                if texte(c).startswith("Révélation de"): carte["revelation"] = texte(c).split(":", 1)[1].strip()
                elif texte(c): carte["coin"] = texte(c)
            for c in conteneur.enfants:
                if not est_pastille(c) and texte(c).startswith("Révélation de"): carte["revelation"] = texte(c).split(":", 1)[1].strip()
            continue
        if enfants and any(est_bangers(c) and taille(c) >= 40 for c in enfants):
            for c in enfants:
                if est_bangers(c) and taille(c) >= 40: carte["nom"] = texte(c)
                elif est_bangers(c): carte["sous_titre"] = texte(c)
                elif est_pastille(c): carte["element"] = texte(c)
            continue
        if "flex-direction" in st and enfants and all(len(c.enfants) >= 2 for c in enfants) and any(est_bangers(g) for c in enfants for g in c.enfants[0].enfants):
            carte["capacites"] = lire_capacites(bloc); continue
        if "Chimiodex" in tx:
            carte["pied"], carte["pied_droite"] = lire_pied(bloc); continue
    if verso:
        verso["pied_droite"] = carte.pop("pied_droite", "")
        carte["verso"] = verso
    return carte

# ---------------------------------------------------------------------------------------
# 4. Une carte « molécule » (630 × 880, une face)
# ---------------------------------------------------------------------------------------
def lire_molecule(chemin):
    racine = lire(chemin); cadre, panneau = panneau_de(racine)
    carte = {"couleur": cadre.style().get("background")}
    for bloc in panneau.enfants:
        st = bloc.style(); enfants = bloc.enfants; tx = texte(bloc)
        if a_svg(bloc):
            carte["illustration_svg"] = svg_de(bloc); carte["fond_illustration"] = st.get("background"); continue
        if "grid-template-columns" in st: carte["stats"] = lire_stats(bloc); continue
        if tx.startswith("Révélation de"): carte["revelation"] = tx.split(":", 1)[1].strip(); continue
        if "POINTS" in tx and enfants:
            pastilles = []
            for c in enfants:
                if est_pastille(c): pastilles.append(c)
                pastilles += [p for p in c.enfants if est_pastille(p)]
            carte["pastilles"] = lire_pastilles(Noeud("x", [])) if False else [lire_pastilles(Noeud("x", []))]  # remplacé ci-dessous
            carte["pastilles"] = [texte(p) if p.style().get("background") in ("#ece6da", None) else {"texte": texte(p), "fond": p.style().get("background"), "encre": p.style().get("color", "#141210")} for p in pastilles]
            badge = next((d for c in enfants for d in c.enfants if d.style().get("border-radius") == "50%"), None)
            if badge: carte["points"] = int(texte(badge))
            continue
        if st.get("background") == "#141210":                        # MolL : le bandeau « ce que la géométrie révèle »
            carte["revele"] = {"ligne": texte(enfants[0]), "texte": html_simple(enfants[1])}; continue
        if enfants and any(est_bangers(c) and taille(c) >= 40 for c in enfants):
            for c in enfants:
                if est_bangers(c) and taille(c) >= 40: carte["nom"] = texte(c)
                elif est_bangers(c): carte["formule_affichee"] = texte(c)
            continue
        if est_bangers(bloc) and st.get("color") == "#b3261e": carte["sous_titre"] = tx; continue
        if "RECETTE" in tx:
            recette = []
            for chip in enfants[0].enfants:
                if est_pastille(chip) and len(chip.enfants) >= 2:
                    recette.append([texte(chip.enfants[0]), int(re.sub(r"\D", "", texte(chip.enfants[1])) or 1)])
            carte["recette"] = recette
            cond = texte(enfants[1]) if len(enfants) > 1 else ""
            carte["condition"] = re.sub(r"^Condition\s*:\s*", "", cond)
            continue
        if "flex-direction" in st and enfants and all(len(c.enfants) >= 2 for c in enfants) and any(est_bangers(g) for c in enfants for g in c.enfants[0].enfants):
            carte["capacites"] = lire_capacites(bloc); continue
        if "Chimiodex" in tx:
            col = enfants[0] if enfants else bloc
            for c in col.enfants:
                if c.style().get("font-style") == "italic": carte["citation"] = texte(c).strip("« »").strip()
                elif "Chimiodex" in texte(c): carte["pied"], carte["pied_droite"] = lire_pied(c)
            continue
    return carte

# ---------------------------------------------------------------------------------------
# 5. La chimie : formules, atomes, équations
# ---------------------------------------------------------------------------------------
GANTS = {"H": 1, "O": 2, "C": 4, "N": 3}
def atomes_de(formule):
    a = {}
    for el, n in re.findall(r"([A-Z][a-z]?)(\d*)", formule): a[el] = a.get(el, 0) + (int(n) if n else 1)
    return a
def doublets(atomes): return sum(n * GANTS[el] for el, n in atomes.items()) // 2
def lire_equation(eq):
    gauche, droite = formule_plate(eq).split("->")
    def cote(t):
        out = []
        for terme in t.split("+"):
            m = re.match(r"\s*(\d+)?\s*([A-Za-z0-9]+)\s*$", terme)
            if not m: out.append([1, terme.strip()]); continue
            out.append([int(m.group(1) or 1), m.group(2)])
        return out
    return cote(gauche), cote(droite)

# Les géométries en ångströms (positions des atomes, liaisons [a, b, ordre]), pour la 3D du jeu.
GEOMETRIES = {
    "H2": ([["H", 0, 0, -0.37], ["H", 0, 0, 0.37]], [[0, 1, 1]]),
    "O2": ([["O", 0, 0, -0.6], ["O", 0, 0, 0.6]], [[0, 1, 2]]),
    "N2": ([["N", 0, 0, -0.55], ["N", 0, 0, 0.55]], [[0, 1, 3]]),
    "H2O": ([["O", 0, 0.12, 0], ["H", 0.757, -0.47, 0], ["H", -0.757, -0.47, 0]], [[0, 1, 1], [0, 2, 1]]),
    "NH3": ([["N", 0, 0.2, 0], ["H", 0.94, -0.2, 0], ["H", -0.47, -0.2, 0.81], ["H", -0.47, -0.2, -0.81]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]),
    "CH4": ([["C", 0, 0, 0], ["H", 0.63, 0.63, 0.63], ["H", -0.63, -0.63, 0.63], ["H", -0.63, 0.63, -0.63], ["H", 0.63, -0.63, -0.63]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]),
    "CO2": ([["C", 0, 0, 0], ["O", 1.16, 0, 0], ["O", -1.16, 0, 0]], [[0, 1, 2], [0, 2, 2]]),
    "CH3OH": ([["C", -0.05, 0.66, 0], ["O", -0.05, -0.76, 0], ["H", -1.09, 1.02, 0], ["H", 0.47, 1.03, 0.89], ["H", 0.47, 1.03, -0.89], ["H", 0.86, -1.07, 0]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1]]),
    "C2H6": ([["C", 0, 0, -0.77], ["C", 0, 0, 0.77], ["H", 1.02, 0, -1.16], ["H", -0.51, 0.88, -1.16], ["H", -0.51, -0.88, -1.16], ["H", -1.02, 0, 1.16], ["H", 0.51, 0.88, 1.16], ["H", 0.51, -0.88, 1.16]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]]),
}

# ---------------------------------------------------------------------------------------
# 6. Les choix faits à la main, qui survivent à une nouvelle extraction
# ---------------------------------------------------------------------------------------
CHOIX_DE_JEROME = {
    # Côme, 25 novembre 2026 : le carbone de base ne s'appelle pas Carbonara.
    "carbone-0": {"nom": "DON CARBONIO"},
}

# ---------------------------------------------------------------------------------------
# 7. Assembler les familles
# ---------------------------------------------------------------------------------------
ELEMENTS = [("Hydrogene", "H", "hydrogene"), ("Oxygene", "O", "oxygene"), ("Carbone", "C", "carbone"), ("Azote", "N", "azote")]
NIVEAUX = ["0-Base", "1-Lewis", "2-Geometrie", "3-Legendaire"]
SYS = {"R": "reaction", "C": "catalyseur", "E": "energie"}
IDS_REACTIONS = {"CombH2": "combustion-h2", "CombCH4": "combustion-ch4", "CombCH3OH": "combustion-ch3oh", "CombC2H6": "combustion-c2h6",
                 "Electrolyse": "electrolyse", "Haber": "haber", "Sabatier": "sabatier", "Methanol": "methanol", "Photosynthese": "photosynthese"}

def nom_svg(ident): return ident + ".svg"

def ecrire_illustration(carte, ident, dossier):
    svg = carte.pop("illustration_svg", None)
    if svg is None: return
    with open(os.path.join(dossier, nom_svg(ident)), "w", encoding="utf-8") as f:
        f.write("<!-- Illustration tirée de l'archive Chimiodex, carte " + ident + " -->\n" + svg + "\n")
    carte["illustration"] = "../illustrations/" + nom_svg(ident)

def extraire(archive, dossier_donnees, dossier_illustrations):
    os.makedirs(dossier_donnees, exist_ok=True); os.makedirs(dossier_illustrations, exist_ok=True)
    # --- les lignées ---
    lignees = []
    for fam, sym, cle in ELEMENTS:
        for k, niv in enumerate(NIVEAUX):
            base = os.path.join(archive, "RV2-%s-%s" % (fam, niv))
            recto = lire_face_lycee(base + "-Recto.dc.html"); verso = lire_face_lycee(base + "-Verso.dc.html")
            ident = "%s-%d" % (cle, k)
            carte = {"id": ident, "famille": "lignee", "element": sym, "niveau": k}
            carte.update({c: recto[c] for c in ("couleur", "pastilles", "coin", "revelation", "nom", "sous_titre", "illustration_svg", "fond_illustration", "stats", "capacites", "pied", "pied_droite") if c in recto})
            carte["verso"] = verso.get("verso", {})
            carte["chimie"] = {"symbole": sym, "numero": int(re.sub(r"\D", "", carte.get("coin", "0").split("·")[0]) or 0), "gants": GANTS[sym]}
            choix = CHOIX_DE_JEROME.get(ident, {}); carte.update(choix)
            # Le verso porte le même nom que le recto : un nom changé à la main change les deux faces.
            if "nom" in choix and carte["verso"].get("titre"): carte["verso"]["titre"] = choix["nom"]
            ecrire_illustration(carte, ident, dossier_illustrations); lignees.append(carte)
    # --- les molécules et leurs évolutions ---
    molecules, evolutions = [], []
    for f in sorted(os.listdir(archive)):
        if f.startswith("Mol-") and f.endswith(".dc.html"):
            formule = f[4:-8]; carte = lire_molecule(os.path.join(archive, f)); ident = "mol-" + formule.lower()
            atomes = atomes_de(formule)
            carte = dict({"id": ident, "famille": "molecule"}, **carte); carte["coin"] = carte.get("formule_affichee", formule)
            carte["chimie"] = {"formule": formule, "atomes": atomes, "points": carte.pop("points", None), "doublets": doublets(atomes),
                               "recette": carte.pop("recette", []), "condition": carte.pop("condition", "") or None}
            if formule in GEOMETRIES: carte["chimie"]["geometrie"], carte["chimie"]["liaisons"] = GEOMETRIES[formule]
            ecrire_illustration(carte, ident, dossier_illustrations); molecules.append(carte)
        elif f.startswith("MolL-") and f.endswith(".dc.html"):
            formule, niv = f[5:-8].rsplit("-", 1); carte = lire_molecule(os.path.join(archive, f)); ident = "mol-%s-%s" % (formule.lower(), niv)
            carte = dict({"id": ident, "famille": "molecule-evolution", "molecule": "mol-" + formule.lower(), "niveau": int(niv)}, **carte); carte["coin"] = carte.get("formule_affichee", formule)
            carte["chimie"] = {"formule": formule, "atomes": atomes_de(formule), "points": carte.pop("points", None)}
            ecrire_illustration(carte, ident, dossier_illustrations); evolutions.append(carte)
    # --- les cartes Système ---
    systeme = []
    for f in sorted(os.listdir(archive)):
        m = re.match(r"RV2-Sys-([RCE])-(\w+)-Recto\.dc\.html$", f)
        if not m: continue
        sorte, nomf = SYS[m.group(1)], m.group(2); base = os.path.join(archive, f[:-14])
        recto = lire_face_lycee(base + "-Recto.dc.html"); verso = lire_face_lycee(base + "-Verso.dc.html")
        ident = ("reaction-" + IDS_REACTIONS[nomf]) if sorte == "reaction" else (sorte + "-" + nomf.lower())
        carte = {"id": ident, "famille": sorte}
        carte.update({c: recto[c] for c in ("couleur", "pastilles", "coin", "nom", "sous_titre", "illustration_svg", "fond_illustration", "stats", "capacites", "pied", "pied_droite") if c in recto})
        carte["verso"] = verso.get("verso", {})
        stats = dict((e, v) for e, v in carte.get("stats", []))
        if sorte == "reaction":
            reactifs, produits = lire_equation(carte["coin"])
            carte["chimie"] = {"equation": formule_plate(carte["coin"]), "reactifs": reactifs, "produits": produits,
                               "energie": int(stats.get("ÉNERGIE", "0").replace("−", "-").replace("+", "")), "duree": stats.get("DURÉE"), "condition": stats.get("CONDITION")}
        elif sorte == "catalyseur":
            eff = next((c["texte"] for c in carte.get("capacites", []) if c["type"] == "EFFET"), "")
            eq = re.search(r"Rend possible\s*:\s*([^.]+)\.", eff)
            carte["chimie"] = {"symbole": nomf, "masse": stats.get("MASSE"), "rend_possible": formule_plate(eq.group(1)) if eq else None, "rendu": True}
        else:
            carte["chimie"] = {"se_gagne": stats.get("SE GAGNE"), "se_depense": stats.get("SE DÉPENSE"), "sert_a": stats.get("SERT À"), "cout": stats.get("COÛT")}
        ecrire_illustration(carte, ident, dossier_illustrations); systeme.append(carte)
    return lignees, molecules, evolutions, systeme

# ---------------------------------------------------------------------------------------
# 8. Écrire le YAML (PyYAML, la même bibliothèque que le générateur de planches)
# ---------------------------------------------------------------------------------------
import yaml

class Ecrivain(yaml.SafeDumper):
    """Des listes courtes de nombres ou de mots sur une ligne, le reste en bloc."""
    pass
def representer_liste(dumper, data):
    court = all(isinstance(v, (int, float, str)) and not isinstance(v, bool) for v in data) and sum(len(str(v)) for v in data) < 70 and all("\n" not in str(v) for v in data)
    return dumper.represent_sequence("tag:yaml.org,2002:seq", data, flow_style=bool(court and len(data) <= 6))
Ecrivain.add_representer(list, representer_liste)

def ecrire_yaml(chemin, jeu, cartes, commentaire):
    with open(chemin, "w", encoding="utf-8") as f:
        f.write("# " + commentaire + "\n# Fichier produit par extraire.py le 25 novembre 2026 à partir de l'archive Chimiodex ;\n# relancer le programme le réécrit. Les choix faits à la main sont dans CHOIX_DE_JEROME.\n\n")
        yaml.dump({"jeu": jeu, "cartes": cartes}, f, Dumper=Ecrivain, allow_unicode=True, sort_keys=False, width=110, default_flow_style=False)

if __name__ == "__main__":
    archive, dd, di = sys.argv[1], sys.argv[2], sys.argv[3]
    lignees, molecules, evolutions, systeme = extraire(archive, dd, di)
    ecrire_yaml(os.path.join(dd, "lignees.yaml"), {"titre": "Chimiodex · Lignées C, H, O, N", "modele": "lycee", "couleur": "#e8b400", "pied": "Chimiodex"}, lignees, "Les quatre lignées d'éléments : Base, Niveau 1 (Lewis), Niveau 2 (géométrie), Légendaire. Recto et verso.")
    ecrire_yaml(os.path.join(dd, "molecules.yaml"), {"titre": "Chimiodex · Molécules de départ", "modele": "lycee", "couleur": "#6a4c93", "pied": "Chimiodex · Molécules de départ"}, molecules, "Les neuf molécules de départ, une face. Le bloc chimie porte la formule, la recette, les points et la géométrie 3D.")
    ecrire_yaml(os.path.join(dd, "molecules-evolution.yaml"), {"titre": "Chimiodex · Lignées de molécules", "modele": "lycee", "couleur": "#6a4c93", "pied": "Chimiodex"}, evolutions, "Les lignées de l'eau, du méthane et du CO₂ : niveau 1 (géométrie), 2 (polarité), 3 (légendaire).")
    ecrire_yaml(os.path.join(dd, "systeme.yaml"), {"titre": "Chimiodex · Réactions, catalyseurs, énergies", "modele": "lycee", "couleur": "#b3261e", "pied": "Chimiodex"}, systeme, "Les neuf réactions, les trois catalyseurs et les trois énergies. Recto et verso.")
    print("lignées %d, molécules %d, évolutions %d, système %d" % (len(lignees), len(molecules), len(evolutions), len(systeme)))
