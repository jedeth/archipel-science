# Joue la seconde partie de l'épisode M2 (des rayons à la porte) dans Chrome, à la taille d'un téléphone.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_m2_suite.py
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
        page.goto("http://localhost:4174/#m2-rayons"); page.wait_for_timeout(2500)   # on laisse à Giac le temps de se charger

        def bouton(texte, attente=200): page.get_by_role("button", name=texte, exact=True).first.click(); page.wait_for_timeout(attente)
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/m2s-{nom}.png", full_page=True)
        def curseur(valeur):
            """Règle le curseur d'agrandissement, comme le ferait un doigt : on change sa valeur et on prévient la page."""
            page.locator("input[type=range]").evaluate("(e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }", str(valeur))
            page.wait_for_timeout(150)

        # 1. Les rayons
        print("1 rayons | départ :", "Agrandis le triangle du bâton" in texte(), "|", " ".join(page.locator(".lecture").inner_text().split()))
        curseur(40); print("  à 40 :", " ".join(page.locator(".lecture").inner_text().split())); vue("1a-rayons")
        curseur(72.5); t = texte(); print("  à 72,5 (aimant) :", " ".join(page.locator(".lecture").inner_text().split()), "| recouvre :", "recouvre exactement celui de la pyramide" in t, "| raison :", "l'un est l'agrandissement de l'autre" in t)
        vue("1b-recouvre"); bouton("L'écrire en formule")

        # 2. La formule
        bouton("La hauteur dépasse l'ombre d'autant que le bâton dépasse son ombre."); print("2 formule | phrase des écarts :", "Les écarts ne sont pas les mêmes" in texte())
        bouton("La hauteur est à l'ombre ce que le bâton est à son ombre."); print("  bonne phrase :", "tiennent dans leur ombre de la même façon" in texte()); vue("2a-mots")
        bouton("L'écrire avec des lettres")
        bouton("Formule retournee", 1500); t = texte(); print("  formule retournée :", "Ce n'est pas égal" in t, "|", t.split("s = 2,40 m) : ")[1].split(".")[0] if "s = 2,40 m) : " in t else t[-200:])
        bouton("Formule ecarts", 1500); t = texte(); print("  formule des écarts :", t.split("s = 2,40 m) : ")[1].split(". ")[0] if "s = 2,40 m) : " in t else "?")
        vue("2b-lettres-faux")
        bouton("Formule juste", 1500); t = texte(); print("  bonne formule :", "Les deux membres sont égaux" in t, "|", t.split("s = 2,40 m) : ")[1].split(". ")[0] if "s = 2,40 m) : " in t else "?")
        bouton("Se servir de la formule")
        bouton("Diviser les deux membres par b"); print("  mauvais geste :", "il s'enfoncerait" in texte())
        bouton("Multiplier les deux membres par b", 1500); print("  bon geste :", "Giac a vérifié que cette égalité découle de la précédente" in texte()); vue("2c-isoler")
        bouton("Remplacer les lettres"); bouton("Calculer avec Giac", 1800)
        t = texte(); print("  calcul :", " ".join(page.locator(".resultat").inner_text().split()), "| même hauteur :", "la même hauteur que par la première méthode (146,60 m)" in t); vue("2d-calcul")
        page.locator(".resultat button").click(); page.wait_for_timeout(300); print("  fiche :", " ".join(page.locator(".fiche").inner_text().split())[:230])
        page.locator("button.voile").click(position={"x": 8, "y": 8}); page.wait_for_timeout(200)
        bouton("Le défi")

        # 3. Le défi
        bouton("10 m"); print("3 défi | 10 m :", "ils gardent le même rapport" in texte())
        bouton("12 m"); bouton("Vérifier avec Giac", 1800); print("  arbre :", " ".join(page.locator(".resultat").inner_text().split())); vue("3a-arbre")
        bouton("Et chez toi ?")
        bouton("Calculer la hauteur avec Giac"); print("  cases vides :", "Écris trois longueurs en mètres" in texte())
        for i, v in enumerate(["1,3", "0,65", "4,1"]): page.locator(".mesures input").nth(i).fill(v)
        vue("3b-saisie"); bouton("Calculer la hauteur avec Giac", 1800)
        t = texte(); print("  chez soi :", " ".join(page.locator(".resultat").inner_text().split()), "| variante :", "attends l'heure où ton ombre est aussi longue que toi" in t); vue("3c-chez-soi")
        bouton("Refaire avec d'autres mesures"); bouton("Pas de soleil aujourd'hui : prendre un exemple", 1800); print("  exemple :", " ".join(page.locator(".resultat").inner_text().split()))
        bouton("Continuer")

        # 4. La trouvaille, la carte, la porte
        t = texte(); print("4 trouvaille :", "La quatrième proportionnelle" in t and "Des triangles semblables" in t, "| pastille :", page.locator(".pastille").count()); vue("4-trouvaille"); bouton("Continuer")
        print("5 carte | avant :", "Donne ton avis" in texte(), "| récits :", "Le récit d'Hiéronyme" in texte() and "Le récit de Plutarque" in texte())
        bouton("Légende"); t = texte(); print("  verdict :", "On ne sait pas. Le premier récit date de trois siècles après lui" in t, "| bonus :", "un nom, deux théorèmes" in t, "| sources :", "Les sources de cette carte" in t)
        vue("5-carte"); bouton("Continuer")
        bouton("Par un raisonnement, sans rien mesurer"); t = texte(); print("6 porte :", "Ce sera l'épisode M3" in t, "| fin :", "Fin de l'épisode M2" in t); vue("6-porte")
        bouton("Rejouer l'épisode"); print("  rejouer :", "Gizeh" in texte())
        bouton("Accueil"); page.goto("http://localhost:4174/#liste"); page.reload(); page.wait_for_timeout(800)   # l'accueil est désormais les portes (14/12) : on ouvre la liste par son adresse (recette du 25/12)
        print("  accueil :", page.locator("button.carte").count(), "cartes | carte M2 sans « première partie » :", page.locator("button.carte", has_text="L'ombre de la pyramide").inner_text().count("première partie") == 0)
        print("erreurs de page :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
