# Joue la seconde partie de l'épisode M1 (des baguettes à la porte) dans Chrome, à la taille d'un téléphone.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m1_suite.py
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
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
        page.goto("http://localhost:4174/#m1-baguettes"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def dans(selecteur, x, y, largeur, hauteur):
            loc = page.locator(selecteur).first; loc.scroll_into_view_if_needed()
            b = loc.bounding_box()
            return b["x"] + x / largeur * b["width"], b["y"] + y / hauteur * b["height"]
        def glisser(a, b, pas=14):
            page.mouse.move(*a); page.mouse.down(); page.mouse.move(*b, steps=pas); page.mouse.up(); page.wait_for_timeout(200)
        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/m1s-{nom}.png", full_page=True)

        # 1. Les baguettes
        D = ("svg.dessin", 340, 250)
        print("1 baguettes | départ :", "Trois baguettes mesurent 5, 12 et 13" in texte())
        vue("1a-baguettes")
        croisement = (40 + (25 / 13) * 20, 232 - (60 / 13) * 20)
        gauche = (40 + 100 * math.cos(math.radians(95)), 232 - 100 * math.sin(math.radians(95)))
        droite = (300 - 240 * math.cos(math.radians(60)), 232 - 240 * math.sin(math.radians(60)))
        glisser(dans(D[0], *gauche, D[1], D[2]), dans(D[0], *croisement, D[1], D[2]))
        print("  un bout posé : pas encore fermé :", "Fais tourner les deux autres" in texte())
        glisser(dans(D[0], *droite, D[1], D[2]), dans(D[0], *croisement, D[1], D[2]))
        t = texte(); print("  fermé :", "L'équerre se pose dans l'angle : il est droit" in t, "| calcul :", "5 × 5 + 12 × 12 = 169, et 13 × 13 = 169" in t)
        vue("1b-equerre")
        bouton("Essayer d'autres baguettes"); print("  second jeu :", "Trois baguettes mesurent 4, 5 et 6" in texte())
        bouton("Assembler pour moi")
        t = texte(); print("  second fermé :", "L'équerre ne se pose pas : l'angle n'est pas droit" in t, "| calcul :", "4 × 4 + 5 × 5 = 41, et 6 × 6 = 36" in t, "| chemin inverse :", "le chemin inverse" in t)
        vue("1c-pas-droit"); bouton("Continuer")

        # 2. Le découpage
        C = ("svg.dessin", 340, 340)
        def case(x, y): return dans(C[0], 16 + x * 44, 16 + y * 44, C[1], C[2])
        print("2 découpage | voir :", "c'est le carré du plus long côté : 25 carreaux" in texte()); vue("2a-cadre")
        bouton("Déplacer les triangles")
        glisser(case(6, 0.8), case(3, 0.8))
        print("  mal posé :", "Deux pièces se chevauchent" in texte(), "| carreaux rouges :", page.locator("svg.dessin rect.en-double").count()); vue("2b-chevauchement")
        glisser(case(3, 0.8), case(3, 4.8))
        print("  un triangle en place : pas fini :", "Fais glisser les deux triangles clairs" in texte(), "| rouges :", page.locator("svg.dessin rect.en-double").count())
        glisser(case(6.5, 6), case(2.5, 3))
        t = texte(); print("  réussi :", "un carré de 4 et un carré de 3" in t, "| raison :", "Les deux petits carrés font le grand" in t)
        vue("2c-deux-carres"); bouton("L'écrire en formule")

        # 3. La formule : les mots, puis les tuiles
        for _ in range(5): page.locator(".reserve .morceau").first.click(); page.wait_for_timeout(80)
        print("3 formule | phrase dans le désordre :", "elle ne dit pas ce que tu as vu" in texte(), "| morceaux orange :", page.locator(".morceau.mal-place").count()); vue("3a-mots-faux")
        for _ in range(5): page.locator(".phrase .morceau").first.click(); page.wait_for_timeout(80)
        for mot in ["Dans un triangle à angle droit,", "le carré du plus long côté", "est égal à", "la somme des carrés", "des deux autres côtés."]:
            bouton(mot, 80)
        print("  phrase juste :", "C'est ce que disent les trois carrés" in texte()); vue("3b-mots")
        bouton("L'écrire avec des lettres")
        for tuile in ["a^2", "+", "c^2", "=", "b^2"]: bouton(tuile, 80)
        bouton("Vérifier", 1500); print("  a² + c² = b² :", "à gauche 34, à droite 16" in texte()); vue("3c-tuiles-faux")
        for _ in range(5): bouton("Effacer la dernière", 60)
        for tuile in ["a^2", "=", "+"]: bouton(tuile, 80)
        bouton("Vérifier", 600); print("  mal formée :", "Ce n'est pas encore une égalité" in texte())
        for _ in range(3): bouton("Effacer la dernière", 60)
        for tuile in ["c^2", "=", "a^2", "+", "b^2"]: bouton(tuile, 80)
        bouton("Vérifier", 1500); print("  c² = a² + b² :", "Giac a vérifié : ton égalité dit bien" in texte()); vue("3d-tuiles")
        bouton("Se servir de la formule")

        # 4. Isoler c, puis b
        bouton("Diviser les deux membres par 2"); print("4 isoler | mauvais geste :", "c resterait au carré" in texte())
        bouton("Prendre la racine carrée des deux membres", 1500); print("  racine :", "Giac a vérifié que cette égalité découle de la précédente" in texte()); vue("4a-isoler-c")
        bouton("Continuer")
        bouton("Oui", 1500); t = texte(); print("  signe, oui :", "rend deux réponses" in t, "| contre-exemple :", "Un côté de −5 carreaux n'existe pas" in t); vue("4b-signe")
        bouton("Non"); print("  signe, non :", "Une longueur est positive" in texte()); bouton("Isoler b")
        bouton("Prendre la racine carrée des deux membres"); print("  b, racine trop tôt :", "La racine d'une somme n'est pas la somme des racines" in texte())
        bouton("Retrancher a² des deux membres", 1500)
        bouton("Enlever tous les carrés : b = c − a"); print("  b = c − a :", "5 − 3 = 2, et non 4" in texte())
        bouton("Prendre la racine carrée des deux membres", 1500); vue("4c-isoler-b")
        bouton("Voir le carnet"); print("  carnet :", "Ton carnet a maintenant deux formules" in texte()); bouton("Continuer")

        # 5. Les phrases « si…, alors… »
        bouton("Si l'angle n'est pas droit", 80); bouton("alors a² + b² = c²", 80); bouton("Poser cette phrase")
        print("5 logique | phrase fausse :", "Faux. Ouvre l'angle à 100° : le grand carré vaut 29,2 carreaux" in texte()); vue("5a-fausse")
        bouton("Si l'angle est droit", 80); bouton("alors l'angle n'est pas droit", 80); bouton("Poser cette phrase")
        print("  même sorte :", "ne parle que de l'angle" in texte())
        for si, alors in [("Si l'angle est droit", "alors a² + b² = c²"), ("Si a² + b² = c²", "alors l'angle est droit"), ("Si l'angle est droit", "alors a² + b² = c²"), ("Si a² + b² ≠ c²", "alors l'angle n'est pas droit")]:
            bouton(si, 80); bouton(alors, 80); bouton("Poser cette phrase")
        t = texte(); print("  trois vraies (une posée deux fois) :", "Phrases vraies trouvées : 3 sur 3" in t, "| suite :", "une erreur vieille de 3 800 ans" in t); vue("5b-logique")
        bouton("Le défi")

        # 6. Le défi
        bouton("Formule faux"); print("6 défi | b = c − a :", "16 661" in texte())
        bouton("Formule c"); print("  formule de c :", "c'est la diagonale, 169" in texte())
        bouton("Formule b"); bouton("Remplacer et calculer avec Giac", 1800)
        t = texte(); print("  ligne 1 :", "120 : un nombre entier" in t, "| valeurs :", " ".join(page.locator(".valeurs").first.inner_text().split())); vue("6a-ligne1")
        bouton("Une autre ligne"); bouton("Ligne 11 : largeur 45, diagonale 75", 1800); print("  ligne 11 :", "45, 60, 75" in texte())
        bouton("Passer à la ligne 9"); bouton("Calculer avec Giac", 1800)
        print("  ligne 9 :", "546,516" in texte(), "| clous dessinés :", page.locator("svg.dessin .clou, svg.dessin .chevron").count()); vue("6b-ligne9")
        bouton("Essayer 481 : un clou de moins", 1800)
        t = texte(); print("  481 :", "la longueur vaut 600" in t, "| carrés :", "652 681" in t.replace(" ", " ").replace(" ", " "), "591 361" in t.replace(" ", " ").replace(" ", " "), "| leçon :", "un 8 recopié en 9" in t); vue("6c-correction")
        bouton("Et chez toi ?")
        page.locator(".mesures input").nth(0).fill("abc"); bouton("Calculer la diagonale avec Giac"); print("  mesure illisible :", "Écris deux longueurs en centimètres" in texte())
        page.locator(".mesures input").nth(0).fill("6,49"); page.locator(".mesures input").nth(1).fill("14,07"); vue("6d-ecran-saisie")
        bouton("Calculer la diagonale avec Giac", 1800)
        t = texte(); print("  écran :", " ".join(page.locator(".valeurs").first.inner_text().split()), "|", " ".join(page.locator(".resultat").inner_text().split())); vue("6e-ecran")
        page.locator(".resultat button").click(); page.wait_for_timeout(300); print("  fiche :", " ".join(page.locator(".fiche").inner_text().split())[:200])
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("Refaire avec d'autres mesures"); bouton("Je n'ai pas de règle : prendre un exemple", 1800); print("  exemple :", " ".join(page.locator(".resultat").inner_text().split()))
        bouton("Continuer")

        # 7. La trouvaille, la carte, la porte
        t = texte(); print("7 trouvaille :", "Le théorème de Pythagore" in t, "| pastilles :", page.locator(".pastille").count()); vue("7-trouvaille"); bouton("Continuer")
        print("8 carte | avant :", "Donne ton avis sur chaque carte" in texte())
        page.get_by_role("button", name="Vrai", exact=True).nth(0).click(); page.wait_for_timeout(150); print("  corde :", "C'est une légende. Aucune trace ne le montre" in texte())
        page.get_by_role("button", name="Vrai", exact=True).nth(1).click(); page.wait_for_timeout(150); t = texte(); print("  Garfield :", "C'est vrai. James Garfield" in t, "| sources :", "Les sources de cette carte" in t)
        vue("8-carte"); bouton("Continuer")
        bouton("Avec son ombre"); t = texte(); print("9 porte :", "Ce sera l'épisode M2" in t, "| fin :", "Fin de l'épisode M1" in t); vue("9-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Larsa" in texte())
        bouton("Accueil"); page.goto("http://localhost:4174/#liste"); page.reload(); page.wait_for_timeout(800)   # l'accueil est désormais les portes (14/12) : on ouvre la liste par son adresse (recette du 25/12)
        print("  accueil :", page.locator("button.carte").count(), "cartes | carte M1 sans « première partie » :", page.locator("button.carte", has_text="Le carré de la diagonale").inner_text().count("première partie") == 0)
        print("erreurs de page :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
