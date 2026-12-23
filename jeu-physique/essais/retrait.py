# -*- coding: utf-8 -*-
# =============================================================================
# LE RETRAIT DE L'ANCIENNE APPLI : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md, seconde PR)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. UNE ANCIENNE INSTALLATION MISE À JOUR (leo, 4e) : l'ancienne page des exercices avait laissé sa copie en
#      attente (faite sans réseau, avec son nom d'application), et la séance une réponse en attente. Le jeu
#      s'ouvre : les deux remontent au serveur, rien ne se perd, les marques s'effacent.
#   2. UNE JOURNÉE DE CE2 (noe), DE 4e (leo), DE 2nde (zoe) : « / » mène au jeu, « Aujourd'hui », la séance en
#      ligne puis hors ligne, puis le réseau revenu ; l'ancienne page n'est jamais ouverte, aucun de ses
#      modules n'est demandé.
#   3. L'ÉTAPE DORÉE ET LE DEVOIR SANS L'ANCIENNE PAGE (zoe) : « /?geste=DIST » ouvre la série de p1 ; une
#      réponse juste rend DIST maîtrisée : c'est la séance qui écrit « validees » ; le devoir avance et finit.
#   4. UNE PROGRESSION ANCIENNE (zoe : dragon, records, nom, sessions…) traverse la journée sans perdre un champ.
#   5. LES ADRESSES : « /exercices » (élève), « /exercices?apercu=… » (parent), « ?suite=/exercices » à la
#      connexion arrivent au bon endroit.
#   6. LA PAGE DU PARENT, entière, sans erreur ; l'aperçu des trois enfants dans le jeu, avec « ← Ma page »,
#      sans rien écrire.
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/retrait.py
# Les photos vont dans essais/captures/ (retrait-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4195"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="retrait-")
ANCIENS_MODULES = re.compile(r"/js/(interface|stockage|defi|saisie|trous|tuiles|porte|routage|fiche|ecran-physique|asteroides)\.js")

bilan = []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

maintenant = datetime.now(timezone.utc)
iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%S.000Z")
hier = iso(maintenant - timedelta(days=1))
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
def ecrire(qui, p):
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f: json.dump(p, f)
def lire(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), encoding="utf-8") as f: return json.load(f)
def octets(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), "rb") as f: return f.read()
base = lambda modifieLe: {"version": 2, "modifieLe": modifieLe, "serie": 0, "competences": {}, "historique": [], "sessions": [], "niveauxOuverts": [1], "validees": {}}

# zoe (2nde) : une progression ancienne, riche ; DIST a 9 réponses justes (une de plus la rend maîtrisée).
ZOE = {**base("2026-12-20T10:00:00.000Z"), "nomApp": "Mon appli", "creature": {"nom": "Pif", "stade": 3}, "defis": {"records": {"1": {"justes": 12, "date": "2026-11-20"}}, "parties": [{"niveau": 1, "justes": 12, "items": 14, "duree": 90000, "date": "2026-11-20"}]},
       "physique": {"fiches": {"chute_libre": True}}, "sessions": [{"date": "2026-11-20", "items": 10}], "niveauxOuverts": [1, 2, 3], "routage_en_cours": None,
       "competences": {"DIST": {"tentatives": [{"juste": True, "code": None, "temps": 5000, "mode": "trous", "date": hier, "forme": "nue"} for _ in range(9)]}}}
ecrire("zoe", ZOE)
ecrire("noe", base("2026-12-20T10:00:00.000Z"))
ecrire("leo", base("2026-12-10T10:00:00.000Z"))

serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()

def code_pour(nav, qui):
    p = nav.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    return code

