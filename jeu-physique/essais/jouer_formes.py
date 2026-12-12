# Parcourt la région « Les Formes » de la carte dans Chrome : ses trois îles, ses trente
# étapes en construction, et les trois chemins qui y mènent (l'onglet, l'océan, la liste).
#
# MODE D'EMPLOI (le même pour tous les scripts « jouer_… » ; voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - puis, depuis ce dossier :  python jouer_formes.py
#   - chaque ligne imprimée est une vérification : « True » veut dire que l'écran montre ce qu'on attend ;
#   - la dernière ligne dit si la page a signalé des erreurs.
# COMMENT LIRE LE SCRIPT :
#   - onglet("Les Formes")   touche l'onglet d'une région, en haut de la carte ;
#   - etape("Touché, coulé") touche l'étape qui porte ce titre ;
#   - fiche()                rend le texte de la fiche, en bas de l'écran, sur une seule ligne ;
#   - vue("nom")             prend une photo de l'écran, rangée dans le dossier « vues ».
# CE QUE CE SCRIPT NE FAIT PAS : il ne joue aucune étape. Aucune étape des Formes n'est codée.
# Les onglets eux-mêmes (leur hauteur, leur place en haut de l'écran) sont essayés par
# jouer_nombres.py : on ne les essaie pas deux fois.
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

