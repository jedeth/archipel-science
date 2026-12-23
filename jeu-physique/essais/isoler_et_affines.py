# -*- coding: utf-8 -*-
# =============================================================================
# ISOLER UNE GRANDEUR, ET LES LOIS AFFINES : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md partie A)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px), zoe en
# 2nde, dans « Ma séance » :
#   1. LE CHAPITRE « LES FONCTIONS AFFINES » (#seance-2nde-fonctions) : le tableau de valeurs, la droite
#      tracée, et le choix de la nature (trois conclusions ; la juste porte la preuve).
#   2. LE CHAPITRE « LA PHYSIQUE » (#seance-2nde-physique) : un exercice d'isolation ; le pavé ne montre que
#      les lettres de la loi, une lettre touchée s'écrit dans la case ; la bonne formule est juste, la
#      racine oubliée est nommée.
#   3. LA 2nde SANS RÉGLAGE : « Ma séance » ne propose aucun de ces exercices.
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/isoler_et_affines.py
# Les photos vont dans essais/captures/ (isoler-et-affines-*.png), que git ignore.
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4193"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="isoler-et-affines-")
JEU = ICI + "/jeu-physique/?retour=/exercices"

# Les lois d'isolation, reconnues aux lettres du pavé (dans leur ordre) : la bonne formule, et la même sans
# sa racine (ou avec le quotient inversé, pour un produit).
FORMULES = {
    ("P", "g"): ("\\frac{P}{g}", "\\frac{g}{P}", "QUOTIENT_INVERSE"), ("v", "g"): ("\\frac{v}{g}", "\\frac{g}{v}", "QUOTIENT_INVERSE"),
    ("U", "R"): ("\\frac{U}{R}", "\\frac{R}{U}", "QUOTIENT_INVERSE"), ("d", "v"): ("\\frac{d}{v}", "\\frac{v}{d}", "QUOTIENT_INVERSE"),
    ("v", "t"): ("vt", "\\frac{v}{t}", "QUOTIENT_AU_LIEU_PRODUIT"), ("z", "t"): ("\\frac{2z}{t^2}", "\\frac{t^2}{2z}", "QUOTIENT_INVERSE"),
    ("z", "g"): ("\\sqrt{\\frac{2z}{g}}", "\\frac{2z}{g}", "RACINE_OUBLIEE"), ("g", "z"): ("\\sqrt{2gz}", "2gz", "RACINE_OUBLIEE"),
    ("d", "a"): ("\\sqrt{\\frac{2d}{a}}", "\\frac{2d}{a}", "RACINE_OUBLIEE"),
}

