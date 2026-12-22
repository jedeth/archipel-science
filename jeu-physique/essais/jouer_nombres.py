# Parcourt la région « Les Nombres » de la carte dans Chrome : ses six îles, ses quarante-sept
# étapes, et les trois chemins qui y mènent (l'onglet, l'océan, la liste). Cinq étapes se
# jouent, celles du primaire de « Les parts du gâteau » ; les quarante-deux autres sont en
# construction.
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_nombres.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - onglet("Les Nombres")  touche l'onglet d'une région, en haut de la carte ;
#   - etape("La dernière part")  touche l'étape qui porte ce titre ;
#   - fiche()                rend le texte de la fiche, en bas de l'écran, sur une seule ligne ;
#   - vue("nom")             prend une photo de l'écran, rangée dans le dossier « vues ».
# CE QUE CE SCRIPT NE FAIT PAS : il ne joue aucune étape. Les cinq étapes qui se jouent, sur
# « Les parts du gâteau », ont leur propre script : jouer_parts.py.
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

# Les six îles de l'archipel : leur nom, le titre de leur première étape, leur nombre d'étapes.
ILES = [
    ("Les parts du gâteau", "La dernière part", 8),
    ("Sous zéro", "Le parking du sous-sol", 7),
    ("La même recette", "Des crêpes pour douze", 8),
    ("Les briques", "Les tablettes de chocolat", 8),
    ("Géants et minuscules", "L'échiquier du roi", 8),
    ("Le côté du carré", "La corde à treize nœuds", 8),
]

