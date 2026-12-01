# Joue l'étape 1 de l'île « Le poids de l'air » (« Le verre retourné ») en entier dans Chrome,
# à la taille d'un téléphone. Chaque ligne imprimée est une vérification.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_air1.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - bouton("texte")  touche le bouton qui porte exactement ce texte ;
#   - texte()          rend tout le texte affiché par l'épisode, sur une seule ligne ;
#   - vue("nom")       prend une photo de la page entière, rangée dans le dossier « vues » ;
#   - "…" in texte()   vaut True si ce morceau de phrase est à l'écran.
# CE QUE CE SCRIPT VÉRIFIE EN PLUS : les trois calculs de la pesée sont faits par Giac, dans le
# navigateur. Les tests (npm test) ne peuvent pas le faire tourner : c'est ici qu'on s'assure
# que Giac rend bien 38,5 cm², 39,8 kg et 385 g.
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
        def present(texte): return page.get_by_role("button", name=texte, exact=True).count() > 0
        def texte(): return " ".join(page.locator("main").inner_text().split())
        def titre(): return " ".join(page.locator("header").first.inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/air1-{nom}.png", full_page=True)
        # Les valeurs affichées : on ne garde que l'écriture simple (après le dernier saut de ligne).
        def valeurs(): return " | ".join(v.inner_text().split("\n")[-1].strip() for v in page.locator("button.valeur").all())
        def dessin(): return page.locator("svg[role=img]").first.get_attribute("aria-label")
        # Pose la réglette sur un angle, comme le ferait un doigt (l'événement « input » prévient la page).
        def pencher(angle):
            page.locator("input[type=range]").evaluate("(e, a) => { e.value = a; e.dispatchEvent(new Event('input', { bubbles: true })); }", angle)
            page.wait_for_timeout(150)

        # 0. L'accueil : l'étape est dans la liste, sous son premier titre
        page.locator("text=Le verre retourné").first.click(); page.wait_for_timeout(500)

        # 1. L'accroche
        t = texte(); print("1 accroche :", "Dans la cuisine" in t and "carte postale" in t and "Que va-t-il se passer ?" in t, "| titre :", titre()); vue("1-accroche")
        bouton("Voir le verre")

        # 2. Le verre retourné
        t = texte(); print("2 pari :", "Ton pari ?" in t, "| pas encore de bouton :", not present("Retourner le verre"), "|", dessin()); vue("2a-pari")
        bouton("L'eau tombe d'un coup"); bouton("Retourner le verre", 700); vue("2b-en-tournant")
        page.wait_for_timeout(1300); print("  retourné :", present("Enlever la main"), "|", dessin()); vue("2c-tenu")
        bouton("Enlever la main"); t = texte(); print("  lâché :", "Pas une goutte" in t and "Tu avais parié que l'eau tomberait d'un coup" in t, "| pas de suite avant d'avoir penché :", not present("Qui pousse la carte ?")); vue("2d-lache")
        pencher(150); print("  un peu penché :", not present("Qui pousse la carte ?")); vue("2e-penche")
        pencher(90); t = texte(); print("  couché :", "la carte tient dans tous les sens" in t and "de côté et de biais" in t); vue("2f-couche")
        pencher(270); vue("2g-couche-de-l-autre-cote"); pencher(180)
        page.locator("details.admis summary").first.click(); page.wait_for_timeout(200); print("  admis :", page.locator("details.admis li").count(), "phrases"); vue("2h-admis")
        bouton("Qui pousse la carte ?")

        # 3. Le petit trou
        t = texte(); print("3 trou :", "tout petit trou" in t and "Et si on lève le doigt ?" in t, "|", dessin()); vue("3a-pari")
        bouton("Un filet d'eau jaillit par le petit trou"); bouton("Lever le doigt", 450); vue("3b-chute")
        page.wait_for_timeout(1300); t = texte(); print("  tombé :", "Tout est tombé" in t and "C'est l'inverse" in t, "| pas de suite avant les flèches :", not present("L'air pousse fort comment ?")); vue("3c-tombe")
        bouton("Avec le doigt"); print("  avec :", "ne peut appuyer que par-dessous" in texte(), "|", dessin()); vue("3d-avec")
        bouton("Sans le doigt"); t = texte(); print("  sans :", "Les deux poussées s'annulent" in t and "C'est donc l'air qui retenait la carte" in t, "|", dessin()); vue("3e-sans")
        bouton("L'air pousse fort comment ?")

        # 4. La pesée : Giac compte
        t = texte(); print("4 pesée :", "Fort comment ?" in t); vue("4a-pari")
        bouton("D'une bouteille d'eau : 1,5 kg"); bouton("Quadriller l'ouverture"); t = texte(); print("  quadrillage :", "un centimètre de côté" in t and "7 cm de large" in t); vue("4b-quadrillage")
        # « cm² » s'écrit sur deux lignes (le 2 est en exposant) : ici on garde tout le texte des étiquettes.
        bouton("Compter les carrés et calculer", 2500); t = texte(); v = " | ".join("".join(e.inner_text().split()) for e in page.locator("button.valeur").all())
        print("  Giac :", v)
        print("  les trois nombres :", "38,5" in v and "39,8" in v and "385" in v and "103" in v, "| relecture :", "Tu avais parié le poids d'une bouteille d'eau" in t and "il la retient sans peine" in t); vue("4c-pesee")
        page.locator("button.valeur").nth(1).click(); page.wait_for_timeout(400); vue("4d-fiche"); page.keyboard.press("Escape"); page.wait_for_timeout(200)
        if page.get_by_role("button", name="Fermer", exact=True).count() > 0: bouton("Fermer")
        bouton("Tout cela a un nom")

        # 5. La trouvaille : le titre change
        t = texte(); print("5 trouvaille :", all(m in t for m in ["La pression de l'air", "L'atmosphère", "Pourquoi on ne sent rien", "atmos", "pressio", "1647"]), "| titre :", titre()); vue("5-trouvaille"); bouton("Continuer")

        # 6. La carte souvenir
        t = texte(); print("6 carte :", "1954 : un nombre fixé" in t and "101 325 newtons par mètre carré" in t and "pèse dix tonnes" in t)
        bouton("Légende"); t = texte(); print("  verdict :", "Eh non : c'est vrai." in t and "10 332 kg" in t); vue("6-carte")
        page.locator("details.sources summary").click(); page.wait_for_timeout(200); print("  sources :", page.locator("details.sources li").count(), "lignes"); bouton("Continuer")

        # 7. La porte
        print("7 porte :", "Qui l'écrase ?" in texte()); vue("7a-porte"); bouton("L'air du dehors")
        t = texte(); print("  fin :", "Fin de l'étape 1." in t and "Le bidon qui se froisse" in t); vue("7b-fin")
        bouton("Retour à l'accueil"); print("  retour à l'accueil :", page.locator("text=L'air qui appuie").count() + page.locator("text=Le verre retourné").count() >= 1)

        # Le raccourci de développement
        page.goto("http://localhost:4174/#air1-pesee"); page.reload(); page.wait_for_timeout(1500); print("raccourci #air1-pesee :", "Fort comment ?" in texte())

        print("ERREURS :", erreurs if erreurs else "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
