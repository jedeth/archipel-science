# Joue l'épisode V6 « La lumière fait des franges » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v6.py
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
        def vue(nom): page.screenshot(path=f"{VUES}/v6-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split())[-14:] for v in page.locator("button.valeur").all())
        # La hauteur du dessin dans la PAGE (et non dans la fenêtre) : on ajoute le défilement.
        def hautDuDessin(): return page.locator("svg.dessin").first.bounding_box()["y"] + page.evaluate("window.scrollY")

        # L'écran et sa règle : 340 sur 118 ; graduation 0 à x = 20 ; 5 points par millimètre ; l'écran est entre y = 16 et y = 66.
        def toucherLEcran(millimetres, rang=0):
            d = page.locator("svg.dessin").nth(rang); d.scroll_into_view_if_needed(); c = d.bounding_box()
            page.mouse.click(c["x"] + (20 + millimetres * 5) / 340 * c["width"], c["y"] + 40 / 118 * c["height"]); page.wait_for_timeout(200)

        # 0. L'accueil
        page.locator("text=La lumière fait des franges").first.click(); page.wait_for_timeout(600)

        # 1. L'accroche : grains ou onde ?
        t = texte(); print("1 accroche :", "Grains ou onde" in t and "Isaac Newton" in t and "Christiaan Huygens" in t and "deux bandes brillantes" in t and "Regarde les deux prévisions" in t); vue("1a-grains")
        bouton("Si c'est une onde"); t = texte(); print("  onde :", "comme des deux pointes de la cuve" in t and "Que verra-t-on sur l'écran" in t); vue("1b-onde")
        bouton("Deux bandes brillantes, une derrière chaque fente"); print("  pari :", "départagera Newton et Huygens" in texte()); bouton("Continuer")

        # 2. L'échauffement
        bouton("Fort"); print("2 échauffement | fort :", "les deux flèches sont opposées" in texte()); bouton("Presque nul"); bouton("Question suivante")
        bouton("9 m"); print("  9 m :", "mais un rapport" in texte()); bouton("5 m"); bouton("Question suivante")
        bouton("Un million"); print("  un million :", "un millionième de millimètre" in texte()); vue("2-echauffement"); bouton("Commencer")

        # 3. L'expérience de Young
        t = texte(); print("3 young :", "Londres, 24 novembre 1803" in t and "l'écran est noir" in t and "Essaie les trois réglages" in t)
        haut = hautDuDessin(); vue("3a-noir")
        bouton("Fente 1 seule"); print("  une fente :", "une bande unie, sans rayure" in texte()); vue("3b-une-fente")
        bouton("Fente 2 seule"); bouton("Les deux fentes"); t = texte()
        print("  deux fentes :", "rayée de noir" in t and "De la lumière ajoutée à de la lumière peut faire du noir" in t, "| rappel du pari :", "Ton pari : deux bandes" in t, "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("3c-franges")
        bouton("Mesurer les franges")

        # 4. La mesure
        t = texte(); print("4 mesure :", "Touche deux franges brillantes" in t and "Touche une première frange" in t)
        haut = hautDuDessin()
        toucherLEcran(36); print("  une frange visée :", "Touche une seconde frange" in texte(), "|", valeurs())
        toucherLEcran(43); t = texte(); print("  trop près :", "C'est trop près" in t, "|", valeurs(), "| pas de suite :", page.get_by_role("button", name="Chercher la longueur d'onde", exact=True).count() == 0); vue("4a-trop-pres")
        toucherLEcran(5); toucherLEcran(55); t = texte(); print("  de 4 à 56 mm :", "8 intervalles entre tes deux franges" in t and "Une frange brillante tous les 6,5 mm" in t, "|", valeurs(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("4b-mesure")
        bouton("Chercher la longueur d'onde")

        # 5. Les triangles
        t = texte(); print("5 triangles :", "Regarde les deux triangles" in t)
        bouton("a"); print("  a :", "Le côté a appartient au petit triangle" in texte()); bouton("D"); print("  D :", "vaut exactement une longueur d'onde" in texte(), "|", valeurs()); vue("5a-question")
        bouton("Calculer a × i ÷ D avec Giac", 1500); t = texte(); print("  Giac :", "650 milliardièmes de mètre" in t and "dix mille fois" in t, "|", valeurs()); vue("5b-lambda")
        bouton("Passer au défi")

        # 6. Le défi
        t = texte(); print("6 défi :", "changer de couleur" in t, "|", valeurs())
        bouton("Calculer λ × D ÷ a avec Giac", 1500); print("  prévision :", valeurs())
        bouton("Allumer la lampe verte"); vue("6a-vert")
        toucherLEcran(9); toucherLEcran(51); t = texte(); print("  mesure :", "8 intervalles" in t and "Prévu : 5,3 mm. Mesuré : 5,3 mm" in t, "|", valeurs()); vue("6b-mesure")
        bouton("Allumer une lampe blanche", 400); t = texte(); print("  blanc :", "celle du centre reste blanche" in t, "| deux écrans :", page.locator("svg.dessin").count()); vue("6c-blanc")
        bouton("Le rouge y efface les autres couleurs"); print("  rouge :", "aucune couleur n'en efface une autre" in texte())
        bouton("Au centre, les deux trajets sont égaux pour toutes les couleurs"); t = texte(); print("  égaux :", "C'est ce que Young a vu" in t and "parapluie" in t and "Ne regarde jamais le Soleil" in t); bouton("Continuer")

        # 7. Fresnel et Poisson
        t = texte(); print("7 fresnel :", "Paris, 1819" in t and "Siméon Denis Poisson" in t); vue("7a-ombre")
        bouton("C'est absurde : la théorie de Fresnel est fausse"); bouton("Faire l'expérience, comme Arago", 300)
        t = texte(); print("  expérience :", "Tu pensais comme Poisson" in t and "François Arago" in t and "tous les chemins ont la même longueur" in t); vue("7b-tache"); bouton("Continuer")

        # 8. La trouvaille
        t = texte(); print("8 trouvaille :", all(m in t for m in ["interférence", "interfrange", "nanomètre", "diffraction", "fimbria"])); vue("8-trouvaille"); bouton("Continuer")

        # 9. La carte souvenir
        t = texte(); print("9 carte :", "Paris, 1819" in t and "Augustin Fresnel" in t and "Donne ton avis" in t)
        bouton("Vrai"); t = texte(); print("  verdict :", "Pas tout à fait" in t and "languette de carton" in t and "trente-six millième" in t); vue("9-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 10. La porte
        print("10 porte :", "qu'est-ce qui bouge" in texte()); bouton("Un milieu invisible, qui remplit tout l'espace")
        t = texte(); print("  fin :", "Fin de l'épisode V6, et de la ligne de la vague" in t); vue("10-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=La lumière fait des franges").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v6-triangles"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v6-triangles :", "Regarde les deux triangles" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
