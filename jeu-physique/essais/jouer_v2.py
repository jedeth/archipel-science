# Joue l'épisode V2 « La file de ressorts » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v2.py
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
        def vue(nom): page.screenshot(path=f"{VUES}/v2-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()) for v in page.locator("button.valeur").all())
        def chrono(): return page.locator(".chronometre").first.inner_text().replace("\n", "")

        # Le dessin de la file : 340 sur 150 ; première masse à x = 14 ; un intervalle = 9,235 points ; repos à y = 76 ; 20 points par centimètre.
        def cadre(): d = page.locator("svg.dessin").first; d.scroll_into_view_if_needed(); return d.bounding_box()
        def ecran(c, x, y): return (c["x"] + x / 340 * c["width"], c["y"] + y / 150 * c["height"])
        def toucherLaMasse(i):
            c = cadre(); a, b = ecran(c, 14 + i * 9.235, 76); page.mouse.click(a, b); page.wait_for_timeout(150)

        # 0. L'accueil
        page.locator("text=La file de ressorts").first.click(); page.wait_for_timeout(500)

        # 1. L'accroche : on secoue la première masse (2 cm vers le haut, puis retour), en une seconde environ.
        t = texte(); print("1 accroche :", "Bâle, octobre 1727" in t and "Secoue le point rouge" in t)
        c = cadre(); haut = c["y"]
        a, b = ecran(c, 14, 76); page.mouse.move(a, b); page.mouse.down()
        for etape in range(1, 11): a, b = ecran(c, 14, 76 - 4 * etape); page.mouse.move(a, b); page.wait_for_timeout(40)
        for etape in range(9, -1, -1): a, b = ecran(c, 14, 76 - 4 * etape); page.mouse.move(a, b); page.wait_for_timeout(40)
        page.mouse.up(); page.wait_for_timeout(900)
        print("  après la secousse :", "Regarde ce qui arrive" in texte(), "| le dessin n'a pas bougé :", abs(cadre()["y"] - haut) < 0.5); vue("1a-bosse")
        page.wait_for_timeout(2200); t = texte(); print("  vu :", "La bosse s'en va" in t and "À quelle vitesse" in t); vue("1b-vu")
        bouton("Regarder le montage")

        # 2. Le dispositif
        t = texte(); print("2 dispositif :", "Deux repères sont plantés" in t, "| chrono :", chrono(), "|", valeurs())
        bouton("Pousser", 2400); print("  en route, chrono :", chrono(), "| bouton grisé :", page.get_by_role("button", name="Pousser", exact=True).is_disabled()); vue("2a-en-route")
        page.wait_for_timeout(2300); t = texte(); print("  mesure :", chrono(), "|", valeurs(), "| texte :", "20 ÷ 1,58, soit 12,7" in t); vue("2b-mesure")
        bouton("Continuer")

        # 3. L'échauffement
        bouton("m ÷ k"); print("3 échauffement | m ÷ k :", "secondes au carré" in texte()); bouton("la racine de m ÷ k"); bouton("Question suivante")
        bouton("Oui : ils suivent la ola"); print("  ola, oui :", "Personne ne court" in texte()); bouton("Non : chacun se lève et se rassoit à sa place"); bouton("Question suivante")
        bouton("Il passe peu à peu à l'autre masse"); print("  V1 :", "4,2 s" in texte()); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "plus tôt, au même instant, ou plus tard" in texte()); vue("4-pari"); bouton("Plus tôt"); bouton("Faire les mesures")

        # 5. Les mesures
        t = texte(); print("5 mesures :", "Remplis les cinq lignes" in t, "| première ligne déjà remplie :", valeurs())
        bouton("forte"); bouton("Pousser", 2300); vue("5a-forte"); page.wait_for_timeout(2400)
        t = texte(); print("  forte :", chrono(), "| rappel du pari :", "Ton pari : poussée plus fort, la bosse arrive plus tôt" in t)
        bouton("16 N/m"); bouton("Pousser", 3600); print("  16 N/m :", chrono())
        bouton("25 g"); bouton("Pousser", 3000); print("  16 N/m et 25 g :", chrono()); vue("5b-les-deux")
        bouton("4 N/m"); bouton("Pousser", 3600); print("  25 g :", chrono())
        t = texte(); print("  tableau :", valeurs()); print("  question :", "quatre fois plus raides" in t)
        bouton("4 fois plus vite"); print("  4 fois :", "Ce n'est pas quatre fois" in texte()); bouton("2 fois plus vite"); print("  2 fois :", "carré caché" in texte()); vue("5c-tableau"); bouton("Continuer")

        # 6. Les flèches
        t = texte(); print("6 flèches :", "Le temps est arrêté" in t and "Aucune masse n'est choisie" in t)
        toucherLaMasse(20); print("  devant :", "sous le milieu" in texte() or "presque au milieu" in texte(), "|", texte()[texte().find("Les deux voisines"):][:170]); vue("6a-devant")
        toucherLaMasse(13); print("  sommet :", "au-dessus du milieu" in texte()); vue("6b-sommet")
        toucherLaMasse(6); t = texte(); print("  derrière :", "sous le milieu" in t, "| règle :", "tirée vers le milieu de ses deux voisines" in t); vue("6c-derriere")
        bouton("Montrer toutes les flèches"); print("  toutes :", "Toutes les flèches à la fois" in texte()); vue("6d-toutes")
        bouton("vers le haut"); print("  alignée, mauvaise :", "Vers où le milieu la tirerait-il" in texte()); bouton("nulle"); bouton("Question suivante")
        bouton("Se mettre à monter"); bouton("Question suivante")
        bouton("Elle la fait descendre plus vite"); print("  derrière, mauvaise :", "s'oppose au mouvement" in texte()); bouton("Elle freine sa descente")
        print("  conclusion :", "se construit devant et s'efface derrière" in texte()); vue("6e-questions"); bouton("Chercher la formule")

        # 7. La formule
        print("7 formule :", "laisse parler les unités" in texte())
        tuiles = page.locator(".combinaisons button")
        tuiles.nth(0).click(); page.wait_for_timeout(1500); t = texte(); print("  a·racine(m/k) :", "Giac refuse" in t and "ce n'est pas une vitesse" in t); vue("7a-refus")
        tuiles.nth(2).click(); page.wait_for_timeout(1500); print("  a·k/m :", "c'est une accélération" in texte())
        tuiles.nth(3).click(); page.wait_for_timeout(1500); print("  racine(k/m) :", "il manque une longueur" in texte())
        tuiles.nth(1).click(); page.wait_for_timeout(1500); t = texte(); print("  a·racine(k/m) :", "le nombre caché vaut 1" in t, "|", valeurs(), "| tuiles grisées :", tuiles.nth(0).is_disabled()); vue("7b-trouve")
        bouton("Calculer a ÷ v avec Giac", 1500); t = texte(); print("  intervalle :", "0,993 ÷ 2π = 0,158" in t, "|", valeurs()); vue("7c-intervalle"); bouton("Passer au défi")

        # 8. Le défi
        t = texte(); print("8 défi :", "prévoir sans mesurer" in t, "|", valeurs())
        bouton("Calculer d ÷ v avec Giac", 1500); print("  prévision :", valeurs())
        bouton("Pousser, pour vérifier", 4000); vue("8a-en-route"); page.wait_for_timeout(3600)
        t = texte(); print("  lu :", chrono(), "| texte :", "Prévu : 4,74 s. Lu : 4,80 s" in t, "|", valeurs())
        bouton("8 N/m"); print("  8 N/m :", "environ 1,4" in texte()); bouton("16 N/m"); t = texte(); print("  16 N/m :", "quadrupler la raideur" in t and "ressort-jouet" in t); vue("8b-fini"); bouton("Continuer")

        # 9. La trouvaille : les deux sens
        t = texte(); print("9 trouvaille :", all(m in t for m in ["onde", "célérité", "milieu", "Essaie les deux sens"]), "| pas encore de suite :", "Pousse la file dans les deux sens" in t)
        bouton("Pousser", 3000); vue("9a-travers"); page.wait_for_timeout(4400)
        bouton("le long"); bouton("Pousser", 3000); vue("9b-long"); page.wait_for_timeout(4400)
        t = texte(); print("  les deux sens :", "transversale" in t and "longitudinale" in t and "Onde" in t and "Célérité" in t); vue("9c-fin"); bouton("Continuer")

        # 10. La carte souvenir
        t = texte(); print("10 carte :", "Bâle, octobre et décembre 1727" in t and "Donne ton avis" in t)
        bouton("Légende"); t = texte(); print("  verdict :", "C'est vrai" in t and "la ola a été mesurée" in t); vue("10-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 11. La porte
        print("11 porte :", "de plus en plus serrées" in texte()); bouton("On obtient une corde, comme celle d'une guitare")
        t = texte(); print("  fin :", "Fin de l'épisode V2" in t and "La note de la corde" in t); vue("11-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=La file de ressorts").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v2-mesures"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v2-mesures :", "Remplis les cinq lignes" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
