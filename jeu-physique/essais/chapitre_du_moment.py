# -*- coding: utf-8 -*-
# =============================================================================
# LE CHAPITRE DU MOMENT : LE BANC (23/12/2026, l'entraînement de 4e, lot 1 ; PROCHAINE-TRANCHE.md partie A)
# =============================================================================
# Sur le VRAI serveur de l'appli (olympiade/serveur.js, données jetables), le jeu compilé, Chrome à la
# taille d'un téléphone :
#   1. SANS RÉGLAGE, RIEN NE CHANGE : leo (4e) joue une séance ; ses dix exercices sont du calcul de 4e
#      (« quatrieme »), aucun des six gabarits neufs ; le journal note « quatrieme » ;
#   2. LA PAGE DU PARENT : le bloc « Le chapitre du moment » est là pour leo (4e), avec les chapitres de 4e ;
#      le parent met « les puissances » en ce moment et « Pythagore » vu ; le serveur le range ;
#   3. LA SÉANCE 7 + 3 : la séance suivante de leo compte 7 exercices des puissances et 3 de Pythagore, un
#      rappel dans chaque tiers ; le journal note « 4e-puissances » ;
#   4. HORS LIGNE : l'appli ne répond plus (ses /api coupées) ; la séance garde le chapitre (la lecture est
#      gardée dans le carnet) ;
#   5. LA PROGRESSION GAGNÉE EST GARDÉE : les fenêtres pui-* posées avant sont toujours là, prolongées ;
#   6. ZOÉ (2nde) ET TIM (3e) NE VOIENT RIEN CHANGER, même avec un réglage rangé pour tim.
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/chapitre_du_moment.py
# Les photos vont dans essais/captures/ (chapitre-du-moment-*.png), que git ignore.
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4188"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="chapitre-du-moment-")

bilan = []
def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

def node(code):
    """Exécute un petit module JavaScript depuis jeu-physique/ et rend ce qu'il écrit (du JSON)."""
    return json.loads(subprocess.run([NODE, "--input-type=module", "-e", code], cwd=str(JEU), capture_output=True, text=True, encoding="utf-8", check=True).stdout)

# Les gabarits de la séance par leur nom affiché (les noms sont uniques), et les compétences des chapitres.
NOMS = node("import { GABARIT_DE_LA_SEANCE, CHAPITRES, QUATRIEME } from './src/seance/programmes.js';"
            "console.log(JSON.stringify({ noms: Object.fromEntries(Object.values(GABARIT_DE_LA_SEANCE).map((g) => [g.nom.toUpperCase(), g.id])),"
            "chapitres: Object.fromEntries(CHAPITRES.map((c) => [c.cle, c.competences])), quatrieme: QUATRIEME.competences }));")
NEUFS = {"pui-base-negative", "pui-petits-exposants", "pui-puissance", "pui-prefixe", "pui-sci-ecrire", "pyth-reciproque"}
PUISSANCES, PYTHAGORE = set(NOMS["chapitres"]["4e-puissances"]), set(NOMS["chapitres"]["4e-triangles"])

# ---- Les données jetables ----
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
# Les comptes : ceux du serveur d'essai, et tim, en 3e (créé ici : serveur_hors_ligne.mjs n'écrit les
# comptes que s'il n'y en a pas). Les hachages viennent de bcryptjs, celui de l'appli.
comptes = node("import { createRequire } from 'node:module'; const require = createRequire(process.cwd() + '/../olympiade/package.json'); const b = require('bcryptjs');"
               "const c = (identifiant, mdp, role, classe) => ({ identifiant, hachage: b.hashSync(mdp, 4), role, ...(classe ? { classe } : {}) });"
               "console.log(JSON.stringify([c('parent', 'papa1234', 'parent'), c('leo', 'leo12345', 'eleve', '4e'), c('zoe', 'zoe12345', 'eleve', '2nde'), c('tim', 'tim12345', 'eleve', '3e')]));")
with open(os.path.join(DATA, "comptes.json"), "w", encoding="utf-8") as f: json.dump(comptes, f)
def fenetre(justes, jour):
    return {"tentatives": [{"juste": i < justes, "code": None if i < justes else "CALCUL", "temps": 9000, "mode": "trous", "date": f"2026-12-{jour}T10:00:00.000Z", "forme": "nue"} for i in range(10)]}
def poser(qui, progression):
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f: json.dump(progression, f)
def lire(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), encoding="utf-8") as f: return json.load(f)
ANCIENNES = ["pui-valeur", "pui-dix-negatif", "pui-produit", "pui-quotient", "pui-scientifique"]
poser("leo", {"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": {c: fenetre(6, 18) for c in ANCIENNES}, "historique": []})
for qui in ["zoe", "tim"]:
    poser(qui, {"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": {}, "historique": []})

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne

def connecter(ctx, qui, mdp):
    """Un élève sur un appareil neuf : le code du parent, puis son mot de passe (comme pre-version.py)."""
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") != "code": return
    assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def ouvrir(pg, chemin, attente=2500):
    pg.goto("about:blank")
    try: pg.goto(ICI + chemin)
    except Exception as err: print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def jouer_une_seance(pg, photo=None):
    """Joue les dix exercices de « Ma séance » (une réponse quelconque : « 0 » dans chaque case) ; rend leurs gabarits."""
    ouvrir(pg, LE_JEU + "#seance", 3500)
    joues = []
    for rang in range(10):
        pg.wait_for_selector(".seance .gabarit", timeout=30000)
        nom = pg.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim().toUpperCase()")
        joues.append(NOMS["noms"].get(nom, "?" + nom))
        if photo and rang == 0: pg.screenshot(path=str(CAPTURES / photo))
        champs = pg.locator(".seance math-field")
        try:
            pg.wait_for_selector(".seance .pave, .seance .chasse, .seance .tuiles", timeout=15000)
        except Exception:
            pg.screenshot(path=str(CAPTURES / "chapitre-du-moment-debug.png"), full_page=True)
            print("    (pas de pavé :", pg.evaluate("() => document.querySelector('.seance .reponse')?.innerText.slice(0, 300)"), ")")
            raise
        if champs.count() > 0:
            for i in range(champs.count()):
                champs.nth(i).tap(); pg.wait_for_timeout(150)
                pg.locator(".seance .pave").get_by_role("button", name="0", exact=True).click(); pg.wait_for_timeout(60)
        else:
            # La chasse ou les tuiles : la première proposition.
            pg.locator(".seance .reponse button").first.click(); pg.wait_for_timeout(150)
        pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
        pg.wait_for_selector(".seance .verdict", timeout=60000)
        # La séance ignore un toucher trop proche du verdict (le second d'un double appui) : on attend.
        pg.wait_for_timeout(900)
        pg.locator(".seance .reponse > button.bouton-principal").click()
        pg.wait_for_timeout(500)
    return joues

def seances_du_journal(qui):
    fichier = os.path.join(DATA, "journal", qui + ".jsonl")
    if not os.path.exists(fichier): return []
    return [json.loads(l)["sur"] for l in open(fichier, encoding="utf-8") if l.strip() and json.loads(l).get("fait") == "seance-finie"]

