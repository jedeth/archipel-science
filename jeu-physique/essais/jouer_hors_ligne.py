# -*- coding: utf-8 -*-
# =============================================================================
# JOUER SANS RÉSEAU : la copie de la route A, tranches H1 et H3 (15/12/2026)
# =============================================================================
# Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md.
# Le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs), sur des données jetables, avec une
# élève d'essai ; le jeu compilé de ce dépôt ; Chrome. « Pas de réseau », c'est le serveur arrêté.
#   1. connexion, « Oui, c'est le mien », « Prêt à jouer sans réseau. », une copie de tous les fichiers ;
#   2. le serveur arrêté : le jeu, l'accueil, la page des exercices, une étape des parenthèses
#      s'ouvrent ; une porte d'épisode jouée ; la connexion, la page du parent, l'API ne s'ouvrent pas ;
#   3. (tranche H3) toujours sans réseau : « Ma séance » au nom de zoe, une réponse gardée ; la page
#      des exercices au nom de zoe, des exercices faits ; « Se déconnecter » n'efface rien ;
#   4. le serveur relancé : le fait joué sans réseau arrive dans journal/zoe.jsonl ; (H3) les
#      exercices partent d'abord, à l'ouverture de leur page (le nom donné sans réseau est gardé),
#      puis la réponse de la séance, au retour dans le jeu ;
#   5. (H3) la session éteinte pendant l'absence de réseau : la page des exercices le dit, avec
#      « Me connecter » ; « Se déconnecter » n'efface rien ; le jeu aussi ; après la connexion,
#      tout part ;
#   6. une nouvelle version : elle attend (H3 : le jeu le dit), un rechargement ne l'ouvre pas,
#      toutes les pages fermées elle s'ouvre, l'ancienne copie est effacée ;
#   7. le service worker d'arrêt : les copies effacées, la page vient du réseau ;
#   R3. (relecture de H3) lou, connectée sur l'appareil de zoe, perd le réseau pendant sa visite :
#      « Ma séance » reste à son nom, et sa réponse part dans sa progression, pas dans celle de zoe ;
#   D2. « Ce n'est pas mon appareil » détache l'appareil, mais garde la copie ; un appareil non
#      rattaché la reçoit aussi (depuis le 20/12/2026 : l'appli installable partout, journal/
#      2026-12-20-installable-et-synchro.md ; jusque-là, elle était effacée, et il n'avait rien).
# AVANT : « npm run build » dans jeu-physique/ (le script retouche dist/index.html et dist/sw.js
# le temps de l'étape 6 et de l'étape 7, puis les remet).
#   python essais/jouer_hors_ligne.py
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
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
    for _ in range(3):
        try:
            pg.goto("about:blank")
            break
        except Exception:
            pg.wait_for_timeout(500)  # une navigation vers la page d'erreur du navigateur finissait
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def nombre_de_la_liste():
    """Le nombre de fichiers de la copie, lu dans dist/sw.js."""
    for ligne in open(JEU / "dist" / "sw.js", encoding="utf-8"):
        if ligne.startswith("const LISTE = "):
            return len(json.loads(ligne[len("const LISTE = "):].rstrip().rstrip(";")))
    return None

def repondre_a_la_seance(pg):
    """Donne une réponse à l'exercice de « Ma séance » à l'écran, juste ou non : tuiles, chasse ou saisie."""
    pg.wait_for_timeout(1500)
    if pg.locator(".tuile").count() > 0:
        for _ in range(2):
            pg.locator(".tuile:not([disabled])").first.click()
    elif pg.locator(".calcul").count() > 0:
        pg.locator(".calcul").first.click()
    else:
        # La saisie : le champ mathématique se charge (MathLive, depuis la copie), puis le pavé
        # de touches écrit « 1 » dans chaque case.
        pg.wait_for_selector("math-field", timeout=30000)
        champs = pg.locator("math-field")
        for i in range(champs.count()):
            champs.nth(i).click()
            # Un temps de doigt (20/12/2026) : une touche pressée dans la même milliseconde que le
            # clic sur la case pouvait encore écrire dans la case d'avant (« 11 » dans l'abscisse, rien
            # dans l'ordonnée, « Valider » éteint), selon l'exercice tiré.
            pg.wait_for_timeout(300)
            pg.locator(".touche.chiffre").filter(has_text=re.compile(r"^1$")).first.click()
            pg.wait_for_timeout(300)
    pg.locator("button:not([disabled])", has_text="Valider").first.click()
    pg.wait_for_timeout(2500)

