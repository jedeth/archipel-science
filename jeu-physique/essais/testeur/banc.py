#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# =============================================================================
# LE BANC DU TESTEUR
# =============================================================================
# Un navigateur (Chrome, sans écran) ouvert sur le site du jeu, à la taille d'un téléphone,
# connecté avec le compte « test », et qui RESTE OUVERT entre deux commandes. Le testeur lui
# parle par des commandes courtes : lire l'écran, toucher un bouton, écrire dans un champ,
# faire glisser un doigt, prendre une photo de l'écran.
#
# Pourquoi un navigateur qui reste ouvert : un joueur ne recommence pas sa partie à chaque
# geste. Le banc garde la page, la mémoire du jeu et la session d'un geste à l'autre.
#
# COMMENT IL EST FAIT. Ce fichier contient deux programmes :
#   1. LE SERVEUR DU BANC (« python3 banc.py --serveur ») : il tient Chrome, par Playwright,
#      et attend les commandes sur une « prise » (un fichier spécial, .banc/banc.sock, que
#      seul le propriétaire du dossier peut ouvrir). Il tourne en arrière-plan.
#   2. LE CLIENT (« python3 banc.py lire », « python3 banc.py toucher 3 »…) : il envoie une
#      commande au serveur, attend la réponse et l'imprime. Il n'a besoin que de Python.
#
# LE MOT DE PASSE. Le serveur se connecte seul. Le mot de passe du compte « test » arrive à
# « banc.py ouvrir » par la variable d'environnement ARCHIPEL_TEST_MDP, ou, si elle n'existe
# pas, il est demandé au clavier, sans s'afficher, à la personne qui ouvre le banc ; « ouvrir »
# le passe au serveur par un tube. Il n'est écrit dans aucun fichier, aucune commande ne le
# rend, et il n'est jamais tapé dans un formulaire (le banc le donne directement au serveur du
# site : aucun navigateur ne peut le retenir).
# Le compte est TOUJOURS « test » : le banc ne sait pas se connecter à un autre compte.
#
# L'APPAREIL. Le site ne laisse entrer un élève que par un appareil de confiance. La première
# fois, il faut un code d'autorisation (six chiffres, valable dix minutes) : le banc le
# demande. Ensuite, Chrome garde son profil dans .banc/profil-chrome (le cookie de l'appareil
# dure quatre cents jours) : le mot de passe suffit.
#
# LES COMMANDES : voir AIDE, plus bas, ou « python3 banc.py » sans rien.
#
# L'ADRESSE DU SITE : https://algebre.etabl-ia.fr, ou celle de la variable ARCHIPEL_ADRESSE
# (pour essayer le banc sur un serveur lancé à la main, « http://localhost:3999 »).
#
# Ce qu'il faut installer : Python 3.10 et, pour le serveur seulement, Playwright avec son
# Chromium (« pip install playwright », puis « playwright install chromium »).
#
# SOUS WINDOWS (tranche U4, 16/12/2026). Le banc fait la même chose, autrement logé :
#   - Windows n'a pas de « prise » en forme de fichier. Le serveur écoute donc sur l'ordinateur
#     lui-même (127.0.0.1), sur un port tiré au hasard, et n'obéit qu'à qui lui montre un JETON,
#     tiré au hasard lui aussi. Le port et le jeton sont écrits dans .banc/banc.sock, là où le
#     testeur ne va pas : le fichier joue le rôle de la prise ;
#   - le serveur du banc tourne sous l'utilisateur qui l'ouvre (pas de root, pas de molina) ;
#   - Python s'y appelle « py -3.12 » au lieu de « python3 ».
# =============================================================================

import getpass       # pour demander le mot de passe sans l'afficher
import json          # le client et le serveur s'échangent des messages en JSON
import os            # variables d'environnement, droits sur les fichiers
import re            # pour nettoyer un nom de photo
import secrets       # pour tirer le jeton au hasard (sous Windows)
import socket        # la « prise » entre le client et le serveur
import subprocess    # pour lancer le serveur en arrière-plan
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

# ---- 1. Où sont les choses -------------------------------------------------------------------

DOSSIER = Path(__file__).resolve().parent     # le dossier du testeur : banc.py y est déposé
PRIVE = DOSSIER / ".banc"                     # ce que le banc garde pour lui (le testeur n'y va pas)
PRISE = PRIVE / "banc.sock"                   # la prise du serveur
PROFIL = PRIVE / "profil-chrome"              # le profil de Chrome : ses cookies, sa mémoire
JOURNAL = PRIVE / "journal.txt"               # une ligne par commande, pour relire un passage
SORTIE_DU_SERVEUR = PRIVE / "serveur.txt"     # ce que le serveur écrit en démarrant
CAPTURES = DOSSIER / "captures"               # les photos d'écran

# Une prise en forme de fichier (AF_UNIX) existe sous Linux et sous Mac, pas sous Windows.
PRISE_EN_FICHIER = hasattr(socket, "AF_UNIX")

ADRESSE_PAR_DEFAUT = "https://algebre.etabl-ia.fr"
COMPTE = "test"                               # jamais un autre : jamais un compte d'enfant
VARIABLE_DU_MOT_DE_PASSE = "ARCHIPEL_TEST_MDP"

# Le téléphone : 390 × 844 points, comme un iPhone récent ; deux pixels par point.
TELEPHONE = {"width": 390, "height": 844}

# Combien de temps on attend, au plus.
ATTENTE_D_UNE_ACTION_MS = 8000                # un bouton qui ne répond pas en 8 s : on le dit
CALME_APRES_UNE_ACTION_MS = 600               # le temps qu'une animation courte se termine
ATTENTE_DU_DEMARRAGE_S = 90                   # Chrome, la connexion et la première page
ATTENTE_D_UNE_REPONSE_S = 120                 # une commande ne dure jamais plus

# Ce qu'une lecture montre, au plus : au-delà, le testeur défile ou regarde la photo.
TEXTE_MAX = 8000
ELEMENTS_MAX = 80

