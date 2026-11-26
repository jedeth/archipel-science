# -*- coding: utf-8 -*-
# =============================================================================
# CE QUE TOUS LES SCRIPTS D'ESSAI ONT EN COMMUN
# =============================================================================
# Les scripts « jouer_….py » de ce dossier jouent un épisode du jeu de bout en bout, dans un
# vrai navigateur (Chrome), à la taille d'un téléphone, comme le ferait un joueur. Ils ont
# tous besoin des trois mêmes choses, rangées ici :
#
#   1. savoir OÙ est le jeu sur le disque, et où ranger les photos d'écran ;
#   2. LANCER LE SERVEUR qui distribue le jeu assemblé (et l'arrêter à la fin) ;
#   3. OUVRIR CHROME.
#
# Un script s'en sert ainsi :
#
#       from commun import VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur
#       srv = lancer_le_serveur()
#       try:
#           with sync_playwright() as p:
#               nav = ouvrir_le_navigateur(p)
#               ...
#       finally:
#           arreter_le_serveur(srv)
#
# « try … finally » : ce qui est écrit après « finally » est fait dans tous les cas, même si
# le script s'arrête sur une erreur. Le serveur est donc toujours arrêté.
#
# CE QU'IL FAUT AVOIR INSTALLÉ : voir LISEZ-MOI.md, dans ce dossier.
# =============================================================================

import os            # pour lire une variable d'environnement, et créer un dossier
import shutil        # pour trouver un programme installé sur l'ordinateur (npx, Chrome)
import signal        # pour demander à un programme de s'arrêter (Linux, Mac)
import subprocess    # pour lancer un autre programme (le serveur)
import sys           # pour savoir sur quel système on est, et pour arrêter le script
import time          # pour attendre
import urllib.error              # pour reconnaître un serveur qui répond « page introuvable »
import urllib.request            # pour demander une page au serveur, et savoir s'il répond
from pathlib import Path         # pour écrire des chemins de fichiers qui marchent partout

# ---- 1. Où sont les choses -------------------------------------------------------------------
# __file__ est le chemin de ce fichier-ci. « resolve() » le rend complet ; « parent » remonte
# d'un dossier. On ne dépend donc pas de l'endroit d'où le script est lancé.
ESSAIS = Path(__file__).resolve().parent      # …/jeu-physique/essais
DOSSIER = ESSAIS.parent                       # …/jeu-physique : le dossier du jeu
VUES = str(ESSAIS / "vues")                   # …/jeu-physique/essais/vues : les photos d'écran
# Le dossier des photos est créé s'il n'existe pas. (Git l'ignore : voir .gitignore.)
os.makedirs(VUES, exist_ok=True)

# Le serveur du jeu assemblé écoute sur ce « port » : les scripts ouvrent http://localhost:4174/.
PORT = 4174
ADRESSE = "http://localhost:" + str(PORT) + "/"
# Le serveur de développement (celui de « npm run dev ») écoute sur celui-ci.
PORT_DE_DEVELOPPEMENT = 5173
ADRESSE_DE_DEVELOPPEMENT = "http://localhost:" + str(PORT_DE_DEVELOPPEMENT) + "/"


# ---- 2. Le serveur ------------------------------------------------------------------------------

# Attend que le serveur réponde à l'adresse donnée ; au plus « patience » secondes.
# Rend True s'il a répondu, False sinon.
def _attendre_le_serveur(adresse, patience=20):
    fin = time.time() + patience
    while time.time() < fin:
        try:
            # On demande la page d'accueil. Si le serveur n'est pas prêt, cette ligne lève
            # une erreur, que « except » attrape : on attend un peu, et on recommence.
            urllib.request.urlopen(adresse, timeout=1).close()
            return True
        except Exception:
            time.sleep(0.3)
    return False


# Dit si QUELQUE CHOSE répond déjà à cette adresse, avant même qu'on ait lancé notre serveur.
# Une réponse « page introuvable » (erreur 404) compte : il y a bien quelqu'un au bout.
def _deja_occupee(adresse):
    try:
        urllib.request.urlopen(adresse, timeout=1).close()
        return True
    except urllib.error.HTTPError:
        return True
    except Exception:
        return False


