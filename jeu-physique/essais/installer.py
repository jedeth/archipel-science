# -*- coding: utf-8 -*-
# =============================================================================
# INSTALLER LE JEU : l'icône et le manifeste de la route A, tranche H2 (20/12/2026)
# =============================================================================
# Conception : olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md (D6, § 5.5).
# Le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs), sur des données jetables, avec l'élève
# d'essai zoe (2nde) ; le jeu compilé de ce dépôt ; Chrome.
#   1. sans connexion : le manifeste et les icônes s'ouvrent, le reste du jeu non ;
#   2. zoe se connecte, « Oui, c'est le mien », « Prêt à jouer sans réseau. » ;
#   3. Chrome lit le manifeste sans erreur et juge le site installable (DevTools : getAppManifest,
#      getInstallabilityErrors) ;
#   4. « Installer le jeu sur cet appareil » : le bouton vient quand le navigateur offre d'installer
#      (Chrome l'offre souvent de lui-même ; le banc simule l'offre pour toucher le bouton sans ouvrir
#      la vraie fenêtre de Chrome), la fenêtre s'ouvre au toucher, puis « Le jeu est installé… » ;
#   5. le serveur arrêté : le manifeste et les icônes viennent de la copie ;
#   6. les captures : l'écran d'accueil d'un téléphone (l'icône découpée en cercle, en carré
#      arrondi, en goutte, et la zone sûre d'Android), l'écran de lancement, l'icône d'un PC.
# AVANT : « npm run build » dans jeu-physique/. Photos dans essais/captures/ (installer-*.png).
#   py -3.12 essais/installer.py        (sur le serveur : python3 essais/installer.py)
# =============================================================================
import base64, json, os, shutil, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4178"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="installer-")
bilan = []

def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne
def arreter():
    serveur.terminate(); serveur.wait()

def statut_sans_cookie(chemin):
    """Le code de réponse d'une adresse demandée sans cookie, sans suivre de renvoi."""
    class SansRenvoi(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k): return None
    try:
        return urllib.request.build_opener(SansRenvoi).open(ICI + chemin).status
    except urllib.error.HTTPError as e:
        return e.code

def ouvrir_un_profil(p, dossier, **options):
    """Chrome avec un VRAI profil (un dossier), comme celui d'un enfant : dans une fenêtre privée
    (le contexte ordinaire de Playwright), Chrome refuse d'installer un site (« in-incognito »).
    Le même Chrome que les autres essais (essais/commun.py, ouvrir_le_navigateur)."""
    reglages = ["--no-sandbox"]
    chemin = os.environ.get("CHROME")
    if chemin:
        return p.chromium.launch_persistent_context(dossier, executable_path=chemin, args=reglages, **options)
    try:
        return p.chromium.launch_persistent_context(dossier, channel="chrome", args=reglages, **options)
    except Exception:
        for nom in ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]:
            if shutil.which(nom):
                return p.chromium.launch_persistent_context(dossier, executable_path=shutil.which(nom), args=reglages, **options)
        sys.exit("Chrome est introuvable. Installe-le, ou donne son chemin dans la variable d'environnement CHROME.")

def connecter(p, ctx, qui, mdp):
    parent = p.request.new_context()
    parent.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = parent.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    parent.dispose()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code":
        assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def data_url(chemin):
    return "data:image/png;base64," + base64.b64encode(Path(chemin).read_bytes()).decode("ascii")

manifeste = json.loads((JEU / "dist" / "manifest.webmanifest").read_text(encoding="utf-8"))
ICONES = JEU / "dist" / "icones"

