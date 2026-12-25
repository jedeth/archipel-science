# -*- coding: utf-8 -*-
# =============================================================================
# LA CALCULATRICE PARTOUT : LE BANC (22/12/2026, PROCHAINE-TRANCHE.md, partie A)
# =============================================================================
# Jérôme, le 22/12 au matin, sur le compte de Côme : « dans certains exercices, la calculatrice
# n'apparaît pas ». Elle n'était montée que dans les défis du moule. Elle est désormais un seul outil,
# monté une fois par App.svelte (clavier/OutilCalculatrice.svelte). Ce banc vérifie qu'elle est à un
# toucher partout où l'enfant résout quelque chose :
#   1. pas sur les écrans de passage (« Ta séance », le monde) ;
#   2. sur un exercice de « Ma séance » : depuis le 25/12/2026, le bouton est posé au-dessus du pavé et la
#      pastille ne flotte pas (elle couvrait les touches « 1 » et « 0 ») ; le tiroir s'ouvre, 1/3 + 1/6 = 1/2
#      (exact), puis 0,5 (décimal) ; le calcul reste quand on ferme et rouvre ; aucune touche n'est couverte ;
#   3. sur une scène d'épisode (l'épisode 2) ;
#   4. sur un atelier (les gestes de « Le nombre de la pente », pente3, avec son atelier) ;
#   5. sur le défi « nombre » du moule : son raccourci « Calculatrice » ouvre LE MÊME tiroir ; le défi
#      « choix » d'après n'a plus de raccourci, mais la pastille reste ;
#   6. SANS RÉSEAU : le jeu rouvert hors ligne, la calculatrice répond encore (Giac est embarqué).
# Le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs, des données jetables, effacées à la fin),
# le jeu compilé (dist/) et Chrome ; zoe (2nde) joue. Aucun compte des enfants n'est touché.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/calculatrice_partout.py
# Les photos vont dans essais/captures/ (calculatrice-partout-*.png), que git ignore.
# =============================================================================
import shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4184"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="calculatrice-partout-")

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne

def connecter(ctx, qui, mdp):
    """Un élève, sur un appareil neuf : le code du parent, puis son mot de passe (comme pre-version.py)."""
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") != "code":
        return
    r = ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code})
    assert r.ok, r.text()

def ouvrir(pg, chemin, attente=1500):
    """Un vrai chargement : une adresse qui ne change que par son « # » ne recharge pas la page."""
    pg.goto("about:blank")
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def attendre(condition, delai=30):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

PASTILLE = "[data-outil-calculatrice]"
TIROIR = "[data-tiroir-calculatrice]"

def pastille(pg):
    return pg.locator(PASTILLE)

def tiroir_ouvert(pg):
    return pg.locator(TIROIR).count() == 1 and pg.locator(TIROIR).is_visible()

def touche(pg, nom):
    pg.locator(TIROIR).get_by_role("button", name=nom, exact=True).click()
    pg.wait_for_timeout(120)

def calculer_un_tiers_plus_un_sixieme(pg):
    """Dans le tiroir : 1, a/b (le 1 monte au numérateur), 3, →, +, 1, a/b, 6, = ; rend le texte du résultat."""
    pg.wait_for_selector(TIROIR + " math-field", timeout=30000)
    pg.wait_for_timeout(600)
    # La case est vidée d'abord (un calcul d'avant peut y être resté).
    pg.locator(TIROIR + " math-field").evaluate("(c) => { c.value = ''; c.dispatchEvent(new Event('input', { bubbles: true })); }")
    for nom in ["1", "fraction", "3", "avancer", "plus", "1", "fraction", "6"]:
        touche(pg, nom)
    print("    case :", pg.locator(TIROIR + " math-field").evaluate("(c) => c.value"))
    touche(pg, "=")
    pg.wait_for_selector(TIROIR + " [data-valeur], " + TIROIR + " .erreur", timeout=60000)
    return pg.locator(TIROIR + " .resultat").inner_text()

