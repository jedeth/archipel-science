# Joue la première partie de l'épisode M3 dans Chrome, à la taille d'un téléphone, comme le ferait un joueur.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m3.py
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
ANGLES = [47, 93, 152, 209, 269, 322]
srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(1500)

        def dans(selecteur, x, y, largeur, hauteur):
            """Change un point du dessin (coordonnées du viewBox) en point de l'écran."""
            loc = page.locator(selecteur); loc.scroll_into_view_if_needed()
            b = loc.bounding_box()
            return b["x"] + x / largeur * b["width"], b["y"] + y / hauteur * b["height"]
        def toucher(selecteur, x, y, largeur, hauteur, attente=120):
            page.mouse.click(*dans(selecteur, x, y, largeur, hauteur)); page.wait_for_timeout(attente)
        def glisser(a, b, pas=14):
            page.mouse.move(*a); page.mouse.down(); page.mouse.move(*b, steps=pas); page.mouse.up(); page.wait_for_timeout(150)
        def bouton(texte): page.get_by_role("button", name=texte, exact=True).click(); page.wait_for_timeout(150)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def emplacement(i):
            a = math.radians(ANGLES[i]); return 170 + 150 * math.cos(a), 160 - 150 * math.sin(a)

        # 0. L'accueil
        carte = page.locator("button.carte", has_text="La figure qui prouve"); carte.scroll_into_view_if_needed(); carte.click(); page.wait_for_timeout(300)

        # 1. L'accroche : essayer des triangles
        t = texte(); print("1 accroche | début :", "465 propositions" in t, "| premier triangle :", "Côtés 3, 4 et 5" in t, "| pas encore la question :", "est-ce une preuve" not in t)
        bouton("Essayer un autre triangle"); print("  2e :", "Côtés 5, 12 et 13" in texte())
        bouton("Essayer un autre triangle"); t = texte(); print("  3e :", "Côtés 8, 15 et 17" in t, "| question :", "Dix essais, cent, un million : est-ce une preuve" in t)
        page.screenshot(path=f"{VUES}/m3-1-accroche.png", full_page=True)
        for _ in range(3): bouton("Essayer un autre triangle")
        t = texte(); print("  6e :", "Côtés 9, 40 et 41" in t, "| plus de bouton :", "une infinité de ces triangles" in t)
        bouton("Prendre la règle et le compas")

        # 2. Le dispositif : le triangle aux trois côtés égaux
        F = ("svg.feuille", 340, 290)
        toucher(F[0], 60, 250, F[1], F[2]); print("2 dispositif | à côté :", "touche A ou B" in texte())
        toucher(F[0], 220, 152, F[1], F[2]); toucher(F[0], 120, 152, F[1], F[2]); page.wait_for_timeout(900)
        print("  deux cercles :", page.locator("svg.feuille circle.cercle").count(), "|", "Touche un des deux points où ils se croisent" in texte())
        page.screenshot(path=f"{VUES}/m3-2a-cercles.png", full_page=True)
        toucher(F[0], 300, 60, F[1], F[2]); print("  à côté :", "il y en a deux" in texte())
        toucher(F[0], 170, 66, F[1], F[2]); t = texte(); print("  croisement :", "Les trois côtés du triangle sont égaux, et tu n'as rien mesuré" in t, "| raison :", "AC est un rayon du cercle de centre A" in t)
        page.screenshot(path=f"{VUES}/m3-2b-triangle.png", full_page=True)
        bouton("S'échauffer")

        # 3. L'échauffement
        G = ("svg.glissant", 340, 160)
        glisser(dans(G[0], 180, 60, G[1], G[2]), dans(G[0], 310, 60, G[1], G[2]))
        bouton("Elle grandit"); print("3 échauffement | q1, grandit :", "6 × 4 ÷ 2 = 12 carreaux, où que soit le sommet" in texte()); page.screenshot(path=f"{VUES}/m3-3a-q1.png", full_page=True)
        glisser(dans(G[0], 310, 60, G[1], G[2]), dans(G[0], 30, 60, G[1], G[2]))
        bouton("Elle ne change pas"); print("  q1, juste :", "L'aire vaut toujours 6 × 4 ÷ 2 = 12 carreaux" in texte()); bouton("Question suivante")
        bouton("65°"); print("  q2, 65° :", "190°" in texte()); bouton("55°"); page.screenshot(path=f"{VUES}/m3-3b-q2.png", full_page=True); bouton("Question suivante")
        bouton("18 m"); print("  q3, 18 m :", "12 m est déjà l'ombre" in texte()); bouton("8 m"); print("  q3, 8 m :", "4 fois plus haut" in texte())
        page.screenshot(path=f"{VUES}/m3-3c-q3.png", full_page=True); bouton("Commencer")

        # 4. Le pari : placer les points 2 à 5
        C = ("svg.cercle", 340, 320)
        print("4 pari | départ :", " ".join(page.locator(".tableau").inner_text().split()))
        for i in (1, 2):
            toucher(C[0], *emplacement(i), C[1], C[2])
        page.screenshot(path=f"{VUES}/m3-4a-trois-points.png", full_page=True)
        bouton("Placer un point de plus"); toucher(C[0], *emplacement(4), C[1], C[2])
        print("  cinq points :", " ".join(page.locator(".tableau").inner_text().split()), "| régions coloriées :", page.locator("svg.cercle polygon.region").count(),
              "| question :", "Avec un sixième point, relié à tous les autres, combien de régions" in texte())
        page.screenshot(path=f"{VUES}/m3-4b-pari.png", full_page=True)
        bouton("32"); print("  pari :", "Ton pari est noté : 32 régions" in texte()); bouton("Placer le sixième point")

        # 5. Les régions du sixième point
        print("5 régions | avant :", "Touche l'anneau bleu pour placer le sixième point" in texte(), "| cordes :", page.locator("svg.cercle line.corde").count())
        toucher(C[0], *emplacement(5), C[1], C[2])
        print("  sixième point :", "Touche chaque région pour la colorier" in texte(), "| cordes :", page.locator("svg.cercle line.corde").count())
        page.screenshot(path=f"{VUES}/m3-5a-six-points.png", full_page=True)
        # on touche le disque sur une grille large : la plupart des régions se colorient
        b = page.locator("svg.cercle").bounding_box()
        for gy in range(20, 310, 26):
            for gx in range(30, 320, 26):
                if math.hypot(gx - 170, gy - 160) < 146:
                    page.mouse.click(b["x"] + gx / 340 * b["width"], b["y"] + gy / 320 * b["height"])
        page.wait_for_timeout(300)
        n = int(texte().split("Régions coloriées : ")[1].split()[0]); print("  après la grille :", n, "régions")
        page.screenshot(path=f"{VUES}/m3-5b-en-cours.png", full_page=True)
        aides = 0
        while page.get_by_role("button", name="Je n'en trouve plus : en colorier une", exact=True).count() > 0 and aides < 40:
            bouton("Je n'en trouve plus : en colorier une"); aides += 1
        t = texte(); print("  aides demandées :", aides, "| fini :", "31 régions, et non 32 : la dernière case reste vide" in t,
                           "| cases pleines :", page.locator(".cases .pleine").count(), "| case manquante :", page.locator(".cases .manquante").count(),
                           "| rappel :", "La case 32 reste vide" in t, "| leçon :", "le sixième la dément" in t)
        toucher(C[0], 170, 160, C[1], C[2]); print("  toucher après la fin : toujours", page.locator("svg.cercle polygon.region").count(), "régions")
        page.screenshot(path=f"{VUES}/m3-5c-fin.png", full_page=True)
        page.locator(".resultat button").click(); page.wait_for_timeout(300)
        print("  fiche :", " ".join(page.locator(".fiche").inner_text().split())[:230])
        page.screenshot(path=f"{VUES}/m3-5d-fiche.png")
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("Continuer")

        # 6. La suite : l'épisode continue avec la figure d'Euclide (jouée par jouer_m3_suite.py).
        print("6 euclide (suite de l'épisode) :", "Geste 1 sur 3 : glisser." in texte()); page.screenshot(path=f"{VUES}/m3-6-suite.png")
        page.goto("http://localhost:4174/#m3-regions"); page.reload(); page.wait_for_timeout(1200)
        print("  raccourci #m3-regions :", "Touche l'anneau bleu pour placer le sixième point" in texte())
        bouton("Placer le sixième point"); print("  bouton de secours :", "Touche chaque région" in texte())
        bouton("Accueil"); print("  retour à l'accueil :", page.locator("button.carte").count(), "cartes")
        print("erreurs de page :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
