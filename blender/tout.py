"""
TOUT RENDRE D'UN COUP
=====================
Lance les figures l'une après l'autre dans le même Blender. Si l'une plante, les autres
sortent quand même, et le bilan à la fin dit laquelle.

    blender --background --python tout.py                       toutes les images fixes
    blender --background --python tout.py -- --essai            en brouillon, pour voir vite
    blender --background --python tout.py -- --animation        toutes les boucles (long !)
    blender --background --python tout.py -- --seulement 02,07,15
    blender --background --python tout.py -- --sans-variantes   une image par script
    blender --background --python tout.py -- --seulement 06 --puis --seulement 07 --animation
                                                                deux fournées à la suite

Tout ce qui suit « -- » et que ce fichier ne connaît pas est passé tel quel à chaque figure :
--essai, --animation, --lumiere 0.5, --moteur cycles, --sortie un_dossier…

« --puis » sépare deux fournées qui n'ont pas les mêmes options. Un --sortie donné une seule
fois vaut pour toutes. À la fin, le bilan est aussi écrit dans bilan.txt, dans le dossier
de sortie : on y lit le temps passé sur chaque figure.
"""
import os
import runpy
import sys
import time
import traceback

ICI = os.path.dirname(os.path.abspath(__file__))

# Chaque ligne : un script, puis les options de la variante ([] : la figure telle quelle).
LISTE = [
    ("00_essai.py", []),
    ("01_ressort.py", []),
    ("01_ressort.py", ["--solo"]),
    ("02_pendule.py", []),
    ("02_pendule.py", ["--mode", "horloge"]),
    ("02_pendule.py", ["--mode", "vague"]),
    ("03_cercle_et_ressort.py", []),
    ("04_clou_de_galilee.py", []),
    ("05_berceau_de_newton.py", []),
    ("06_marteau_et_plume.py", []),
    ("06_marteau_et_plume.py", ["--astre", "terre"]),
    ("07_cuve_a_ondes.py", []),
    ("07_cuve_a_ondes.py", ["--sources", "1"]),
    ("08_molecule.py", ["--toutes"]),
    ("08_molecule.py", ["--toutes", "--style", "compact"]),
    ("09_liaison_ressort.py", []),
    ("10_etats_de_la_matiere.py", []),
    ("11_gateau.py", []),
    ("11_gateau.py", ["--parts", "8", "--prises", "4", "--compare", "4:2"]),
    ("11_gateau.py", ["--pizza", "--parts", "4", "--prises", "1"]),
    ("12_trois_pour_remplir.py", []),
    ("12_trois_pour_remplir.py", ["--mode", "archimede"]),
    ("13_cone_coupe.py", []),
    ("13_cone_coupe.py", ["--coupe", "cercle"]),
    ("13_cone_coupe.py", ["--coupe", "ellipse"]),
    ("13_cone_coupe.py", ["--coupe", "parabole"]),
    ("13_cone_coupe.py", ["--coupe", "hyperbole"]),
    ("14_puissances_de_dix.py", []),
    ("15_phases_de_la_lune.py", []),
    ("15_phases_de_la_lune.py", ["--vue", "espace"]),
    ("16_fouet_de_joule.py", []),
    ("17_plan_incline.py", []),
    ("18_hemispheres.py", []),
    ("19_barometre.py", []),
    ("20_moteur.py", []),
    ("21_aimant_et_bobine.py", []),
    ("22_lignes_de_champ.py", []),
    ("23_poulies.py", []),
    ("24_distillation.py", []),
    ("25_prisme.py", []),
    ("26_saisons.py", []),
    ("27_canon_de_newton.py", []),
    ("28_marees.py", []),
    ("29_eclipses.py", []),
    ("30_globe.py", []),
    ("31_terre_aimant.py", []),
    ("32_bateau_et_mat.py", []),
    ("33_de_deplie.py", []),
    ("34_cornet_deplie.py", []),
    ("35_sections.py", []),
    ("36_mouche.py", []),
    ("37_trois_ombres.py", []),
    ("38_etages.py", []),
    ("39_geant.py", []),
    ("40_fleche_qui_tourne.py", []),
    ("41_sel.py", []),
    ("42_titrage.py", []),
    ("43_pile_citron.py", []),
    ("44_cable.py", []),
    ("45_fibre.py", []),
    ("46_oeil.py", []),
    ("47_echiquier.py", []),
]


def trier_les_options(arguments):
    """Sépare ce qui est pour ce fichier (--seulement, --sans-variantes) de ce qui est pour
    les figures. Rend (numéros choisis ou None, sans_variantes, le reste)."""
    seulement, sans_variantes, reste = None, False, []
    i = 0
    while i < len(arguments):
        mot = arguments[i]
        if mot == "--seulement" and i + 1 < len(arguments):
            seulement = {numero.strip().zfill(2) for numero in arguments[i + 1].split(",")}
            i += 2
        elif mot.startswith("--seulement="):
            seulement = {numero.strip().zfill(2) for numero in mot.split("=", 1)[1].split(",")}
            i += 1
        elif mot == "--sans-variantes":
            sans_variantes = True
            i += 1
        else:
            reste.append(mot)
            i += 1
    return seulement, sans_variantes, reste


