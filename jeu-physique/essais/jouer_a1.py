# -*- coding: utf-8 -*-
"""
JOUER LA STATION A1 DANS UN NAVIGATEUR (« Le film image par image », prototype)
================================================================================
Ce programme ouvre le jeu assemblé (dossier dist) dans un vrai navigateur, à la taille
d'un téléphone, et joue la station A1 du début à la fin, comme le ferait un joueur.
À chaque pas il écrit une ligne : ce qu'il vérifie, puis True (c'est bon) ou False.

Il vérifie en particulier ce que le prototype apporte de neuf :
  - la page de calcul, dont les lignes restent ;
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

        # ---- 6. La page : quatre scènes ------------------------------------------------
        # Scène 1 : une mauvaise réponse d'abord, pour voir sa conséquence.
        bouton("−0,25 cm/s")
        print("6 page, scène 1 | mauvaise réponse, sa conséquence :", "vingt secondes" in texte(), "| pas de suite :", page.get_by_role("button", name="Scène suivante").count() == 0)
        bouton("−5,0 cm/s")
        l = lignes_de_la_page()
        print("  bonne réponse :", any("= −5,0 cm/s écrite par toi" in x for x in l), "| la répétition est calculée :", any("−14,4 cm/s calculée par l'application" in x for x in l))
        bouton("Scène suivante")
        # Scène 2.
        bouton("−9,4 cm/s")
        print("  scène 2 | mauvaise réponse :", "vingt fois plus grand" in texte())
        bouton("−188 cm/s")
        t = texte()
        print("  bonne réponse :", "0,19 N" in t and "0,188 N" in t, "| la loi est admise :", any("Loi du mouvement" in x and x.endswith("admise") for x in lignes_de_la_page()))
        bouton("Scène suivante")
        # Scène 3 : la règle, puis le témoin.
        print("  scène 3 | la formule est dessinée :", page.locator(".katex").count() >= 1, "| pas encore de témoin :", page.locator("rect.temoin").count() == 0)
        bouton("4,500 cm")
        print("  mauvaise réponse :", "sans le ressort" in texte())
        bouton("4,025 cm")
        bouton("Brancher la règle sur le film", 300)
        print("  règle branchée | témoin dessiné :", page.locator("rect.temoin").count() == 1, "| tableau :", "4,025" in texte() and "4,03" in texte())
        for _ in range(10):
            bouton("Image suivante", 60)
        t = texte()
        print("  image 10 | rappel du pari :", "Ton pari : oui, exactement" in t, "| règle −4,997 contre film −5,00 :", "−4,997" in t.replace("-", "−") and "−5,00" in t.replace("-", "−"))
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

        # ---- 7. Épreuve ------------------------------------------------------------------
        bouton("0,050 s", 2600)            # un essai dure 2,1 s
        print("7 épreuve | pas de 0,05 s :", any("Pas de 0,050 s : un aller-retour en 0,989 s" in x for x in lignes_de_la_page()))
        bouton("0,200 s", 2600)
        print("  pas de 0,2 s :", any("un aller-retour en 0,918 s" in x for x in lignes_de_la_page()), "| pas encore de suite :", page.get_by_role("button", name="Voir la trouvaille").count() == 0)
        bouton("0,350 s", 2600)
        print("  pas de 0,35 s | la règle s'emballe :", any("Pas de 0,350 s : la règle s'emballe" in x for x in lignes_de_la_page()), "| le témoin est sorti :", page.locator("text=le témoin est sorti").count() == 1)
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
