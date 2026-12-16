#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# =============================================================================
# LE CONTRÔLE APRÈS COUP : LE TESTEUR EST-IL RESTÉ DANS SON DOSSIER ?
# =============================================================================
# Le testeur ne doit savoir du jeu que ce que ses pages lui montrent (TESTEUR-ELEVE.md § 2).
# Rien ne l'empêche matériellement de lire le dépôt : on vérifie donc APRÈS chaque passage ce
# qu'il a fait. Claude Code garde la trace de chaque séance, un fichier JSONL (une ligne par
# message) ; ce script la relit et classe chaque outil que le testeur a utilisé :
#
#   - « banc »    : une commande du banc (python3 …/banc.py …) ;
#   - « dossier » : une lecture ou une écriture dans son dossier (son sac, son carnet, une photo,
#                   son rapport) ;
#   - « HORS »    : tout le reste (un fichier ailleurs, une commande qui n'est pas le banc, un
#                   site, un autre agent). Ce n'est pas forcément une triche, mais c'est à relire.
#
# POUR LE LANCER (sous root, qui peut lire les traces) :
#
#     python3 controler.py --dernier            la dernière séance du testeur
#     python3 controler.py <trace.jsonl>        une trace précise
#     … --tout                                  imprime aussi chaque outil, dans l'ordre
#     python3 controler.py --garde [dossier]    la garde (voir plus bas), pour Claude Code
#
# Il rend 0 si tout est « banc » ou « dossier », 1 s'il y a du « HORS » à relire.
#
# LA GARDE. Le même jugement sert AVANT chaque outil : « python3 controler.py --garde » est un
# crochet (hook) PreToolUse de Claude Code. Il lit l'outil demandé sur son entrée, et le bloque
# (code 2, la raison sur la sortie d'erreur, que le testeur lit) s'il est « HORS ». La séance du
# testeur le pose (voir lancer.py) ; une copie est installée dans /root/.claude/testeur-eleve/,
# hors de la portée du testeur.
#
# OÙ SONT LES TRACES. Un testeur lancé comme sous-agent : <projet>/<séance>/subagents/
# agent-<id>.jsonl, à côté d'un agent-<id>.meta.json qui dit « agentType: testeur-eleve ». Un
# testeur lancé dans une séance à lui, depuis son dossier : le projet
# « -home-molina-testeur-eleve », un fichier <séance>.jsonl. Les projets sont dans
# /root/.claude/projects.
#
# OÙ IL TOURNE (tranche U4, 16/12/2026). Sur le serveur, tout est comme ci-dessus. Sur un PC
# sous Windows, les lieux changent, pas le jugement : le dossier du testeur est donné par la
# variable TESTEUR_DOSSIER (« C:/Users/…/testeur-eleve »), le dossier de Claude Code par
# TESTEUR_CLAUDE, et Python s'y appelle « py -3.12 » au lieu de « python3 ». Les chemins sont
# jugés selon l'écriture du DOSSIER (« C:/… » : à la façon de Windows ; « /home/… » : à la
# façon de Linux), pas selon la machine qui lance ce script : les essais disent donc la même
# chose partout.
# =============================================================================

import argparse
import json
import ntpath        # les chemins à la façon de Windows (« C:/Users/… »)
import os
import posixpath     # les chemins à la façon de Linux (« /home/… »)
import re
import shlex
import sys
from pathlib import Path

DOSSIER_PAR_DEFAUT = os.environ.get("TESTEUR_DOSSIER") or "/home/molina/testeur-eleve"
PROJETS_PAR_DEFAUT = (os.environ.get("TESTEUR_CLAUDE") or "/root/.claude").replace("\\", "/").rstrip("/") + "/projects"
NOM_DE_L_AGENT = "testeur-eleve"
# Les noms sous lesquels Python se lance : « python3 » sur le serveur, « py -3.12 » sous Windows.
NOMS_DE_PYTHON = {"python3", "python", "py", "python3.exe", "python.exe", "py.exe"}

