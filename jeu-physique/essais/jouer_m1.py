# Joue la première partie de l'épisode M1 dans Chrome, à la taille d'un téléphone, comme le ferait un joueur.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m1.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - bouton("texte")  touche le bouton qui porte exactement ce texte ;
#   - texte()          rend tout le texte affiché par l'épisode, sur une seule ligne ;
#   - vue("nom")       prend une photo de la page entière, rangée dans le dossier « vues » ;
#   - "…" in texte()   vaut True si ce morceau de phrase est à l'écran.
# Les lignes sont longues, et plusieurs gestes s'y suivent, séparés par des points-virgules :
# une ligne correspond à un moment de l'épisode.
import subprocess, time, math
from playwright.sync_api import sync_playwright
from commun import VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur
srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("console", lambda m: erreurs.append(m.text[:160]) if m.type == "error" else None)
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(1500)

        def dans(selecteur, x, y, largeur, hauteur):
            """Change un point du dessin (coordonnées du viewBox) en point de l'écran."""
            b = page.locator(selecteur).bounding_box()
            return b["x"] + x / largeur * b["width"], b["y"] + y / hauteur * b["height"]
        def glisser(a, b, pas=12):
            page.mouse.move(*a); page.mouse.down(); page.mouse.move(*b, steps=pas); page.mouse.up()
        def bouton(texte): page.get_by_role("button", name=texte, exact=True).click(); page.wait_for_timeout(150)
        def texte(): return " ".join(page.locator("main").inner_text().split())

        # 0. L'accueil : la carte de l'épisode
        carte = page.locator("button.carte", has_text="Le carré de la diagonale"); carte.scroll_into_view_if_needed()
        page.screenshot(path=f"{VUES}/m1-0-accueil.png"); carte.click(); page.wait_for_timeout(300)
        # 1. L'accroche
        print("1 accroche | avant :", "touche une des lignes claires" in texte())
        page.locator("g[aria-label='Ligne 5']").click(); page.wait_for_timeout(150)
        t = texte(); print("  ligne 5 :", "1 ; 5, c'est-à-dire 1 × 60 + 5 = 65" in t, "| 1 ; 37 … = 97 :", "1 × 60 + 37 = 97" in t)
        page.locator("g[aria-label='Ligne 1']").click(); page.wait_for_timeout(150)
        print("  ligne 1 :", "2 × 60 + 49 = 169" in texte()); page.screenshot(path=f"{VUES}/m1-1-accroche.png", full_page=True)
        bouton("Voir un champ")
        # 2. Le dispositif : un essai raté, puis la corde tendue
        glisser(dans("svg.champ", 70, 200, 340, 250), dans("svg.champ", 170, 120, 340, 250)); page.wait_for_timeout(150)
        print("2 dispositif | essai lâché au milieu :", "La corde revient" in texte())
        glisser(dans("svg.champ", 70, 200, 340, 250), dans("svg.champ", 268, 52, 340, 250)); page.wait_for_timeout(150)
        print("  corde tendue :", "Combien mesure-t-elle" in texte()); page.screenshot(path=f"{VUES}/m1-2-dispositif.png", full_page=True)
        bouton("S'échauffer")
        # 3. L'échauffement
        bouton("12"); print("3 échauffement | q1, réponse 12 :", "3 carreaux débordent" in texte()); page.screenshot(path=f"{VUES}/m1-3a-q1.png")
        bouton("9"); bouton("Question suivante")
        bouton("12,5"); print("  q2, réponse 12,5 :", "156 carreaux" in texte()); bouton("5"); bouton("Question suivante")
        # q3 : on glisse sur chaque rangée des deux carrés (pas 44, origine 16 ; 4)
        for r in range(4):   # le carré de 4 : colonnes 0 à 3
            glisser(dans("svg.a-compter", 16 + 0.5 * 44, 4 + (r + 0.5) * 44, 340, 316), dans("svg.a-compter", 16 + 3.5 * 44, 4 + (r + 0.5) * 44, 340, 316))
        print("  q3, après le carré de 4 :", "Carré du côté de 3 : 0 · Carré du côté de 4 : 16" in texte())
        for r in range(4, 7):  # le carré de 3 : colonnes 4 à 6
            glisser(dans("svg.a-compter", 16 + 4.5 * 44, 4 + (r + 0.5) * 44, 340, 316), dans("svg.a-compter", 16 + 6.5 * 44, 4 + (r + 0.5) * 44, 340, 316))
        print("  q3, fin :", "Carré du côté de 3 : 9 · Carré du côté de 4 : 16" in texte()); page.screenshot(path=f"{VUES}/m1-3c-q3.png", full_page=True)
        bouton("Commencer")
        # 4. Le pari
        page.screenshot(path=f"{VUES}/m1-4-pari.png", full_page=True)
        bouton("Plus"); print("4 pari :", "Ton pari est noté : « Plus »" in texte()); bouton("Compter le grand carré")
        # 5. Compter : la fausse piste, l'indice, puis les quatre coins
        page.mouse.click(*dans("svg.dessin", 16 + 3.5 * 44, 4 + 3.5 * 44, 340, 316)); page.wait_for_timeout(150)
        print("5 compter | intérieur touché :", "13 carreaux entiers seulement" in texte()); page.screenshot(path=f"{VUES}/m1-5a-entiers.png", full_page=True)
        bouton("Un indice"); print("  indice :", "7 rangées de 7" in texte())
        for (cx, cy) in [(1, 1.3), (6, 1), (6, 6), (1, 6)]:
            page.mouse.click(*dans("svg.dessin", 16 + cx * 44, 4 + cy * 44, 340, 316)); page.wait_for_timeout(100)
        t = texte(); print("  quatre coins :", "il reste le grand carré, 25 carreaux" in t); page.screenshot(path=f"{VUES}/m1-5b-coins.png", full_page=True)
        bouton("Comparer")
        # 6. La jauge, puis l'angle
        t = texte(); print("6 jauge :", "9 + 16 = 25" in t, "| rappel du pari :", "Ton pari : le grand carré contient plus" in t)
        page.screenshot(path=f"{VUES}/m1-6a-jauge.png", full_page=True)
        bouton("Et si l'angle change ?")
        def sommet(angle, rayon=84): return dans("svg.figure", 140 + rayon * math.cos(math.radians(angle)), 190 - rayon * math.sin(math.radians(angle)), 340, 264)
        glisser(sommet(90), sommet(75)); page.wait_for_timeout(150)
        angle75 = page.locator("svg.figure text.angle").text_content(); valeur75 = page.locator("svg.figure text.grand-nombre").text_content()
        print("  poussé à 75° : angle affiché", angle75, "| grand carré", valeur75, "| annonce :", "Je compte pour toi" in texte())
        page.screenshot(path=f"{VUES}/m1-6b-ferme.png", full_page=True)
        glisser(sommet(75), sommet(110)); page.wait_for_timeout(150)
        print("  poussé à 110° : angle affiché", page.locator("svg.figure text.angle").text_content(), "| grand carré", page.locator("svg.figure text.grand-nombre").text_content())
        glisser(sommet(110), sommet(91)); page.wait_for_timeout(150)
        print("  lâché à 91° (aimant) : angle affiché", page.locator("svg.figure text.angle").text_content(), "| grand carré", page.locator("svg.figure text.grand-nombre").text_content())
        bouton("Ouvrir de 5°"); print("  bouton +5° :", page.locator("svg.figure text.angle").text_content()); bouton("Fermer de 5°")
        bouton("Pour tous les angles"); print("  mauvaise conclusion :", "29,2 carreaux" in texte())
        bouton("Seulement pour l'angle droit"); print("  bonne conclusion :", "L'égalité ne tient qu'à 90°" in texte())
        page.screenshot(path=f"{VUES}/m1-6c-conclusion.png", full_page=True)
        # la fiche d'origine d'une valeur calculée par l'application
        bouton("Ouvrir de 5°"); bouton("Ouvrir de 5°")
        page.locator(".jauge .ligne").nth(1).locator("button").click(); page.wait_for_timeout(300)
        fiche = " ".join(page.locator(".fiche").inner_text().split()); print("  fiche d'origine à 100° :", fiche[:230])
        page.screenshot(path=f"{VUES}/m1-6d-fiche.png")
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        print("  fiche refermée :", page.locator(".fiche").count() == 0)
        bouton("Fermer de 5°"); bouton("Fermer de 5°"); bouton("Continuer")
        # 7. La suite : l'épisode continue avec les baguettes (jouées par jouer_m1_suite.py).
        print("7 baguettes (suite de l'épisode) :", "Trois baguettes mesurent 5, 12 et 13" in texte()); page.screenshot(path=f"{VUES}/m1-7-suite.png")
        bouton("Accueil"); print("  retour à l'accueil :", page.locator("button.carte").count(), "cartes")
        print("erreurs du navigateur :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
