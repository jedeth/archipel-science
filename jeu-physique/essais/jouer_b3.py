# -*- coding: utf-8 -*-
"""
JOUER LA STATION B3 DANS UN NAVIGATEUR (« Pousser au bon rythme », prototype)
==============================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et joue la station B3 du début à la fin, comme le ferait un joueur.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier :
  - l'accroche : le support tenu à la main (le programme secoue le curseur au bon rythme) ;
  - la mesure sur le montage, avec les butées ;
  - une feuille de 200 lignes dans le tableur : la colonne du support (avec cos), puis la
    règle de la masse ; une règle fausse, montrée par sa conséquence ; le témoin ;
  - la courbe point par point, l'annonce à Giac, la courbe de la formule ;
  - le curseur du frottement, la bosse qui disparaît, la surface qu'on tourne ;
  - les deux défis de l'épreuve.

Avant de le lancer :   npm run build        (dans le dossier jeu-physique)
Pour le lancer :       python3 jouer_b3.py  (dans le dossier jeu-physique/essais)
Les photos d'écran vont dans essais/vues/ (b3-*.png).
"""
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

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
        def bouton(nom, attente=200):
            """Touche le bouton qui porte exactement ce nom, puis attend un peu."""
            page.get_by_role("button", name=nom, exact=True).first.click()
            page.wait_for_timeout(attente)

        def texte():
            """Tout le texte de la station, sur une seule ligne."""
            return " ".join(page.locator("main").inner_text().split())

        def lignes_de_la_page():
            """Les lignes de la page de calcul, telles qu'elles sont affichées."""
            return [" ".join(l.inner_text().split()) for l in page.locator("section.page").first.locator("li").all()]

        def photo(nom):
            page.screenshot(path=f"{VUES}/b3-{nom}.png", full_page=True)

        def case(nom):
            """La case du tableur qui porte ce nom (par exemple "C4")."""
            return page.locator('[data-case="%s"]' % nom)

        def ecrire_dans(nom, touches):
            """Choisit une case, touche « Modifier », puis écrit touche par touche : une touche
            de fonction ("cos("), le nom d'une case ("A2"), ou une touche du clavier intégré."""
            case(nom).click()
            bouton("Modifier", 100)
            for touche in touches:
                if len(touche) > 1 and touche.endswith("("):
                    page.locator(".fonctions button", has_text=touche).first.click()
                elif len(touche) >= 2 and touche[0].isalpha():
                    case(touche).click()
                else:
                    page.locator(".clavier button", has_text=touche).first.click()
                page.wait_for_timeout(30)
            bouton("Valider", 200)

        def points(couleur):
            """Combien de points de cette couleur sont dessinés dans le premier graphique."""
            return page.locator("figure.nuage").first.locator("svg.dessin circle.s-" + couleur).count()

        def regler_le_curseur(valeur):
            """Place le curseur (le premier de l'écran) sur une valeur, comme le ferait un doigt."""
            page.evaluate("""(valeur) => {
                const curseur = document.querySelector('input[type=range]');
                curseur.value = valeur;
                curseur.dispatchEvent(new Event('input', { bubbles: true }));
            }""", valeur)
            page.wait_for_timeout(150)

        # ---- 0. La liste des épisodes ------------------------------------------------
        page.goto(ADRESSE + "#liste")
        page.wait_for_timeout(2500)        # on laisse à Giac le temps de se charger
        page.locator("text=Pousser au bon rythme").first.click()
        page.wait_for_timeout(400)

        # ---- 1. Accroche : secouer le support à la main ---------------------------------
        t = texte()
        print("1 accroche :", "1739" in t and "Krafft" in t, "| pas encore de suite :", "Tu as trouvé un rythme" not in t)
        # Le programme fait aller et venir le curseur pendant cinq secondes, à 6,29 rad/s.
        page.evaluate("""() => new Promise((fini) => {
            const curseur = document.querySelector('input[type=range]');
            const debut = performance.now();
            function image() {
                const t = (performance.now() - debut) / 1000;
                curseur.value = Math.cos(6.29 * t).toFixed(2);
                curseur.dispatchEvent(new Event('input', { bubbles: true }));
                if (t < 5) requestAnimationFrame(image); else fini();
            }
            image();
        })""")
        page.wait_for_timeout(200)
        t = texte()
        print("  secoué au bon rythme | la masse a dépassé 3 cm :", "Tu as trouvé un rythme" in t)
        photo("1-accroche")
        bouton("Regarder le montage")

        # ---- 2 à 4. Montage, carnet, pari ---------------------------------------------
        print("2 montage :", "dans l'huile" in texte(), "| le dessin :", page.locator("svg.montage").count() == 1)
        bouton("Ouvrir le carnet")
        print("3 carnet | ce qui est admis est dit :", "Ce qu'on admet" in texte())
        bouton("Faire un pari")
        bouton("Non, jamais plus que le support")
        bouton("Mesurer sur le montage")

        # ---- 5. Mesure : trois cadences ---------------------------------------------------
        print("5 mesure | on ne peut pas noter avant d'avoir choisi :", page.get_by_role("button", name="Noter jusqu'où va la masse").count() == 0)
        for nom, attente in (("2", 3500), ("6,29", 1400), ("10", 1000)):
            bouton(nom, attente)           # on attend un aller-retour du support : les butées se posent
            bouton("Noter jusqu'où va la masse", 150)
        l = lignes_de_la_page()
        t = texte()
        print("  trois amplitudes :", "Cadence 2,00 rad/s : la masse va jusqu'à 1,1 cm lue sur le montage" in l and "Cadence 6,29 rad/s : la masse va jusqu'à 6,3 cm lue sur le montage" in l and "Cadence 10,00 rad/s : la masse va jusqu'à 0,7 cm lue sur le montage" in l,
              "| les butées :", page.locator("svg.montage polygon.butee").count() == 2, "| rappel du pari :", "Ton pari : non, jamais plus que le support" in t)
        photo("5-mesure")
        bouton("Passer au calcul")

        # ---- 6. La page ------------------------------------------------------------------
        # Scène 1 : la colonne du support.
        print("6 scène 1 | la feuille :", case("A201").count() == 1 and case("C3").inner_text() == "0,050", "| on ne peut pas encore écrire dans C4 :", (case("C4").click(), page.get_by_role("button", name="Modifier", exact=True).is_disabled())[1])
        ecrire_dans("B2", ["=", "cos(", "6", ",", "2", "9", "×", "A2", ")"])
        print("  le support | B2 :", case("B2").inner_text() == "1,000", "| il reste à recopier :", "Recopie la formule vers le bas" in texte())
        bouton("Recopier vers le bas", 400)
        print("  recopié | B201 :", case("B201").inner_text() != "", "| la consigne passe à la masse :", "isolant l'image suivante" in texte(), "| 200 points du support :", points("lue") == 200)
        # La règle de la masse. D'abord sans l'huile : on voit où elle mène.
        print("  la case choisie passe en C4 :", page.locator("div.barre").first.inner_text().strip().startswith("C4"))
        ecrire_dans("C4", ["=", "2", "×", "C3", "−", "C2", "−", "0", ",", "1", "×", "(", "C3", "−", "B3", ")"])
        bouton("Recopier vers le bas", 400)
        t = texte()
        print("  règle sans l'huile | le diagnostic :", "quitte la règle à la ligne" in t, "| des points sortent du cadre :", "hors du cadre" in t, "| pas de suite :", page.get_by_role("button", name="Scène suivante").count() == 0)
        bouton("Brancher la colonne C sur le montage", 1500)
        print("  branchée | le témoin :", page.locator("svg.montage rect.temoin").count() == 1, "| le trait du temps sur le graphique :", page.locator("figure.nuage line.curseur").count() == 1)
        photo("6-regle-fausse")
        bouton("Débrancher le témoin", 200)
        ecrire_dans("C4", ["C", "=", "(", "2", "×", "C3", "−", "0", ",", "9", "7", "5", "×", "C2", "−", "0", ",", "1", "×", "(", "C3", "−", "B3", ")", ")", "÷", "1", ",", "0", "2", "5"])
        bouton("Recopier vers le bas", 400)
        t = texte()
        print("  bonne règle | C4 :", case("C4").inner_text() == "0,185", "| l'amplitude lue dans la feuille :", "6,32 cm" in t, "| 200 anneaux, aucun hors du cadre :", points("action") == 200 and "hors du cadre" not in t)
        photo("6-feuille")
        bouton("Scène suivante")
        print("  la page garde la règle :", any("La règle (case C4) : =(2×C3−0,975×C2−0,1×(C3−B3))÷1,025" in x for x in lignes_de_la_page()))

        # Scène 2 : la courbe, point par point.
        print("  scène 2 | le point de la feuille est déjà là :", points("calculee") == 1)
        for nom in ("2", "4", "5,5", "6"):
            bouton(nom, 150)
        print("  quatre points | pas encore de suite :", page.get_by_role("button", name="Scène suivante").count() == 0 and "Encore 1 point" in texte())
        bouton("7,5", 150)
        l = lignes_de_la_page()
        print("  cinq points | six points sur le graphique :", points("calculee") == 6, "| la bosse :", "Une bosse se dessine" in texte(), "| une ligne par point :", "Cadence 6,00 rad/s : 5,49 cm, par le tableur (600 lignes) calculée par l'application" in l)
        photo("6-courbe")
        bouton("Scène suivante")

        # Scène 3 : les trois flèches, Giac, la courbe de la formule.
        print("  scène 3 | le rectangle des flèches :", page.locator("svg.fleches").count() == 1, "| la formule :", page.locator(".katex").count() >= 1)
        bouton("Un peu en dessous de la cadence propre", 1500)
        print("  Giac rend les trois cadences :", "Giac rend : list[0,-sqrt(-2*la^2+w0^2),sqrt(-2*la^2+w0^2)]" in texte())
        bouton("Continuer")
        t = texte()
        print("  la courbe de la formule passe par les points :", page.locator("figure.nuage polyline.courbe").count() == 1 and points("calculee") == 6, "| 6,28 et 6,31 :", "6,28 rad/s" in t and "6,31 rad/s" in t)
        photo("6-formule")
        bouton("Scène suivante")

        # Scène 4 : le frottement.
        t = texte()
        print("  scène 4 | la bosse du montage :", "Bosse à 6,28 rad/s, haute de 6,3 cm" in t, "| pas encore de suite :", page.get_by_role("button", name="Scène suivante").count() == 0)
        regler_le_curseur(4)
        print("  frottement 0,632 | la bosse a glissé :", "Bosse à 4,48 rad/s, haute de 1,16 cm" in texte())
        regler_le_curseur(6)
        t = texte()
        print("  frottement 0,894 | plus de bosse :", "Pas de bosse" in t, "| l'explication :", "dépasse 0,71" in t)
        photo("6-frottement")
        bouton("Scène suivante")

        # Scène 5 : la surface.
        def tranche():
            return page.locator("figure.surface polyline.tranche").get_attribute("points")
        print("  scène 5 | 17 courbes, une tranche, la ligne des sommets :", page.locator("figure.surface polyline.fond").count() == 17 and page.locator("figure.surface polyline.tranche").count() == 1 and page.locator("figure.surface polyline.sommets").count() == 1)
        avant = tranche()
        bouton("Tourner à droite", 150)
        tournee = tranche()
        regler_le_curseur(0)
        print("  on la tourne :", avant != tournee, "| le curseur déplace la tranche :", tranche() != tournee, "| facteur de qualité 10 :", "facteur de qualité 10,0" in texte() and "haute de 10,0 cm" in texte())
        photo("6-surface")
        bouton("Passer à l'épreuve")

        # ---- La reprise : on recharge la page au milieu de la station --------------------
        nombre_de_lignes = len(lignes_de_la_page())
        page.goto(ADRESSE + "#liste")
        page.reload()                      # un vrai rechargement : tout ce qui n'est pas rangé est perdu
        page.wait_for_timeout(1500)
        page.locator("text=Pousser au bon rythme").first.click()
        page.wait_for_timeout(400)
        t = texte()
        print("reprise | bandeau :", "Tu reprends" in t, "| à l'épreuve :", "Défi 1" in t, "| la page est restée :", len(lignes_de_la_page()) == nombre_de_lignes, "|", nombre_de_lignes, "lignes")

        # ---- 7. Épreuve ------------------------------------------------------------------
        bouton("À 6,28 rad/s, haute de 6,3 cm", 300)       # la bosse de l'ancienne huile
        t = texte()
        print("7 défi 1 | la prévision et le tableur sur le graphique :", points("lue") == 1 and points("calculee") == 1, "| la conséquence :", "C'était la bosse de l'huile précédente" in t and "refait à 6,28 rad/s" in t)
        photo("7-defi-1")
        bouton("Défi suivant")
        print("  défi 2 | la masse de 400 g :", "400 g" in texte())
        bouton("0,894 kg/s, comme pour 100 g", 300)
        print("  défi 2 | la conséquence :", "dépasse encore la ligne du support" in texte() and "1,79 kg/s" in texte(), "| deux lignes sur le graphique :", page.locator("figure.nuage polyline.courbe").count() == 2)
        photo("7-defi-2")
        bouton("Voir la trouvaille")

        # ---- 8 à 10. Trouvaille, carte, porte ----------------------------------------------
        t = texte()
        print("8 trouvaille | les noms arrivent :", "RÉSONANCE" in t and "RÉGIME PERMANENT" in t, "| formule :", page.locator(".katex").count() >= 1)
        bouton("Voir la carte souvenir")
        t = texte()
        print("9 carte :", "Vrai ou légende" in t and "6,28 rad/s" in t, "| la surface :", page.locator("figure.surface").count() == 1, "| deux lignes choisies :", len(lignes_de_la_page()) == 2)
        photo("9-carte")
        bouton("Aller à la porte")
        print("10 porte :", "Deux horloges sur la même planche" in texte(), "| page entière :", len(lignes_de_la_page()) >= 15)
        bouton("Revenir à l'accueil", 400)

        # ---- Rejouer : la page s'efface -------------------------------------------------------
        page.goto(ADRESSE + "#b3")
        page.reload()
        page.wait_for_timeout(1500)
        print("rejouer | on reprend à la porte :", "Tu reprends" in texte())
        bouton("Recommencer au début", 300)
        print("  retour à l'accroche :", "1739" in texte())
        rangement = page.evaluate("window.localStorage.getItem('jeu-physique:page:v1:b3')")
        print("  la page rangée ne contient plus de ligne :", rangement is None or '"lignes":[]' in rangement)

        # Quand on recharge la page, le navigateur réclame de lui-même une petite image,
        # « favicon.ico », que le jeu n'a pas. Ce n'est pas une erreur du jeu : on l'écarte.
        erreurs = [e for e in erreurs if "favicon.ico" not in e]
        print("ERREURS :", erreurs if erreurs else "aucune")
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
