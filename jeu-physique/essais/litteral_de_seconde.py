# -*- coding: utf-8 -*-
# =============================================================================
# LE CALCUL LITTÉRAL DE SECONDE : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md « La vérification »)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), le jeu compilé, Chrome à la taille d'un téléphone :
#   1. SANS RÉGLAGE, RIEN NE CHANGE : zoe (2nde) joue une séance : vecteurs et physique, aucun lit2-* ;
#   2. LA PAGE DU PARENT : pour zoe, quatre chapitres de 2nde ; « le calcul littéral » en ce moment, « les
#      vecteurs » vus ;
#   3. LA SÉANCE 7 + 3 : sept exercices de calcul littéral, trois de vecteurs ; une réponse juste à
#      lit2-carre-plus, tapée au pavé, fait avancer IR_CARRE_PLUS (la compétence de l'ancienne appli), en
#      forme nue, sur le serveur ;
#   4. TAPER (5x − 4)(5x + 4) AU PAVÉ, à 390 px : « 25x² − 16 » recopié reçoit « pas fini » et l'élève
#      reste sur l'exercice ; la factorisée est juste. Puis HORS LIGNE (l'appli coupée) : une autre réponse
#      tapée est jugée par le Giac embarqué ;
#   5. LA 4e ET LA 3e INCHANGÉES : leo (4e) et tim (3e), sans réglage, ont le calcul de 4e, aucun lit2-*.
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/litteral_de_seconde.py
# Les photos vont dans essais/captures/ (litteral-de-seconde-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4189"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="litteral-de-seconde-")

bilan = []
def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

def node(code):
    return json.loads(subprocess.run([NODE, "--input-type=module", "-e", code], cwd=str(JEU), capture_output=True, text=True, encoding="utf-8", check=True).stdout)

NOMS = node("import { GABARIT_DE_LA_SEANCE, QUATRIEME } from './src/seance/programmes.js';"
            "console.log(JSON.stringify({ noms: Object.fromEntries(Object.values(GABARIT_DE_LA_SEANCE).map((g) => [g.nom.toUpperCase(), g.id])), quatrieme: QUATRIEME.competences }));")

# ---- Les données jetables ----
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
comptes = node("import { createRequire } from 'node:module'; const require = createRequire(process.cwd() + '/../olympiade/package.json'); const b = require('bcryptjs');"
               "const c = (identifiant, mdp, role, classe) => ({ identifiant, hachage: b.hashSync(mdp, 4), role, ...(classe ? { classe } : {}) });"
               "console.log(JSON.stringify([c('parent', 'papa1234', 'parent'), c('zoe', 'zoe12345', 'eleve', '2nde'), c('leo', 'leo12345', 'eleve', '4e'), c('tim', 'tim12345', 'eleve', '3e')]));")
with open(os.path.join(DATA, "comptes.json"), "w", encoding="utf-8") as f: json.dump(comptes, f)
for qui in ["zoe", "leo", "tim"]:
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f:
        json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": {}, "historique": []}, f)
def lire(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), encoding="utf-8") as f: return json.load(f)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    assert "prêt" in serveur.stdout.readline()

def connecter(ctx, qui, mdp):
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

def attendre(condition, delai=40):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

def en_latex(pg, selecteur):
    return pg.evaluate("""(s) => { const e = document.querySelector(s); if (!e) return '';
      const c = e.cloneNode(true); c.querySelectorAll('.katex').forEach((k) => { const a = k.querySelector('annotation'); k.replaceWith(document.createTextNode(a ? a.textContent : k.textContent)); });
      return c.textContent.replace(/\\s+/g, ' ').trim(); }""", selecteur)

# Les touches du pavé, par ce qu'on veut écrire : « ( » ouvre une parenthèse (le curseur dedans), « ) » en
# sort (la flèche →), « ² » met au carré ce qui précède.
TOUCHES = {"+": "plus", "-": "moins", "x": "x", "²": "au carré", "(": "parenthèses", ")": "avancer"}
def taper(pg, texte):
    for signe in texte:
        pg.locator(".seance .pave").get_by_role("button", name=TOUCHES.get(signe, signe), exact=True).click()
        pg.wait_for_timeout(70)