# Lance un serveur « vite » dans le dossier du jeu, et attend qu'il réponde.
#   arguments : ce qu'on écrit après « npx vite » sur la ligne de commande ;
#   adresse   : l'adresse à laquelle il doit répondre.
def _lancer(arguments, adresse):
    # « npx » est le lanceur de programmes de Node. Sous Windows, il s'appelle « npx.cmd » :
    # shutil.which trouve le bon nom tout seul, et rend son chemin complet.
    npx = shutil.which("npx")
    if npx is None:
        sys.exit("npx est introuvable : Node.js est-il installé ?")
    # Si un serveur répond déjà ici, ce n'est pas le nôtre : c'est un serveur resté allumé,
    # peut-être celui d'un AUTRE dossier. Le script jouerait alors un autre jeu que celui qu'on
    # vient d'assembler, sans rien dire. Mieux vaut s'arrêter tout de suite. (26 novembre 2026)
    if _deja_occupee(adresse):
        sys.exit("Un serveur répond déjà à " + adresse + " : arrête-le avant de relancer ce script."
                 " Sous Linux : « fuser -k " + adresse.rstrip("/").split(":")[-1] + "/tcp ».")
    # DEVNULL : on jette ce que le serveur écrit, pour ne pas brouiller les lignes du script.
    # start_new_session (Linux, Mac) : le serveur et les programmes qu'il lance forment un
    # groupe à part, qu'on pourra arrêter d'un seul geste. Voir arreter_le_serveur.
    serveur = subprocess.Popen([npx, "vite"] + arguments, cwd=DOSSIER, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                               start_new_session=(sys.platform != "win32"))
    if not _attendre_le_serveur(adresse):
        arreter_le_serveur(serveur)
        sys.exit("Le serveur ne répond pas à " + adresse + " : le port est-il déjà pris par un autre serveur ?")
    return serveur


# Lance le serveur qui distribue le JEU ASSEMBLÉ (le dossier « dist », fabriqué par
# « npm run build »). C'est le jeu tel qu'il sera sur le téléphone.
def lancer_le_serveur():
    if not (DOSSIER / "dist" / "index.html").exists():
        sys.exit("Le jeu n'est pas assemblé : lance d'abord « npm run build » dans " + str(DOSSIER))
    # --strictPort : si le port est déjà pris, le serveur s'arrête au lieu d'en choisir un autre
    # (le script, lui, ouvrirait le mauvais).
    return _lancer(["preview", "--port", str(PORT), "--strictPort"], ADRESSE)


# Lance le serveur de DÉVELOPPEMENT (le même que « npm run dev »). Il sert aux scripts qui
# interrogent Giac directement : ils ont besoin des fichiers source, pas du jeu assemblé.
def lancer_le_serveur_de_developpement():
    return _lancer(["--port", str(PORT_DE_DEVELOPPEMENT), "--strictPort"], ADRESSE_DE_DEVELOPPEMENT)


# Arrête un serveur lancé par l'une des deux fonctions ci-dessus.
def arreter_le_serveur(serveur):
    if sys.platform == "win32":
        # Sous Windows, « npx » lance lui-même un second programme (node) : il faut arrêter
        # toute la famille. « taskkill /T » fait cela ; « /F » force l'arrêt.
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(serveur.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        # Ailleurs, même difficulté : « npx » lance « node », qui est le vrai serveur. Arrêter
        # « npx » seul laissait « node » allumé sur le port, et le script suivant lui parlait
        # sans le savoir. On arrête donc tout le groupe (créé par start_new_session).
        try:
            os.killpg(serveur.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass                           # il s'était déjà arrêté tout seul
        # On attend qu'il ait vraiment fini, pour que le port soit libre au script suivant.
        try:
            serveur.wait(timeout=5)
        except subprocess.TimeoutExpired:
            pass


# ---- 3. Le navigateur ---------------------------------------------------------------------------

# Ouvre Chrome, piloté par Playwright.
#   p : ce que rend « sync_playwright() » dans le script.
# On essaie, dans l'ordre :
#   1. le Chrome désigné par la variable d'environnement CHROME, si elle existe
#      (sous Windows :  set CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe) ;
#   2. le Chrome installé sur l'ordinateur, que Playwright sait trouver seul ;
#   3. un Chrome ou un Chromium trouvé par son nom de commande (utile sous Linux).
def ouvrir_le_navigateur(p):
    # --no-sandbox : nécessaire dans certains environnements (machines virtuelles, conteneurs).
    # --autoplay-policy=… : laisse la page jouer un son sans qu'un vrai doigt ait touché
    #   l'écran (les épisodes M6, V3, V4 et V5 jouent des sons).
    reglages = ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"]
    chemin = os.environ.get("CHROME")
    if chemin:
        return p.chromium.launch(executable_path=chemin, args=reglages)
    try:
        return p.chromium.launch(channel="chrome", args=reglages)
    except Exception:
        # Playwright n'a pas trouvé Chrome à sa place habituelle : on le cherche par son nom.
        for nom in ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]:
            chemin = shutil.which(nom)
            if chemin:
                return p.chromium.launch(executable_path=chemin, args=reglages)
        sys.exit("Chrome est introuvable. Installe-le, ou donne son chemin dans la variable d'environnement CHROME.")
