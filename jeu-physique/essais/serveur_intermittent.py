# -*- coding: utf-8 -*-
# =============================================================================
# LE SERVEUR INTERMITTENT : LA SONDE, DANS UN VRAI NAVIGATEUR (20/12/2026)
# =============================================================================
# PROCHAINE-TRANCHE.md du 20/12 ; journal/2026-12-20-synchro-serveur-intermittent.md.
# Le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs), sur des données jetables ; le jeu
# compilé de ce dépôt ; Chrome. Ce que jouer_hors_ligne.py n'essaie pas : l'appli RESTE OUVERTE
# pendant que le serveur se rallume. Ni rechargement, ni retour sur l'onglet, ni retour du réseau :
# seule la sonde peut voir le serveur revenir.
#   1. connexion, « Oui, c'est le mien », la copie prête ; /api/etat répond sans session ; le pied
#      de « Ta séance » dit « Synchronisé le… » ;
#   2. le serveur arrêté : le jeu s'ouvre depuis la copie, une porte d'épisode jouée (le fait reste
#      sur l'appareil) ; le pied dit « Hors ligne depuis le… » ;
#   3. une nouvelle version mise en place pendant que le serveur dort, puis le serveur relancé :
#      sans rien toucher, la sonde le trouve ; la synchronisation part après elle ; le fait arrive
#      dans journal/zoe.jsonl ; « Synchronisé le… » ; « Une nouvelle version du jeu est prête… »,
#      sans que la page en cours change.
# AVANT : « npm run build » dans jeu-physique/. Le script retouche dist/index.html, dist/sw.js et
# dist/version.json le temps de l'étape 3, puis les remet. Ne pas le lancer pendant un autre banc
# qui retouche dist/ (jouer_hors_ligne.py).
#   python essais/serveur_intermittent.py
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
DIST = JEU / "dist"
VUES = ESSAIS / "vues"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4178"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="intermittent-")
bilan = []

def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# Les demandes à l'API, écrites par le serveur (JOURNAL_DES_DEMANDES=1) : (secondes, méthode, adresse,
# statut). Playwright ne voit pas toujours celles d'une page tenue par le service worker.
demandes = []
def lire_le_serveur(sortie):
    for ligne in sortie:
        morceaux = ligne.split()
        if len(morceaux) == 5 and morceaux[0] == "demande":
            demandes.append((int(morceaux[1]) / 1000, morceaux[2], morceaux[3], int(morceaux[4])))

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                               env={**os.environ, "JOURNAL_DES_DEMANDES": "1"})
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne
    threading.Thread(target=lire_le_serveur, args=(serveur.stdout,), daemon=True).start()
def arreter():
    global serveur
    if serveur is not None:
        serveur.terminate(); serveur.wait()
        serveur = None

def fabriquer(*args):
    subprocess.run([NODE, "outils/hors-ligne/fabriquer.mjs", *args], cwd=str(JEU), check=True, capture_output=True)

def connecter(ctx, qui, mdp):
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") != "code":
        return
    r = ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code})
    assert r.ok, r.text()

def etat_sw(pg):
    return pg.evaluate("""async () => {
      const r = await navigator.serviceWorker.getRegistration('/');
      return { active: !!(r && r.active), attend: !!(r && r.waiting), controle: !!navigator.serviceWorker.controller };
    }""")

def ouvrir(pg, chemin, attente=1500):
    """Un vrai chargement (depuis le réseau, ou depuis la copie quand le serveur dort)."""
    for _ in range(3):
        try:
            pg.goto("about:blank")
            break
        except Exception:
            pg.wait_for_timeout(500)
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def pied(pg):
    bas = pg.locator("footer.pied")
    return " ".join(bas.inner_text().split()) if bas.count() > 0 else "(pas de pied)"

def attendre(condition, delai=20):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

def attendre_texte(pg, morceau, delai=60):
    fin = time.time() + delai
    while time.time() < fin:
        if morceau in texte(pg): return True
        pg.wait_for_timeout(500)
    return False

def journal_du_serveur(qui):
    chemin = Path(DATA) / "journal" / f"{qui}.jsonl"
    return chemin.read_text() if chemin.exists() else ""

