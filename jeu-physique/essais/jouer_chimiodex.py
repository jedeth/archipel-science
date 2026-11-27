# -*- coding: utf-8 -*-
"""
JOUER LE CHIMIODEX DANS UN NAVIGATEUR : LES CARTES ET LA COLLECTION (zone Chimiodex)
====================================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et fait ce que ferait un joueur avec ses cartes : ouvrir son Chimiodex,
toucher une carte pour la retourner, gagner une carte dans l'atelier et la retrouver rangée.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier :
  - les cinq cartes de départ, et les 44 autres face cachée, sans leur nom ;
  - la carte ouverte : recto, verso, le retournement au doigt, au bouton et au clavier ;
  - le verso de Don Carbonio, qui s'appelait encore Carbonara dans l'archive ;
  - qu'une carte gagnée dans l'atelier arrive dans l'album, et y reste après rechargement ;
  - les deux raccourcis de développement, #labo-album et #labo-cartes ;
  - LES 49 CARTES, UNE PAR UNE : le dessin est là, les polices sont les bonnes, aucun texte
    ne dépasse de son cadre, au recto comme au verso ;
  - LA MOLÉCULE EN 3D (étape 4) : une carte Molécule s'ouvre dessus, elle tourne seule, puis
    à la souris, au doigt et au clavier ; le bouton sous la carte ramène le dessin imprimé ;
    une carte de lignée s'ouvre sur son dessin ; qui a demandé moins d'animations la voit immobile ;
  - que rien ne dépasse de l'écran en largeur.

L'atelier lui-même (les dix-neuf défis) est joué par jouer_labo.py.

Avant de le lancer :   npm run build               (dans le dossier jeu-physique)
Pour le lancer :       python3 jouer_chimiodex.py  (dans le dossier jeu-physique/essais)
Les photos d'écran vont dans essais/vues/ (chimiodex-*.png).
"""
import json

from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

# Les cinq cartes que le joueur possède avant d'avoir rien gagné : les quatre éléments
# de base et la Chaleur.
DEPART = ["hydrogene-0", "oxygene-0", "carbone-0", "azote-0", "energie-chaleur"]

# L'endroit où le navigateur garde la collection (voir src/lib/chimiodex-collection.js).
CLE = "jeu-physique:chimiodex:v1"