def nommer(pg):
    """Les deux dialogues du premier lancement de la page des exercices, s'ils sont là."""
    for champ, nom in [("#dialogue-nom-champ", "Archipel"), ("#dialogue-nom-creature-champ", "Pif")]:
        if pg.locator(champ).is_visible():
            pg.fill(champ, nom); pg.keyboard.press("Enter"); pg.wait_for_timeout(800)

def repondre_aux_exercices(pg, combien):
    """Répond à des exercices de la page des exercices, juste ou non."""
    for _ in range(combien):
        pg.wait_for_timeout(800)
        if pg.locator("#bonus-plus-tard").is_visible():
            pg.click("#bonus-plus-tard")
        if not pg.locator("#valider").is_visible():
            pg.screenshot(path=str(VUES / "hors-ligne-exercices-sans-valider.png"))
            print("    (pas de bouton Valider à l'écran : voir vues/hors-ligne-exercices-sans-valider.png)")
            return
        champs = pg.locator("#saisie input:not([disabled])")
        if champs.count() > 0:
            for i in range(champs.count()): champs.nth(i).fill("1")
        elif pg.locator("#saisie button:not([disabled])").count() > 0:
            pg.locator("#saisie button:not([disabled])").first.click()
        if pg.locator("#valider").is_visible() and pg.locator("#valider").is_enabled():
            pg.click("#valider"); pg.wait_for_timeout(800)
        if pg.locator("#suivant").is_visible():
            pg.click("#suivant")

def copie_des_exercices(pg, qui="zoe"):
    lu = pg.evaluate(f"localStorage.getItem('algebre.progression.{qui}')")
    return json.loads(lu) if lu else None

def progression_du_serveur(qui="zoe"):
    fichier = os.path.join(DATA, "progression", qui + ".json")
    return json.load(open(fichier)) if os.path.exists(fichier) else {}