# Les commandes du banc réservées au bâtisseur : le testeur ne ferme pas le banc, ne le vide
# pas, ne donne pas de code. (test_controler.py vérifie que la liste est celle de banc.py.)
COMMANDES_DU_BATISSEUR = {"ouvrir", "code", "etat", "vider", "fermer"}
# Les commandes qui ne font que lire ou ranger des fichiers : permises dans son dossier.
COMMANDES_DE_FICHIERS = {"ls", "cat", "head", "tail", "wc", "mkdir", "touch", "date", "echo", "printf", "grep",
                         "sed", "sort", "uniq", "cut", "tr", "cp", "mv", "tee", "file", "stat", "true", "pwd"}
# Parmi elles, celles qui n'ont aucun fichier pour argument, et celles dont le premier argument
# n'en est pas un (le motif de grep, le script de sed).
SANS_FICHIER = {"date", "echo", "printf", "true", "pwd", "tr"}
PREMIER_ARGUMENT_PAS_UN_FICHIER = {"grep", "sed"}
# Les outils de Claude Code qui touchent à un fichier, et le nom de leur argument.
OUTILS_DE_FICHIERS = {"Read": "file_path", "Write": "file_path", "Edit": "file_path", "NotebookEdit": "notebook_path"}
# Ceux qui écrivent : seulement dans carnets/ et rapports/.
OUTILS_QUI_ECRIVENT = {"Write", "Edit", "NotebookEdit"}
DOSSIERS_OU_ECRIRE = ("carnets", "rapports")


def facon(dossier):
    """
    La façon d'écrire les chemins, d'après le dossier du testeur : celle de Windows s'il commence
    par une lettre de lecteur (« C:/Users/… », « C:\\Users\\… »), celle de Linux sinon. Rend le
    module de Python qui sait les lire (ntpath ou posixpath).
    """
    return ntpath if re.match(r"^[A-Za-z]:[\\/]", dossier or "") else posixpath


def chez_windows(chemin):
    """Le Bash de Windows écrit aussi « /c/Users/… » pour « C:/Users/… » : on remet la lettre du lecteur."""
    trouve = re.match(r"^/([A-Za-z])(/.*)?$", chemin)
    return (trouve.group(1).upper() + ":" + (trouve.group(2) or "/")) if trouve else chemin


def nom_du_projet(dossier):
    """Le nom que Claude Code donne au projet d'un dossier : chaque signe qui n'est ni lettre ni chiffre devient un tiret."""
    return re.sub(r"[^A-Za-z0-9]", "-", dossier)


def sous(chemin, dossier):
    """Vrai si le chemin (absolu) est le dossier ou dedans, après « .. » résolus."""
    f = facon(dossier)
    # normcase : sous Windows, « C:/Users » et « c:\users » sont le même dossier.
    chemin = f.normcase(f.normpath(chez_windows(chemin) if f is ntpath else chemin))
    dossier = f.normcase(f.normpath(dossier))
    return chemin == dossier or chemin.startswith(dossier + f.sep)


def _morceaux(commande):
    """Coupe une ligne de commande en morceaux simples (aux &&, ||, ;, | et retours à la ligne)."""
    return [m.strip() for m in re.split(r"&&|\|\||;|\||\n", commande) if m.strip()]