bilan = []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
with open(os.path.join(DATA, "progression", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "nomApp": "Essai", "serie": 0, "competences": {}, "historique": [], "sessions": [],
               "niveauxOuverts": [1], "creature": {"nom": "Drago", "stade": 0}, "defis": {"records": {}, "parties": []}, "physique": {}, "routage_en_cours": None, "validees": {}}, f)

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

        def aller(diese):
            pg.goto(JEU + diese); pg.reload()
            pg.wait_for_selector(".seance .gabarit", timeout=30000); pg.wait_for_timeout(1200)

        def nom():
            return pg.inner_text(".seance .gabarit").lower()

        def suivant():
            pg.wait_for_timeout(900)
            pg.locator(".seance button.bouton-principal", has_text="Suivant").click()
            pg.wait_for_timeout(900)

        # Écrit un LaTeX dans la case (comme MathLive après des touches), et prévient l'écran.
        def ecrire(latex, rang=0):
            pg.evaluate("([l, r]) => { const c = document.querySelectorAll('.seance math-field')[r]; c.value = l; c.dispatchEvent(new Event('input', { bubbles: true })); }", [latex, rang])
            pg.wait_for_timeout(200)

        def valider():
            pg.locator(".seance .pave button", has_text="Valider").click()
            pg.wait_for_selector(".seance .verdict", timeout=20000); pg.wait_for_timeout(700)
            return " ".join(pg.inner_text(".seance .verdict").split())

        pg.goto(JEU); pg.wait_for_timeout(1500)
        if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)

        # ------------------------------------------------------------------------------------------
        print("1. LE CHAPITRE « LES FONCTIONS AFFINES »")
        aller("#seance-2nde-fonctions")
        vus = set()
        for tour in range(10):
            n = nom()
            if "tableau" in n and "tableau" not in vus:
                note(pg.locator(".seance .enonce .katex .arraycolsep, .seance .enonce .katex table, .seance .enonce .katex .mtable").count() > 0, "le tableau de valeurs s'affiche dans l'énoncé")
                pg.screenshot(path=str(CAPTURES / "isoler-et-affines-1-tableau.png"))
                ecrire("1", 0); ecrire("1", 1)
                verdict = valider()
                note(verdict.startswith("Non.") or verdict.startswith("Juste."), f"le tableau se corrige : « {verdict[:120]} »")
                vus.add("tableau")
            elif "droite" in n and "droite" not in vus:
                note(pg.locator(".seance .figure svg").count() == 1, "la droite est tracée dans le repère")
                pg.screenshot(path=str(CAPTURES / "isoler-et-affines-2-droite.png"))
                ecrire("1", 0); ecrire("1", 1); valider()
                vus.add("droite")
            elif "proportionnelle" in n and "nature" not in vus:
                consigne = pg.inner_text(".seance .consigne")
                propositions = pg.locator(".seance .proposition")
                note(consigne == "Une seule de ces réponses est juste. Laquelle ?" and propositions.count() == 3, f"la nature : « {consigne} », {propositions.count()} propositions")
                propositions.first.click(); pg.wait_for_timeout(300)
                pg.locator(".seance button", has_text="Valider").last.click()
                pg.wait_for_selector(".seance .verdict", timeout=20000); pg.wait_for_timeout(800)
                notes = pg.inner_text(".seance .chasse, .seance .reponse")
                note("quand x augmente de 1, y augmente" in notes.lower(), "après le choix, la conclusion juste porte la preuve (les accroissements)")
                pg.screenshot(path=str(CAPTURES / "isoler-et-affines-3-nature.png"), full_page=True)
                vus.add("nature")
            else:
                if pg.locator(".seance math-field").count() > 0:
                    for r in range(pg.locator(".seance math-field").count()): ecrire("1", r)
                    valider()
                else:
                    pg.locator(".seance .proposition").first.click(); pg.locator(".seance button", has_text="Valider").last.click()
                    pg.wait_for_selector(".seance .verdict", timeout=20000)
            if vus >= {"tableau", "droite", "nature"}: break
            suivant()
        note(vus == {"tableau", "droite", "nature"}, f"les trois exercices du chapitre ont été vus : {sorted(vus)}")

        # ------------------------------------------------------------------------------------------
        print("2. LE CHAPITRE « LA PHYSIQUE » : ISOLER UNE GRANDEUR")
        aller("#seance-2nde-physique")
        isoles = 0
        for tour in range(40):
            if isoles >= 2: break
            n = nom()
            if n.startswith("isoler"):
                lettres = tuple(pg.locator(".seance .pave button[aria-label^='la lettre ']").evaluate_all("(bs) => bs.map((b) => b.textContent.trim())"))
                devant = pg.inner_text(".seance .reponse").split("=")[0].strip().split()[-1] if "=" in pg.inner_text(".seance .reponse") else "?"
                note(lettres in FORMULES and devant not in lettres, f"« {n} » : le pavé montre les lettres {lettres}, pas « {devant} », la lettre isolée")
                juste, fausse, code = FORMULES.get(lettres, ("", "", ""))
                # Une lettre touchée s'écrit dans la case.
                pg.locator(".seance math-field").click(); pg.wait_for_timeout(150)
                pg.locator(f".seance .pave button[aria-label='la lettre {lettres[0]}']").click(); pg.wait_for_timeout(200)
                valeur = pg.evaluate("() => document.querySelector('.seance math-field').value")
                note(valeur == lettres[0], f"la touche « {lettres[0]} » écrit « {valeur} »")
                if isoles == 0:
                    ecrire(fausse)
                    verdict = valider()
                    note(verdict.startswith("Non."), f"la formule fausse ({fausse}) est nommée : « {verdict[:110]} »")
                    pg.screenshot(path=str(CAPTURES / "isoler-et-affines-4-faux.png"))
                else:
                    ecrire(juste)
                    pg.screenshot(path=str(CAPTURES / "isoler-et-affines-5-pave.png"))
                    verdict = valider()
                    note(verdict.startswith("Juste."), f"la bonne formule ({juste}) : « {verdict[:60]} »")
                    pg.screenshot(path=str(CAPTURES / "isoler-et-affines-6-juste.png"))
                isoles += 1
            else:
                for r in range(pg.locator(".seance math-field").count()): ecrire("1", r)
                if pg.locator(".seance math-field").count() == 0:
                    pg.locator(".seance .proposition").first.click(); pg.locator(".seance button", has_text="Valider").last.click()
                    pg.wait_for_selector(".seance .verdict", timeout=20000)
                else:
                    valider()
            if pg.locator(".seance button.bouton-principal", has_text="Voir le bilan").count():
                aller("#seance-2nde-physique"); continue
            suivant()
        note(isoles >= 2, f"deux exercices d'isolation joués ({isoles})")

        # ------------------------------------------------------------------------------------------
        print("3. LA 2nde SANS RÉGLAGE")
        aller("#seance")
        noms = set()
        for tour in range(10):
            noms.add(nom())
            for r in range(pg.locator(".seance math-field").count()): ecrire("1", r)
            if pg.locator(".seance math-field").count() == 0:
                pg.locator(".seance .proposition").first.click(); pg.locator(".seance button", has_text="Valider").last.click()
                pg.wait_for_selector(".seance .verdict", timeout=20000)
            else:
                valider()
            if tour < 9: suivant()
        note(not any(x.startswith("isoler") or "la loi d'un" in x or "proportionnelle" in x for x in noms), f"sans réglage, la séance de la 2nde n'a ni isolation ni loi affine ({len(noms)} gestes vus : {sorted(noms)})")
        ctx.close(); nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
