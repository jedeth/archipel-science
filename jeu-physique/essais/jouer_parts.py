# Joue les cinq étapes du primaire de l'île « Les parts du gâteau » (les fractions), l'une
# après l'autre, dans Chrome, à la taille d'un téléphone. Chaque ligne imprimée est une
# vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_parts.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - bouton("texte")  touche le bouton qui porte exactement ce texte (ou ce nom, pour une part
#                      de gâteau ou un trait de la bande : « part 1 sur 4 », « trait 3 sur 4 ») ;
#   - texte()          rend tout le texte affiché par l'étape, sur une seule ligne ;
#   - vue("nom")       prend une photo de la page entière, rangée dans le dossier « vues » ;
#   - "…" in texte()   vaut True si ce morceau de phrase est à l'écran.
# CE QUE CE SCRIPT A DE PARTICULIER : ces étapes se jouent avec les doigts. Le script fait donc
# aussi de vrais gestes : six coups de couteau sur le gâteau (étape 1), deux parts de pizza
# glissées sur celles de la voisine (étape 2), une marque posée sur la bande (étape 4), un
# élève glissé de la cour vers une équipe (étape 5). Il se trompe exprès une fois à chaque
# défi : un défi raté doit se rejouer tout de suite, sans bouton « suivant ».
import json
import math
from playwright.sync_api import sync_playwright
from commun import VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur
srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(1500)

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def present(texte): return page.get_by_role("button", name=texte, exact=True).count() > 0
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def titre(): return " ".join(page.locator("header").first.inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/parts-{nom}.png", full_page=True)
        def plusieurs(nom, fois):
            for _ in range(fois): bouton(nom, 80)
        # Un point du dessin, donné dans les unités du dessin (sa « viewBox »), traduit en
        # point de l'écran. « largeur » : la largeur du dessin dans ses propres unités.
        def point(dessin, x, y, largeur=320):
            cadre = page.locator(dessin).first.bounding_box()
            echelle = cadre["width"] / largeur
            return cadre["x"] + x * echelle, cadre["y"] + y * echelle
        # Fait glisser la souris d'un point de l'écran à un autre, en dix petits pas.
        def glisser(depart, arrivee):
            page.mouse.move(*depart); page.mouse.down()
            page.mouse.move(*arrivee, steps=10); page.mouse.up(); page.wait_for_timeout(250)
        # La fin d'une étape : la trouvaille, la carte gagnée, la porte.
        def finir(numero, mots, suivante):
            t = texte(); print(f"  {numero} trouvaille :", "Ta trouvaille" in t and all(m in t for m in mots)); vue(f"{numero}-7-trouvaille")
            if numero == 1:
                page.locator("details.sources summary").click(); page.wait_for_timeout(200)
                print("    histoire :", "D'où viennent ces mots ?" in t and "Trésor de la langue française" in t, "| sources :", page.locator("details.sources li").count(), "lignes")
            bouton("Continuer", 900)
            t = texte(); print(f"  {numero} carte :", "Tu gagnes une carte" in t, "| dessin chargé :", page.locator(".cadre svg").count() >= 1); vue(f"{numero}-8-carte")
            page.locator(".cadre button").first.click(); page.wait_for_timeout(700); vue(f"{numero}-8-carte-verso")
            bouton("Continuer")
            t = texte(); vue(f"{numero}-9-porte")
            if suivante is not None:
                print(f"  {numero} porte :", "Une porte s'ouvre" in t and suivante.lower() in t.lower() and f"Fin de l'étape {numero}." in t)
                bouton("Étape suivante", 500)
            else:
                # Depuis que « Les restes du frigo » (parts6) se joue, la porte de l'étape 5 y mène, comme les autres.
                print(f"  {numero} porte :", "Une porte s'ouvre" in t and "Les restes du frigo".lower() in t.lower() and f"Fin de l'étape {numero}." in t)

        # =========================================================================================
        # ÉTAPE 1 — LA DERNIÈRE PART
        # =========================================================================================
        page.locator("text=La dernière part").first.click(); page.wait_for_timeout(500)
        t = texte(); print("1 scène :", "Coups de couteau : 0 sur 6" in t, "| titre :", titre()); vue("1-1-gateau")
        # Six coups de couteau, à la main, exprès inégaux. Un tour complet vaut 1 ; 0 est en haut.
        for tours in [0, 0.1, 0.3, 0.45, 0.7, 0.85]:
            x = 160 + 50 * math.sin(2 * math.pi * tours); y = 126 - 50 * math.cos(2 * math.pi * tours)
            page.mouse.click(*point("svg.scene", x, y)); page.wait_for_timeout(120)
        t = texte(); print("  à la main :", "Six morceaux, mais pas six parts égales" in t, "| un invité fait la tête :", page.locator("svg.scene .invite.fache").count() == 1); vue("1-2-inegal")
        bouton("Prendre le coupe-gâteau"); bouton("Servir les invités")
        print("  deux parts pour six :", "Avec 2 parts, 4 invités n'auraient rien." in texte())
        plusieurs("Un de plus", 4); vue("1-3-coupe-gateau"); bouton("Servir les invités", 3600)
        t = texte(); print("  servis :", "Cinq invités sont servis" in t and "Quel nom donner à cette part ?" in t); vue("1-4-pari")
        bouton("Un cinquième"); t = texte(); print("  relecture du pari :", "Un sixième s'écrit comme cela" in t); vue("1-5-ecriture"); bouton("À toi")
        # Les défis
        print("  défi 1 :", "défi 1 sur 3" in texte().lower()); bouton("Servir"); print("    rien servi :", "Touche d'abord" in texte() and not present("Défi suivant"))
        plusieurs("Un de plus", 2); bouton("part 1 sur 4"); bouton("Servir"); t = texte(); print("    un quart :", "Un quart : la tarte est coupée en 4 parts égales" in t); vue("1-6a-quart"); bouton("Défi suivant")
        plusieurs("Un de plus", 6); bouton("part 1 sur 8"); bouton("part 2 sur 8"); bouton("Servir"); print("  défi 2, raté :", "Tu as servi 2 parts sur 8" in texte() and not present("Défi suivant")); vue("1-6b-rate")
        bouton("part 4 sur 8"); bouton("Servir"); print("    réussi :", "Trois huitièmes" in texte()); vue("1-6b-huitiemes"); bouton("Défi suivant")
        print("  défi 3, le piège :", "le piège" in texte().lower()); vue("1-6c-piege"); bouton("Oui"); print("    oui :", not present("J'ai fini") and "égales" in texte())
        bouton("Non"); vue("1-6c-non"); print("    non :", present("J'ai fini")); bouton("J'ai fini")
        finir(1, ["dénominateur", "numérateur", "Des parts égales"], "Deux pizzas, la même faim")

        # =========================================================================================
        # ÉTAPE 2 — DEUX PIZZAS, LA MÊME FAIM
        # =========================================================================================
        t = texte(); print("2 scène :", "Toi : 2 parts sur 4" in t, "| titre :", titre()); vue("2-1-pizzas")
        bouton("Moi"); bouton("Vérifier"); vue("2-2-a-glisser")
        # Le geste : les deux parts soulevées, glissées sur la pizza de droite (152 unités plus loin).
        cadre = page.locator("g.soulevees").bounding_box(); depart = (cadre["x"] + cadre["width"] / 2, cadre["y"] + cadre["height"] / 2)
        ecart = point("svg.scene", 152, 0)[0] - point("svg.scene", 0, 0)[0]
        glisser(depart, (depart[0] + ecart + 6, depart[1] + 4))
        t = texte(); print("  glissées :", present("Recouper les parts") and "=" in t); vue("2-3-couvert")
        bouton("Recouper les parts"); vue("2-4-moitie"); bouton("Recouper chaque part en deux"); bouton("Recouper chaque part en deux")
        print("  recoupée deux fois :", "la même quantité de pizza" in texte()); vue("2-5-recoupee"); bouton("À toi")
        vue("2-6a-jumelle"); bouton("2 sur 5"); print("  défi 1, raté :", not present("Défi suivant")); bouton("2 sur 6"); vue("2-6a-trouvee"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        bouton("Recouper chaque part en deux"); bouton("7/8"); print("  défi 2, raté :", not present("Défi suivant")); bouton("6/8"); vue("2-6b-recoupe"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        vue("2-6c-piege"); bouton("Oui"); print("  défi 3, oui :", not present("J'ai fini")); vue("2-6c-oui"); bouton("Non"); print("    non :", present("J'ai fini")); bouton("J'ai fini")
        finir(2, ["Des fractions égales", "Recouper"], "Le plus gros morceau")

        # =========================================================================================
        # ÉTAPE 3 — LE PLUS GROS MORCEAU
        # =========================================================================================
        print("3 scène :", "Tu choisis" in texte() or present("Le quart"), "| titre :", titre()); vue("3-1-tarte")
        bouton("Le quart"); bouton("Couper deux tartes pareilles"); vue("3-2-coupees"); bouton("Poser le tiers sur le quart")
        print("  posé :", "Le tiers dépasse du quart." in texte()); vue("3-3-depasse"); bouton("Et si on coupe en plus de parts ?")
        print("  pas de suite avant trois réglages :", not present("À toi")); plusieurs("Un de plus", 3); vue("3-4-molette")
        print("  réglé trois fois :", "Plus le nombre du bas est grand, plus la part est petite." in texte()); bouton("À toi")
        vue("3-6a-ranger"); bouton("1 sur 2"); bouton("1 sur 4"); bouton("1 sur 8"); print("  défi 1, raté :", not present("Défi suivant")); vue("3-6a-rate")
        bouton("1 sur 8"); bouton("1 sur 4"); bouton("1 sur 2"); vue("3-6a-range"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        bouton("2 sur 6"); print("  défi 2, raté :", not present("Défi suivant")); bouton("5 sur 6"); vue("3-6b-duel"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        vue("3-6c-piege"); bouton("3 sur 8"); print("  défi 3, raté :", not present("J'ai fini")); vue("3-6c-rate"); bouton("1 sur 2"); print("    réussi :", present("J'ai fini")); bouton("J'ai fini")
        finir(3, ["Le même nombre en haut", "En cas de doute"], "Entre zéro et un")

        # =========================================================================================
        # ÉTAPE 4 — ENTRE ZÉRO ET UN
        # =========================================================================================
        print("4 scène :", "Touche la bande" in texte(), "| titre :", titre()); vue("4-1-bande")
        # Le pari : une marque posée trop à gauche, à 4 dixièmes de la bande (qui va de 24 à 292).
        page.mouse.click(*point("div.bande svg", 24 + 0.4 * 268, 61)); page.wait_for_timeout(150); vue("4-2-marque")
        bouton("C'est mon pari : plier la bande en deux"); bouton("Plier encore en deux")
        bouton("trait 2 sur 4"); print("  mauvais trait :", "2 pas sur 4" in texte() and not present("À toi")); bouton("trait 3 sur 4")
        t = texte(); print("  posée :", "c'est bien 3/4" in t and "trop à gauche" in t); vue("4-3-posee"); bouton("À toi")
        vue("4-6a-bande"); bouton("trait 1 sur 4"); print("  défi 1, première étiquette :", "À poser : 1/2" in texte() and not present("Défi suivant"))
        bouton("trait 3 sur 4"); print("    mauvais trait pour 1/2 :", "3 pas sur 4" in texte()); bouton("trait 2 sur 4"); bouton("trait 3 sur 4"); vue("4-6a-posees"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        bouton("trait 1 sur 3"); print("  défi 2, raté :", not present("Défi suivant")); bouton("trait 2 sur 3"); vue("4-6b-tiers"); print("    réussi :", present("Défi suivant")); bouton("Défi suivant")
        vue("4-6c-piege"); bouton("Il n'y a plus de place"); print("  défi 3, « plus de place » :", "Il y en a une !" in texte() and not present("J'ai fini"))
        bouton("trait 2 sur 4"); print("    réussi :", "Deux noms, une seule place" in texte() and present("J'ai fini")); vue("4-6c-deux-noms"); bouton("J'ai fini")
        print("  la loupe :", "la loupe" in texte().lower() and not present("Continuer")); vue("4-6d-loupe"); plusieurs("Plier encore", 3); print("    quatre plis :", "1/16" in texte() and present("Continuer"))
        plusieurs("Plier encore", 6); print("    dix plis :", "1/1024" in texte() and not present("Plier encore")); vue("4-6d-loupe-au-bout"); bouton("Continuer")
        finir(4, ["Une fraction est un nombre", "Toujours de la place"], "Trois quarts de la classe")

        # =========================================================================================
        # ÉTAPE 5 — TROIS QUARTS DE LA CLASSE
        # =========================================================================================
        print("5 scène :", present("6") and present("18") and present("21"), "| titre :", titre()); vue("5-1-cour")
        bouton("21"); bouton("Ranger la classe en 4 équipes")
        plusieurs("la cour : 24 élèves", 1); plusieurs("la cour : 23 élèves", 1); vue("5-2-deux-ranges")
        # Un élève glissé de la cour vers la quatrième équipe.
        cour = page.get_by_role("button", name="la cour : 22 élèves", exact=True).bounding_box()
        case = page.locator("svg[aria-label='Le partage'] rect.case").nth(3).bounding_box()
        glisser((cour["x"] + 40, cour["y"] + 20), (case["x"] + case["width"] / 2, case["y"] + case["height"] / 2))
        print("  un élève glissé :", present("la cour : 21 élèves"), "| dans la quatrième équipe :", page.locator("svg[aria-label='Le partage'] g.contenu").nth(3).locator("g.objet").count() == 1); vue("5-3-glisse")
        bouton("Coup de sifflet : tout le monde se range", 400); print("  rangés :", "6 élèves par équipe" in texte()); vue("5-4-ranges"); bouton("Donner les dossards")
        bouton("équipe 1 : 6 élèves"); bouton("équipe 4 : 6 élèves"); print("  deux dossards :", "Équipes avec dossard : 2 sur 4" in texte() and not present("À toi"))
        bouton("équipe 4 : 6 élèves"); bouton("équipe 2 : 6 élèves"); bouton("équipe 3 : 6 élèves")
        t = texte(); print("  trois dossards :", "Les 3/4 de 24, c'est 18." in t and "enlever trois" in t); vue("5-5-dossards"); bouton("À toi")
        bouton("Valider"); print("  défi 1, rien pris :", "Touche d'abord" in texte()); bouton("Un de plus"); bouton("groupe 1 : 4 œufs"); bouton("groupe 2 : 4 œufs"); bouton("Valider")
        print("    réussi :", "Cela fait 8 œufs" in texte()); vue("5-6a-oeufs"); bouton("Défi suivant")
        plusieurs("Un de plus", 4); bouton("Valider"); print("  défi 2, six groupes :", "il en reste 2" in texte() and not present("Défi suivant")); vue("5-6b-reste")
        bouton("Un de moins"); bouton("groupe 1 : 4 billes"); bouton("groupe 3 : 4 billes"); bouton("groupe 5 : 4 billes"); bouton("Valider")
        print("    réussi :", "Cela fait 12 billes" in texte()); vue("5-6b-billes"); bouton("Défi suivant")
        vue("5-6c-piege"); bouton("8 élèves"); print("  défi 3, « 8 élèves » :", "il en reste 2" in texte() and not present("J'ai fini")); vue("5-6c-rate")
        bouton("On ne peut pas"); t = texte(); print("    réussi :", "Avec 10 pizzas, on peut" in t and present("J'ai fini")); vue("5-6c-pizzas"); bouton("J'ai fini")
        finir(5, ["Deux gestes", "Quand ça ne tombe pas juste"], None)

        # =========================================================================================
        # APRÈS : le parcours est noté, les cartes sont dans l'océan
        # =========================================================================================
        parcours = page.evaluate("localStorage.getItem('jeu-physique:parcours:v1')") or ""
        print("parcours noté :", all(f"parts{n}" in parcours for n in [1, 2, 3, 4, 5]))
        bouton("Retour à l'accueil", 500); vue("9-accueil")
        # Le raccourci « #parts3-defis » ouvre l'étape 3 directement à ses défis.
        page.goto("http://localhost:4174/#parts3-defis"); page.reload(); page.wait_for_timeout(1200)
        print("raccourci vers les défis :", "défi 1 sur 3" in texte().lower(), "| titre :", titre())
        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
