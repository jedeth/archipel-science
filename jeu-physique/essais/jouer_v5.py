# Joue l'épisode V5 « Deux ondes au même endroit » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v5.py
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
        def vue(nom): page.screenshot(path=f"{VUES}/v5-{nom}.png", full_page=True)
        # Les valeurs affichées : leur nom complet, tel qu'un lecteur d'écran le lit (attribut aria-label), sinon leur texte.
        def valeurs(): return " | ".join((v.get_attribute("aria-label") or " ".join(v.inner_text().split()))[:60] for v in page.locator("button.valeur").all())
        # La hauteur du dessin dans la PAGE (et non dans la fenêtre) : on ajoute le défilement.
        def hautDuDessin(): return page.locator("svg.dessin").first.bounding_box()["y"] + page.evaluate("window.scrollY")

        # Le dessin de la salle : 340 sur 216 ; milieu du rail à x = 170 ; 0,4 point par centimètre ; rail à y = 188.
        def placerLeMicro(centimetres):
            d = page.locator("svg.dessin").first; d.scroll_into_view_if_needed(); c = d.bounding_box()
            page.mouse.click(c["x"] + (170 + centimetres * 0.4) / 340 * c["width"], c["y"] + 188 / 216 * c["height"]); page.wait_for_timeout(200)
        def cran(rang): page.locator(".cran").nth(rang).click(); page.wait_for_timeout(150)

        # 0. L'accueil
        page.locator("text=Deux ondes au même endroit").first.click(); page.wait_for_timeout(700)

        # 1. L'accroche : la cuve à ondes
        t = texte(); print("1 accroche :", "Londres, 1802" in t and "Thomas Young" in t and "Une pointe bat l'eau" in t, "| toile :", page.locator("canvas.cuve").count() == 1); vue("1a-une-pointe")
        bouton("Deux pointes", 900); t = texte(); print("  deux pointes :", "l'eau reste presque plate" in t and "que se passe-t-il" in t); vue("1b-deux-pointes")
        bouton("Les deux vagues s'y sont détruites pour de bon"); print("  avis :", "Ton avis est noté" in texte()); bouton("Entrer dans la salle")

        # 2. Le dispositif
        t = texte(); print("2 dispositif :", "Allume le haut-parleur 1 seul" in t and "Essaie les trois réglages" in t, "|", valeurs()); vue("2a-un-seul")
        bouton("Le 2 seul"); print("  le 2 seul :", valeurs())
        bouton("Les deux"); t = texte(); print("  les deux :", "ils arrivent ensemble, et s'ajoutent" in t, "|", valeurs()); vue("2b-les-deux"); bouton("Continuer")

        # 3. L'échauffement
        bouton("6"); print("3 échauffement | 6 :", "sa hauteur est négative" in texte()); bouton("0"); bouton("Question suivante")
        bouton("4 m/s"); print("  4 m/s :", "c'est la longueur d'onde" in texte()); bouton("Question suivante")
        bouton("Un écho"); print("  écho :", "il s'agit de battements" in texte()); bouton("Des battements"); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "n'entend presque rien" in texte()); vue("4-pari"); bouton("Non : deux haut-parleurs font partout plus de bruit qu'un seul"); bouton("Promener le micro")

        # 5. Les relevés
        t = texte(); print("5 relevés :", "Note quatre endroits" in t and "Ici le son est au plus fort" in t, "|", valeurs())
        haut = hautDuDessin()
        bouton("Noter cet endroit"); t = texte(); print("  milieu noté :", "Cet endroit est noté" in t, "| Noter grisé :", grise("Noter cet endroit"))
        placerLeMicro(40); t = texte(); print("  à 40 cm :", "ni au plus fort, ni au plus faible" in t, "| Noter grisé :", grise("Noter cet endroit"), "|", valeurs()); vue("5a-entre-deux")
        placerLeMicro(76); t = texte(); print("  à 76 cm :", "presque au plus faible" in t)
        cran(2); cran(2); cran(2); t = texte(); print("  trois crans à droite :", "Ici le son est au plus faible" in t, "|", valeurs(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("5b-calme")
        bouton("Écouter le micro"); print("  son allumé :", page.get_by_role("button", name="Couper le son", exact=True).count() == 1); bouton("Couper le son")
        bouton("Noter cet endroit"); t = texte(); print("  premier calme noté, rappel du pari :", "Ton pari : deux haut-parleurs font partout plus de bruit" in t and "presque du silence" in t)
        placerLeMicro(-82); t = texte(); print("  le jumeau, à gauche :", "ou son jumeau" in t, "| Noter grisé :", grise("Noter cet endroit"))
        placerLeMicro(172); print("  à 172 cm :", "Ici le son est au plus fort" in texte()); bouton("Noter cet endroit")
        placerLeMicro(290); print("  à 290 cm :", "Ici le son est au plus faible" in texte()); bouton("Noter cet endroit")
        t = texte(); print("  les quatre :", "Fort, calme, fort, calme" in t, "| lignes du tableau :", page.locator(".tableau tbody tr").count()); vue("5c-tableau")
        bouton("Chercher ce que cache ce pas")

        # 6. Les flèches
        t = texte(); print("6 flèches :", "une flèche qui tourne" in t, "|", valeurs())
        bouton("Calculer v ÷ f avec Giac", 1500); t = texte(); print("  longueur d'onde :", "Tes relevés" in t and "Essaie tes quatre relevés" in t, "|", valeurs()); vue("6a-lambda")
        releves = page.locator(".releves button")
        releves.nth(0).click(); page.wait_for_timeout(200); print("  relevé 1 (fort) :", "alignées" in texte())
        releves.nth(1).click(); page.wait_for_timeout(200); print("  relevé 2 (calme) :", "opposées" in texte(), "|", valeurs()); vue("6b-opposees")
        releves.nth(2).click(); page.wait_for_timeout(200); print("  relevé 3 (fort) :", "alignées" in texte()); vue("6c-alignees")
        releves.nth(3).click(); page.wait_for_timeout(200); t = texte(); print("  relevé 4 (calme) :", "opposées" in t and "de combien la seconde doit-elle être en retard" in t)
        page.locator("input[type=range]").evaluate("(el) => { el.value = '19'; el.dispatchEvent(new Event('input', { bubbles: true })); }"); page.wait_for_timeout(200); print("  curseur à 0,19 m :", "font un angle" in texte(), "|", valeurs()); vue("6d-quart")
        bouton("D'un quart de tour"); print("  quart :", "un angle droit" in texte()); bouton("D'un demi-tour"); print("  demi :", "une demi-longueur d'onde de trajet en plus" in texte()); bouton("Écrire la règle")

        # 7. La formule
        t = texte(); print("7 formule :", "Fais diviser chaque différence" in t and "à calculer" in t)
        bouton("Diviser par λ avec Giac", 2500); t = texte(); print("  rapports :", "un nombre entier de longueurs d'onde" in t and "un entier et demi" in t, "|", valeurs()); vue("7a-rapports")
        bouton("Ils restent aux mêmes places"); print("  mêmes places :", "la longueur d'onde change avec la note" in texte()); bouton("Ils se resserrent"); vue("7b-fin"); bouton("Passer au défi")

        # 8. Le défi
        t = texte(); print("8 défi :", "accorder une guitare" in t, "|", valeurs()); vue("8a-depart")
        bouton("442 fois"); print("  442 :", "c'est la moyenne des deux" in texte()); bouton("4 fois")
        bouton("Écouter les deux cordes", 500); print("  écoute en cours, bouton grisé :", page.get_by_role("button", name="Écoute…", exact=True).is_disabled()); page.wait_for_timeout(2900)
        t = texte(); print("  après l'écoute :", "Tourne la clé" in t, "|", valeurs())
        bouton("Détendre : − 1 Hz"); bouton("Détendre : − 1 Hz"); print("  442 Hz :", valeurs()); vue("8b-deux-battements")
        bouton("Détendre : − 1 Hz"); bouton("Détendre : − 1 Hz"); t = texte(); print("  440 Hz :", "Plus aucun battement" in t and "épisode V1" in t and "guitare" in t, "|", valeurs()); vue("8c-accordee"); bouton("Continuer")

        # 9. La trouvaille
        t = texte(); print("9 trouvaille :", all(m in t for m in ["superposition", "interférence", "différence de marche", "en opposition de phase", "battements", "entreferir", "phasis"])); vue("9-trouvaille"); bouton("Continuer")

        # 10. La carte souvenir
        t = texte(); print("10 carte :", "Londres, 1802" in t and "Royal Institution" in t and "Donne ton avis" in t)
        bouton("Légende"); t = texte(); print("  verdict :", "C'est vrai" in t and "Paul Lueg" in t and "hyperbole" in t); vue("10-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 11. La porte
        print("11 porte :", "Qu'a-t-il vu sur l'écran" in texte()); bouton("Deux taches de lumière, une par ouverture")
        t = texte(); print("  fin :", "Fin de l'épisode V5" in t and "La lumière fait des franges" in t); vue("11-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=Deux ondes au même endroit").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v5-fleches"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v5-fleches :", "une flèche qui tourne" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
