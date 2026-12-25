# -*- coding: utf-8 -*-
# =============================================================================
# L'APPLI INSTALLABLE PARTOUT (20/12/2026, journal/2026-12-20-installable-et-synchro.md)
# =============================================================================
# Jérôme, sur son téléphone Android (compte parent, jeu ouvert) : « installation pas possible ».
# La copie (le service worker dont le navigateur a besoin pour installer) n'était préparée que sur
# un appareil rattaché à un enfant. Depuis, elle l'est sur tout appareil où le site sert le jeu ; le
# rattachement ne règle plus que la donnée. Ce banc le vérifie, avec le VRAI serveur de l'appli
# (essais/serveur_hors_ligne.mjs), sur des données jetables, le jeu compilé et Chrome, chaque
# personne dans SON profil (un vrai dossier : dans une fenêtre privée, Chrome refuse d'installer) :
#   P. le parent : « / » mène à sa page, qui porte le manifeste (le même que le jeu) : Chrome juge
#      le site installable DEPUIS sa page, avant même que le jeu ait été ouvert (ajouté le 20/12,
#      décision de Jérôme) ; « Jouer » ouvre le jeu ; la copie se prépare, le service
#      worker a la portée « / » (celle de l'adresse de départ du manifeste) et contrôle les pages ;
#      Chrome lit le manifeste sans erreur et juge le site installable ; le bouton vient ; puis le
#      jeu ouvert SEUL (sans adresse de retour) : pas de bouton de retour, mais la copie et
#      l'installation ; sa page, revue, reste installable et n'est jamais dans la copie ; sans
#      réseau, le manifeste, les icônes et le jeu viennent de la copie ;
#   E. une élève, depuis l'exerciseur, « Oui, c'est le mien » : tout comme avant, et le bouton de
#      retour est là ;
#   N. un élève qui répond « Non » : l'appareil reste sans propriétaire, mais il a la copie et
#      s'installe.
# Deux photos dans essais/captures/ : installable-direct.png, installable-exerciseur.png.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/installable_partout.py        (sur le serveur : python3 essais/installable_partout.py)
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4178"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="installable-")
RETOUR = "← Revenir aux exercices"
PRET = "Prêt à jouer sans réseau."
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

def ouvrir_un_profil(p, dossier):
    """Chrome avec un VRAI profil, comme dans installer.py (le même Chrome que les autres essais)."""
    options = dict(viewport={"width": 412, "height": 860}, is_mobile=True, has_touch=True, device_scale_factor=2)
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
    """Le parent se connecte d'un mot de passe ; un élève, avec le code que le parent lui donne."""
    if qui != "parent":
        parent = p.request.new_context()
        parent.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        code = parent.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
        parent.dispose()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code":
        assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def la_page(ctx):
    pg = ctx.pages[0] if ctx.pages else ctx.new_page()
    # L'offre d'installer, simulée comme dans installer.py : un Chrome sans écran ne la fait pas de
    # lui-même. Le faux évènement a les deux choses que le jeu utilise : prompt() et userChoice.
    pg.add_init_script("""
      window.__offrir = () => {
        const e = new Event('beforeinstallprompt', { cancelable: true });
        e.prompt = async () => {};
        e.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
        window.dispatchEvent(e);
        return e.defaultPrevented;
      };
    """)
    return pg

def ouvrir(pg, chemin):
    """Un vrai chargement : une adresse qui ne change que par son « # » ne recharge pas la page
    (la liste, où sont « Prêt » et le bouton de retour, ne viendrait pas)."""
    pg.goto("about:blank")
    pg.goto(ICI + chemin)

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def attendre_texte(pg, morceau, delai=60):
    fin = time.time() + delai
    while time.time() < fin:
        if morceau in texte(pg): return True
        pg.wait_for_timeout(500)
    return False

def nombre_de_la_liste():
    """Le nombre de fichiers de la copie, lu dans dist/sw.js."""
    for ligne in open(JEU / "dist" / "sw.js", encoding="utf-8"):
        if ligne.startswith("const LISTE = "):
            return len(json.loads(ligne[len("const LISTE = "):].rstrip().rstrip(";")))

def etat_sw(pg):
    return pg.evaluate("""async () => {
      const r = await navigator.serviceWorker.getRegistration('/');
      const copies = (await caches.keys()).filter((n) => n.startsWith('archipel-copie-'));
      let n = 0; for (const c of copies) n += (await (await caches.open(c)).keys()).length;
      return { active: !!(r && r.active), portee: r ? r.scope : null,
               controle: !!navigator.serviceWorker.controller, copies: copies.length, fichiers: n };
    }""")