def dossier_de_sortie(arguments):
    """Le dossier donné par --sortie dans ces options, ou None."""
    trouve = None
    for i, mot in enumerate(arguments):
        if mot == "--sortie" and i + 1 < len(arguments):
            trouve = arguments[i + 1]
        elif mot.startswith("--sortie="):
            trouve = mot.split("=", 1)[1]
    return trouve


def decouper(arguments):
    """Coupe la commande aux « --puis » : chaque morceau est une fournée, rendue à son tour
    avec ses propres options. Un --sortie donné une seule fois vaut pour les autres."""
    fournees, courante = [], []
    for mot in arguments:
        if mot == "--puis":
            fournees.append(courante)
            courante = []
        else:
            courante.append(mot)
    fournees.append(courante)
    fournees = [fournee for fournee in fournees if fournee] or [[]]
    sortie = None
    for fournee in fournees:
        sortie = dossier_de_sortie(fournee) or sortie
    if sortie is not None:
        fournees = [fournee if dossier_de_sortie(fournee) else fournee + ["--sortie", sortie]
                    for fournee in fournees]
    return fournees


def sans_la_sortie(arguments):
    """Les options sans le --sortie : pour les rappeler dans le bilan."""
    gardes, i = [], 0
    while i < len(arguments):
        if arguments[i] == "--sortie":
            i += 2
        elif arguments[i].startswith("--sortie="):
            i += 1
        else:
            gardes.append(arguments[i])
            i += 1
    return gardes


def choisir(seulement, sans_variantes):
    """La liste des (script, variante) à lancer."""
    choix, deja_vus = [], set()
    for script, variante in LISTE:
        if seulement is not None and script[:2] not in seulement:
            continue
        if sans_variantes and script in deja_vus:
            continue
        deja_vus.add(script)
        choix.append((script, variante))
    return choix


def principal():
    avant = sys.argv[:sys.argv.index("--")] if "--" in sys.argv else list(sys.argv)
    apres = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []

    bilan, debut, sortie = [], time.time(), None
    ancien = sys.argv
    for fournee in decouper(apres):
        seulement, sans_variantes, reste = trier_les_options(fournee)
        sortie = dossier_de_sortie(reste) or sortie
        choix = choisir(seulement, sans_variantes)
        if not choix:
            numeros = ", ".join(sorted(seulement or []))
            print("Aucune figure ne porte ces numéros :", numeros)
            bilan.append((f"--seulement {numeros}", "ERREUR : aucune figure ne porte ces numéros", 0.0))
            continue
        rappel = sans_la_sortie(reste)
        for rang, (script, variante) in enumerate(choix, 1):
            titre = " ".join([script] + variante + rappel)
            print(f"\n===== {rang}/{len(choix)} : {titre} =====")
            sys.argv = avant + ["--"] + reste + variante
            depart = time.time()
            try:
                runpy.run_path(os.path.join(ICI, script), run_name="__main__")
                bilan.append((titre, "ok", time.time() - depart))
            except BaseException as erreur:                    # même un SystemExit ne doit pas tout arrêter
                if isinstance(erreur, KeyboardInterrupt):
                    sys.argv = ancien
                    raise
                traceback.print_exc()
                bilan.append((titre, f"ERREUR : {type(erreur).__name__} : {erreur}", time.time() - depart))
    sys.argv = ancien

    lignes = [f"  {duree:6.0f} s  {titre:60s} {resultat}" for titre, resultat, duree in bilan]
    rates = sum(1 for _, resultat, _ in bilan if resultat != "ok")
    lignes.append(f"{len(bilan) - rates} sur {len(bilan)} réussies en {time.time() - debut:.0f} s."
                  + (f" {rates} en erreur : remonter dans le texte pour lire pourquoi." if rates else ""))
    print("\n===== BILAN =====")
    print("\n".join(lignes))
    try:                                                       # le même bilan, à côté des images
        dossier = os.path.abspath(sortie or os.path.join(ICI, "rendus"))
        os.makedirs(dossier, exist_ok=True)
        with open(os.path.join(dossier, "bilan.txt"), "w", encoding="utf-8") as fichier:
            fichier.write("\n".join(lignes) + "\n")
    except OSError as erreur:
        print("Bilan non écrit dans le dossier de sortie :", erreur)
    return 1 if rates else 0


if __name__ == "__main__":
    code = principal()
    if code:
        sys.exit(code)