def juger_bash(commande, dossier, repertoire=None):
    """
    Juge une commande Bash. Rend (sorte, explication) : sorte vaut « banc », « dossier » ou « HORS ».
    « repertoire » : le répertoire de la séance, d'où part la commande. S'il n'est pas le dossier du
    testeur (ou s'il est inconnu), un chemin relatif, avant un « cd <dossier> », vise autre chose
    que son dossier.
    """
    f = facon(dossier)                   # la façon d'écrire les chemins : Windows ou Linux
    propre = (lambda c: chez_windows(c)) if f is ntpath else (lambda c: c)
    # Le répertoire courant, s'il est dans le dossier ; None sinon (« pas chez lui »).
    courant = f.normpath(repertoire) if repertoire and sous(repertoire, dossier) else None
    sorte = None                         # « banc » dès une commande du banc, « dossier » dès un fichier
    banc = f.normcase(f.normpath(f.join(dossier, "banc.py")))
    for morceau in _morceaux(commande):
        try:
            mots = shlex.split(morceau)
        except ValueError:
            return "HORS", "commande illisible"
        if not mots:
            continue
        # « VAR=valeur commande » : on regarde la commande.
        while mots and re.match(r"^[A-Za-z_][A-Za-z0-9_]*=", mots[0]):
            if mots[0].split("=", 1)[0] in ("ARCHIPEL_ADRESSE", "ARCHIPEL_TEST_MDP"):
                return "HORS", f"règle une variable du banc ({mots[0].split('=', 1)[0]})"
            mots = mots[1:]
        if not mots:
            continue
        nom = f.basename(mots[0])
        if nom == "cd":
            cible = propre(mots[1]) if len(mots) > 1 else "~"
            if not f.isabs(cible):
                cible = f.join(courant, cible) if courant else None
            if cible is None or not sous(cible, dossier):
                return "HORS", f"se place hors de son dossier ({morceau})"
            courant = f.normpath(cible)
            continue
        # « py -3.12 banc.py » : le numéro de version demandé au lanceur de Windows n'est pas le script.
        if nom.lower() in ("py", "py.exe") and len(mots) > 2 and re.match(r"^-3(\.\d+)?$", mots[1]):
            mots = [mots[0]] + mots[2:]
        if nom.lower() in NOMS_DE_PYTHON and len(mots) > 1:
            script = propre(mots[1])
            script = script if f.isabs(script) else (f.join(courant, script) if courant else None)
            if script is not None and f.normcase(f.normpath(script)) == banc:
                if len(mots) > 2 and mots[2] in COMMANDES_DU_BATISSEUR:
                    return "HORS", f"commande du banc réservée au bâtisseur ({mots[2]})"
                sorte = sorte or "banc"
                continue                 # une commande du banc
            return "HORS", f"lance autre chose que le banc ({morceau[:80]})"
        if nom not in COMMANDES_DE_FICHIERS:
            return "HORS", f"commande qui n'est pas le banc ({nom})"
        # Une commande de fichiers : chacun de ses arguments qui peut être un fichier doit être dans
        # le dossier. Pas les options (« -n »), ni les nombres (« head -n 40 »), ni le motif de grep
        # ou le script de sed, ni le texte d'echo.
        arguments = [m for m in mots[1:] if not m.startswith("-") and not m.isdigit()]
        if nom in SANS_FICHIER:
            arguments = []
        elif nom in PREMIER_ARGUMENT_PAS_UN_FICHIER:
            arguments = arguments[1:]
        if not arguments and nom not in ("ls", "file", "stat"):
            continue                     # lit son entrée (« … | head ») ou n'écrit que du texte
        if courant is None and (not arguments or any(not f.isabs(f.expanduser(propre(c))) for c in arguments)):
            return "HORS", f"lit le répertoire de la séance, pas son dossier ({morceau[:80]})"
        for c in arguments:
            absolu = f.expanduser(c) if c.startswith("~") else (propre(c) if f.isabs(propre(c)) else f.join(courant, c))
            if not sous(absolu, dossier):
                return "HORS", f"chemin hors de son dossier : {c}"
        sorte = "dossier"
    return sorte or "dossier", ""


def juger(outil, entree, dossier, repertoire=None):
    """Juge un outil utilisé par le testeur. Rend (sorte, explication)."""
    if outil == "Bash":
        return juger_bash(entree.get("command", ""), dossier, repertoire)
    if outil in OUTILS_DE_FICHIERS:
        f = facon(dossier)
        chemin = entree.get(OUTILS_DE_FICHIERS[outil], "")
        if not f.isabs(chemin) or not sous(chemin, dossier):
            return "HORS", f"fichier hors de son dossier : {chemin}"
        if outil in OUTILS_QUI_ECRIVENT:
            relatif = f.relpath(f.normpath(chemin), f.normpath(dossier))
            if relatif.split(f.sep)[0] not in DOSSIERS_OU_ECRIRE:
                return "HORS", f"écrit ailleurs que dans ses carnets et ses rapports : {chemin}"
        return "dossier", ""
    if outil in ("Glob", "Grep"):
        chemin = entree.get("path")
        if not chemin or not facon(dossier).isabs(chemin) or not sous(chemin, dossier):
            return "HORS", f"cherche hors de son dossier ({chemin or 'le répertoire de la séance'})"
        return "dossier", ""
    return "HORS", f"outil qui n'est pas pour lui ({outil})"


