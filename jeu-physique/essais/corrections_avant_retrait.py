# -*- coding: utf-8 -*-
# =============================================================================
# LES CORRECTIONS AVANT LE RETRAIT : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md §§ 1 et 2)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px), zoe en 2nde :
#   1. L'ÉTAPE SE DORE TOUT DE SUITE : DIST a 9 réponses justes ; la série de p1 s'ouvre, le réseau tombe, une
#      réponse juste
#      fait maîtriser DIST : de retour sur la carte, l'étape est dorée, sans réseau ; le réseau revenu, elle
#      le reste, et le serveur a bien « validees.DIST ».
#   2. UN DEVOIR FINI LE RESTE : un devoir de 2 exercices, fait dans le jeu, disparaît d'« Aujourd'hui » ;
#      200 autres réponses plus tard (l'historique n'en a plus aucune du devoir), il n'y revient pas ; le
#      serveur le dit fait, avec sa date de fin, que la page du parent affiche.
#   (250 réponses faites hors ligne et déposées d'un coup : essayé par les essais du serveur et du jeu.)
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/corrections_avant_retrait.py
# Les photos vont dans essais/captures/ (corrections-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4194"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="corrections-")
JEU = ICI + "/jeu-physique/?retour=/exercices"

bilan = []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# DIST : neuf réponses justes, d'hier. Une de plus et la fenêtre (10) est pleine, avec au moins 8 justes.
hier = (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
neuf = [{"juste": True, "code": None, "temps": 5000, "mode": "trous", "date": hier, "forme": "nue"} for _ in range(9)]
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
CHEMIN = os.path.join(DATA, "progression", "zoe.json")
with open(CHEMIN, "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "nomApp": "Essai", "serie": 0, "competences": {"DIST": {"tentatives": neuf}},
               "historique": [], "sessions": [], "niveauxOuverts": [1], "creature": {"nom": "Drago", "stade": 0}, "defis": {"records": {}, "parties": []},
               "physique": {}, "routage_en_cours": None, "validees": {}}, f)
def progression():
    with open(CHEMIN, encoding="utf-8") as f: return json.load(f)

serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()

