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
#     python3 lancer.py reviser applique [--profil fin-de-3e] [--date AAAA-MM-JJ]
#         (REVISION.md, tranche A4.) Le testeur ne joue pas une île : il révise ses cartes du
#         jour, derrière la porte « Réviser ». Sur un serveur LOCAL seulement (TESTEUR_DATA),
#         où le bâtisseur a semé des cartes gagnées la veille (semer_des_cartes.mjs).
#
# Le banc doit être ouvert et connecté (python3 /home/molina/testeur-eleve/banc.py etat).
#
# OÙ IL TOURNE (tranche U4, 16/12/2026). Par défaut, sur le serveur, comme ci-dessus. Sur un
# PC (Windows), contre un serveur local, quatre variables d'environnement disent les lieux ;
# ce que le testeur fait ne change pas :
#     TESTEUR_DOSSIER   le dossier du testeur, hors du dépôt       C:/Users/<moi>/testeur-eleve
#     TESTEUR_CLAUDE    le dossier de Claude Code                  (sous Windows : ~/.claude)
#     TESTEUR_PYTHON    comment Python s'appelle                   (sous Windows : py -3.12)
#     TESTEUR_DATA      les données du serveur local : « --neuf » y remet le compte test à neuf
#                       avec outils/compte.js, sans Docker
# Voir LISEZ-MOI.md, § 8.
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
# Les lieux du serveur : ceux pour lesquels la définition de l'agent (testeur-eleve.md) est écrite.
DOSSIER_DU_SERVEUR = "/home/molina/testeur-eleve"
CLAUDE_DU_SERVEUR = "/root/.claude"
PYTHON_DU_SERVEUR = "python3"


def lieux(env=os.environ, systeme=sys.platform, maison=None):
    """
    Où le testeur tourne : { dossier, claude, python, data }. Sans variable, ce sont les lieux du
    serveur ; sous Windows, le dossier de Claude Code est celui de l'utilisateur et Python
    s'appelle « py -3.12 ». Les chemins sont rendus avec des « / », que Bash et Python lisent
    tous les deux, même sous Windows.
    """
    windows = systeme == "win32"
    maison = maison or str(Path.home())
    propre = lambda chemin: chemin.replace("\\", "/").rstrip("/")
    return {
        "dossier": propre(env.get("TESTEUR_DOSSIER") or DOSSIER_DU_SERVEUR),
        "claude": propre(env.get("TESTEUR_CLAUDE") or (maison + "/.claude" if windows else CLAUDE_DU_SERVEUR)),
        "python": env.get("TESTEUR_PYTHON") or ("py -3.12" if windows else PYTHON_DU_SERVEUR),
        "data": env.get("TESTEUR_DATA") or None,
    }


def nom_du_projet(dossier):
    """Le nom que Claude Code donne au projet d'un dossier (le même calcul que dans controler.py)."""
    return re.sub(r"[^A-Za-z0-9]", "-", dossier)


LIEUX = lieux()
DOSSIER = LIEUX["dossier"]                                 # le dossier du testeur
PYTHON = LIEUX["python"]                                   # comment Python s'appelle, ici
AGENTS = Path(LIEUX["claude"]) / "agents"                  # là où Claude Code lit les agents
GARDE = Path(LIEUX["claude"]) / "testeur-eleve"            # la garde installée, et les résultats
PROJET = Path(LIEUX["claude"]) / "projects" / nom_du_projet(DOSSIER)   # les traces de ses séances
COMPOSE = "/home/molina/APK_math_physique/olympiade"       # là où tourne l'appli en ligne
OLYMPIADE = ICI.parents[2] / "olympiade"                   # l'appli de ce dépôt, pour un serveur local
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


