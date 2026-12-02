# -*- coding: utf-8 -*-
"""
ESSAI DE L'ÎLE « LES PARENTHÈSES », AVEC UNE FAUSSE APPLI
=========================================================
MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python jouer_parentheses.py
Le script imprime True ou False à chaque vérification. Un False désigne ce qui a changé.
Les photos d'écran vont dans essais/vues/ (parentheses-*.png).

POURQUOI UNE FAUSSE APPLI
    Les onze étapes de cette île ne se jouent pas dans le jeu : elles s'ouvrent dans
    l'appli qui a ouvert le jeu, l'hôte (l'exerciseur de la famille). Le jeu lui demande
    aussi ce que le joueur a validé. Pour essayer cela sans toucher à la vraie appli ni
    aux données des enfants, ce script fabrique un tout petit site qui joue le rôle de
    l'hôte. Il répond à trois adresses :
        /jeu-physique/…      le jeu assemblé (le dossier dist) ;
        /api/progression     le suivi du joueur. Le script décide de la réponse ;
        /                    la « porte » : une page qui dit quelle compétence on lui
                             demande, avec un lien « La carte » pour revenir au jeu.

COMMENT LIRE LE SCRIPT
    - hote.reponse : ce que la fausse appli répondra à la prochaine demande de suivi.
      suivi(...) fabrique une bonne réponse ; refus() dit « non connecté » ; panne(),
      charabia() et coupure() imitent une appli en mauvais état.
    - hote.demandes : le nombre de fois où le jeu a demandé le suivi.
    - hote.attente : le temps que la fausse appli laisse passer avant de répondre au
      suivi, en secondes. Zéro d'ordinaire ; une seconde pour imiter une réponse lente.
    - revenir_sur_l_onglet(onglet) : fait croire à un onglet que le joueur vient d'y
      revenir. Chrome sans écran tient tous ses onglets pour visibles : on ne peut pas en
      cacher un pour de vrai, on envoie donc le signal « visibilitychange » à la main.
    - etape("Le champ coupé en deux") : le bouton invisible posé sur une étape de la carte.
    - dorees() : les étapes de l'île que la carte montre traversées.
    - couche() : la boîte posée par-dessus la carte (l'album, une carte en grand, le nid).
    - dehors : les demandes du navigateur qui viseraient un autre site que la fausse
      appli. La liste doit rester vide d'un bout à l'autre de l'essai.
"""
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
import mimetypes
import sys

from playwright.sync_api import sync_playwright

from commun import DOSSIER, VUES, ouvrir_le_navigateur

PORT = 4175                                     # un autre port que celui des autres scripts
SITE = "http://localhost:" + str(PORT)
JEU = SITE + "/jeu-physique/"
AVEC_HOTE = JEU + "?retour=/"                   # l'adresse que donne l'appli de la famille
CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
CLE_DE_LA_LECTURE = "jeu-physique:hote:v1"      # la même que dans src/lib/hote.js
DIST = DOSSIER / "dist"

# Les onze étapes de l'île, dans l'ordre du sentier : le titre sur la carte et le nom de la
# compétence dans l'appli de la famille (les mêmes que dans src/carte/episodes.js).
ETAPES = [
    ("Le champ coupé en deux", "DIST"), ("Le moins devant la porte", "SIGNE"),
    ("Les quatre parcelles", "DOUBLE"), ("Le côté partagé", "FACT_COMMUN"),
    ("Le carré qui grandit", "IR_CARRE_PLUS"), ("Le carré qui rétrécit", "IR_CARRE_MOINS"),
    ("Le coin découpé", "IR_DIFF"), ("Les trois empreintes", "RECO"),
    ("Les poupées russes", "COMPOSE"), ("Le zéro caché", "PRODUIT_NUL"),
    ("Le fond de la vallée", "CANONIQUE"),
]


# ---- La fausse appli ----------------------------------------------------------------------

# Ce que la fausse appli retient d'une demande à l'autre.
class Hote:
    reponse = None      # (code, type, corps) ; ou None : couper la ligne sans répondre
    demandes = 0        # le nombre de demandes de suivi reçues
    attente = 0         # secondes à laisser passer avant de répondre au suivi

hote = Hote()


# Une bonne réponse, au format du fichier de suivi de l'appli de la famille.
#   validees : les noms des compétences validées ;
#   reponses : pour une compétence, la liste de ses dernières réponses (True : juste) ;
#   creature : le dragon du joueur, {"nom": "Braise", "stade": 3}. Sans lui, la réponse
#              n'en parle pas, comme celle d'une appli plus ancienne.
def suivi(validees, reponses=None, creature=None):
    corps = {
        "validees": {nom: "2026-11-28" for nom in validees},
        "competences": {nom: {"tentatives": [{"juste": juste} for juste in liste]} for nom, liste in (reponses or {}).items()},
    }
    if creature is not None:
        corps["creature"] = creature
    hote.reponse = (200, "application/json", json.dumps(corps).encode("utf-8"))

def refus():        # personne n'est connecté : la vraie appli répond ainsi
    hote.reponse = (401, "application/json", json.dumps({"erreur": "Non connecté."}).encode("utf-8"))

def panne():        # l'appli est en panne
    hote.reponse = (500, "text/plain", b"panne")

def charabia():     # l'appli répond autre chose qu'un suivi
    hote.reponse = (200, "text/html", b"<html><body>Une page, pas un suivi</body></html>")

def coupure():      # l'appli ne répond pas du tout
    hote.reponse = None


# La page de la porte. Elle affiche la compétence demandée et propose de revenir. Comme la
# vraie, elle n'accepte qu'un retour vers le jeu.
PORTE = """<!doctype html><meta charset="utf-8"><title>Fausse appli</title>
<body style="font-family: sans-serif; padding: 24px">
<h1>Fausse appli de la famille</h1>
<p>Compétence demandée : <b id="geste"></b></p>
<p><a id="retour" href="#">La carte</a></p>
<script>
  const demande = new URLSearchParams(window.location.search);
  document.getElementById("geste").textContent = demande.get("geste") ?? "aucune";
  const retour = demande.get("retour") ?? "";
  if (retour.startsWith("/jeu-physique/")) document.getElementById("retour").href = retour;
</script>"""