def connecter(nav, ctx, qui, mdp):
    code = code_pour(nav, qui)
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def attendre(condition, delai=20.0):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.25)
    return False

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)

        def page_d_eleve(qui, mdp):
            ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
            connecter(nav, ctx, qui, mdp)
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: erreurs.append(f"{qui} : {str(e)[:300]}"))
            pg.demandes = []
            pg.on("request", lambda r: pg.demandes.append(r.url))
            pg.pages = []
            pg.on("framenavigated", lambda fr: pg.pages.append(fr.url) if fr == pg.main_frame else None)
            return ctx, pg

        def oui_c_est_le_mien(pg):
            pg.wait_for_timeout(1200)
            if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)

        def ecrire_dans(pg, latex, rang):
            pg.evaluate("([l, r]) => { const c = document.querySelectorAll('.seance math-field')[r]; c.value = l; c.dispatchEvent(new Event('input', { bubbles: true })); }", [latex, rang])
            pg.wait_for_timeout(120)

        # Répond à l'exercice affiché (des « 1 », ou le premier choix), puis passe au suivant.
        def repondre(pg, valeurs=None):
            pg.wait_for_selector(".seance .gabarit", timeout=30000); pg.wait_for_timeout(400)
            n = pg.locator(".seance math-field").count()
            if n > 0:
                for r in range(n): ecrire_dans(pg, (valeurs or ["1"] * n)[r], r)
                pg.locator(".seance .pave button", has_text="Valider").click()
            elif pg.locator(".seance .tuile").count() > 0:
                for t in pg.locator(".seance .tuile").all()[:2]: t.click(); pg.wait_for_timeout(100)
                pg.locator(".seance button", has_text="Valider").last.click()
            else:
                pg.locator(".seance .proposition").first.click(); pg.locator(".seance button", has_text="Valider").last.click()
            pg.wait_for_selector(".seance .verdict", timeout=20000); pg.wait_for_timeout(900)
            return " ".join(pg.inner_text(".seance .verdict").split())

        def suivant(pg):
            pg.locator(".seance button.bouton-principal").last.click(); pg.wait_for_timeout(900)

        def jamais_l_ancienne_page(pg, qui):
            vus = [u for u in pg.demandes if ANCIENS_MODULES.search(urlparse(u).path)]
            pages = [u for u in pg.pages if urlparse(u).path == "/exercices"]
            note(vus == [] and pages == [], f"{qui} : l'ancienne page n'est jamais ouverte, aucun de ses modules demandé ({len(pg.demandes)} demandes)")

        # ------------------------------------------------------------------------------------------
        print("1. UNE ANCIENNE INSTALLATION MISE À JOUR (leo)")
        ctx, pg = page_d_eleve("leo", "leo12345")
        pg.goto(ICI + "/connexion"); pg.wait_for_timeout(500)
        copie = {**base("2026-12-15T10:00:00.000Z"), "nomApp": "Vieille appli", "creature": {"nom": "Rex", "stade": 1},
                 "historique": [{"gabarit": "N1_DIST_DEV", "coefficients": {"k": 2, "a": 3}, "juste": True, "code": None, "temps": 4000, "date": "2026-12-15T09:00:00.000Z", "forme": "nue"}],
                 "competences": {"DIST": {"tentatives": [{"juste": True, "code": None, "temps": 4000, "mode": "trous", "date": "2026-12-15T09:00:00.000Z", "forme": "nue"}]}}}
        en_attente = [{"item": {"gabarit": "pui-valeur", "coefficients": {"a": 3, "n": 2}, "facon": "trous"}, "jugement": {"verdict": "juste", "erreur": None}, "tempsMs": 3000, "date": "2026-12-16T09:00:00.000Z"}]
        pg.evaluate("([c, a]) => { localStorage.setItem('algebre.progression.leo', c); localStorage.setItem('algebre.envoiEnAttente.leo', '1'); localStorage.setItem('jeu-physique:seance:v1:leo', a); localStorage.setItem('jeu-physique:joueur', JSON.stringify({ compte: 'leo' })); }", [json.dumps(copie), json.dumps(en_attente)])
        pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
        ok = attendre(lambda: {"N1_DIST_DEV", "pui-valeur"} <= {t["gabarit"] for t in lire("leo")["historique"]}, 30)
        leo = lire("leo")
        note(ok, f"la copie de l'ancienne page et la réponse de la séance sont au serveur : {[t['gabarit'] for t in leo['historique']]}")
        note(leo.get("nomApp") == "Vieille appli" and leo.get("creature") == {"nom": "Rex", "stade": 1}, f"ce qui n'est pas une réponse aussi (nom : {leo.get('nomApp')}, dragon : {leo.get('creature')})")
        marques = pg.evaluate("() => [localStorage.getItem('algebre.envoiEnAttente.leo'), localStorage.getItem('jeu-physique:seance:v1:leo')]")
        note(marques[0] is None and marques[1] in (None, "[]"), f"les marques d'attente sont effacées ({marques})")

        # ------------------------------------------------------------------------------------------
        print("2. UNE JOURNÉE : 4e (leo), CE2 (noe), 2nde (zoe)")
        par = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        devoir = par.request.post(ICI + "/api/parent/devoirs/zoe", data={"niveaux": [1], "nombre": 1, "echeance": "2099-01-01"}).json()
        pages = {"leo": (ctx, pg)}
        for qui, mdp in [("noe", "noe12345"), ("zoe", "zoe12345")]:
            pages[qui] = page_d_eleve(qui, mdp)
        for qui in ["leo", "noe", "zoe"]:
            ctx, pg = pages[qui]
            pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
            ici = urlparse(pg.url)
            note(ici.path == "/jeu-physique/" and parse_qs(ici.query).get("retour") == ["/"], f"{qui} : « / » mène au jeu ({pg.url[len(ICI):]})")
            pg.wait_for_selector("text=Ta séance", timeout=20000); pg.wait_for_timeout(800)
            note(pg.locator("a", has_text="Exercices").count() == 0 and pg.locator("a", has_text="exercices de calcul").count() == 0, f"{qui} : plus aucun lien vers les exercices")
            pg.screenshot(path=str(CAPTURES / f"retrait-1-aujourdhui-{qui}.png"))
            pg.get_by_role("button", name=re.compile("Lancer ma séance|Encore une séance")).first.click()
            avant = len(lire(qui)["historique"])
            repondre(pg); suivant(pg); repondre(pg)
            note(attendre(lambda: len(lire(qui)["historique"]) >= avant + 2), f"{qui} : deux réponses en ligne, au serveur")
            suivant(pg)
            ctx.set_offline(True)
            avant = len(lire(qui)["historique"])
            repondre(pg); suivant(pg); repondre(pg)
            pg.wait_for_timeout(1500)
            note(len(lire(qui)["historique"]) == avant, f"{qui} : deux réponses hors ligne, gardées sur l'appareil")
            ctx.set_offline(False)
            pg.goto(ICI + "/"); pg.wait_for_timeout(2500)
            note(attendre(lambda: len(lire(qui)["historique"]) >= avant + 2, 25), f"{qui} : le réseau revenu, elles remontent")
            jamais_l_ancienne_page(pg, qui)

        # ------------------------------------------------------------------------------------------
        print("3. L'ÉTAPE DORÉE ET LE DEVOIR SANS L'ANCIENNE PAGE (zoe)")
        ctx, pg = pages["zoe"]
        pg.goto(ICI + "/?geste=DIST"); pg.wait_for_selector(".seance .gabarit", timeout=30000); pg.wait_for_timeout(1500)
        note(pg.inner_text(".seance .gabarit").lower() == "développer une expression", f"« /?geste=DIST » ouvre la série de p1 dans le jeu ({pg.url[len(ICI):]})")
        enonce = " ".join(pg.inner_text(".seance .enonce").split())
        m = re.search(r"A\s*=\s*(−?\d+)\s*\(\s*x\s*([+−])\s*(\d+)\s*\)", enonce)
        k = int(m.group(1).replace("−", "-")); a = int(m.group(3)) * (-1 if m.group(2) == "−" else 1)
        verdict = repondre(pg, [str(k), str(k * a)])
        note(verdict.startswith("Juste"), "une réponse juste à p1")
        note(attendre(lambda: "DIST" in lire("zoe").get("validees", {})), "la séance a écrit « validees.DIST » au serveur (aucun code de l'ancienne page)")
        vu = next(d for d in ctx.request.get(ICI + "/api/devoirs").json() if d["id"] == devoir["id"])
        note(vu["avancement"]["etat"] == "fait", f"le devoir du niveau 1 avance et finit : {vu['avancement']}")
        jamais_l_ancienne_page(pg, "zoe")

        # ------------------------------------------------------------------------------------------
        print("4. UNE PROGRESSION ANCIENNE TRAVERSE LA JOURNÉE SANS PERDRE UN CHAMP (zoe)")
        zoe = lire("zoe")
        changent = {"modifieLe", "serie", "competences", "historique", "validees", "comptesDesDevoirs", "effacements"}
        perdus = [cle for cle in ZOE if cle not in changent and zoe.get(cle) != ZOE[cle]]
        note(perdus == [], f"nom, dragon, records, physique, sessions, niveaux : intacts (différents : {perdus})")

        # ------------------------------------------------------------------------------------------
        print("5. LES ADRESSES")
        ctx, pg = pages["noe"]
        pg.goto(ICI + "/exercices"); pg.wait_for_timeout(1500)
        note(urlparse(pg.url).path == "/jeu-physique/", f"élève : « /exercices » mène au jeu ({pg.url[len(ICI):]})")
        pp = par.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        pp.goto(ICI + "/exercices?apercu=zoe"); pp.wait_for_timeout(2000)
        note(pp.url.startswith(ICI + "/jeu-physique/?retour=/apercu/zoe/"), f"parent : « /exercices?apercu=zoe » ouvre l'aperçu dans le jeu ({pp.url[len(ICI):]})")
        neuf = nav.new_context(viewport={"width": 390, "height": 844})
        np_ = neuf.new_page()
        np_.goto(ICI + "/connexion?suite=/exercices"); np_.wait_for_timeout(500)
        np_.fill("input[name='identifiant']", "noe"); np_.fill("input[name='motDePasse']", "noe12345")
        np_.click("#formulaire button[type='submit']"); np_.wait_for_timeout(1200)
        if np_.locator("#formulaire-code").is_visible():
            np_.fill("#champ-code", code_pour(nav, "noe")); np_.click("#formulaire-code button[type='submit']")
        np_.wait_for_url(re.compile(r".*/jeu-physique/.*"), timeout=20000)
        note(parse_qs(urlparse(np_.url).query).get("retour") == ["/"], f"connexion « ?suite=/exercices » : l'élève arrive au jeu ({np_.url[len(ICI):]})")
        neuf.close()

        # ------------------------------------------------------------------------------------------
        print("6. LA PAGE DU PARENT ET L'APERÇU DES TROIS")
        pp.goto(ICI + "/"); pp.wait_for_timeout(2500)
        note(urlparse(pp.url).path == "/parent", "parent : « / » mène à sa page")
        for qui in ["noe", "leo", "zoe"]:
            pp.goto(ICI + "/parent"); pp.wait_for_timeout(2000)
            pp.locator("button", has_text=qui).first.click(); pp.wait_for_timeout(1500)
            pp.evaluate("() => document.querySelectorAll('details').forEach((d) => { d.open = true; })")
            pp.wait_for_timeout(300)
            if qui == "zoe": pp.screenshot(path=str(CAPTURES / "retrait-2-parent.png"), full_page=True)
            avant = octets(qui)
            lien = pp.locator("#voir-ecran").get_attribute("href")
            pp.goto(ICI + lien); pp.wait_for_timeout(3000)
            oui_c_est_le_mien(pp)
            ma_page = pp.locator("a", has_text="← Ma page")
            note(ma_page.count() >= 1 and ma_page.first.get_attribute("href") == "/parent", f"aperçu de {qui} dans le jeu, avec « ← Ma page »")
            if qui == "noe": pp.screenshot(path=str(CAPTURES / "retrait-3-apercu.png"))
            pp.wait_for_timeout(1500)
            note(octets(qui) == avant, f"l'aperçu de {qui} n'écrit rien")
        nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
