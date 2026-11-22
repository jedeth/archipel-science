# Joue l'épisode M5 « La table des cordes » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m5.py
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
        page.goto("http://localhost:4174/#liste"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/m5-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()).split(" ")[-1] for v in page.locator(".valeurs button").all())

        # 0. L'accueil
        carte = page.locator("text=La table des cordes").first; print("0 accueil | carte M5 :", carte.count() == 1); carte.click(); page.wait_for_timeout(400)

        # 1. L'accroche
        t = texte(); print("1 accroche :", "Rhodes, vers 140 avant notre ère" in t and "entre 62 et 73 fois" in t and "environ 60" in t); vue("1-accroche")
        bouton("Tendre une corde dans un cercle")

        # 2. Le dispositif
        print("2 dispositif | départ :", valeurs())
        for _ in range(4): bouton("Ouvrir de 7,5°", 50)
        print("  à 60° :", valeurs(), "| la corde vaut le rayon"); vue("2a-soixante")
        # Le doigt tire le point rouge jusqu'en haut du cercle (90°) : dessin de 340 sur 290, centre (170, 152), rayon 122.
        cadre = page.locator("svg.dessin").first.bounding_box()
        ecran = lambda x, y: (cadre["x"] + x / 340 * cadre["width"], cadre["y"] + y / 290 * cadre["height"])
        a, b = ecran(170 + 122 * math.cos(math.radians(60)), 152 - 122 * math.sin(math.radians(60))); page.mouse.move(a, b); page.mouse.down()
        a, b = ecran(170, 30); page.mouse.move(a, b, steps=6); page.mouse.up(); page.wait_for_timeout(200)
        print("  tiré à 90° :", valeurs(), "| le dessin n'a pas bougé :", abs(page.locator("svg.dessin").first.bounding_box()["y"] - cadre["y"]) < 0.5)
        for _ in range(12): bouton("Ouvrir de 7,5°", 50)
        t = texte(); print("  à 180° :", valeurs(), "|", "c'est le diamètre" in t); vue("2b-demi-tour"); bouton("Continuer")

        # 3. L'échauffement
        bouton("9,42 m"); print("3 échauffement | 9,42 :", "la moitié du tour" in texte()); bouton("18,85 m"); bouton("Question suivante")
        bouton("Plus courte"); print("  plus courte :", "60° chacun" in texte()); bouton("Aussi longue"); bouton("Question suivante")
        bouton("7 cm"); print("  7 cm :", "plus court que le détour" in texte()); bouton("5 cm"); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "la corde double-t-elle aussi" in texte()); vue("4-pari"); bouton("Oui : elle double aussi"); bouton("Remplir la table")

        # 5. La table
        print("5 table | départ :", valeurs(), "| la prochaine corde est annoncée :", "Prochaine corde à relever" in texte())
        for _ in range(3): bouton("Ouvrir de 7,5°", 50)
        bouton("Relever cette corde"); print("  30° relevé :", " ".join(page.locator("table.table").inner_text().split())[-30:], "|", "celle de 60°" in texte())
        for _ in range(4): bouton("Ouvrir de 7,5°", 50)
        bouton("Relever cette corde"); vue("5a-deux-lignes")
        for _ in range(8): bouton("Ouvrir de 7,5°", 50)
        bouton("Relever cette corde"); t = texte()
        print("  table :", " ".join(page.locator("table.table").inner_text().split()))
        print("  constat :", "bien moins que le double" in t, "| rappel du pari :", "Ton pari : la corde double avec l'angle" in t); vue("5b-trois-lignes")
        bouton("Remplir toute la table"); t = texte(); print("  graphique :", page.locator("circle.point").count(), "points |", "Le graphique se courbe" in t); vue("5c-graphique")
        page.get_by_text("Voir les vingt-quatre lignes de la table").click(); page.wait_for_timeout(200); print("  lignes :", page.locator("details.entiere tbody tr").count()); vue("5d-table")
        bouton("Couper la corde en deux")

        # 6. La demi-corde
        print("6 demi-corde | rayon 3438 :", valeurs()); vue("6a-grand")
        bouton("Changer de cercle : rayon 60"); print("  rayon 60 :", valeurs()); vue("6b-petit")
        bouton("Il grandit avec le cercle"); print("  mauvaise :", "leur rapport reste le même" in texte())
        bouton("Il ne change pas"); t = texte(); print("  bonne :", "ne dépend que de l'angle" in t, "| trois rapports :", valeurs()); vue("6c-rapports")
        bouton("L'écrire en formule")

        # 7. La formule
        page.get_by_role("button", name="Recalculer la corde de 30 degrés").click(); page.wait_for_timeout(2500)
        t = texte(); print("7 formule | Giac, 30° :", page.locator("code").first.inner_text(), "| même nombre :", "à l'arrondi près" in t)
        page.get_by_role("button", name="Recalculer la corde de 120 degrés").click(); page.wait_for_timeout(1800); print("  Giac, 120° :", page.locator("code").nth(1).inner_text()); vue("7a-corde")
        bouton("Un triangle pour mesurer")
        bouton("Diviser les deux membres par d"); print("  mauvais geste :", "il s'enfoncerait" in texte())
        bouton("Multiplier les deux membres par d", 1800); print("  bon geste :", "Giac a vérifié" in texte()); vue("7b-triangle")
        bouton("Le défi")

        # 8. Le défi
        print("8 défi | départ :", valeurs(), "|", "passe sous la cime" in texte()); vue("8a-depart")
        for _ in range(30): bouton("Lever de 1°", 30)
        print("  à 40° :", valeurs(), "|", "au-dessus de la cime" in texte())
        for _ in range(5): bouton("Baisser de 1°", 30)
        t = texte(); print("  à 35° :", valeurs(), "|", "passe par la cime" in t); vue("8b-vise")
        bouton("Calculer la hauteur"); bouton("Calculer avec Giac", 2000); print("  Giac :", valeurs()); vue("8c-trop-court")
        bouton("L'angle est mal mesuré"); print("  mauvaise :", "d'où part cette ligne" in texte())
        bouton("La visée part des yeux, pas du sol"); t = texte(); print("  yeux :", valeurs(), "|", "L'arbre mesure 15,50 m" in t, "| un degré :", "0,53 m de plus" in t); vue("8d-entier")
        bouton("Et chez toi ?")
        bouton("Calculer la hauteur avec Giac"); print("  cases vides :", "Écris une distance en mètres" in texte())
        for i, v in enumerate(["30", "40", "1,6"]): page.locator(".mesures input").nth(i).fill(v)
        vue("8e-saisie"); bouton("Calculer la hauteur avec Giac", 2000); t = texte(); print("  chez soi :", valeurs(), "|", "26,77 m" in t); vue("8f-chez-soi")
        bouton("Refaire avec d'autres mesures"); bouton("Rien à viser aujourd'hui : prendre un exemple", 2000); print("  exemple :", valeurs())
        bouton("Continuer")

        # 9. La trouvaille, la carte, la porte
        t = texte(); print("9 trouvaille :", all(mot in t for mot in ["Le sinus", "Le cosinus", "La tangente", "La trigonométrie"]), "| pastilles :", page.locator(".pastille").count()); vue("9-trouvaille")
        bouton("Continuer")
        t = texte(); print("10 carte | avant :", "Donne ton avis" in t, "| Hipparque :", "environ 850 étoiles" in t)
        page.get_by_role("button", name="Légende", exact=True).nth(0).click(); page.wait_for_timeout(200); print("  sinus :", "C'est vrai, à une nuance près." in texte())
        page.get_by_role("button", name="Légende", exact=True).nth(1).click(); page.wait_for_timeout(200)
        t = texte(); print("  table au musée :", "C'est faux." in t, "| bonus :", "84 ; 51 ; 10" in t)
        page.get_by_text("Les sources de cette carte").click(); page.wait_for_timeout(200); print("  sources :", page.locator(".sources li").count()); vue("10-carte")
        bouton("Continuer")
        print("11 porte :", "tous les 7,5°" in texte()); bouton("Oui : une règle de calcul, qui vaut pour tous les angles")
        t = texte(); print("  pari noté :", "Ce sera l'épisode M6, « La machine à prévoir »" in t, "| fin :", "Fin de l'épisode M5." in t); vue("11-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Rhodes" in texte())
        print("erreurs :", erreurs)
        nav.close()
finally:
    arreter_le_serveur(srv)