def ce_que_chrome_en_pense(ctx, pg, qui):
    """Le manifeste lu sans erreur, et le site jugé installable (les outils de Chrome, DevTools)."""
    cdp = ctx.new_cdp_session(pg)
    lu = cdp.send("Page.getAppManifest")
    note(lu.get("url", "").endswith("/jeu-physique/manifest.webmanifest") and not lu.get("errors"), f"{qui} : Chrome lit le manifeste sans erreur ({lu.get('errors')})")
    erreurs = cdp.send("Page.getInstallabilityErrors").get("installabilityErrors", [])
    note(erreurs == [], f"{qui} : Chrome juge le site installable ({[e.get('errorId') for e in erreurs]})")
    cdp.detach()

def le_bouton(pg, qui, photo=None):
    """L'offre du navigateur (simulée) fait venir « Installer le jeu sur cet appareil »."""
    bouton = pg.get_by_role("button", name="Installer le jeu sur cet appareil")
    if bouton.count() == 0:
        pg.evaluate("window.__offrir()")
        pg.wait_for_timeout(300)
    note(bouton.count() == 1, f"{qui} : le bouton « Installer le jeu sur cet appareil » vient")
    if photo and bouton.count() == 1:
        bouton.scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / photo))

def la_copie_est_prete(pg, qui):
    note(attendre_texte(pg, PRET), f"{qui} : « {PRET} »")
    e = etat_sw(pg)
    note(e["active"] and e["copies"] == 1 and e["fichiers"] == nombre_de_la_liste(), f"{qui} : la copie est complète ({e['fichiers']} fichiers sur {nombre_de_la_liste()})")
    return e

def sans_reseau(pg, qui):
    """Le serveur arrêté : le manifeste, les icônes et le jeu viennent de la copie."""
    arreter()
    pg.wait_for_timeout(500)
    manifeste = json.loads((JEU / "dist" / "manifest.webmanifest").read_text(encoding="utf-8"))
    lus = pg.evaluate("""async (adresses) => {
      const r = {};
      for (const a of adresses) { try { r[a] = (await fetch(a)).status; } catch { r[a] = 'réseau'; } }
      return r;
    }""", ["/jeu-physique/manifest.webmanifest"] + ["/jeu-physique/" + i["src"] for i in manifeste["icons"]])
    note(all(v == 200 for v in lus.values()), f"{qui}, sans réseau : le manifeste et les icônes viennent de la copie ({lus})")
    pg.goto(ICI + "/")
    pg.wait_for_timeout(2500)
    note("/jeu-physique/" in pg.url and len(texte(pg)) > 50, f"{qui}, sans réseau : « / » (l'adresse de départ de l'icône) ouvre le jeu de la copie ({pg.url})")
    demarrer()

