"""
RECOPIER LES MOLÉCULES DU CHIMIODEX POUR BLENDER
================================================
La vérité sur les molécules est dans chimiodex/donnees/molecules.yaml : c'est le fichier que
lit le jeu. Le Python fourni avec Blender ne sait pas lire le YAML. Ce programme recopie donc
ce qu'il faut (les atomes, leur place, les liaisons) dans commun/molecules_donnees.py.

À relancer quand on ajoute une molécule au Chimiodex, avec le Python de tous les jours
(pas celui de Blender), qui doit connaître PyYAML :

    python fabriquer_molecules.py

Un essai du dossier tests/ vérifie que la copie dit la même chose que le fichier d'origine.
"""
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
ORIGINE = os.path.join(ICI, "..", "chimiodex", "donnees", "molecules.yaml")
COPIE = os.path.join(ICI, "commun", "molecules_donnees.py")

EN_TETE = '''"""
LES MOLÉCULES DU CHIMIODEX
==========================
NE PAS MODIFIER À LA MAIN : ce fichier est écrit par fabriquer_molecules.py à partir de
chimiodex/donnees/molecules.yaml, le fichier que lit le jeu.

Pour chaque molécule :
  nom      : le nom de la carte ;
  formule  : la formule, telle qu'elle est affichée ;
  atomes   : une liste de (symbole, x, y, z), les distances en ångströms (1 Å = 0,1 nanomètre).
             Repère du jeu : x vers la droite, y vers le haut, z vers l'œil ;
  liaisons : une liste de (numéro du premier atome, numéro du second, ordre).
             L'ordre vaut 1 pour une liaison simple, 2 pour une double, 3 pour une triple.
"""

MOLECULES = {
'''


def lire(chemin=ORIGINE):
    """Lit le fichier du jeu et rend un dictionnaire {clé: fiche}. La clé est l'identifiant
    de la carte sans son préfixe : « mol-h2o » devient « h2o »."""
    import yaml                                    # PyYAML : pip install pyyaml
    with open(chemin, encoding="utf-8") as f:
        contenu = yaml.safe_load(f)
    molecules = {}
    for carte in contenu["cartes"]:
        chimie = carte["chimie"]
        molecules[carte["id"].replace("mol-", "")] = {
            "nom": carte["nom"],
            "formule": carte["formule_affichee"],
            "atomes": [(str(s), float(x), float(y), float(z)) for s, x, y, z in chimie["geometrie"]],
            "liaisons": [(int(i), int(j), int(ordre)) for i, j, ordre in chimie["liaisons"]],
        }
    return molecules


def ecrire(molecules, chemin=COPIE):
    lignes = [EN_TETE]
    for cle in sorted(molecules):
        m = molecules[cle]
        lignes.append(f"    {cle!r}: {{\n")
        lignes.append(f"        'nom': {m['nom']!r},\n")
        lignes.append(f"        'formule': {m['formule']!r},\n")
        lignes.append("        'atomes': [\n")
        for atome in m["atomes"]:
            lignes.append(f"            {atome!r},\n")
        lignes.append("        ],\n")
        lignes.append(f"        'liaisons': {m['liaisons']!r},\n")
        lignes.append("    },\n")
    lignes.append("}\n")
    with open(chemin, "w", encoding="utf-8", newline="\n") as f:
        f.write("".join(lignes))


if __name__ == "__main__":
    origine = sys.argv[1] if len(sys.argv) > 1 else ORIGINE
    molecules = lire(origine)
    ecrire(molecules)
    print(f"{len(molecules)} molécules recopiées dans {os.path.relpath(COPIE, ICI)} :")
    for cle in sorted(molecules):
        m = molecules[cle]
        print(f"  {cle:6s} {m['nom']:22s} {len(m['atomes'])} atomes, {len(m['liaisons'])} liaisons")
