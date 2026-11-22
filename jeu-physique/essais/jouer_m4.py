# Joue l'épisode M4 « Le cône coupé » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m4.py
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
        def vue(nom): page.screenshot(path=f"{VUES}/m4-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()).split(" ")[-1] for v in page.locator(".valeurs button").all())

        # 0. L'accueil
        carte = page.locator("text=Le cône coupé").first; print("0 accueil | carte M4 :", carte.count() == 1); carte.click(); page.wait_for_timeout(400)

        # 1. L'accroche
        t = texte(); print("1 accroche :", "Perge, puis Alexandrie" in t and "le grand géomètre" in t, "| trois mots :", page.locator(".mot").count()); vue("1-accroche")
        bouton("Par hasard : deux mots qui se ressemblent"); print("  avis noté :", "Ton avis est noté" in texte()); bouton("Allumer la lampe")

        # 2. Le dispositif
        print("2 dispositif | éteinte :", page.locator("path.tache").count() == 0); bouton("Allumer la lampe")
        print("  allumée :", page.locator("path.tache").count() == 1, "|", valeurs(), "|", "La tache est ronde" in texte()); vue("2a-ronde")
        bouton("Plus loin"); t = texte(); print("  plus loin :", valeurs(), "| cône :", "c'est un cône de lumière" in t); vue("2b-loin")
        bouton("Plus près"); bouton("Plus près"); bouton("Plus près"); print("  au plus près :", valeurs(), "| bouton bloqué :", page.get_by_role("button", name="Plus près").is_disabled())
        bouton("Continuer")

        # 3. L'échauffement
        bouton("12"); print("3 échauffement | 12 :", "multiplié par lui-même" in texte()); bouton("16"); bouton("Question suivante")
        bouton("Par 2"); print("  par 2 :", "36 n'est pas le double de 9" in texte()); bouton("Par 4"); bouton("Question suivante")
        bouton("9 m"); print("  9 m :", "le poteau est plus court" in texte()); bouton("4 m"); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "combien de sortes de courbes" in texte()); vue("4-pari")
        bouton("Deux : des courbes fermées, et des courbes ouvertes"); bouton("Pencher la lampe")

        # 5. La lampe
        print("5 lampe | départ :", valeurs(), "|", "La tache est ronde." in texte())
        for _ in range(8): bouton("Cinq degrés de plus", 60)
        print("  à 40° :", valeurs(), "|", "elle se referme" in texte()); vue("5a-ovale")
        for _ in range(4): bouton("Cinq degrés de plus", 60)
        print("  à 60° :", valeurs(), "| question pas encore :", "À partir de quelle inclinaison" not in texte().split("Trouve l'inclinaison")[1]); vue("5b-soixante")
        for _ in range(4): bouton("Un degré de plus", 60)
        print("  à 64° :", valeurs())
        bouton("Un degré de plus"); t = texte(); print("  à 65° :", valeurs(), "| parallèle :", "est parallèle au mur" in t, "| bord rouge :", page.locator("line.bord.perdu").count() == 1); vue("5c-limite")
        bouton("Cinq degrés de plus"); bouton("Cinq degrés de plus"); print("  à 75° :", valeurs(), "|", "s'écarte du mur" in texte()); vue("5d-ouverte")
        bouton("60°"); print("  réponse 60° :", "11,43 m" in texte()); bouton("70°"); print("  réponse 70° :", "degré par degré" in texte())
        bouton("65°"); t = texte(); print("  réponse 65° :", "57,29 m" in t, "| lampe remise à 65° :", valeurs(), "| rappel du pari :", "Ton pari : deux sortes" in t); vue("5e-fin")
        bouton("Tracer la courbe du milieu")

        # ---- La courbe à la ficelle : passer des carreaux à l'écran (dessin de 340 sur 292) -------
        def ecran(x, y):
            cadre = page.locator("svg.dessin").first.bounding_box()
            return (cadre["x"] + (170 + 26 * x) / 340 * cadre["width"], cadre["y"] + (252 - 26 * y) / 292 * cadre["height"])
        def glisser(depart, arrivee, pas=8):
            page.locator("svg.dessin").first.scroll_into_view_if_needed()
            a, b = ecran(*depart); page.mouse.move(a, b); page.mouse.down()
            a, b = ecran(*arrivee); page.mouse.move(a, b, steps=pas); page.mouse.up(); page.wait_for_timeout(200)

        # 6. La ficelle
        print("6 ficelle | pas encore tracée :", "pas encore tracée" in texte()); vue("6a-depart")
        haut_avant = page.locator("svg.dessin").first.bounding_box()["y"]
        glisser((-3, 3), (2, 3)); print("  à moitié :", "pas encore tracée" in texte()); vue("6b-moitie")
        glisser((2, 3), (6.4, 3)); glisser((6, 3), (-6.4, 3)); t = texte()
        print("  tracée :", "La courbe est tracée" in t, "| le dessin n'a pas bougé :", abs(page.locator("svg.dessin").first.bounding_box()["y"] - haut_avant) < 0.5); vue("6c-tracee")
        bouton("Relever des points")

        # 7. Redresser
        for numero in (1, 2, 3): page.get_by_role("button", name=f"Point {numero} de la courbe").click(); page.wait_for_timeout(120)
        print("7 redresser | tableau :", " ".join(page.locator("table.releve").inner_text().split())); vue("7a-releve")
        bouton("Les placer sur un graphique"); vue("7b-courbe")
        bouton("Oui"); print("  « oui » :", "au-dessus de lui" in texte()); bouton("Non"); print("  « non » :", "il passe de 1 à 4" in texte())
        bouton("Mettre x × x en bas"); print("  tableau :", " ".join(page.locator("table.releve").inner_text().split())); vue("7c-droite")
        bouton("La hauteur y est proportionnelle à x"); print("  mauvaise :", "ne sont pas alignés" in texte())
        bouton("La hauteur y est proportionnelle au carré de x"); print("  bonne :", "Tu viens de redresser une courbe" in texte()); bouton("Continuer")

        # 8. Les deux distances
        print("8 distances | départ :", valeurs(), "|", "Au-dessus de la courbe" in texte()); vue("8a-depart")
        glisser((2, 4.5), (-4, 4.1)); print("  sur la courbe en −4 :", valeurs(), "|", "les deux longueurs sont égales" in texte()); vue("8b-sur-la-courbe")
        glisser((-4, 4), (-3.4, 2.9)); print("  tout près :", "déjà essayé tout près" in texte())
        glisser((-3, 2), (0, 0.1)); glisser((0, 0), (3, 2.2)); print("  trois endroits :", "Il te reste à essayer : un endroit au-dessus de la courbe, un endroit en dessous." in texte())
        glisser((3, 2.25), (1, 6)); print("  au-dessus :", valeurs(), "|", "la punaise est plus près" in texte())
        glisser((1, 6), (5, 2)); t = texte(); print("  en dessous :", valeurs(), "|", "la droite est plus près" in t, "| question :", "Où sont tous les points" in t); vue("8c-question")
        bouton("À mi-hauteur entre la punaise et la droite"); print("  mauvaise :", "le creux de la courbe" in texte())
        bouton("Sur la courbe, et nulle part ailleurs"); bouton("L'écrire en formule")

        # 9. La formule
        bouton("Formule sans le 4", 2500); t = texte(); print("9 formule | sans le 4 :", " ".join(page.locator("table.essai").inner_text().split()), "|", "elle ne redonne pas" in t); vue("9a-fausse")
        bouton("Formule sans le carré", 2500); print("  sans le carré :", " ".join(page.locator("table.essai").inner_text().split()))
        bouton("Formule avec 4 f", 2500); t = texte(); print("  la bonne :", " ".join(page.locator("table.essai").inner_text().split()), "|", "elle redonne les trois hauteurs lues" in t); vue("9b-juste")
        bouton("Et pour les autres points ?"); bouton("Calculer avec Giac", 2000)
        print("  Giac, pour tous les points :", page.locator("code").inner_text(), "|", "sur toute la courbe" in texte()); vue("9c-tous")
        bouton("Se servir de la formule")
        bouton("Diviser les deux membres par 4f"); print("  mauvais geste :", "il s'enfoncerait" in texte())
        bouton("Multiplier les deux membres par 4f", 1800); print("  geste 1 :", "Giac a vérifié" in texte())
        bouton("Mettre les deux membres au carré"); print("  mauvais geste 2 :", "on s'éloigne" in texte())
        bouton("Prendre la racine carrée des deux membres", 1800); t = texte(); print("  geste 2 :", "x = √36 = 6" in t); vue("9d-isoler")
        bouton("Le défi")

        # 10. Le défi
        t = texte(); print("10 défi | départ :", valeurs(), "|", "les rayons s'écartent" in t); vue("10a-trop-pres")
        for _ in range(12): bouton("Vers le dehors", 50)
        print("  à 8 cm :", valeurs(), "|", "se croisent devant le phare" in texte()); vue("10b-trop-loin")
        for _ in range(6): bouton("Vers le fond", 50)
        t = texte(); print("  à 5 cm :", valeurs(), "|", "repartent parallèles" in t, "| rayons verts :", page.locator("line.retour.droit").count()); vue("10c-parallele")
        bouton("Trouver cet endroit par le calcul")
        bouton("Diviser les deux membres par 4f"); print("  mauvais geste :", "C'est y qui resterait seul" in texte())
        bouton("Diviser les deux membres par 4y", 1800); bouton("Remplacer les lettres")
        bouton("20 cm"); print("  20 cm :", "depuis l'axe, au milieu" in texte()); bouton("10 cm"); bouton("Calculer avec Giac", 2000)
        t = texte(); print("  réflecteur :", valeurs(), "|", "l'endroit que tu avais trouvé" in t); vue("10d-calcul")
        page.locator(".valeurs button").last.click(); page.wait_for_timeout(300); print("  fiche :", " ".join(page.locator(".fiche").inner_text().split())[:250])
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("Une antenne"); bouton("Calculer avec Giac", 2000); t = texte(); print("  antenne :", valeurs(), "|", "37,5 cm : bien en avant" in t); vue("10e-antenne")
        bouton("Et chez toi ?"); print("  chez soi :", "une lampe de poche, un mur clair" in texte()); vue("10f-chez-soi"); bouton("Continuer")

        # 11. La trouvaille, la carte, la porte
        t = texte(); print("11 trouvaille :", all(mot in t for mot in ["Des coniques", "ellipses", "parabole", "hyperboles", "foyer", "directrice", "sommet"]), "| pastilles :", page.locator(".pastille").count()); vue("11-trouvaille")
        bouton("Continuer")
        t = texte(); print("12 carte | avant :", "Donne ton avis" in t, "| livre :", "Le huitième est perdu" in t)
        page.get_by_role("button", name="Faux", exact=True).nth(0).click(); page.wait_for_timeout(200); print("  parole :", "C'est vrai." in texte())
        page.get_by_role("button", name="Faux", exact=True).nth(1).click(); page.wait_for_timeout(200)
        t = texte(); print("  Archimède :", "C'est faux." in t, "| bonus :", "La question reste ouverte" in t)
        page.get_by_text("Les sources de cette carte").click(); page.wait_for_timeout(200); print("  sources :", page.locator(".sources li").count()); vue("12-carte")
        bouton("Continuer")
        print("13 porte :", "prévoir les éclipses" in texte()); bouton("Avec des angles, et un tableau de nombres")
        t = texte(); print("  pari noté :", "Ce sera l'épisode M5, « La table des cordes »" in t, "| fin :", "Fin de l'épisode M4." in t); vue("13-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Perge" in texte())
        print("erreurs :", erreurs)
        nav.close()
finally:
    arreter_le_serveur(srv)