# Les commandes du testeur : nom → (nombre d'arguments minimum, maximum, aide).
# « None » pour maximum : autant qu'on veut (le texte à écrire peut avoir des espaces).
COMMANDES_DU_TESTEUR = {
    "lire":          (0, 0, "le texte de l'écran, et la liste numérotée de ce qu'on peut toucher"),
    "toucher":       (1, None, "<numéro ou nom> : touche un bouton, un lien, une case"),
    "toucher-a":     (2, 2, "<x> <y> : touche un point de l'écran (les mesures de la photo)"),
    "glisser":       (4, 4, "<x1> <y1> <x2> <y2> : pose le doigt, glisse, le lève"),
    "ecrire":        (2, None, "<numéro> <texte> : remplit un champ (il est vidé d'abord)"),
    "taper":         (1, None, "<texte> : tape au clavier, dans ce qui est sélectionné"),
    "touche":        (1, 1, "<nom> : une touche du clavier (Entrée, Effacer, Tab, Échap, gauche, droite, haut, bas)"),
    "regler":        (2, 2, "<numéro> <valeur> : règle une glissière"),
    "defiler":       (1, 1, "<bas|haut> : fait défiler l'écran d'une demi-hauteur"),
    "photo":         (0, 1, "[nom] : une photo de l'écran, dans captures/"),
    "photo-entiere": (0, 1, "[nom] : une photo de toute la page, défilement compris"),
    "attendre":      (1, 1, "<secondes> : laisse passer le temps (une animation, un calcul) ; 30 au plus"),
    "retour":        (0, 0, "revient à la page d'avant (le bouton retour du téléphone)"),
    "accueil":       (0, 0, "revient à l'adresse du site, comme si on la retapait"),
}
# Les commandes de celui qui prépare le banc (le bâtisseur, ou Jérôme) : le testeur ne s'en sert pas.
COMMANDES_DU_BATISSEUR = {
    "ouvrir":        (0, 0, "lance le banc (demande le mot de passe s'il n'est pas dans ARCHIPEL_TEST_MDP)"),
    "code":          (1, 1, "<six chiffres> : autorise cet appareil, la première fois"),
    "etat":          (0, 0, "le banc est-il ouvert, connecté ; l'adresse de la page"),
    "vider":         (0, 0, "efface ce que le jeu garde sur cet appareil (pas le cookie de l'appareil)"),
    "fermer":        (0, 0, "ferme le banc (Chrome garde son profil)"),
}
COMMANDES = {**COMMANDES_DU_TESTEUR, **COMMANDES_DU_BATISSEUR}

# Les noms de touches qu'on accepte, en français, et leur nom pour Playwright.
TOUCHES = {
    "entrée": "Enter", "entree": "Enter", "effacer": "Backspace", "retour-arrière": "Backspace",
    "retour-arriere": "Backspace", "suppr": "Delete", "tab": "Tab", "échap": "Escape", "echap": "Escape",
    "gauche": "ArrowLeft", "droite": "ArrowRight", "haut": "ArrowUp", "bas": "ArrowDown", "espace": " ",
}


class RefusDuBanc(Exception):
    """Une commande que le banc refuse, avec la raison, à dire telle quelle au testeur."""


# ---- 2. Les petites fonctions, sans navigateur (essayées par test_banc.py) -------------------

def adresse_du_site(env=None):
    """L'adresse du site, sans « / » final. Refuse ce qui n'est pas une adresse web."""
    env = os.environ if env is None else env
    adresse = (env.get("ARCHIPEL_ADRESSE") or ADRESSE_PAR_DEFAUT).strip().rstrip("/")
    morceaux = urlsplit(adresse)
    if morceaux.scheme not in ("http", "https") or not morceaux.netloc or morceaux.path or morceaux.query:
        raise RefusDuBanc(f"ARCHIPEL_ADRESSE doit être l'adresse d'un site, comme {ADRESSE_PAR_DEFAUT} : « {adresse} » ne l'est pas.")
    return adresse


def meme_site(url, adresse):
    """Vrai si l'adresse « url » est sur le site du jeu (même protocole, même nom, même port)."""
    a, b = urlsplit(url), urlsplit(adresse)
    return (a.scheme, a.netloc) == (b.scheme, b.netloc)


def lire_la_commande(mots):
    """
    Lit la ligne de commande (sans « banc.py »).
    Rend : (commande, arguments). Lève RefusDuBanc si la commande est inconnue ou mal formée.
    """
    if not mots:
        raise RefusDuBanc(aide())
    commande, arguments = mots[0], list(mots[1:])
    if commande not in COMMANDES:
        raise RefusDuBanc(f"Commande inconnue : « {commande} ».\n\n" + aide())
    minimum, maximum, explication = COMMANDES[commande]
    if len(arguments) < minimum or (maximum is not None and len(arguments) > maximum):
        raise RefusDuBanc(f"Usage : banc.py {commande} {explication}")
    # Ce qui suit un numéro (le texte à écrire) ou le nom d'un bouton peut avoir des espaces :
    # on le recolle en un seul argument.
    if commande in ("ecrire",):
        arguments = [arguments[0], " ".join(arguments[1:])]
    if commande in ("toucher", "taper"):
        arguments = [" ".join(arguments)]
    return commande, arguments


def nombre(texte, quoi):
    """Un nombre écrit par le testeur (« 12 », « 12.5 », « 12,5 ») ; RefusDuBanc sinon."""
    try:
        return float(str(texte).replace(",", "."))
    except ValueError:
        raise RefusDuBanc(f"{quoi} doit être un nombre : « {texte} » n'en est pas un.") from None


def touche_clavier(nom):
    """Le nom Playwright d'une touche (« Entrée » → « Enter ») ; un caractère seul passe tel quel."""
    cle = nom.strip().lower()
    if cle in TOUCHES:
        return TOUCHES[cle]
    if len(nom) == 1:
        return nom
    raise RefusDuBanc(f"Touche inconnue : « {nom} ». Touches possibles : Entrée, Effacer, Suppr, Tab, Échap, Espace, "
                      "gauche, droite, haut, bas, ou un seul caractère.")


def nom_de_photo(nom, deja_la):
    """
    Le nom du fichier d'une photo : un numéro qui suit les photos déjà prises, puis le nom
    donné, réduit à des lettres, des chiffres et des tirets. « 007-defi-1.png ».
    """
    propre = re.sub(r"[^0-9A-Za-zÀ-ÿ]+", "-", nom or "").strip("-")[:60] or "ecran"
    numeros = [int(m.group(1)) for f in deja_la if (m := re.match(r"(\d{3})-", f))]
    return f"{(max(numeros) + 1 if numeros else 1):03d}-{propre}.png"