def verifier_le_calcul(pg, ou, bouton=None):
    """Le bouton (la pastille, ou celui du pavé) est là ; le tiroir s'ouvre ; 1/3 + 1/6 rend 1/2, puis 0,5."""
    bouton = bouton or pastille(pg)
    note(bouton.count() == 1 and bouton.is_visible(), f"{ou} : le bouton « Calculatrice » est là")
    bouton.click()
    note(tiroir_ouvert(pg), f"{ou} : le tiroir s'ouvre")
    exacte = calculer_un_tiers_plus_un_sixieme(pg)
    note("1/2" in exacte, f"{ou} : 1/3 + 1/6 = 1/2, exact ({exacte.splitlines()[0] if exacte else ''})")
    pg.locator(TIROIR).get_by_role("button", name="Valeur décimale").click()
    decimale = pg.locator(TIROIR + " [data-valeur]").inner_text()
    note("0,5" in decimale, f"{ou} : puis 0,5, décimal ({decimale})")
    return decimale

def fermer(pg):
    pg.locator(TIROIR).get_by_role("button", name="Fermer", exact=True).click()
    pg.wait_for_timeout(200)

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    demarrer()
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))
        pg.goto(ICI + "/")
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)

        # ------------------------------------------------------------------------------------------
        print("1. LES ÉCRANS DE PASSAGE : PAS DE CALCULATRICE")
        ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
        pg.wait_for_selector(".aujourdhui", timeout=20000)
        note(pastille(pg).count() == 0, "« Ta séance » : pas de pastille")
        ouvrir(pg, LE_JEU + "#carte", 2000)
        note(pg.locator(".ecran-carte").count() == 1 and pastille(pg).count() == 0, "le monde (la carte) : pas de pastille")

        # ------------------------------------------------------------------------------------------
        print("2. UN EXERCICE DE « MA SÉANCE »")
        ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
        pg.get_by_role("button", name="Lancer ma séance").click()
        pg.wait_for_selector(".seance .enonce", timeout=30000)
        pg.wait_for_selector(".seance .pave", timeout=30000)
        pg.wait_for_timeout(800)
        # Depuis le 25/12/2026 : pendant une saisie au pavé, la calculatrice est un bouton posé au-dessus du
        # pavé, et la pastille ne flotte plus (elle passait sur les touches « 1 » et « 0 »).
        du_pave = pg.locator("[data-calculatrice-du-pave]")
        note(pastille(pg).count() == 0, "« Ma séance » : pas de pastille flottante pendant la saisie au pavé")
        decimale = verifier_le_calcul(pg, "« Ma séance »", du_pave)
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-1-seance.png"))
        fermer(pg)
        note(not tiroir_ouvert(pg) and du_pave.count() == 1 and pastille(pg).count() == 0, "« Fermer » referme le tiroir ; le bouton du pavé reste, sans pastille")
        note(pg.locator(".seance .enonce").is_visible(), "l'exercice est toujours là, intact")
        du_pave.click()
        note(pg.locator(TIROIR + " [data-valeur]").inner_text() == decimale, "rouvert, le tiroir a gardé son calcul")
        fermer(pg)
        # Aucune touche du pavé n'est couverte, la page défilée jusqu'aux touches du bas comme à mi-chemin.
        for ou in ["center", "end"]:
            pg.locator(".seance .pave button").last.evaluate(f"(b) => b.scrollIntoView({{ block: '{ou}' }})"); pg.wait_for_timeout(300)
            couvertes = pg.evaluate("""() => [...document.querySelectorAll('.seance .pave button')].filter((b) => {
                const r = b.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) return false;
                // Couverte : ce qui est au centre de la touche n'est pas dans le pavé (la zone posée sur Valider
                // grisé, qui fait venir le rappel de la case vide, est du pavé : elle ne compte pas).
                const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(e && b.closest('.pave').contains(e)); }).map((b) => b.textContent.trim())""")
            note(couvertes == [], f"aucune touche du pavé n'est couverte (défilé « {ou} ») {couvertes}")
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-2-seance-pave.png"))

        # ------------------------------------------------------------------------------------------
        print("3. UNE SCÈNE D'ÉPISODE")
        ouvrir(pg, LE_JEU + "#ep2", 2500)
        note(pastille(pg).count() == 1, "l'épisode 2 : la pastille est là")
        verifier_le_calcul(pg, "l'épisode 2")
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-3-episode.png"))
        fermer(pg)

        # ------------------------------------------------------------------------------------------
        print("4. UN ATELIER, PUIS LES DÉFIS DU MOULE (pente3)")
        ouvrir(pg, LE_JEU + "#pente3", 2500)
        pg.wait_for_selector("text=2, et pas un autre", timeout=20000)
        pg.get_by_text("2, et pas un autre").click()
        pg.wait_for_timeout(400)
        pg.wait_for_selector("[data-atelier]", timeout=10000)
        verifier_le_calcul(pg, "l'atelier des gestes")
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-4-atelier.png"))
        fermer(pg)
        for bouton in ["Zoomer sur la loupe", "Promener la loupe", "Changer de courbe", "À toi"]:
            pg.get_by_role("button", name=bouton).click()
            pg.wait_for_timeout(300)
        pg.wait_for_selector("[data-atelier]", timeout=10000)
        pg.evaluate("document.querySelector('[data-atelier]').dispatchEvent(new Event('atelier-reussir'))")
        pg.wait_for_timeout(500)
        pg.get_by_role("button", name="Défi suivant").click()
        pg.wait_for_timeout(500)
        raccourci = pg.locator("[data-raccourci-calculatrice]")
        note(raccourci.count() == 1, "le défi « nombre » garde son raccourci « Calculatrice »")
        raccourci.click()
        pg.wait_for_timeout(300)
        note(tiroir_ouvert(pg) and pg.locator(TIROIR).count() == 1, "le raccourci ouvre LE tiroir commun (un seul)")
        note(raccourci.inner_text().strip() == "Fermer la calculatrice", "le raccourci dit « Fermer la calculatrice »")
        # Tiroir ouvert, la page a la marge de sa hauteur : on peut faire remonter la case du défi au-dessus.
        pg.wait_for_timeout(300)
        au_dessus = pg.evaluate("""() => {
          const tiroir = document.querySelector('[data-tiroir-calculatrice]').getBoundingClientRect();
          const caseDuDefi = document.querySelector('.saisie input').getBoundingClientRect();
          window.scrollBy(0, caseDuDefi.bottom - tiroir.top + 8);
          return document.querySelector('.saisie input').getBoundingClientRect().bottom <= tiroir.top;
        }""")
        pg.wait_for_timeout(200)
        note(au_dessus, "tiroir ouvert, la case du défi remonte au-dessus du tiroir (on garde les deux sous les yeux)")
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-5-defi.png"))
        pg.evaluate("window.scrollTo(0, 0)")
        raccourci.click()
        pg.wait_for_timeout(300)
        note(not tiroir_ouvert(pg), "retouché, il le referme")
        pg.locator(".saisie input").fill("2,1")
        pg.get_by_role("button", name="Valider").first.click()
        pg.wait_for_timeout(400)
        pg.get_by_role("button", name="Défi suivant").click()
        pg.wait_for_timeout(400)
        note(pg.locator("[data-raccourci-calculatrice]").count() == 0 and pastille(pg).count() == 1, "le défi « choix » : pas de raccourci, la pastille reste")

        # ------------------------------------------------------------------------------------------
        print("5. SANS RÉSEAU")
        note(attendre(lambda: pg.evaluate("() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)"), 30), "le jeu est gardé sur l'appareil (service worker)")
        ctx.set_offline(True)
        ouvrir(pg, LE_JEU + "#ep2", 4000)
        verifier_le_calcul(pg, "hors ligne, l'épisode 2")
        pg.screenshot(path=str(CAPTURES / "calculatrice-partout-6-hors-ligne.png"))
        ctx.set_offline(False)

        note(erreurs == [], "aucune erreur dans la page" + ("" if not erreurs else " : " + erreurs[0]))
        nav.close()
finally:
    if serveur:
        serveur.kill()
    shutil.rmtree(DATA, ignore_errors=True)

echecs = [b for b in bilan if b.startswith("ÉCHEC")]
print()
print(f"{len(bilan) - len(echecs)}/{len(bilan)} vérifications réussies")
sys.exit(1 if echecs else 0)