demarrer()
try:
    print("1. Sans connexion")
    note(statut_sans_cookie("/jeu-physique/manifest.webmanifest") == 200, "le manifeste s'ouvre sans connexion")
    for icone in manifeste["icons"]:
        note(statut_sans_cookie("/jeu-physique/" + icone["src"]) == 200, f"l'icône {icone['src']} s'ouvre sans connexion")
    for chemin in ["/jeu-physique/index.html", "/jeu-physique/sw.js", "/exercices"]:
        note(statut_sans_cookie(chemin) == 302, f"{chemin} reste derrière la garde")

    with sync_playwright() as p:
        ctx = ouvrir_un_profil(p, str(Path(DATA) / "profil"), viewport={"width": 412, "height": 860}, is_mobile=True, has_touch=True, device_scale_factor=2)
        connecter(p, ctx, "zoe", "zoe12345")
        pg = ctx.pages[0] if ctx.pages else ctx.new_page()
        # L'offre d'installer, simulée (étape 4) : un Chrome sans écran ne la fait pas de lui-même.
        # Le faux évènement a les deux choses que le jeu utilise : prompt() et userChoice.
        pg.add_init_script("""
          window.__fenetreOuverte = false;
          window.__offrir = () => {
            const e = new Event('beforeinstallprompt', { cancelable: true });
            e.prompt = async () => { window.__fenetreOuverte = true; };
            e.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
            window.dispatchEvent(e);
            return e.defaultPrevented;
          };
        """)

        print("2. La copie")
        pg.goto(ICI + "/")
        pg.wait_for_timeout(2500)
        note("/jeu-physique/" in pg.url, "« / » mène zoe au jeu (l'adresse de départ du manifeste)")
        note(pg.title() == "Archipel science", f"l'onglet dit « Archipel science » ({pg.title()})")
        pg.get_by_role("button", name="Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        pg.goto("about:blank")
        pg.goto(ICI + "/jeu-physique/?retour=/exercices#liste")
        pret = False
        for _ in range(60):
            if "Prêt à jouer sans réseau." in texte(pg):
                pret = True; break
            pg.wait_for_timeout(1000)
        note(pret, "« Prêt à jouer sans réseau. »")

        print("3. Ce que Chrome en pense")
        cdp = ctx.new_cdp_session(pg)
        lu = cdp.send("Page.getAppManifest")
        note(lu.get("url", "").endswith("/jeu-physique/manifest.webmanifest") and not lu.get("errors"), f"Chrome lit le manifeste sans erreur ({lu.get('errors')})")
        erreurs = cdp.send("Page.getInstallabilityErrors").get("installabilityErrors", [])
        note(erreurs == [], f"Chrome juge le site installable ({[e.get('errorId') for e in erreurs]})")
        nom = pg.evaluate("fetch('/jeu-physique/manifest.webmanifest').then(r => r.json()).then(m => m.name)")
        note(nom == "Archipel science", "le manifeste dit « Archipel science »")

        print("4. « Installer le jeu sur cet appareil »")
        bouton = pg.get_by_role("button", name="Installer le jeu sur cet appareil")
        # Avec un vrai profil, Chrome offre souvent d'installer de lui-même (« beforeinstallprompt ») :
        # le bouton est alors déjà là. Sinon, l'offre simulée le fait venir. Dans les deux cas, on
        # touche ensuite le bouton avec l'offre simulée (la vraie ouvrirait une fenêtre de Chrome).
        print("    Chrome a offert d'installer de lui-même :", "oui" if bouton.count() == 1 else "non")
        note(pg.evaluate("window.__offrir()"), "le jeu garde l'offre (pas de bandeau du navigateur)")
        pg.wait_for_timeout(300)
        note(bouton.count() == 1, "le bouton vient, sous « Prêt à jouer sans réseau. »")
        bouton.scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / "installer-bouton.png"))
        bouton.click()
        pg.wait_for_timeout(500)
        note(pg.evaluate("window.__fenetreOuverte"), "le toucher ouvre la fenêtre d'installation du navigateur")
        note(bouton.count() == 0, "le bouton s'en va (une offre ne sert qu'une fois)")
        pg.evaluate("window.dispatchEvent(new Event('appinstalled'))")
        pg.wait_for_timeout(300)
        note("Le jeu est installé : son icône « Archipel » est sur l'écran de cet appareil." in texte(pg), "« Le jeu est installé… »")

        print("5. Sans réseau")
        arreter()
        pg.wait_for_timeout(500)
        lus = pg.evaluate("""async (adresses) => {
          const r = {};
          for (const a of adresses) { try { r[a] = (await fetch(a)).status; } catch { r[a] = 'réseau'; } }
          return r;
        }""", ["/jeu-physique/manifest.webmanifest"] + ["/jeu-physique/" + i["src"] for i in manifeste["icons"]] + ["/jeu-physique/icones/apple-touch-icon.png"])
        note(all(v == 200 for v in lus.values()), f"le manifeste et les icônes viennent de la copie ({lus})")
        pg.goto(ICI + "/")
        pg.wait_for_timeout(2500)
        note("/jeu-physique/" in pg.url and len(texte(pg)) > 50, "le jeu s'ouvre sur « / » sans réseau (l'icône installée l'ouvre là)")

        print("6. Les captures")
        cap = ctx.new_page()
        cap.set_viewport_size({"width": 420, "height": 860})
        decoupable = data_url(ICONES / "icone-decoupable-512.png")
        ordinaire = data_url(ICONES / "icone-512.png")
        formes = [("cercle", "50%"), ("carré arrondi", "22%"), ("goutte", "50% 50% 50% 12%")]
        tuiles = "".join(
            f'<figure><img src="{decoupable}" style="border-radius:{rayon}"><figcaption>{manifeste["short_name"]}</figcaption><small>{nom}</small></figure>'
            for nom, rayon in formes)
        cap.set_content(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>
          body{{margin:0;font:14px system-ui,sans-serif;background:linear-gradient(#22324a,#3d5876);color:#fff}}
          h2{{font-weight:500;font-size:15px;margin:18px 16px 6px}}
          .grille{{display:flex;gap:22px;padding:10px 16px;flex-wrap:wrap}}
          figure{{margin:0;text-align:center;width:84px}} figure img{{width:64px;height:64px;display:block;margin:0 auto 6px}}
          figcaption{{font-size:13px}} small{{display:block;opacity:.6;font-size:10px;margin-top:2px}}
          .zone{{position:relative;width:200px;height:200px;margin:6px 16px}} .zone img{{width:200px;height:200px}}
          .zone::after{{content:"";position:absolute;left:20px;top:20px;width:160px;height:160px;border-radius:50%;border:2px dashed #ffeb3b}}
          .lancement{{margin:10px 16px;width:180px;height:300px;border-radius:14px;background:{manifeste['background_color']};color:#1f2430;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}}
          .lancement img{{width:96px;height:96px;border-radius:50%}}
          .pc{{display:flex;align-items:center;gap:10px;margin:6px 16px;background:#e9e6de;color:#1f2430;border-radius:8px;padding:8px 10px;width:fit-content}} .pc img{{width:32px;height:32px}}
        </style>
        <h2>L'écran d'accueil d'un téléphone Android (l'icône découpable, trois formes)</h2>
        <div class="grille">{tuiles}</div>
        <h2>La zone sûre d'Android (le cercle jaune : ce qui n'est jamais rogné)</h2>
        <div class="zone"><img src="{decoupable}"></div>
        <h2>L'écran de lancement, puis la barre de tâches d'un PC</h2>
        <div style="display:flex;align-items:flex-start">
          <div class="lancement"><img src="{decoupable}"><b>{manifeste['name']}</b></div>
          <div class="pc"><img src="{ordinaire}"><span>{manifeste['name']}</span></div>
        </div>""")
        cap.wait_for_timeout(300)
        cap.screenshot(path=str(CAPTURES / "installer-ecran-d-accueil.png"), full_page=True)
        note(True, "captures : installer-bouton.png, installer-ecran-d-accueil.png")
        ctx.close()
finally:
    if serveur and serveur.poll() is None:
        arreter()
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{sum(bilan)} sur {len(bilan)} vérifications réussies")
sys.exit(0 if all(bilan) else 1)
