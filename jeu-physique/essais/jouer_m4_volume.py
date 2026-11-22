# -*- coding: utf-8 -*-
"""
ESSAI DE LA VUE EN VOLUME DE L'ÉPISODE M4 (la lampe et le mur en trois dimensions)
==================================================================================
MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python jouer_m4_volume.py
Le script ouvre l'étape de la lampe, passe en volume, penche la lampe, change de point de
vue, et imprime True ou False à chaque vérification. Les photos vont dans essais/vues/
(m4v-*.png) : ce sont elles qu'il faut regarder, un script ne juge pas un dessin.

COMMENT LIRE LE SCRIPT
    - bouton("En volume") : appuie sur le bouton qui porte ce texte (ou ce nom pour un
      lecteur d'écran).
    - azimut() : de combien la caméra a tourné autour de la scène. Le dessin l'écrit dans
      la page (attribut data-azimut) pour que le script puisse le lire.
    - couleurs("m4v-…") : combien de couleurs différentes compte une photo du dessin. Un
      dessin vide n'en a qu'une ; c'est ainsi qu'on sait que la 3D a bien dessiné.
"""
from PIL import Image
from playwright.sync_api import sync_playwright

from commun import ADRESSE, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

srv = lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_page(viewport={"width": 384, "height": 750})
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:300]) if m.type == "error" and "favicon" not in m.text and "404" not in m.text else None)

        def texte():
            return page.inner_text("body")

        def bouton(nom):
            page.get_by_role("button", name=nom, exact=True).first.click()
            page.wait_for_timeout(250)

        def azimut():
            return int(page.locator("div.volume").get_attribute("data-azimut"))

        def photo(nom):
            """Photographie le dessin seul, et rend le chemin de la photo."""
            chemin = f"{VUES}/{nom}.png"
            page.locator("div.volume div.cadre").screenshot(path=chemin)
            return chemin

        def couleurs(nom):
            return len(Image.open(photo(nom)).convert("RGB").getcolors(maxcolors=1000000))

        def jaune(nom):
            """Le dessin contient-il du jaune clair, la couleur de la tache de lumière ?"""
            image = Image.open(f"{VUES}/{nom}.png").convert("RGB")
            return any(r > 230 and v > 205 and 100 < b < 190 for (_, (r, v, b)) in image.getcolors(maxcolors=1000000))

        def pencher(degres):
            """Règle l'inclinaison avec le curseur de la page."""
            page.locator("input[type=range]").fill(str(degres))
            page.wait_for_timeout(350)

        # ------------------------------------------------------------ 1. le dispositif
        print("== 1. Le dispositif")
        page.goto(ADRESSE + "#m4-dispositif"); page.reload(); page.wait_for_timeout(2500)
        print("  deux façons de voir, « Deux vues » d'abord :", page.get_by_role("button", name="Deux vues").get_attribute("aria-pressed") == "true")
        print("  le dessin à deux vues est là :", page.locator("svg.dessin").count() == 1)
        bouton("En volume"); page.wait_for_timeout(1500)
        print("  la toile 3D est là :", page.locator("canvas.toile").count() == 1 and page.locator("svg.dessin").count() == 0)
        print("  pas de message « sans 3D » :", "n'affiche pas la vue en volume" not in texte())
        print("  lampe éteinte, le dessin n'est pas vide :", couleurs("m4v-1-eteinte") > 20)
        print("  lampe éteinte, pas de lumière :", not jaune("m4v-1-eteinte"))
        bouton("Allumer la lampe"); page.wait_for_timeout(400)
        photo("m4v-1-allumee")
        print("  lampe allumée, la tache est là :", jaune("m4v-1-allumee"))
        print("  les valeurs sont toujours sous le dessin :", page.locator("button.valeur").count() >= 1)
        bouton("Plus loin"); page.wait_for_timeout(400); photo("m4v-1-plus-loin")
        print("  le choix « en volume » tient quand on règle la lampe :", page.locator("canvas.toile").count() == 1)

        # ------------------------------------------------------------ 2. la lampe
        print("== 2. L'étape de la lampe")
        page.goto(ADRESSE + "#m4-lampe"); page.reload(); page.wait_for_timeout(2500)
        bouton("En volume"); page.wait_for_timeout(1500)
        print("  vue de trois quarts au départ :", azimut() == -52, azimut())
        print("  les trois graduations du mur :", page.locator("span.chiffre").count() == 3)
        photo("m4v-2-ronde")
        pencher(40); photo("m4v-2-ovale")
        print("  à 40°, la page dit toujours « un ovale » :", "La tache est un ovale" in texte())
        pencher(65); photo("m4v-2-limite")
        print("  à 65°, « parallèle au mur » :", "est parallèle au mur" in texte())
        pencher(75); photo("m4v-2-ouverte")
        print("  à 75°, « la tache est ouverte » :", "La tache est ouverte" in texte())

        # ------------------------------------------------------------ 3. les points de vue
        print("== 3. Tourner autour")
        pencher(65)
        bouton("De profil"); page.wait_for_timeout(900); photo("m4v-3-profil")
        print("  de profil :", azimut() == 0 and page.get_by_role("button", name="De profil").get_attribute("aria-pressed") == "true")
        bouton("De face"); page.wait_for_timeout(900); photo("m4v-3-face")
        print("  de face :", azimut() == -90 and page.get_by_role("button", name="De face").get_attribute("aria-pressed") == "true")
        bouton("De trois quarts"); page.wait_for_timeout(900)
        # Glisser le doigt de 100 points vers la droite : la caméra tourne de 45°.
        cadre = page.locator("canvas.toile").bounding_box()
        page.mouse.move(cadre["x"] + 100, cadre["y"] + 150); page.mouse.down()
        page.mouse.move(cadre["x"] + 200, cadre["y"] + 150, steps=8); page.mouse.up(); page.wait_for_timeout(300)
        print("  glisser de 100 points tourne de 45° :", azimut() == -97, azimut())
        print("  aucune vue toute prête n'est plus enfoncée :", page.locator("button.vue[aria-pressed='true']").count() == 0)
        photo("m4v-3-glisse")
        # On ne peut pas passer derrière le mur : l'azimut est borné.
        page.mouse.move(cadre["x"] + 300, cadre["y"] + 150); page.mouse.down()
        page.mouse.move(cadre["x"] + 10, cadre["y"] + 150, steps=8); page.mouse.up(); page.wait_for_timeout(300)
        print("  la caméra s'arrête avant de passer derrière le mur :", azimut() == 20, azimut())

        # ------------------------------------------------------------ 4. la suite de l'étape
        print("== 4. L'étape se termine aussi en volume")
        bouton("65°"); page.wait_for_timeout(400)
        t = texte()
        print("  la bonne réponse est reconnue :", "57,29 m" in t and "Trois sortes de courbes" in t)
        bouton("Deux vues"); page.wait_for_timeout(400)
        print("  retour aux deux vues, bord rouge à 65° :", page.locator("svg.dessin").count() == 1 and page.locator("line.bord.perdu").count() == 1)
        largeur_page = page.evaluate("document.documentElement.scrollWidth")
        print("  la page ne dépasse pas en largeur :", largeur_page <= 384, largeur_page)

        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    arreter_le_serveur(srv)