def choisir_par_le_nom(elements, quoi):
    """
    L'élément que le testeur désigne par son nom, sans tenir compte des majuscules : celui qui
    porte exactement ce nom, sinon le seul dont le nom COMMENCE par ce qu'il a écrit (« Explorer »
    pour « Explorer La carte, les îles… »). Lève RefusDuBanc si aucun, ou plusieurs, ne vont.
    """
    # L'apostrophe courbe (’) des pages et la droite (') du clavier comptent pour la même.
    def normal(texte):
        return " ".join(texte.replace("’", "'").split()).casefold()
    voulu = normal(quoi)
    exacts = [e for e in elements if normal(e["nom"]) == voulu]
    if exacts:
        return exacts[0]
    debuts = [e for e in elements if voulu and normal(e["nom"]).startswith(voulu)]
    if len(debuts) == 1:
        return debuts[0]
    if not debuts:
        raise RefusDuBanc(f"Rien à toucher ne s'appelle « {quoi} » à l'écran. Utilise un numéro de la liste (« lire »).")
    raise RefusDuBanc(f"Plusieurs choses commencent par « {quoi} » : "
                      + ", ".join(f"{e['n']} (« {e['nom'][:40]} »)" for e in debuts[:6]) + ". Donne le numéro.")


def decrire_un_element(e):
    """Une ligne de la liste « ce que tu peux toucher », à partir de ce que la page a mesuré."""
    morceaux = [f"{e['n']:>2}. {e['sorte']}"]
    if e["nom"]:
        morceaux.append(f"« {e['nom']} »")
    details = []
    if e.get("valeur") is not None:
        details.append(f"valeur {e['valeur']}" + (f" (de {e['min']} à {e['max']})" if e.get("min") is not None else ""))
    elif e.get("vide"):
        details.append("vide")
    if e.get("coche"):
        details.append("coché")
    if e.get("choisi"):
        details.append("choisi")
    if e.get("grise"):
        details.append("grisé")
    if e.get("ailleurs"):
        details.append("sort du site")
    if e.get("ou"):
        details.append(e["ou"])
    if details:
        morceaux.append("(" + ", ".join(details) + ")")
    return " ".join(morceaux)


def mettre_en_forme(lecture):
    """Le texte que le testeur lit, à partir de la lecture de la page (voir LIRE_LA_PAGE)."""
    lignes = []
    texte = "\n".join(ligne.strip() for ligne in (lecture.get("texte") or "").splitlines())
    texte = re.sub(r"\n{3,}", "\n\n", texte).strip()
    if len(texte) > TEXTE_MAX:
        texte = texte[:TEXTE_MAX] + f"\n[… coupé : encore {len(texte) - TEXTE_MAX} caractères ; défile, ou regarde une photo]"
    lignes.append("— L'écran —")
    lignes.append(texte or "(aucun texte : regarde une photo)")
    lignes.append("")
    elements = lecture.get("elements") or []
    if lecture.get("fenetre") is not None:
        lignes.append(f"(Une fenêtre est ouverte par-dessus la page : « {lecture['fenetre'][:120]} ». "
                      "Tant qu'elle est là, seul ce qu'elle contient se touche.)")
        lignes.append("")
    lignes.append("— Ce que tu peux toucher —")
    if not elements:
        lignes.append("(rien : regarde une photo, il y a peut-être un dessin à toucher)")
    for e in elements[:ELEMENTS_MAX]:
        lignes.append(decrire_un_element(e))
    if len(elements) > ELEMENTS_MAX:
        lignes.append(f"… et {len(elements) - ELEMENTS_MAX} autres : défile pour les voir.")
    reste = lecture.get("pageHauteur", 0) - lecture.get("defilement", 0) - lecture.get("hauteur", 0)
    if reste > 20:
        lignes.append("")
        lignes.append(f"(L'écran continue plus bas : encore {int(reste)} points à défiler.)")
    if lecture.get("defilement", 0) > 20:
        lignes.append(f"(Tu as défilé de {int(lecture['defilement'])} points depuis le haut.)")
    return "\n".join(lignes)


def aide():
    """Le mode d'emploi, tel que « python3 banc.py » l'imprime."""
    lignes = ["Le banc du testeur. Usage : python3 banc.py <commande> …", "", "Pour jouer :"]
    lignes += [f"  {nom:<14}{explication}" for nom, (_, _, explication) in COMMANDES_DU_TESTEUR.items()]
    lignes += ["", "Pour préparer le banc (pas pour le testeur) :"]
    lignes += [f"  {nom:<14}{explication}" for nom, (_, _, explication) in COMMANDES_DU_BATISSEUR.items()]
    return "\n".join(lignes)


# ---- 3. Le client -------------------------------------------------------------------------------

def se_brancher(attente):
    """
    Ouvre la prise du serveur du banc. Rend (prise, jeton) ; le jeton est None quand la prise est
    un fichier (seul le propriétaire du dossier peut l'ouvrir : cela suffit). Sous Windows, le
    fichier .banc/banc.sock dit le port et le jeton. Lève FileNotFoundError ou
    ConnectionRefusedError si le banc est fermé.
    """
    if PRISE_EN_FICHIER:
        prise = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        prise.settimeout(attente)
        try:
            prise.connect(str(PRISE))
        except OSError:
            prise.close()
            raise
        return prise, None
    try:
        lu = json.loads(PRISE.read_text(encoding="utf-8"))
        port, jeton = int(lu["port"]), str(lu["jeton"])
    except (ValueError, KeyError, TypeError):
        raise FileNotFoundError(str(PRISE))          # un fichier vide ou abîmé : pas de banc
    prise = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    prise.settimeout(attente)
    try:
        prise.connect(("127.0.0.1", port))
    except OSError:
        prise.close()
        raise ConnectionRefusedError(str(PRISE))     # le fichier est resté, le serveur n'est plus là
    return prise, jeton


