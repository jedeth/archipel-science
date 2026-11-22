# Joue l'épisode V3 « La note de la corde » en entier dans Chrome, à la taille d'un téléphone.
# Chaque ligne imprimée est une vérification. Avant de le lancer : « npm run build » dans jeu-physique.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_v3.py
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
        def grise(texte): return page.get_by_role("button", name=texte, exact=True).first.is_disabled()
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/v3-{nom}.png", full_page=True)
        def valeurs(): return " | ".join(" ".join(v.inner_text().split()) for v in page.locator("button.valeur").all())
        def hautDuDessin(): return page.locator("svg.dessin").first.bounding_box()["y"]
        # Le curseur de la cadence : on écrit sa valeur, puis on prévient la page comme le ferait un doigt.
        def regler(hertz):
            page.locator("input[type=range]").evaluate("(el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }", str(hertz))
            page.wait_for_timeout(250)

        # 0. L'accueil
        page.locator("text=La note de la corde").first.click(); page.wait_for_timeout(500)

        # 1. L'accroche
        t = texte(); print("1 accroche :", "Paris, 1636" in t and "Marin Mersenne" in t and "La corde est au repos" in t)
        bouton("Pincer la corde", 1300); print("  elle vibre :", "Au ralenti" in texte(), "| bouton grisé :", grise("Pincer la corde")); vue("1a-vibre")
        page.wait_for_timeout(3200); t = texte(); print("  question :", "qu'est-ce qui fixe la note d'une corde" in t)
        bouton("Sa longueur, et rien d'autre"); t = texte(); print("  avis :", "Ton avis est noté" in t); vue("1b-avis")
        bouton("Regarder le montage")

        # 2. Le dispositif
        t = texte(); print("2 dispositif :", "Pince-la doucement, puis fort" in t and "Le compteur attend" in t)
        bouton("Pincer doucement", 1300); vue("2a-doux"); page.wait_for_timeout(3100); print("  doux :", valeurs())
        bouton("Pincer fort", 1300); vue("2b-fort"); page.wait_for_timeout(3100)
        t = texte(); print("  les deux :", "garde le même rythme" in t, "|", valeurs()); vue("2c-fin"); bouton("Continuer")

        # 3. L'échauffement
        bouton("Plus grave"); print("3 échauffement | plus grave :", "C'est l'inverse" in texte()); bouton("Plus aiguë"); bouton("Question suivante")
        bouton("Par 4"); print("  par 4 :", "C'est le carré de la durée" in texte()); bouton("Par 2"); bouton("Question suivante")
        bouton("Par 2"); print("  V2 :", "ce qui tend la corde va jouer le rôle de la raideur" in texte()); vue("3-echauffement"); bouton("Commencer")

        # 4. Le pari
        print("4 pari :", "Que faut-il faire au poids" in texte()); vue("4-pari"); bouton("Doubler le poids : 20 N"); bouton("Faire les mesures")

        # 5. Les mesures
        t = texte(); print("5 mesures :", "Remplis les quatre lignes" in t, "| première ligne déjà remplie :", valeurs())
        haut = hautDuDessin()
        bouton("20 N"); bouton("Pincer", 1300); print("  réglages grisés :", grise("40 N")); vue("5a-vingt"); page.wait_for_timeout(3100); print("  20 N :", valeurs())
        bouton("40 N"); bouton("Pincer", 4400); t = texte(); print("  40 N :", valeurs(), "| rappel du pari :", "Ton pari : doubler le poids" in t and "il faut quadrupler" in t)
        bouton("au milieu : 0,5 m"); bouton("Pincer", 1300); vue("5b-chevalet"); page.wait_for_timeout(3100); print("  40 N et chevalet (hors tableau) :", valeurs())
        bouton("10 N"); bouton("Pincer", 4400); t = texte(); print("  10 N et chevalet :", valeurs()); print("  question :", "Pour doubler la cadence" in t, "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5)
        bouton("2"); print("  2 :", "Doubler le poids ne double pas" in texte()); bouton("4"); t = texte(); print("  4 :", "carré caché" in t and "deux fois plus court, deux fois plus vite" in t); vue("5c-tableau"); bouton("Continuer")

        # 6. Le retour de la secousse
        t = texte(); print("6 retour :", "la dernière masse est fixée à un mur" in t, "| pas de bouton Pousser avant le pari :", page.get_by_role("button", name="Pousser", exact=True).count() == 0)
        bouton("Elle revient, du même côté"); bouton("Pousser", 4500); vue("6a-aller"); page.wait_for_timeout(3000); vue("6b-au-mur"); page.wait_for_timeout(3900)
        t = texte(); print("  revenue :", "Elle est bien revenue, mais à l'envers" in t and "Le mur ne cède pas" in t and "allers-retours sans fin" in t); vue("6c-revenue"); bouton("Continuer")

        # 7. Les fuseaux
        t = texte(); print("7 fuseaux :", "Trouve les trois cadences" in t and "Cadence de la main : 30 Hz" in t and "sans s'emballer" in t, "| Noter grisé :", grise("Noter cette cadence"))
        haut = hautDuDessin(); vue("7a-depart")
        regler(52); t = texte(); print("  52 Hz :", "Tu y es presque" in t, "| Noter grisé :", grise("Noter cette cadence"), "|", valeurs())
        page.locator(".cran").nth(0).click(); page.locator(".cran").nth(0).click(); page.wait_for_timeout(300)
        t = texte(); print("  50 Hz :", "Cadence de la main : 50 Hz" in t and "La corde s'emballe" in t, "|", valeurs(), "| le dessin n'a pas bougé :", abs(hautDuDessin() - haut) < 0.5); vue("7b-un-fuseau")
        bouton("Noter cette cadence"); t = texte(); print("  notée :", "Cette cadence est notée" in t, "| Noter grisé :", grise("Noter cette cadence"))
        regler(75); print("  75 Hz :", "sans s'emballer" in texte())
        regler(99); page.locator(".cran").nth(1).click(); page.wait_for_timeout(300); vue("7c-deux-fuseaux"); bouton("Noter cette cadence")
        regler(150); page.wait_for_timeout(300); vue("7d-trois-fuseaux"); bouton("Noter cette cadence")
        t = texte(); print("  les trois :", "50, 100, 150" in t and "balançoire" in t, "|", valeurs()); vue("7e-tableau"); bouton("Chercher la formule")

        # 8. La formule
        print("8 formule :", "Quelle combinaison donne une vitesse" in texte())
        tuiles = page.locator(".combinaisons button")
        tuiles.nth(0).click(); page.wait_for_timeout(1500); t = texte(); print("  F/μ :", "Giac refuse" in t and "le carré d'une vitesse" in t); vue("8a-refus")
        tuiles.nth(2).click(); page.wait_for_timeout(1500); print("  racine(μ/F) :", "l'inverse d'une vitesse" in texte())
        tuiles.nth(3).click(); page.wait_for_timeout(1500); print("  F×μ :", "ce n'est pas une vitesse" in texte())
        tuiles.nth(1).click(); page.wait_for_timeout(1500); t = texte(); print("  racine(F/μ) :", "le poids joue le rôle des ressorts" in t, "|", valeurs(), "| tuiles grisées :", tuiles.nth(0).is_disabled()); vue("8b-vitesse")
        bouton("25"); print("  25 :", "Combien de fois 2 m" in texte()); bouton("50"); t = texte(); print("  50 :", "le va-et-vient d'une secousse" in t and "deux fuseaux" in t); vue("8c-aller-retour")
        bouton("100 m/s"); print("  produit :", "C'est la célérité que Giac vient de calculer" in texte())
        bouton("Vérifier les trois lignes avec Giac", 2500); t = texte(); print("  trois lignes :", "un seul produit" in t, "|", valeurs()); vue("8d-tableau"); bouton("Passer au défi")

        # 9. Le défi
        t = texte(); print("9 défi :", "prévoir sans essayer" in t and "Cadence de la main : 150 Hz" in t)
        bouton("175 Hz"); print("  175 :", "Chaque fuseau de plus ajoute 50 Hz" in texte()); bouton("200 Hz")
        bouton("Régler la main sur 200 Hz", 500); t = texte(); print("  200 Hz :", "Cadence de la main : 200 Hz" in t and "Quatre fuseaux, à la cadence prévue" in t, "|", valeurs()); vue("9a-quatre-fuseaux")
        bouton("Calculer F avec Giac", 1500); print("  poids :", valeurs())
        bouton("Pincer, pour vérifier", 1300); vue("9b-pince"); page.wait_for_timeout(3200)
        t = texte(); print("  vérifié :", "Prévu : 150 Hz sous 90 N. Lu : 150 Hz" in t and "corde à sauter" in t, "|", valeurs()); vue("9c-fini"); bouton("Continuer")

        # 10. La trouvaille
        t = texte(); print("10 trouvaille :", all(m in t for m in ["fréquence", "hertz", "longueur d'onde", "nœuds", "ventres", "onde stationnaire", "harmoniques", "résonance", "Heinrich Hertz", "Sauveur", "Melde"])); vue("10-trouvaille"); bouton("Continuer")

        # 11. La carte souvenir
        t = texte(); print("11 carte :", "Paris, 1636" in t and "Harmonie universelle" in t and "Donne ton avis" in t)
        bouton("Vrai"); t = texte(); print("  verdict :", "C'est une légende" in t and "Vincenzo Galilei" in t and "Franz Melde" in t); vue("11-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 12. La porte
        print("12 porte :", "Comment la note arrive-t-elle à l'oreille" in texte()); bouton("L'air porte une secousse, de proche en proche")
        t = texte(); print("  fin :", "Fin de l'épisode V3" in t and "Le son a besoin d'air" in t); vue("12-porte")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=La note de la corde").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#v3-fuseaux"); page.reload(); page.wait_for_timeout(1500); print("raccourci #v3-fuseaux :", "Trouve les trois cadences" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
