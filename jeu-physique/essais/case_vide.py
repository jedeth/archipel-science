# -*- coding: utf-8 -*-
# =============================================================================
# UNE CASE VIDE N'EST JAMAIS UNE FAUTE : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md partie D)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone :
#   1. L'ANCIENNE APPLI (« /exercices », l'atelier « isoler sous un carré ») : pour GN_ISOLER_K
#      (y = k·x² → x = √(1·y / k)) et GH_ISOLER_T (z = ½·g·t² → t = √(2·z / 1·g)), la case du 1 laissée
#      vide : le message « Il reste une case vide… » s'affiche sous les cases, le curseur va dans la case
#      vide, rien n'est jugé et la progression, sur le serveur, ne bouge pas d'un octet ; puis le 1 écrit :
#      juste, avec la remarque « 1 × y s'écrit simplement y ».
#   2. LE JEU (« Ma séance » de zoe, en 2nde) : une case remplie et l'autre vide, le même message sous les
#      cases, mais pas dès la première case remplie : quand l'élève touche Valider grisé, ou quitte les
#      cases (23/12/2026) ; les deux remplies, le message s'en va.
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/case_vide.py
# Les photos vont dans essais/captures/ (case-vide-*.png), que git ignore.
# =============================================================================
import json, math, os, re, shutil, subprocess, sys, tempfile, time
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

# Une progression de l'appli, déjà nommée (sans quoi la page demande un nom à l'application et au dragon).
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
def poser(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f:
        json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "nomApp": "Essai", "serie": 0, "competences": {}, "historique": [], "sessions": [],
                   "niveauxOuverts": [1], "creature": {"nom": "Drago", "stade": 0}, "defis": {"records": {}, "parties": []}, "physique": {}, "routage_en_cours": None, "validees": {}}, f)