VUES.mkdir(exist_ok=True)
originaux = {}
try:
    with sync_playwright() as p:
        demarrer()
        b = ouvrir_le_navigateur(p)
        ctx = b.new_context(viewport={"width": 1000, "height": 900})
        erreurs = []
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)))

        print("1. Connexion, rattachement, la copie prête")
        pg.goto(ICI + "/")
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Prêt à jouer sans réseau."), "« Prêt à jouer sans réseau. »")
        anonyme = p.request.new_context()
        etat = anonyme.get(ICI + "/api/etat")
        version = json.loads((DIST / "version.json").read_text())
        note(etat.ok and etat.json() == {"enLigne": True, "version": version} and "set-cookie" not in etat.headers,
             f"/api/etat, sans session : {etat.json()} (dist/version.json : {version})")
        anonyme.dispose()
        ouvrir(pg, "/jeu-physique/?retour=/exercices")
        note(attendre_texte(pg, "Ta séance", 20), "« Ta séance » s'ouvre")
        note(attendre_texte(pg, "Synchronisé le", 20), "le pied : " + pied(pg))
        note(attendre(lambda: any(a == "/api/etat" and s == 200 for _, _, a, s in demandes), 10), "la sonde a demandé /api/etat")

        print("2. Le serveur arrêté")
        arreter()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#air1-porte", 3000)
        carnet = pg.evaluate("localStorage.getItem('jeu-physique:journal:v1')") or ""
        note("air1" in carnet, "une porte d'épisode jouée sans réseau : le fait est sur l'appareil")
        ouvrir(pg, "/jeu-physique/?retour=/exercices", 2000)
        note(attendre_texte(pg, "Hors ligne depuis le", 30), "le pied : " + pied(pg))
        note("air1" not in journal_du_serveur("zoe"), "rien n'est parti")
        pg.screenshot(path=str(VUES / "intermittent-hors-ligne.png"), full_page=True)

        print("3. Une nouvelle version, et le serveur relancé ; on ne touche à rien")
        originaux["index"] = (DIST / "index.html").read_text()
        originaux["version"] = (DIST / "version.json").read_text()
        (DIST / "index.html").write_text(originaux["index"].replace("</html>", "<!-- version-suivante -->\n</html>"))
        fabriquer()
        (DIST / "version.json").write_text(json.dumps({"date": "27/12", "commit": "fffffff"}))
        depuis = time.time()
        demarrer()
        note(attendre(lambda: "air1" in journal_du_serveur("zoe"), 200),
             f"le fait joué sans réseau arrive dans journal/zoe.jsonl, {round(time.time() - depuis)} s après le retour du serveur")
        # Ce que la page a demandé depuis le retour du serveur : d'abord la sonde, puis la synchronisation.
        apres = [(round(t - depuis), m, a, s) for t, m, a, s in demandes if t >= depuis]
        note(len(apres) >= 3 and apres[0][2] == "/api/etat" and apres[0][3] == 200 and any(a == "/api/journal" for _, _, a, _ in apres),
             f"c'est la sonde qui l'a trouvé, la synchronisation a suivi : {apres[:4]}")
        note(attendre_texte(pg, "Synchronisé le", 20), "le pied : " + pied(pg))
        note(attendre_texte(pg, "Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement.", 90),
             "la version plus neuve est vue, sa copie préparée : « Une nouvelle version du jeu est prête… »")
        note(etat_sw(pg)["attend"], "le service worker neuf attend la fermeture des pages")
        note("version-suivante" not in pg.content(), "la page en cours ne change pas")
        pg.screenshot(path=str(VUES / "intermittent-retour.png"), full_page=True)

        note(not erreurs, "aucune erreur dans la page" + ("" if not erreurs else " : " + " | ".join(erreurs[:3])))
        b.close()
finally:
    if "index" in originaux:
        (DIST / "index.html").write_text(originaux["index"])
        (DIST / "version.json").write_text(originaux["version"])
        fabriquer()
    arreter()
    shutil.rmtree(DATA, ignore_errors=True)

echecs = [l for l in bilan if l.startswith("ÉCHEC")]
print(f"\n{len(bilan) - len(echecs)} sur {len(bilan)} vérifications réussies")
sys.exit(1 if echecs else 0)
