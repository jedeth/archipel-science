# -*- coding: utf-8 -*-
# =============================================================================
# JOUER SANS RÉSEAU : la copie de la route A, tranche H1 (15/12/2026)
# =============================================================================
# Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md.
# Le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs), sur des données jetables, avec une
# élève d'essai ; le jeu compilé de ce dépôt ; Chrome. « Pas de réseau », c'est le serveur arrêté.
#   1. connexion, « Oui, c'est le mien », « Prêt à jouer sans réseau. », une copie de tous les fichiers ;
#   2. le serveur arrêté : le jeu, l'accueil, la page des exercices, une étape des parenthèses
#      s'ouvrent ; une porte d'épisode jouée ; la connexion, la page du parent, l'API ne s'ouvrent pas ;
#   4. le serveur relancé : le fait joué sans réseau arrive dans journal/zoe.jsonl ;
#   6. une nouvelle version : elle attend, un rechargement ne l'ouvre pas, toutes les pages fermées
#      elle s'ouvre, l'ancienne copie est effacée ;
#   7. le service worker d'arrêt : les copies effacées, la page vient du réseau ;
#   « Ce n'est pas mon appareil » efface la copie ; un appareil non rattaché n'a rien.
# AVANT : « npm run build » dans jeu-physique/ (le script retouche dist/index.html et dist/sw.js
# le temps de l'étape 6 et de l'étape 7, puis les remet).
#   python essais/jouer_hors_ligne.py
# =============================================================================
import os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
VUES = ESSAIS / "vues"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4176"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="hors-ligne-")
bilan = []

def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne
def arreter():
    serveur.terminate(); serveur.wait()

def fabriquer(*args):
    subprocess.run([NODE, "outils/hors-ligne/fabriquer.mjs", *args], cwd=str(JEU), check=True, capture_output=True)

def connecter(ctx, qui, mdp):
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") != "code":
        return  # un appareil déjà connu : la session est ouverte
    r = ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code})
    assert r.ok, r.text()

def connecter_le_parent(ctx):
    """Le parent se connecte dans le même navigateur (même service worker, même copie)."""
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    assert r.ok, r.text()

def etat_sw(pg):
    return pg.evaluate("""async () => {
      const r = await navigator.serviceWorker.getRegistration('/');
      const copies = (await caches.keys()).filter((n) => n.startsWith('archipel-copie-'));
      let n = 0; for (const c of copies) n += (await (await caches.open(c)).keys()).length;
      return { inscrit: !!r, active: !!(r && r.active), attend: !!(r && r.waiting), portee: r ? r.scope : null,
               controle: !!navigator.serviceWorker.controller, copies, fichiers: n };
    }""")

def ouvrir(pg, chemin, attente=1500):
    """Un vrai chargement : une adresse qui ne change que par son « # » ne recharge pas la page."""
    pg.goto("about:blank")
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def attendre_texte(pg, morceau, delai=60):
    fin = time.time() + delai
    while time.time() < fin:
        if morceau in texte(pg): return True
        pg.wait_for_timeout(500)
    return False

