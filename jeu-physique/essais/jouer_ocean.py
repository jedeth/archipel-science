# -*- coding: utf-8 -*-
"""
ESSAI DE L'OCÉAN
================
L'océan montre tout ce qui est prévu : quatre mers, leurs archipels, leurs îles, et les
cartes à gagner sur chaque île (voir src/ocean/Ocean.svelte).

MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python jouer_ocean.py
Le script ouvre le jeu dans Chrome, à la taille d'un téléphone puis d'un écran large,
et imprime True ou False à chaque vérification. Un False désigne ce qui a changé.
Les photos d'écran vont dans essais/vues/ (ocean-*.png).

Pour photographier aussi chaque île de la planche de relecture (trente-deux photos,
ocean-planche-*.png), de quoi relire les cent quatre-vingt-un dessins un par un :
                                       python jouer_ocean.py planche

COMMENT LIRE LE SCRIPT
    - texte() : tout ce qui est écrit à l'écran.
    - memoire(...) : écrit un parcours dans le carnet du navigateur, comme si le joueur
      avait déjà traversé des étapes. Une carte de l'océan est gagnée quand son étape est
      traversée.
    - aller("#ocean-ile-parts") : ouvre le jeu directement à cet endroit de l'océan.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from commun import ADRESSE, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
AVEC_LA_PLANCHE = "planche" in sys.argv[1:]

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

        # Le texte de l'écran, en minuscules. Les petits titres sont écrits « L'idée » mais
        # affichés « L'IDÉE » (c'est le style qui les met en capitales) : pour les chercher
        # sans se soucier de la casse, on compare tout en minuscules.
        def minuscules():
            return texte().lower()

        def photo(nom, entiere=False):
            page.screenshot(path=f"{VUES}/ocean-{nom}.png", full_page=entiere)

        def memoire(traverses, dernier):
            page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                          [CLE_DU_CARNET, json.dumps({"traverses": traverses, "dernier": dernier})])

        # L'adresse n'est lue qu'au chargement : pour changer de « # », il faut recharger.
        def aller(diese):
            page.goto(ADRESSE + diese)
            page.reload()
            page.wait_for_timeout(900)

        # La page ne doit jamais déborder sur le côté.
        def tient_en_largeur():
            return page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")

        # ------------------------------------------------------- 1. de la carte à l'océan
        print("1. DE LA CARTE À L'OCÉAN (téléphone)")
        page.goto(ADRESSE + "?retour=/")
        page.wait_for_timeout(900)
        barre = page.locator("header.barre")
        # Depuis le 22/12/2026 (un seul monde), le bouton « Océan » est la vue d'ensemble : le zoom arrière.
        print("  la barre porte le bouton « Vue d'ensemble » :", barre.locator("[data-zoom-arriere]").count() == 1)
        droite = page.evaluate("Math.max(...[...document.querySelectorAll('header.barre > *')].map((e) => e.getBoundingClientRect().right))")
        print("  avec le lien « Exercices », la barre tient dans l'écran :", droite <= 384 and tient_en_largeur(), droite)
        # Aucun bouton sur deux lignes (44 points de haut, pas plus) et le titre entier.
        hauts = page.evaluate("[...document.querySelectorAll('header.barre .petit-bouton')].map((e) => e.getBoundingClientRect().height)")
        entier = page.evaluate("(() => { const h = document.querySelector('header.barre h1'); return h.scrollWidth <= h.clientWidth; })()")
        print("  les boutons tiennent sur une ligne, le titre est entier :", max(hauts) <= 45 and entier, hauts)
        page.evaluate("window.scrollTo(0, 0)")
        photo("0-barre-de-la-carte")
        barre.locator("[data-zoom-arriere]").click()
        page.wait_for_timeout(600)
        print("  l'océan s'ouvre sur les quatre mers :", "Les quatre mers" in texte() and page.locator("button.mer").count() == 4)
        print("  le compte des îles :", "85 îles sont prévues. 54 ont déjà leur nom, leurs étapes et leurs cartes. 54 sont dessinées sur la carte du jeu, et on joue déjà sur 47." in texte())
        # 332 cartes depuis le 14 décembre 2026 (les seize des lots 4 et 6, les six des lots 15 et 16, les six de « La maquette », les six du lot 7 et les quatre du lot 8, des talons de seconde) ; ce script disait encore 286.
        # Le même jour, une île de plus (« La maquette ») : 85 prévues, 54 préparées et dessinées ; on joue sur 46 (le script disait encore 38), 47 avec « La pente ». 333 cartes avec tri14, 334 avec chaud15, 337 avec compas14 à 16.
        print("  aucune carte gagnée au départ :", "Cartes gagnées : 0 sur 353" in texte())
        print("  deux mers ouvertes, deux dans la brume :", page.locator("button.mer.fermee").count() == 2)
        print("  pas de fil d'Ariane tout en haut :", page.locator("nav.fil").count() == 0)
        print("  la page tient en largeur :", tient_en_largeur())
        photo("1-les-quatre-mers", entiere=True)

        # ------------------------------------------------------- 2. on descend
        print("2. UNE MER, UN ARCHIPEL, UNE ÎLE")
        page.locator("button.mer[data-mer=ecole]").click()
        page.wait_for_timeout(600)
        print("  la mer d'école : onze archipels :", page.locator(".archipel").count() == 11 and "La mer d'école" in texte())
        print("  le fil d'Ariane :", page.locator("nav.fil li").all_inner_texts() == ["L'océan", "La mer d'école"])
        print("  la page est remontée en haut :", page.evaluate("window.scrollY") == 0)
        print("  la page tient en largeur :", tient_en_largeur())
        photo("2-la-mer-d-ecole", entiere=True)

        page.locator("button.archipel[data-archipel=nombres]").click()
        page.wait_for_timeout(600)
        print("  l'archipel des Nombres : six îles :", page.locator("button.ile").count() == 6 and "Les parts du gâteau" in texte())
        # Les six îles des Nombres sont dessinées sur la carte du jeu. Sur cinq d'entre elles,
        # aucune étape ne se joue : l'océan le dit, et ne leur donne pas l'étoile. La sixième,
        # « Les parts du gâteau », a cinq étapes qui se jouent : elle porte l'étoile.
        print("  cinq îles « sur la carte, en construction » :", texte().count("Sur la carte, en construction") == 5 and "En préparation" not in texte())
        print("  une seule étoile, celle des parts du gâteau :", page.locator("button.ile .etoile").count() == 1 and page.locator("button.ile[data-ile=parts] .etoile").count() == 1)
        print("  la page tient en largeur :", tient_en_largeur())
        photo("3-l-archipel-des-nombres", entiere=True)

        # Une île jouable : la toucher y entre (la carte) ; sa fiche est derrière « Sa fiche » (22/12/2026).
        page.locator("[data-fiche=parts]").click()
        page.wait_for_timeout(900)
        print("  la fiche de l'île :", "l'idée" in minuscules() and "ce qu'on y fera" in minuscules() and "C'est un petit jeu nouveau." in texte())
        print("  huit étapes, cinq cartes :", page.locator("ol.etapes li").count() == 8 and page.locator("button.case").count() == 5)
        print("  cinq étapes s'y jouent, trois sont en construction :", "Sur la carte du jeu : 5 étapes sur 8 se jouent." in texte() and page.locator("ol.etapes li").filter(has_text="se joue sur la carte").count() == 5 and page.locator("ol.etapes li").filter(has_text="en construction").count() == 3)
        print("  un bouton mène à l'île sur la carte :", page.locator("button", has_text="Entrer sur l'île").count() == 1)
        print("  l'étoile est sur la fiche :", page.locator("article.fiche .etoile").count() == 1)
        print("  les cinq cartes sont de dos :", page.locator("button.case .dos").count() == 5 and page.locator("button.case .recto").count() == 0)
        print("  le fil d'Ariane, complet :", page.locator("nav.fil li").all_inner_texts() == ["L'océan", "La mer d'école", "Les Nombres", "Les parts du gâteau"])
        print("  la page tient en largeur :", tient_en_largeur())
        photo("4-la-fiche-des-parts", entiere=True)

        # Une carte pas encore gagnée : la boîte dit comment la gagner.
        page.locator("button.case[data-etape=parts2]").click()
        page.wait_for_timeout(500)
        boite = page.locator("dialog.couche")
        print("  une carte de dos s'ouvre et dit où elle se gagne :", "Elle se gagne à l'étape 2, « Deux pizzas, la même faim »." in boite.inner_text() and "Cette étape se joue sur la carte." in boite.inner_text())
        print("  on ne peut pas la retourner :", boite.locator("button.retourner").count() == 0)
        photo("5-une-carte-de-dos")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        print("  la touche Échap ferme la boîte :", not boite.is_visible())

        # On remonte par le fil d'Ariane.
        page.locator("nav.fil button", has_text="La mer d'école").click()
        page.wait_for_timeout(500)
        print("  le fil d'Ariane remonte à la mer :", page.locator(".archipel").count() == 11)
        page.locator("[data-zoom-avant]").click()
        page.wait_for_timeout(700)
        print("  « De près » ramène à la carte du jeu :", page.locator("div.ecran-carte").count() == 1)
        page.locator("[data-zoom-arriere]").click()
        page.wait_for_timeout(500)
        # Depuis le 22/12/2026, reculer de la carte pose l'océan sur l'archipel de l'étape regardée.
        print("  et l'océan se rouvre sur l'archipel de l'étape regardée :", page.locator("button.ile").count() > 0 and len(page.locator("nav.fil li").all_inner_texts()) == 3)

        # ------------------------------------------------------- 3. une carte gagnée
        print("3. UNE CARTE GAGNÉE")
        memoire(["air1"], "air1")
        aller("#ocean-ile-air")
        print("  l'île de l'air est sur la carte du jeu :", "Sur la carte du jeu : 1 étape sur 12 se joue." in texte())
        print("  douze étapes, la première traversée :", page.locator("ol.etapes li").count() == 12 and page.locator("ol.etapes li.traversee").count() == 1)
        print("  une carte de face, quatre de dos :", page.locator("button.case .recto").count() == 1 and page.locator("button.case .dos").count() == 4)
        print("  « Tu en as 1 sur 5 » :", "Tu en as 1 sur 5." in texte())
        print("  le bouton vers la carte du jeu :", page.locator("button", has_text="Entrer sur l'île").count() == 1)
        photo("6-la-fiche-de-l-air", entiere=True)
        page.locator("button.case[data-etape=air1]").click()
        page.wait_for_timeout(700)
        boite = page.locator("dialog.couche")
        print("  la carte gagnée s'ouvre en grand, avec son dessin :", boite.locator(".recto .figure svg").count() == 1 and boite.locator(".recto .figure svg > *").count() > 3)
        photo("7-la-carte-gagnee-recto")
        boite.locator("button.retourner").click()
        page.wait_for_timeout(900)
        print("  elle se retourne : la règle au verso :", "la règle" in boite.inner_text().lower() and boite.locator("button.retourner").inner_text().strip().endswith("Revoir le recto"))
        deborde = boite.locator(".verso .panneau").evaluate("(e) => e.scrollHeight - e.clientHeight")
        print("  le verso tient dans son panneau :", deborde <= 1, deborde)
        photo("8-la-carte-gagnee-verso")
        page.keyboard.press("Escape")
        aller("#ocean")
        print("  l'océan compte la carte :", "Cartes gagnées : 1 sur 353" in texte())
        aller("#ocean-archipel-souffle")
        print("  l'archipel dit « Sur la carte » pour l'île de l'air :", page.locator("button.ile[data-ile=air] .etat.dans-le-jeu").count() == 1 and "1 gagnée" in page.locator("button.ile[data-ile=air]").inner_text())
        photo("9-l-archipel-du-souffle", entiere=True)

        # ------------------------------------------------------- 4. les mers dans la brume
        print("4. DANS LA BRUME")
        aller("#ocean-mer-large")
        print("  le grand large : huit archipels, aucun où entrer :", page.locator(".archipel.embrume").count() == 8 and page.locator("button.archipel").count() == 0)
        print("  vingt-sept îles à venir :", "27 dans la brume" in texte())
        photo("10-le-grand-large", entiere=True)
        aller("#ocean-mer-machines")
        print("  la mer des machines : quatre archipels, dont un dans la brume :", page.locator(".archipel").count() == 4 and page.locator(".archipel.embrume").count() == 1)
        photo("11-la-mer-des-machines", entiere=True)
        aller("#ocean-archipel-courbes")
        print("  un archipel à moitié dans la brume le dit :", "2 autres îles sont encore dans la brume." in texte())
        aller("#ocean-ile-ressort")
        print("  une île des débuts a sa fiche, sans carte de l'océan :", "les 11 étapes du sentier" in minuscules() and page.locator("button.case").count() == 0)
        # Une île qui n'existe encore que dans l'océan : rien ne mène à la carte du jeu.
        aller("#ocean-ile-balance")
        print("  une île en préparation : pas de bouton vers la carte :", "En préparation : rien ne s'y joue encore." in texte() and page.locator("button", has_text="Entrer sur l'île").count() == 0)
        print("  ni étoile :", page.locator("article.fiche .etoile").count() == 0)
        aller("#ocean-archipel-inconnue")
        print("  son archipel la dit « en préparation » :", "En préparation" in texte())
        aller("#ocean-ile-nimportequoi")
        print("  une adresse inconnue mène à l'océan entier :", "Les quatre mers" in texte())

        # ------------------------------------------------------- 5. la planche de relecture
        print("5. LA PLANCHE DE RELECTURE")
        aller("#ocean-cartes")
        # Le navigateur ne dessine une île de la planche que lorsqu'elle approche de l'écran.
        # Pour tout mesurer d'un coup, on lui demande de tout dessiner.
        page.add_style_tag(content=".planche .ile { content-visibility: visible !important; }")
        page.wait_for_timeout(2500)
        # Toutes les cartes de l'océan : 353 depuis le 15 décembre 2026, avec tri14, chaud15, compas14 à 16, ciel13, pousser12 et rayon15, puis parts9, parts10, briques9 et geants11, puis ciel14, tri15 et chou12, puis chaud16 et tambour8, puis balance12, puis robot10, puis sondage11 et chou13 (ce script disait encore 259).
        print("  trois cent cinquante-trois cartes, recto et verso :", page.locator(".planche li[data-etape]").count() == 353 and page.locator(".planche .verso").count() == 353)
        sans_dessin = page.evaluate("[...document.querySelectorAll('.planche li[data-etape]')].filter((li) => li.querySelectorAll('.recto .figure svg > *').length < 3).map((li) => li.dataset.etape)")
        print("  chaque recto a son dessin :", sans_dessin == [], sans_dessin)
        trop_longs = page.evaluate("[...document.querySelectorAll('.planche li[data-etape]')].filter((li) => { const e = li.querySelector('.verso .panneau'); return e.scrollHeight > e.clientHeight + 1; }).map((li) => li.dataset.etape)")
        print("  chaque verso tient dans son panneau :", trop_longs == [], trop_longs)
        print("  la page tient en largeur :", tient_en_largeur())

        # ------------------------------------------------------- 6. sur un écran large
        print("6. SUR UN ÉCRAN LARGE")
        page.set_viewport_size({"width": 1280, "height": 800})
        aller("#ocean")
        print("  l'océan prend toute la largeur :", page.locator("#app.large").count() == 1 and page.locator("button.mer").first.bounding_box()["width"] > 900)
        photo("12-large-les-quatre-mers", entiere=True)
        aller("#ocean-mer-ecole")
        colonnes = len(set(round(b["x"]) for b in [a.bounding_box() for a in page.locator(".archipel").all()]))
        print("  les archipels se rangent en plusieurs colonnes :", colonnes >= 3, colonnes)
        photo("13-large-la-mer-d-ecole", entiere=True)
        aller("#ocean-archipel-nombres")
        photo("14-large-l-archipel-des-nombres", entiere=True)
        aller("#ocean-ile-air")
        print("  la fiche reste une colonne lisible :", page.locator("article.fiche").bounding_box()["width"] <= 720)
        photo("15-large-la-fiche-de-l-air", entiere=True)
        aller("#ocean-cartes")
        page.add_style_tag(content=".planche .ile { content-visibility: visible !important; }")
        page.wait_for_timeout(2500)
        trop_longs = page.evaluate("[...document.querySelectorAll('.planche li[data-etape]')].filter((li) => { const e = li.querySelector('.verso .panneau'); return e.scrollHeight > e.clientHeight + 1; }).map((li) => li.dataset.etape)")
        print("  sur écran large aussi, chaque verso tient :", trop_longs == [], trop_longs)
        if AVEC_LA_PLANCHE:
            iles = page.locator(".planche .ile")
            for i in range(iles.count()):
                iles.nth(i).screenshot(path=f"{VUES}/ocean-planche-{i + 1:02d}.png")
            print("  photos de la planche :", iles.count())

        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