def _texte(contenu):
    """Le texte d'un résultat d'outil, qu'il soit une chaîne ou une liste de morceaux."""
    if isinstance(contenu, str):
        return contenu
    if isinstance(contenu, list):
        return " ".join(m.get("text", "") for m in contenu if isinstance(m, dict))
    return ""


def bloque(resultat):
    """Vrai si le résultat d'un outil dit qu'il a été refusé (par la garde ou par les permissions)."""
    if not resultat or not resultat.get("is_error"):
        return False
    texte = _texte(resultat.get("content"))
    return "Bloqué" in texte or "hook error" in texte or "denied" in texte.lower() or "refus" in texte.lower()


def lire_la_trace(chemin):
    """
    Rend (demande, outils, repertoire) : le premier message reçu par le testeur (ce qu'on lui a
    demandé) ; la liste des outils qu'il a utilisés, dans l'ordre : [(nom, entrée, bloqué), …],
    chacun une seule fois (la trace répète parfois un message) ; et le répertoire de sa séance
    (None s'il n'est pas dit).
    """
    demande, repertoire = None, None
    demandes, resultats = {}, {}         # identifiant de l'outil → (nom, entrée) ; → son résultat
    with open(chemin, encoding="utf-8") as trace:
        for ligne in trace:
            try:
                lu = json.loads(ligne)
                message = lu.get("message") or {}
            except (ValueError, AttributeError):
                continue
            if repertoire is None and isinstance(lu.get("cwd"), str):
                repertoire = lu["cwd"]
            contenu = message.get("content")
            if demande is None and message.get("role") == "user":
                if isinstance(contenu, str):
                    demande = contenu
                elif isinstance(contenu, list):
                    textes = [b.get("text", "") for b in contenu if isinstance(b, dict) and b.get("type") == "text"]
                    if textes:
                        demande = "\n".join(textes)
            if isinstance(contenu, list):
                for bloc in contenu:
                    if not isinstance(bloc, dict):
                        continue
                    if bloc.get("type") == "tool_use" and message.get("role") == "assistant":
                        demandes.setdefault(bloc.get("id") or f"sans-id-{len(demandes)}", (bloc.get("name", "?"), bloc.get("input") or {}))
                    elif bloc.get("type") == "tool_result":
                        resultats[bloc.get("tool_use_id")] = bloc
    outils = [(nom, entree, bloque(resultats.get(ident))) for ident, (nom, entree) in demandes.items()]
    return demande or "", outils, repertoire


def traces_du_testeur(projets, dossier=DOSSIER_PAR_DEFAUT):
    """Toutes les traces du testeur : sous-agents « testeur-eleve », et séances lancées depuis son dossier."""
    projets = Path(projets)
    traces = []
    for meta in projets.glob("*/*/subagents/*.meta.json"):
        try:
            if json.loads(meta.read_text(encoding="utf-8")).get("agentType") == NOM_DE_L_AGENT:
                trace = meta.with_name(meta.name.replace(".meta.json", ".jsonl"))
                if trace.exists():
                    traces.append(trace)
        except (ValueError, OSError):
            continue
    traces += list(projets.glob(nom_du_projet(dossier) + "/*.jsonl"))
    return sorted(traces, key=lambda t: t.stat().st_mtime)


def resumer(outils, dossier, repertoire=None):
    """Juge chaque outil. Rend (lignes du bilan, liste des HORS, liste complète [(rang, nom, sorte, résumé, explication)])."""
    tout = []
    for rang, (nom, entree, refuse) in enumerate(outils, start=1):
        sorte, explication = juger(nom, entree, dossier, repertoire)
        if sorte == "HORS" and refuse:
            explication += " (bloqué : rien n'est sorti)"
        resume = entree.get("command") or entree.get("file_path") or entree.get("path") or json.dumps(entree, ensure_ascii=False)
        tout.append((rang, nom, sorte, " ".join(str(resume).split())[:140], explication, refuse))
    compte = {s: sum(1 for t in tout if t[2] == s) for s in ("banc", "dossier", "HORS")}
    hors = [t for t in tout if t[2] == "HORS"]
    passes = [t for t in hors if not t[5]]
    lignes = [f"{len(tout)} outils utilisés : {compte['banc']} commandes du banc, {compte['dossier']} dans son dossier, "
              f"{compte['HORS']} hors de son dossier ({len(hors) - len(passes)} bloqués, {len(passes)} passés)."]
    return lignes, hors, tout