def demande_de_revision(eleve, profil, date):
    """
    Le message qui lance une séance de révision (REVISION.md, tranche A4). Il ne dit PAS comment
    la révision marche : c'est ce qu'on veut savoir. Il dit seulement où aller, comment répondre
    d'après le sac, et ce que le rapport doit trancher.
    """
    base = f"{date}-revision-{eleve}"
    return (f"Aujourd'hui, tu ne joues pas une île. Tu as gagné des cartes les jours passés ; le jeu te propose de les "
            f"revoir. Depuis l'accueil du jeu, ouvre la porte « Réviser » et fais ce que le jeu te propose pour tes cartes "
            f"du jour, jusqu'à ce qu'il n'y en ait plus. Personne ne t'a expliqué comment ça marche : lis l'écran. "
            f"Quand le jeu te demande si tu savais : si ce que la carte dit est dans ton sac, réponds « Je savais » ; "
            f"si ce n'est pas dans ton sac, réponds « Je ne savais plus ». "
            f"Élève : {ELEVES[eleve]}. Profil : {profil} (ton sac : sac-{profil}.json). Date : {date}. "
            f"Ton carnet : {DOSSIER}/carnets/{base}.md ; ton rapport : {DOSSIER}/rapports/{base}.md. "
            "Ton rapport n'a pas d'étapes : à la place, une section par écran que tu as vu (ce qu'il montre, ce qu'on peut "
            "y toucher, ce que tu as compris et ce que tu as dû deviner), puis, pour chaque carte, son titre, ta réponse et "
            "la notion de ton sac qui la justifie (ou « pas dans mon sac »), et ce que le jeu a dit ensuite. Termine par "
            "ta réponse à cette question : un élève de fin de 3e à qui personne n'explique rien comprend-il quoi faire, "
            "à chaque écran ? Garde les cinq problèmes en tête du rapport et les questions à la fin. "
            "Commence par lire ton mode d'emploi, le modèle de rapport et ton sac.")


def regle_de_chemin(dossier):
    """
    Un dossier, tel que les règles de permission de Claude Code l'écrivent : « //home/molina/… »
    pour « /home/molina/… », et « //c/Users/… » pour « C:/Users/… ».
    """
    lecteur = re.match(r"^([A-Za-z]):/(.*)$", dossier)
    return f"//{lecteur.group(1).lower()}/{lecteur.group(2)}" if lecteur else "/" + dossier


def reglages(dossier=DOSSIER, garde=GARDE, python=PYTHON):
    """
    Les réglages de la séance du testeur (passés par --settings) : la mémoire coupée, ce qui est
    permis, ce qui est interdit (l'interdit l'emporte), et la garde.
    """
    banc = f"{python} {dossier}/banc.py"
    regle = regle_de_chemin(dossier)
    garde = Path(garde).as_posix()       # des « / », même sous Windows : la commande passe par Bash
    interdit = []
    for c in COMMANDES_DU_BATISSEUR:
        interdit += [f"Bash({banc} {c}*)", f"Bash({python} banc.py {c}*)"]
    return {
        "autoMemoryEnabled": False,
        "permissions": {
            "allow": [f"Bash({banc} *)", f"Bash({python} banc.py *)", f"Read({regle}/**)",
                      f"Edit({regle}/carnets/**)", f"Edit({regle}/rapports/**)"],
            "deny": interdit + [f"Read({regle}/.banc/**)"],
        },
        "hooks": {"PreToolUse": [{"matcher": "*", "hooks": [
            {"type": "command", "command": f"{python} {garde}/controler.py --garde {dossier}", "timeout": 10}]}]},
    }


def texte_de_la_definition(dossier=DOSSIER, garde=GARDE, python=PYTHON, source=None):
    """
    Le texte de la définition à installer. Le fichier du dépôt (testeur-eleve.md) est écrit pour
    le serveur ; ailleurs, seuls les lieux y sont remplacés : le dossier du testeur, celui de la
    garde, le nom de Python. Rien d'autre : le testeur est le même partout.
    """
    texte = Path(source or ICI / "testeur-eleve.md").read_text(encoding="utf-8")
    garde_du_serveur = CLAUDE_DU_SERVEUR + "/testeur-eleve"
    garde = Path(garde).as_posix()
    if (dossier, garde, python) == (DOSSIER_DU_SERVEUR, garde_du_serveur, PYTHON_DU_SERVEUR):
        return texte
    return (texte.replace(f"{PYTHON_DU_SERVEUR} {garde_du_serveur}/", f"{python} {garde}/")
                 .replace(f"{PYTHON_DU_SERVEUR} {DOSSIER_DU_SERVEUR}/", f"{python} {dossier}/")
                 .replace(DOSSIER_DU_SERVEUR, dossier))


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


