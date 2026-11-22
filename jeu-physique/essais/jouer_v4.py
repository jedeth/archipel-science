# Joue l'épisode V4 « Le son a besoin d'air » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v4.py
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
        def grise(texte): return page.get_by_role("button", name=texte, exact=True).first.is_disabled()
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/v4-{nom}.png", full_page=True)
        # Les valeurs affichées : on ne garde que l'écriture simple (après le dernier saut de ligne).
        def valeurs(): return " | ".join(v.inner_text().split("\n")[-1].strip() for v in page.locator("button.valeur").all())
        def chrono(): return page.locator(".chronometre").first.inner_text().replace("\n", "")
        def hautDuDessin(): return page.locator("svg.dessin").first.bounding_box()["y"]

        # 0. L'accueil
        page.locator("text=Le son a besoin d'air").first.click(); page.wait_for_timeout(500)

        # 1. L'accroche : la pompe à air
        t = texte(); print("1 accroche :", "Oxford, vers 1660" in t and "Robert Boyle" in t and "on l'entend bien" in t, "|", valeurs(), "| rentrer grisé :", grise("Laisser rentrer l'air"))
        haut = hautDuDessin(); vue("1a-pleine")
        bouton("Donner un coup de pompe"); print("  un coup :", "Le tic-tac faiblit" in texte(), "|", valeurs())
        bouton("Donner un coup de pompe"); bouton("Donner un coup de pompe"); print("  trois coups :", valeurs())
        bouton("Donner un coup de pompe", 500); t = texte(); print("  quatre coups :", "presque plus rien" in t, "|", valeurs(), "| pompe grisée :", grise("Donner un coup de pompe"), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("1b-vide")
        bouton("Laisser rentrer l'air", 500); t = texte(); print("  air rendu :", "c'est l'air qui le porte" in t and "à quelle vitesse" in t, "|", valeurs()); vue("1c-fin")
        bouton("Commencer l'enquête")

        # 2. L'échauffement
        bouton("L'oreille est plus lente que l'œil"); print("2 échauffement | oreille :", "Le retard grandit avec la distance" in texte()); bouton("Le son met du temps à venir"); bouton("Question suivante")
        bouton("Il revient en arrière"); print("  seringue :", "le ressort de l'air" in texte()); bouton("Question suivante")
        bouton("La force de la secousse"); print("  force :", "C'est le milieu qui fixe la vitesse" in texte()); bouton("Le ressort et l'inertie du milieu"); vue("2-echauffement"); bouton("Commencer")

        # 3. Newton
        t = texte(); print("3 newton :", "Londres, 1687" in t and "Quelle combinaison de P et de ρ" in t, "|", valeurs())
        tuiles = page.locator(".combinaisons button")
        tuiles.nth(0).click(); page.wait_for_timeout(1500); t = texte(); print("  racine(ρ/P) :", "Giac refuse" in t and "l'inverse d'une vitesse" in t); vue("3a-refus")
        tuiles.nth(1).click(); page.wait_for_timeout(1500); print("  P/ρ :", "le carré d'une vitesse" in texte())
        tuiles.nth(3).click(); page.wait_for_timeout(1500); print("  P×ρ :", "ce n'est pas une vitesse" in texte())
        tuiles.nth(2).click(); page.wait_for_timeout(1500); t = texte(); print("  racine(P/ρ) :", "il faut une mesure" in t, "|", valeurs(), "| tuiles grisées :", tuiles.nth(0).is_disabled()); vue("3b-trouve")
        bouton("Aller écouter le canon")

        # 4. Le canon de 1738
        t = texte(); print("4 canon :", "Paris, 1738" in t and "Le canon est chargé" in t)
        bouton("Tirer le canon", 150); vue("4a-lueur"); page.wait_for_timeout(1800); print("  en route :", "Le bruit, lui, est encore en route" in texte(), "| bouton grisé :", grise("Tirer le canon")); vue("4b-en-route")
        page.wait_for_timeout(2500); t = texte(); print("  arrivé :", "Le bruit arrive enfin" in t and "qui a tort" in t, "|", valeurs()); vue("4c-arrive")
        bouton("La mesure : on a mal chronométré"); print("  pari :", "près de quatre-vingts ans" in texte()); vue("4d-pari"); bouton("Suivre Laplace")

        # 5. Laplace
        t = texte(); print("5 laplace :", "Paris, 1816" in t and "Essaie les deux façons" in t, "|", valeurs())
        bouton("Enfoncer lentement", 1800); print("  lentement :", valeurs(), "| boutons grisés :", grise("Enfoncer vite")); vue("5a-lent")
        bouton("Relâcher", 1800); bouton("Enfoncer vite", 600); t = texte(); print("  vite :", valeurs()); print("  tableau :", "113 hPa lentement" in t and "161 hPa" in t); vue("5b-vite")
        bouton("Lentement"); print("  lentement (faux) :", "la chaleur n'a pas le temps" in texte()); bouton("Vite")
        bouton("Calculer avec Giac", 1500); t = texte(); print("  formule :", "un demi pour cent" in t and "Ton pari : la mesure avait tort" in t, "|", valeurs()); vue("5c-formule")
        bouton("Refaire la mesure")

        # 6. La mesure de 1822
        t = texte(); print("6 mesure :", "21 et 22 juin 1822" in t, "| chrono :", chrono(), "|", valeurs())
        haut = hautDuDessin()
        bouton("Tirer le canon", 2500); print("  en route :", chrono(), "| bouton grisé :", grise("Tirer le canon")); vue("6a-en-route")
        page.wait_for_timeout(3400); print("  arrivé :", chrono(), "|", valeurs(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5)
        bouton("Calculer d ÷ t avec Giac", 1500); print("  mesure :", valeurs())
        bouton("Calculer la formule à 15,9 °C", 1500); t = texte(); print("  calcul :", "Mesuré : 340,9 m/s. Calculé : 340,7 m/s" in t, "|", valeurs()); vue("6b-accord")
        bouton("Pour économiser la poudre"); print("  poudre :", "aide le son dans un sens" in texte()); bouton("Pour effacer l'effet du vent"); vue("6c-fin"); bouton("Passer au défi")

        # 7. Le défi
        t = texte(); print("7 défi :", "la distance d'un bruit" in t, "| chrono :", chrono(), "|", valeurs())
        bouton("Regarder l'orage", 150); vue("7a-eclair"); page.wait_for_timeout(1500); print("  en route :", chrono()); page.wait_for_timeout(1800)
        t = texte(); print("  tonnerre :", chrono(), "|", valeurs(), "| question :", "À quelle distance la foudre" in t)
        bouton("À 3 km environ"); print("  3 km :", "environ trois secondes par kilomètre" in texte()); bouton("À 1 km environ")
        bouton("Calculer v × t avec Giac", 1500); print("  Giac :", valeurs()); vue("7b-orage")
        bouton("680 m"); print("  680 m :", "puis il est revenu" in texte()); bouton("340 m"); t = texte(); print("  340 m :", "un aller et un retour" in t and "divise par trois" in t); vue("7c-fin"); bouton("Continuer")

        # 8. La trouvaille
        t = texte(); print("8 trouvaille :", all(m in t for m in ["son", "célérité du son", "écho", "340 m/s", "68 %", "êkhô"])); vue("8-trouvaille"); bouton("Continuer")

        # 9. La carte souvenir
        t = texte(); print("9 carte :", "Villejuif et Montlhéry, 21 et 22 juin 1822" in t and "Humboldt" in t and "Donne ton avis" in t)
        bouton("Légende"); t = texte(); print("  verdict :", "C'est vrai" in t and "979 pieds" in t and "lac Léman" in t); vue("9-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 10. La porte
        print("10 porte :", "Deux sons peuvent-ils donner du silence" in texte()); bouton("Oui : en certains endroits")
        t = texte(); print("  fin :", "Fin de l'épisode V4" in t and "Deux ondes au même endroit" in t); vue("10-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=Le son a besoin d'air").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v4-laplace"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v4-laplace :", "Paris, 1816" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