def demander_au_serveur(commande, arguments, attente=ATTENTE_D_UNE_REPONSE_S):
    """Envoie une commande au serveur du banc. Rend (ok, texte)."""
    try:
        prise, jeton = se_brancher(attente)
    except (FileNotFoundError, ConnectionRefusedError):
        return False, ("Le banc est fermé. Le testeur s'arrête là et prévient le bâtisseur, qui l'ouvre avec "
                       "« python3 banc.py ouvrir ».")
    demande = {"commande": commande, "arguments": arguments}
    if jeton is not None:
        demande["jeton"] = jeton
    with prise:
        recu = b""
        try:
            prise.sendall((json.dumps(demande) + "\n").encode("utf-8"))
            while not recu.endswith(b"\n"):
                morceau = prise.recv(65536)
                if not morceau:
                    break
                recu += morceau
        except socket.timeout:
            return False, f"Le banc n'a pas répondu en {attente} secondes : il est peut-être bloqué. Voir .banc/serveur.txt."
    if not recu:
        return False, "Le banc n'a rien répondu : il s'est peut-être arrêté. Voir .banc/serveur.txt."
    reponse = json.loads(recu.decode("utf-8"))
    return reponse["ok"], reponse["texte"]


def proprietaire_du_dossier():
    """(uid, gid, dossier personnel) du propriétaire du dossier du testeur."""
    if sys.platform == "win32":
        return None, None, str(Path.home())          # Windows : le banc tourne sous qui l'ouvre
    import pwd
    info = DOSSIER.stat()
    return info.st_uid, info.st_gid, pwd.getpwuid(info.st_uid).pw_dir


def ouvrir():
    """Lance le serveur du banc en arrière-plan, attend qu'il soit prêt, demande le code s'il le faut."""
    ok, texte = demander_au_serveur("etat", [], attente=10)
    if ok:
        return True, "Le banc est déjà ouvert.\n" + texte
    adresse = adresse_du_site()
    mot_de_passe = os.environ.get(VARIABLE_DU_MOT_DE_PASSE, "")
    if not mot_de_passe:
        if not sys.stdin.isatty():
            return False, (f"Il faut le mot de passe du compte « {COMPTE} » : dans la variable {VARIABLE_DU_MOT_DE_PASSE}, "
                           "ou tapé au clavier en lançant « python3 banc.py ouvrir » dans un terminal.")
        mot_de_passe = getpass.getpass(f"Mot de passe du compte « {COMPTE} » sur {adresse} (il ne s'affiche pas) : ")
    # Le serveur tourne sous le propriétaire du dossier (c'est lui qui a Playwright et Chrome),
    # même si c'est root qui ouvre le banc. Son environnement est fait à la main, avec seulement
    # ce dont il a besoin. Le mot de passe n'y est pas : il lui passe par un tube (son entrée),
    # qu'il lit une fois puis ferme. Dans l'environnement d'un programme, n'importe quel
    # programme du même utilisateur pourrait le relire (/proc/<numéro>/environ) ; dans un tube, non.
    uid, gid, maison = proprietaire_du_dossier()
    windows = sys.platform == "win32"
    root = not windows and os.geteuid() == 0         # Windows n'a pas de root
    PRIVE.mkdir(mode=0o700, exist_ok=True)
    CAPTURES.mkdir(exist_ok=True)
    if root:
        for chemin in (PRIVE, CAPTURES):
            os.chown(chemin, uid, gid)
    if windows:
        # Sous Windows, Python et Chrome ont besoin de bien plus de variables (SYSTEMROOT,
        # LOCALAPPDATA, où Playwright range son Chromium…) : on garde l'environnement, SANS le
        # mot de passe. PYTHONUTF8 : le serveur lit et écrit en UTF-8, comme sous Linux.
        env = {nom: valeur for nom, valeur in os.environ.items() if nom != VARIABLE_DU_MOT_DE_PASSE}
        env.update({"ARCHIPEL_ADRESSE": adresse, "PYTHONUTF8": "1"})
        # Un groupe à part et pas de fenêtre : le serveur reste allumé quand « ouvrir » a fini.
        lancement = {"creationflags": subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.CREATE_NO_WINDOW}
    else:
        env = {
            "HOME": maison,
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "LANG": "fr_FR.UTF-8",
            "ARCHIPEL_ADRESSE": adresse,
        }
        if os.environ.get("CHROME"):
            env["CHROME"] = os.environ["CHROME"]
        lancement = {"start_new_session": True}
        if root and uid != 0:
            lancement.update({"user": uid, "group": gid, "extra_groups": []})
    with open(SORTIE_DU_SERVEUR, "w", encoding="utf-8") as sortie:
        if root:
            os.chown(SORTIE_DU_SERVEUR, uid, gid)
        serveur = subprocess.Popen([sys.executable, str(Path(__file__).resolve()), "--serveur"], env=env, cwd=str(DOSSIER),
                                   stdin=subprocess.PIPE, stdout=sortie, stderr=subprocess.STDOUT, **lancement)
    serveur.stdin.write((mot_de_passe + "\n").encode("utf-8"))
    serveur.stdin.close()
    del mot_de_passe
    # On attend que la prise existe et réponde, ou que le serveur s'arrête (mot de passe refusé…).
    fin = time.time() + ATTENTE_DU_DEMARRAGE_S
    while time.time() < fin:
        if serveur.poll() is not None:
            return False, "Le banc n'a pas pu s'ouvrir :\n" + SORTIE_DU_SERVEUR.read_text(encoding="utf-8").strip()
        if PRISE.exists():
            ok, texte = demander_au_serveur("etat", [], attente=10)
            if ok:
                break
        time.sleep(0.5)
    else:
        return False, "Le banc ne répond pas après " + str(ATTENTE_DU_DEMARRAGE_S) + " secondes. Voir " + str(SORTIE_DU_SERVEUR)
    if "il faut un code" in texte and sys.stdin.isatty():
        try:
            code = input("Cet appareil est nouveau pour le site. Code d'autorisation (six chiffres) : ").strip()
        except EOFError:
            # Pas de clavier au bout (sous Windows, une entrée vide passe pour un clavier) : le
            # code se donnera par « banc.py code <six chiffres> ».
            return True, texte
        return demander_au_serveur("code", [code])
    return True, texte


def principal(mots):
    # Sous Windows, la sortie n'est pas toujours en UTF-8, et l'écran du jeu a des signes
    # (« ⟦ », « √ », « ✓ ») que l'encodage de Windows ne sait pas écrire : le banc s'arrêterait
    # au milieu d'une lecture. On écrit donc toujours en UTF-8.
    for sortie in (sys.stdout, sys.stderr):
        if hasattr(sortie, "reconfigure") and (sortie.encoding or "").lower().replace("-", "") != "utf8":
            sortie.reconfigure(encoding="utf-8", errors="replace")
    try:
        commande, arguments = lire_la_commande(mots)
        if commande == "ouvrir":
            ok, texte = ouvrir()
        else:
            ok, texte = demander_au_serveur(commande, arguments)
    except RefusDuBanc as refus:
        ok, texte = False, str(refus)
    print(texte)
    return 0 if ok else 1


