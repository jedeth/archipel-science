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
    - cartes(...) : écrit des cartes gagnées dans le Chimiodex du navigateur. Sur l'île
      « Le laboratoire », une étape est traversée quand le joueur possède sa carte.
"""
import json

from playwright.sync_api import sync_playwright

from commun import ADRESSE, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
CLE_DU_CHIMIODEX = "jeu-physique:chimiodex:v1"  # la même que dans src/lib/chimiodex-collection.js
# Les cinq cartes que tout joueur possède au départ.
DEPART = ["hydrogene-0", "oxygene-0", "carbone-0", "azote-0", "energie-chaleur"]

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

        def cartes(gagnees):
            page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                          [CLE_DU_CHIMIODEX, json.dumps({"cartes": DEPART + gagnees})])

        def photo(nom, entiere=False):
            page.screenshot(path=f"{VUES}/carte-{nom}.png", full_page=entiere)

        # ---------------------------------------------------------------- 1. tout début
        page.goto(ADRESSE)
        page.wait_for_timeout(1500)
        print("== 1. Le tout début, sur un téléphone")
        # 27 épisodes, les 18 étapes de l'île « Le laboratoire », les 11 de l'île « Les
        # parenthèses » et les 12 de l'île « Le poids de l'air ». Les parenthèses se jouent
        # dans l'appli de la famille : ce script ouvre le jeu seul, elles sont donc dessinées
        # sans pouvoir être jouées (voir jouer_parentheses.py). Sur l'île de l'air, une seule
        # étape se joue ; les onze autres sont « en construction » (voir carte/chantiers.js).
        print("  68 étapes sur la carte :", page.locator("button.etape").count() == 68)
        print("  la fiche montre le premier épisode :", "Le message codé" in texte())
        print("  il est ouvert, bouton « Jouer » :", page.locator("section.fiche button.bouton-principal").inner_text() == "Jouer")
        print("  aucun épisode traversé :", page.locator("button.etape[aria-label$='traversé']").count() == 0)
        print("  sept étapes ouvertes (la première de chaque île) :", page.locator("button.etape[aria-label$='ouvert']").count() == 7)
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
        print("  retour sur la carte :", page.locator("button.etape").count() == 68)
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
        # 27 épisodes, les 18 étapes du laboratoire et la première étape de l'île de l'air,
        # la carte qui ouvre l'album du Chimiodex, et trois cartes rangées sous « À l'essai » :
        # les stations A1, A2 et B3. Les onze étapes des parenthèses n'y sont pas : sans
        # l'appli de la famille, la liste nomme l'île, sans ses cartes, et ne compte pas ses
        # étapes. Les onze étapes en construction de l'île de l'air n'y sont pas non plus.
        # 51 depuis le 2 décembre au soir : les cinq étapes du primaire de « Les parts du gâteau ».
        print("  51 cartes d'étape, l'album, plus trois à l'essai :", page.locator("button.carte").count() == 55)
        # La ligne du numéro est écrite en capitales par la feuille de style : on compare en minuscules.
        print("  elle dit ce qui est traversé :", t.lower().count("· traversé") == 7)
        print("  elle dit ce que l'appareil retient :", "7 sur 51" in t)
        print("  elle nomme l'île des parenthèses, sans ses cartes :", "Cette île se joue dans l'appli de la famille." in t and "Le champ coupé en deux" not in t)
        page.locator("button", has_text="Effacer le parcours").click()
        page.locator("button", has_text="Oui, effacer").click()
        page.wait_for_timeout(200)
        print("  tout est effacé :", "0 sur 51" in texte() and json.loads(page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_CARNET))["traverses"] == [])
        page.locator("button", has_text="La carte").click()
        page.wait_for_timeout(400)
        print("  retour à la carte, redevenue grise :", page.locator("button.etape").count() == 68 and page.locator("button.etape[aria-label$='traversé']").count() == 0)

        # ---------------------------------------------------------------- 7. écran large
        print("== 7. Sur un écran large")
        page.set_viewport_size({"width": 1280, "height": 800})
        memoire(["ep1", "ep2", "ep3a", "m1", "m2", "c1"], "ep4")
        print("  mise en page « paysage » :", page.locator("div.ecran-carte.paysage").count() == 1)
        carte = page.locator("div.mer").bounding_box()
        fiche = page.locator("section.fiche").bounding_box()
        print("  la carte à gauche, la fiche à droite :", carte["x"] < 5 and fiche["x"] > carte["x"] + carte["width"] - 5, round(carte["width"]), round(fiche["x"]))
        print("  la carte tient dans la hauteur de la fenêtre :", carte["y"] + carte["height"] <= 800, round(carte["y"] + carte["height"]))
        print("  68 étapes :", page.locator("button.etape").count() == 68)
        # L'image est plus large que haute : sous elle, la mer continue jusqu'en bas de la fenêtre.
        # (Le navigateur garde le défilement d'avant le rechargement : on remonte d'abord.)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(100)
        bassin = page.locator("div.bassin").bounding_box()
        print("  la mer descend jusqu'en bas de la fenêtre :", abs(bassin["y"] + bassin["height"] - 800) <= 1, round(bassin["y"] + bassin["height"]))
        print("  l'île du laboratoire est à droite des autres :", etape("Les jumeaux").bounding_box()["x"] > etape("Deux horloges qui s'accordent").bounding_box()["x"])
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

        # ---------------------------------------------------------------- 8. le laboratoire
        # L'île du Chimiodex. Ses étapes ouvrent toutes l'atelier des formules, chacune à son
        # défi ; une étape est traversée quand le joueur possède sa carte.
        print("== 8. L'île « Le laboratoire », sur un téléphone")
        page.set_viewport_size({"width": 384, "height": 750})
        page.goto(ADRESSE)
        page.evaluate("window.localStorage.clear()")       # un joueur tout neuf
        page.reload()
        page.wait_for_timeout(900)
        print("  18 étapes, aucune traversée, la première ouverte :",
              page.locator("button.etape[aria-label^='Les jumeaux, ouvert']").count() == 1 and page.locator("button.etape[aria-label$='traversé']").count() == 0)
        pastille = page.locator("button.vers-le-chimiodex")
        print("  le bouton du Chimiodex compte cinq cartes :", pastille.get_attribute("aria-label") == "Ouvrir ton Chimiodex : 5 cartes sur 49")
        boite = pastille.bounding_box()
        print("  il fait au moins 44 points de haut :", boite["height"] >= 44, round(boite["height"]))
        etape("Les jumeaux").scroll_into_view_if_needed()
        etape("Les jumeaux").click()
        page.wait_for_timeout(200)
        t = texte()
        print("  la fiche montre l'étape :", "Le laboratoire" in t and "Les jumeaux" in t and "Deux hydrogènes" in t)
        photo("8-laboratoire-debut")
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_timeout(600)
        t = texte()
        print("  elle ouvre l'atelier au défi 1 :", "Défi 1 sur 19" in t and "Deux hydrogènes. Quelle molécule forment-ils ?" in t)
        # On joue le défi pour de vrai : « H », « 2 », « Valider ».
        for nom in ["H", "2", "Valider"]:
            page.locator(".saisie").get_by_role("button", name=nom, exact=True).click()
            page.wait_for_timeout(60)
        page.wait_for_timeout(300)
        print("  le défi gagné donne sa carte :", page.locator("main .gain").count() == 1 and "Nouvelle carte dans ton Chimiodex !" in texte())
        page.locator("button.accueil").click()
        page.wait_for_timeout(700)
        print("  au retour, l'étape est traversée et la suivante s'ouvre :",
              page.locator("button.etape[aria-label='Les jumeaux, traversé']").count() == 1 and page.locator("button.etape[aria-label='La braqueuse, ouvert']").count() == 1)
        print("  le bouton du Chimiodex compte six cartes :", pastille.get_attribute("aria-label") == "Ouvrir ton Chimiodex : 6 cartes sur 49")
        print("  la carte a défilé jusqu'à l'île :", page.evaluate("window.scrollY") > 1500, page.evaluate("window.scrollY"))
        photo("8-laboratoire-une-carte")

        # Le piège de l'atelier n'a pas d'étape : la quatrième étape est le cinquième défi.
        etape("Le parrain").click()
        page.wait_for_timeout(200)
        t = texte()
        print("  une étape en vue dit ce qui manque :", "Tu n'as pas encore traversé « Le colosse »" in t)
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_timeout(600)
        t = texte()
        print("  la quatrième étape ouvre le défi 5 :", "Défi 5 sur 19" in t and "carbone" in t and "quatre hydrogènes" in t.lower())
        page.locator("button.accueil").click()
        page.wait_for_timeout(700)

        # Six cartes gagnées et l'épisode C2 traversé : la lanterne du décollage s'allume.
        cartes(["mol-h2", "mol-h2o", "mol-nh3", "mol-ch4", "mol-o2", "reaction-combustion-h2"])
        memoire(["c1", "c2"], "x6")
        print("  six étapes traversées sur l'île, deux ailleurs :", page.locator("button.etape[aria-label$='traversé']").count() == 8)
        t = texte()
        print("  la fiche s'ouvre sur la dernière étape jouée :", "Le décollage" in t and "1 lien allumé" in t)
        page.locator("details.liens summary").click()
        page.wait_for_timeout(200)
        print("  son lien avec l'île de l'eau est allumé :", "c'est la flamme qui pousse les fusées" in texte() and page.locator("svg.dessus path.lien.allume").count() == 1)
        print("  l'embranchement ne bloque pas la suite :", page.locator("button.etape[aria-label='Le double pacte, ouvert']").count() == 1)
        largeur_page = page.evaluate("document.documentElement.scrollWidth")
        print("  la page ne dépasse pas en largeur :", largeur_page <= 384, largeur_page)
        photo("8-laboratoire-six-cartes")
        photo("8-laboratoire-entiere", entiere=True)

        # Le bouton du Chimiodex ouvre l'album, et l'album ramène à la carte.
        pastille.scroll_into_view_if_needed()
        pastille.click()
        page.wait_for_timeout(600)
        print("  le bouton du Chimiodex ouvre l'album :", page.locator("main h2").first.inner_text() == "Ton Chimiodex" and "11 / 49 cartes" in texte())
        page.locator("main").get_by_role("button", name="Revenir à l'accueil", exact=True).click()
        page.wait_for_timeout(700)
        print("  l'album ramène à la carte :", page.locator("button.etape").count() == 68)

        # « Tout effacer », dans la liste, vide aussi le Chimiodex.
        page.locator("header.barre button", has_text="Liste").click()
        page.wait_for_timeout(300)
        t = texte()
        print("  la liste compte les étapes du laboratoire :", "8 sur 51" in t and "11 cartes sur 49" in t)
        page.locator("button", has_text="Effacer le parcours").click()
        print("  la confirmation prévient pour les cartes :", "ton Chimiodex ne gardera que ses cartes de départ" in texte())
        page.locator("button", has_text="Oui, effacer").click()
        page.wait_for_timeout(200)
        gardees = json.loads(page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_CHIMIODEX))["cartes"]
        print("  tout effacer rend les cinq cartes de départ :", "0 sur 51" in texte() and gardees == DEPART, gardees)

        # Sur un écran large.
        page.set_viewport_size({"width": 1280, "height": 800})
        cartes(["mol-h2", "mol-h2o", "mol-nh3", "mol-ch4", "mol-o2", "reaction-combustion-h2"])
        memoire(["c1", "c2", "ep1", "ep2"], "x7")
        page.goto(ADRESSE)
        page.reload()
        page.wait_for_timeout(900)
        print("  écran large : la fiche s'ouvre sur l'île :", "Le double pacte" in texte())
        page.evaluate("window.scrollTo(0, 0)")
        photo("8-laboratoire-ecran-large")

        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
