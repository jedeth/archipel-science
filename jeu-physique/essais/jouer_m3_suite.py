# Joue la seconde partie de l'épisode M3 (des trois gestes d'Euclide à la porte) dans Chrome,
# à la taille d'un téléphone. Chaque ligne imprimée est une vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m3_suite.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - bouton("texte")  touche le bouton qui porte exactement ce texte ;
#   - texte()          rend tout le texte affiché par l'épisode, sur une seule ligne ;
#   - vue("nom")       prend une photo de la page entière, rangée dans le dossier « vues » ;
#   - "…" in texte()   vaut True si ce morceau de phrase est à l'écran.
# Les lignes sont longues, et plusieurs gestes s'y suivent, séparés par des points-virgules :
# une ligne correspond à un moment de l'épisode.
import math, subprocess, time
from playwright.sync_api import sync_playwright
from commun import VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur
srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#m3-euclide"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/m3s-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()) for v in page.locator(".valeurs > *").all())

        # ---- La figure d'Euclide : passer d'un point de la figure à un point de l'écran ----------
        # Mêmes calculs que la fonction « cadre » de src/lib/euclide.js, pour le triangle 3, 4, 5.
        ECHELLE = min((340 - 28) / 9.8, (344 - 28) / 10.6)
        X0 = (340 - 9.8 * ECHELLE) / 2 + 2.4 * ECHELLE
        Y0 = (344 - 10.6 * ECHELLE) / 2 + 5.6 * ECHELLE
        def ecran(x, y):
            cadre = page.locator("svg.figure").first.bounding_box()
            return (cadre["x"] + (X0 + x * ECHELLE) / 340 * cadre["width"], cadre["y"] + (Y0 - y * ECHELLE) / 344 * cadre["height"])
        def tirer(points):
            """Pose le doigt sur le premier point, le fait passer par les suivants, et le lève."""
            page.locator("svg.figure").first.scroll_into_view_if_needed()
            x, y = ecran(*points[0]); page.mouse.move(x, y); page.mouse.down()
            for point in points[1:]:
                x, y = ecran(*point); page.mouse.move(x, y, steps=4)
            page.mouse.up(); page.wait_for_timeout(200)

        C, B, L = (1.8, 2.4), (5, 0), (1.8, 0)
        entre = lambda a, b, n=6: [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
        arc = [(5 * math.cos(math.radians(-a)), 5 * math.sin(math.radians(-a))) for a in range(0, 91, 10)]

        # 1. Les trois gestes
        t = texte(); print("1 euclide | consigne :", "Geste 1 sur 3 : glisser." in t, "| valeurs :", valeurs()); vue("1a-depart")
        haut_avant = page.locator("svg.figure").first.bounding_box()["y"]
        tirer(entre(C, B)[:4]); t = texte(); print("  geste 1 à moitié :", "Faire ce geste pour moi" in t, "| valeurs :", valeurs()); vue("1b-moitie")
        tirer(entre((3.4, 1.2), B)); t = texte(); print("  geste 1 fini :", "couché en parallélogramme" in t, "| valeurs :", valeurs(),
              "| le dessin n'a pas bougé :", abs(page.locator("svg.figure").first.bounding_box()["y"] - haut_avant) < 0.5); vue("1c-geste1")
        bouton("Geste suivant"); print("  consigne 2 :", "Geste 2 sur 3 : tourner." in texte())
        tirer(arc[:5]); vue("1d-tourne")
        tirer(arc[4:]); t = texte(); print("  geste 2 fini :", "quart de tour" in t and "Geste suivant" in t, "| valeurs :", valeurs()); vue("1e-geste2")
        bouton("Geste suivant"); print("  consigne 3 :", "Geste 3 sur 3 : glisser encore." in texte())
        bouton("Faire ce geste pour moi", 1500); t = texte(); print("  geste 3 par l'application :", "redressée en rectangle" in t, "| valeurs :", valeurs()); vue("1f-geste3")
        bouton("Et l'autre carré ?"); print("  autre carré :", "Reste le carré orange" in texte(), "| valeurs :", valeurs())
        bouton("Voir les trois gestes", 4200); t = texte(); print("  bilan :", "remplissent le grand" in t and "À eux deux" in t, "| valeurs :", valeurs()); vue("1g-bilan")
        page.locator(".valeurs button").nth(2).click(); page.wait_for_timeout(300); print("  fiche :", " ".join(page.locator(".fiche").inner_text().split())[:260])
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("Changer de triangle", 7600); t = texte(); print("  autre triangle :", "même ceux qu'on ne dessinera jamais" in t, "| valeurs :", valeurs()); vue("1h-autre-triangle")
        bouton("Encore un autre triangle", 7600); print("  troisième triangle | valeurs :", valeurs()); vue("1i-triangle-isocele")
        bouton("Mais pourquoi l'aire ne change-t-elle pas ?")

        # 2. Les pas de la preuve
        # Le nombre de pas qui portent une étiquette donnée (« sans raison » ou « a sa raison »).
        def etiquettes(mots): return page.locator(".etat").filter(has_text=mots).count()
        t = texte(); print("2 pas | trois pas rouges :", etiquettes("sans raison") == 3, "| consigne :", "Un pas sans raison reste rouge" in t); vue("2a-pas")
        bouton("Ça se voit sur le dessin"); t = texte(); print("  « ça se voit » :", "la sixième fois, 31" in t, "| toujours rouge :", etiquettes("sans raison") == 3); vue("2b-ca-se-voit")
        bouton("Deux côtés égaux, et le même angle entre eux"); print("  autre raison :", "rien ne tourne" in texte())
        bouton("Même base, même hauteur"); t = texte(); print("  pas 1 :", etiquettes("a sa raison") == 1, "| l'angle droit sert :", "C'est ici que l'angle droit du triangle sert" in t)
        bouton("Même base, même hauteur"); print("  pas 2, mauvaise raison :", "elle tourne" in texte())
        bouton("Deux côtés égaux, et le même angle entre eux"); print("  pas 2 :", etiquettes("a sa raison") == 2); vue("2c-deux-pas")
        bouton("Même base, même hauteur"); t = texte(); print("  pas 3 :", etiquettes("a sa raison") == 3, "| fin :", "la preuve est finie" in t)
        page.get_by_text("Ce que la preuve admet").click(); page.wait_for_timeout(200); print("  admis :", "cinquième demande d'Euclide" in texte()); vue("2d-fin")
        bouton("La même chose avec des lettres")

        # 3. La formule
        bouton("a × b"); print("3 formule | a × b :", "le rectangle entier" in texte()); vue("3a-cadre")
        bouton("a × b ÷ 2"); print("  bonne aire :", "3 × 4 ÷ 2 = 6 carreaux" in texte())
        bouton("Écrire l'aire du cadre de deux façons")
        bouton("Écrire (a + b)² = a² + b²"); print("  mauvais développement :", "(3 + 4)² = 49" in texte()); vue("3b-faux")
        bouton("Développer : (a + b)² = a² + 2ab + b²", 1800); print("  développer :", "Giac a vérifié" in texte())
        bouton("Diviser les deux membres par 2ab"); print("  diviser :", "chacun de ses termes" in texte())
        bouton("Retrancher 2ab aux deux membres", 1800); t = texte(); print("  retrancher :", "Les deux rectangles s'en vont" in t); vue("3c-gestes")
        bouton("Continuer"); bouton("Calculer avec Giac", 1800)
        t = texte(); print("  Giac répond :", page.locator("code").inner_text(), "| deux chemins :", "Celui d'Euclide ne calcule rien" in t); vue("3d-giac")
        bouton("Le défi")

        # 4. Le défi : le point M, dans un dessin de 340 sur 230
        def ecran_defi(x, y):
            cadre = page.locator("svg.dessin").first.bounding_box()
            return (cadre["x"] + x / 340 * cadre["width"], cadre["y"] + y / 230 * cadre["height"])
        def deplacer(x, y):
            page.locator("svg.dessin").first.scroll_into_view_if_needed()
            a, b = ecran_defi(170, 150); page.mouse.move(a, b); page.mouse.down()
            a, b = ecran_defi(x, y); page.mouse.move(a, b, steps=5); page.mouse.up(); page.wait_for_timeout(200)
        sur_le_cercle = lambda degres, ecart=0: (170 + (130 + ecart) * math.cos(math.radians(degres)), 200 - (130 + ecart) * math.sin(math.radians(degres)))
        angle = lambda: " ".join(page.locator(".ligne").inner_text().split())
        print("4 défi | départ :", angle(), "|", "trop ouvert" in texte()); vue("4a-depart")
        deplacer(170, 30); print("  très haut :", angle(), "|", "trop fermé" in texte())
        deplacer(*sur_le_cercle(120, 4)); print("  près du cercle :", angle()); vue("4b-un-endroit")
        deplacer(*sur_le_cercle(118, -3)); print("  tout près de la marque :", angle(), "|", "tout près d'une marque" in texte())
        for degres in (60, 30, 155): deplacer(*sur_le_cercle(degres, 2))
        print("  quatre endroits :", angle(), "| bouton :", page.get_by_role("button", name="Regarder les marques").count() == 1); vue("4c-quatre")
        bouton("Regarder les marques")
        bouton("Sur une droite parallèle au segment"); print("  droite :", "Ce n'est pas une droite" in texte())
        bouton("Sur un demi-cercle, dont le segment est le diamètre"); t = texte(); print("  demi-cercle :", "un compas suffit" in t, "| tracé :", page.locator("path.demi-cercle").count() == 1); vue("4d-demi-cercle")
        bouton("Et chez toi ?"); t = texte(); print("  chez soi :", "Deux cordes pour un rectangle" in t and "Paulus Gerdes" in t); vue("4e-chez-soi")
        bouton("Continuer")

        # 5. La trouvaille, la carte, la porte
        t = texte(); print("5 trouvaille :", all(mot in t for mot in ["Une conjecture", "Une démonstration", "Un théorème", "Des axiomes", "Une réciproque"]), "| pastilles :", page.locator(".pastille").count()); vue("5-trouvaille")
        bouton("Continuer")
        t = texte(); print("6 carte | avant :", "Donne ton avis" in t, "| livre :", "Erhard Ratdolt" in t and "la chaise de la mariée" in t)
        page.get_by_role("button", name="Vrai", exact=True).nth(0).click(); page.wait_for_timeout(200); print("  voie royale :", "Légende probable." in texte())
        page.get_by_role("button", name="Légende", exact=True).nth(1).click(); page.wait_for_timeout(200)
        t = texte(); print("  Euclide inconnu :", "C'est vrai." in t, "| bonus :", "un bœuf pour deux théorèmes" in t)
        page.get_by_text("Les sources de cette carte").click(); page.wait_for_timeout(200); print("  sources :", page.locator(".sources li").count()); vue("6-carte")
        bouton("Continuer")
        print("7 porte :", "Ménechme" in texte()); bouton("Ça dépend de l'inclinaison de la coupe")
        t = texte(); print("  pari noté :", "Ce sera l'épisode M4, « Le cône coupé »" in t, "| fin :", "Fin de l'épisode M3." in t); vue("7-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Alexandrie" in texte())
        print("erreurs :", erreurs)
        nav.close()
finally:
    arreter_le_serveur(srv)