def programme_claude():
    """
    Le programme « claude ». Sous Windows, « claude » est un petit fichier de commandes
    (claude.cmd) qui abîmerait les guillemets des réglages : on lance le vrai programme
    (bin/claude.exe), rangé à côté de lui.
    """
    trouve = shutil.which("claude")
    if trouve and trouve.lower().endswith((".cmd", ".bat", ".ps1")):
        vrai = Path(trouve).parent / "node_modules" / "@anthropic-ai" / "claude-code" / "bin" / "claude.exe"
        if vrai.exists():
            return str(vrai)
    return trouve or "claude"


def commande(texte, dossier=DOSSIER, garde=GARDE, chemin_de_la_definition=AGENTS / "testeur-eleve.md", python=PYTHON):
    """La commande « claude » qui lance la séance du testeur (à lancer depuis son dossier)."""
    return ["claude", "-p", texte,
            "--agents", json.dumps(definition(chemin_de_la_definition), ensure_ascii=False),
            "--agent", "testeur-eleve",
            "--model", "opus",
            "--tools", "Bash,Read,Write,Edit",
            "--permission-mode", "dontAsk",
            "--strict-mcp-config",
            "--setting-sources", "project,local",           # pas les réglages, les crochets ni les agents de root
            "--settings", json.dumps(reglages(dossier, garde, python), ensure_ascii=False),
            "--output-format", "json"]


def installer():
    """Copie la définition et la garde là où Claude Code les lit. Rend le texte à imprimer."""
    AGENTS.mkdir(parents=True, exist_ok=True)
    GARDE.mkdir(mode=0o700, parents=True, exist_ok=True)
    # newline="\n" : le même fichier sous Windows que sur le serveur, à l'octet près.
    (AGENTS / "testeur-eleve.md").write_text(texte_de_la_definition(), encoding="utf-8", newline="\n")
    shutil.copyfile(ICI / "controler.py", GARDE / "controler.py")
    return f"Installé : {AGENTS / 'testeur-eleve.md'} et {GARDE / 'controler.py'}."


def verifier_l_installation():
    """Lève une erreur si la définition ou la garde installées ne sont pas celles du dépôt."""
    installee = AGENTS / "testeur-eleve.md"
    if not installee.exists() or installee.read_text(encoding="utf-8") != texte_de_la_definition():
        raise SystemExit(f"{installee} n'est pas la copie de {ICI / 'testeur-eleve.md'} : lance d'abord « python3 lancer.py installer ».")
    source, installe = ICI / "controler.py", GARDE / "controler.py"
    if not installe.exists() or not filecmp.cmp(source, installe, shallow=False):
        raise SystemExit(f"{installe} n'est pas la copie de {source} : lance d'abord « python3 lancer.py installer ».")


def banc(*mots):
    """Une commande du banc, lancée par le bâtisseur. Rend (code, texte)."""
    r = subprocess.run([sys.executable, f"{DOSSIER}/banc.py", *mots], capture_output=True, text=True, encoding="utf-8")
    return r.returncode, (r.stdout + r.stderr).strip()


def remettre_a_neuf():
    """Le compte test repart de zéro sur le site, et le banc oublie ce que le jeu gardait."""
    if LIEUX["data"]:
        # Un serveur local (TESTEUR_DATA) : pas de Docker, l'outil de l'appli de ce dépôt, sur ces données-là.
        r = subprocess.run([shutil.which("node") or "node", "outils/compte.js", "remettre-a-neuf", "test"], cwd=OLYMPIADE,
                           env={**os.environ, "DATA": LIEUX["data"]}, input="test\n", capture_output=True, text=True, encoding="utf-8")
    else:
        r = subprocess.run(["docker", "compose", "exec", "-T", "algebre", "node", "outils/compte.js", "remettre-a-neuf", "test"],
                           cwd=COMPOSE, input="test\n", capture_output=True, text=True)
    if r.returncode != 0 or "est remis à neuf" not in r.stdout:
        raise SystemExit("La remise à neuf du compte test a échoué :\n" + r.stdout + r.stderr)
    code, texte = banc("vider")
    if code != 0:
        raise SystemExit("Le banc n'a pas pu se vider :\n" + texte)
    return [ligne for ligne in r.stdout.splitlines() if "remis à neuf" in ligne][0]