# ---- 4. Le serveur : Chrome, par Playwright -----------------------------------------------------

# Ce que la page mesure quand on la lit. Ce script tourne DANS la page, en JavaScript.
#   - Il numérote ce qu'on peut toucher (attribut data-banc) : « toucher 3 » retrouve le 3.
#   - Il rend le texte visible de la page. Les formules (dessinées par KaTeX) sont remplacées,
#     le temps de la lecture, par leur écriture LaTeX entre ⟦ ⟧ : sans cela, le texte d'une
#     formule sort deux fois, mélangé (« x2x^2 »).
LIRE_LA_PAGE = r"""
() => {
  const propre = (t) => (t ?? '').replace(/\s+/g, ' ').trim();
  const estVisible = (el) => {
    if (el.closest('[hidden], [inert]')) return false;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // 1. Les formules : leur LaTeX, le temps de lire le texte.
  const remplacees = [];
  for (const formule of document.querySelectorAll('.katex')) {
    if (formule.parentElement?.closest('.katex')) continue;
    const latex = formule.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
    if (latex === undefined) continue;
    const marque = document.createElement('span');
    marque.textContent = ' ⟦' + latex.trim() + '⟧ ';
    formule.after(marque);
    remplacees.push([formule, formule.style.display, marque]);
    formule.style.display = 'none';
  }
  const texte = document.body.innerText;
  for (const [formule, display, marque] of remplacees) { formule.style.display = display; marque.remove(); }
  // 2. Ce qu'on peut toucher, numéroté dans l'ordre de la page.
  for (const el of document.querySelectorAll('[data-banc]')) el.removeAttribute('data-banc');
  const SELECTEUR = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, math-field, '
    + '[role="button"], [role="link"], [role="slider"], [role="checkbox"], [role="radio"], [role="tab"], '
    + '[role="option"], [role="switch"], [role="menuitem"], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
  const nomDe = (el) => {
    const aria = el.getAttribute('aria-label');
    if (aria) return propre(aria);
    const parId = el.getAttribute('aria-labelledby');
    if (parId) {
      const t = propre(parId.split(/\s+/).map((id) => document.getElementById(id)?.innerText ?? '').join(' '));
      if (t) return t;
    }
    if (el.labels && el.labels.length) return propre([...el.labels].map((l) => l.innerText).join(' '));
    if (el.tagName === 'INPUT' && ['button', 'submit'].includes(el.type)) return propre(el.value);
    const t = propre(el.innerText ?? el.textContent);
    if (t) return t;
    const image = el.querySelector('img[alt]');
    if (image) return propre(image.alt);
    return propre(el.getAttribute('title') || el.getAttribute('placeholder') || '');
  };
  const sorteDe = (el) => {
    const role = el.getAttribute('role');
    const balise = el.tagName.toLowerCase();
    if (balise === 'input') {
      const t = (el.type || 'text').toLowerCase();
      return { range: 'glissière', checkbox: 'case à cocher', radio: 'bouton rond', button: 'bouton', submit: 'bouton', password: 'champ secret' }[t] ?? 'champ';
    }
    if (balise === 'math-field') return 'champ de formule';
    if (balise === 'select') return 'liste à choisir';
    if (balise === 'textarea') return 'champ';
    return { slider: 'glissière', checkbox: 'case à cocher', switch: 'interrupteur', radio: 'bouton rond', tab: 'onglet',
             link: 'lien', option: 'choix', menuitem: 'choix' }[role] ?? (balise === 'a' ? 'lien' : 'bouton');
  };
  // Une fenêtre ouverte par-dessus la page (une <dialog> « modale ») : derrière elle, rien ne se
  // touche, même si on le voit. On ne liste alors que ce qu'elle contient.
  const fenetre = document.querySelector(':modal');
  const elements = [];
  let n = 0;
  for (const el of document.querySelectorAll(SELECTEUR)) {
    if (!estVisible(el)) continue;
    if (fenetre && !fenetre.contains(el)) continue;
    n += 1;
    el.setAttribute('data-banc', String(n));
    const r = el.getBoundingClientRect();
    const e = { n, sorte: sorteDe(el), nom: nomDe(el).slice(0, 160), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    if (r.top >= innerHeight) e.ou = 'plus bas, il faut défiler';
    else if (r.bottom <= 0) e.ou = 'plus haut, il faut défiler';
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') e.grise = true;
    if (el.checked || el.getAttribute('aria-checked') === 'true') e.coche = true;
    if (el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true') e.choisi = true;
    if (el.tagName === 'A') e.lien = el.href;
    if (el.tagName === 'INPUT' && el.type === 'range') { e.valeur = el.value; e.min = el.min || '0'; e.max = el.max || '100'; }
    else if (el.getAttribute('role') === 'slider') { e.valeur = el.getAttribute('aria-valuetext') ?? el.getAttribute('aria-valuenow'); e.min = el.getAttribute('aria-valuemin'); e.max = el.getAttribute('aria-valuemax'); }
    else if (el.tagName === 'MATH-FIELD') { if (el.value) e.valeur = '⟦' + el.value + '⟧'; else e.vide = true; }
    else if ((el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'password'].includes(el.type)) || el.tagName === 'TEXTAREA') {
      if (el.value) e.valeur = '« ' + el.value + ' »'; else e.vide = true;
    }
    elements.push(e);
  }
  return { titre: document.title, texte, elements, hauteur: innerHeight, pageHauteur: document.documentElement.scrollHeight,
           defilement: Math.round(scrollY), fenetre: fenetre ? propre(fenetre.innerText).slice(0, 300) : null };
}
"""


