# -*- coding: utf-8 -*-
"""
ESSAI DE « MON ALBUM »
======================
Le troisième lieu du bas d'« Aujourd'hui » (19 décembre 2026, V2-C ; PROCHAINE-TRANCHE.md du 19/12) :
toutes les cartes gagnées, île par île (src/album/album.js et src/album/MonAlbum.svelte).

MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build      (le banc sert dist/ tel quel : rebâtir d'abord)
    2. Dans le dossier essais       :  py -3.12 mon-album.py
    Avec le serveur de développement déjà allumé (« npm run dev ») :  py -3.12 mon-album.py --dev
Le script imprime True ou False à chaque vérification ; un False désigne ce qui a changé. Les photos vont
dans essais/captures/ (mon-album-*.png), que git ignore.

CE QUE LE SCRIPT JOUE
    1. un carnet qui a gagné des cartes sur DEUX îles : trois anciennes cartes des parts du gâteau
       (parts1 à parts3) et trois briques de la boîte noire (boite1, boite5, boite6) ;
       « #mon-album » : le titre, la ligne de bilan, deux sections dans l'ordre du catalogue, les cartes
       et les briques gagnées, aucune rangée sans brique gagnée ;
    2. une carte ouverte en grand (une ancienne carte, puis une brique), et refermée ;
    3. le même album sur un écran d'ordinateur ;
    4. depuis « Aujourd'hui » : le bouton « Mon album » y mène, « ← Aujourd'hui » en revient ;
    5. un carnet vide : le mot de l'album vide, sans bouton qui pousse.
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from commun import ADRESSE, ADRESSE_DE_DEVELOPPEMENT, ESSAIS, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

DEV = "--dev" in sys.argv[1:]
BASE = ADRESSE_DE_DEVELOPPEMENT if DEV else ADRESSE
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
GAGNEES = ["parts1", "parts2", "parts3", "boite1", "boite5", "boite6"]

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

srv = None if DEV else lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True,
                                   timezone_id="Europe/Paris", locale="fr-FR")
        page = contexte.new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        page.clock.install(time="2026-12-19T10:00:00")

        def texte():
            return " ".join(page.inner_text("body").split())

        # « À lire » (26/12/2026, V3) : ses îles portent leur pastille, dont le « % » de « La même recette ». Le jeu
        # ouvert seul montre les cartes en relecture ; un enfant ne voit rien tant qu'aucune n'est validée.
        def sans_a_lire():
            return page.evaluate("() => { const c = document.querySelector('.album').cloneNode(true); c.querySelector('.a-lire')?.remove(); return c.textContent; }")

        def photo(nom):
            page.screenshot(path=str(CAPTURES / ("mon-album-" + nom + ".png")), full_page=True)

        def poser_le_carnet(traverses):
            page.goto(BASE)
            # Tout le stockage d'abord : le journal du jeu garde aussi les étapes traversées.
            page.evaluate("() => window.localStorage.clear()")
            page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                          [CLE_DU_CARNET, json.dumps({"traverses": traverses, "dernier": traverses[-1] if traverses else None})])

        def ouvrir_l_album():
            page.goto(BASE + "#mon-album")
            page.reload()
            page.wait_for_selector(".album h1", timeout=30000 if DEV else 8000)

        # ------------------------------------------------------------ 1. deux îles
        print("1. UN ALBUM SUR DEUX ÎLES")
        poser_le_carnet(GAGNEES)
        ouvrir_l_album()
        verifier("le titre", page.locator(".album h1").inner_text() == "Mon album")
        bilan = page.locator(".bilan").inner_text() if page.locator(".bilan").count() else ""
        verifier("la ligne de bilan", " ".join(bilan.split()) == "Tu as gagné 6 cartes, sur 2 îles.", bilan)
        verifier("ni pourcentage ni barre", "%" not in sans_a_lire() and page.locator("progress, [role=progressbar]").count() == 0)
        ids = page.eval_on_selector_all("section.ile", "els => els.map(e => e.getAttribute('aria-labelledby'))")
        verifier("deux sections, dans l'ordre du catalogue", ids == ["ile-parts", "ile-boite"], ids)
        comptes = page.eval_on_selector_all("section.ile .compte", "els => els.map(e => e.textContent.trim())")
        verifier("les comptes n / m", comptes == ["3 / 10", "3 / 9"], comptes)
        grille = page.eval_on_selector_all("section.ile .cartes button.case", "els => els.map(e => e.dataset.etape)")
        verifier("les trois anciennes cartes gagnées, et elles seules", grille == ["parts1", "parts2", "parts3"], grille)
        rangees = page.eval_on_selector_all("section.ile .rangee", "els => els.map(e => e.dataset.rangee)")
        verifier("les rangées à brique gagnée, et elles seules", len(rangees) == 2 and "boite9" not in rangees, rangees)
        gagnees = page.eval_on_selector_all("section.ile .rangee [data-etat=gagnee]", "els => [...new Set(els.map(e => e.dataset.etape))]")
        verifier("des briques gagnées visibles", set(gagnees) >= {"boite1", "boite6"}, gagnees)
        # Le temps aux dessins d'arriver (figures.js est chargé après la page).
        page.wait_for_function("() => document.querySelectorAll('section.ile svg').length > 6", timeout=8000)
        photo("1-telephone")

        # ------------------------------------------------------------ 2. une carte en grand
        print("2. UNE CARTE EN GRAND")
        page.click("section.ile .cartes button.case[data-etape=parts2]")
        page.wait_for_selector("dialog.couche[open]")
        verifier("la carte s'ouvre en grand", page.locator("dialog.couche[open] h2").count() == 1, page.locator("dialog.couche h2").inner_text())
        photo("2-carte-en-grand")
        page.click("dialog.couche .fermer")
        page.wait_for_function("() => !document.querySelector('dialog.couche').open")
        verifier("et se referme", not page.evaluate("document.querySelector('dialog.couche').open"))
        page.click(".rangee button.case[data-etape=boite1]")
        page.wait_for_selector("dialog.couche[open]")
        verifier("une brique s'ouvre en grand, ses tenons à toucher", page.locator("dialog.couche[open] .brique-qui-glisse[data-brique-courante]").count() == 1)
        photo("3-brique-en-grand")
        page.keyboard.press("Escape")
        page.wait_for_function("() => !document.querySelector('dialog.couche').open")
        verifier("la touche Échap la referme", True)

        # ------------------------------------------------------------ 3. sur un ordinateur
        print("3. SUR UN ORDINATEUR")
        page.set_viewport_size({"width": 1280, "height": 900})
        page.wait_for_timeout(300)
        largeur = page.evaluate("document.querySelector('.album').getBoundingClientRect().width")
        verifier("l'album tient dans sa colonne", largeur <= 620, largeur)
        photo("4-ordinateur")
        page.set_viewport_size({"width": 390, "height": 844})

        # ------------------------------------------------------------ 4. depuis « Aujourd'hui »
        print("4. DEPUIS « AUJOURD'HUI »")
        page.goto(BASE + "#aujourd-hui-2nde")
        page.reload()
        page.wait_for_selector(".aujourdhui h1")
        page.click("nav.lieux button:has-text('Mon album')")
        page.wait_for_selector(".album h1")
        verifier("« Mon album » ouvre l'album unifié (plus l'océan)", page.locator("section.ile").count() == 2)
        page.click(".album .retour")
        page.wait_for_selector(".aujourdhui h1")
        verifier("« ← Aujourd'hui » y ramène", page.locator(".aujourdhui h1").inner_text() == "Ta séance")
        verifier("« Revenir à l'ancien accueil » est toujours là (J11)", page.locator(".ancien button").count() == 1)

        # ------------------------------------------------------------ 5. l'album vide
        print("5. L'ALBUM VIDE")
        poser_le_carnet([])
        ouvrir_l_album()
        verifier("le mot de l'album vide", "Ton album est vide pour l'instant. Gagne ta première carte, et elle viendra s'y poser." in texte())
        verifier("pas de section, pas de bilan", page.locator("section.ile").count() == 0 and page.locator(".bilan").count() == 0)
        verifier("pas de bouton qui pousse (seulement le retour)", page.locator(".album button:not(.a-lire button)").count() == 1)
        photo("5-vide")

        verifier("aucune erreur dans la page", erreurs == [], erreurs)
        nav.close()
finally:
    if srv is not None:
        arreter_le_serveur(srv)

print()
print("TOUT EST VRAI" if not rates else "À REVOIR : " + " ; ".join(rates))
sys.exit(1 if rates else 0)