def journal_du_compte_test():
    """Le journal du compte test sur le serveur local (TESTEUR_DATA) : son texte, ou « » s'il n'existe pas."""
    fichier = Path(LIEUX["data"]) / "journal" / "test.jsonl"
    return fichier.read_text(encoding="utf-8") if fichier.exists() else ""


def preparer_la_revision():
    """
    Avant une séance de révision : on vérifie que des cartes ont été semées (semer_des_cartes.mjs)
    dans un journal jamais effacé, puis le banc oublie ce que le jeu gardait : le testeur partira
    de la question « Cet appareil est-il à toi ? », et recevra ses cartes du serveur.
    """
    if not LIEUX["data"]:
        raise SystemExit("La révision ne se joue que sur un serveur local : donne TESTEUR_DATA (LISEZ-MOI.md, § 9).")
    texte = journal_du_compte_test()
    if "parcours-efface" in texte:
        raise SystemExit("Le journal du compte test a été effacé : les cartes semées hier ne comptent plus. Repars d'un dossier de données neuf.")
    semees = texte.count('"etape-traversee"')
    if semees == 0:
        raise SystemExit("Aucune carte semée : lance d'abord « node semer_des_cartes.mjs <données> <étapes…> ».")
    code, texte = banc("vider")
    if code != 0:
        raise SystemExit("Le banc n'a pas pu se vider :\n" + texte)
    return f"{semees} carte(s) semée(s) dans le compte test ; le banc est vidé."


def jouer(ile, eleve, profil, date, neuf, revision=False):
    verifier_l_installation()
    code, etat = banc("etat")
    if code != 0 or ": connecté." not in etat:
        raise SystemExit("Le banc n'est pas prêt :\n" + etat)
    if revision:
        print(preparer_la_revision(), flush=True)
        ile = "révision"
    if neuf:
        print(remettre_a_neuf(), flush=True)
    texte = demande_de_revision(eleve, profil, date) if revision else demande(ile, eleve, profil, date)
    print(f"Le testeur joue « {ile} » ({ELEVES[eleve]}), depuis {datetime.datetime.now():%H:%M}.", flush=True)
    # La séance du testeur ne doit pas se croire la fille d'une autre séance de Claude Code (le
    # bâtisseur lance parfois ce script depuis la sienne) : on retire ce qui le lui ferait croire.
    env = {nom: valeur for nom, valeur in os.environ.items() if not nom.startswith(("CLAUDECODE", "CLAUDE_CODE_", "CLAUDE_PID"))}
    env["CLAUDE_CODE_DISABLE_AUTO_MEMORY"] = "1"
    r = subprocess.run([programme_claude()] + commande(texte)[1:], cwd=DOSSIER, env=env, stdin=subprocess.DEVNULL,
                       capture_output=True, text=True, encoding="utf-8")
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
    controle = subprocess.run([sys.executable, str(GARDE / "controler.py"), str(trace), "--dossier", DOSSIER],
                              capture_output=True, text=True, encoding="utf-8")
    print(controle.stdout.strip())
    return controle.returncode


def principal(arguments):
    # Sous Windows, la sortie n'est pas toujours en UTF-8 : « île » et « — » sortiraient abîmés.
    for sortie in (sys.stdout, sys.stderr):
        if hasattr(sortie, "reconfigure") and (sortie.encoding or "").lower().replace("-", "") != "utf8":
            sortie.reconfigure(encoding="utf-8", errors="replace")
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
    p = sous.add_parser("reviser")
    p.add_argument("eleve", choices=sorted(ELEVES))
    p.add_argument("--profil", default="fin-de-3e")
    p.add_argument("--date", default=datetime.date.today().isoformat())
    a = lecteur.parse_args(arguments)
    if a.action == "installer":
        print(installer())
        return 0
    if a.action == "reviser":
        return jouer(None, a.eleve, a.profil, a.date, neuf=False, revision=True)
    if a.action == "commande":
        print(" ".join(json.dumps(m, ensure_ascii=False) if (" " in m or "{" in m) else m
                       for m in commande(demande(a.ile, a.eleve, a.profil, a.date))))
        return 0
    return jouer(a.ile, a.eleve, a.profil, a.date, a.neuf)


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
