# -*- coding: utf-8 -*-
"""
ESSAI DU TABLEAU DE BORD DU PARENT
==================================
La page du parent (olympiade/prive/parent.html), en tête de l'onglet de chaque enfant : sa semaine
en trois chiffres, où il en est, ce qu'il a croisé en construction (19 décembre 2026, V2-F ; calculs
dans olympiade/client/js/tableau-de-bord.js).

MODE D'EMPLOI, depuis le dossier essais :   py -3.12 tableau_de_bord.py
Le script lance serveur_tableau_de_bord.mjs (des données JETABLES dans un dossier temporaire, un
parent d'essai et deux élèves fictifs, sur http://127.0.0.1:3998), entre comme parent, et imprime
True ou False à chaque vérification. Photos dans essais/captures/ (tableau-de-bord-*.png).
"""
import os
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

from playwright.sync_api import sync_playwright

from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3998/"
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
MDP = secrets.token_urlsafe(12)          # jetable, comme les données
DONNEES = tempfile.mkdtemp(prefix="tableau-de-bord-")

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

serveur = subprocess.Popen(["node", str(ESSAIS / "serveur_tableau_de_bord.mjs"), DONNEES], env={**os.environ, "MDP_ESSAI": MDP},
                           stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
try:
    for _ in range(60):
        try:
            urllib.request.urlopen(ADRESSE + "connexion", timeout=1).close()
            break
        except Exception:
            time.sleep(0.25)
    else:
        sys.exit("Le serveur d'essai ne répond pas : " + (serveur.stderr.read().decode("utf-8", "replace") if serveur.poll() is not None else ""))

    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, timezone_id="Europe/Paris", locale="fr-FR")
        page = contexte.new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        page.clock.install(time="2026-12-19T15:00:00")

        def photo(nom):
            page.screenshot(path=str(CAPTURES / ("tableau-de-bord-" + nom + ".png")), full_page=True)

        def texte(selecteur):
            return " ".join(page.inner_text(selecteur).split())

        print("1. ENTRER COMME PARENT")
        page.goto(ADRESSE + "connexion")
        page.fill("input[name=identifiant]", "parent-essai")
        page.fill("input[name=motDePasse]", MDP)
        page.click("#formulaire button[type=submit]")
        page.wait_for_url("**/parent")
        page.wait_for_selector("#tableau:not([hidden]) #tableau-chiffres li")

        print("2. LA SEMAINE D'ALIX")
        verifier("le titre", texte("#tableau-titre") == "La semaine de alix", texte("#tableau-titre"))
        verifier("depuis lundi 14 décembre", texte("#tableau-depuis") == "Depuis lundi 14 décembre.", texte("#tableau-depuis"))
        chiffres = page.eval_on_selector_all("#tableau-chiffres li", "els => els.map(e => e.dataset.cle + '=' + e.querySelector('strong').textContent + ' ' + e.querySelector('span').textContent)")
        verifier("les trois chiffres", chiffres == ["etapes=3 étapes découvertes", "revisions=1 carte revue", "exercices=14 exercices"], chiffres)
        semaine = texte("#tableau-semaine")
        # 4 cartes : parts3, air1 et boite1 (l'océan), et la parenthèse DIST validée dans l'appli ; 14 réponses
        # de 45 s font 10 min 30, arrondies à 11 ; 5 cartes dues (les cinq étapes à carte traversées).
        verifier("la ligne de la semaine (cartes, temps, série, révisions dues)", semaine == "4 cartes gagnées · 11 min à répondre aux exercices · 1 série de l’Olympiade · 5 cartes à revoir aujourd’hui.", semaine)
        etapes = page.eval_on_selector_all("#tableau-etapes li", "els => els.map(e => e.textContent)")
        verifier("les étapes découvertes, par leur titre et leur île", len(etapes) == 3 and all(e.startswith("Découverte : « ") and e.count(" ") >= 2 for e in etapes) and "parts3" not in " ".join(etapes), etapes)
        iles = page.eval_on_selector_all("#tableau-iles li", "els => els.map(e => e.textContent)")
        verifier("où il en est : trois îles, la plus récente d'abord", len(iles) == 3 and "boîte noire" in iles[0] and "sur" in iles[0], iles)
        verifier("les compétences à revoir", texte("#tableau-fragiles").startswith("Aucune compétence à revoir") or texte("#tableau-fragiles").startswith("À revoir"), texte("#tableau-fragiles"))
        construction = page.eval_on_selector_all("#tableau-construction li", "els => els.map(e => e.textContent)")
        verifier("croisé en construction : air5 d'abord, deux jours", len(construction) == 2 and "touchée 2 jours" in construction[0] and "air" not in construction[0].split("»")[0].lower(), construction)
        verifier("« Voir l'écran de alix »", page.locator("#voir-ecran").inner_text() == "Voir l’écran de alix")
        verifier("l'inventaire est replié dessous", page.evaluate("!document.getElementById('inventaire').open") and texte("#inventaire-titre") == "Tout le détail de alix")
        verifier("pas de pourcentage dans le tableau", "%" not in texte("#tableau"))
        photo("1-alix-telephone")

        page.click("#inventaire-titre")
        verifier("l'inventaire s'ouvre et montre l'ancien suivi", page.locator("#resume").is_visible() and page.locator("#jeu-sciences").is_visible())
        verifier("le fait « en construction » a sa phrase dans le journal du jeu", "touchée, en construction" in texte("#jeu-faits"))
        photo("2-inventaire-ouvert")
        page.click("#inventaire-titre")

        print("3. SUR UN ORDINATEUR")
        page.set_viewport_size({"width": 1280, "height": 900})
        page.wait_for_timeout(200)
        photo("3-alix-ordinateur")
        page.set_viewport_size({"width": 390, "height": 844})

        print("4. NOA, QUI N'A RIEN FAIT")
        page.click("#onglets-eleves button:has-text('noa')")
        page.wait_for_function("document.getElementById('tableau-titre').textContent === 'La semaine de noa'")
        chiffres = page.eval_on_selector_all("#tableau-chiffres strong", "els => els.map(e => e.textContent)")
        verifier("trois zéros", chiffres == ["0", "0", "0"], chiffres)
        verifier("rien de neuf", texte("#tableau-semaine") == "Rien de neuf cette semaine pour l’instant.", texte("#tableau-semaine"))
        verifier("aucune île", texte("#tableau-iles") == "Aucune étape traversée pour l’instant.")
        verifier("rien en construction", texte("#tableau-construction") == "Rien pour l’instant.")
        photo("4-noa")

        print("5. EN SOMBRE")
        page.emulate_media(color_scheme="dark")
        page.click("#onglets-eleves button:has-text('alix')")
        page.wait_for_function("document.getElementById('tableau-titre').textContent === 'La semaine de alix'")
        photo("5-alix-sombre")

        verifier("aucune erreur dans la page", erreurs == [], erreurs)
        nav.close()
finally:
    serveur.terminate()
    try:
        serveur.wait(timeout=5)
    except subprocess.TimeoutExpired:
        serveur.kill()
    shutil.rmtree(DONNEES, ignore_errors=True)

print()
print("TOUT EST VRAI" if not rates else "À REVOIR : " + " ; ".join(rates))
sys.exit(1 if rates else 0)