class Reponses(BaseHTTPRequestHandler):
    def log_message(self, *a):          # on se tait : seules les lignes du script comptent
        pass

    def envoyer(self, code, genre, corps):
        self.send_response(code)
        self.send_header("Content-Type", genre)
        self.send_header("Content-Length", str(len(corps)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(corps)

    def do_GET(self):
        chemin = urlparse(self.path).path
        if chemin == "/api/progression":
            hote.demandes += 1
            # La réponse est choisie à l'arrivée de la demande, puis retenue le temps de
            # l'attente : c'est ainsi qu'une réponse lente arrive « en retard ».
            reponse = hote.reponse
            if hote.attente:
                time.sleep(hote.attente)
            if reponse is None:
                self.connection.close()                 # la ligne coupe, sans réponse
                return
            self.envoyer(*reponse)
        elif chemin == "/":
            self.envoyer(200, "text/html; charset=utf-8", PORTE.encode("utf-8"))
        elif chemin.startswith("/jeu-physique/"):
            reste = chemin[len("/jeu-physique/"):] or "index.html"
            fichier = (DIST / reste).resolve()
            # On ne sert que ce qui est dans le dossier du jeu assemblé.
            if DIST.resolve() not in fichier.parents or not fichier.is_file():
                self.envoyer(404, "text/plain", b"introuvable")
                return
            genre = mimetypes.guess_type(str(fichier))[0] or "application/octet-stream"
            if fichier.suffix == ".wasm":
                genre = "application/wasm"
            self.envoyer(200, genre, fichier.read_bytes())
        else:
            self.envoyer(404, "text/plain", b"introuvable")


if not (DIST / "index.html").exists():
    sys.exit("Le jeu n'est pas assemblé : lance d'abord « npm run build » dans " + str(DOSSIER))
try:
    serveur = ThreadingHTTPServer(("127.0.0.1", PORT), Reponses)
except OSError:
    sys.exit("Le port " + str(PORT) + " est déjà pris : un autre essai tourne-t-il encore ?")
threading.Thread(target=serveur.serve_forever, daemon=True).start()

# ---- L'essai --------------------------------------------------------------------------------
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        # Un « contexte » est un profil de navigateur : tous ses onglets partagent le même
        # carnet. La partie 7 en ouvre plusieurs, c'est pourquoi on le garde sous la main.
        contexte = nav.new_context(viewport={"width": 384, "height": 750})
        page = contexte.new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        # Quand la fausse appli refuse ou tombe en panne, Chrome l'écrit dans sa console
        # (« Failed to load resource ») : c'est voulu ici, on ne le compte pas.
        page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:300]) if m.type == "error" and "favicon" not in m.text and "Failed to load resource" not in m.text else None)

        # Toute demande du navigateur qui viserait un autre site que la fausse appli. Il ne
        # doit jamais y en avoir : le jeu ne parle qu'au site qui le sert.
        dehors = []
        page.on("request", lambda r: dehors.append(r.url) if not r.url.startswith(SITE + "/") and not r.url.startswith("data:") and not r.url.startswith("blob:") else None)

        def texte():
            return page.inner_text("body")

        def fiche():
            return page.inner_text("section.fiche")

        def etape(titre):
            return page.locator("button.etape[aria-label^=\"" + titre + ",\"]")

        def etat(titre):
            return etape(titre).get_attribute("aria-label").split(", ")[-1]

        # Les étapes de l'île que la carte montre traversées, par leur compétence.
        def dorees():
            return [nom for titre, nom in ETAPES if etat(titre) == "traversé"]

        def carnet():
            brut = page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_CARNET)
            return json.loads(brut) if brut else {"traverses": [], "dernier": None}

        def lecture_gardee():
            brut = page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DE_LA_LECTURE)
            return json.loads(brut) if brut else None

        def ouvrir(adresse):
            page.goto(adresse)
            page.wait_for_selector("button.etape")
            page.wait_for_timeout(900)

        def recharger():
            page.reload()
            page.wait_for_selector("button.etape")
            page.wait_for_timeout(900)

        def photo(nom, entiere=False):
            page.screenshot(path=f"{VUES}/parentheses-{nom}.png", full_page=entiere)

        # ------------------------------------------------------------ 1. le jeu seul
        print("== 1. Le jeu ouvert seul, sans appli autour")
        suivi(["DIST", "SIGNE"])
        ouvrir(JEU)
        print("  68 étapes sur la carte :", page.locator("button.etape").count() == 68)
        print("  le jeu ne demande rien à personne :", hote.demandes == 0)
        print("  la première étape de l'île est ouverte, aucune traversée :", etat("Le champ coupé en deux") == "ouvert" and dorees() == [])
        etape("Le champ coupé en deux").click()
        page.wait_for_timeout(300)
        f = fiche()
        print("  la fiche dit où l'île se joue :", "Cette île se joue dans l'appli de la famille." in f)
        print("  elle n'a pas de bouton :", page.locator("section.fiche button.bouton-principal").count() == 0)
        print("  elle annonce son lien :", "1 lien à allumer" in f)
        print("  ni bouton des cartes, ni nid à toucher :", page.locator("button.vers-les-cartes").count() == 0 and page.locator("button.vers-le-nid").count() == 0)
        photo("tel-sans-hote")
        etape("Les quatre parcelles").click()
        page.wait_for_timeout(300)
        print("  une étape en vue ne dit pas « il manque » :", "Cette île se joue dans l'appli de la famille." in fiche() and "Essayer quand même" not in fiche() and page.locator("section.fiche p.manque").count() == 0)
        etape("Le message codé").click()
        page.wait_for_timeout(300)
        print("  les autres îles gardent leur bouton :", page.locator("section.fiche button.bouton-principal").count() == 1)
        page.locator("header.barre button", has_text="Liste").click()
        page.wait_for_timeout(300)
        t = texte()
        # Le nom de l'île est écrit en capitales par la feuille de style : on compare en minuscules.
        print("  la liste nomme l'île, sans ses cartes :", "les parenthèses" in t.lower() and "Cette île se joue dans l'appli de la famille." in t and "Le champ coupé en deux" not in t)
        # 51 et 62 depuis le 2 décembre au soir : les cinq étapes du primaire de « Les parts du gâteau ».
        print("  elle compte sur 51 :", "0 sur 51" in t and page.locator("button.carte").count() == 55)
        page.locator("p.ailleurs").scroll_into_view_if_needed()
        photo("tel-liste-sans-hote")

        # Une adresse de retour qui mène hors du site : le jeu la refuse, comme s'il était seul.
        ouvrir(JEU + "?retour=https://ailleurs.example/")
        etape("Le champ coupé en deux").click()
        page.wait_for_timeout(300)
        print("  un retour hors du site ne fait pas un hôte :", hote.demandes == 0 and page.locator("section.fiche button.bouton-principal").count() == 0)

        # Des adresses plus retorses, écrites pour passer pour un chemin du site : un « . »
        # qui cache deux barres, une tabulation que le navigateur efface, une adresse que le
        # lecteur d'adresses ne sait pas lire. Aucune ne doit faire un hôte, ni un lien.
        retors = ["/.//ailleurs.example/", "/a/..//ailleurs.example/", "/%252e//ailleurs.example/", "/%09/ailleurs.example", "/%0A/ailleurs.example", "/%09/["]
        sages = []
        for retour in retors:
            ouvrir(JEU + "?retour=" + retour)
            etape("Le champ coupé en deux").click()
            page.wait_for_timeout(300)
            sages.append(
                page.locator("section.fiche button.bouton-principal").count() == 0
                and "Cette île se joue dans l'appli de la famille." in fiche()
                and page.locator("a.petit-bouton", has_text="Exercices").count() == 0
                and page.url.startswith(JEU))
        print("  six retours retors : ni hôte, ni bouton, ni lien :", all(sages) and len(sages) == 6, sages)
        print("  aucune demande au suivi, aucune vers un autre site :", hote.demandes == 0 and dehors == [], dehors[:3])
        print("  aucune erreur dans la page :", erreurs == [])

        # Un carnet retouché à la main, où des étapes de l'île sont notées « traversées » :
        # sans appli, la carte n'en dore aucune.
        page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)", [CLE_DU_CARNET, json.dumps({"traverses": ["p3", "p9", "ep1"], "dernier": "p3"})])
        ouvrir(JEU)
        print("  un carnet retouché ne dore rien sur l'île :", dorees() == [] and etat("Le message codé") == "traversé", dorees())

        # ------------------------------------------------------------ 2. avec l'appli
        print("== 2. Ouvert depuis l'appli : deux compétences validées, une en cours")
        suivi(["DIST", "SIGNE"], {"DIST": [True] * 10, "SIGNE": [True] * 9, "DOUBLE": [True, False, True, True, False, True, True, False, True, True], "FACT_COMMUN": [False]})
        ouvrir(AVEC_HOTE)
        print("  le jeu a demandé le suivi, une fois :", hote.demandes == 1)
        print("  le carnet retouché ne dore toujours que ce que dit l'appli :", dorees() == ["DIST", "SIGNE"], dorees())
        page.evaluate("(cle) => window.localStorage.removeItem(cle)", CLE_DU_CARNET)
        recharger()
        print("  les deux premières étapes sont traversées :", dorees() == ["DIST", "SIGNE"], dorees())
        print("  la troisième est ouverte, la quatrième en vue :", etat("Les quatre parcelles") == "ouvert" and etat("Le côté partagé") == "en vue")
        print("  le carnet du jeu ne retient aucune étape de l'île :", carnet()["traverses"] == [])
        print("  la lecture est gardée pour la prochaine fois :", (lecture_gardee() or {}).get("validees") == ["DIST", "SIGNE"])
        etape("Les quatre parcelles").click()
        page.wait_for_timeout(300)
        f = fiche()
        print("  la fiche dit où en est le joueur :", "7 réussites sur tes 10 dernières réponses." in f)
        print("  elle a son bouton « Jouer » :", page.locator("section.fiche button.bouton-principal").inner_text() == "Jouer")
        print("  la page ne dépasse pas en largeur :", page.evaluate("document.documentElement.scrollWidth") <= 384)
        photo("tel-en-cours")
        etape("Le champ coupé en deux").click()
        page.wait_for_timeout(300)
        print("  une étape traversée ne compte plus les réponses :", "dernières réponses" not in fiche() and page.locator("section.fiche button.bouton-principal").inner_text() == "Rejouer")
        etape("Le côté partagé").click()
        page.wait_for_timeout(300)
        f = fiche()
        print("  une étape en vue dit ce qui manque et son compte :", "Pas encore de réussite sur ta première réponse." in f and "Essayer quand même" in f)
        etape("Le fond de la vallée").click()
        page.wait_for_timeout(300)
        print("  une étape jamais essayée n'a pas de compte :", page.locator("section.fiche p.compte").count() == 0)
        photo("tel-ile", entiere=True)

        # ------------------------------------------------------------ 3. la porte
        print("== 3. Jouer une étape : la porte de l'appli, puis le retour")
        etape("Les quatre parcelles").click()
        page.wait_for_timeout(300)
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_selector("#geste")
        ici = urlparse(page.url)
        demande = parse_qs(ici.query)
        print("  le jeu ouvre la porte de l'appli :", ici.path == "/" and demande.get("geste") == ["DOUBLE"], page.url)
        print("  il dit où revenir :", demande.get("retour") == ["/jeu-physique/?retour=/"])
        print("  la porte lit la compétence :", page.inner_text("#geste") == "DOUBLE")
        photo("porte")
        # Pendant ce temps, dans l'appli, le joueur valide la compétence.
        suivi(["DIST", "SIGNE", "DOUBLE"], {"DOUBLE": [True] * 10})
        avant = hote.demandes
        page.locator("#retour").click()
        page.wait_for_selector("button.etape")
        page.wait_for_timeout(900)
        print("  retour au jeu, à la même adresse :", page.url == AVEC_HOTE, page.url)
        print("  le jeu redemande le suivi :", hote.demandes == avant + 1)
        print("  l'étape jouée est traversée, la suivante ouverte :", dorees() == ["DIST", "SIGNE", "DOUBLE"] and etat("Le côté partagé") == "ouvert")
        print("  la fiche s'ouvre sur l'étape jouée :", "Les quatre parcelles" in fiche())
        print("  le carnet a retenu où poser le pion, rien d'autre :", carnet()["dernier"] == "p3" and carnet()["traverses"] == [])
        boite = etape("Les quatre parcelles").bounding_box()
        print("  la carte a défilé jusqu'à l'île :", page.evaluate("window.scrollY") > 1500 and 0 < boite["y"] < 750, round(page.evaluate("window.scrollY")))
        photo("tel-retour")

        # Le bouton « page précédente » du navigateur ramène aussi au jeu, à jour.
        etape("Le côté partagé").click()
        page.wait_for_timeout(300)
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_selector("#geste")
        print("  autre étape, autre compétence :", page.inner_text("#geste") == "FACT_COMMUN")
        suivi(["DIST", "SIGNE", "DOUBLE", "FACT_COMMUN"])
        page.go_back()
        page.wait_for_selector("button.etape")
        page.wait_for_timeout(1200)
        print("  la page précédente ramène au jeu, à jour :", dorees() == ["DIST", "SIGNE", "DOUBLE", "FACT_COMMUN"], dorees())

        # Les onze étapes mènent chacune à sa compétence.
        bonnes = []
        for titre, nom in ETAPES:
            ouvrir(AVEC_HOTE)
            etape(titre).click()
            page.wait_for_timeout(200)
            page.locator("section.fiche button.bouton-principal").click()
            page.wait_for_selector("#geste")
            bonnes.append(page.inner_text("#geste") == nom)
        print("  les onze étapes ouvrent chacune sa compétence :", all(bonnes) and len(bonnes) == 11)

        # La carte repose la question chaque fois qu'elle revient à l'écran : ici au retour
        # d'un épisode d'une autre île, pendant que l'appli a validé une compétence de plus.
        suivi(["DIST", "SIGNE"])
        ouvrir(AVEC_HOTE)
        avant = hote.demandes
        etape("Le message codé").click()
        page.wait_for_timeout(200)
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_selector("button.accueil")
        print("  pendant un épisode, le jeu ne demande rien :", hote.demandes == avant)
        suivi(["DIST", "SIGNE", "DOUBLE"])
        page.locator("button.accueil").click()
        page.wait_for_selector("button.etape")
        page.wait_for_timeout(900)
        print("  au retour sur la carte, il redemande, une fois :", hote.demandes == avant + 1, hote.demandes - avant)
        print("  et la carte est à jour :", dorees() == ["DIST", "SIGNE", "DOUBLE"], dorees())

        # ------------------------------------------------------------ 4. les ponts
        print("== 4. Les ponts vers les autres îles")
        suivi(["DIST", "SIGNE", "DOUBLE", "FACT_COMMUN"])
        ouvrir(AVEC_HOTE)
        page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)", [CLE_DU_CARNET, json.dumps({"traverses": ["ep1"], "dernier": "p1"})])
        recharger()
        print("  l'épisode du ressort traversé allume le pont :", "1 lien allumé" in fiche())
        # Sur un téléphone, les phrases des liens sont repliées : on les déplie d'un doigt.
        page.locator("details.liens summary").click()
        page.wait_for_timeout(200)
        print("  la phrase du pont :", "« Le message codé » : La force du ressort s'écrit k(L − L₀) : une parenthèse à ouvrir." in fiche())
        print("  un arc doré part de l'étape :", page.locator("path.lien.allume").count() == 1)
        photo("tel-pont")
        etape("Le message codé").click()
        page.wait_for_timeout(300)
        print("  vu de l'autre île, un lien allumé sur trois :", "1 lien allumé, 2 à allumer" in fiche())
        page.locator("details.liens summary").click()
        page.wait_for_timeout(200)
        print("  c'est le même pont :", "« Le champ coupé en deux » : La force du ressort" in fiche())

        # ------------------------------------------------------------ 5. la liste
        print("== 5. La liste, depuis l'appli")
        page.locator("header.barre button", has_text="Liste").click()
        page.wait_for_timeout(300)
        t = texte()
        print("  onze cartes de plus :", page.locator("button.carte").count() == 66 and "Le champ coupé en deux" in t)
        print("  elle compte sur 62 :", "5 sur 62" in t)
        print("  elle dit d'où viennent les étapes de l'île :", "sont lues dans tes exercices" in t)
        page.locator("button.carte", has_text="Le champ coupé en deux").scroll_into_view_if_needed()
        photo("tel-liste")
        page.locator("button", has_text="Effacer le parcours").click()
        page.wait_for_timeout(200)
        print("  la confirmation prévient pour l'île :", "L'île « Les parenthèses » ne change pas" in texte())
        page.locator("button", has_text="Oui, effacer").click()
        page.wait_for_timeout(300)
        print("  tout effacer laisse l'île comme elle est :", "4 sur 62" in texte() and carnet()["traverses"] == [])
        page.locator("button.carte", has_text="Les poupées russes").click()
        page.wait_for_selector("#geste")
        print("  une carte de la liste ouvre aussi la porte :", page.inner_text("#geste") == "COMPOSE")

        # ------------------------------------------------------------ 6. l'appli en mauvais état
        print("== 6. Quand l'appli répond mal")
        suivi(["DIST", "SIGNE"])
        ouvrir(AVEC_HOTE)
        print("  une bonne lecture d'abord :", dorees() == ["DIST", "SIGNE"])
        for nom, mal in [("en panne", panne), ("du charabia", charabia), ("ligne coupée", coupure)]:
            mal()
            recharger()
            print("  " + nom + " : la dernière lecture reste affichée :", dorees() == ["DIST", "SIGNE"] and (lecture_gardee() or {}).get("validees") == ["DIST", "SIGNE"])
        etape("Les quatre parcelles").click()
        page.wait_for_timeout(300)
        print("  le bouton reste là :", page.locator("section.fiche button.bouton-principal").count() == 1)
        refus()
        recharger()
        print("  personne n'est connecté : plus rien de doré sur l'île :", dorees() == [])
        print("  la lecture gardée est oubliée :", lecture_gardee() is None)
        etape("Le champ coupé en deux").click()
        page.wait_for_timeout(300)
        print("  le bouton reste là, l'appli fera se connecter :", page.locator("section.fiche button.bouton-principal").inner_text() == "Jouer")
        photo("tel-refus")
        # Les autres îles ne dépendent pas de l'appli.
        etape("Le message codé").click()
        page.wait_for_timeout(300)
        page.locator("section.fiche button.bouton-principal").click()
        page.wait_for_timeout(600)
        print("  un épisode du jeu s'ouvre toujours :", page.locator("button.etape").count() == 0 and urlparse(page.url).path == "/jeu-physique/")

        # ------------------------------------------------------------ 7. l'onglet resté ouvert
        print("== 7. Un onglet du jeu resté ouvert pendant que le compte change")

        # Fait croire à un onglet que le joueur vient d'y revenir (voir le mode d'emploi).
        # Reçoit : l'onglet. Ne renvoie rien.
        def revenir_sur_l_onglet(onglet):
            onglet.evaluate("document.dispatchEvent(new Event('visibilitychange'))")

        # Les étapes de l'île qu'un onglet donné montre traversées, par leur compétence.
        # Reçoit : l'onglet. Renvoie : la liste des noms de compétence, dans l'ordre du sentier.
        def dorees_dans(onglet):
            def etat_dans(titre):
                return onglet.locator("button.etape[aria-label^=\"" + titre + ",\"]").get_attribute("aria-label").split(", ")[-1]
            return [nom for titre, nom in ETAPES if etat_dans(titre) == "traversé"]

        # Un premier enfant joue : deux étapes dorées. Son onglet du jeu reste ouvert.
        suivi(["DIST", "SIGNE"])
        ouvrir(AVEC_HOTE)
        print("  le premier enfant voit ses deux étapes :", dorees() == ["DIST", "SIGNE"])
        # Dans un autre onglet, l'appli : le premier enfant se déconnecte. La vraie appli
        # efface alors la note du jeu. Les deux onglets partagent le même carnet.
        appli = contexte.new_page()
        appli.goto(SITE + "/")
        avant = hote.demandes
        appli.evaluate("(cle) => window.localStorage.removeItem(cle)", CLE_DE_LA_LECTURE)
        page.wait_for_timeout(400)
        print("  l'appli efface la note : plus rien de doré, sans recharger la page :", dorees() == [], dorees())
        print("  le jeu n'a rien demandé à cet instant :", hote.demandes == avant)
        # Un second enfant se connecte, puis revient sur l'onglet du jeu resté ouvert.
        suivi(["DIST"], {"SIGNE": [True, False, True]})
        revenir_sur_l_onglet(page)
        page.wait_for_timeout(900)
        print("  au retour sur l'onglet, le jeu redemande le suivi, une fois :", hote.demandes == avant + 1, hote.demandes - avant)
        print("  il montre les étapes du second enfant :", dorees() == ["DIST"], dorees())
        etape("Le moins devant la porte").click()
        page.wait_for_timeout(300)
        print("  et son compte, pas celui du premier :", "2 réussites sur tes 3 dernières réponses." in fiche())
        photo("tel-onglet-reste-ouvert")

        # Un second onglet du jeu reçoit une lecture plus récente : le premier la reprend
        # dans le carnet, sans rien demander lui-même.
        suivi(["DIST", "SIGNE", "DOUBLE"])
        avant = hote.demandes
        jumeau = contexte.new_page()
        jumeau.goto(AVEC_HOTE)
        jumeau.wait_for_selector("button.etape")
        page.wait_for_timeout(900)
        print("  un autre onglet du jeu apprend du neuf : celui-ci suit, sans rien demander :", dorees() == ["DIST", "SIGNE", "DOUBLE"] and hote.demandes == avant + 1, dorees(), hote.demandes - avant)
        jumeau.close()

        # Une réponse lente, demandée pour l'enfant qui part, arrive après l'effacement de
        # la note : elle ne doit ni s'afficher, ni revenir dans le carnet.
        hote.attente = 1
        avant = hote.demandes
        revenir_sur_l_onglet(page)                  # la question part ; la réponse mettra une seconde
        page.wait_for_timeout(300)
        appli.evaluate("(cle) => window.localStorage.removeItem(cle)", CLE_DE_LA_LECTURE)
        page.wait_for_timeout(1500)
        hote.attente = 0
        print("  la question était bien partie :", hote.demandes == avant + 1)
        print("  une réponse arrivée après l'effacement n'est pas montrée :", dorees() == [], dorees())
        print("  elle ne revient pas dans le carnet :", lecture_gardee() is None)
        # Tout le carnet vidé d'un coup, depuis l'autre onglet : même suite.
        suivi(["DIST", "SIGNE"])
        revenir_sur_l_onglet(page)
        page.wait_for_timeout(900)
        print("  au retour suivant, la carte est de nouveau à jour :", dorees() == ["DIST", "SIGNE"], dorees())
        appli.evaluate("window.localStorage.clear()")
        page.wait_for_timeout(400)
        print("  tout le carnet vidé ailleurs : plus rien de doré :", dorees() == [], dorees())
        # Une autre clé du carnet, écrite ailleurs, ne change rien à l'île.
        revenir_sur_l_onglet(page)
        page.wait_for_timeout(900)
        avant = hote.demandes
        appli.evaluate("window.localStorage.setItem('autre-chose', 'x')")
        page.wait_for_timeout(400)
        print("  une autre clé écrite ailleurs ne touche pas à l'île :", dorees() == ["DIST", "SIGNE"] and hote.demandes == avant)
        appli.close()

        # Un navigateur réglé pour interdire le carnet : le jeu tourne sans mémoire, et
        # personne ne peut y laisser ni effacer de note. Revenir sur l'onglet ne doit donc
        # pas éteindre l'île pendant que la réponse de l'appli se fait attendre.
        sans_carnet = nav.new_context(viewport={"width": 384, "height": 750})
        sans_carnet.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new Error('carnet interdit'); } })")
        muet = sans_carnet.new_page()
        casses = []
        muet.on("pageerror", lambda e: casses.append(str(e)[:200]))
        suivi(["DIST", "SIGNE"])
        muet.goto(AVEC_HOTE)
        muet.wait_for_selector("button.etape")
        muet.wait_for_timeout(900)
        print("  sans carnet, l'île se dore d'après l'appli :", dorees_dans(muet) == ["DIST", "SIGNE"], dorees_dans(muet))
        hote.attente = 1
        revenir_sur_l_onglet(muet)
        muet.wait_for_timeout(300)
        print("  sans carnet, revenir sur l'onglet n'éteint pas l'île en attendant :", dorees_dans(muet) == ["DIST", "SIGNE"], dorees_dans(muet))
        muet.wait_for_timeout(1300)
        hote.attente = 0
        print("  et la réponse arrivée la laisse dorée, sans rien casser :", dorees_dans(muet) == ["DIST", "SIGNE"] and casses == [], casses[:2])
        sans_carnet.close()

        # Le jeu ouvert seul ne demande toujours rien, même quand on revient sur son onglet.
        ouvrir(JEU)
        avant = hote.demandes
        revenir_sur_l_onglet(page)
        page.wait_for_timeout(600)
        print("  sans appli, revenir sur l'onglet ne demande rien :", hote.demandes == avant and dorees() == [])
        print("  aucune erreur dans la page :", erreurs == [], erreurs[:2])

        # ------------------------------------------------------------ 8. les cartes, le nid
        print("== 8. Les cartes à collectionner, l'album, le nid du dragon")

        # La boîte posée par-dessus la carte du jeu, quand elle est ouverte.
        def couche():
            return page.locator("dialog.couche[open]")

        # Vrai si la boîte ouverte tient tout entière dans l'écran, sans rien à faire défiler.
        def tient_dans_l_ecran():
            boite = couche().bounding_box()
            ecran = page.viewport_size
            sans_defiler = couche().evaluate("(b) => b.scrollHeight <= b.clientHeight + 1")
            return boite["x"] >= 0 and boite["y"] >= 0 and boite["x"] + boite["width"] <= ecran["width"] and boite["y"] + boite["height"] <= ecran["height"] and sans_defiler

        suivi(["DIST", "SIGNE", "IR_CARRE_PLUS"], {"DOUBLE": [True, False]}, creature={"nom": "Braise", "stade": 3})
        ouvrir(AVEC_HOTE)
        print("  le bouton des cartes compte les étapes dorées :", page.locator("button.vers-les-cartes").get_attribute("aria-label") == "Ouvrir les cartes des parenthèses : 3 sur 11")
        print("  le nid dit le dragon :", page.locator("button.vers-le-nid").get_attribute("aria-label") == "Braise, jeune dragon : le voir de près")
        print("  la lecture gardée retient le dragon :", (lecture_gardee() or {}).get("creature") == {"stade": 3, "nom": "Braise"}, (lecture_gardee() or {}).get("creature"))
        etape("Les quatre parcelles").click()
        page.wait_for_timeout(300)
        print("  une étape pas encore dorée n'a pas de carte :", page.locator("section.fiche button.carte-gagnee").count() == 0)
        etape("Le carré qui grandit").click()
        page.wait_for_timeout(300)
        print("  une étape dorée montre sa carte :", "Tu as gagné sa carte." in fiche() and page.locator("section.fiche button.carte-gagnee").count() == 1)
        print("  elle garde son bouton « Rejouer » :", page.locator("section.fiche button.bouton-principal").inner_text() == "Rejouer")
        # La fiche est collée en bas de l'écran, par-dessus la carte : sous elle, il y a des
        # étapes. Aucune ne doit répondre à sa place.
        print("  sur toute sa surface, c'est la fiche qui répond au doigt :", page.evaluate("""() => {
            const b = document.querySelector('section.fiche').getBoundingClientRect();
            const bas = Math.min(b.bottom, window.innerHeight);
            for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) {
                const e = document.elementFromPoint(b.left + b.width * i / 12, b.top + (bas - b.top) * j / 8);
                if (!e || !e.closest('section.fiche')) return false;
            }
            return true;
        }"""))
        print("  la fiche laisse voir la carte du jeu :", page.locator("section.fiche").bounding_box()["height"] < 330, round(page.locator("section.fiche").bounding_box()["height"]))
        photo("tel-carte-gagnee")
        photo("tel-ile-et-nid", entiere=True)

        # La carte en grand, puis son verso.
        page.locator("section.fiche button.carte-gagnee").click()
        page.wait_for_timeout(400)
        print("  la carte s'ouvre en grand :", couche().locator("h2").inner_text() == "Le carré qui grandit" and couche().locator("article.recto").count() == 1)
        print("  elle tient dans l'écran :", tient_dans_l_ecran())
        photo("tel-carte-recto")
        couche().locator("button.retourner").click()
        page.wait_for_timeout(900)
        verso = couche().locator("article.verso").inner_text()
        print("  retournée, elle donne la règle et ce que montre la figure :", "LA RÈGLE" in verso.upper() and "(a + b)² = a² + 2ab + b²" in verso and "CE QUE MONTRE LA FIGURE" in verso.upper(), verso[:80])
        print("  le recto ne se lit plus, le bouton change de nom :", couche().locator("article.recto").get_attribute("inert") is not None and "Revoir le recto" in couche().locator("button.retourner").inner_text())
        print("  la figure est dessinée :", couche().locator("div.figure svg rect").count() >= 3)
        photo("tel-carte-verso")

        # L'album.
        couche().locator("button", has_text="Toutes les cartes").click()
        page.wait_for_timeout(300)
        print("  l'album : trois cartes de face, huit de dos :", couche().locator("button.case").count() == 3 and couche().locator("div.case").count() == 8)
        print("  le clavier est rendu à la case de la carte quittée :", page.evaluate("document.activeElement.dataset.etape") == "p5")
        print("  il dit le compte et la règle du jeu :", "3 cartes sur 11. Une carte se gagne quand son étape devient dorée." in couche().inner_text())
        print("  une carte de dos dit son numéro, pas son titre :", couche().locator("div.case").first.get_attribute("aria-label") == "Carte 3, pas encore gagnée")
        print("  la page ne dépasse pas en largeur :", page.evaluate("document.documentElement.scrollWidth") <= 384)
        photo("tel-album")
        couche().locator("button.case[aria-label^=\"Carte 2,\"]").click()
        page.wait_for_timeout(300)
        print("  toucher une carte de l'album l'ouvre de face :", couche().locator("h2").inner_text() == "Le moins devant la porte" and couche().locator("div.carte.retournee").count() == 0)
        print("  le clavier passe au bouton qui la retourne :", page.evaluate("document.activeElement.className").startswith("retourner"))
        page.keyboard.press("Enter")
        page.wait_for_timeout(900)
        print("  la touche Entrée la retourne :", couche().locator("div.carte.retournee").count() == 1)
        photo("tel-carte-2-verso")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        print("  la touche Échap ferme la couche :", couche().count() == 0)

        # Le bouton des cartes, sur la carte du jeu.
        page.locator("button.vers-les-cartes").click()
        page.wait_for_timeout(300)
        print("  le bouton des cartes ouvre l'album :", couche().locator("ul.album").count() == 1)
        couche().locator("button.fermer").click()
        page.wait_for_timeout(300)
        print("  « Fermer » le referme, la main revient au bouton :", couche().count() == 0 and page.evaluate("document.activeElement.className").startswith("vers-les-cartes"))

        # Le nid.
        page.locator("button.vers-le-nid").click()
        page.wait_for_timeout(300)
        nid = couche().inner_text()
        print("  le nid montre le dragon, son nom, son stade :", "Braise" in nid and "jeune dragon" in nid.lower() and "Stade 4 sur 6" in nid and "Il grandit quand tu maîtrises" in nid)
        print("  le dessin a sa description :", couche().locator("div.nid").get_attribute("aria-label") == "Braise, jeune dragon")
        print("  il tient dans l'écran :", tient_dans_l_ecran())
        photo("tel-nid")
        # Un doigt posé dans la boîte, puis glissé dehors : ce n'est pas un toucher à côté.
        boite = couche().bounding_box()
        page.mouse.move(boite["x"] + boite["width"] / 2, boite["y"] + boite["height"] - 12)
        page.mouse.down()
        page.mouse.move(6, 6)
        page.mouse.up()
        page.wait_for_timeout(300)
        print("  un doigt glissé de la boîte vers le fond ne ferme rien :", couche().count() == 1)
        # Le bord de la boîte n'est pas le fond.
        page.mouse.click(boite["x"] + 1, boite["y"] + boite["height"] / 2)
        page.wait_for_timeout(300)
        print("  toucher le bord de la boîte ne ferme rien :", couche().count() == 1)
        page.mouse.click(6, 6)                      # un doigt à côté de la boîte, sur le fond sombre
        page.wait_for_timeout(300)
        print("  toucher à côté ferme la couche :", couche().count() == 0)

        # Les six stades, de l'œuf au dragon accompli : la carte les dessine tous.
        dessins = []
        for stade in range(6):
            suivi(["DIST"], creature={"nom": None, "stade": stade})
            recharger()
            dessins.append(page.locator("div.mer > svg").first.inner_html())
            boite = page.locator("button.vers-le-nid").bounding_box()
            page.locator("button.vers-le-nid").scroll_into_view_if_needed()
            boite = page.locator("button.vers-le-nid").bounding_box()
            page.screenshot(path=f"{VUES}/parentheses-nid-stade-{stade}.png", clip={"x": max(0, boite["x"] - 50), "y": max(0, boite["y"] - 60), "width": 150, "height": 150})
        print("  six stades, six dessins différents :", len(set(dessins)) == 6)
        print("  sans nom, le nid dit « Ton dragon » :", page.locator("button.vers-le-nid").get_attribute("aria-label") == "Ton dragon, dragon accompli : le voir de près")
        page.locator("button.vers-le-nid").click()
        page.wait_for_timeout(300)
        print("  au dernier stade, il a fini de grandir :", "Ton dragon" in couche().inner_text() and "Stade 6 sur 6" in couche().inner_text() and "Il a fini de grandir." in couche().inner_text())
        photo("tel-nid-accompli")
        page.keyboard.press("Escape")

        # Un nom de dragon écrit pour faire du mal : il est montré comme du texte.
        suivi(["DIST"], creature={"nom": "<img src=x onerror=alert(1)>", "stade": 2})
        recharger()
        page.locator("button.vers-le-nid").click()
        page.wait_for_timeout(300)
        print("  un nom piégé reste du texte :", couche().locator("img").count() == 0 and "<img" in couche().locator("h2").inner_text() and erreurs == [], couche().locator("h2").inner_text())
        page.keyboard.press("Escape")

        # Une appli plus ancienne, qui ne parle pas du dragon : un œuf, rien ne casse.
        suivi(["DIST"])
        recharger()
        print("  une réponse sans dragon : un œuf au nid :", page.locator("button.vers-le-nid").get_attribute("aria-label") == "Ton dragon, œuf : le voir de près" and erreurs == [])

        # Une carte ouverte en grand, puis plus personne n'est connecté : la carte n'est
        # plus gagnée, la couche retombe sur l'album vide.
        etape("Le champ coupé en deux").click()
        page.wait_for_timeout(300)
        page.locator("section.fiche button.carte-gagnee").click()
        page.wait_for_timeout(300)
        print("  la première carte est ouverte :", couche().locator("h2").inner_text() == "Le champ coupé en deux")
        refus()
        revenir_sur_l_onglet(page)
        page.wait_for_timeout(900)
        print("  plus personne de connecté : la carte se referme sur un album vide :", couche().locator("ul.album").count() == 1 and couche().locator("button.case").count() == 0 and "Aucune carte pour l'instant." in couche().inner_text())
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        print("  la fiche n'offre plus la carte :", page.locator("section.fiche button.carte-gagnee").count() == 0)
        print("  aucune demande vers un autre site, aucune erreur :", dehors == [] and erreurs == [], dehors[:2], erreurs[:2])

        # ------------------------------------------------------------ 9. écran large
        print("== 9. Sur un écran large")
        page.set_viewport_size({"width": 1280, "height": 800})
        suivi(["DIST", "SIGNE", "DOUBLE", "FACT_COMMUN"], {"IR_CARRE_PLUS": [True, True, False, True]}, creature={"nom": "Braise", "stade": 4})
        ouvrir(AVEC_HOTE)
        page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)", [CLE_DU_CARNET, json.dumps({"traverses": ["ep1", "m1"], "dernier": "p5"})])
        recharger()
        print("  mise en page « paysage » :", page.locator("div.ecran-carte.paysage").count() == 1)
        labo = etape("Les jumeaux").bounding_box()
        ile = [etape(titre).bounding_box() for titre, _ in ETAPES]
        print("  l'île est à droite du laboratoire :", min(b["x"] for b in ile) > labo["x"], round(min(b["x"] for b in ile)), round(labo["x"]))
        carte = page.locator("div.mer").bounding_box()
        print("  elle tient dans la carte :", max(b["x"] + b["width"] for b in ile) <= carte["x"] + carte["width"] and max(b["y"] + b["height"] for b in ile) <= carte["y"] + carte["height"])
        f = fiche()
        print("  la fiche s'ouvre sur l'étape en cours, avec son compte :", "Le carré qui grandit" in f and "3 réussites sur tes 4 dernières réponses." in f)
        print("  la page ne défile pas en largeur :", page.evaluate("document.documentElement.scrollWidth") <= 1280)
        photo("large")
        # Les cartes sur un écran large : la fiche, l'album sur quatre colonnes, une carte en grand.
        etape("Le côté partagé").click()
        page.wait_for_timeout(300)
        print("  la fiche large montre la carte gagnée :", page.locator("section.fiche button.carte-gagnee").count() == 1)
        photo("large-carte-gagnee")
        page.locator("button.vers-les-cartes").click()
        page.wait_for_timeout(400)
        cases = [c.bounding_box() for c in couche().locator("ul.album > li").all()]
        print("  l'album range ses cartes par quatre :", len(cases) == 11 and len({round(c["y"]) for c in cases}) == 3)
        print("  il tient dans l'écran :", tient_dans_l_ecran())
        photo("large-album")
        couche().locator("button.case[aria-label^=\"Carte 4,\"]").click()
        page.wait_for_timeout(400)
        couche().locator("button.retourner").click()
        page.wait_for_timeout(900)
        print("  une carte en grand tient dans l'écran, bouton compris :", tient_dans_l_ecran())
        photo("large-carte-verso")
        page.keyboard.press("Escape")
        page.locator("button.vers-le-nid").click()
        page.wait_for_timeout(300)
        print("  le nid, sur écran large :", "Braise" in couche().inner_text() and "Stade 5 sur 6" in couche().inner_text())
        photo("large-nid")
        page.keyboard.press("Escape")
        # Une fenêtre large mais petite : le bouton du nid, qui garde 44 points pour le
        # doigt, ne doit pas prendre la place de l'étape voisine.
        page.set_viewport_size({"width": 940, "height": 620})
        page.wait_for_timeout(400)
        print("  petite fenêtre large : toujours « paysage » :", page.locator("div.ecran-carte.paysage").count() == 1)
        voisine = etape("Le zéro caché").bounding_box()
        nid = page.locator("button.vers-le-nid").bounding_box()
        se_touchent = not (nid["x"] >= voisine["x"] + voisine["width"] or voisine["x"] >= nid["x"] + nid["width"] or nid["y"] >= voisine["y"] + voisine["height"] or voisine["y"] >= nid["y"] + nid["height"])
        # On sonde l'étape voisine, point par point : partout c'est elle qui répond.
        a_elle = page.evaluate("""(b) => {
            for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) {
                const dx = (i / 8 - 0.5) * 2, dy = (j / 8 - 0.5) * 2;
                if (dx * dx + dy * dy > 0.8) continue;          // hors de l'arrondi du bouton
                const e = document.elementFromPoint(b.x + b.width * i / 8, b.y + b.height * j / 8);
                if (!e || !e.classList.contains("etape") || !e.getAttribute("aria-label").startsWith("Le zéro caché,")) return false;
            }
            return true;
        }""", voisine)
        print("  là où le nid et l'étape voisine se touchent, l'étape répond :", a_elle, "(se touchent :", se_touchent, ")")
        page.set_viewport_size({"width": 1280, "height": 800})
        page.wait_for_timeout(300)
        ouvrir(JEU)
        etape("Le carré qui grandit").click()
        page.wait_for_timeout(300)
        print("  sans appli, ni bouton des cartes ni nid à toucher :", page.locator("button.vers-les-cartes").count() == 0 and page.locator("button.vers-le-nid").count() == 0)
        print("  sans appli, la fiche large dit où l'île se joue :", "Cette île se joue dans l'appli de la famille." in fiche() and page.locator("section.fiche button.bouton-principal").count() == 0)
        photo("large-sans-hote")

        print("DEMANDES VERS UN AUTRE SITE :", dehors or "aucune")
        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    serveur.shutdown()