# Les trois îles de la région : leur nom, le titre de leur première étape, leur nombre d'étapes.
ILES = [
    ("Règle et compas", "La fleur à six pétales", 11),
    ("Le plein et le creux", "La clôture et le gazon", 9),
    ("La carte au trésor", "Touché, coulé", 10),
]
# Les trois onglets de la carte, avec celui qui est choisi.
def les_onglets(choisi):
    return [(nom, "true" if nom == choisi else "false") for nom in ["Les premières îles", "Les Nombres", "Les Formes"]]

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
        print("== 1. L'onglet des Formes, sur un téléphone")
        page = ouvrir(384, 750)
        def onglet(nom): page.locator("nav.regions button", has_text=nom).click(); page.wait_for_timeout(500)
        def onglets(): return [(b.inner_text().strip(), b.get_attribute("aria-pressed")) for b in page.locator("nav.regions button").all()]
        def etapes(): return page.locator("button.etape").count()
        def etape(titre): page.locator("button.etape[aria-label^=\"" + titre + ",\"]").first.click(); page.wait_for_timeout(300)
        def fiche(): return " ".join(page.locator("section.fiche").inner_text().split())
        def vue(nom): page.screenshot(path=f"{VUES}/formes-{nom}.png")
        def largeur_de_la_page(): return page.evaluate("document.documentElement.scrollWidth")
        def texte(): return " ".join(page.locator("body").inner_text().split())

        print("  trois onglets, le premier choisi :", onglets() == les_onglets("Les premières îles"), onglets())
        # Trois onglets sont plus larges qu'un téléphone : ils restent sur une seule ligne, qui
        # glisse sous le doigt. L'onglet choisi, lui, doit toujours se voir en entier.
        def l_onglet_choisi_se_voit():
            b = page.locator("nav.regions button[aria-pressed=true] .nom-de-region").bounding_box()
            return b["x"] >= 0 and b["x"] + b["width"] <= page.viewport_size["width"]
        print("  les trois onglets restent sur une ligne :", len({round(b.bounding_box()["y"]) for b in page.locator("nav.regions button").all()}) == 1)
        print("  l'onglet choisi se voit en entier :", l_onglet_choisi_se_voit())
        onglet("Les Formes")
        print("  l'onglet des Formes est choisi :", onglets() == les_onglets("Les Formes"))
        print("  il se voit en entier :", l_onglet_choisi_se_voit())
        print("  30 étapes dans les Formes :", etapes() == 30, etapes())
        print("  la fiche s'ouvre sur la première étape :", "La fleur à six pétales" in fiche() and "règle et compas" in fiche().lower(), "|", fiche()[:90])
        print("  elle est en construction, sans bouton :", "Cette étape est en construction" in fiche() and page.locator("section.fiche button.bouton-principal").count() == 0)
        print("  ni pion, ni Chimiodex, ni nid dans cette région :", page.locator("svg.dessus g.pion").count() == 0, page.locator("button.vers-le-chimiodex").count() == 0, page.locator("button.vers-le-nid").count() == 0)
        print("  la page ne dépasse pas en largeur :", largeur_de_la_page() == 384, largeur_de_la_page())
        print("  la carte est remontée en haut :", page.evaluate("window.scrollY") < 200, page.evaluate("window.scrollY"))
        vue("1-telephone-compas")

        # Chaque île : sa première étape se touche, la fiche la décrit.
        print("== 2. Les trois îles")
        for nom, premiere, combien in ILES:
            etape(premiere)
            t = fiche()
            print("  " + nom + " :", premiere in t and nom.lower() in t.lower() and "en construction" in t)
            page.wait_for_timeout(150)
        # Chaque étape dit son état à qui écoute l'écran.
        voix = [b.get_attribute("aria-label") for b in page.locator("button.etape").all()]
        print("  les trente étapes disent « en construction » :", len(voix) == 30 and all(v.endswith(", en construction") for v in voix))
        # Aucune étape n'en cache une autre : deux étapes sont à 40 points au moins l'une de l'autre.
        centres = [(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2) for b in (e.bounding_box() for e in page.locator("button.etape").all())]
        ecart = min(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 for i, a in enumerate(centres) for b in centres[i + 1:])
        print("  deux étapes ne se touchent jamais :", ecart >= 40, round(ecart, 1))
        # Une étape de chaque île, pour les photos.
        etape("La clôture et le gazon"); page.locator("button.etape[aria-pressed=true]").scroll_into_view_if_needed(); page.wait_for_timeout(300)
        page.evaluate("window.scrollBy(0, 120)"); page.wait_for_timeout(200)
        print("  la fiche de la clôture et du gazon :", "6 m sur 6 m" in fiche()); vue("2-telephone-plein")
        etape("Le rond sur la carte"); page.locator("button.etape[aria-pressed=true]").scroll_into_view_if_needed(); page.wait_for_timeout(300)
        page.evaluate("window.scrollBy(0, 160)"); page.wait_for_timeout(200)
        print("  la fiche du rond sur la carte :", "5 pas du puits" in fiche()); vue("3-telephone-tresor")

        # D'une région à l'autre : chacune garde l'étape qu'on y regardait.
        print("== 3. Aller et retour")
        onglet("Les Nombres")
        print("  47 étapes dans les Nombres :", etapes() == 47, etapes())
        etape("Les deux phares")
        onglet("Les Formes")
        print("  on retrouve le rond sur la carte :", "Le rond sur la carte" in fiche())
        onglet("Les Nombres")
        print("  et, au retour, les deux phares :", "Les deux phares" in fiche())
        # L'onglet des premières îles a glissé hors de l'écran : on fait glisser la rangée
        # comme le ferait un doigt, puis on le touche.
        page.locator("nav.regions").evaluate("rangee => { rangee.scrollLeft = 0; }"); page.wait_for_timeout(150)
        onglet("Les premières îles")
        print("  68 étapes, le pion est revenu :", etapes() == 68, page.locator("svg.dessus g.pion").count() == 1)
        print("  son onglet se voit en entier :", l_onglet_choisi_se_voit())

        # ================= 2. Depuis l'océan =================
        print("== 4. Depuis l'océan")
        page = ouvrir(384, 750, "#ocean-archipel-formes")
        print("  l'archipel des Formes : quatre îles :", page.locator("button.ile").count() == 4 and all(nom in texte() for nom, _, _ in ILES) and "La mesure" in texte())
        # « La mesure » se joue : elle a l'étoile. Les trois autres sont dessinées, sans étoile.
        print("  trois îles « sur la carte, en construction » :", texte().count("Sur la carte, en construction") == 3 and "En préparation" not in texte())
        print("  une seule étoile, celle de la mesure :", page.locator("button.ile .etoile").count() == 1 and page.locator("button.ile[data-ile=mesure] .etoile").count() == 1)
        print("  la page tient en largeur :", largeur_de_la_page() == 384, largeur_de_la_page())
        page.screenshot(path=f"{VUES}/formes-4-l-archipel-dans-l-ocean.png", full_page=True)

        page = ouvrir(384, 750, "#ocean-ile-tresor")
        print("  la fiche de l'île dit où elle en est :", "Sur la carte du jeu : ses étapes sont en construction." in texte())
        print("  dix étapes sur la fiche :", page.locator("ol.etapes li").count() == 10)
        page.locator("button", has_text="Voir l'île sur la carte").click(); page.wait_for_timeout(900)
        print("  le bouton mène à la région des Formes :", onglets() == les_onglets("Les Formes"))
        print("  l'onglet des Formes se voit en entier :", l_onglet_choisi_se_voit())
        print("  sur la première étape de l'île :", "Touché, coulé" in fiche())
        y = page.locator("button.etape[aria-pressed=true]").bounding_box()["y"]
        print("  la carte a défilé jusqu'à elle :", 60 < y < 500, round(y))
        vue("5-depuis-l-ocean")
        # « La mesure » est de l'archipel des Formes, mais elle est restée dans la première région.
        page = ouvrir(384, 750, "#ocean-ile-mesure")
        page.locator("button", has_text="Voir l'île sur la carte").click(); page.wait_for_timeout(900)
        print("  l'île de la mesure s'ouvre dans la première région :", onglets() == les_onglets("Les premières îles") and "Le carré de la diagonale" in fiche())

        # ================= 3. La liste =================
        print("== 5. La liste")
        page = ouvrir(384, 750, "#liste")
        t = texte()
        # Huit îles, et non neuf : depuis le 2 décembre au soir, « Les parts du gâteau » a des étapes
        # qui se jouent, elle a donc sa rubrique dans la liste et sort de la phrase « À venir ».
        print("  huit îles sont annoncées, dont les trois des Formes :", "8 autres îles sont dessinées sur la carte" in t and all("« " + nom + " »" in t for nom, _, _ in ILES))
        print("  aucune de leurs étapes n'est dans la liste :", all(premiere not in t for _, premiere, _ in ILES) and "Le rond sur la carte" not in t)
        print("  la page ne dépasse pas en largeur :", largeur_de_la_page() == 384, largeur_de_la_page())
        page.locator("p.chantier").last.scroll_into_view_if_needed(); page.wait_for_timeout(200); vue("6-liste")

        # ================= 4. Sur un écran large =================
        print("== 6. Sur un écran large")
        page = ouvrir(1280, 720)
        onglet("Les Formes")
        print("  30 étapes :", etapes() == 30)
        # L'image entière doit se voir sans faire défiler : son bas est au-dessus du bas de la fenêtre.
        def bas_de_la_carte(): b = page.locator("div.mer").bounding_box(); return round(b["y"] + b["height"])
        print("  la page ne dépasse pas en largeur :", page.evaluate("document.documentElement.scrollWidth") <= 1280)
        print("  toute la carte se voit sans défiler :", bas_de_la_carte() <= 720, bas_de_la_carte())
        cote = min(b.bounding_box()["width"] for b in page.locator("button.etape").all())
        print("  une étape se touche encore du doigt :", cote >= 24, round(cote, 1))
        etape("Le milieu du pont"); print("  la fiche est dans le volet de droite :", page.locator("section.fiche").bounding_box()["x"] > 900 and "(8 ; 9)" in fiche())
        vue("7-ecran-large")
        page = ouvrir(1920, 1000); onglet("Les Formes"); etape("Trois pour remplir"); vue("8-grand-ecran")
        print("  grand écran : toute la carte se voit sans défiler :", bas_de_la_carte() <= 1000, bas_de_la_carte())

        print("ERREURS :", erreurs if erreurs else "aucune")
finally:
    arreter_le_serveur(srv)
