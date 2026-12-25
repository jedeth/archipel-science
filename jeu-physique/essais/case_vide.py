# -*- coding: utf-8 -*-
# =============================================================================
# UNE CASE VIDE N'EST JAMAIS UNE FAUTE, ET LE JEU NE JUGE QU'UNE RÉPONSE RENDUE : LE BANC
# (23/12/2026, PROCHAINE-TRANCHE.md partie D ; refait le 25/12/2026, « Les derniers fils de la V2 », § 2)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone, « Ma séance » de zoe
# (2nde), un exercice à deux cases :
#   - la première case remplie, l'autre vide : aucun message, Valider grisé ;
#   - passer à l'autre case : aucun message ;
#   - quitter les cases (toucher l'énoncé) : AUCUN MESSAGE (depuis le 25/12 ; avant, le message venait) ;
#   - toucher Valider grisé : le message « Il reste une case vide… », et rien n'est jugé ;
#   - un autre exercice : Entrée dans la dernière case, l'autre vide : le message aussi ;
#   - les deux cases remplies : le message s'en va ; validée, la réponse est jugée.
# (Jusqu'au 25/12, une première partie jouait l'atelier « isoler sous un carré » de l'ancienne appli,
#  « /exercices » ; cette page est retirée depuis le 23/12 : partie retirée.)
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/case_vide.py
# Les photos vont dans essais/captures/ (case-vide-*.png), que git ignore.
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4191"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="case-vide-")
MESSAGE = "Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0."

bilan = []
def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
with open(os.path.join(DATA, "progression", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": {}, "historique": [], "sessions": [], "niveauxOuverts": [1], "validees": {}}, f)
def octets(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), "rb") as f: return f.read()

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
        SEANCE = ICI + "/jeu-physique/?retour=/#seance-vecteurs"

        # Un exercice à deux cases (des coordonnées) : on recharge jusqu'à en tomber sur un.
        def deux_cases():
            for _ in range(25):
                pg.wait_for_selector(".seance .gabarit", timeout=30000); pg.wait_for_timeout(600)
                if pg.locator(".seance math-field").count() == 2: return True
                pg.reload(); pg.wait_for_timeout(2500)
            return False

        pg.goto(SEANCE); pg.wait_for_timeout(1500)
        if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)
        pg.goto(SEANCE); pg.reload(); pg.wait_for_timeout(3000)
        note(deux_cases(), "un exercice à deux cases (des coordonnées)")
        champs = pg.locator(".seance math-field")
        avert = lambda: pg.locator(".seance .avertissement").inner_text() if pg.locator(".seance .avertissement").count() else ""
        valider = pg.locator(".seance .pave button", has_text="Valider")
        chiffre = lambda c: pg.locator(".seance .pave").get_by_role("button", name=c, exact=True).click()

        champs.nth(0).click(); pg.wait_for_timeout(200); chiffre("3"); pg.wait_for_timeout(300)
        note(avert() == "" and valider.is_disabled(), "la première case remplie, l'autre vide : aucun message, Valider grisé")
        champs.nth(1).click(); pg.wait_for_timeout(300)
        note(avert() == "", "passer à l'autre case : aucun message")
        pg.locator(".seance .gabarit").first.click(position={"x": 5, "y": 5}); pg.wait_for_timeout(500)
        note(avert() == "", "quitter les cases (toucher l'énoncé) : aucun message, tant que l'élève n'a pas validé")
        pg.screenshot(path=str(CAPTURES / "case-vide-1-en-train-d-ecrire.png"))
        avant = octets("zoe")
        pg.locator(".seance .zone-valider").click(); pg.wait_for_timeout(400)
        note(avert() == MESSAGE, f"Valider grisé touché : « {avert()} »")
        note(pg.locator(".seance .verdict").count() == 0 and octets("zoe") == avant, "rien n'est jugé, rien n'est écrit")
        pg.screenshot(path=str(CAPTURES / "case-vide-2-valider-grise.png"))

        # Un autre exercice : Entrée dans la dernière case, l'autre vide.
        pg.reload(); pg.wait_for_timeout(2500)
        note(deux_cases(), "un autre exercice à deux cases")
        champs.nth(0).click(); pg.wait_for_timeout(200); chiffre("3"); pg.wait_for_timeout(300)
        champs.nth(1).click(); pg.wait_for_timeout(200)
        note(avert() == "", "un autre exercice : aucun message tant qu'on écrit")
        pg.keyboard.press("Enter"); pg.wait_for_timeout(400)
        note(avert() == MESSAGE, f"Entrée dans la dernière case, l'autre vide : « {avert()} »")
        chiffre("4"); pg.wait_for_timeout(300)
        note(pg.locator(".seance .avertissement").count() == 0 and not valider.is_disabled(), "les deux remplies : le message s'en va, on peut valider")
        valider.click(); pg.wait_for_selector(".seance .verdict", timeout=20000); pg.wait_for_timeout(500)
        note(pg.locator(".seance .verdict").count() == 1, f"validée, la réponse est jugée : « {' '.join(pg.inner_text('.seance .verdict').split())[:60]} »")
        ctx.close(); nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
