# -*- coding: utf-8 -*-
"""
ESSAI DE LA CARTE DE L'ACCUEIL
==============================
MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python jouer_carte.py
Le script ouvre le jeu dans Chrome, à la taille d'un téléphone puis d'un écran large,
et imprime True ou False à chaque vérification. Un False désigne ce qui a changé.
Les photos d'écran vont dans essais/vues/ (carte-*.png).

COMMENT LIRE LE SCRIPT
    - etape("Le lustre de Pise") : le bouton invisible posé sur une étape de la carte.
      On le retrouve par ce que lirait un lecteur d'écran : « Le lustre de Pise, en vue ».
    - texte() : tout ce qui est écrit à l'écran.
    - memoire(...) : écrit un parcours dans le carnet du navigateur, comme si le joueur
      avait déjà traversé des épisodes, puis recharge la page.
"""
import json

from playwright.sync_api import sync_playwright

from commun import ADRESSE, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js

srv = lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_page(viewport={"width": 384, "height": 750})
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:300]) if m.type == "error" and "favicon" not in m.text and "404" not in m.text else None)

        def texte():
            return page.inner_text("body")

        def etape(titre):
            return page.locator("button.etape[aria-label^=\"" + titre + ",\"]")

        def memoire(traverses, dernier):
            page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                          [CLE_DU_CARNET, json.dumps({"traverses": traverses, "dernier": dernier})])
            page.reload()
            page.wait_for_timeout(900)

        def photo(nom, entiere=False):
            page.screenshot(path=f"{VUES}/carte-{nom}.png", full_page=entiere)

        # ---------------------------------------------------------------- 1. tout début
        page.goto(ADRESSE)
        page.wait_for_timeout(1500)
        print("== 1. Le tout début, sur un téléphone")
        print("  27 étapes sur la carte :", page.locator("button.etape").count() == 27)
        print("  la fiche montre le premier épisode :", "Le message codé" in texte())
        print("  il est ouvert, bouton « Jouer » :", page.locator("section.fiche button.bouton-principal").inner_text() == "Jouer")
        print("  aucun épisode traversé :", page.locator("button.etape[aria-label$='traversé']").count() == 0)
        print("  quatre épisodes ouverts (le premier de chaque île) :", page.locator("button.etape[aria-label$='ouvert']").count() == 4)
        largeur_page = page.evaluate("document.documentElement.scrollWidth")
        print("  la page ne dépasse pas en largeur :", largeur_page <= 384, largeur_page)
        photo("1-debut")
        photo("1-debut-entiere", entiere=True)

        # ---------------------------------------------------------------- 2. une étape grise
        print("== 2. Toucher une étape en vue")
        etape("Le lustre de Pise").click()
        page.wait_for_timeout(200)
        t = texte()
        print("  la fiche change :", "Le lustre de Pise" in t and "en vue" in t)
        print("  elle dit ce qui manque :", "Tu n'as pas encore traversé « Le message codé »" in t)
        print("  on peut l'essayer quand même :", page.locator("section.fiche button.bouton-principal").inner_text() == "Essayer quand même")
        print("  ses trois liens sont annoncés :", "3 liens à allumer" in t)
        print("  trois arcs gris partent de l'étape :", page.locator("svg.dessus path.lien").count() == 3 and page.locator("svg.dessus path.lien.allume").count() == 0)
        photo("2-etape-en-vue")

        # ---------------------------------------------------------------- 3. un parcours
        print("== 3. Avec six épisodes traversés")
        memoire(["ep1", "ep2", "ep3a", "m1", "m2", "c1"], "ep4")
        t = texte()
        print("  six étapes traversées :", page.locator("button.etape[aria-label$='traversé']").count() == 6)
        print("  la fiche s'ouvre sur le dernier épisode :", "Les lunes de Jupiter" in t)
        haut = page.evaluate("window.scrollY")
        print("  la carte a défilé jusqu'à lui :", haut > 300, haut)
        boite = etape("Les lunes de Jupiter").bounding_box()
        print("  il est visible à l'écran :", boite is not None and 0 < boite["y"] < 560, boite and round(boite["y"]))
        photo("3-parcours")
        etape("L'ombre de la pyramide").scroll_into_view_if_needed()
        etape("L'ombre de la pyramide").click()
        page.wait_for_timeout(200)
        t = texte()
        print("  M2 : deux liens allumés, un à allumer :", "2 liens allumés, 1 à allumer" in t)
        page.locator("details.liens summary").click()
        page.wait_for_timeout(200)
        t = texte()
        print("  la phrase d'un lien allumé :", "« Le message codé » : Force et allongement" in t)
        print("  un lien éteint ne dit que le titre :", "À allumer avec « La lumière fait des franges »" in t and "longueur d'onde" not in t)
        print("  deux arcs dorés, un gris :", page.locator("svg.dessus path.lien.allume").count() == 2 and page.locator("svg.dessus path.lien").count() == 3)
        photo("3-liens-de-m2")
        photo("3-parcours-entiere", entiere=True)

        # ---------------------------------------------------------------- 4. jouer, revenir
        print("== 4. Lancer un épisode et revenir")
        etape("Les lunes de Jupiter").scroll_into_view_if_needed()
        etape("Les lunes de Jupiter").click()
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_timeout(500)
        print("  l'épisode s'ouvre :", page.locator("button.etape").count() == 0 and page.locator("button.accueil").count() == 1)
        page.locator("button.accueil").click()
        page.wait_for_timeout(600)
        print("  retour sur la carte :", page.locator("button.etape").count() == 27)
        print("  quitter en route ne compte pas comme traversé :", page.locator("button.etape[aria-label='Les lunes de Jupiter, ouvert']").count() == 1)

        # ---------------------------------------------------------------- 5. arriver à la porte
        print("== 5. Arriver à la porte d'un épisode")
        page.goto(ADRESSE + "#ep4-porte")
        page.reload()
        page.wait_for_timeout(1200)
        carnet = json.loads(page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_CARNET))
        print("  le carnet retient l'épisode :", "ep4" in carnet["traverses"], carnet["traverses"])
        page.goto(ADRESSE)
        page.reload()
        page.wait_for_timeout(900)
        print("  la carte le montre traversé :", page.locator("button.etape[aria-label='Les lunes de Jupiter, traversé']").count() == 1)
        print("  l'épisode suivant s'ouvre :", page.locator("button.etape[aria-label='Les deux jauges, ouvert']").count() == 1)

        # ---------------------------------------------------------------- 6. la liste
        print("== 6. La liste en colonne")
        page.locator("header.barre button", has_text="Liste").click()
        page.wait_for_timeout(300)
        t = texte()
        # 27 épisodes, plus quatre cartes rangées sous « À l'essai » : les stations A1, A2 et B3
        # du parcours analytique, et l'atelier des formules du Chimiodex.
        print("  27 cartes d'épisode, plus quatre à l'essai :", page.locator("button.carte").count() == 31)
        # La ligne du numéro est écrite en capitales par la feuille de style : on compare en minuscules.
        print("  elle dit ce qui est traversé :", t.lower().count("· traversé") == 7)
        print("  elle dit ce que l'appareil retient :", "7 sur 27" in t)
        page.locator("button", has_text="Effacer le parcours").click()
        page.locator("button", has_text="Oui, effacer").click()
        page.wait_for_timeout(200)
        print("  tout est effacé :", "0 sur 27" in texte() and json.loads(page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_CARNET))["traverses"] == [])
        page.locator("button", has_text="La carte").click()
        page.wait_for_timeout(400)
        print("  retour à la carte, redevenue grise :", page.locator("button.etape").count() == 27 and page.locator("button.etape[aria-label$='traversé']").count() == 0)

        # ---------------------------------------------------------------- 7. écran large
        print("== 7. Sur un écran large")
        page.set_viewport_size({"width": 1280, "height": 800})
        memoire(["ep1", "ep2", "ep3a", "m1", "m2", "c1"], "ep4")
        print("  mise en page « paysage » :", page.locator("div.ecran-carte.paysage").count() == 1)
        carte = page.locator("div.mer").bounding_box()
        fiche = page.locator("section.fiche").bounding_box()
        print("  la carte à gauche, la fiche à droite :", carte["x"] < 5 and fiche["x"] > carte["x"] + carte["width"] - 5, round(carte["width"]), round(fiche["x"]))
        print("  la carte tient dans la hauteur de la fenêtre :", carte["y"] + carte["height"] <= 800, round(carte["y"] + carte["height"]))
        print("  27 étapes :", page.locator("button.etape").count() == 27)
        print("  la légende est là :", "une lanterne par lien avec une autre île" in texte())
        photo("7-ecran-large")
        etape("L'ombre de la pyramide").click()
        page.wait_for_timeout(200)
        print("  les liens sont dépliés d'emblée :", "« Le message codé » : Force et allongement" in texte())
        page.evaluate("window.scrollTo(0, 0)")      # on remonte en haut de la page avant la photo
        photo("7-ecran-large-liens")
        # Un épisode, lui, reste dans la colonne du téléphone.
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_timeout(500)
        largeur_app = page.evaluate("document.getElementById('app').getBoundingClientRect().width")
        print("  un épisode reste dans la colonne du téléphone :", largeur_app < 500, round(largeur_app))

        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
