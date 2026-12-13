#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# =============================================================================
# LANCER LE TESTEUR
# =============================================================================
# Le testeur (testeur-eleve.md, la définition de l'agent) joue une île dans une SÉANCE DE CLAUDE
# CODE À LUI, partie de son dossier, et pas comme sous-agent de la séance du bâtisseur.
# Pourquoi : un sous-agent lancé depuis /opt/algebre reçoit le CLAUDE.md de cette séance, la
# note de reprise et la mémoire du projet (vérifié le 13/12/2026 sur une trace) ; il saurait ce
# que sont les îles avant de les jouer. Une séance partie de /home/molina/testeur-eleve n'a ni
# CLAUDE.md, ni mémoire (elle est coupée), ni serveurs MCP.
#
# Ce que la séance du testeur peut faire, et rien d'autre (le reste est refusé sans question,
# « dontAsk ») :
#   - Bash : les commandes du banc (python3 …/banc.py …), sauf celles du bâtisseur ;
#   - Read : son dossier ; Write et Edit : ses carnets et ses rapports.
# Par-dessus, la garde (controler.py --garde, un crochet PreToolUse) juge chaque outil avant
# qu'il serve, et bloque ce qui sort de son dossier. Après la partie, le contrôle relit la trace.
#
# POUR S'EN SERVIR (sous root) :
#
#     python3 lancer.py installer
#         installe la définition dans /root/.claude/agents/ et la garde dans
#         /root/.claude/testeur-eleve/ ; à refaire après chaque changement de l'une ou de l'autre.
#
#     python3 lancer.py jouer "La boîte noire" applique [--neuf] [--profil fin-de-3e] [--date AAAA-MM-JJ]
#         joue l'île avec un élève (applique, presse ou distrait). « --neuf » remet d'abord le
#         compte test à neuf sur le site et vide la mémoire du jeu sur le banc (avant chaque élève).
#         La partie dure longtemps : la lancer en arrière-plan.
#
#     python3 lancer.py commande "La boîte noire" applique
#         imprime la commande, sans rien lancer.
#
# Le banc doit être ouvert et connecté (python3 /home/molina/testeur-eleve/banc.py etat).
# =============================================================================

import argparse
import datetime
import filecmp
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

ICI = Path(__file__).resolve().parent
DOSSIER = "/home/molina/testeur-eleve"                     # le dossier du testeur
AGENTS = Path("/root/.claude/agents")                      # là où Claude Code lit les agents
GARDE = Path("/root/.claude/testeur-eleve")                # la garde installée, et les résultats
PROJET = Path("/root/.claude/projects/-home-molina-testeur-eleve")   # les traces de ses séances
COMPOSE = "/home/molina/APK_math_physique/olympiade"       # là où tourne l'appli en ligne
ELEVES = {"applique": "l'appliqué", "presse": "le pressé", "distrait": "le distrait"}
COMMANDES_DU_BATISSEUR = ["ouvrir", "code", "etat", "vider", "fermer"]


def nom_de_fichier(nom):
    """« La boîte noire » → « la-boite-noire » : minuscules, sans accents, des tirets."""
    sans_accents = unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", sans_accents.lower()).strip("-")


def demande(ile, eleve, profil, date):
    """Le message qui lance le testeur."""
    base = f"{date}-{nom_de_fichier(ile)}-{eleve}"
    return (f"Joue l'île « {ile} ». Élève : {ELEVES[eleve]}. Profil : {profil} (ton sac : sac-{profil}.json). "
            f"Date : {date}. Ton carnet : {DOSSIER}/carnets/{base}.md ; ton rapport : {DOSSIER}/rapports/{base}.md. "
            "Commence par lire ton mode d'emploi, le modèle de rapport et ton sac.")


def reglages(dossier=DOSSIER, garde=GARDE):
    """
    Les réglages de la séance du testeur (passés par --settings) : la mémoire coupée, ce qui est
    permis, ce qui est interdit (l'interdit l'emporte), et la garde.
    """
    banc = f"python3 {dossier}/banc.py"
    interdit = []
    for c in COMMANDES_DU_BATISSEUR:
        interdit += [f"Bash({banc} {c}*)", f"Bash(python3 banc.py {c}*)"]
    return {
        "autoMemoryEnabled": False,
        "permissions": {
            "allow": [f"Bash({banc} *)", "Bash(python3 banc.py *)", f"Read(/{dossier}/**)",
                      f"Edit(/{dossier}/carnets/**)", f"Edit(/{dossier}/rapports/**)"],
            "deny": interdit + [f"Read(/{dossier}/.banc/**)"],
        },
        "hooks": {"PreToolUse": [{"matcher": "*", "hooks": [
            {"type": "command", "command": f"python3 {garde}/controler.py --garde {dossier}", "timeout": 10}]}]},
    }


def definition(chemin=AGENTS / "testeur-eleve.md"):
    """
    La définition de l'agent, telle que « --agents » la veut : {"testeur-eleve": {description,
    prompt, tools}}. Lue dans la copie installée : la séance du testeur ne charge pas les réglages
    de root (« --setting-sources »), donc pas non plus /root/.claude/agents ; on la lui passe.
    (Sa garde est passée par --settings, plus bas.)
    """
    texte = Path(chemin).read_text(encoding="utf-8")
    morceaux = texte.split("---\n", 2)
    if len(morceaux) != 3 or morceaux[0] != "":
        raise SystemExit(f"{chemin} : l'en-tête (entre deux lignes « --- ») est introuvable.")
    entete = {}
    for ligne in morceaux[1].splitlines():
        cle = re.match(r"^([a-zA-Z]+):\s*(.*)$", ligne)        # seulement les lignes « clé: valeur » du premier niveau
        if cle and cle.group(2):
            entete[cle.group(1)] = cle.group(2).strip()
    outils = [o.strip() for o in entete.get("tools", "").split(",") if o.strip()]
    return {entete["name"]: {"description": entete["description"], "prompt": morceaux[2].strip(), "tools": outils}}