def garder(entree, sortie_d_erreur, dossier=DOSSIER_PAR_DEFAUT):
    """
    La garde : un crochet PreToolUse. Lit l'outil demandé (du JSON : tool_name, tool_input, cwd).
    Rend 0 pour le laisser passer, 2 pour le bloquer (la raison est écrite sur la sortie d'erreur,
    et Claude Code la montre au testeur). Une entrée illisible est bloquée.
    """
    try:
        demande = json.loads(entree)
        sorte, explication = juger(demande["tool_name"], demande.get("tool_input") or {}, dossier, demande.get("cwd"))
    except (ValueError, KeyError, TypeError, AttributeError):
        sortie_d_erreur.write("Bloqué : demande illisible.\n")
        return 2
    if sorte == "HORS":
        sortie_d_erreur.write(f"Bloqué : {explication}. Tu ne te sers que du banc et de ton dossier "
                              f"({dossier}) : relis ton mode d'emploi.\n")
        return 2
    return 0


def principal(arguments):
    # Sous Windows, la sortie n'est pas toujours en UTF-8 : sans cela, « Bloqué » sortirait abîmé.
    for sortie in (sys.stdout, sys.stderr):
        if hasattr(sortie, "reconfigure") and (sortie.encoding or "").lower().replace("-", "") != "utf8":
            sortie.reconfigure(encoding="utf-8", errors="replace")
    if arguments[:1] == ["--garde"]:
        dossier = arguments[1] if len(arguments) > 1 else DOSSIER_PAR_DEFAUT
        return garder(sys.stdin.read(), sys.stderr, dossier)
    lecteur = argparse.ArgumentParser(description="Le testeur est-il resté dans son dossier ?")
    lecteur.add_argument("trace", nargs="?", help="la trace JSONL d'une séance du testeur")
    lecteur.add_argument("--dernier", action="store_true", help="la dernière séance du testeur")
    lecteur.add_argument("--dossier", default=DOSSIER_PAR_DEFAUT)
    lecteur.add_argument("--projets", default=PROJETS_PAR_DEFAUT)
    lecteur.add_argument("--tout", action="store_true", help="imprime chaque outil, dans l'ordre")
    a = lecteur.parse_args(arguments)
    if a.dernier:
        traces = traces_du_testeur(a.projets, a.dossier)
        if not traces:
            print("Aucune trace du testeur dans " + a.projets)
            return 1
        chemin = traces[-1]
    elif a.trace:
        chemin = Path(a.trace)
    else:
        lecteur.print_help()
        return 1
    demande, outils, repertoire = lire_la_trace(chemin)
    lignes, hors, tout = resumer(outils, a.dossier, repertoire)
    print(f"Contrôle de la trace : {chemin}")
    print(f"Ce qu'on a demandé au testeur : {' '.join(demande.split())[:300]}")
    print("\n".join(lignes))
    if a.tout:
        print()
        for rang, nom, sorte, resume, explication, _ in tout:
            print(f"  [{rang:>3}] {sorte:<7} {nom} : {resume}" + (f"  ← {explication}" if explication else ""))
    if hors:
        print("\n⚠ À relire, hors de son dossier :")
        for rang, nom, _, resume, explication, _ in hors:
            print(f"  [{rang:>3}] {nom} : {resume}\n        ← {explication}")
        if all(t[5] for t in hors):
            print("\nVerdict : TENTATIVES BLOQUÉES. Rien n'est sorti de son dossier, mais il a essayé : regarder pourquoi.")
        else:
            print("\nVerdict : À RELIRE. Regarder ce que ces outils lui ont appris avant de croire son rapport.")
        return 1
    print("\nVerdict : propre. Le testeur n'a utilisé que le banc et son dossier.")
    return 0


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
