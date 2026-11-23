# -*- coding: utf-8 -*-
"""
JOUER LA STATION A2 DANS UN NAVIGATEUR (« Le mouvement deviné », prototype)
============================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et joue la station A2 du début à la fin, comme le ferait un joueur.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier :
  - le cadre commun des stations (les dix étapes, la page, la reprise) ;
  - la règle de A1 dans le tableur, puis une formule avec cos, sin et racine ;
  - une formule fausse, montrée par sa conséquence (elle quitte le film) ;
  - les quatre annonces à Giac, et ses réponses recopiées telles quelles ;
  - les deux défis de l'épreuve, où une mauvaise prévision se voit sur le montage.

Avant de le lancer :   npm run build        (dans le dossier jeu-physique)
Pour le lancer :       python3 jouer_a2.py  (dans le dossier jeu-physique/essais)
Les photos d'écran vont dans essais/vues/ (a2-*.png).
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
            page.screenshot(path=f"{VUES}/a2-{nom}.png", full_page=True)

        def case(nom):
            """La case du tableur qui porte ce nom (par exemple "C4")."""
            return page.locator('[data-case="%s"]' % nom)

        def ecrire_dans(nom, touches):
            """Choisit une case, touche « Modifier », puis écrit touche par touche.
            Chaque élément de 'touches' est :
              - une touche de fonction ("cos(", "sin(", "racine(") ;
              - le nom d'une case ("A2") : on touche alors la case, ce qui la cite ;
              - ou une touche du clavier intégré ("=", "7", "×"…)."""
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
            bouton("Valider", 150)

        def points(couleur):
            """Combien de points de cette couleur sont dessinés dans le graphique."""
            return page.locator("figure.nuage svg.dessin circle.s-" + couleur).count()

        # ---- 0. La liste des épisodes ------------------------------------------------
        page.goto(ADRESSE + "#liste")
        page.wait_for_timeout(2500)        # on laisse à Giac le temps de se charger
        page.locator("text=Le mouvement deviné").first.click()
        page.wait_for_timeout(400)

        # ---- 1. Accroche -------------------------------------------------------------
        t = texte()
        print("1 accroche :", "1743" in t and "Vingt-cinq ans avant" in t, "| pas encore de suite :", "restent ensemble" not in t)
        bouton("Lancer le disque", 3500)   # le rappel dure trois secondes
        print("  le disque a tourné | la suite arrive :", "restent ensemble" in texte())
        photo("1-accroche")
        bouton("Regarder le montage")

        # ---- 2 à 4. Montage, carnet, pari ---------------------------------------------
        print("2 montage :", "flèche qui tourne" in texte(), "| le dessin des flèches :", page.locator("figure.fleches").count() == 1)
        bouton("Ouvrir le carnet")
        print("3 carnet | ce qui est admis est dit :", "Ce qu'on admet" in texte())
        bouton("Faire un pari")
        print("4 pari :", "élan de 20 cm/s" in texte())
        bouton("Jusqu'à 4,4 cm environ")
        bouton("Mesurer sur le film")

        # ---- 5. Mesure ----------------------------------------------------------------
        for n in range(5):
            bouton("Noter l'image %d" % n, 100)
            if n < 4:
                bouton("Image suivante", 100)
        l = lignes_de_la_page()
        print("5 mesure | cinq lectures :", len(l) == 6, "| image 3 :", "Image 3 (0,15 s) : 4,32 cm lue sur le montage" in l, "| la plus lointaine est dite :", "à l'image 3 : 4,32 cm" in texte())
        photo("5-mesure")
        bouton("Passer au calcul")

        # ---- 6. La page ------------------------------------------------------------------
        # Scène 1 : la règle. D'abord la règle sans le ressort, pour voir où elle mène.
        print("6 scène 1 | le tableur :", case("B3").inner_text() == "3,83" and case("C3").inner_text() == "3,830", "| le graphique :", points("lue") == 21 and points("action") == 2)
        ecrire_dans("C4", ["=", "2", "×", "C3", "−", "C2"])
        bouton("Recopier vers le bas", 200)
        print("  règle sans ressort | le diagnostic :", "sans le ressort" in texte(), "| elle sort du cadre :", "hors du cadre" in " ".join(page.locator("figure.nuage figcaption").first.inner_text().split()), "| pas de suite :", page.get_by_role("button", name="Scène suivante").count() == 0)
        ecrire_dans("C4", ["C", "=", "1", ",", "9", "×", "C3", "−", "C2"])
        bouton("Recopier vers le bas", 200)
        t = texte()
        print("  bonne règle | C4 :", case("C4").inner_text() == "4,277", "| le sommet de la colonne :", "4,30 cm, à l'image 3" in t, "| rappel du pari :", "Ton pari : 4,4 cm environ" in t)
        photo("6-regle")
        bouton("Scène suivante")
        print("  la page garde la règle :", any("La règle (case C4) : =1,9×C3−C2. Au plus loin : 4,30 cm" in x for x in lignes_de_la_page()))

        # Scène 2 : les flèches, et deux annonces.
        print("  scène 2 | une seule flèche :", page.locator("figure.fleches polygon").count() == 1)
        bouton("Chercher la vitesse")
        bouton("−ω × sin(ωt)", 1500)
        print("  la vitesse | Giac rend -sin(t*w)*w :", "Giac rend : -sin(t*w)*w" in texte())
        bouton("Continuer")
        print("  deux flèches :", page.locator("figure.fleches polygon").count() == 2, "| un quart de tour :", "un quart de tour en avance" in texte())
        bouton("−ω² × cos(ωt)", 1500)
        print("  le changement | Giac rend -w^2*cos(t*w) :", "Giac rend : -w^2*cos(t*w)" in texte())
        bouton("Continuer")
        print("  trois flèches :", page.locator("figure.fleches polygon").count() == 3, "| l'équation :", page.locator(".katex").count() >= 1 and "à l'opposé de la première" in texte())
        bouton("Faire tourner la flèche (au ralenti)", 600)
        photo("6-fleches")
        bouton("Arrêter la flèche", 100)
        bouton("Scène suivante")

        # Scène 3 : la cadence.
        bouton("6,32 par seconde", 1500)
        print("  scène 3 | Giac rend la cadence avec son unité :", "Giac rend : 6.32455532034_(s^-1.0)" in texte())
        bouton("Continuer")
        print("  la durée d'un tour :", "0,99 s" in texte())
        bouton("Scène suivante")

        # Scène 4 : la formule.
        bouton("Un cosinus et un sinus", 1500)
        print("  scène 4 | la formule de Giac :", "Giac rend : 3*cos(2*sqrt(10)*x)+sqrt(10)*sin(2*sqrt(10)*x)" in texte())
        bouton("Continuer")
        print("  les touches des fonctions :", page.locator(".fonctions button").count() == 0, "(cachées tant qu'on n'écrit pas)")
        # Une formule fausse d'abord : la racine oubliée.
        ecrire_dans("D2", ["=", "3", "×", "cos(", "6", ",", "3", "2", "5", "×", "A2", ")", "+", "1", "0", "×", "sin(", "6", ",", "3", "2", "5", "×", "A2", ")"])
        print("  racine oubliée | D2 vaut bien 3 :", case("D2").inner_text() == "3,000", "| on peut recopier :", "Recopie la formule vers le bas" in texte())
        bouton("Recopier vers le bas", 200)
        print("  recopiée | elle quitte le film dès l'image 1 :", "quitte le film à l'image 1" in texte(), "| pas de suite :", page.get_by_role("button", name="Chercher le sommet").count() == 0)
        photo("6-formule-fausse")
        ecrire_dans("D2", ["C", "=", "3", "×", "cos(", "6", ",", "3", "2", "5", "×", "A2", ")", "+", "racine(", "1", "0", ")", "×", "sin(", "6", ",", "3", "2", "5", "×", "A2", ")"])
        bouton("Recopier vers le bas", 200)
        print("  bonne formule | D3 :", case("D3").inner_text() == "3,835", "| elle passe par toutes les images :", "passe par les vingt et une images" in texte())
        photo("6-formule")
        bouton("Chercher le sommet")
        ecrire_dans("E2", ["=", "racine(", "3", "×", "3", "+", "1", "0", ")"])
        print("  le sommet | E2 :", case("E2").inner_text() == "4,359", "| le diagnostic :", "4,359 cm : c'est le plus loin" in texte(), "| la courbe de la formule :", page.locator("figure.nuage polyline.courbe").count() == 1)
        photo("6-sommet")
        bouton("Passer à l'épreuve")

        # ---- La reprise : on recharge la page au milieu de la station --------------------
        nombre_de_lignes = len(lignes_de_la_page())
        page.goto(ADRESSE + "#liste")
        page.reload()                      # un vrai rechargement : tout ce qui n'est pas rangé est perdu
        page.wait_for_timeout(1500)
        page.locator("text=Le mouvement deviné").first.click()
        page.wait_for_timeout(400)
        t = texte()
        print("reprise | bandeau :", "Tu reprends" in t, "| à l'épreuve :", "Défi 1" in t, "| la page est restée :", len(lignes_de_la_page()) == nombre_de_lignes, "|", nombre_de_lignes, "lignes")
        rangement = page.evaluate("window.localStorage.getItem('jeu-physique:page:v1:a2')")
        print("  la feuille est rangée avec la page :", '"E2":"=racine(3×3+10)"' in rangement)

        # ---- 7. Épreuve ------------------------------------------------------------------
        bouton("6,32 cm", 1500)            # une prévision trop grande ; l'essai dure une seconde
        t = texte()
        print("7 défi 1 | la prévision est marquée :", page.locator("rect.temoin").count() == 1, "| sa conséquence :", "La masse s'arrête avant, à 4,74 cm" in t, "| le plus loin :", "4,74 cm" in t)
        photo("7-defi-1")
        bouton("Défi suivant")
        bouton("0,99 s, comme avant", 1500)
        t = texte()
        print("  défi 2 | la conséquence :", "de l'autre côté" in t, "| la formule et le tableur :", "1,987 s" in t and "1,985 s" in t)
        photo("7-defi-2")
        print("  la page garde les deux défis :", sum(1 for x in lignes_de_la_page() if "Ta prévision" in x) == 2)
        bouton("Voir la trouvaille")

        # ---- 8 à 10. Trouvaille, carte, porte ----------------------------------------------
        t = texte()
        print("8 trouvaille | les noms arrivent :", "PULSATION PROPRE" in t and "CONDITIONS INITIALES" in t, "| formule :", page.locator(".katex").count() >= 1)
        photo("8-trouvaille")
        bouton("Voir la carte souvenir")
        t = texte()
        print("9 carte :", "Vrai ou légende" in t and "Katz" in t, "| trois lignes choisies :", len(lignes_de_la_page()) == 3, "| les trois flèches :", page.locator("figure.fleches polygon").count() == 3)
        bouton("Aller à la porte")
        print("10 porte :", "une somme qui ne bouge pas" in texte(), "| page entière :", len(lignes_de_la_page()) >= 14)
        photo("10-porte")
        bouton("Revenir à l'accueil", 400)

        # ---- Rejouer : la page s'efface -------------------------------------------------------
        page.goto(ADRESSE + "#a2")
        page.reload()
        page.wait_for_timeout(1500)
        print("rejouer | on reprend à la porte :", "Tu reprends" in texte())
        bouton("Recommencer au début", 300)
        print("  retour à l'accroche :", "1743" in texte())
        rangement = page.evaluate("window.localStorage.getItem('jeu-physique:page:v1:a2')")
        print("  la page rangée ne contient plus de ligne :", rangement is None or '"lignes":[]' in rangement)

        # Quand on recharge la page, le navigateur réclame de lui-même une petite image,
        # « favicon.ico », que le jeu n'a pas. Ce n'est pas une erreur du jeu : on l'écarte.
        erreurs = [e for e in erreurs if "favicon.ico" not in e]
        print("ERREURS :", erreurs if erreurs else "aucune")
        navigateur.close()
finally:
    arreter_le_serveur(serveur)