def commande(texte, dossier=DOSSIER, garde=GARDE, chemin_de_la_definition=AGENTS / "testeur-eleve.md"):
    """La commande « claude » qui lance la séance du testeur (à lancer depuis son dossier)."""
    return ["claude", "-p", texte,
            "--agents", json.dumps(definition(chemin_de_la_definition), ensure_ascii=False),
            "--agent", "testeur-eleve",
            "--model", "opus",
            "--tools", "Bash,Read,Write,Edit",
            "--permission-mode", "dontAsk",
            "--strict-mcp-config",
            "--setting-sources", "project,local",           # pas les réglages, les crochets ni les agents de root
            "--settings", json.dumps(reglages(dossier, garde), ensure_ascii=False),
            "--output-format", "json"]


def installer():
    """Copie la définition et la garde là où Claude Code les lit. Rend le texte à imprimer."""
    AGENTS.mkdir(parents=True, exist_ok=True)
    GARDE.mkdir(mode=0o700, parents=True, exist_ok=True)
    shutil.copyfile(ICI / "testeur-eleve.md", AGENTS / "testeur-eleve.md")
    shutil.copyfile(ICI / "controler.py", GARDE / "controler.py")
    return f"Installé : {AGENTS / 'testeur-eleve.md'} et {GARDE / 'controler.py'}."


def verifier_l_installation():
    """Lève une erreur si la définition ou la garde installées ne sont pas celles du dépôt."""
    for source, installe in ((ICI / "testeur-eleve.md", AGENTS / "testeur-eleve.md"), (ICI / "controler.py", GARDE / "controler.py")):
        if not installe.exists() or not filecmp.cmp(source, installe, shallow=False):
            raise SystemExit(f"{installe} n'est pas la copie de {source} : lance d'abord « python3 lancer.py installer ».")


def banc(*mots):
    """Une commande du banc, lancée par le bâtisseur. Rend (code, texte)."""
    r = subprocess.run([sys.executable, f"{DOSSIER}/banc.py", *mots], capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def remettre_a_neuf():
    """Le compte test repart de zéro sur le site, et le banc oublie ce que le jeu gardait."""
    r = subprocess.run(["docker", "compose", "exec", "-T", "algebre", "node", "outils/compte.js", "remettre-a-neuf", "test"],
                       cwd=COMPOSE, input="test\n", capture_output=True, text=True)
    if r.returncode != 0 or "est remis à neuf" not in r.stdout:
        raise SystemExit("La remise à neuf du compte test a échoué :\n" + r.stdout + r.stderr)
    code, texte = banc("vider")
    if code != 0:
        raise SystemExit("Le banc n'a pas pu se vider :\n" + texte)
    return [ligne for ligne in r.stdout.splitlines() if "remis à neuf" in ligne][0]


def jouer(ile, eleve, profil, date, neuf):
    verifier_l_installation()
    code, etat = banc("etat")
    if code != 0 or ": connecté." not in etat:
        raise SystemExit("Le banc n'est pas prêt :\n" + etat)
    if neuf:
        print(remettre_a_neuf(), flush=True)
    texte = demande(ile, eleve, profil, date)
    print(f"Le testeur joue « {ile} » ({ELEVES[eleve]}), depuis {datetime.datetime.now():%H:%M}.", flush=True)
    env = {**os.environ, "CLAUDE_CODE_DISABLE_AUTO_MEMORY": "1"}
    r = subprocess.run(commande(texte), cwd=DOSSIER, env=env, stdin=subprocess.DEVNULL, capture_output=True, text=True)
    (GARDE / "passages").mkdir(parents=True, exist_ok=True)
    base = f"{date}-{nom_de_fichier(ile)}-{eleve}"
    (GARDE / "passages" / f"{base}.json").write_text(r.stdout, encoding="utf-8")
    try:
        resultat = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(f"La séance du testeur n'a pas rendu de résultat (code {r.returncode}) :\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}")
    print(f"Fini à {datetime.datetime.now():%H:%M}. Résultat gardé dans {GARDE / 'passages' / (base + '.json')}.")
    print("\n— La réponse du testeur —\n" + str(resultat.get("result", "")).strip())
    trace = PROJET / f"{resultat.get('session_id')}.jsonl"
    print("\n— Le contrôle —")
    controle = subprocess.run([sys.executable, str(GARDE / "controler.py"), str(trace)], capture_output=True, text=True)
    print(controle.stdout.strip())
    return controle.returncode


def principal(arguments):
    lecteur = argparse.ArgumentParser(description="Lancer le testeur élève.")
    sous = lecteur.add_subparsers(dest="action", required=True)
    sous.add_parser("installer")
    for nom in ("jouer", "commande"):
        p = sous.add_parser(nom)
        p.add_argument("ile")
        p.add_argument("eleve", choices=sorted(ELEVES))
        p.add_argument("--profil", default="fin-de-3e")
        p.add_argument("--date", default=datetime.date.today().isoformat())
        if nom == "jouer":
            p.add_argument("--neuf", action="store_true", help="remettre le compte test à neuf et vider le banc d'abord")
    a = lecteur.parse_args(arguments)
    if a.action == "installer":
        print(installer())
        return 0
    if a.action == "commande":
        print(" ".join(json.dumps(m, ensure_ascii=False) if (" " in m or "{" in m) else m
                       for m in commande(demande(a.ile, a.eleve, a.profil, a.date))))
        return 0
    return jouer(a.ile, a.eleve, a.profil, a.date, a.neuf)


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
