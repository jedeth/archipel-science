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
        photo("02-comptes")
        effacer_tout()
        ecrire("H2O")
        valider()
        print("  H2O gagne EAU :", gagne() and "LA BRAQUEUSE ET SES DEUX BOXEURS" in texte())
        suivant()

        # ---- 3. NH3 : « aucune » à tort ----------------------------------------------
        ecrire("aucune")
        print("3 la tuile « aucune » s'affiche en mots :", "aucune molécule" in apercu())
        valider()
        r = retour()
        print("  aucune, à tort : les gants tombent juste :", "3 × 1 + 3 = 6 gants" in r, "|", r[:70])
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
        ecrire("O2")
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
