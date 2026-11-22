# Joue l'épisode M6 « La machine à prévoir » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m6.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - bouton("texte")  touche le bouton qui porte exactement ce texte ;
#   - texte()          rend tout le texte affiché par l'épisode, sur une seule ligne ;
#   - vue("nom")       prend une photo de la page entière, rangée dans le dossier « vues » ;
#   - "…" in texte()   vaut True si ce morceau de phrase est à l'écran.
# Les lignes sont longues, et plusieurs gestes s'y suivent, séparés par des points-virgules :
# une ligne correspond à un moment de l'épisode.
import subprocess, time
from playwright.sync_api import sync_playwright
from commun import VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur
srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/m6-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()).split(" ")[-1] for v in page.locator(".valeurs button").all())

        # Le monocorde : un dessin de 340 sur 150 ; la corde va de x = 30 (0 cm) à x = 310 (65 cm), à la hauteur 62.
        def chevalet(centimetres, depuis=None):
            """Fait glisser le chevalet (ou le doigt) jusqu'à une longueur donnée, en centimètres."""
            dessin = page.locator("svg.dessin").first; dessin.scroll_into_view_if_needed(); cadre = dessin.bounding_box()
            ecran = lambda cm: (cadre["x"] + (30 + cm * 280 / 65) / 340 * cadre["width"], cadre["y"] + 62 / 150 * cadre["height"])
            a, b = ecran(depuis if depuis is not None else 60); page.mouse.move(a, b); page.mouse.down()
            a, b = ecran(centimetres); page.mouse.move(a, b, steps=6); page.mouse.up(); page.wait_for_timeout(150)
        def pincer(): bouton("Pincer la corde", 900)

        # 0. L'accueil
        carte = page.locator("text=La machine à prévoir").first; print("0 accueil | carte M6 :", carte.count() == 1); carte.click(); page.wait_for_timeout(400)

        # 1. L'accroche : tirer la corde (dessin de 340 sur 150)
        t = texte(); print("1 accroche :", "Berlin, 2 octobre 1746" in t and "d'Alembert" in t, "| question pas encore :", "n'importe quel dessin" not in t)
        cadre = page.locator("svg.dessin").first.bounding_box()
        ecran = lambda x, y: (cadre["x"] + x / 340 * cadre["width"], cadre["y"] + y / 150 * cadre["height"])
        a, b = ecran(170, 75); page.mouse.move(a, b); page.mouse.down(); a, b = ecran(115, 28); page.mouse.move(a, b, steps=6); page.mouse.up(); page.wait_for_timeout(200)
        t = texte(); print("  corde tirée :", "Tu viens de dessiner une forme à la main" in t, "| le dessin n'a pas bougé :", abs(page.locator("svg.dessin").first.bounding_box()["y"] - cadre["y"]) < 0.5); vue("1-accroche")
        bouton("Seulement pour les dessins réguliers"); print("  avis noté :", "Ton avis est noté" in texte()); bouton("Écouter une corde")

        # 2. Le dispositif
        print("2 dispositif | repos :", "La corde est au repos" in texte(), "|", valeurs())
        bouton("Pincer la corde", 150); vue("2a-vibre"); page.wait_for_timeout(800); print("  corde entière :", valeurs(), "|", "un La grave" in texte())
        chevalet(40); print("  chevalet à 40 cm :", valeurs(), "| la fréquence n'est plus affichée :", page.locator("button.valeur").count() == 1)
        pincer(); print("  pincée :", valeurs()); vue("2b-quarante"); bouton("Continuer")

        # 3. L'échauffement
        bouton("6"); print("3 échauffement | 6 :", "ajouter 1" in texte()); bouton("7"); bouton("Question suivante")
        bouton("2631,3"); print("  45° :", "la corde est plus longue" in texte()); bouton("Entre les deux : la table ne le dit pas"); bouton("Question suivante")
        bouton("5"); print("  5 :", "il n'y en a que 2" in texte()); bouton("2"); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "La note monte-t-elle" in texte()); vue("4-pari"); bouton("Elle descend : la fréquence est divisée par deux"); bouton("Mesurer")

        # 5. Les mesures
        print("5 mesures | à faire :", "Mesure d'abord la corde entière" in texte())
        pincer(); print("  corde entière :", valeurs(), "|", "Mesure la moitié de la corde" in texte())
        chevalet(32.2); print("  repère 1/2 :", valeurs(), "|", "sur le repère 1/2" in texte()); pincer()
        t = texte(); print("  moitié :", valeurs(), "| octave :", "La note monte d'une octave" in t, "| rappel du pari :", "Ton pari : la note descend" in t); vue("5a-moitie")
        chevalet(43.6, 32.5); pincer(); print("  deux tiers :", valeurs())
        chevalet(48.5, 43.3); pincer(); print("  trois quarts :", valeurs())
        chevalet(20, 48.7); pincer(); print("  20 cm :", valeurs(), "| tableau :", " ".join(page.locator("table.mesures").inner_text().split())); vue("5b-cinq-mesures")
        bouton("Placer les mesures sur un graphique"); print("  courbe :", page.locator("circle.point").count(), "points |", "ils se courbent" in texte()); vue("5c-courbe")
        bouton("Mettre 1 ÷ L en bas"); print("  tableau :", " ".join(page.locator("table.mesures").inner_text().split())); vue("5d-droite")
        bouton("La fréquence est proportionnelle à la longueur"); print("  mauvaise :", "Ce n'est pas une proportion" in texte())
        bouton("La fréquence est proportionnelle à 1 ÷ L"); t = texte(); print("  bonne :", "c'est l'octave" in t and "c'est la quinte" in t and "c'est la quarte" in t)
        bouton("Regarder la corde de plus près")

        # 6. Les formes superposées
        print("6 formes | départ :", "Aucune forme n'est encore ajoutée" in texte()); vue("6a-triangle")
        bouton("Ajouter la forme numéro 1", 300); print("  n° 1 :", valeurs(), "|", "un ventre, tout rond" in texte()); vue("6b-une")
        bouton("Ajouter la forme numéro 2", 300); print("  n° 2 :", valeurs(), "|", "220 Hz" in texte())
        bouton("Ajouter la forme numéro 3", 300); print("  n° 3 :", valeurs(), "|", "sa part est nulle" in texte()); vue("6c-trois")
        bouton("Ajouter la forme numéro 4", 300); bouton("Ajouter la forme numéro 5", 300); t = texte()
        print("  n° 5 :", valeurs(), "|", "550 Hz" in t, "| suite :", "ne sonne pas comme un sifflet" in t); vue("6d-cinq")
        for numero in (6, 7, 8): bouton(f"Ajouter la forme numéro {numero}", 300)
        print("  huit formes | plus de bouton :", page.get_by_role("button", name="Ajouter la forme numéro 8").count() == 0); vue("6e-huit")
        bouton("L'écrire en formule")

        # 7. La formule
        bouton("Calculer v avec Giac", 2500); t = texte(); print("7 formule | vitesse :", valeurs(), "|", "143 mètres par seconde" in t); vue("7a-vitesse")
        bouton("Faire marcher la règle"); bouton("L = 40 cm", 2500); print("  prévision :", valeurs()); vue("7b-prevision")
        bouton("Vérifier : pincer la corde à 40 cm", 900); t = texte(); print("  vérification :", valeurs(), "|", "La machine avait prévu juste" in t); vue("7c-verifie")
        bouton("L = 26 cm", 2500); print("  autre longueur :", valeurs())
        bouton("Et la tension de la corde ?")
        bouton("Diviser les deux membres par 2L"); print("  mauvais geste :", "elle s'enfoncerait" in texte())
        bouton("Multiplier les deux membres par 2L", 1800); print("  geste 1 :", "Giac a vérifié" in texte())
        bouton("Mettre les deux membres au carré", 1800); bouton("Multiplier les deux membres par μ", 1800); vue("7d-gestes")
        bouton("Calculer la tension avec Giac", 2500); t = texte(); print("  tension :", valeurs(), "|", "Une centaine de newtons" in t); vue("7e-tension")
        bouton("Le défi")

        # 8. Le défi
        print("8 défi | départ :", valeurs(), "|", "Fais glisser ton doigt" in texte())
        chevalet(40); pincer(); print("  doigt à 40 cm :", valeurs(), "|", "Note trop grave" in texte()); vue("8a-trop-grave")
        chevalet(25, 40); pincer(); print("  doigt à 25 cm :", valeurs(), "|", "Note trop aiguë" in texte())
        chevalet(32.4, 25); pincer(); t = texte(); print("  doigt au milieu :", valeurs(), "|", "220 Hz : c'est la note demandée" in t and "la douzième case" in t); vue("8b-octave")
        bouton("La note suivante")
        bouton("Diviser les deux membres par L"); print("  mauvais geste :", "il y serait deux fois" in texte())
        bouton("Multiplier les deux membres par L", 1800); bouton("Diviser les deux membres par f", 1800); vue("8c-retourner")
        bouton("S'en servir pour 165 Hz"); bouton("Calculer L avec Giac", 2500); print("  longueur calculée :", valeurs()); vue("8d-calcul")
        chevalet(43.5); pincer(); t = texte(); print("  doigt à 43,3 cm :", valeurs(), "|", "165 Hz : c'est la note demandée" in t and "la machine, retournée" in t); vue("8e-quinte")
        bouton("Et chez toi ?"); print("  chez soi :", "un gros élastique" in texte()); vue("8f-chez-soi"); bouton("Continuer")

        # 9. La trouvaille, la carte, la porte
        t = texte(); print("9 trouvaille :", all(mot in t for mot in ["Une fonction", "La variable", "Image et antécédent", "La courbe représentative"]), "| pastilles :", page.locator(".pastille").count()); vue("9-trouvaille")
        bouton("Continuer")
        t = texte(); print("10 carte | avant :", "Donne ton avis" in t, "| Euler :", "Euler, 1748" in t and "publiée en 2015" in t)
        page.get_by_role("button", name="Vrai", exact=True).nth(0).click(); page.wait_for_timeout(200); print("  marteaux :", "C'est une légende, et elle est fausse." in texte())
        page.get_by_role("button", name="Vrai", exact=True).nth(1).click(); page.wait_for_timeout(200)
        t = texte(); print("  mot :", "C'est vrai." in t, "| bonus :", "Daniel Bernoulli" in t)
        page.get_by_text("Les sources de cette carte").click(); page.wait_for_timeout(200); print("  sources :", page.locator(".sources li").count()); vue("10-carte")
        bouton("Continuer")
        print("11 porte :", "Une porte, encore fermée" in texte()); bouton("Avec des moyennes, sur des durées de plus en plus courtes")
        t = texte(); print("  pari noté :", "Cette porte reste fermée" in t, "| fin :", "Fin de l'épisode M6, et de la ligne de la mesure" in t); vue("11-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Berlin" in texte())
        print("erreurs :", erreurs)
        nav.close()
finally:
    arreter_le_serveur(srv)