class Banc:
    """Chrome, ouvert sur le site, et ce que le banc sait faire avec. Une seule page."""

    def __init__(self, playwright, adresse, mot_de_passe):
        self.adresse = adresse
        self._mot_de_passe = mot_de_passe
        self.alertes = []            # ce que la page a signalé depuis la dernière réponse
        self.attend_un_code = False
        reglages = ["--autoplay-policy=no-user-gesture-required"]
        options = dict(headless=True, args=reglages, viewport=TELEPHONE, device_scale_factor=2, is_mobile=True,
                       has_touch=True, locale="fr-FR", timezone_id="Europe/Paris")
        chrome = os.environ.get("CHROME")
        if chrome:
            options["executable_path"] = chrome
        else:
            options["channel"] = "chromium"      # le Chromium complet de Playwright, pas sa version réduite
        PROFIL.mkdir(parents=True, exist_ok=True)
        self.contexte = playwright.chromium.launch_persistent_context(str(PROFIL), **options)
        self.contexte.set_default_timeout(ATTENTE_D_UNE_ACTION_MS)
        self.page = self.contexte.pages[0] if self.contexte.pages else self.contexte.new_page()
        self._ecouter(self.page)

    # -- Ce que la page signale ---------------------------------------------------------------
    def _ecouter(self, page):
        def noter(texte):
            texte = " ".join(str(texte).split())[:300]
            if texte not in self.alertes:
                self.alertes.append(texte)
        page.on("pageerror", lambda erreur: noter("erreur dans la page : " + str(erreur)))
        # « Failed to load resource » : déjà dit par « response », plus bas, avec l'adresse ; et
        # l'icône de l'onglet, que le navigateur demande seul, n'intéresse pas le testeur.
        page.on("console", lambda message: noter("la console : " + message.text)
                if message.type == "error" and not message.text.startswith("Failed to load resource") else None)
        def reponse(r):
            if meme_site(r.url, self.adresse) and r.status >= 400 and not (r.status == 401 and "/api/" in r.url):
                noter(f"le site a répondu {r.status} pour {urlsplit(r.url).path}")
        page.on("response", reponse)
        page.on("requestfailed", lambda r: noter(f"une requête a échoué ({r.failure}) : {urlsplit(r.url).path}")
                if meme_site(r.url, self.adresse) and "ERR_ABORTED" not in (r.failure or "") else None)

    def _rendre_les_alertes(self):
        alertes, self.alertes = self.alertes, []
        if not alertes:
            return ""
        return "\n\n⚠ La page a signalé :\n" + "\n".join("  - " + a for a in alertes)

    # -- La connexion -------------------------------------------------------------------------
    def _sur_la_connexion(self):
        return urlsplit(self.page.url).path == "/connexion"

    def _entrer_avec_le_mot_de_passe(self):
        """
        Donne l'identifiant et le mot de passe au site, directement (pas par le formulaire :
        aucun navigateur ne peut retenir un mot de passe qu'on ne lui a jamais tapé).
        Rend « entré » ou « code ». Lève RefusDuBanc si le site refuse.
        """
        r = self.contexte.request.post(self.adresse + "/api/connexion",
                                       data={"identifiant": COMPTE, "motDePasse": self._mot_de_passe})
        corps = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
        if not r.ok:
            raise RefusDuBanc(f"Le site refuse la connexion du compte « {COMPTE} » : {corps.get('erreur', r.status)}")
        if corps.get("secondFacteur"):
            self.attend_un_code = True
            return "code"
        self.attend_un_code = False
        return "entré"

    def connecter(self):
        """Ouvre le site ; s'il demande la connexion, se connecte. Rend une phrase sur l'état."""
        self.page.goto(self.adresse + "/")
        if not self._sur_la_connexion():
            return "connecté"
        if self._entrer_avec_le_mot_de_passe() == "code":
            return "il faut un code"
        self.page.goto(self.adresse + "/")
        self.page.wait_for_timeout(CALME_APRES_UNE_ACTION_MS)
        return "connecté"

    def _garder_la_session(self):
        """Avant un geste du testeur : si la session s'est fermée, le banc se reconnecte seul."""
        if self.attend_un_code:
            raise RefusDuBanc("Le site attend un code d'autorisation pour cet appareil : le testeur s'arrête là et "
                              "prévient le bâtisseur (« python3 banc.py code <six chiffres> »).")
        if self._sur_la_connexion():
            etat = self.connecter()
            if etat != "connecté":
                return self._garder_la_session()
            return "(La session s'était fermée : le banc t'a reconnecté, et tu repars de l'accueil.)\n\n"
        return ""

    def donner_un_code(self, code):
        """Le code d'autorisation de l'appareil, la première fois."""
        if not self.attend_un_code and self._entrer_avec_le_mot_de_passe() == "entré":
            self.page.goto(self.adresse + "/")
            return "Cet appareil est déjà de confiance : pas besoin de code. Le banc est connecté."
        for essai in range(2):
            r = self.contexte.request.post(self.adresse + "/api/connexion/second-facteur", data={"code": code})
            corps = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
            if r.ok:
                self.attend_un_code = False
                self.page.goto(self.adresse + "/")
                self.page.wait_for_timeout(CALME_APRES_UNE_ACTION_MS)
                return "Appareil autorisé : le banc est connecté, et le restera (le mot de passe suffira désormais)."
            if corps.get("recommencer") and essai == 0:
                # La pré-session de dix minutes a expiré : on redonne le mot de passe, une fois.
                if self._entrer_avec_le_mot_de_passe() == "entré":
                    self.page.goto(self.adresse + "/")
                    return "Cet appareil est déjà de confiance : pas besoin de code. Le banc est connecté."
                continue
            restants = f" (encore {corps['essaisRestants']} essais)" if "essaisRestants" in corps else ""
            raise RefusDuBanc(f"Code refusé : {corps.get('erreur', r.status)}{restants}")
        raise RefusDuBanc("Code refusé.")

    # -- Lire -----------------------------------------------------------------------------------
    def lecture(self):
        return self.page.evaluate(LIRE_LA_PAGE)

    def lire(self):
        return mettre_en_forme(self.lecture())

    def _apres_un_geste(self, phrase):
        """Laisse l'écran se calmer, reconnecte si le geste a fermé la session, puis relit."""
        try:
            self.page.wait_for_load_state("domcontentloaded", timeout=ATTENTE_D_UNE_ACTION_MS)
        except Exception:
            pass
        self.page.wait_for_timeout(CALME_APRES_UNE_ACTION_MS)
        reconnexion = self._garder_la_session()
        return phrase + "\n\n" + reconnexion + self.lire()

    def _element(self, numero):
        """L'élément numéroté par la dernière lecture."""
        if not str(numero).isdigit():
            raise RefusDuBanc(f"« {numero} » n'est pas un numéro de la liste.")
        element = self.page.locator(f'[data-banc="{int(numero)}"]')
        if element.count() == 0:
            raise RefusDuBanc(f"Le numéro {numero} n'est plus à l'écran : l'écran a changé. Relis-le (« lire »).")
        return element.first

    # -- Les gestes -----------------------------------------------------------------------------
    def toucher(self, quoi):
        lecture = self.lecture() if not quoi.isdigit() else None
        if lecture is not None:
            decrit = choisir_par_le_nom(lecture["elements"], quoi)
            numero = decrit["n"]
        else:
            numero, decrit = int(quoi), None
        element = self._element(numero)
        lien = element.get_attribute("href")
        if lien is not None and not meme_site(element.evaluate("(el) => el.href"), self.adresse):
            raise RefusDuBanc("Ce lien sort du site du jeu : le banc ne le suit pas. Note-le s'il compte pour l'étape.")
        if element.evaluate("(el) => el.disabled || el.getAttribute('aria-disabled') === 'true'"):
            return self._apres_un_geste("Ce bouton est grisé : le toucher ne fait rien.")
        nom = decrit["nom"] if decrit else element.evaluate("(el) => (el.getAttribute('aria-label') || el.innerText || '').replace(/\\s+/g, ' ').trim()")
        try:
            element.tap()
        except Exception as erreur:
            message = str(erreur)
            if "intercepts pointer events" in message:
                raise RefusDuBanc(f"Quelque chose recouvre « {nom} » à l'écran : le doigt touche autre chose. "
                                  "Regarde une photo.") from None
            raise
        return self._apres_un_geste(f"Tu as touché « {nom} ».")

    def toucher_a(self, x, y):
        x, y = nombre(x, "x"), nombre(y, "y")
        self._dans_l_ecran(x, y)
        self.page.touchscreen.tap(x, y)
        return self._apres_un_geste(f"Tu as touché l'écran en ({x:g}, {y:g}).")

    def _dans_l_ecran(self, x, y):
        if not (0 <= x <= TELEPHONE["width"] and 0 <= y <= TELEPHONE["height"]):
            raise RefusDuBanc(f"Ce point est hors de l'écran, qui mesure {TELEPHONE['width']} × {TELEPHONE['height']} points.")

    def glisser(self, x1, y1, x2, y2):
        """Un doigt posé, qui glisse en une demi-seconde, puis se lève : de vrais événements tactiles."""
        x1, y1, x2, y2 = (nombre(v, n) for v, n in ((x1, "x1"), (y1, "y1"), (x2, "x2"), (y2, "y2")))
        self._dans_l_ecran(x1, y1)
        self._dans_l_ecran(x2, y2)
        session = self.contexte.new_cdp_session(self.page)
        try:
            session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x1, "y": y1}]})
            pas = 15
            for i in range(1, pas + 1):
                self.page.wait_for_timeout(30)
                point = {"x": x1 + (x2 - x1) * i / pas, "y": y1 + (y2 - y1) * i / pas}
                session.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [point]})
            session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        finally:
            session.detach()
        return self._apres_un_geste(f"Tu as glissé le doigt de ({x1:g}, {y1:g}) à ({x2:g}, {y2:g}).")

    def ecrire(self, numero, texte):
        element = self._element(numero)
        if element.evaluate("(el) => el.tagName === 'MATH-FIELD' || el.readOnly === true"):
            raise RefusDuBanc("Ce champ ne se remplit pas au clavier : utilise les touches que l'écran propose.")
        if element.evaluate("(el) => el.type === 'password'"):
            raise RefusDuBanc("Le banc n'écrit pas dans un champ de mot de passe.")
        element.fill(texte)
        return self._apres_un_geste(f"Tu as écrit « {texte} » dans le champ {numero}.")

    def taper(self, texte):
        self.page.keyboard.type(texte, delay=40)
        return self._apres_un_geste(f"Tu as tapé « {texte} ».")

    def touche(self, nom):
        self.page.keyboard.press(touche_clavier(nom))
        return self._apres_un_geste(f"Tu as appuyé sur la touche « {nom} ».")

    def regler(self, numero, valeur):
        element = self._element(numero)
        nombre(valeur, "La valeur")
        if element.evaluate("(el) => el.tagName === 'INPUT' && el.type === 'range'"):
            element.fill(str(valeur).replace(",", "."))
        else:
            raise RefusDuBanc("Ce n'est pas une glissière que le banc sait régler : fais glisser le doigt (« glisser »).")
        return self._apres_un_geste(f"Tu as réglé la glissière {numero} sur {valeur}.")

    def defiler(self, sens):
        if sens not in ("bas", "haut"):
            raise RefusDuBanc("defiler bas, ou defiler haut.")
        self.page.mouse.move(TELEPHONE["width"] / 2, TELEPHONE["height"] / 2)
        self.page.mouse.wheel(0, (1 if sens == "bas" else -1) * TELEPHONE["height"] / 2)
        return self._apres_un_geste(f"Tu as fait défiler vers le {sens}.")

    def photo(self, nom, entiere=False):
        CAPTURES.mkdir(exist_ok=True)
        fichier = CAPTURES / nom_de_photo(nom, [f.name for f in CAPTURES.glob("*.png")])
        # « css » : un pixel de la photo vaut un point de l'écran, comme pour « toucher-a ».
        self.page.screenshot(path=str(fichier), full_page=entiere, scale="css", animations="allow")
        return f"Photo : {fichier}  ({TELEPHONE['width']} points de large ; un pixel de la photo = un point de l'écran)"

    def attendre(self, secondes):
        secondes = min(max(nombre(secondes, "Le nombre de secondes"), 0), 30)
        self.page.wait_for_timeout(secondes * 1000)
        return self._apres_un_geste(f"Tu as attendu {secondes:g} s.")

    def retour(self):
        self.page.go_back()
        return self._apres_un_geste("Tu es revenu à la page d'avant.")

    def accueil(self):
        self.page.goto(self.adresse + "/")
        return self._apres_un_geste("Tu es revenu à l'accueil du site.")

    # -- Pour le bâtisseur ----------------------------------------------------------------------
    def etat(self):
        connecte = "il faut un code" if self.attend_un_code else ("non connecté" if self._sur_la_connexion() else "connecté")
        return f"Banc ouvert sur {self.adresse}, compte « {COMPTE} » : {connecte}.\nPage : {self.page.url}"

    def vider(self):
        """Efface la mémoire du jeu sur cet appareil (stockage local…), garde les cookies (l'appareil, la session)."""
        session = self.contexte.new_cdp_session(self.page)
        try:
            origine = "{0.scheme}://{0.netloc}".format(urlsplit(self.adresse))
            session.send("Storage.clearDataForOrigin", {
                "origin": origine,
                "storageTypes": "local_storage,session_storage,indexeddb,cache_storage,service_workers,file_systems"})
        finally:
            session.detach()
        self.page.goto(self.adresse + "/")
        return "La mémoire du jeu sur cet appareil est effacée ; l'appareil reste de confiance.\n" + self.etat()

    def executer(self, commande, arguments):
        """Fait la commande ; rend le texte à imprimer chez le client."""
        if commande == "etat":
            return self.etat()
        if commande == "code":
            return self.donner_un_code(arguments[0])
        if commande == "vider":
            return self.vider()
        if commande in ("photo", "photo-entiere"):
            return self.photo(arguments[0] if arguments else "", entiere=(commande == "photo-entiere"))
        reconnexion = self._garder_la_session()
        if commande == "lire":
            return reconnexion + self.lire()
        gestes = {"toucher": self.toucher, "toucher-a": self.toucher_a, "glisser": self.glisser, "ecrire": self.ecrire,
                  "taper": self.taper, "touche": self.touche, "regler": self.regler, "defiler": self.defiler,
                  "attendre": self.attendre, "retour": self.retour, "accueil": self.accueil}
        return reconnexion + gestes[commande](*arguments)

    def fermer(self):
        self.contexte.close()


