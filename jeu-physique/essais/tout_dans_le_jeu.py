# -*- coding: utf-8 -*-
# =============================================================================
# TOUT DANS LE JEU, PREMIER TEMPS : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md parties B et C)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. L'ÎLE « LES PARENTHÈSES » : les onze étapes, touchées sur la carte, ouvrent une série de la séance
#      DANS LE JEU ; l'adresse ne passe jamais par « /exercices » ; une réponse fait avancer, sur le
#      serveur, la compétence de l'étape (DIST… CANONIQUE) ; une réponse juste à p1 et à p11.
#   2. LES DEVOIRS : un ancien devoir (écrit avant le 23/12, sur le niveau 1, en retard) et un devoir neuf,
#      posé par la page du parent sur le chapitre « le calcul littéral ». « Aujourd'hui » montre le premier ;
#      « Faire le devoir » ouvre la séance ; une réponse en ligne, une hors ligne (le compte monte tout de
#      suite) ; le réseau revenu, le compte remonte au serveur. L'ancienne appli montre les deux devoirs, le
#      neuf « se fait dans le jeu de sciences ».
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/tout_dans_le_jeu.py
# Les photos vont dans essais/captures/ (tout-dans-le-jeu-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4192"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="tout-dans-le-jeu-")
JEU = ICI + "/jeu-physique/?retour=/exercices"

# Les onze étapes : leur titre sur la carte, la compétence de l'ancienne appli qu'elles font avancer.
ETAPES = [
    ("p1", "Le champ coupé en deux", "DIST"), ("p2", "Le moins devant la porte", "SIGNE"),
    ("p3", "Les quatre parcelles", "DOUBLE"), ("p4", "Le côté partagé", "FACT_COMMUN"),
    ("p5", "Le carré qui grandit", "IR_CARRE_PLUS"), ("p6", "Le carré qui rétrécit", "IR_CARRE_MOINS"),
    ("p7", "Le coin découpé", "IR_DIFF"), ("p8", "Les trois empreintes", "RECO"),
    ("p9", "Les poupées russes", "COMPOSE"), ("p10", "Le zéro caché", "PRODUIT_NUL"),
    ("p11", "Le fond de la vallée", "CANONIQUE"),
]

bilan = []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# ---- Les données jetables -------------------------------------------------------------------
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
os.makedirs(os.path.join(DATA, "devoirs"), exist_ok=True)
with open(os.path.join(DATA, "progression", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "nomApp": "Essai", "serie": 0, "competences": {}, "historique": [], "sessions": [],
               "niveauxOuverts": [1], "creature": {"nom": "Drago", "stade": 0}, "defis": {"records": {}, "parties": []}, "physique": {}, "routage_en_cours": None, "validees": {}}, f)