serveur = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        navigateur = ouvrir_le_navigateur(p)
        # Un écran de téléphone : 384 points de large, 750 de haut, tactile.
        contexte = navigateur.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True)
        page = contexte.new_page()

        # On note tout ce qui se passe mal dans la page : erreurs, fichiers introuvables.
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:160] + " @ " + str(m.location.get("url", ""))) if m.type == "error" else None)
        page.on("response", lambda r: erreurs.append("404: " + r.url) if r.status == 404 else None)

        # ---- De petits outils, pour écrire la suite plus court ----------------------
        def texte():
            """Tout le texte de l'écran, sur une seule ligne."""
            return " ".join(page.locator("main").inner_text().split())

        def photo(nom, entiere=True):
            page.screenshot(path=f"{VUES}/chimiodex-{nom}.png", full_page=entiere)

        def bouton(nom):
            page.locator("main").get_by_role("button", name=nom, exact=True).click()
            page.wait_for_timeout(300)

        def tuiles():
            """Le nombre de cartes gagnées et de cartes face cachée dans l'album."""
            return page.locator("button.tuile.connue").count(), page.locator("div.tuile.inconnue").count()

        def gardees():
            """La liste des cartes que le navigateur garde en mémoire, ou None s'il n'y a rien."""
            brut = page.evaluate("cle => localStorage.getItem(cle)", CLE)
            return None if brut is None else json.loads(brut)["cartes"]

        def faces():
            """Pour chaque face de la carte ouverte : son nom, l'échelle choisie pour les textes,
            et de combien le contenu dépasse du cadre (0 ou moins : tout tient)."""
            return page.evaluate("""() => [...document.querySelectorAll('.chimiodex-carte .panneau')].map(p => ({
                face: p.parentElement.classList.contains('verso') ? 'verso' : 'recto',
                echelle: Number(p.style.getPropertyValue('--e')),
                haut: p.scrollHeight - p.clientHeight,
                large: p.scrollWidth - p.clientWidth }))""")

        def retournee():
            return page.locator(".chimiodex-carte .carte.retournee").count() == 1

        def cachee(face):
            """True si cette face ("recto" ou "verso") est mise hors d'atteinte (attribut inert)."""
            return page.locator(f"article.face.{face}").evaluate("e => e.inert")

        def visible(selecteur):
            """True si cet élément tient tout entier dans la hauteur de l'écran, sans défiler."""
            cadre = page.locator(selecteur).first.bounding_box()
            return cadre is not None and cadre["y"] >= 0 and cadre["y"] + cadre["height"] <= 750

        def boules():
            """Où sont dessinées les boules de la molécule en 3D, de la plus lointaine à la plus
            proche. Deux appels qui rendent la même chose : la molécule n'a pas bougé."""
            return page.evaluate("""() => [...document.querySelectorAll('.chimiodex-carte .molecule-3d circle.boule')]
                .map(c => Math.round(c.getAttribute('cx')) + ',' + Math.round(c.getAttribute('cy'))).join(' ')""")

        def vue():
            """Ce que montre le cadre de l'illustration : "3D" ou "dessin"."""
            en_3d = page.locator("article.recto .illus .molecule-3d").count()
            dessin = page.locator("article.recto .illus .dessin").count()
            return "3D" if (en_3d, dessin) == (1, 0) else "dessin" if (en_3d, dessin) == (0, 1) else "?"

        def autre_vue():
            """Ce que propose le bouton sous la carte, ou None s'il n'y en a pas."""
            b = page.locator("button.changer-de-vue")
            return b.inner_text().strip() if b.count() == 1 else None

        def milieu_de_la_molecule():
            cadre = page.locator(".chimiodex-carte .molecule-3d").bounding_box()
            return cadre["x"] + cadre["width"] / 2, cadre["y"] + cadre["height"] / 2

        def dans_l_ecran():
            """True si la page ne déborde pas en largeur."""
            return page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")

        # ---- 1. Un joueur tout neuf : cinq cartes ------------------------------------
        page.goto(ADRESSE + "#liste")
        page.evaluate("localStorage.clear()")          # on oublie tout : un joueur tout neuf
        page.goto(ADRESSE + "#labo")
        page.reload()
        page.wait_for_timeout(900)
        print("1 dans l'atelier, le bouton du Chimiodex compte cinq cartes :", page.locator("button.chimiodex").inner_text().split() == ["Chimiodex", "5", "/", "49"])
        page.locator("button.chimiodex").click()
        page.wait_for_timeout(500)
        t = texte()
        print("  il ouvre l'album :", page.locator("main h2").first.inner_text() == "Ton Chimiodex" and "5 / 49 cartes" in t)
        print("  5 cartes gagnées, 44 face cachée :", tuiles() == (5, 44))
        connues = page.evaluate("[...document.querySelectorAll('button.tuile.connue')].map(b => b.id.slice(6))")
        print("  ce sont les quatre éléments de base et la Chaleur :", sorted(connues) == sorted(DEPART), connues)
        print("  rangées par familles :", page.locator("section.famille").count() >= 4 and "Les lignées 4 / 16" in t and "Les molécules 0 / 9" in t)
        print("  une carte face cachée ne dit pas son nom :", "PROTONNERRE" not in t.upper() and "DIHYDROGÈNE" not in t.upper() and "Carte à gagner : hydrogène niveau 1" in t)
        print("  une carte face cachée ne se touche pas :", page.locator("div.tuile.inconnue button").count() == 0)
        print("  regarder l'album n'écrit rien en mémoire :", gardees() is None)
        print("  rien ne dépasse en largeur :", dans_l_ecran())
        photo("01-album-de-depart")

        # ---- 2. Ouvrir une carte et la retourner -------------------------------------
        page.locator("#tuile-carbone-0").click()
        page.wait_for_timeout(900)
        t = texte()
        print("2 ouvrir Don Carbonio :", page.locator(".grande-carte .chimiodex-carte").count() == 1 and "DON CARBONIO" in t.upper())
        print("  on voit le recto, le verso est hors d'atteinte :", not retournee() and not cachee("recto") and cachee("verso"))
        print("  le dessin est là :", page.locator("article.recto .illus svg").count() == 1)
        print("  la carte et son bouton tiennent dans l'écran :", visible(".chimiodex-carte .scene") and visible("button.retourner"))
        photo("02-carte-recto", entiere=False)
        page.locator(".chimiodex-carte .carte").click()          # on touche la carte
        page.wait_for_timeout(900)
        print("  toucher la carte la retourne :", retournee() and cachee("recto") and not cachee("verso"))
        verso = " ".join(page.locator("article.face.verso").inner_text().split()).upper()
        print("  le verso porte le bon nom, plus de Carbonara :", "DON CARBONIO" in verso and "CARBONARA" not in t.upper() and "CARBONARA" not in verso)
        print("  le bouton propose de revoir le recto :", page.locator("button.retourner").inner_text().strip().endswith("Revoir le recto"))
        photo("02b-carte-verso", entiere=False)
        page.locator("button.retourner").click()                 # puis le bouton
        page.wait_for_timeout(900)
        print("  le bouton la remet à l'endroit :", not retournee() and page.locator("button.retourner").inner_text().strip().endswith("Retourner la carte"))
        page.locator("button.retourner").focus()                 # puis le clavier
        page.keyboard.press("Enter")
        page.wait_for_timeout(900)
        print("  au clavier, Entrée sur le bouton la retourne :", retournee())
        print("  aucun texte ne dépasse du cadre :", all(f["haut"] <= 1 and f["large"] <= 1 for f in faces()), [(f["face"], f["echelle"]) for f in faces()])
        bouton("Retour à l'album")
        print("  retour à l'album :", page.locator(".grande-carte").count() == 0 and tuiles() == (5, 44))
        page.locator("#tuile-carbone-0").click()
        page.wait_for_timeout(600)
        print("  rouverte, la carte est de nouveau à l'endroit :", not retournee())
        bouton("Retour à l'album")
        bouton("Revenir à l'atelier")
        print("  revenir à l'atelier : le défi 1 attend :", "Défi 1 sur 19" in texte() and page.locator(".saisie").count() == 1)

        # ---- 3. Gagner une carte : elle arrive dans l'album ---------------------------
        for nom in ("H", "2", "Valider"):
            page.locator(".saisie").get_by_role("button", name=nom, exact=True).click()
        page.wait_for_timeout(500)
        t = texte()
        print("3 H2 : la carte gagnée s'affiche, elle est nouvelle :", page.locator(".gain .chimiodex-carte").count() == 1 and "Nouvelle carte dans ton Chimiodex !" in t and "DIHYDROGÈNE" in t)
        print("  elle montre la molécule en 3D : deux boules H, un bâton :", page.locator(".gain .molecule-3d circle.boule").count() == 2 and page.locator(".gain .molecule-3d circle.boule + text").all_text_contents() == ["H", "H"] and autre_vue() == "Voir le dessin de la carte")
        photo("03a-carte-gagnee-en-3d")
        print("  le compte monte à 6 :", page.locator("button.chimiodex strong").inner_text() == "6")
        print("  la mémoire garde les six cartes :", gardees() == DEPART + ["mol-h2"], gardees())
        page.reload()
        page.wait_for_timeout(900)
        print("  rechargé : toujours 6 cartes :", page.locator("button.chimiodex strong").inner_text() == "6")
        page.locator("button.chimiodex").click()
        page.wait_for_timeout(500)
        print("  dans l'album : 6 gagnées, 43 face cachée, le dihydrogène en fait partie :", tuiles() == (6, 43) and page.locator("button#tuile-mol-h2").count() == 1 and "Les molécules 1 / 9" in texte())
        photo("03-album-avec-une-molecule")
        page.locator("#tuile-mol-h2").click()
        page.wait_for_timeout(700)
        print("  une carte Molécule n'a qu'une face : pas de bouton, et la toucher ne fait rien :", page.locator("button.retourner").count() == 0 and page.locator("article.face.verso").count() == 0)
        page.locator(".chimiodex-carte .carte").click()
        page.wait_for_timeout(300)
        print("  touchée, elle reste à l'endroit :", not retournee())

        # ---- 4. Les deux raccourcis de développement ----------------------------------
        page.goto(ADRESSE + "#labo-album")
        page.reload()
        page.wait_for_timeout(900)
        print("4 raccourci #labo-album : l'album du joueur :", page.locator("main h2").first.inner_text() == "Ton Chimiodex" and tuiles() == (6, 43))
        page.goto(ADRESSE + "#labo-cartes")
        page.reload()
        page.wait_for_timeout(900)
        print("  raccourci #labo-cartes : les 49 cartes à l'endroit :", tuiles() == (49, 0))
        photo("04-revue-des-49-cartes")
        print("  la revue ne donne aucune carte au joueur :", gardees() == DEPART + ["mol-h2"])
        print("  rien ne dépasse en largeur :", dans_l_ecran())

        # ---- 5. Les 49 cartes, une par une ---------------------------------------------
        # Les deux polices des cartes sont rangées dans le jeu : on vérifie qu'elles sont chargées,
        # sinon le navigateur écrirait avec une autre police, plus large ou plus étroite.
        page.locator("#tuile-hydrogene-0").click()
        page.wait_for_timeout(900)
        polices = page.evaluate("[document.fonts.check('20px Bangers'), document.fonts.check('700 16px \"Atkinson Hyperlegible\"')]")
        print("5 les polices des cartes sont chargées :", polices == [True, True], polices)
        bouton("Retour à l'album")
        identifiants = page.evaluate("[...document.querySelectorAll('button.tuile.connue')].map(b => b.id)")
        soucis = []            # tout ce qui ne va pas, carte par carte
        avec_verso = 0
        avec_3d = 0
        plus_petite = 9.0      # la plus petite échelle de texte rencontrée
        for identifiant in identifiants:
            page.locator("#" + identifiant).click()
            page.wait_for_timeout(450)
            if page.locator("article.recto .illus svg").count() != 1:
                soucis.append(identifiant + " : pas de dessin")
            if page.locator("button.retourner").count() == 1:
                avec_verso += 1
                page.locator("button.retourner").click()
                page.wait_for_timeout(450)
                if not retournee():
                    soucis.append(identifiant + " : ne se retourne pas")
            if autre_vue() is not None:
                # Une carte de molécule : on passe à l'autre vue (3D ou dessin), elle doit tenir aussi.
                avec_3d += 1
                avant = vue()
                page.locator("button.changer-de-vue").click()
                page.wait_for_timeout(250)
                if {avant, vue()} != {"3D", "dessin"} or page.locator("article.recto .illus svg").count() != 1:
                    soucis.append(identifiant + " : le bouton ne change pas de vue")
            for face in faces():
                plus_petite = min(plus_petite, face["echelle"])
                if face["haut"] > 1 or face["large"] > 1:
                    soucis.append(f"{identifiant} : le {face['face']} dépasse de {face['haut']} en hauteur, {face['large']} en largeur")
            if not dans_l_ecran():
                soucis.append(identifiant + " : la page dépasse en largeur")
            bouton("Retour à l'album")
        print("  49 cartes ouvertes :", len(identifiants) == 49)
        print("  31 ont un verso, les 18 cartes Molécule n'en ont pas :", avec_verso == 31, avec_verso)
        print("  les 18 cartes de molécule ont deux vues, la 3D et le dessin :", avec_3d == 18, avec_3d)
        print("  chacune a son dessin, se retourne, et aucun texte ne dépasse :", soucis == [], soucis[:6])
        print("  le texte le plus serré garde au moins 80 % de sa taille :", plus_petite >= 0.8, plus_petite)

        # ---- 6. La molécule en 3D (étape 4) --------------------------------------------
        # On est toujours dans la revue des 49 cartes. La carte de l'eau : un O, deux H.
        page.locator("#tuile-mol-h2o").click()
        page.wait_for_timeout(600)
        lettres = sorted(page.locator(".molecule-3d circle.boule + text").all_text_contents())
        print("6 la carte de l'eau s'ouvre sur la molécule en 3D :", vue() == "3D" and lettres == ["H", "H", "O"], lettres)
        # Un bâton est fait de deux traits : un noir épais, un clair plus fin par-dessus.
        print("  trois boules, deux bâtons :", page.locator(".molecule-3d circle.boule").count() == 3 and page.locator(".molecule-3d line").count() == 4)
        print("  sous la carte, un bouton pour revoir le dessin :", autre_vue() == "Voir le dessin de la carte")
        print("  dans le coin du cadre, une invitation : « Tourne-moi ! » :", page.locator(".molecule-3d .invite").count() == 1 and page.locator(".molecule-3d .invite text").text_content() == "Tourne-moi !")
        print("  la carte et son bouton tiennent dans l'écran :", visible(".chimiodex-carte .scene") and visible("button.changer-de-vue"))
        print("  un lecteur d'écran entend ce qu'elle contient, sans son nom :", page.locator(".molecule-3d").get_attribute("aria-label").startswith("Modèle en volume : 1 atome d'oxygène et 2 atomes d'hydrogène, 2 liaisons simples."))
        avant = boules()
        page.wait_for_timeout(700)
        print("  elle tourne toute seule :", boules() != avant)
        photo("06-eau-en-3d", entiere=False)

        # À la souris : on appuie au milieu, on glisse de 60 points vers la droite, on lâche.
        x, y = milieu_de_la_molecule()
        avant = boules()
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 60, y, steps=6)
        page.mouse.up()
        page.wait_for_timeout(150)
        apres = boules()
        print("  la souris qui glisse la fait tourner :", apres != avant)
        print("  l'invitation s'en va :", page.locator(".molecule-3d .invite").count() == 0)
        page.wait_for_timeout(700)
        print("  ensuite elle ne tourne plus toute seule : c'est le joueur qui décide :", boules() == apres)

        # Au doigt : Playwright ne sait que « taper » du doigt. Pour un vrai glissement, on parle
        # directement au navigateur (son « protocole de développement »). C'est ce geste-là qui
        # compte sur un téléphone : sans la règle touch-action du cadre, il ferait défiler la page.
        doigt = contexte.new_cdp_session(page)
        defilement = page.evaluate("window.scrollY")
        doigt.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        for pas in range(1, 9):
            doigt.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x - 5 * pas, "y": y + 8 * pas}]})
            page.wait_for_timeout(30)
        doigt.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        page.wait_for_timeout(200)
        au_doigt = boules()
        print("  le doigt qui glisse la fait tourner et basculer :", au_doigt != apres)
        print("  la page n'a pas défilé sous le doigt :", page.evaluate("window.scrollY") == defilement)
        photo("06a-eau-tournee-au-doigt", entiere=False)

        # Au clavier : on s'arrête sur la molécule, la flèche de droite la fait tourner.
        page.locator(".molecule-3d").focus()
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(150)
        print("  au clavier, une flèche la fait tourner :", boules() != au_doigt)

        # Le bouton sous la carte : le dessin imprimé, puis de nouveau la 3D.
        page.locator("button.changer-de-vue").click()
        page.wait_for_timeout(300)
        print("  le bouton ramène le dessin de la carte imprimée :", vue() == "dessin" and page.locator("article.recto .illus svg").count() == 1)
        print("  il propose alors la 3D :", autre_vue() == "Voir la molécule en 3D")
        print("  aucun texte ne dépasse du cadre :", all(f["haut"] <= 1 and f["large"] <= 1 for f in faces()))
        photo("06b-eau-dessin", entiere=False)
        page.locator("button.changer-de-vue").focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(300)
        print("  au clavier, Entrée sur le bouton ramène la 3D :", vue() == "3D" and autre_vue() == "Voir le dessin de la carte")
        page.locator("button.changer-de-vue").click()
        bouton("Retour à l'album")
        page.locator("#tuile-mol-h2o").click()
        page.wait_for_timeout(500)
        avant = boules()
        page.wait_for_timeout(600)
        print("  rouverte, la carte repart de la 3D, qui tourne de nouveau seule :", vue() == "3D" and boules() != avant)
        bouton("Retour à l'album")

        # Une carte de lignée : son dessin porte ce que le niveau révèle, elle s'ouvre donc dessus.
        page.locator("#tuile-mol-ch4-1").click()
        page.wait_for_timeout(600)
        print("  une carte de lignée (méthane niveau 1) s'ouvre sur son dessin :", vue() == "dessin" and autre_vue() == "Voir la molécule en 3D")
        page.locator("button.changer-de-vue").click()
        page.wait_for_timeout(400)
        lettres = sorted(page.locator(".molecule-3d circle.boule + text").all_text_contents())
        print("  son bouton montre le méthane en 3D : un C, quatre H, quatre bâtons :", vue() == "3D" and lettres == ["C", "H", "H", "H", "H"] and page.locator(".molecule-3d line").count() == 8)
        print("  aucun texte ne dépasse du cadre :", all(f["haut"] <= 1 and f["large"] <= 1 for f in faces()) and dans_l_ecran())
        photo("06c-methane-de-lignee-en-3d", entiere=False)
        bouton("Retour à l'album")

        # Les autres cartes n'ont pas de molécule à montrer : pas de bouton.
        page.locator("#tuile-oxygene-0").click()
        page.wait_for_timeout(500)
        print("  une carte d'élément n'a pas de vue en 3D :", autre_vue() is None and vue() == "dessin")
        bouton("Retour à l'album")
        page.locator("#tuile-reaction-combustion-h2").click()
        page.wait_for_timeout(500)
        print("  une carte de réaction non plus :", autre_vue() is None and vue() == "dessin")
        bouton("Retour à l'album")

        # ---- 7. Moins d'animations ------------------------------------------------------
        # Un réglage du téléphone ou de l'ordinateur demande « moins d'animations ». Le jeu
        # l'écoute : la molécule reste immobile, mais elle tourne toujours au doigt.
        calme = navigateur.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True, reduced_motion="reduce")
        premiere_page = page
        page = calme.new_page()            # les petits outils regardent maintenant cette page-ci
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto(ADRESSE + "#labo-cartes")
        page.wait_for_timeout(900)
        page.locator("#tuile-mol-nh3").click()
        page.wait_for_timeout(600)
        avant = boules()
        page.wait_for_timeout(700)
        print("7 avec « moins d'animations », l'ammoniac en 3D reste immobile :", vue() == "3D" and avant != "" and boules() == avant)
        x, y = milieu_de_la_molecule()
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 50, y + 20, steps=5)
        page.mouse.up()
        page.wait_for_timeout(150)
        print("  mais il tourne toujours à la main :", boules() != avant)
        calme.close()
        page = premiere_page

        # Le navigateur demande tout seul, à la première visite, une petite image d'onglet,
        # « favicon.ico », que le jeu n'a pas. Ce n'est pas une erreur du jeu : on l'écarte.
        erreurs = [e for e in erreurs if "favicon.ico" not in e]
        print("ERREURS :", erreurs if erreurs else "aucune")
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