def attendre(condition, delai=40):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    demarrer()
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        def appareil(qui, mdp):
            ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
            connecter(ctx, qui, mdp)
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: erreurs.append(qui + " : " + str(e)[:300]))
            pg.goto(ICI + "/")
            pg.get_by_text("Oui, c'est le mien").click()
            pg.wait_for_timeout(1000)
            return ctx, pg

        # ------------------------------------------------------------------------------------------
        print("1. SANS RÉGLAGE, RIEN NE CHANGE (leo, 4e)")
        ctx_leo, leo = appareil("leo", "leo12345")
        joues = jouer_une_seance(leo)
        print("    ", joues)
        note(len(joues) == 10 and all(g in NOMS["quatrieme"] for g in joues), "les dix exercices sont du calcul de 4e (« quatrieme »)")
        note(not (set(joues) & NEUFS), "aucun des six gabarits neufs")
        ouvrir(leo, LE_JEU + "#carte", 3000)   # la carte : le jeu dépose son journal
        note(attendre(lambda: any(s.startswith("quatrieme:") for s in seances_du_journal("leo"))), f"le journal note une séance « quatrieme » : {seances_du_journal('leo')}")

        # ------------------------------------------------------------------------------------------
        print("2. LA PAGE DU PARENT")
        ctx_parent = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        ctx_parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        parent = ctx_parent.new_page()
        parent.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        parent.goto(ICI + "/parent"); parent.wait_for_timeout(2000)
        parent.locator("#onglets-eleves button", has_text="zoe").click(); parent.wait_for_timeout(1200)
        # (Depuis le 23/12, la 2nde a aussi ses chapitres ; quatre depuis la PR #114, « les fonctions affines ».)
        note(parent.locator("#liste-chapitres select").count() == 4, "zoe (2nde) : ses quatre chapitres de 2nde, pas ceux de 4e")
        parent.locator("#onglets-eleves button", has_text="leo").click(); parent.wait_for_timeout(1200)
        bloc = parent.locator("#formulaire-chapitres")
        note(bloc.is_visible() and parent.locator("#liste-chapitres select").count() == 5, "leo (4e) : le bloc, une liste par chapitre (cinq)")
        parent.locator("select[data-chapitre='4e-triangles']").select_option("vu"); parent.wait_for_timeout(1200)
        parent.locator("select[data-chapitre='4e-puissances']").select_option("en-ce-moment"); parent.wait_for_timeout(1200)
        etat = parent.locator("#etat-chapitres").inner_text()
        note("Enregistré" in etat, f"la page dit « {etat} »")
        note(lire("leo").get("chapitresDuMoment") == {"4e-puissances": "en-ce-moment", "4e-triangles": "vu"}, f"le serveur range le réglage : {lire('leo').get('chapitresDuMoment')}")
        bloc.scroll_into_view_if_needed(); parent.wait_for_timeout(300)
        bloc.screenshot(path=str(CAPTURES / "chapitre-du-moment-1-page-du-parent.png"))
        # Un second « en ce moment » range l'ancien parmi les chapitres vus.
        parent.locator("select[data-chapitre='4e-litteral']").select_option("en-ce-moment"); parent.wait_for_timeout(1200)
        note(lire("leo").get("chapitresDuMoment") == {"4e-puissances": "vu", "4e-litteral": "en-ce-moment", "4e-triangles": "vu"} and parent.locator("select[data-chapitre='4e-puissances']").input_value() == "vu",
             "un autre chapitre « en ce moment » : l'ancien passe « vu en classe »")
        parent.locator("select[data-chapitre='4e-litteral']").select_option(""); parent.wait_for_timeout(1000)
        parent.locator("select[data-chapitre='4e-puissances']").select_option("en-ce-moment"); parent.wait_for_timeout(1200)
        note(lire("leo").get("chapitresDuMoment") == {"4e-puissances": "en-ce-moment", "4e-triangles": "vu"}, "remis : les puissances en ce moment, Pythagore vu")

        # ------------------------------------------------------------------------------------------
        print("3. LA SÉANCE 7 + 3")
        ouvrir(leo, LE_JEU + "#carte", 3000)   # la carte relit l'hôte : le réglage arrive
        joues = jouer_une_seance(leo, "chapitre-du-moment-2-seance.png")
        print("    ", joues)
        du_chapitre = [r for r, g in enumerate(joues) if g in PUISSANCES]
        rappels = [r for r, g in enumerate(joues) if g in PYTHAGORE]
        note(len(du_chapitre) == 7 and len(rappels) == 3, f"7 exercices des puissances, 3 de Pythagore ({len(du_chapitre)} et {len(rappels)})")
        note(len(rappels) == 3 and 1 <= rappels[0] <= 3 and 4 <= rappels[1] <= 6 and 7 <= rappels[2] <= 9, f"un rappel dans chaque tiers : aux exercices {[r + 1 for r in rappels]}")
        ouvrir(leo, LE_JEU + "#carte", 3000)
        note(attendre(lambda: any(s.startswith("4e-puissances:") for s in seances_du_journal("leo"))), f"le journal note une séance « 4e-puissances » : {seances_du_journal('leo')}")

        # ------------------------------------------------------------------------------------------
        print("4. HORS LIGNE")
        leo.route("**/api/**", lambda route: route.abort())
        ouvrir(leo, LE_JEU + "#seance", 4000)
        leo.wait_for_selector(".seance .gabarit", timeout=30000)
        premier = NOMS["noms"].get(leo.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim().toUpperCase()"), "?")
        note(premier in PUISSANCES, f"l'appli ne répond plus : la séance garde le chapitre des puissances (premier exercice : {premier})")
        leo.unroute("**/api/**")

        # ------------------------------------------------------------------------------------------
        print("5. LA PROGRESSION GAGNÉE EST GARDÉE")
        ouvrir(leo, LE_JEU + "#carte", 3000)
        attendre(lambda: len(lire("leo").get("historique", [])) >= 20, 40)
        comp = lire("leo")["competences"]
        gardees = all(c in comp and len(comp[c]["tentatives"]) == 10 for c in ANCIENNES)
        anciennes_restantes = sum(1 for c in ANCIENNES for t in comp[c]["tentatives"] if t["date"].startswith("2026-12-18"))
        note(gardees, "les cinq fenêtres pui-* d'avant sont là, chacune de dix réponses")
        note(anciennes_restantes > 0 and any(t["date"] > "2026-12-20" for c in ANCIENNES for t in comp[c]["tentatives"]),
             f"les séances les ont prolongées sans les remplacer ({anciennes_restantes} réponses d'avant encore dans les fenêtres)")
        note(all(c in comp for c in NEUFS & set(joues)), "les gabarits neufs joués ont leur fenêtre, sous leur nom")
        ctx_leo.close()

        # ------------------------------------------------------------------------------------------
        print("6. ZOÉ (2nde) ET TIM (3e) NE VOIENT RIEN CHANGER")
        assert ctx_parent.request.post(ICI + "/api/parent/chapitres/tim", data={"chapitresDuMoment": {"4e-puissances": "en-ce-moment", "4e-triangles": "vu"}}).ok
        ctx_tim, tim = appareil("tim", "tim12345")
        joues = jouer_une_seance(tim)
        print("    ", joues)
        note(all(g in NOMS["quatrieme"] for g in joues) and not (set(joues) & NEUFS), "tim (3e), même avec un réglage rangé : sa séance reste le calcul de 4e")
        ctx_tim.close()
        ctx_zoe, zoe = appareil("zoe", "zoe12345")
        ouvrir(zoe, LE_JEU + "#seance", 3500)
        zoe.wait_for_selector(".seance .gabarit", timeout=30000)
        premier = NOMS["noms"].get(zoe.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim().toUpperCase()"), "?")
        note(premier.startswith("vec-") or premier.startswith("phy-"), f"zoe (2nde) : sa séance reste celle des vecteurs et de la physique (premier exercice : {premier})")
        ctx_zoe.close()
        ctx_parent.close()
        nav.close()
finally:
    if serveur: serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