def noter_au_journal(commande, arguments, ok, texte, page):
    """Une ligne par commande dans .banc/journal.txt (un code d'autorisation n'y est jamais écrit)."""
    montres = ["******"] if commande == "code" else arguments
    premiere = (texte.splitlines() or [""])[0][:160]
    with open(JOURNAL, "a", encoding="utf-8") as journal:
        journal.write(f"{datetime.now().isoformat(timespec='seconds')}\t{commande} {json.dumps(montres, ensure_ascii=False)}"
                      f"\t{'ok' if ok else 'REFUS'}\t{premiere}\t{page}\n")


def servir():
    """Le serveur du banc : ouvre Chrome, se connecte, puis répond aux commandes une par une."""
    mot_de_passe = sys.stdin.readline().rstrip("\n")      # par le tube que « ouvrir » a ouvert
    sys.stdin.close()
    if not mot_de_passe:
        sys.exit("Il manque le mot de passe : le banc s'ouvre par « python3 banc.py ouvrir ».")
    adresse = adresse_du_site()
    os.umask(0o077)                     # tout ce que le serveur crée n'est lisible que par lui
    PRIVE.mkdir(mode=0o700, exist_ok=True)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        banc = Banc(p, adresse, mot_de_passe)
        del mot_de_passe
        try:
            etat = banc.connecter()
        except RefusDuBanc as refus:
            banc.fermer()
            sys.exit(str(refus))
        print(f"{datetime.now().isoformat(timespec='seconds')} banc ouvert sur {adresse} : {etat}", flush=True)
        if PRISE.exists():
            PRISE.unlink()
        jeton = None
        if PRISE_EN_FICHIER:
            prise = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
            prise.bind(str(PRISE))
            os.chmod(PRISE, 0o600)
            prise.listen(4)
        else:
            # Windows : un port de cet ordinateur, tiré par le système (port 0), et un jeton.
            # Le fichier n'est écrit qu'une fois la prise à l'écoute : « ouvrir » l'attend.
            prise = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            prise.bind(("127.0.0.1", 0))
            prise.listen(4)
            jeton = secrets.token_hex(16)
            PRISE.write_text(json.dumps({"port": prise.getsockname()[1], "jeton": jeton}), encoding="utf-8")
        try:
            while True:
                connexion, _ = prise.accept()
                with connexion:
                    connexion.settimeout(10)
                    recu = b""
                    while not recu.endswith(b"\n"):
                        morceau = connexion.recv(65536)
                        if not morceau:
                            break
                        recu += morceau
                    demande = {}
                    try:
                        lu = json.loads(recu.decode("utf-8"))
                        if not isinstance(lu, dict) or not isinstance(lu.get("arguments", []), list):
                            raise RefusDuBanc("Demande illisible.")
                        # Sous Windows, n'importe quel programme de l'ordinateur peut frapper au
                        # port : seul celui qui a lu le jeton dans .banc/ est écouté.
                        if jeton is not None and not secrets.compare_digest(str(lu.get("jeton", "")), jeton):
                            raise RefusDuBanc("Demande refusée : ce n'est pas le banc qui parle.")
                        demande = lu
                        commande, arguments = demande["commande"], list(demande.get("arguments", []))
                        if commande not in COMMANDES or commande == "ouvrir":
                            raise RefusDuBanc(f"Commande inconnue : « {commande} ».")
                        if commande == "fermer":
                            connexion.sendall((json.dumps({"ok": True, "texte": "Le banc est fermé."}) + "\n").encode("utf-8"))
                            noter_au_journal(commande, arguments, True, "fermé", banc.page.url)
                            break
                        texte = banc.executer(commande, arguments) + banc._rendre_les_alertes()
                        ok = True
                    except RefusDuBanc as refus:
                        ok, texte = False, str(refus) + banc._rendre_les_alertes()
                    except Exception as erreur:   # un geste que Chrome n'a pas pu faire : on le dit, et on continue
                        premiere = (str(erreur).splitlines() or [""])[0]
                        if "Timeout" in type(erreur).__name__ or "Timeout" in premiere:
                            texte = "L'écran n'a pas répondu à temps (" + premiere[:200] + ")."
                        else:
                            texte = "Le banc a trébuché : " + type(erreur).__name__ + " : " + premiere[:300]
                        ok, texte = False, texte + banc._rendre_les_alertes()
                    try:
                        connexion.sendall((json.dumps({"ok": ok, "texte": texte}, ensure_ascii=False) + "\n").encode("utf-8"))
                    except OSError:
                        pass                       # le client est parti avant la réponse
                    noter_au_journal(demande.get("commande", "?"), demande.get("arguments", []), ok, texte, banc.page.url)
        finally:
            prise.close()
            if PRISE.exists():
                PRISE.unlink()
            banc.fermer()


if __name__ == "__main__":
    if sys.argv[1:] == ["--serveur"]:
        servir()
    else:
        sys.exit(principal(sys.argv[1:]))