VUES.mkdir(exist_ok=True)
index_original = None
try:
    with sync_playwright() as p:
        demarrer()
        b = ouvrir_le_navigateur(p)
        ctx = b.new_context(viewport={"width": 1000, "height": 900})
        erreurs = []
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)))

        print("1. Connexion, rattachement, préparation")
        pg.goto(ICI + "/")
        note(pg.url.endswith("/jeu-physique/?retour=/exercices"), "l'accueil mène au jeu : " + pg.url)
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Prêt à jouer sans réseau."), "« Prêt à jouer sans réseau. »")
        e = etat_sw(pg)
        note(e["active"] and e["portee"] == ICI + "/" and e["fichiers"] == 254 and len(e["copies"]) == 1, f"service worker actif, portée /, une copie de 254 fichiers : {e}")
        note("Version du jeu : " in texte(pg), "la ligne de la version : " + texte(pg).split("Version du jeu : ")[-1][:20])
        pg.reload(); pg.wait_for_timeout(1500)
        note(etat_sw(pg)["controle"], "la page est servie par le service worker")
        copie_v1 = etat_sw(pg)["copies"][0]

        print("2. Sans réseau (le serveur arrêté)")
        arreter()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Pas de réseau", 20), "le jeu s'ouvre : « Pas de réseau… »")
        note("Prêt à jouer sans réseau." in texte(pg), "et dit « Prêt à jouer sans réseau. »")
        pg.goto(ICI + "/")
        pg.wait_for_timeout(1500)
        note("/jeu-physique/?retour=/exercices" in pg.url, "l'accueil, sans réseau, mène au jeu : " + pg.url)
        pg.goto(ICI + "/exercices")
        pg.wait_for_timeout(3000)
        onglet = pg.locator('.onglets button[data-ecran="sciences"]')
        note(pg.locator("#nom-app").inner_text().strip() != "", "la page des exercices s'ouvre : « " + pg.locator("#nom-app").inner_text().strip() + " »")
        note(onglet.is_visible(), "son onglet « Jeu de sciences » est là (la question HEAD a sa réponse)")
        pg.screenshot(path=str(VUES / "hors-ligne-exercices.png"))
        pg.goto(ICI + "/exercices?geste=DIST&retour=%2Fjeu-physique%2F%3Fretour%3D%2Fexercices")
        pg.wait_for_timeout(3000)
        note(len(texte(pg)) > 50, "une étape des parenthèses s'ouvre : " + texte(pg)[:90])
        pg.screenshot(path=str(VUES / "hors-ligne-parentheses.png"))
        pg.goto(ICI + "/?geste=DIST&retour=x")
        pg.wait_for_timeout(1500)
        note("/exercices?geste=DIST" in pg.url, "« /?geste=… », sans réseau, mène aux exercices : " + pg.url)
        ouvrir(pg, "/jeu-physique/?retour=/exercices#air1-porte")
        pg.wait_for_timeout(3000)
        journal = pg.evaluate("localStorage.getItem('jeu-physique:journal:v1')") or ""
        note("air1" in journal, "une porte d'épisode jouée sans réseau : le fait est dans le carnet")
        for adresse in ["/connexion", "/parent", "/api/compte"]:
            try:
                r = pg.goto(ICI + adresse, timeout=8000)
                note(False, f"{adresse} sans réseau ne devrait pas s'ouvrir (statut {r.status if r else None})")
            except Exception as err:
                note("ERR_CONNECTION_REFUSED" in str(err), f"{adresse} sans réseau : pas de copie ({str(err).splitlines()[0][:70]})")

        print("4. Le réseau revient, session ouverte")
        demarrer()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Ton parcours est gardé dans le compte zoe", 20), "le dépôt reprend : « Ton parcours est gardé dans le compte zoe »")
        pg.wait_for_timeout(2000)
        fichier = os.path.join(DATA, "journal", "zoe.jsonl")
        contenu = open(fichier).read() if os.path.exists(fichier) else ""
        note("air1" in contenu, "le fait joué sans réseau est dans journal/zoe.jsonl")

        print("6. Une nouvelle version")
        index = str(JEU / "dist" / "index.html")
        original = index_original = open(index).read()
        open(index, "w").write(original.replace("</html>", "<!-- version-deux -->\n</html>"))
        fabriquer()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        pg.wait_for_timeout(1500)
        note("version-deux" not in pg.content(), "en ligne, la page reste celle de la copie (la nouvelle n'est pas installée)")
        fin = time.time() + 60
        while time.time() < fin and not etat_sw(pg)["attend"]: pg.wait_for_timeout(500)
        e = etat_sw(pg)
        note(e["attend"] and len(e["copies"]) == 2, f"la nouvelle version est prête et attend : {e}")
        pg.reload(); pg.wait_for_timeout(1500)
        note("version-deux" not in pg.content() and etat_sw(pg)["attend"], "un rechargement ne l'ouvre pas (jamais au milieu d'une partie)")
        autre = ctx.new_page(); ouvrir(autre, "/exercices")
        autre.close()
        pg.close()
        pg = ctx.new_page(); pg.on("pageerror", lambda e: erreurs.append(str(e)))
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        pg.wait_for_timeout(2500)
        if "version-deux" not in pg.content():
            pg.reload(); pg.wait_for_timeout(2000)
        e = etat_sw(pg)
        note("version-deux" in pg.content() and not e["attend"] and e["copies"] != [copie_v1] and len(e["copies"]) == 1, f"toutes les pages fermées, la nouvelle s'ouvre, l'ancienne copie est effacée : {e}")
        open(index, "w").write(original)
        fabriquer()

        print("7. Le service worker d'arrêt")
        fabriquer("--arret")
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        fin = time.time() + 30
        while time.time() < fin and etat_sw(pg)["copies"]: pg.wait_for_timeout(500)
        e = etat_sw(pg)
        note(e["copies"] == [], f"les copies sont effacées : {e}")
        pg.close()
        pg = ctx.new_page(); pg.on("pageerror", lambda e: erreurs.append(str(e)))
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        pg.wait_for_timeout(3000)
        e = etat_sw(pg)
        note(e["copies"] == [], f"une page neuve : toujours aucune copie : {e}")
        pg.wait_for_timeout(4000)
        note("Prêt à jouer" not in texte(pg) and "Préparation" not in texte(pg), "et le jeu ne dit ni « Prêt » ni « Préparation » (relecture, point 4)")
        fabriquer()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Prêt à jouer sans réseau."), "le service worker normal remis : la copie se refait")

        print("R1. « Ce n'est pas mon appareil » puis « C'est mon appareil », dans la même page (relecture, point 1)")
        pg.get_by_text("Ce n'est pas mon appareil").click()
        pg.get_by_text("C'est mon appareil", exact=True).click()
        pg.wait_for_timeout(1500)
        note(attendre_texte(pg, "Prêt à jouer sans réseau."), "le jeu redit « Prêt à jouer sans réseau. »")
        e = etat_sw(pg)
        note(e["active"] and len(e["copies"]) == 1 and e["fichiers"] == 254, f"et la copie est bien là, complète : {e}")

        print("R5. Les pages qui ne sont pas de jeu reçoivent leurs fichiers du réseau (relecture, point 5)")
        pg.evaluate("""async () => {
          const nom = (await caches.keys()).find((n) => n.startsWith('archipel-copie-'));
          const copie = await caches.open(nom);
          const gardee = await copie.match('/style.css');
          const texte = (await gardee.text()) + '\\nbody { --marque-de-la-copie: oui; }';
          await copie.put('/style.css', new Response(texte, { headers: gardee.headers }));
        }""")
        marque = "() => getComputedStyle(document.body).getPropertyValue('--marque-de-la-copie').trim()"
        ouvrir(pg, "/exercices", 2500)
        note(pg.evaluate(marque) == "oui", "la page des exercices reçoit /style.css de la copie")
        connecter_le_parent(ctx)
        ouvrir(pg, "/parent", 2500)
        note(pg.url.endswith("/parent") and pg.evaluate(marque) == "", "la page du parent reçoit /style.css du réseau : " + pg.url)
        ctx.request.post(ICI + "/api/deconnexion")
        print("R7. En ligne, sans session : une page de la copie ouverte directement mène à la connexion (relecture, point 7)")
        for adresse in ["/jeu-physique/index.html", "/jeu-physique/imprimer-les-cartes.html", "/jeu-physique/?retour=/exercices", "/exercices"]:
            ouvrir(pg, adresse, 1000)
            note(pg.url.endswith("/connexion"), f"{adresse} sans session → {pg.url}")
        connecter(ctx, "zoe", "zoe12345")
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        attendre_texte(pg, "Prêt à jouer sans réseau.", 20)

        print("D2. « Ce n'est pas mon appareil »")
        pg.get_by_text("Ce n'est pas mon appareil").click()
        pg.wait_for_timeout(2500)
        e = etat_sw(pg)
        note(not e["inscrit"] and e["copies"] == [] and "Prêt à jouer" not in texte(pg), f"la copie est effacée, le service worker désinscrit : {e}")

        print("D2. Un appareil non rattaché")
        ctx2 = b.new_context()
        connecter(ctx2, "leo", "leo12345")
        pg2 = ctx2.new_page()
        pg2.goto(ICI + "/")
        pg2.get_by_role("button", name="Non").click()
        ouvrir(pg2, "/jeu-physique/?retour=/exercices#liste")
        pg2.wait_for_timeout(4000)
        e = etat_sw(pg2)
        note(not e["inscrit"] and e["copies"] == [] and "sans réseau" not in texte(pg2), f"rien n'est gardé : {e}")
        pg2.screenshot(path=str(VUES / "hors-ligne-non-rattache.png"))

        print("erreurs de page :", erreurs)
        b.close()
        arreter()
        print("\n".join(bilan))
        print(sum(1 for x in bilan if x.startswith("OK")), "sur", len(bilan))

finally:
    if serveur is not None and serveur.poll() is None:
        arreter()
    if index_original is not None:
        Path(JEU / "dist" / "index.html").write_text(index_original)
    fabriquer()
    shutil.rmtree(DATA, ignore_errors=True)
sys.exit(0 if all(x.startswith("OK") for x in bilan) else 1)
