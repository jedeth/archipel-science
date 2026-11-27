# -*- coding: utf-8 -*-
"""
JOUER L'ATELIER DES FORMULES DANS UN NAVIGATEUR (zone Chimiodex)
=================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et joue les dix-neuf défis de l'atelier, comme le ferait un joueur.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier :
  - la saisie par les tuiles : indices en bas, coefficients, « + », effacer ;
  - la saisie au clavier de l'ordinateur ;
  - qu'une réponse fausse reste écrite, avec le tableau qui compare les atomes ;
  - le piège « H + O » : « HO » est refusé (électron célibataire), « aucune » gagne ;
  - la paillasse des gants, qui s'ouvre après une réponse fausse à un assemblage : accrocher
    les boules, liaison double, lâcher une main, le gant qui reste en l'air, le retour à la
    formule restée écrite ;
  - la règle de Lavoisier sur une réaction, et le coup de pouce à la deuxième erreur ;
  - le glucose, C6H12O6, avec son indice à deux chiffres ;
  - ce qu'on gagne : la vraie carte du Chimiodex, qui se retourne, et le compte des cartes ;
  - la mémoire : l'atelier reprend où on l'avait laissé ;
  - que rien ne dépasse de l'écran en largeur.

L'album, les cartes face cachée et la revue des 49 cartes sont joués par jouer_chimiodex.py.
L'île « Le laboratoire » de la carte du jeu, qui ouvre cet atelier, l'est par jouer_carte.py.

Avant de le lancer :   npm run build          (dans le dossier jeu-physique)
Pour le lancer :       python3 jouer_labo.py  (dans le dossier jeu-physique/essais)
Les photos d'écran vont dans essais/vues/ (labo-*.png).
"""
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