def gabarit_affiche(pg):
    pg.wait_for_selector(".seance .gabarit", timeout=30000)
    return NOMS["noms"].get(pg.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim().toUpperCase()"), "?")

def valider(pg):
    pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
    pg.wait_for_function("() => document.querySelector('.seance .verdict') || document.querySelector('.seance .avertissement')", timeout=60000)
    pg.wait_for_timeout(200)

def suivant(pg):
    pg.wait_for_timeout(900)   # la séance ignore un toucher trop proche du verdict
    pg.locator(".seance .reponse > button.bouton-principal").click()
    pg.wait_for_timeout(500)

def reponse_carre_plus(enonce):
    """« Développe et réduis A = (3x + 4)^{2}. » → « 9x²+24x+16 »."""
    m = re.search(r"\((\d*)x \+ (\d+)\)\^\{2\}", enonce)
    a = int(m.group(1) or 1); b = int(m.group(2))
    terme = lambda c, l: ("" if c == 1 and l else str(c)) + l
    return f"{terme(a * a, 'x')}²+{terme(2 * a * b, 'x')}+{b * b}"

def jouer_une_seance(pg, juste_pour=None, photo=None):
    """Dix exercices ; « 0 » dans chaque case, sauf lit2-carre-plus, répondu juste. Rend les gabarits joués."""
    ouvrir(pg, LE_JEU + "#seance", 3500)
    joues = []
    for rang in range(10):
        g = gabarit_affiche(pg)
        joues.append(g)
        if photo and rang == 0: pg.screenshot(path=str(CAPTURES / photo))
        pg.wait_for_selector(".seance .pave, .seance .chasse, .seance .tuiles", timeout=15000)
        champs = pg.locator(".seance math-field")
        if g == "lit2-carre-plus" and juste_pour is not None:
            champs.nth(0).tap(); pg.wait_for_timeout(150)
            taper(pg, reponse_carre_plus(en_latex(pg, ".seance .enonce")))
            juste_pour.append(True)
        elif champs.count() > 0:
            for i in range(champs.count()):
                champs.nth(i).tap(); pg.wait_for_timeout(150)
                pg.locator(".seance .pave").get_by_role("button", name="0", exact=True).click(); pg.wait_for_timeout(60)
        else:
            pg.locator(".seance .reponse button").first.click(); pg.wait_for_timeout(150)
        valider(pg)
        if pg.locator(".seance .verdict").count() == 0:
            # « 0 » pour une expression factorisée : « pas fini » ; on écrit une réponse fausse qui se lit.
            champs.nth(0).tap(); pg.keyboard.press("Control+a"); pg.keyboard.press("Backspace"); taper(pg, "x+1"); valider(pg)
        suivant(pg)
    return joues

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
        print("1. SANS RÉGLAGE, RIEN NE CHANGE (zoe, 2nde)")
        ctx_zoe, zoe = appareil("zoe", "zoe12345")
        joues = jouer_une_seance(zoe)
        print("    ", joues)
        note(all(g.startswith("vec-") or g.startswith("phy-") for g in joues), "les dix exercices sont des vecteurs et de la physique, aucun lit2-*")

        # ------------------------------------------------------------------------------------------
        print("2. LA PAGE DU PARENT")
        ctx_parent = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        ctx_parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        parent = ctx_parent.new_page()
        parent.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        parent.goto(ICI + "/parent"); parent.wait_for_timeout(2000)
        parent.locator("#onglets-eleves button", has_text="zoe").click(); parent.wait_for_timeout(1200)
        selects = parent.locator("#liste-chapitres select")
        note(parent.locator("#formulaire-chapitres").is_visible() and selects.count() == 4, "zoe (2nde) : le bloc « Le chapitre du moment », quatre chapitres (« les fonctions affines » depuis la PR #114)")
        parent.locator("select[data-chapitre='2nde-vecteurs']").select_option("vu"); parent.wait_for_timeout(1200)
        parent.locator("select[data-chapitre='2nde-litteral']").select_option("en-ce-moment"); parent.wait_for_timeout(1200)
        note(lire("zoe").get("chapitresDuMoment") == {"2nde-litteral": "en-ce-moment", "2nde-vecteurs": "vu"}, f"le serveur range le réglage : {lire('zoe').get('chapitresDuMoment')}")
        parent.locator("#formulaire-chapitres").screenshot(path=str(CAPTURES / "litteral-de-seconde-1-page-du-parent.png"))
        parent.locator("#onglets-eleves button", has_text="tim").click(); parent.wait_for_timeout(1200)
        note(parent.locator("#formulaire-chapitres").is_hidden(), "tim (3e) : pas de bloc")

        # ------------------------------------------------------------------------------------------
        print("3. LA SÉANCE 7 + 3, ET IR_CARRE_PLUS QUI AVANCE")
        ouvrir(zoe, LE_JEU + "#carte", 3000)
        repondu = []
        for essai in range(4):
            joues = jouer_une_seance(zoe, juste_pour=repondu, photo="litteral-de-seconde-2-seance.png" if essai == 0 else None)
            print("    ", joues)
            if essai == 0:
                note(sum(g.startswith("lit2-") for g in joues) == 7 and sum(g.startswith("vec-") for g in joues) == 3, f"7 exercices de calcul littéral, 3 de vecteurs ({sum(g.startswith('lit2-') for g in joues)} et {sum(g.startswith('vec-') for g in joues)})")
            if repondu: break
        ouvrir(zoe, LE_JEU + "#carte", 3000)
        ok = attendre(lambda: any(t.get("juste") for t in lire("zoe").get("competences", {}).get("IR_CARRE_PLUS", {}).get("tentatives", [])), 40)
        t = lire("zoe").get("competences", {}).get("IR_CARRE_PLUS", {}).get("tentatives", [])
        note(bool(repondu) and ok and all(x.get("forme") == "nue" for x in t), f"une réponse juste à lit2-carre-plus, tapée au pavé, fait avancer IR_CARRE_PLUS sur le serveur, en forme nue ({len(t)} réponse(s))")

        # ------------------------------------------------------------------------------------------
        print("4. TAPER (5x − 4)(5x + 4) AU PAVÉ, PUIS HORS LIGNE")
        trouve = False
        # On joue, exercice après exercice (une réponse fausse qui se lit), jusqu'à un « a²x² − b² » à
        # factoriser : la séance espace les gestes, recharger sans répondre redonnerait les mêmes.
        ouvrir(zoe, LE_JEU + "#seance", 3000)
        essai = 0
        for essai in range(120):   # 120 tirages au plus (60 ne suffisaient pas toujours : recette du 25/12)
            if gabarit_affiche(zoe) == "lit2-factoriser-identite" and re.search(r"B = \d+x\^\{2\} - \d+\.$", en_latex(zoe, ".seance .enonce")):
                trouve = True; break
            champs = zoe.locator(".seance math-field")
            zoe.wait_for_selector(".seance .pave, .seance .chasse, .seance .tuiles", timeout=15000)
            for i in range(champs.count()):
                champs.nth(i).tap(); zoe.wait_for_timeout(120)
                zoe.locator(".seance .pave").get_by_role("button", name="0", exact=True).click()
            if champs.count() == 0: zoe.locator(".seance .reponse button").first.click()
            valider(zoe)
            if zoe.locator(".seance .verdict").count() == 0:
                champs.nth(0).tap(); zoe.keyboard.press("Control+a"); zoe.keyboard.press("Backspace"); taper(zoe, "x+1"); valider(zoe)
            fin_de_seance = zoe.locator(".seance .reponse > button.bouton-principal", has_text="Voir le bilan").count() > 0
            suivant(zoe)
            if fin_de_seance: ouvrir(zoe, LE_JEU + "#seance", 3000)
        enonce = en_latex(zoe, ".seance .enonce")
        note(trouve, f"un exercice « factoriser a²x² − b² » : « {enonce} » (après {essai + 1} exercice(s) joué(s))")
        m = re.search(r"B = (\d+)x\^\{2\} - (\d+)\.$", enonce)
        a, b = int(round(int(m.group(1)) ** 0.5)), int(round(int(m.group(2)) ** 0.5))
        zoe.locator(".seance math-field").first.tap(); zoe.wait_for_timeout(200)
        note(zoe.locator(".seance .pave").get_by_role("button", name="x", exact=True).count() == 1 and zoe.locator(".seance .pave").get_by_role("button", name="au carré", exact=True).count() == 1,
             "le pavé des expressions : la lettre x, le carré, les parenthèses")
        taper(zoe, f"{a * a}x²-{b * b}")
        valider(zoe)
        avert = zoe.locator(".seance .avertissement").inner_text() if zoe.locator(".seance .avertissement").count() else ""
        note(zoe.locator(".seance .verdict").count() == 0 and "pas fini" in avert, f"l'énoncé recopié : « {avert} », l'élève reste sur l'exercice")
        zoe.screenshot(path=str(CAPTURES / "litteral-de-seconde-3-pas-fini.png"))
        zoe.locator(".seance math-field").first.tap(); zoe.keyboard.press("Control+a"); zoe.keyboard.press("Backspace"); zoe.wait_for_timeout(150)
        taper(zoe, f"({a}x-{b})({a}x+{b})")
        lu = zoe.evaluate("() => document.querySelector('.seance math-field').value")
        valider(zoe)
        note(zoe.locator(".seance .verdict.bon").count() == 1, f"({a}x − {b})({a}x + {b}) tapé au pavé (« {lu} ») est juste")
        zoe.screenshot(path=str(CAPTURES / "litteral-de-seconde-4-juste.png"))
        # Hors ligne : l'appli ne répond plus ; la séance continue, Giac est embarqué.
        zoe.route("**/api/**", lambda route: route.abort())
        suivant(zoe)
        # Jusqu'au bilan : chaque réponse tapée reçoit un verdict (jamais « je n'arrive pas à corriger »), et
        # une réponse à lit2-carre-plus, s'il en vient une, est juste.
        jugees, pannes, juste_hors_ligne = 0, 0, None
        for _ in range(12):
            # La séance peut finir sans que « Voir le bilan » ait été vu (une dernière réponse restée à
            # reprendre) : sans exercice à l'écran, on s'arrête (recette du 25/12).
            zoe.wait_for_timeout(600)
            if zoe.locator(".seance .gabarit").count() == 0: break
            g = gabarit_affiche(zoe)
            champs = zoe.locator(".seance math-field")
            zoe.wait_for_selector(".seance .pave, .seance .chasse, .seance .tuiles", timeout=15000)
            if g == "lit2-carre-plus":
                champs.nth(0).tap(); zoe.wait_for_timeout(150); taper(zoe, reponse_carre_plus(en_latex(zoe, ".seance .enonce"))); valider(zoe)
                juste_hors_ligne = zoe.locator(".seance .verdict.bon").count() == 1
            else:
                for i in range(champs.count()):
                    champs.nth(i).tap(); zoe.wait_for_timeout(120)
                    zoe.locator(".seance .pave").get_by_role("button", name="0", exact=True).click()
                if champs.count() == 0: zoe.locator(".seance .reponse button").first.click()
                valider(zoe)
                if zoe.locator(".seance .verdict").count() == 0 and zoe.locator(".seance .avertissement", has_text="pas fini").count():
                    champs.nth(0).tap(); zoe.keyboard.press("Control+a"); zoe.keyboard.press("Backspace"); taper(zoe, "x+1"); valider(zoe)
            if zoe.locator(".seance .avertissement", has_text="corriger").count(): pannes += 1; break
            if zoe.locator(".seance .verdict").count(): jugees += 1
            if zoe.locator(".seance .reponse > button.bouton-principal", has_text="Voir le bilan").count(): break
            suivant(zoe)
        zoe.screenshot(path=str(CAPTURES / "litteral-de-seconde-5-hors-ligne.png"))
        note(jugees >= 3 and pannes == 0 and juste_hors_ligne is not False,
             f"hors ligne, l'appli coupée : {jugees} réponses tapées jugées par le Giac embarqué, aucune panne" + (", et lit2-carre-plus juste" if juste_hors_ligne else ""))
        zoe.unroute("**/api/**")
        ctx_zoe.close()

        # ------------------------------------------------------------------------------------------
        print("5. LA 4e ET LA 3e INCHANGÉES")
        for qui, mdp in [("leo", "leo12345"), ("tim", "tim12345")]:
            ctx, pg = appareil(qui, mdp)
            joues = jouer_une_seance(pg)
            note(all(g in NOMS["quatrieme"] for g in joues), f"{qui} : dix exercices du calcul de 4e, aucun lit2-* ({joues[:3]}…)")
            ctx.close()
        ctx_parent.close()
        nav.close()
finally:
    if serveur: serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