srv = lancer_le_serveur()          # le serveur du jeu assemblé (voir commun.py)
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        erreurs = []

        # Ouvre une page neuve, à la taille demandée, sur l'adresse demandée.
        def ouvrir(largeur, hauteur, diese=""):
            page = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2, has_touch=True).new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))
            page.goto(ADRESSE + diese); page.wait_for_timeout(1200)
            return page

        # ================= 1. Sur un téléphone =================
        print("== 1. Les onglets, sur un téléphone")
        page = ouvrir(384, 750)
        def onglet(nom): page.locator("nav.regions button", has_text=nom).click(); page.wait_for_timeout(500)
        def onglets(): return [(b.inner_text().strip(), b.get_attribute("aria-pressed")) for b in page.locator("nav.regions button").all()]
        def etapes(): return page.locator("button.etape").count()
        def etape(titre): page.locator("button.etape[aria-label^=\"" + titre + ",\"]").first.click(); page.wait_for_timeout(300)
        def fiche(): return " ".join(page.locator("section.fiche").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/nombres-{nom}.png")
        def largeur_de_la_page(): return page.evaluate("document.documentElement.scrollWidth")

        print("  trois onglets, le premier choisi :", onglets() == [("Les premières îles", "true"), ("Les Nombres", "false"), ("Les Formes", "false")], onglets())
        print("  68 étapes dans la première région :", etapes() == 68, etapes())
        hauteurs = [b.bounding_box()["height"] for b in page.locator("nav.regions button").all()]
        print("  un onglet fait au moins 44 points de haut :", min(hauteurs) >= 44, hauteurs)
        print("  le pion et le bouton du Chimiodex sont là :", page.locator("svg.dessus g.pion").count() == 1, page.locator("button.vers-le-chimiodex").count() == 1)

        onglet("Les Nombres")
        print("  l'onglet des Nombres est choisi :", onglets() == [("Les premières îles", "false"), ("Les Nombres", "true"), ("Les Formes", "false")])
        print("  47 étapes dans les Nombres :", etapes() == 47, etapes())
        print("  la fiche s'ouvre sur la première étape :", "La dernière part" in fiche() and "Les parts du gâteau" in fiche().replace("LES PARTS DU GÂTEAU", "Les parts du gâteau"), "|", fiche()[:90])
        print("  elle est ouverte, avec son bouton « Jouer » :", "ouvert" in fiche() and [b.inner_text() for b in page.locator("section.fiche button.bouton-principal").all()] == ["Jouer"])
        print("  ni pion, ni Chimiodex, ni nid dans cette région :", page.locator("svg.dessus g.pion").count() == 0, page.locator("button.vers-le-chimiodex").count() == 0, page.locator("button.vers-le-nid").count() == 0)
        print("  la page ne dépasse pas en largeur :", largeur_de_la_page() == 384, largeur_de_la_page())
        print("  la carte est remontée en haut :", page.evaluate("window.scrollY") < 200, page.evaluate("window.scrollY"))
        vue("1-telephone-parts")

        # Les onglets restent en haut de l'écran quand la carte défile.
        page.evaluate("window.scrollTo(0, 1500)"); page.wait_for_timeout(200)
        haut = page.locator("nav.regions").bounding_box()["y"]
        print("  les onglets restent collés en haut :", abs(haut) < 1, haut)

        # Chaque île : sa première étape se touche, la fiche la décrit.
        print("== 2. Les six îles")
        for nom, premiere, combien in ILES:
            etape(premiere)
            t = fiche()
            # « Les parts du gâteau » est la seule île des Nombres où l'on joue : sa première étape est ouverte.
            etat = "ouvert" if nom == "Les parts du gâteau" else "en construction"
            print("  " + nom + " :", premiere in t and nom.lower() in t.lower() and etat in t, "| étapes en construction :", page.locator("button.etape[aria-label$=\"en construction\"]").count() == 42)
            page.wait_for_timeout(150)
        # Chaque étape dit son état à qui écoute l'écran.
        voix = [b.get_attribute("aria-label") for b in page.locator("button.etape").all()]
        print("  la première étape des parts est ouverte, les quatre suivantes en vue :", voix[:5] == ["La dernière part, ouvert", "Deux pizzas, la même faim, en vue", "Le plus gros morceau, en vue", "Entre zéro et un, en vue", "Trois quarts de la classe, en vue"])
        print("  les 42 autres étapes disent « en construction » :", len(voix) == 47 and all(v.endswith(", en construction") for v in voix[5:]))
        # Une étape au milieu de l'archipel, pour la photo.
        etape("Les deux phares"); page.locator("button.etape[aria-pressed=true]").scroll_into_view_if_needed(); page.wait_for_timeout(300)
        page.evaluate("window.scrollBy(0, -250)"); page.wait_for_timeout(200)
        print("  la fiche des deux phares :", "toutes les 6 secondes" in fiche()); vue("2-telephone-briques")
        etape("La corde à treize nœuds"); page.evaluate("window.scrollBy(0, 250)"); page.wait_for_timeout(200); vue("3-telephone-racine")

        # Retour à la première région : on retrouve l'étape qu'on y regardait, et le pion.
        print("== 3. Aller et retour")
        onglet("Les premières îles")
        print("  68 étapes, le pion est revenu :", etapes() == 68, page.locator("svg.dessus g.pion").count() == 1)
        etape("Le poids de l'eau") if page.locator("button.etape[aria-label^=\"Le poids de l'eau,\"]").count() else None
        avant = page.locator("button.etape[aria-pressed=true]").get_attribute("aria-label")
        onglet("Les Nombres")
        print("  on retrouve la corde à treize nœuds :", "La corde à treize nœuds" in fiche())
        onglet("Les premières îles")
        apres = page.locator("button.etape[aria-pressed=true]").get_attribute("aria-label")
        print("  et, au retour, l'étape qu'on regardait :", avant == apres, "|", apres)

        # ================= 2. Depuis l'océan =================
        print("== 4. Depuis l'océan")
        page = ouvrir(384, 750, "#ocean-ile-briques")
        t = " ".join(page.locator("body").inner_text().split())
        print("  la fiche de l'île dit où elle en est :", "Sur la carte du jeu : ses étapes sont en construction." in t)
        page = ouvrir(384, 750, "#ocean-ile-parts")
        print("  celle des parts du gâteau aussi :", "Sur la carte du jeu : 5 étapes sur 8 se jouent." in " ".join(page.locator("body").inner_text().split()))
        page = ouvrir(384, 750, "#ocean-ile-briques")
        page.locator("button", has_text="Entrer sur l'île").click(); page.wait_for_timeout(900)
        print("  le bouton mène à la région des Nombres :", onglets() == [("Les premières îles", "false"), ("Les Nombres", "true"), ("Les Formes", "false")])
        print("  sur la première étape de l'île :", "Les tablettes de chocolat" in fiche())
        y = page.locator("button.etape[aria-pressed=true]").bounding_box()["y"]
        print("  la carte a défilé jusqu'à elle :", 60 < y < 500, round(y))
        vue("4-depuis-l-ocean")
        # Le bouton « De près » de l'océan (le zoom avant, 22/12/2026), lui, ramène où le joueur en était.
        page = ouvrir(384, 750, "#ocean")
        page.locator("[data-zoom-avant]").click(); page.wait_for_timeout(900)
        print("  « De près » ramène à la première région :", onglets()[0][1] == "true", "| étapes :", etapes())
        # Une île de la première région : son bouton y mène aussi.
        page = ouvrir(384, 750, "#ocean-ile-air")
        page.locator("button", has_text="Entrer sur l'île").click(); page.wait_for_timeout(900)
        print("  l'île de l'air s'ouvre dans la première région :", onglets()[0][1] == "true" and "Le verre retourné" in fiche())

        # ================= 3. La liste =================
        print("== 5. La liste")
        page = ouvrir(384, 750, "#liste")
        t = " ".join(page.locator("body").inner_text().split())
        print("  cinq îles des Nombres sont nommées en une phrase :", "8 autres îles sont dessinées sur la carte" in t and all("« " + nom + " »" in t for nom, _, _ in ILES[1:]) and "« Les parts du gâteau »" not in t)
        print("  aucune de leurs étapes n'est dans la liste :", "La corde à treize nœuds" not in t and "Le parking du sous-sol" not in t)
        print("  les parts du gâteau ont leurs cinq étapes dans la liste :", all(titre in t for titre in ["La dernière part", "Deux pizzas, la même faim", "Le plus gros morceau", "Entre zéro et un", "Trois quarts de la classe"]) and "Les restes du frigo" not in t)
        print("  et la phrase des trois étapes du collège :", "3 autres étapes de cette île sont en construction" in t)
        print("  l'île de l'air garde sa phrase :", "11 autres étapes de cette île sont en construction" in t)
        page.locator("p.chantier").last.scroll_into_view_if_needed(); page.wait_for_timeout(200); vue("5-liste")

        # ================= 4. Sur un écran large =================
        print("== 6. Sur un écran large")
        page = ouvrir(1280, 720)
        onglet("Les Nombres")
        print("  47 étapes :", etapes() == 47)
        # L'image entière doit se voir sans faire défiler : son bas est au-dessus du bas de la fenêtre.
        def bas_de_la_carte(): b = page.locator("div.mer").bounding_box(); return round(b["y"] + b["height"])
        print("  la page ne dépasse pas en largeur :", page.evaluate("document.documentElement.scrollWidth") <= 1280)
        print("  toute la carte se voit sans défiler :", bas_de_la_carte() <= 720, bas_de_la_carte())
        cote = min(b.bounding_box()["width"] for b in page.locator("button.etape").all())
        print("  une étape se touche encore du doigt :", cote >= 24, round(cote, 1))
        etape("Le plus grand carreau"); print("  la fiche est dans le volet de droite :", page.locator("section.fiche").bounding_box()["x"] > 900 and "180 cm sur 240 cm" in fiche())
        vue("6-ecran-large")
        page = ouvrir(1920, 1000); onglet("Les Nombres"); etape("Le voyage du zoom"); vue("7-grand-ecran")
        print("  grand écran : toute la carte se voit sans défiler :", bas_de_la_carte() <= 1000, bas_de_la_carte())

        print("ERREURS :", erreurs if erreurs else "aucune")
finally:
    arreter_le_serveur(srv)