# Les dix-neuf bonnes réponses, dans l'ordre des défis. « aucune » est le piège.
REPONSES = [
    "H2", "H2O", "NH3", "aucune", "CH4", "O2", "2 H2O", "CO2", "CO2 + 2 H2O", "2 H2 + O2",
    "CH4 + 2 H2O", "CH3OH", "2 CO2 + 4 H2O", "N2", "C2H6", "4 CO2 + 6 H2O", "2 NH3",
    "CH3OH + H2O", "C6H12O6 + 6 O2",
]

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
            """Tout le texte de l'atelier, sur une seule ligne."""
            return " ".join(page.locator("main").inner_text().split())

        def photo(nom):
            page.screenshot(path=f"{VUES}/labo-{nom}.png", full_page=True)

        def tuile(nom):
            """Touche la tuile qui porte ce nom : "H", "2", "plus", "Effacer", "aucune", "Valider"."""
            page.locator(".saisie").get_by_role("button", name=nom, exact=True).click()
            page.wait_for_timeout(25)

        def ecrire(formule):
            """Écrit une formule tuile par tuile. Les espaces ne se tapent pas : c'est la
            place du chiffre qui en fait un coefficient ou un indice."""
            if formule == "aucune":
                tuile("aucune")
                return
            for signe in formule:
                if signe == " ":
                    continue
                tuile("plus" if signe == "+" else signe)

        def effacer_tout():
            for _ in range(40):
                if page.locator(".saisie .apercu.vide").count() == 1:
                    return
                tuile("Effacer")

        def apercu():
            """La formule telle que l'ardoise la montre, sans les espaces de mise en page."""
            return page.locator(".saisie .apercu").inner_text().replace("\n", "").strip()

        def valider():
            tuile("Valider")
            page.wait_for_timeout(120)

        def suivant():
            page.locator("main").get_by_role("button", name="Défi suivant", exact=True).click()
            page.wait_for_timeout(120)

        def numero():
            """Le numéro du défi affiché, lu dans « Défi 3 sur 19 »."""
            return int(page.locator(".avancee").inner_text().split()[1])

        def gagne():
            """True si le défi est gagné : la carte gagnée (ou le panneau du piège) est à l'écran."""
            return page.locator("main .gain").count() == 1

        def compte():
            """Le nombre de cartes du Chimiodex, lu sur le bouton « Chimiodex 6 / 49 »."""
            return int(page.locator("button.chimiodex strong").inner_text())

        def retour():
            """Le texte du retour (réponse à corriger), ou "" s'il n'y en a pas."""
            boite = page.locator(".retour")
            return " ".join(boite.inner_text().split()) if boite.count() == 1 else ""

        def visible(selecteur):
            """True si cet élément tient tout entier dans la hauteur de l'écran, sans défiler."""
            page.wait_for_timeout(700)     # la page glisse jusqu'à la réponse : on la laisse arriver
            cadre = page.locator(selecteur).first.bounding_box()
            return cadre is not None and cadre["y"] >= 0 and cadre["y"] + cadre["height"] <= 750

        def dans_l_ecran():
            """True si la page ne déborde pas en largeur."""
            return page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")

        # ---- Les outils de la paillasse des gants ---------------------------------
        def bouton_paillasse():
            """Le bouton qui ouvre la paillasse, sous le retour (il n'existe qu'après une faute)."""
            return page.locator("button.vers-paillasse")

        def ouvrir_la_paillasse():
            bouton_paillasse().click()
            page.wait_for_timeout(300)

        def fermer_la_paillasse():
            page.locator(".paillasse .bouton-principal").click()
            page.wait_for_timeout(300)

        def boule(numero_de_la_boule):
            """Touche du doigt une boule de la paillasse : la 1 est le premier atome de la table."""
            page.locator("svg.plan g.atome").nth(numero_de_la_boule - 1).tap()
            page.wait_for_timeout(450)     # les boules glissent : on les laisse arriver

        def serrer(a, b):
            boule(a)
            boule(b)

        def liaisons():
            """Le nombre de liaisons dessinées (une liaison double en est une seule)."""
            return page.locator("svg.plan g.liaison").count()

        def gants_libres():
            return page.locator("svg.plan g.gant-libre").count()

        def dit_la_paillasse():
            """Ce que dit le panneau sous le dessin, sur une seule ligne."""
            return " ".join(page.locator(".paillasse .point").inner_text().split())

        def paillasse_sans_defiler():
            """True si toute la paillasse, jusqu'à son dernier bouton, tient dans l'écran."""
            page.wait_for_timeout(200)
            bas = page.locator(".paillasse .bouton-secondaire").bounding_box()
            return page.evaluate("window.scrollY") == 0 and bas is not None and bas["y"] + bas["height"] <= 750

        # ---- 0. La liste des épisodes ------------------------------------------------
        page.goto(ADRESSE + "#liste")
        page.wait_for_timeout(1500)
        # La première étape de l'île « Le laboratoire » ouvre l'atelier à son premier défi.
        page.locator("button.carte", has_text="Les jumeaux").click()
        page.wait_for_timeout(400)
        t = texte()
        print("0 ouvert depuis la liste, par la première étape du laboratoire :", "Défi 1 sur 19" in t and "Deux hydrogènes. Quelle molécule forment-ils ?" in t)
        print("  deux jetons d'hydrogène, un gant chacun :", page.locator(".atome").count() == 2 and page.locator(".gant").count() == 2)
        print("  tuile « aucune » présente, pas de « + » :", page.locator(".saisie button", has_text="aucune").count() == 1 and page.locator('.saisie button[aria-label="plus"]').count() == 0)
        print("  cinq cartes au départ dans le Chimiodex :", compte() == 5 and "Chimiodex 5 / 49" in t)
        photo("01-defi-1")

        # ---- 1. H2 : les tuiles, l'indice, effacer -----------------------------------
        valider()
        print("1 valider à vide : un indice, pas une faute :", "À COMPLÉTER" in retour().upper() and "Écris d'abord" in retour())
        print("  pas de paillasse tant qu'il n'y a pas eu de réponse fausse :", bouton_paillasse().count() == 0)
        tuile("H"); tuile("2")
        print("  « H » puis « 2 » : le 2 est un indice :", apercu() == "H2" and page.locator(".saisie .apercu sub").inner_text() == "2")
        tuile("Effacer")
        print("  effacer retire l'indice :", apercu() == "H")
        tuile("2")
        photo("01b-h2-ecrit")
        valider()
        t = texte()
        print("  H2 gagne la carte :", gagne() and "DIHYDROGÈNE" in t and "LES JUMEAUX BOXEURS" in t and "2,016 g/mol" in t)
        print("  les tuiles et la table ont laissé la place à la carte :", page.locator(".saisie").count() == 0 and page.locator(".atome").count() == 0)
        print("  c'est une vraie carte, nouvelle dans le Chimiodex :", page.locator(".gain .chimiodex-carte").count() == 1 and "Nouvelle carte dans ton Chimiodex !" in t and compte() == 6)
        print("  une carte Molécule n'a pas de verso : pas de bouton pour la retourner :", page.locator("button.retourner").count() == 0)
        print("  elle montre la molécule en 3D, avec son bouton pour revoir le dessin :", page.locator(".gain .molecule-3d circle.boule").count() == 2 and page.locator("button.changer-de-vue").inner_text().strip() == "Voir le dessin de la carte")
        print("  le bouton « Défi suivant » est visible sans défiler :", visible("main .bouton-principal"))
        photo("01c-carte-gagnee")
        suivant()

        # ---- 2. H2O : une réponse fausse reste écrite --------------------------------
        print("2 défi 2 :", numero() == 2 and "Deux hydrogènes et un oxygène" in texte())
        ecrire("HO2")
        valider()
        r = retour()
        print("  HO2 : pas encore, avec le tableau :", "PAS ENCORE" in r.upper() and "Sur la table" in r and "Dans ta formule" in r and "≠" in r, "|", r[:60])
        print("  la formule est restée écrite :", apercu() == "HO2")
        print("  le retour est visible sans défiler, l'ardoise aussi :", visible(".retour") and visible(".saisie .apercu"))
        print("  sous le retour, le bouton de la paillasse, visible lui aussi :", bouton_paillasse().inner_text().strip() == "Essayer sur la paillasse" and visible("button.vers-paillasse"))
        photo("02-comptes")
        page.screenshot(path=f"{VUES}/labo-02-ce-que-voit-le-joueur.png")

        # ---- 2b. La paillasse des gants : accrocher les boules de l'eau ----------------
        ouvrir_la_paillasse()
        lettres = page.locator("svg.plan g.atome text").all_text_contents()
        print("2b la paillasse : les trois atomes du défi, quatre gants libres :", lettres == ["H", "H", "O"] and gants_libres() == 4 and liaisons() == 0, "|", dit_la_paillasse())
        print("  la table et les tuiles ont laissé la place :", page.locator(".saisie").count() == 0 and "Quelle molécule" not in texte())
        print("  elle tient dans l'écran, sans défiler ni déborder :", paillasse_sans_defiler() and dans_l_ecran())
        print("  rien à décrocher pour l'instant :", page.locator(".paillasse .bouton-secondaire").is_disabled())
        photo("02b-paillasse")
        boule(1)
        print("  une boule touchée attend sa partenaire :", page.locator("svg.plan g.atome.choisi").count() == 1 and liaisons() == 0)
        boule(3)
        print("  H puis O : une poignée de main, deux gants de moins :", liaisons() == 1 and gants_libres() == 2 and page.locator("svg.plan .gant-serre").count() == 2 and "Encore 2 gants libres." in dit_la_paillasse())
        boule(1)
        print("  l'hydrogène n'a plus de gant : c'est dit, rien n'est choisi :", "Cet atome d'hydrogène n'a plus de gant libre" in dit_la_paillasse() and page.locator("svg.plan g.atome.choisi").count() == 0)
        serrer(2, 3)
        d = dit_la_paillasse()
        print("  les deux H sur l'oxygène : c'est une molécule :", "c'est une molécule" in d and gants_libres() == 0 and liaisons() == 2 and page.locator("svg.plan.gagne").count() == 1)
        print("  la paillasse ne donne ni le nom ni la formule :", "EAU" not in texte().upper().split() and "H2O" not in texte() and "H₂O" not in texte())
        print("  le bouton invite à écrire :", page.locator(".paillasse .bouton-principal").inner_text().strip() == "Écrire sa formule")
        photo("02c-paillasse-molecule")
        # Lâcher une main, puis tout décrocher.
        page.locator("svg.plan g.liaison").first.tap()
        page.wait_for_timeout(450)
        print("  toucher une liaison lâche une main :", liaisons() == 1 and gants_libres() == 2)
        page.locator(".paillasse .bouton-secondaire").click()
        page.wait_for_timeout(450)
        print("  « Tout décrocher » : comme au début :", liaisons() == 0 and gants_libres() == 4)
        # Une mauvaise piste : les deux hydrogènes ensemble. L'oxygène reste seul.
        serrer(1, 2)
        d = dit_la_paillasse()
        print("  H avec H : coincé, deux gants restent en l'air :", "Il reste 2 gants en l'air" in d and "Défais une liaison" in d and page.locator("svg.plan g.gant-libre.en-l-air").count() == 2, "|", d[:60])
        boule(1)
        print("  même avec un refus en plus, tout tient dans l'écran :", "n'a plus de gant libre" in dit_la_paillasse() and paillasse_sans_defiler())
        photo("02d-paillasse-coince")
        page.screenshot(path=f"{VUES}/labo-02d-ce-que-voit-le-joueur.png")
        fermer_la_paillasse()
        r = retour()
        print("  retour à la formule : elle est restée écrite :", apercu() == "HO2" and numero() == 2)
        print("  le retour redit ce que la paillasse a montré :", "il restait 2 gants en l'air" in r and "« aucune »" in r, "|", r[:70])
        print("  le retour, l'ardoise et le bouton sont visibles :", visible(".retour") and visible(".saisie .apercu") and visible("button.vers-paillasse"))
        print("  le bouton propose d'y retourner :", bouton_paillasse().inner_text().strip() == "Retourner sur la paillasse")
        ouvrir_la_paillasse()
        print("  la paillasse a gardé ses liaisons :", liaisons() == 1 and gants_libres() == 2)
        # Au clavier : Tab jusqu'à la liaison, Entrée la défait ; puis l'eau, boule par boule.
        page.locator("svg.plan g.liaison").first.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(450)
        print("  au clavier, Entrée sur une liaison la défait :", liaisons() == 0)
        for n in [1, 3, 2, 3]:
            page.locator("svg.plan g.atome").nth(n - 1).focus()
            page.keyboard.press("Enter" if n != 2 else " ")
            page.wait_for_timeout(450)
        print("  au clavier, l'eau est construite :", "c'est une molécule" in dit_la_paillasse() and liaisons() == 2)
        print("  l'eau est coudée : les deux H plus bas que l'O :", page.evaluate("""() => {
            const y = [...document.querySelectorAll("svg.plan g.atome circle.boule")].map((c) => Number(c.getAttribute("cy")));
            return y[0] > y[2] + 20 && y[1] > y[2] + 20;
        }"""))
        fermer_la_paillasse()
        r = retour()
        print("  de retour : « ils forment bien une molécule », à lui d'écrire :", "ils forment bien une molécule" in r and "Écris sa formule" in r and not gagne() and apercu() == "HO2")
        photo("02e-retour-de-paillasse")
        effacer_tout()
        ecrire("H2O")
        valider()
        print("  H2O gagne EAU :", gagne() and "LA BRAQUEUSE ET SES DEUX BOXEURS" in texte())
        print("  la carte gagnée, plus de bouton de paillasse :", bouton_paillasse().count() == 0)
        suivant()

        # ---- 3. NH3 : « aucune » à tort ----------------------------------------------
        ecrire("aucune")
        print("3 la tuile « aucune » s'affiche en mots :", "aucune molécule" in apercu())
        valider()
        r = retour()
        print("  aucune, à tort : les gants tombent juste :", "3 × 1 + 3 = 6 gants" in r, "|", r[:70])
        # Nouveau défi, nouvelle paillasse : les atomes de l'ammoniac, rien d'accroché.
        ouvrir_la_paillasse()
        lettres = page.locator("svg.plan g.atome text").all_text_contents()
        print("  la paillasse de ce défi est neuve : trois H, un N, six gants :", lettres == ["H", "H", "H", "N"] and liaisons() == 0 and gants_libres() == 6)
        serrer(1, 4)
        fermer_la_paillasse()
        print("  refermée sans rien conclure : le retour d'avant est resté :", "3 × 1 + 3 = 6 gants" in retour() and "aucune molécule" in apercu())
        tuile("N")                         # une touche après « aucune » repart de zéro
        ecrire("H3")
        print("  écrire après « aucune » repart de zéro :", apercu() == "NH3")
        valider()
        print("  NH3 gagne AMMONIAC :", gagne() and "AMMONIAC" in texte())
        suivant()

        # ---- 4. Le piège H + O -------------------------------------------------------
        t = texte()
        print("4 le piège ressemble aux autres défis :", numero() == 4 and "Un hydrogène et un oxygène. Quelle molécule forment-ils ?" in t)
        ecrire("HO")
        valider()
        r = retour()
        print("  HO : électron célibataire :", "1 + 2 = 3, un nombre impair" in r and "électron célibataire" in r)
        photo("04-piege-ho")
        # Sur la paillasse, le piège se voit : un gant reste en l'air.
        ouvrir_la_paillasse()
        serrer(1, 2)
        d = dit_la_paillasse()
        print("  sur la paillasse : H et O se tiennent, un gant reste en l'air :", liaisons() == 1 and gants_libres() == 1 and "Il reste un gant en l'air" in d and "ne forment pas une molécule" in d)
        boule(1)
        print("  et personne ne peut le prendre :", liaisons() == 1 and gants_libres() == 1 and "n'a plus de gant libre" in dit_la_paillasse())
        photo("04a-piege-sur-la-paillasse")
        fermer_la_paillasse()
        print("  le retour ouvre la porte à « aucune » :", "il restait un gant en l'air" in retour() and "réponds « aucune »" in retour() and apercu() == "HO")
        effacer_tout()
        ecrire("aucune")
        valider()
        t = texte()
        print("  « aucune » déjoue le piège :", gagne() and "L'ÉLECTRON CÉLIBATAIRE" in t and "radical" in t)
        print("  le piège ne donne pas de carte :", page.locator(".chimiodex-carte").count() == 0 and compte() == 8)
        photo("04b-piege-dejoue")
        suivant()

        # ---- 5 et 6. CH4 au clavier, puis O2 -----------------------------------------
        page.keyboard.type("ch4")          # en minuscules : le jeu met la majuscule
        print("5 au clavier, « ch4 » :", apercu() == "CH4")
        page.keyboard.press("Backspace")
        page.keyboard.type("4")
        page.keyboard.press("Enter")
        page.wait_for_timeout(150)
        print("  Entrée valide : MÉTHANE :", gagne() and "MÉTHANE" in texte())
        page.keyboard.press("Enter")       # le bouton « Défi suivant » a le curseur
        page.wait_for_timeout(150)
        print("  Entrée passe au défi suivant :", numero() == 6)
        # Le dioxygène : une seule poignée de main ne suffit pas, il en faut deux.
        ecrire("O")
        valider()
        ouvrir_la_paillasse()
        serrer(1, 2)
        print("  paillasse, deux oxygènes : une main, il reste deux gants :", liaisons() == 1 and gants_libres() == 2 and "Encore 2 gants libres." in dit_la_paillasse())
        serrer(1, 2)
        print("  une deuxième main entre les deux mêmes : liaison double, molécule :", liaisons() == 1 and page.locator("svg.plan g.liaison line.trait").count() == 2 and page.locator("svg.plan .gant-serre").count() == 4 and "c'est une molécule" in dit_la_paillasse())
        print("  le lecteur d'écran lit « liaison double » :", "Liaison double entre oxygène et oxygène" in page.locator("svg.plan g.liaison").get_attribute("aria-label"))
        photo("06a-paillasse-double")
        fermer_la_paillasse()
        ecrire("2")
        valider()
        t = texte()
        print("6 O2 : la condition est dite, pas demandée :", gagne() and "Oxygène niveau 1 (Coup double)" in t and "ne la demande pas" in t)
        suivant()

        # ---- 7. Le décollage : Lavoisier ---------------------------------------------
        t = texte()
        print("7 première réaction :", "LE DÉCOLLAGE" in t and "Condition : Chaleur" in t and "FAIRE LE BILAN" in t.upper())
        print("  tuile « + » présente, plus de « aucune » :", page.locator('.saisie button[aria-label="plus"]').count() == 1 and page.locator(".saisie button", has_text="aucune").count() == 0)
        print("  rappel des cinq molécules gagnées :", page.locator("ul.rappel li").count() == 5)
        photo("07-reaction")
        ecrire("H2O")
        valider()
        r = retour()
        print("  H2O seul : Lavoisier, 4 points avant, 2 après :", "Règle de Lavoisier" in r and "Points : 4 avant, 2 après." in r and "Indice" not in r)
        photo("07b-lavoisier")
        print("  le retour est visible sans défiler, l'ardoise aussi :", visible(".retour") and visible(".saisie .apercu"))
        page.screenshot(path=f"{VUES}/labo-07b-ce-que-voit-le-joueur.png")   # l'écran seul, pas la page entière
        valider()
        r = retour()
        print("  deuxième erreur : le coup de pouce :", "Indice : une seule sorte de molécule sort. Son nom : eau." in r)
        print("  le retour allongé reste visible :", visible(".retour"))
        effacer_tout()
        ecrire("2 H2O")
        print("  « 2 » en tête est un coefficient :", page.locator(".saisie .apercu .coefficient").inner_text() == "2" and page.locator(".saisie .apercu sub").count() == 1)
        valider()
        t = texte()
        print("  2 H2O : réaction réussie :", gagne() and "COMBUSTION DE L'HYDROGÈNE" in t and "ÉNERGIE +2" in t and "fusée" in t)
        print("  le bilan des points est dit sous la carte :", "Le bilan est juste : 4 points avant, 4 points après." in t)
        photo("07c-reaction-reussie")
        print("  le bouton « Défi suivant » est visible sans défiler :", visible("main .bouton-principal"))
        # Une carte Réaction a un verso : on la touche, elle se retourne.
        page.locator(".gain .carte").click()
        page.wait_for_timeout(800)
        print("  toucher la carte la retourne :", page.locator(".gain .carte.retournee").count() == 1 and page.locator("button.retourner").inner_text().strip().endswith("Revoir le recto"))
        photo("07d-carte-retournee")
        print("  retournée, le bouton « Défi suivant » reste visible :", visible("main .bouton-principal"))
        print("  rien ne dépasse en largeur :", dans_l_ecran())
        suivant()

        # ---- 8 à 18. La suite du sentier ---------------------------------------------
        print("8 à 18 :")
        for n in range(8, 19):
            reponse = REPONSES[n - 1]
            ecrire(reponse)
            if n == 9:
                # Atomes conservés, mais pas la bonne sortie : on rend les réactifs tels quels.
                effacer_tout()
                ecrire("CH4 + 2 O2")
                valider()
                r = retour()
                print("  9, réactifs rendus tels quels :", "Lavoisier est content" in r and "8 points avant comme après" in r and "pas ce que fabrique" in r)
                effacer_tout()
                ecrire(reponse)
            if n == 15:
                photo("15-ethane-huit-atomes")
            valider()
            print("  défi", n, reponse, ":", gagne() and numero() == n, "| largeur :", dans_l_ecran())
            if n == 16:
                photo("16-gros-coup")
                print("  16, la plus grande carte : bouton visible sans défiler :", visible("main .bouton-principal"))
            suivant()

        # ---- 19. La photosynthèse et le glucose --------------------------------------
        t = texte()
        print("19 un nouveau défi repart du haut de la page :", page.evaluate("window.scrollY") == 0)
        print("19 la photosynthèse donne la formule du glucose :", "LA LÉGENDAIRE" in t and "le glucose" in t and "C6H12O6" in t.replace(" ", ""))
        ecrire("C6H12O6 + 6 O2")
        indices = [s.inner_text() for s in page.locator(".saisie .apercu sub").all()]
        print("  l'indice 12 tient en un seul morceau :", indices == ["6", "12", "6", "2"], indices)
        photo("19-photosynthese")
        valider()
        t = texte()
        print("  bilan juste :", gagne() and "PHOTOSYNTHÈSE" in t and "ÉNERGIE −6" in t and "36 points avant, 36 points après." in t)
        print("  19 défis, 18 cartes gagnées, 5 de départ :", compte() == 23)
        photo("19b-legendaire")
        page.locator("main").get_by_role("button", name="Voir le bilan de l'atelier", exact=True).click()
        page.wait_for_timeout(150)

        # ---- La fin, et la mémoire ---------------------------------------------------
        t = texte()
        print("fin :", "L'atelier est terminé." in t and "9 molécules" in t and "9 réactions" in t and "MISSION MARS" in t)
        print("  la fin propose d'ouvrir le Chimiodex :", "Tes cartes sont rangées dans ton Chimiodex." in t and page.locator("main").get_by_role("button", name="Ouvrir ton Chimiodex", exact=True).count() == 1)
        photo("20-fin")
        page.reload()
        page.wait_for_timeout(800)
        page.goto(ADRESSE + "#labo")
        page.reload()
        page.wait_for_timeout(800)
        print("  rechargé : l'atelier se souvient qu'il est fini :", "L'atelier est terminé." in texte())
        page.locator("main").get_by_role("button", name="Recommencer l'atelier", exact=True).click()
        page.wait_for_timeout(150)
        print("  recommencer : défi 1, pas de mot de reprise :", numero() == 1 and "Tu reprends" not in texte())
        print("  recommencer garde les cartes gagnées :", compte() == 23)
        ecrire("H2"); valider()
        print("  regagner une carte : elle est dite déjà gagnée :", "Tu avais déjà cette carte." in texte() and compte() == 23)
        suivant()
        page.reload()
        page.wait_for_timeout(800)
        t = texte()
        print("  rechargé au milieu : reprise au défi 2 :", numero() == 2 and "Tu reprends où tu t'étais arrêté." in t)
        photo("21-reprise")
        page.locator("main").get_by_role("button", name="Repartir du défi 1", exact=True).click()
        page.wait_for_timeout(150)
        print("  repartir du défi 1 :", numero() == 1)

        # ---- Le raccourci de développement, et le retour à l'accueil -----------------
        page.goto(ADRESSE + "#labo-12")
        page.reload()
        page.wait_for_timeout(800)
        print("raccourci #labo-12 :", numero() == 12 and "Un carbone, quatre hydrogènes et un oxygène" in texte())
        ecrire("CH4O")
        valider()
        print("  CH4O est accepté pour le méthanol :", gagne() and "MÉTHANOL" in texte())
        page.get_by_role("button", name="Accueil", exact=True).click()
        page.wait_for_timeout(400)
        print("  le bouton Accueil ramène à l'accueil :", page.locator("main .gain").count() == 0 and page.locator(".avancee").count() == 0)

        # Le navigateur demande tout seul, à la première visite, une petite image d'onglet,
        # « favicon.ico », que le jeu n'a pas. Ce n'est pas une erreur du jeu : on l'écarte.
        erreurs = [e for e in erreurs if "favicon.ico" not in e]
        print("ERREURS :", erreurs if erreurs else "aucune")
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
