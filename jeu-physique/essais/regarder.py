# -*- coding: utf-8 -*-
"""
REGARDER UNE PAGE DU JEU
========================
Ouvre une page (une carte, une étape, un atelier, une page de l'appli) dans Chrome, à la
taille d'un téléphone, et en range une photo dans essais/captures/. C'est l'outil qui donne
des yeux à Claude Code sur le PC : il fabrique, il photographie, il regarde, il corrige.
(Tranche U0 de USINE-A-CONTENU.md, 16 décembre 2026.)

MODE D'EMPLOI, depuis le dossier essais :
    python regarder.py "#ocean-ile-boite"                  une page du jeu, par la fin de son adresse
    python regarder.py "#boite1" --nom boite1-scene        une étape, avec un nom pour la photo
    python regarder.py http://localhost:3000/connexion     une adresse complète (l'appli locale)
    python regarder.py "#ocean-ile-boite" --gagnees boite1 --toucher "button.case[data-etape=boite1]" --toucher "dialog.couche button.retourner"
                                                           une carte gagnée, ouverte (recto) puis retournée (verso)

QUEL SERVEUR ? Pour une adresse qui commence par « # », « ? » ou « / », le script parle au
serveur de développement (« npm run dev », port 5173) s'il est allumé. Sinon il lance lui-même
le jeu assemblé (port 4174, « npm run build » d'abord) et l'arrête à la fin, comme les scripts
« jouer_….py ». Une adresse complète (http://…) est ouverte telle quelle.

LES OPTIONS
    --nom NOM            le nom de la photo (sans « .png ») ; sinon il est tiré de l'adresse
    --taille 390x844     la taille de l'écran, en points (par défaut un téléphone)
    --entiere            la page entière, pas seulement ce que montre l'écran
    --attente 1500       le temps laissé à la page avant chaque photo, en millisecondes
    --gagnees a,b        les étapes déjà traversées par le joueur (leurs cartes sont gagnées)
    --toucher SELECTEUR  touche un élément, puis reprend une photo (« -2 », « -3 »…) ;
                         l'option se répète, les gestes se font dans l'ordre
    --sombre             le thème sombre du système
    --jours 1            fait passer des jours avant la photo (l'horloge du navigateur avance) :
                         une carte gagnée aujourd'hui est à réviser demain (REVISION.md)

LA RÉVISION, ses quatre écrans (l'entrée, le recto, le verso, la suite) :
    python regarder.py "#reviser" --gagnees boite1 --jours 1 --nom revision --toucher "section.du-jour button" --toucher "text=Retourner" --toucher "text=Je savais"

Le script imprime le chemin de chaque photo, et les erreurs que la page a signalées.
Les photos se refabriquent : Git ignore le dossier essais/captures/.
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

from commun import ESSAIS, ADRESSE, ADRESSE_DE_DEVELOPPEMENT, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

CAPTURES = ESSAIS / "captures"                  # …/jeu-physique/essais/captures
CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js


# Dit si un serveur répond à cette adresse (une page introuvable compte : il y a quelqu'un).
def repond(adresse):
    try:
        urllib.request.urlopen(adresse, timeout=1).close()
        return True
    except urllib.error.HTTPError:
        return True
    except Exception:
        return False


# Fabrique un nom de fichier à partir d'une adresse : « #ocean-ile-boite » → « ocean-ile-boite ».
def nom_depuis(adresse):
    morceaux = urlsplit(adresse)
    brut = (morceaux.path.strip("/") + "-" + morceaux.query + "-" + morceaux.fragment) if adresse.startswith("http") else adresse
    propre = re.sub(r"[^a-zA-Z0-9]+", "-", brut).strip("-")
    return propre or "accueil"


def principal():
    lecteur = argparse.ArgumentParser(description="Photographie une page du jeu dans essais/captures/.")
    lecteur.add_argument("adresse", help="« #ocean-ile-boite », « #boite1 », ou une adresse complète")
    lecteur.add_argument("--nom", default=None)
    lecteur.add_argument("--taille", default="390x844")
    lecteur.add_argument("--entiere", action="store_true")
    lecteur.add_argument("--attente", type=int, default=1500)
    lecteur.add_argument("--gagnees", default="")
    lecteur.add_argument("--toucher", action="append", default=[])
    lecteur.add_argument("--sombre", action="store_true")
    lecteur.add_argument("--jours", type=int, default=0)
    opts = lecteur.parse_args()

    largeur, hauteur = (int(n) for n in opts.taille.lower().split("x"))
    nom = opts.nom or nom_depuis(opts.adresse)
    os.makedirs(CAPTURES, exist_ok=True)

    # ---- Quel serveur ? -------------------------------------------------------------------
    serveur = None                                     # celui qu'on aura lancé nous-mêmes, ou rien
    if opts.adresse.startswith("http"):
        complete = opts.adresse
    else:
        if repond(ADRESSE_DE_DEVELOPPEMENT):
            base = ADRESSE_DE_DEVELOPPEMENT
            print("Serveur de développement (5173).")
        else:
            serveur = lancer_le_serveur()
            base = ADRESSE
            print("Jeu assemblé (4174), lancé pour la photo.")
        complete = base + opts.adresse.lstrip("/")
    morceaux = urlsplit(complete)
    origine = morceaux.scheme + "://" + morceaux.netloc + "/"

    photos, erreurs = [], []
    try:
        with sync_playwright() as p:
            nav = ouvrir_le_navigateur(p)
            # device_scale_factor=2 : une photo deux fois plus fine, comme sur un vrai téléphone.
            contexte = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2,
                                       has_touch=True, color_scheme="dark" if opts.sombre else "light")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE : " + str(e)[:300]))
            # Un fichier introuvable : la console ne dit pas lequel, la réponse du serveur si.
            # (Le navigateur réclame de lui-même « favicon.ico », que le jeu n'a pas : on l'écarte.)
            page.on("console", lambda m: erreurs.append("CONSOLE : " + m.text[:300])
                    if m.type == "error" and "Failed to load resource" not in m.text else None)
            page.on("response", lambda r: erreurs.append("INTROUVABLE (" + str(r.status) + ") : " + r.url)
                    if r.status >= 400 and "favicon" not in r.url else None)

            # L'horloge du navigateur, pour pouvoir la faire avancer (voir « --jours », plus bas).
            if opts.jours > 0:
                page.clock.install()

            # Les étapes déjà traversées s'écrivent dans le carnet du navigateur AVANT d'ouvrir
            # la page : le jeu ne lit son carnet qu'au chargement.
            traversees = [e.strip() for e in opts.gagnees.split(",") if e.strip()]
            if traversees:
                page.goto(origine)
                page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                              [CLE_DU_CARNET, json.dumps({"traverses": traversees, "dernier": traversees[-1]})])

            # L'adresse après « # » n'est lue qu'au chargement : on ouvre, puis on recharge.
            page.goto(complete)
            # « --jours 1 » : la page a été ouverte aujourd'hui (les étapes de « --gagnees » sont
            # entrées dans le journal du jeu, datées d'aujourd'hui) ; on fait passer les jours,
            # et c'est la page du lendemain qu'on photographie.
            if opts.jours > 0:
                page.reload()               # le jeu relit son carnet : les étapes entrent dans le journal
                page.wait_for_timeout(500)
                page.clock.fast_forward(opts.jours * 24 * 3600 * 1000)
            page.reload()
            page.wait_for_timeout(opts.attente)

            def photographier(suffixe):
                chemin = CAPTURES / (nom + suffixe + ".png")
                page.screenshot(path=str(chemin), full_page=opts.entiere)
                photos.append(chemin)
                print("Photo :", chemin)

            photographier("")
            for rang, selecteur in enumerate(opts.toucher, 2):
                page.locator(selecteur).first.click()
                page.wait_for_timeout(opts.attente)
                photographier("-" + str(rang))
            nav.close()
    finally:
        if serveur is not None:
            arreter_le_serveur(serveur)

    print("ERREURS :", erreurs if erreurs else "aucune")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