demarrer()
try:
    with sync_playwright() as p:
        print("P. Le parent, sur son téléphone")
        ctx = ouvrir_un_profil(p, str(Path(DATA) / "profil-parent"))
        connecter(p, ctx, "parent", "papa1234")
        pg = la_page(ctx)
        pg.goto(ICI + "/")
        pg.wait_for_timeout(1500)
        note(pg.url.endswith("/parent"), f"« / » mène le parent à sa page ({pg.url})")
        note(not pg.evaluate("!!navigator.serviceWorker.controller"), "sa page, sur un téléphone neuf : pas encore de service worker")
        ce_que_chrome_en_pense(ctx, pg, "la page du parent, avant le jeu")
        pg.get_by_role("link", name="Jouer").click()
        pg.wait_for_url("**/jeu-physique/**")
        ouvrir(pg, pg.url.split("#")[0][len(ICI):] + "#liste")
        e = la_copie_est_prete(pg, "le parent")
        note(e["portee"] == ICI + "/", f"le service worker a la portée « / », celle de l'adresse de départ du manifeste ({e['portee']})")
        # Depuis le retrait de l'ancienne appli (23/12/2026), « ← Revenir aux exercices » n'existe plus : seul le parent
        # en aperçu a un lien qui quitte le jeu (« ← Ma page », src/lib/retour.js).
        note(pg.get_by_role("link", name=RETOUR).count() == 0, "le jeu ouvert par « Jouer » n'a plus de lien vers les exercices (retirés le 23/12)")
        ce_que_chrome_en_pense(ctx, pg, "le parent")
        le_bouton(pg, "le parent")
        print("P. Le même téléphone, le jeu ouvert seul (sans adresse de retour)")
        ouvrir(pg, "/jeu-physique/index.html#liste")
        note(attendre_texte(pg, PRET, 20), f"le jeu ouvert seul : « {PRET} »")
        note(pg.get_by_role("link", name=RETOUR).count() == 0, "le jeu ouvert seul n'a pas de bouton de retour (nulle part où revenir)")
        note(etat_sw(pg)["controle"], "la page est contrôlée par le service worker")
        ce_que_chrome_en_pense(ctx, pg, "le jeu ouvert seul")
        le_bouton(pg, "le jeu ouvert seul", "installable-direct.png")
        # Sa page reçoit ses fichiers du réseau, jamais de la copie (estUnePageDeJeu, relecture de
        # H1, point 5) : la vérification sans réseau, plus bas, part donc d'une page du jeu.
        ouvrir(pg, "/parent")
        pg.wait_for_timeout(1500)
        note(pg.title() == "Page parent", f"sa page, la copie prête, vient du serveur ({pg.title()})")
        ce_que_chrome_en_pense(ctx, pg, "la page du parent, la copie prête")
        gardees = pg.evaluate("""async () => {
          const r = [];
          for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) r.push(new URL(q.url).pathname);
          return r.filter((c) => c.startsWith('/parent'));
        }""")
        note(gardees == [], f"sa page n'est jamais dans la copie ({gardees})")
        # Une page du jeu, d'où partira la vérification sans réseau. Avant le retrait (23/12/2026), c'était
        # « /exercices » ; pour un parent, cette adresse mène désormais à sa page, qui reçoit ses fichiers du
        # réseau, jamais de la copie (voir plus haut) : on prend donc le jeu lui-même.
        pg.goto(ICI + "/jeu-physique/?retour=/")
        pg.wait_for_timeout(1500)
        note(etat_sw(pg)["controle"], "le jeu est contrôlé aussi (la portée couvre le site)")
        sans_reseau(pg, "le parent")
        ctx.close()

        print("E. Une élève, depuis l'exerciseur, sur son appareil")
        ctx = ouvrir_un_profil(p, str(Path(DATA) / "profil-zoe"))
        connecter(p, ctx, "zoe", "zoe12345")
        pg = la_page(ctx)
        pg.goto(ICI + "/")
        pg.wait_for_timeout(2500)
        note("/jeu-physique/?retour=/" in pg.url, f"« / » la mène au jeu, avec l'adresse de retour ({pg.url})")
        pg.get_by_role("button", name="Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        ouvrir(pg, "/jeu-physique/?retour=/#liste")
        la_copie_est_prete(pg, "zoe")
        note(pg.evaluate("localStorage.getItem('jeu-physique:joueur:v1')") == "zoe", "l'appareil est rattaché à zoe, comme avant")
        note(pg.get_by_role("link", name=RETOUR).count() == 0, "plus de lien vers l'exerciseur, retiré le 23/12")
        ce_que_chrome_en_pense(ctx, pg, "zoe")
        le_bouton(pg, "zoe", "installable-exerciseur.png")
        sans_reseau(pg, "zoe")
        ctx.close()

        print("N. Un élève qui répond « Non » : l'appareil n'est pas le sien")
        ctx = ouvrir_un_profil(p, str(Path(DATA) / "profil-leo"))
        connecter(p, ctx, "leo", "leo12345")
        pg = la_page(ctx)
        pg.goto(ICI + "/")
        pg.wait_for_timeout(2500)
        pg.get_by_role("button", name="Non").click()
        pg.wait_for_timeout(1000)
        ouvrir(pg, "/jeu-physique/?retour=/#liste")
        la_copie_est_prete(pg, "leo")
        note(pg.evaluate("localStorage.getItem('jeu-physique:joueur:v1')") is None, "l'appareil reste sans propriétaire : la donnée suit toujours le rattachement")
        ce_que_chrome_en_pense(ctx, pg, "leo")
        ctx.close()
finally:
    if serveur and serveur.poll() is None:
        arreter()
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{sum(bilan)} sur {len(bilan)} vérifications réussies")
sys.exit(0 if all(bilan) else 1)