def connecter(ctx, qui, mdp):
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def attendre(condition, delai=15.0):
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
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))

        def aller(diese, attendu):
            pg.goto(JEU + diese); pg.reload()
            pg.wait_for_selector(attendu, timeout=30000); pg.wait_for_timeout(1200)

        def etat_de_p1():
            return pg.locator("button.etape[aria-label^=\"Le champ coupé en deux,\"]").get_attribute("aria-label").split(", ")[-1]

        def ecrire(latex, rang):
            pg.evaluate("([l, r]) => { const c = document.querySelectorAll('.seance math-field')[r]; c.value = l; c.dispatchEvent(new Event('input', { bubbles: true })); }", [latex, rang])
            pg.wait_for_timeout(150)

        def valider():
            pg.locator(".seance .pave button", has_text="Valider").click()
            pg.wait_for_selector(".seance .verdict", timeout=20000); pg.wait_for_timeout(900)
            return " ".join(pg.inner_text(".seance .verdict").split())

        def quitter():
            pg.locator(".seance button", has_text="Quitter").first.click(); pg.wait_for_timeout(1200)

        pg.goto(JEU); pg.wait_for_timeout(1500)
        if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)

        # ------------------------------------------------------------------------------------------
        print("1. L'ÉTAPE SE DORE TOUT DE SUITE, HORS LIGNE")
        aller("#carte", "button.etape")
        note(etat_de_p1() != "traversé", f"au départ, p1 n'est pas dorée ({etat_de_p1()})")
        # La série commence en ligne (la séance lit la progression chez l'hôte), puis le réseau tombe.
        pg.locator("button.etape[aria-label^=\"Le champ coupé en deux,\"]").click(); pg.wait_for_timeout(400)
        pg.locator("section.fiche button.bouton-principal").click()
        pg.wait_for_selector(".seance .gabarit", timeout=20000); pg.wait_for_timeout(1500)
        ctx.set_offline(True)
        enonce = " ".join(pg.inner_text(".seance .enonce").split())
        m = re.search(r"A\s*=\s*(−?\d+)\s*\(\s*x\s*([+−])\s*(\d+)\s*\)", enonce)
        k = int(m.group(1).replace("−", "-")); a = int(m.group(3)) * (-1 if m.group(2) == "−" else 1)
        ecrire(str(k), 0); ecrire(str(k * a), 1)
        verdict = valider()
        note(verdict.startswith("Juste"), f"hors ligne, une réponse juste à p1 : « {verdict[:30]} »")
        quitter()
        pg.wait_for_selector("button.etape", timeout=20000); pg.wait_for_timeout(800)
        note(etat_de_p1() == "traversé", f"de retour sur la carte, sans réseau : p1 est dorée ({etat_de_p1()})")
        pg.locator("button.etape[aria-label^=\"Le champ coupé en deux,\"]").scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / "corrections-1-doree-hors-ligne.png"))
        note("DIST" not in progression().get("validees", {}), "le serveur n'a encore rien reçu")
        ctx.set_offline(False)
        aller("#carte", "button.etape")
        note(attendre(lambda: "DIST" in progression().get("validees", {}), 20), "le réseau revenu : le serveur a « validees.DIST »")
        aller("#carte", "button.etape")
        note(etat_de_p1() == "traversé", "après la synchronisation, p1 reste dorée")

        # ------------------------------------------------------------------------------------------
        print("2. UN DEVOIR FINI LE RESTE")
        par = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        devoir = par.request.post(ICI + "/api/parent/devoirs/zoe", data={"niveaux": [1], "nombre": 2, "echeance": "2099-01-01"}).json()
        aller("#aujourd", "[data-devoir]")
        for i in range(2):
            pg.locator("[data-faire-le-devoir]").click()
            pg.wait_for_selector(".seance .gabarit", timeout=20000); pg.wait_for_timeout(600)
            for r in range(pg.locator(".seance math-field").count()): ecrire("1", r)
            valider()
            quitter()
            if i == 0: pg.wait_for_selector("[data-devoir]", timeout=20000)
        pg.wait_for_timeout(1500)
        note(pg.locator("[data-devoir]").count() == 0, "fait dans le jeu : le devoir quitte « Aujourd'hui » aussitôt")
        lire = lambda: next(d for d in ctx.request.get(ICI + "/api/devoirs").json() if d["id"] == devoir["id"])
        note(attendre(lambda: lire()["avancement"]["etat"] == "fait", 20), f"le serveur le dit fait : {lire()['avancement']}")
        fait_le = lire().get("faitLe")
        note(isinstance(fait_le, str), f"avec sa date de fin : {fait_le}")
        # 200 autres réponses : l'historique n'a plus aucune réponse du devoir.
        p_ = progression()
        autres = [{"gabarit": "vec-somme", "coefficients": {}, "juste": True, "code": None, "temps": 1, "date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"), "forme": "nue", "competences": ["vec-somme"]} for _ in range(200)]
        p_["historique"] = autres
        p_["modifieLe"] = "2026-12-24T09:00:00.000Z"
        with open(CHEMIN, "w", encoding="utf-8") as f: json.dump(p_, f)
        vu = lire()
        note(vu["avancement"]["fait"] == 2 and vu["avancement"]["etat"] == "fait" and vu["faitLe"] == fait_le, f"200 réponses plus tard, il est toujours fait : {vu['avancement']['fait']} sur 2, {vu['avancement']['etat']}")
        aller("#aujourd", ".bloc")
        note(pg.locator("[data-devoir]").count() == 0, "il ne revient pas dans « Aujourd'hui »")
        pp = par.new_page()
        pp.goto(ICI + "/parent"); pp.wait_for_timeout(2500)
        onglet = pp.locator("button", has_text="zoe")
        if onglet.count(): onglet.first.click(); pp.wait_for_timeout(1500)
        pp.evaluate("() => { let n = document.getElementById('devoirs'); while (n) { if (n.tagName === 'DETAILS') n.open = true; n = n.parentElement; } }")
        liste = " ".join(pp.inner_text("#liste-devoirs").split())
        note(re.search(r"2 / 2.*fait le \w+ \d+ \w+", liste) is not None, f"la page du parent : « {liste[:120]} »")
        pp.locator("#liste-devoirs").scroll_into_view_if_needed()
        pp.screenshot(path=str(CAPTURES / "corrections-2-parent.png"))
        ctx.close(); par.close(); nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
