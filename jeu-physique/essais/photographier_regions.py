# Photographie chaque région de la carte, en portrait (téléphone) puis en paysage (écran
# large), pour qu'on puisse REGARDER les îles : un essai dit qu'une île tient dans l'image,
# pas qu'elle est jolie.
#
# MODE D'EMPLOI (voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - sur le jeu assemblé :      npm run build   puis   python photographier_regions.py
#   - sur un serveur déjà lancé : python photographier_regions.py --adresse http://localhost:5173/
#   - quelques régions seulement : python photographier_regions.py "Le Hasard" "Les Courbes"
#   - les photos sont dans « vues » : region-<rang>-<portrait ou paysage>.png
#   - chaque ligne imprimée donne le nom de la région, son nombre d'étapes à l'écran, et
#     « True » si la page n'est pas plus large que l'écran.
import sys
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

arguments = sys.argv[1:]
adresse = ADRESSE
if "--adresse" in arguments:
    rang = arguments.index("--adresse")
    adresse = arguments[rang + 1]
    del arguments[rang:rang + 2]
demandees = arguments          # les noms des régions à photographier ; aucune = toutes

# Si l'on donne une adresse, le serveur tourne déjà : on ne lance rien.
srv = lancer_le_serveur() if adresse == ADRESSE else None
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        erreurs = []
        for sens, largeur, hauteur in [("portrait", 384, 750), ("paysage", 1280, 720)]:
            page = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=1, has_touch=True).new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
            # Un serveur de développement met parfois une minute à préparer sa première page.
            # « #carte » : depuis « Aujourd'hui » (18/12/2026), l'accueil n'est plus la carte ; on l'ouvre directement.
            page.goto(adresse.rstrip("/") + "/#carte", timeout=240000); page.wait_for_timeout(2500)
            noms = [b.inner_text().strip() for b in page.locator("nav.regions button").all()]
            print("==", sens, ":", len(noms), "régions")
            for rang, nom in enumerate(noms):
                if demandees and not any(d in nom for d in demandees): continue
                page.locator("nav.regions button").nth(rang).click(); page.wait_for_timeout(700)
                etapes = page.locator("button.etape").count()
                tient = page.evaluate("document.documentElement.scrollWidth") <= largeur
                # On photographie la mer entière, même plus haute que l'écran. Les onglets et la
                # fiche restent collés à l'écran quand la page défile : ils couperaient la photo
                # en deux. On les cache le temps de la photo, puis on les remet.
                cacher = "for (const e of document.querySelectorAll('nav.regions, section.fiche')) e.style.visibility = '%s'"
                page.evaluate(cacher % "hidden")
                page.locator("div.mer").screenshot(path=f"{VUES}/region-{rang + 1:02d}-{sens}.png")
                page.evaluate(cacher % "")
                print(f"  {rang + 1:02d} {nom} : {etapes} étapes, la page tient en largeur : {tient}")
            page.context.close()
        # La même erreur revient souvent à chaque région : on ne la montre qu'une fois.
        print("ERREURS :", sorted(set(erreurs)) if erreurs else "aucune")
        nav.close()
finally:
    if srv: arreter_le_serveur(srv)
