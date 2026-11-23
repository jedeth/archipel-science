# -*- coding: utf-8 -*-
"""
JOUER LA STATION A1 DANS UN NAVIGATEUR (« Le film image par image », prototype)
================================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et joue la station A1 du début à la fin, comme le ferait un joueur.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier ce que le prototype apporte de neuf :
  - la page de calcul, dont les lignes restent ;
  - le petit tableur : écrire une formule, la recopier, brancher une colonne sur le film ;
  - le graphique nourri par le tableur : les points, le segment de la ligne choisie, la
    colonne de la règle par-dessus le film, les points qui sortent du cadre ;
  - la reprise : on recharge la page au milieu, la station reprend où elle en était ;
  - l'annonce avant Giac, et la réponse de Giac recopiée telle quelle ;
  - le témoin, qui sort de l'écran quand la règle s'emballe.

Avant de le lancer :   npm run build        (dans le dossier jeu-physique)
Pour le lancer :       python3 jouer_a1.py  (dans le dossier jeu-physique/essais)
Les photos d'écran vont dans essais/vues/ (a1-*.png).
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
            page.screenshot(path=f"{VUES}/a1-{nom}.png", full_page=True)

        # ---- 0. La liste des épisodes ------------------------------------------------
        page.goto(ADRESSE + "#liste")
        page.wait_for_timeout(2500)        # on laisse à Giac le temps de se charger
        print("0 liste | rubrique « À l'essai » :", page.locator("text=À l'essai").count() >= 1)
        page.locator("text=Le film image par image").first.click()
        page.wait_for_timeout(400)

        # ---- 1. Accroche -------------------------------------------------------------
        t = texte()
        print("1 accroche :", "1768" in t and "Image 0" in t, "| pas encore de suite :", "Y a-t-il une règle" not in t)
        for _ in range(5):
            bouton("Image suivante", 80)
        t = texte()
        print("  image 5 :", "Image 5" in t and "0,25 s" in t, "| la question arrive :", "Y a-t-il une règle" in t)
        print("  on ne va pas plus loin :", page.get_by_role("button", name="Image suivante", exact=True).is_disabled())
        photo("1-accroche")
        bouton("Regarder le montage")

        # ---- 2 à 4. Montage, carnet, pari ---------------------------------------------
        t = texte()
        print("2 montage :", "vingt images par seconde" in t and "5,00 cm" in t)
        bouton("Ouvrir le carnet")
        t = texte()
        print("3 carnet :", "0,20 N" in t, "| ce qui est admis est dit :", "Ce qu'on admet" in t)
        bouton("Faire un pari")
        print("4 pari :", "sans regarder le film" in texte())
        bouton("Oui, exactement")
        bouton("Mesurer sur le film")

        # ---- 5. Mesure ----------------------------------------------------------------
        print("5 mesure | page encore vide de lectures :", lignes_de_la_page() == ["Ton pari : « Oui, exactement » écrite par toi"])
        for n in range(4):
            bouton("Noter l'image %d" % n, 100)
            if n < 3:
                bouton("Image suivante", 100)
        l = lignes_de_la_page()
        print("  quatre lectures :", len(l) == 5, "| image 2 :", "Image 2 (0,10 s) : 4,03 cm lue sur le montage" in l)
        print("  le film s'arrête à l'image 3 :", page.get_by_role("button", name="Image suivante", exact=True).is_disabled())
        photo("5-mesure")
        bouton("Passer au calcul")

        # ---- 6. La page : trois scènes dans le tableur, puis Giac ------------------------
        def case(nom):
            """La case du tableur qui porte ce nom (par exemple "C2")."""
            return page.locator('[data-case="%s"]' % nom)

        def ecrire_dans(nom, touches):
            """Choisit une case, touche « Modifier », puis écrit touche par touche.
            Chaque élément de 'touches' est soit une touche du clavier intégré ("=", "7", "÷"…),
            soit le nom d'une case ("B3") : dans ce cas on touche la case, ce qui la cite."""
            case(nom).click()
            bouton("Modifier", 100)
            for touche in touches:
                if len(touche) >= 2 and touche[0].isalpha():
                    case(touche).click()
                else:
                    page.locator(".clavier button", has_text=touche).first.click()
                page.wait_for_timeout(30)
            bouton("Valider", 150)

        def points(couleur):
            """Combien de points de cette couleur ("lue", "action", "calculee") sont dessinés
            dans le graphique. (On ne compte pas la pastille de la légende.)"""
            return page.locator("figure.nuage svg.dessin circle.s-" + couleur).count()

        def legende():
            """Le texte écrit sous le graphique, sur une seule ligne."""
            return " ".join(page.locator("figure.nuage figcaption").first.inner_text().split())

        # Le graphique de la scène 1, avant toute formule.
        print("6 graphique, scène 1 | 21 points du film :", points("lue") == 21, "| un segment :", page.locator("figure.nuage line.segment").count() == 1,
              "| ses deux ingrédients :", "de l'image 0 à l'image 1 : −0,25 cm en 0,05 s" in legende(), "| pas encore de pente :", "pente" not in legende())
        bouton("Masquer le graphique", 100)
        print("  masqué :", page.locator("figure.nuage").count() == 0, end=" ")
        bouton("Montrer le graphique", 100)
        print("| montré de nouveau :", page.locator("figure.nuage").count() == 1)

        # Scène 1 : une formule fausse d'abord (la différence, sans diviser par la durée).
        print("6 page, scène 1 | le tableur est là :", case("B3").inner_text() == "4,75" and case("C2").inner_text() == "", "| on ne peut pas modifier B3 :", (case("B3").click(), page.get_by_role("button", name="Modifier", exact=True).is_disabled())[1])
        ecrire_dans("C2", ["=", "B3", "−", "B2"])
        print("  formule fausse | C2 affiche −0,25 :", case("C2").inner_text() == "−0,25", "| sa conséquence :", "vingt secondes" in texte(), "| pas de suite :", page.get_by_role("button", name="Scène suivante").count() == 0)
        ecrire_dans("C2", ["C", "=", "(", "B3", "−", "B2", ")", "÷", "0", ",", "0", "5"])
        print("  bonne formule | C2 affiche −5,0 :", case("C2").inner_text() == "−5,00", "| la consigne demande de recopier :", "Recopie-la vers le bas" in texte())
        bouton("Recopier vers le bas", 200)
        print("  recopiée | C3 :", case("C3").inner_text() == "−14,40", "| C21 est remplie :", case("C21").inner_text() != "", "| C22 reste vide :", case("C22").inner_text() == "")
        print("  graphique | la pente est écrite, la case étant remplie :", "pente du segment : −5,00 cm/s" in legende(), end=" ")
        case("C7").click()
        page.wait_for_timeout(100)
        print("| le segment suit la ligne choisie :", "de l'image 5 à l'image 6" in legende())
        photo("6-tableur")
        bouton("Scène suivante")
        l = lignes_de_la_page()
        print("  la page garde la formule :", any("Vitesse (case C2) : =(B3−B2)÷0,05 → −5,0 cm/s écrite par toi" in x for x in l))
        # Scène 2.
        ecrire_dans("D2", ["=", "(", "C3", "−", "C2", ")", "÷", "0", ",", "0", "5"])
        bouton("Recopier vers le bas", 200)
        t = texte()
        print("  scène 2 | D2 affiche −188 :", case("D2").inner_text() == "−188,0", "| le ressort :", "0,19 N" in t and "0,188 N" in t)
        case("D2").click()
        page.wait_for_timeout(100)
        print("  graphique | 20 vitesses :", points("action") == 20, "| la pente du segment :", "pente du segment : −188,0 cm/s²" in legende())
        photo("6-vitesses")
        bouton("Scène suivante")
        print("  la loi est admise :", any("Loi du mouvement" in x and x.endswith("admise") for x in lignes_de_la_page()))
        # Scène 3 : d'abord la règle sans le ressort, pour voir ce qu'elle fait faire au témoin.
        print("  scène 3 | la formule est dessinée :", page.locator(".katex").count() >= 1, "| E2 et E3 sont données :", case("E2").inner_text() == "5,000" and case("E3").inner_text() == "4,750")
        print("  graphique | le film et les deux premières images de la colonne E :", points("lue") == 21 and points("action") == 2)
        ecrire_dans("E4", ["=", "2", "×", "E3", "−", "E2"])
        print("  règle sans ressort | E4 affiche 4,500 :", case("E4").inner_text() == "4,500", "| le diagnostic :", "sans le ressort" in texte(), "| on ne peut pas encore brancher :", page.get_by_role("button", name="Brancher la colonne E sur le film", exact=True).is_disabled())
        bouton("Recopier vers le bas", 200)
        print("  graphique | les 21 anneaux de la règle :", points("action") == 21)
        photo("6-regle-fausse-tableur")
        bouton("Brancher la colonne E sur le film", 300)
        print("  graphique | il reste là, avec le trait de l'image affichée :", page.locator("figure.nuage line.curseur").count() == 1)
        t = texte()
        print("  branchée | le témoin quitte la masse dès l'image 2 :", "dès l'image 2" in t, "| à l'image 20 la colonne dit 0,00 :", "elle dit 0,00 cm" in t)
        photo("6-regle-fausse")
        bouton("Débrancher et corriger la règle", 200)
        ecrire_dans("E4", ["C", "=", "1", ",", "9", "×", "E3", "−", "E2"])
        bouton("Recopier vers le bas", 200)
        print("  bonne règle | E4 affiche 4,025 :", case("E4").inner_text() == "4,025", "| E12 (image 10) :", case("E12").inner_text() == "−4,997")
        bouton("Brancher la colonne E sur le film", 300)
        print("  branchée | témoin dessiné :", page.locator("rect.temoin").count() == 1, "| il suit la masse :", "ne quitte pas la masse" in texte())
        for _ in range(10):
            bouton("Image suivante", 60)
        print("  image 10 | rappel du pari :", "Ton pari : oui, exactement" in texte())
        photo("6-temoin")
        bouton("Scène suivante")
        # Scène 4 : deux annonces, deux réponses de Giac.
        bouton("2t", 1500)
        t = texte()
        print("  scène 4 | Giac rend h+2*t :", "Giac rend : h+2*t" in t, "| l'annonce est rappelée :", "Tu attendais : 2t" in t)
        bouton("Continuer")
        bouton("2t", 1500)
        print("  la limite | Giac rend 2*t :", "Giac rend : 2*t" in texte())
        photo("6-giac")
        bouton("Continuer")
        l = lignes_de_la_page()
        print("  la page garde les réponses de Giac :", any("normal(((t+h)^2-t^2)/h) → h+2*t rendue par Giac" in x for x in l), "|", len(l), "lignes")
        bouton("Passer à l'épreuve")

        # ---- La reprise : on recharge la page au milieu de la station --------------------
        nombre_de_lignes = len(lignes_de_la_page())
        page.goto(ADRESSE + "#liste")
        page.reload()                      # un vrai rechargement : tout ce qui n'est pas rangé est perdu
        page.wait_for_timeout(1500)
        page.locator("text=Le film image par image").first.click()
        page.wait_for_timeout(400)
        t = texte()
        print("reprise | bandeau :", "Tu reprends" in t, "| à l'épreuve :", "Change le pas" in t, "| la page est restée :", len(lignes_de_la_page()) == nombre_de_lignes)
        rangement = page.evaluate("window.localStorage.getItem('jeu-physique:page:v1:a1')")
        print("  la feuille du tableur est rangée avec la page :", '"E4":"=1,9×E3−E2"' in rangement and '"C2":"=(B3−B2)÷0,05"' in rangement)

        # ---- 7. Épreuve ------------------------------------------------------------------
        print("7 graphique | la masse seule avant tout essai :", points("lue") == 43 and points("calculee") == 0)
        bouton("0,050 s", 2600)            # un essai dure 2,1 s
        print("  graphique | 43 anneaux au pas de 0,05 s, aucun hors du cadre :", points("calculee") == 43 and "hors du cadre" not in legende())
        print("7 épreuve | pas de 0,05 s :", any("Pas de 0,050 s : un aller-retour en 0,989 s" in x for x in lignes_de_la_page()))
        bouton("0,200 s", 2600)
        print("  pas de 0,2 s :", any("un aller-retour en 0,918 s" in x for x in lignes_de_la_page()), "| pas encore de suite :", page.get_by_role("button", name="Voir la trouvaille").count() == 0)
        bouton("0,350 s", 2600)
        print("  pas de 0,35 s | la règle s'emballe :", any("Pas de 0,350 s : la règle s'emballe" in x for x in lignes_de_la_page()), "| le témoin est sorti :", page.locator("text=le témoin est sorti").count() == 1)
        print("  graphique | des points sont hors du cadre :", "hors du cadre" in legende())
        photo("7-epreuve")
        print("  trois essais, la suite s'ouvre :", "0,316 s" in texte())
        bouton("Voir la trouvaille")

        # ---- 8 à 10. Trouvaille, carte, porte ----------------------------------------------
        t = texte()
        print("8 trouvaille | les noms arrivent :", "DÉRIVÉE" in t and "ÉQUATION DIFFÉRENTIELLE" in t, "| formule :", page.locator(".katex").count() >= 1)
        photo("8-trouvaille")
        bouton("Voir la carte souvenir")
        t = texte()
        print("9 carte :", "Vrai ou légende" in t and "0,4 %" in t, "| quatre images et la règle :", len(lignes_de_la_page()) == 5)
        bouton("Aller à la porte")
        t = texte()
        print("10 porte :", "une formule qui les donne toutes" in t, "| page entière :", len(lignes_de_la_page()) >= 14)
        photo("10-porte")
        bouton("Revenir à l'accueil", 400)
        print("  retour à l'accueil :", page.locator("main").count() == 0 or "La carte" in page.inner_text("body") or "À l'essai" in page.inner_text("body"))

        # ---- Rejouer : la page s'efface -------------------------------------------------------
        # Changer seulement la fin de l'adresse (après le #) ne recharge pas la page : on la
        # recharge donc exprès, pour que le jeu relise l'adresse comme à son démarrage.
        page.goto(ADRESSE + "#a1")
        page.reload()
        page.wait_for_timeout(1500)
        print("rejouer | on reprend à la porte :", "Tu reprends" in texte())
        bouton("Recommencer au début", 300)
        t = texte()
        print("  retour à l'accroche :", "1768" in t and "Image 0" in t)
        rangement = page.evaluate("window.localStorage.getItem('jeu-physique:page:v1:a1')")
        print("  la page rangée ne contient plus de ligne :", rangement is None or '"lignes":[]' in rangement)

        # Quand on recharge la page, le navigateur réclame de lui-même une petite image,
        # « favicon.ico », que le jeu n'a pas. Ce n'est pas une erreur du jeu : on l'écarte.
        erreurs = [e for e in erreurs if "favicon.ico" not in e]
        print("ERREURS :", erreurs if erreurs else "aucune")
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