def dates(p):
    return {t.get("date") for t in (p or {}).get("historique", [])}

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
        nombre = nombre_de_la_liste()
        note(e["active"] and e["portee"] == ICI + "/" and e["fichiers"] == nombre and len(e["copies"]) == 1, f"service worker actif, portée /, une copie de {nombre} fichiers : {e}")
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

        print("3. Toujours sans réseau : « Ma séance » et des exercices (tranche H3)")
        ouvrir(pg, "/jeu-physique/?retour=/exercices#seance", 3000)
        note(attendre_texte(pg, "Pas de réseau : tes réponses sont gardées sur cet appareil, au nom de zoe.", 20), "« Ma séance » s'ouvre, au nom de zoe : " + texte(pg)[:120])
        repondre_a_la_seance(pg)
        gardees = json.loads(pg.evaluate("localStorage.getItem('jeu-physique:seance:v1:zoe')") or "[]")
        note(len(gardees) == 1, f"sa réponse est gardée sur l'appareil, à son nom ({len(gardees)})")
        pg.screenshot(path=str(VUES / "hors-ligne-seance.png"))
        ouvrir(pg, "/exercices", 3000)
        nommer(pg)
        note("Connecté : zoe" in texte(pg), "la page des exercices est au nom de zoe, la propriétaire (pas « inconnu »)")
        avant = len(dates(copie_des_exercices(pg)))
        repondre_aux_exercices(pg, 2)
        copie_ex = copie_des_exercices(pg)
        note(len(dates(copie_ex)) > avant and pg.evaluate("localStorage.getItem('algebre.envoiEnAttente.zoe')") == "1",
             f"des exercices faits : gardés sur l'appareil, en attente ({avant} → {len(dates(copie_ex))} réponses)")
        dialogues = []
        pg.once("dialog", lambda d: (dialogues.append(d.message), d.accept()))
        pg.click("#deconnexion"); pg.wait_for_timeout(3000)
        note(dialogues == ["Pas de réseau pour l'instant."] and copie_des_exercices(pg) is not None and pg.url.endswith("/exercices"),
             f"« Se déconnecter » sans réseau le dit, et n'efface rien : {dialogues}")

        print("4. Le réseau revient, session ouverte")
        demarrer()
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        note(attendre_texte(pg, "Ton parcours est gardé dans le compte zoe", 20), "le dépôt reprend : « Ton parcours est gardé dans le compte zoe »")
        pg.wait_for_timeout(2000)
        fichier = os.path.join(DATA, "journal", "zoe.jsonl")
        contenu = open(fichier).read() if os.path.exists(fichier) else ""
        note("air1" in contenu, "le fait joué sans réseau est dans journal/zoe.jsonl")
        date_seance = gardees[0]["date"] if gardees else None
        note(date_seance not in dates(progression_du_serveur()) and pg.evaluate("localStorage.getItem('jeu-physique:seance:v1:zoe')") is not None,
             "les exercices faits sans réseau partent d'abord : la réponse de la séance attend, gardée")
        ouvrir(pg, "/exercices", 3000)
        note(attendre(lambda: dates(copie_ex) <= dates(progression_du_serveur())), "à l'ouverture de la page des exercices, ses réponses partent")
        note(progression_du_serveur().get("nomApp") == "Archipel", "et le nom donné sans réseau est gardé : " + str(progression_du_serveur().get("nomApp")))
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste", 3000)
        note(attendre(lambda: date_seance in dates(progression_du_serveur())), "puis, de retour dans le jeu, la réponse de « Ma séance » part, sans rouvrir la séance")
        note(pg.evaluate("localStorage.getItem('jeu-physique:seance:v1:zoe')") is None, "et le carnet de la séance s'est vidé")
        note(progression_du_serveur().get("nomApp") == "Archipel" and dates(copie_ex) <= dates(progression_du_serveur()), "rien de la page des exercices n'est perdu")

        print("5. Le réseau revient, mais la session s'est éteinte (tranche H3)")
        arreter()
        ouvrir(pg, "/exercices", 3000)
        repondre_aux_exercices(pg, 1)
        copie_ex = copie_des_exercices(pg)
        autre = ctx.new_page(); autre.on("pageerror", lambda e: erreurs.append(str(e)))
        ouvrir(autre, "/exercices", 3000)          # une deuxième page des exercices, pour « Se déconnecter »
        jeu = ctx.new_page(); jeu.on("pageerror", lambda e: erreurs.append(str(e)))
        ouvrir(jeu, "/jeu-physique/?retour=/exercices#seance", 3000)
        repondre_a_la_seance(jeu)
        gardees = json.loads(jeu.evaluate("localStorage.getItem('jeu-physique:seance:v1:zoe')") or "[]")
        ouvrir(jeu, "/jeu-physique/?retour=/exercices#liste", 2000)
        ctx.clear_cookies()                         # la session s'est éteinte
        demarrer()
        pg.evaluate("window.dispatchEvent(new Event('online'))")
        pg.wait_for_timeout(2500)
        note(pg.locator("#session-terminee").is_visible() and pg.url.endswith("/exercices"),
             "la page des exercices ne part pas : « Ta session est terminée : tes réponses restent sur cet appareil. »")
        pg.screenshot(path=str(VUES / "hors-ligne-session-terminee.png"))
        autre.evaluate("window.dispatchEvent(new Event('online'))")
        autre.wait_for_timeout(1500)
        autre.click("#deconnexion"); autre.wait_for_timeout(2500)
        restee = copie_des_exercices(autre)
        note(autre.url.endswith("/connexion?suite=/exercices") and restee is not None and dates(copie_ex) <= dates(restee),
             "« Se déconnecter », la session éteinte : rien n'est effacé, la page mène à la connexion (relecture de H3, point 1) : " + autre.url)
        autre.close()
        jeu.evaluate("window.dispatchEvent(new Event('online'))")
        note(attendre_texte(jeu, "Personne n'est connecté. Cet appareil est celui de zoe", 20), "le jeu : « Personne n'est connecté. Cet appareil est celui de zoe… »")
        jeu.get_by_role("button", name="Me connecter").click(); jeu.wait_for_timeout(2000)
        note(jeu.url.endswith("/connexion"), "« Me connecter » dans le jeu mène à la connexion : " + jeu.url)
        pg.click("#me-connecter"); pg.wait_for_timeout(2000)
        note(pg.url.endswith("/connexion?suite=/exercices"), "« Me connecter » dans les exercices mène à la connexion, et y reviendra : " + pg.url)
        connecter(ctx, "zoe", "zoe12345")
        ouvrir(pg, "/exercices", 3000)
        ouvrir(jeu, "/jeu-physique/?retour=/exercices#liste", 3000)
        serveur_zoe = progression_du_serveur()
        note(attendre(lambda: dates(copie_ex) <= dates(progression_du_serveur()) and (gardees[0]["date"] if gardees else "?") in dates(progression_du_serveur())),
             f"après la connexion, tout part : les exercices et la réponse de la séance ({len(gardees)} gardée)")
        jeu.close()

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
        note(attendre_texte(pg, "Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement.", 10), "le jeu le dit : « Une nouvelle version du jeu est prête… » (H3)")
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
        note(e["active"] and len(e["copies"]) == 1 and e["fichiers"] == nombre_de_la_liste(), f"et la copie est bien là, complète : {e}")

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

        print("R3. Lou, connectée sur l'appareil de zoe, perd le réseau pendant sa visite (relecture de H3, point 3)")
        connecter(ctx, "lou", "lou12345")
        ouvrir(pg, "/jeu-physique/?retour=/exercices", 3000)
        # Le bouton de la séance : « Lancer ma séance » sur « Aujourd'hui », l'accueil d'un enfant depuis
        # le 18/12 (V2-C), ou « Ma séance… » sur les portes (20/12/2026 : le banc n'attendait que le second).
        LA_SEANCE = re.compile("^Ma séance|^Lancer ma séance")
        pg.get_by_role("button", name=LA_SEANCE).first.wait_for(timeout=20000)  # la classe de lou, dite par l'hôte
        arreter()
        pg.get_by_role("button", name=LA_SEANCE).first.click()  # dans la même page : la visite continue
        note(attendre_texte(pg, "Pas de réseau : tes réponses sont gardées sur cet appareil, au nom de lou.", 20), "« Ma séance » reste au nom de lou, pas de zoe : " + texte(pg)[:120])
        repondre_a_la_seance(pg)
        de_lou = json.loads(pg.evaluate("localStorage.getItem('jeu-physique:seance:v1:lou')") or "[]")
        de_zoe = json.loads(pg.evaluate("localStorage.getItem('jeu-physique:seance:v1:zoe')") or "[]")
        note(len(de_lou) == 1 and de_zoe == [], f"sa réponse est gardée à son nom ({len(de_lou)}), rien au nom de zoe ({len(de_zoe)})")
        demarrer()
        pg.get_by_role("button", name="Suivant").click()
        repondre_a_la_seance(pg)
        date_de_lou = de_lou[0]["date"] if de_lou else "?"
        note(attendre(lambda: date_de_lou in dates(progression_du_serveur("lou"))) and date_de_lou not in dates(progression_du_serveur("zoe")),
             "au retour du réseau, elle part dans progression/lou.json, pas dans celle de zoe")
        connecter(ctx, "zoe", "zoe12345")
        ouvrir(pg, "/jeu-physique/?retour=/exercices#liste")
        attendre_texte(pg, "Prêt à jouer sans réseau.", 20)

        # Depuis le 20/12/2026, la copie est pour tout appareil où le site sert le jeu : le
        # rattachement ne règle plus que la donnée (journal/2026-12-20-installable-et-synchro.md).
        print("D2. « Ce n'est pas mon appareil » : l'appareil est détaché, la copie reste")
        pg.get_by_text("Ce n'est pas mon appareil").click()
        pg.wait_for_timeout(2500)
        e = etat_sw(pg)
        detache = pg.evaluate("localStorage.getItem('jeu-physique:joueur:v1')") is None
        note(detache and e["active"] and len(e["copies"]) == 1 and e["fichiers"] == nombre_de_la_liste() and "Prêt à jouer sans réseau." in texte(pg),
             f"plus rattaché ({detache}), mais la copie et le service worker restent : {e}")

        print("D2. Un appareil non rattaché : il reçoit la copie aussi")
        ctx2 = b.new_context()
        connecter(ctx2, "leo", "leo12345")
        pg2 = ctx2.new_page()
        pg2.goto(ICI + "/")
        pg2.get_by_role("button", name="Non").click()
        ouvrir(pg2, "/jeu-physique/?retour=/exercices#liste")
        pret = attendre_texte(pg2, "Prêt à jouer sans réseau.", 60)
        e = etat_sw(pg2)
        detache = pg2.evaluate("localStorage.getItem('jeu-physique:joueur:v1')") is None
        note(pret and detache and e["active"] and e["fichiers"] == nombre_de_la_liste(), f"la copie est prête, l'appareil reste sans propriétaire ({detache}) : {e}")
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
