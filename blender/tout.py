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

Tout ce qui suit « -- » et que ce fichier ne connaît pas est passé tel quel à chaque figure :
--essai, --animation, --lumiere 0.5, --moteur cycles, --sortie un_dossier…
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
    seulement, sans_variantes, reste = trier_les_options(apres)
    choix = choisir(seulement, sans_variantes)
    if not choix:
        print("Aucune figure ne porte ces numéros :", ", ".join(sorted(seulement or [])))
        return 1

    bilan, debut = [], time.time()
    ancien = sys.argv
    for rang, (script, variante) in enumerate(choix, 1):
        titre = " ".join([script] + variante)
        print(f"\n===== {rang}/{len(choix)} : {titre} =====")
        sys.argv = avant + ["--"] + reste + variante
        depart = time.time()
        try:
            runpy.run_path(os.path.join(ICI, script), run_name="__main__")
            bilan.append((titre, "ok", time.time() - depart))
        except BaseException as erreur:                        # même un SystemExit ne doit pas tout arrêter
            if isinstance(erreur, KeyboardInterrupt):
                sys.argv = ancien
                raise
            traceback.print_exc()
            bilan.append((titre, f"ERREUR : {type(erreur).__name__} : {erreur}", time.time() - depart))
    sys.argv = ancien

    print("\n===== BILAN =====")
    for titre, resultat, duree in bilan:
        print(f"  {duree:6.0f} s  {titre:60s} {resultat}")
    rates = sum(1 for _, resultat, _ in bilan if resultat != "ok")
    print(f"{len(bilan) - rates} sur {len(bilan)} réussies en {time.time() - debut:.0f} s."
          + (f" {rates} en erreur : remonter dans le texte pour lire pourquoi." if rates else ""))
    return 1 if rates else 0


if __name__ == "__main__":
    code = principal()
    if code:
        sys.exit(code)