# L'ANCIEN DEVOIR : écrit comme avant le 23/12 (pas de chapitres), sur le niveau 1, échu hier.
hier = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
cree = (datetime.now(timezone.utc) - timedelta(days=3)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
ANCIEN = {"id": "ancien-devoir-1", "niveaux": [1], "competences": None, "nombre": 6, "creeLe": cree, "echeance": hier, "clos": False}
with open(os.path.join(DATA, "devoirs", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump([ANCIEN], f)

def progression():
    with open(os.path.join(DATA, "progression", "zoe.json"), encoding="utf-8") as f: return json.load(f)
def tentatives(code):
    return len(progression().get("competences", {}).get(code, {}).get("tentatives", []))

serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()

def connecter(ctx, qui, mdp):
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))
        adresses = []
        pg.on("framenavigated", lambda fr: adresses.append(fr.url) if fr == pg.main_frame else None)

        def attendre(condition, delai=12.0):
            fin = time.time() + delai
            while time.time() < fin:
                if condition(): return True
                time.sleep(0.25)
            return False

        # Répond à l'exercice affiché : « valeurs » donne ce qu'on tape dans chaque case (par défaut, 1).
        def repondre(valeurs=None):
            champs = pg.locator(".seance math-field")
            pg.wait_for_selector(".seance math-field", timeout=20000)
            n = champs.count()
            valeurs = valeurs or ["1"] * n
            for i in range(n):
                champs.nth(i).click(); pg.wait_for_timeout(150)
                pg.keyboard.type(str(valeurs[i])); pg.wait_for_timeout(150)
            pg.locator(".seance .pave button", has_text="Valider").click()
            pg.wait_for_selector(".seance .verdict", timeout=20000)
            pg.wait_for_timeout(900)
            return pg.locator(".seance .verdict .titre").first.inner_text()

        # Aller à une adresse du jeu : changer seulement le « # » ne relit pas l'adresse, on recharge.
        def aller(diese, attendu):
            pg.goto(JEU + diese); pg.reload()
            pg.wait_for_selector(attendu, timeout=30000); pg.wait_for_timeout(800)

        def quitter():
            pg.locator(".seance button", has_text="Quitter").first.click()
            pg.wait_for_timeout(1200)

        # ------------------------------------------------------------------------------------------
        print("1. L'ÎLE « LES PARENTHÈSES » DANS LE JEU")
        pg.goto(JEU); pg.wait_for_timeout(1500)
        if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)
        for etape, titre, code in ETAPES:
            aller("#carte", "button.etape")
            pg.locator(f"button.etape[aria-label^=\"{titre},\"]").click(); pg.wait_for_timeout(400)
            fiche = pg.inner_text("section.fiche")
            note("se joue dans l'appli de la famille" not in fiche and pg.locator("section.fiche button.bouton-principal").count() == 1, f"{etape} « {titre} » : la fiche a son bouton, plus de « se joue dans l'appli de la famille »")
            avant = tentatives(code)
            adresses.clear()
            pg.locator("section.fiche button.bouton-principal").click()
            pg.wait_for_selector(".seance .gabarit", timeout=20000)
            nom = pg.inner_text(".seance .gabarit")
            enonce = " ".join(pg.inner_text(".seance .enonce").split())
            valeurs = None
            # Une réponse juste à p1 (k(x + a) → kx + ka) et à p11 (x² + bx + c → (x + b/2)² + c − b²/4).
            if etape == "p1":
                m = re.search(r"A\s*=\s*(−?\d+)\s*\(\s*x\s*([+−])\s*(\d+)\s*\)", enonce)
                if m:
                    k = int(m.group(1).replace("−", "-")); a = int(m.group(3)) * (-1 if m.group(2) == "−" else 1)
                    valeurs = [str(k), str(k * a)]
            if etape == "p11":
                m = re.search(r"x\s*2\s*([+−])\s*(\d*)\s*x\s*(?:([+−])\s*(\d+))?", enonce)
                if m:
                    b = int(m.group(2) or 1) * (-1 if m.group(1) == "−" else 1)
                    c = (int(m.group(4)) * (-1 if m.group(3) == "−" else 1)) if m.group(4) else 0
                    valeurs = [str(b // 2), str(c - (b // 2) ** 2)]
            verdict = repondre(valeurs)
            if etape in ("p1", "p11"):
                note(verdict.startswith("Juste"), f"{etape} : une réponse juste ({valeurs}) : « {verdict[:40]} » ; « {nom} »")
                if etape == "p11": pg.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-1-canonique.png"))
            note(all("/exercices" not in urlparse_path for urlparse_path in [a.split("?")[0] for a in adresses]), f"{etape} : l'adresse ne passe pas par /exercices ({len(adresses)} navigation(s))")
            note(attendre(lambda: tentatives(code) == avant + 1), f"{etape} : {code} avance sur le serveur ({avant} → {tentatives(code)}) ; « {nom} »")
            quitter()
        aller("#carte", "button.etape")
        pg.locator("button.etape[aria-label^=\"Le champ coupé en deux,\"]").click(); pg.wait_for_timeout(400)
        pg.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-2-fiche.png"))

        # ------------------------------------------------------------------------------------------
        print("2. LES DEVOIRS")
        # Le parent pose un devoir sur la page du parent, à la taille d'un téléphone.
        par = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        pp = par.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        pp.goto(ICI + "/parent"); pp.wait_for_timeout(2500)
        onglet = pp.locator("button", has_text="zoe")
        if onglet.count(): onglet.first.click(); pp.wait_for_timeout(1500)
        # Les devoirs sont dans l'inventaire replié sous le tableau de bord : on le déplie.
        pp.evaluate("() => { let n = document.getElementById('devoirs'); while (n) { if (n.tagName === 'DETAILS') n.open = true; n = n.parentElement; } }")
        pp.wait_for_timeout(300)
        pp.locator("#choix-chapitres input[value='2nde-litteral']").check()
        pp.locator("#formulaire-devoir input[name='nombre']").fill("5")
        pp.locator("#formulaire-devoir").scroll_into_view_if_needed()
        pp.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-3-parent-formulaire.png"))
        pp.locator("#formulaire-devoir button[type='submit']").click(); pp.wait_for_timeout(1500)
        liste = pp.inner_text("#liste-devoirs")
        note("Le calcul littéral · 5 exercices avant le" in liste and "Niveau 1 · 6 exercices" in liste, "la page du parent : le devoir neuf (chapitre) et l'ancien (niveau 1)")
        pp.locator("#liste-devoirs").scroll_into_view_if_needed()
        pp.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-4-parent-liste.png"))

        # « Aujourd'hui » montre l'ancien devoir d'abord (son échéance vient la première), sans reproche. Les
        # réponses de la partie 1 qui travaillent DIST ou SIGNE (p1, p2, p3) comptent déjà : un devoir en
        # retard se fait encore. Le compte montré est celui du serveur.
        def compte_du_serveur():
            vus = ctx.request.get(ICI + "/api/devoirs").json()
            return next(d for d in vus if d["id"] == ANCIEN["id"])["avancement"]["fait"]
        def compte_montre():
            m = re.search(r"(\d+) sur 6", pg.inner_text("[data-devoir]"))
            return int(m.group(1)) if m else None
        nombre_de_reponses = lambda: len(progression().get("historique", []))
        aller("#aujourd", "[data-devoir]")
        bloc = " ".join(pg.inner_text("[data-devoir]").split())
        n0 = compte_du_serveur()
        note("Niveau 1 · 6 exercices" in bloc and compte_montre() == n0 and n0 >= 2 and "il se fait encore" in bloc, f"Aujourd'hui ({n0} sur 6 au serveur) : « {bloc[:150]} »")
        pg.locator("[data-devoir]").scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-5-aujourdhui.png"))
        # En ligne : une réponse. Le niveau 1 (DIST, SIGNE) : développer (4e) ou la double distributivité (SIGNE).
        pg.locator("[data-faire-le-devoir]").click()
        pg.wait_for_selector(".seance .gabarit", timeout=20000)
        nom = pg.inner_text(".seance .gabarit").lower()
        note(nom in ("développer une expression", "la double distributivité"), f"le devoir du niveau 1 se joue dans la séance : « {nom} »")
        avant = nombre_de_reponses()
        repondre()
        note(attendre(lambda: nombre_de_reponses() == avant + 1), "une réponse en ligne : elle est sur le serveur")
        quitter()
        aller("#aujourd", "[data-devoir]"); pg.wait_for_timeout(700)
        note(compte_montre() == n0 + 1 == compte_du_serveur(), f"le compte relu chez l'hôte : {compte_montre()} sur 6")
        # Hors ligne : une réponse ; le compte monte tout de suite, la réponse attend dans le carnet.
        ctx.set_offline(True)
        pg.locator("[data-faire-le-devoir]").click()
        pg.wait_for_selector(".seance .gabarit", timeout=20000)
        avant = nombre_de_reponses()
        repondre()
        quitter()
        pg.wait_for_selector("[data-devoir]", timeout=20000); pg.wait_for_timeout(800)
        texte = " ".join(pg.inner_text("[data-devoir]").split())
        note(compte_montre() == n0 + 2 and nombre_de_reponses() == avant, f"hors ligne : « {texte[-90:]} », le serveur n'a encore rien reçu")
        pg.locator("[data-devoir]").scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-6-hors-ligne.png"))
        # Le réseau revient : la réponse remonte, et le compte du serveur aussi.
        ctx.set_offline(False)
        pg.goto(JEU + "#aujourd"); pg.reload(); pg.wait_for_timeout(2500)
        note(attendre(lambda: nombre_de_reponses() == avant + 1, 20), "le réseau revenu : la réponse gardée remonte au serveur")
        vus = ctx.request.get(ICI + "/api/devoirs").json()
        ancien = next(d for d in vus if d["id"] == ANCIEN["id"])
        neuf = next(d for d in vus if d.get("chapitres") == ["2nde-litteral"])
        note(ancien["avancement"]["fait"] == n0 + 2 and ancien["avancement"]["etat"] == "en retard", f"l'ancien devoir compte les réponses du jeu : {ancien['avancement']}")
        # Le devoir du chapitre compte les réponses lit2-* faites depuis sa création (la double distributivité
        # du devoir du niveau 1, s'il y en a eu), et pas « développer » (un gabarit de 4e).
        attendu = sum(1 for t in progression()["historique"] if t["gabarit"].startswith("lit2-") and t["date"] >= neuf["creeLe"])
        note(neuf["avancement"]["fait"] == attendu, f"le devoir du chapitre : {neuf['avancement']['fait']} réponse(s) du calcul littéral de seconde, comme attendu ({attendu})")

        # L'ancienne appli montre les deux devoirs ; celui du chapitre se fait dans le jeu.
        pg.goto(ICI + "/exercices"); pg.wait_for_selector("#devoirs", state="attached", timeout=20000); pg.wait_for_timeout(2000)
        devoirs = pg.inner_text("#devoirs")
        note("Niveau 1 · 6 exercices" in devoirs and "Travailler ce devoir" in devoirs and "Ce devoir se fait dans le jeu de sciences." in devoirs and f"{n0 + 2} / 6" in devoirs, f"l'ancienne appli : « {' '.join(devoirs.split())[:160]} »")
        pg.locator("#devoirs").scroll_into_view_if_needed()
        pg.screenshot(path=str(CAPTURES / "tout-dans-le-jeu-7-ancienne-appli.png"))
        ctx.close(); par.close(); nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
