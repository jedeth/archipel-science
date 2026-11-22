# Joue la première partie de l'épisode M2 dans Chrome, à la taille d'un téléphone, comme le ferait un joueur.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m2.py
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
        page.on("response", lambda r: erreurs.append("404 : " + r.url) if r.status == 404 else None)
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(1500)

        def dans(selecteur, x, y, largeur, hauteur):
            """Change un point du dessin (coordonnées du viewBox) en point de l'écran."""
            loc = page.locator(selecteur); loc.scroll_into_view_if_needed()
            b = loc.bounding_box()
            return b["x"] + x / largeur * b["width"], b["y"] + y / hauteur * b["height"]
        def glisser(a, b, pas=14):
            page.mouse.move(*a); page.mouse.down(); page.mouse.move(*b, steps=pas); page.mouse.up(); page.wait_for_timeout(150)
        def bouton(texte): page.get_by_role("button", name=texte, exact=True).click(); page.wait_for_timeout(150)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def soleil(ombre):
            """Où est le Soleil dans le paysage quand l'ombre du bâton a cette longueur."""
            a = math.atan2(2, ombre)
            return dans("svg.paysage", 150 - 140 * math.cos(a), 160 - 140 * math.sin(a), 340, 204)
        def loupe(): return page.locator("svg.paysage text.ombre-du-baton").text_content().strip()
        def sol(metres, y=166): return dans("svg.paysage", 150 + metres * 0.8, y, 340, 204)

        # 0. L'accueil : la carte de l'épisode
        carte = page.locator("button.carte", has_text="L'ombre de la pyramide"); carte.scroll_into_view_if_needed()
        page.screenshot(path=f"{VUES}/m2-0-accueil.png"); carte.click(); page.wait_for_timeout(300)

        # 1. L'accroche : les trois traits
        print("1 accroche | avant :", "Touche les trois traits" in texte())
        page.mouse.click(*dans("svg.dessin", 90, 176, 340, 196)); page.wait_for_timeout(150)
        print("  base :", "tendre une corde le long d'un côté" in texte(), "| pas encore la question :", "Comment mesurer" not in texte())
        page.mouse.click(*dans("svg.dessin", 228, 95, 340, 196)); page.wait_for_timeout(150)
        print("  face :", "plus longue que la hauteur" in texte())
        page.mouse.click(*dans("svg.dessin", 165, 95, 340, 196)); page.wait_for_timeout(150)
        print("  hauteur :", "Aucune corde ne peut la suivre" in texte(), "| question :", "Comment mesurer une hauteur qu'on ne peut pas atteindre" in texte())
        page.screenshot(path=f"{VUES}/m2-1-accroche.png", full_page=True)
        bouton("Regarder les ombres")

        # 2. Le dispositif : monter le Soleil, puis le descendre
        print("2 dispositif | départ :", loupe())
        page.screenshot(path=f"{VUES}/m2-2a-dispositif.png", full_page=True)
        glisser(soleil(2.4), soleil(1.2))
        print("  monté :", loupe(), "| ombre sous la pierre :", "reste sous la pierre" in texte(), "| suite demandée :", "descends le Soleil tout en bas" in texte())
        page.screenshot(path=f"{VUES}/m2-2b-haut.png", full_page=True)
        glisser(soleil(1.2), soleil(2.8))
        print("  descendu :", loupe(), "| fini :", "les deux ombres s'allongent ensemble" in texte())
        bouton("Soleil plus haut"); print("  bouton plus haut :", loupe()); bouton("Soleil plus bas"); print("  bouton plus bas :", loupe())
        page.screenshot(path=f"{VUES}/m2-2c-bas.png", full_page=True)
        bouton("S'échauffer")

        # 3. L'échauffement
        bouton("12 litres"); print("3 échauffement | q1, 12 litres :", "5 minutes donneraient 9 litres" in texte()); page.screenshot(path=f"{VUES}/m2-3a-q1.png", full_page=True)
        bouton("24 litres"); bouton("Question suivante")
        bouton("2,5 m"); print("  q2, 2,5 m :", "Il faudrait deux Soleils" in texte()); page.screenshot(path=f"{VUES}/m2-3b-q2.png", full_page=True)
        bouton("3 m"); print("  q2, 3 m :", "Les deux rayons sont parallèles" in texte()); page.screenshot(path=f"{VUES}/m2-3b-q2-juste.png", full_page=True); bouton("Question suivante")
        bouton("100"); print("  q3, 100 :", "36 + 64" in texte()); bouton("10"); print("  q3, 10 :", "agrandi deux fois" in texte())
        page.screenshot(path=f"{VUES}/m2-3c-q3.png", full_page=True); bouton("Commencer")

        # 4. Le pari
        page.screenshot(path=f"{VUES}/m2-4-pari.png", full_page=True)
        bouton("Aussi longue"); print("4 pari :", "Ton pari est noté : « Aussi longue »" in texte()); bouton("Attendre le bon moment")

        # 5. Première méthode : attendre le bon moment
        print("5 moment | départ :", loupe(), "|", "monte encore le Soleil" in texte())
        glisser(soleil(2.6), soleil(1.6)); print("  trop haut :", loupe(), "|", "redescends le Soleil" in texte())
        bouton("Soleil plus bas"); bouton("Soleil plus bas"); print("  deux fois plus bas :", loupe())
        glisser(soleil(2.0), soleil(2.3)); print("  glissé à 2,3 :", loupe())
        bouton("Soleil plus haut"); bouton("Soleil plus haut"); print("  deux fois plus haut :", loupe(), "| bon moment :", "c'est le moment" in texte())
        page.screenshot(path=f"{VUES}/m2-5a-moment.png", full_page=True)
        bouton("Mesurer l'ombre de la pyramide")
        print("  mesure :", [t.strip() for t in page.locator("svg.paysage text.mesure").all_text_contents()])
        bouton("31,45 m"); print("  réponse 31,45 m :", "plus de quatre fois plus haute" in texte()); page.screenshot(path=f"{VUES}/m2-5b-fantome.png", full_page=True)
        bouton("Chercher ce qui manque")
        page.mouse.click(*sol(115)); page.wait_for_timeout(150); print("  touché au pied :", "l'ombre sort de la pierre" in texte())
        page.mouse.click(*sol(0, 100)); page.wait_for_timeout(150); print("  touché en l'air :", "C'est au sol qu'il faut chercher" in texte())
        page.mouse.click(*sol(-80)); page.wait_for_timeout(150); print("  touché à gauche :", "juste sous la pointe" in texte())
        page.screenshot(path=f"{VUES}/m2-5c-depart.png", full_page=True)
        page.mouse.click(*sol(6)); page.wait_for_timeout(150); print("  touché au milieu :", "Un morceau de l'ombre est caché sous la pierre" in texte())
        bouton("Mesurer le côté de la base")
        t = texte(); print("  addition :", "115,15 + 31,45 = 146,60 m" in t, "| rappel du pari :", "Ton pari : à cet instant, l'ombre de la pyramide est aussi longue" in t)
        print("  rubans :", [x.strip() for x in page.locator("svg.paysage text.mesure").all_text_contents()])
        page.screenshot(path=f"{VUES}/m2-5d-hauteur.png", full_page=True)
        page.locator(".resultat button").click(); page.wait_for_timeout(300)
        fiche = " ".join(page.locator(".fiche").inner_text().split()); print("  fiche de H :", fiche[:260])
        page.screenshot(path=f"{VUES}/m2-5e-fiche.png")
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        print("  fiche refermée :", page.locator(".fiche").count() == 0)
        bouton("Continuer")

        # 6. Seconde méthode : à n'importe quelle heure
        mesurer = page.get_by_role("button", name="Mesurer les deux ombres", exact=True)
        print("6 heures | départ :", loupe(), "|", "Mesure 1 sur 3" in texte())
        mesurer.click(); page.wait_for_timeout(150)
        print("  1re mesure :", "Mesure 2 sur 3" in texte(), "| déjà mesurée :", "déjà mesurée" in texte(), "| bouton grisé :", mesurer.is_disabled())
        glisser(soleil(2.0), soleil(1.2)); print("  Soleil haut :", loupe(), "|", "il n'y a rien à mesurer" in texte(), "| bouton grisé :", mesurer.is_disabled())
        glisser(soleil(1.2), soleil(2.6)); mesurer.click(); page.wait_for_timeout(150); print("  2e mesure à", loupe())
        page.screenshot(path=f"{VUES}/m2-6a-deux-mesures.png", full_page=True)
        bouton("Soleil plus haut"); mesurer.click(); page.wait_for_timeout(600); print("  3e mesure à", loupe())
        t = texte(); print("  droite depuis le pied :", "la droite ne passe pas par zéro" in t, "| encadré :", "La droite coupe l'axe à −115,15 m" in t,
                           "| sur le graphique :", page.locator("svg.graphique text.coupe").text_content().strip())
        page.screenshot(path=f"{VUES}/m2-6b-pied.png", full_page=True)
        bouton("le milieu de sa base"); page.wait_for_timeout(700)
        t = texte(); print("  depuis le milieu :", "alignés avec zéro" in t, "| sur le graphique :", page.locator("svg.graphique text.coupe").text_content().strip(),
                           "| relevé :", " ".join(page.locator(".releve").inner_text().split()))
        page.screenshot(path=f"{VUES}/m2-6c-milieu.png", full_page=True)
        bouton("Elle s'allonge de 1 m, comme celle du bâton"); print("  mauvaise conclusion :", "Elle s'est allongée de 73,30 m, pas de 1 m" in texte())
        bouton("Elle double aussi"); t = texte(); print("  bonne conclusion :", "Quand une ombre double, l'autre double" in t, "| dernière phrase :", "73,3 fois plus haute que le bâton, 2 m. Est-ce un hasard" in t)
        page.screenshot(path=f"{VUES}/m2-6d-conclusion.png", full_page=True)
        page.locator(".releve button").nth(2).click(); page.wait_for_timeout(300)
        fiche = " ".join(page.locator(".fiche").inner_text().split()); print("  fiche du rapport :", fiche[:240])
        page.screenshot(path=f"{VUES}/m2-6e-fiche.png")
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("son pied"); print("  retour au pied : question retirée :", "Que fait l'ombre entière" not in texte()); bouton("le milieu de sa base")
        bouton("Elle double aussi"); bouton("Continuer")

        # 7. La suite
        print("7 rayons (suite de l'épisode) :", "Agrandis le triangle du bâton" in texte(), "|", " ".join(page.locator(".lecture").inner_text().split()))
        bouton("Accueil"); print("  retour à l'accueil :", page.locator("button.carte").count(), "cartes")
        print("erreurs du navigateur :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