poser("zoe")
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

        # ------------------------------------------------------------------------------------------
        print("1. L'ANCIENNE APPLI : ISOLER SOUS UN CARRÉ")
        pg.goto(ICI + "/exercices?geste=G_ISOLER_CARRE"); pg.wait_for_timeout(2500)
        faits = set()
        for tour in range(40):
            if faits >= {"K", "T"}: break
            enonce = " ".join(pg.locator("#enonce").inner_text().split())
            k = re.match(r"^y = (\d+)·x²", enonce)
            t = "z = ½·g·t²" in enonce
            sorte = "K" if k else "T" if t else None
            # La forme « racine sur tout » : une racine qui couvre une fraction dont le haut porte la lettre.
            rang = pg.evaluate("""() => [...document.querySelectorAll('#saisie [role=group] button')].findIndex((b) => {
                const num = b.querySelector('.racine .frac .num'); return num && /[yz]/.test(num.textContent); })""")
            boutons = pg.locator("#saisie [role=group] button")
            if sorte is None or sorte in faits or rang < 0:
                # Un autre exercice : une réponse quelconque, et la suite.
                boutons.first.click(); pg.wait_for_timeout(200)
                for i in range(pg.locator("#saisie input").count()): pg.locator("#saisie input").nth(i).fill("3")
                pg.locator("#valider").click()
                try: pg.locator("#suivant").wait_for(state="visible", timeout=5000)
                except Exception: print("    (pas de « Suivant » :", pg.locator("#retour-message").inner_text()[:120], ")")
                if pg.locator("#suivant").is_visible(): pg.locator("#suivant").click(); pg.wait_for_timeout(800)
                continue
            boutons.nth(rang).click(); pg.wait_for_timeout(300)
            cases = pg.locator("#saisie .trou input")
            if sorte == "K":
                a, b, lettre = 1, int(k.group(1)), "y"
                vide = 0                      # la case devant y, qui attend 1, reste vide
                cases.nth(1).fill(str(b))
            else:
                z = float(re.search(r"pour z = ([\d,]+) m", enonce).group(1).replace(",", "."))
                a, b, lettre = 2, 1, "g"
                vide = 1                      # la case devant g, qui attend 1, reste vide
                cases.nth(0).fill("2")
                pg.locator("#saisie input.nombre").fill(str(round(math.sqrt(2 * z / 9.8))))
            avant = octets("zoe")
            pg.locator("#valider").click(); pg.wait_for_timeout(1500)
            message = pg.locator("#retour-message").inner_text()
            focus = pg.evaluate("(r) => document.activeElement === document.querySelectorAll('#saisie .trou input')[r]", vide)
            note(message == MESSAGE and pg.locator("#retour.a-completer").count() == 1, f"{sorte} : la case du 1 vide → « {message} »")
            note(focus and pg.locator("#valider").is_visible() and not pg.locator("#suivant").is_visible(), f"{sorte} : le curseur va dans la case vide, rien n'est jugé (Valider reste, pas de « Suivant »)")
            pg.wait_for_timeout(1500)
            note(octets("zoe") == avant, f"{sorte} : la progression, sur le serveur, n'a pas bougé d'un octet")
            pg.screenshot(path=str(CAPTURES / f"case-vide-1-{sorte}-vide.png"))
            cases.nth(vide).fill("1")
            pg.locator("#valider").click(); pg.wait_for_timeout(800)
            message = pg.locator("#retour-message").inner_text()
            note(pg.locator("#retour.juste").count() == 1 and f"1 × {lettre} s’écrit simplement {lettre}." in message, f"{sorte} : le 1 écrit, c'est juste : « {message} »")
            pg.screenshot(path=str(CAPTURES / f"case-vide-2-{sorte}-juste.png"))
            faits.add(sorte)
            if pg.locator("#suivant").is_visible(): pg.locator("#suivant").click(); pg.wait_for_timeout(500)
        note(faits == {"K", "T"}, f"les deux exercices de l'audit ont été joués : {sorted(faits)}")

        # ------------------------------------------------------------------------------------------
        print("2. LE JEU : « MA SÉANCE » DE ZOE (2nde)")
        pg.goto(ICI + "/jeu-physique/?retour=/exercices#seance-vecteurs"); pg.wait_for_timeout(1500)
        if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)
        pg.goto(ICI + "/jeu-physique/?retour=/exercices#seance-vecteurs"); pg.wait_for_timeout(3500)
        trouve = False
        for _ in range(20):
            pg.wait_for_selector(".seance .gabarit", timeout=30000)
            if pg.locator(".seance math-field").count() == 2: trouve = True; break
            pg.reload(); pg.wait_for_timeout(2500)
        note(trouve, "un exercice à deux cases (des coordonnées)")
        champs = pg.locator(".seance math-field")
        champs.nth(0).click(); pg.wait_for_timeout(200)
        pg.locator(".seance .pave").get_by_role("button", name="3", exact=True).click(); pg.wait_for_timeout(300)
        avert = lambda: pg.locator(".seance .avertissement").inner_text() if pg.locator(".seance .avertissement").count() else ""
        valider = pg.locator(".seance .pave button", has_text="Valider")
        # Pas dès la première case remplie (23/12/2026) : l'élève n'a pas encore eu le temps d'aller à l'autre.
        note(avert() == "" and valider.is_disabled(), "une case remplie, l'autre vide, l'élève y est encore : pas de message, Valider grisé")
        champs.nth(1).click(); pg.wait_for_timeout(200)
        note(avert() == "", "passer à l'autre case, ce n'est pas quitter les cases : pas de message")
        # Toucher Valider grisé : le message dit pourquoi.
        pg.locator(".seance .zone-valider").click(); pg.wait_for_timeout(300)
        note(avert() == MESSAGE, f"Valider grisé touché : « {avert()} »")
        pg.screenshot(path=str(CAPTURES / "case-vide-3-jeu.png"))
        # Quitter les cases (toucher l'énoncé) en laissant l'une vide : le message aussi.
        pg.reload(); pg.wait_for_timeout(2500)
        while pg.locator(".seance math-field").count() != 2:
            pg.reload(); pg.wait_for_timeout(2500)
        champs.nth(0).click(); pg.wait_for_timeout(200)
        pg.locator(".seance .pave").get_by_role("button", name="3", exact=True).click(); pg.wait_for_timeout(300)
        note(avert() == "", "un autre exercice : pas de message tant qu'on écrit")
        pg.locator(".seance .gabarit").first.click(position={"x": 5, "y": 5}); pg.wait_for_timeout(300)
        note(avert() == MESSAGE, "quitter les cases en laissant l'une vide : le message")
        champs.nth(1).click(); pg.wait_for_timeout(200)
        pg.locator(".seance .pave").get_by_role("button", name="4", exact=True).click(); pg.wait_for_timeout(300)
        note(pg.locator(".seance .avertissement").count() == 0 and not valider.is_disabled(), "les deux remplies : le message s'en va, on peut valider")
        ctx.close(); nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
