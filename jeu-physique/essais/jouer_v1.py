# Joue l'épisode V1 « Deux horloges qui s'accordent » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v1.py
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
        page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:200]) if m.type == "error" else None)
        page.on("response", lambda r: erreurs.append("404: " + r.url) if r.status == 404 else None)
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/v1-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()) for v in page.locator("button.valeur").all())

        # Le dessin des deux masses : 340 sur 128 ; repos à x = 115 (gauche) et 225 (droite) ; 12 points par centimètre ; centre à y = 89.
        REPOS = {"gauche": 115, "droite": 225}
        def tirer(cote, vers, depuis=0):
            """Tire une masse, de l'écart « depuis » à l'écart « vers » (en centimètres), et lève le doigt."""
            dessin = page.locator("svg.dessin").first; dessin.scroll_into_view_if_needed(); cadre = dessin.bounding_box()
            ecran = lambda cm: (cadre["x"] + (REPOS[cote] + cm * 12) / 340 * cadre["width"], cadre["y"] + 89 / 128 * cadre["height"])
            a, b = ecran(depuis); page.mouse.move(a, b); page.mouse.down()
            a, b = ecran(vers); page.mouse.move(a, b, steps=6); page.mouse.up(); page.wait_for_timeout(150)
        def hautDuDessin(): return page.locator("svg.dessin").first.bounding_box()["y"]

        # 0. L'accueil
        print("0 accueil | ligne « La vague » :", page.locator("text=La vague").count() >= 1)
        carte = page.locator("text=Deux horloges qui s'accordent").first; carte.click(); page.wait_for_timeout(400)

        # 1. L'accroche
        t = texte(); print("1 accroche :", "La Haye, février 1665" in t and "Écarte la masse de gauche" in t, "| question pas encore :", "Qu'est-ce qui porte" not in t)
        haut = hautDuDessin(); tirer("gauche", 0.4); print("  trop peu écartée, rien ne part :", "Écarte la masse de gauche" in texte())
        tirer("gauche", 2); page.wait_for_timeout(300); print("  en marche :", "Regarde la masse de droite" in texte(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("1a-marche")
        page.wait_for_timeout(1800); t = texte(); print("  arrêt sur image :", "Arrêt sur image" in t and "sympathie" in t); vue("1b-arret")
        bouton("L'air, que les balanciers remuent"); print("  avis noté :", "Ton avis est noté" in texte()); bouton("Regarder le montage")

        # 2. Le dispositif
        t = texte(); print("2 dispositif :", "pas encore accroché" in t and "Les deux masses sont au repos" in t)
        tirer("droite", -2); page.wait_for_timeout(500); print("  une seule oscille :", "l'autre ne bouge pas" in texte()); vue("2a-seule")
        page.wait_for_timeout(3000); print("  constat :", "chaque masse oscille pour son compte" in texte())
        bouton("Accrocher le petit ressort"); t = texte(); print("  accroché :", "huit fois plus souple" in t, "|", valeurs()); vue("2b-accroche"); bouton("Continuer")

        # 3. L'échauffement
        bouton("10 cm"); print("3 échauffement | 10 cm :", "sa part" in texte()); bouton("5 cm"); print("  5 cm :", "deux fois plus raide" in texte()); bouton("Question suivante")
        bouton("Plus longtemps"); print("  plus longtemps :", "sous la barre de fraction" in texte()); bouton("Moins longtemps"); bouton("Question suivante")
        bouton("N'importe quand"); print("  n'importe quand :", "une poussée sur deux" in texte()); bouton("Une fois par aller-retour, au rythme de la balançoire"); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "Que fait la masse de droite" in texte()); vue("4-pari"); bouton("Elle se met à trembler un peu"); bouton("Lâcher la masse")

        # 5. Le mouvement qui passe
        t = texte(); print("5 échange :", "jusqu'au trait de 2 cm" in t, "| chronomètre à zéro :", "0,00s" in page.locator(".chronometre").inner_text())
        haut = hautDuDessin(); tirer("gauche", 1); print("  lâchée à 1 cm, rien ne part :", "La masse part quand tu la lâches" in texte())
        tirer("gauche", 2); page.wait_for_timeout(2100); print("  en marche :", "les deux courbes qui se tracent" in texte(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("5a-deux-secondes")
        page.wait_for_timeout(2200); vue("5b-passage"); page.wait_for_timeout(5200)
        t = texte(); print("  fini :", "9,00s" in page.locator(".chronometre").inner_text() and "La barre a gardé la même longueur" in t, "| jauge :", "= 0,90 mJ" in t, "| repères :", "4,2 s" in t and "8,4 s" in t); vue("5c-fini")
        bouton("2,1 s"); print("  2,1 s :", "se croisent" in texte()); bouton("4,2 s")
        t = texte(); print("  4,2 s :", "touche le bas" in t, "| rappel du pari :", "Ton pari : la masse de droite tremble un peu" in t, "|", valeurs()); vue("5d-question"); bouton("Continuer")

        # 6. Les lâchers où rien ne s'échange
        t = texte(); print("6 ensemble :", "Trouve les deux lâchers" in t, "| bouton grisé :", page.get_by_role("button", name="Lâcher", exact=True).is_disabled())
        tirer("gauche", 2); bouton("Lâcher", 1500); vue("6a-melange"); page.wait_for_timeout(4000); print("  mélange :", "Le mouvement passe d'une masse à l'autre" in texte())
        tirer("droite", 2); bouton("Lâcher", 3000); print("  même côté, en mesure :", "aller-retour" in texte() and "du même côté" in texte()); vue("6b-meme-cote"); page.wait_for_timeout(7400)
        print("  même côté :", valeurs())
        tirer("gauche", -2, 2); bouton("Lâcher", 2500); vue("6c-opposes"); page.wait_for_timeout(6900)
        t = texte(); print("  opposés :", valeurs(), "| conclusion :", "Tout autre lâcher est un mélange" in t); vue("6d-trouves"); bouton("Continuer")

        # 7. Les flèches
        t = texte(); print("7 flèches :", "Situation 1 sur 3" in t and "du même côté" in t); vue("7a-meme")
        bouton("Il les tire vers la droite"); print("  mauvaise :", "ne tire que s'il est étiré" in texte())
        bouton("Aucune : il n'est ni étiré ni comprimé"); print("  bonne :", "comme si elle était seule" in texte(), "|", valeurs()); vue("7b-meme-trouve"); bouton("Situation suivante")
        t = texte(); print("  situation 2 :", "Situation 2 sur 3" in t, "| question à neuf :", "Touche une autre" not in t and "Oui" not in t)
        bouton("0,04 N"); print("  0,04 :", "l'étirement en mètres" in texte()); bouton("0,02 N"); print("  0,02 :", valeurs()); vue("7c-oppose"); bouton("Situation suivante")
        bouton("4,5 N/m"); print("  4,5 :", "4 + 0,5" in texte()); bouton("5 N/m"); print("  5 :", "4 + 2 × 0,5 = 5" in texte(), "|", valeurs()); vue("7d-raideur"); bouton("Écrire la formule")

        # 8. La formule
        print("8 formule :", "Vérifie-le" in texte()); bouton("Calculer avec Giac, pour 100 g et 4 N/m", 1500)
        t = texte(); print("  même côté :", "le chronomètre avait donné 0,993 s" in t, "|", valeurs())
        propositions = page.locator(".propositions button")
        propositions.nth(0).click(); page.wait_for_timeout(1200); t = texte(); print("  k + k' :", "ce n'est pas la même durée" in t, "|", valeurs()); vue("8a-mauvais")
        propositions.nth(2).click(); page.wait_for_timeout(1200); print("  2k + k' :", "ce n'est pas la même durée" in texte(), "|", valeurs())
        propositions.nth(1).click(); page.wait_for_timeout(1200); t = texte(); print("  k + 2k' :", "C'est la durée du chronomètre" in t, "|", valeurs(), "| boutons grisés :", propositions.nth(0).is_disabled()); vue("8b-bon")
        bouton("Passer au défi")

        # 9. Le défi
        t = texte(); print("9 défi :", "prévoir le va-et-vient" in t, "|", valeurs())
        bouton("4,2 s"); print("  4,2 s :", "un demi-aller-retour" in texte()); bouton("8,4 s"); t = texte(); print("  8,4 s :", "1 ÷ 0,1188 = 8,4 s" in t, "|", valeurs()); vue("9a-va-et-vient")
        bouton("Moins vite"); print("  pari :", "Ton pari est noté" in texte()); bouton("Calculer avec Giac", 1500)
        t = texte(); print("  prévision :", "revient en 4,42 s" in t, "|", valeurs()); vue("9b-prevision")
        bouton("Lâcher la masse", 2600); print("  à 2,2 s :", "toute la barre est du côté droit" in texte()); vue("9c-essai"); page.wait_for_timeout(2600)
        t = texte(); print("  fini :", "elle est revenue à gauche" in t and "Ton pari : moins vite" in t and "deux dossiers de chaises" in t); vue("9d-fini"); bouton("Continuer")

        # 10. La trouvaille
        t = texte(); print("10 trouvaille :", all(m in t for m in ["couplés", "en phase", "opposition de phase", "battements", "Sympathie"])); vue("10-trouvaille"); bouton("Continuer")

        # 11. La carte souvenir
        t = texte(); print("11 carte :", "La Haye, 26 février 1665" in t and "Donne ton avis" in t)
        bouton("Vrai"); t = texte(); print("  verdict :", "C'est une légende" in t and "Georgia Tech" in t); vue("11-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 12. La porte
        print("12 porte :", "cent masses à la file" in texte()); bouton("Il passe de proche en proche, jusqu'au bout")
        t = texte(); print("  fin :", "Fin de l'épisode V1" in t and "La file de ressorts" in t); vue("12-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=Deux horloges qui s'accordent").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v1-fleches"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v1-fleches :", "Situation 1 sur 3" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
