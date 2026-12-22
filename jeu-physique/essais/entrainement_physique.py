# -*- coding: utf-8 -*-
# =============================================================================
# L'ENTRAÎNEMENT DE PHYSIQUE DANS LA SÉANCE : LE BANC (22/12/2026, V2-E·a, PROCHAINE-TRANCHE.md)
# =============================================================================
# La 2nde a désormais deux programmes dans « Ma séance » : les vecteurs et la physique de 2nde
# (src/olympiade/physique-seconde.js). Ce banc vérifie, sur le VRAI serveur de l'appli :
#   1. zoe (2nde) a des vecteurs sûrs et le poids fragile : « Ta séance » propose la physique, en
#      insistant sur « le poids et la masse » ;
#   2. la séance est une série de physique : chaque exercice a sa grandeur et son unité autour de la
#      case (« P = ☐ N ») ; une réponse décimale tapée à la virgule est jugée par Giac, exactement ;
#      une ERREUR CONNUE (la masse gardée en grammes…) est nommée ; aucune notion de 2de pas encore
#      découverte n'est proposée ;
#   3. la séance finie, « S'entraîner » est fait ; la progression a ses réponses de physique, et le
#      geste de l'appli (G_CARRE, G_UNITES) quand la chute ou les km/h sont venus ;
#   4. LE PONT : zoe franchit « tambour2 » (le signal périodique) ; la séance suivante propose
#      « Période et fréquence » ;
#   5. la page du parent montre « La physique de 2nde » ;
#   6. lou (2nde), sur trois jours : vecteurs, physique, vecteurs. L'adaptatif mêle les deux.
# Des données jetables (effacées à la fin), le jeu compilé (dist/) et Chrome. Aucun compte d'enfant.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/entrainement_physique.py
# Les photos vont dans essais/captures/ (entrainement-physique-*.png), que git ignore.
# =============================================================================
import datetime, json, os, re, shutil, subprocess, sys, tempfile, time
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4185"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="entrainement-physique-")

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# ---- Les données jetables : la progression de zoe, posée avant que le serveur démarre ----
VECTEURS = ["vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu", "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme"]
def dix_reponses(justes):
    return {"tentatives": [{"juste": i < justes, "code": None if i < justes else "CALCUL", "temps": 9000, "mode": "trous", "date": "2026-12-20T10:00:00.000Z", "forme": "nue"} for i in range(10)]}
competences = {v: dix_reponses(10) for v in VECTEURS}
# La physique du collège déjà travaillée (9 sur 10), sauf le poids : 4 sur 10, fragile.
for g in ["phy-vitesse-moyenne", "phy-kmh-ms", "phy-chute-hauteur", "phy-echo", "phy-ohm"]:
    competences[g] = dix_reponses(9)
competences["phy-poids"] = dix_reponses(4)
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
with open(os.path.join(DATA, "progression", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": competences, "historique": []}, f)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne

def connecter(ctx, qui, mdp):
    """Un élève, sur un appareil neuf : le code du parent, puis son mot de passe (comme pre-version.py)."""
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") != "code":
        return
    r = ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code})
    assert r.ok, r.text()

def ouvrir(pg, chemin, attente=1500):
    pg.goto("about:blank")
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def attendre(condition, delai=30):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

def faits_du_serveur(qui):
    fichier = os.path.join(DATA, "journal", qui + ".jsonl")
    if not os.path.exists(fichier): return []
    return [json.loads(l) for l in open(fichier, encoding="utf-8") if l.strip()]

def progression_du_serveur(qui):
    fichier = os.path.join(DATA, "progression", qui + ".json")
    return json.load(open(fichier, encoding="utf-8")) if os.path.exists(fichier) else {}

def texte(pg, selecteur="body"):
    return " ".join(pg.locator(selecteur).first.inner_text().split()) if pg.locator(selecteur).count() else ""

# ---- Lire un exercice de physique, et le résoudre ----
def enonce_en_latex(pg):
    """L'énoncé, chaque formule remise en LaTeX (KaTeX garde sa source dans une « annotation »)."""
    return pg.evaluate("""() => {
      const e = document.querySelector('.seance .enonce').cloneNode(true);
      e.querySelectorAll('.katex').forEach((k) => { const a = k.querySelector('annotation'); k.replaceWith(document.createTextNode(a ? a.textContent : k.textContent)); });
      return e.textContent.replace(/\\s+/g, ' ');
    }""")

def nb(s):
    return Fraction(s.replace("{,}", ".").replace("\\,", "").replace(",", "."))

def cherche(motif, txt):
    m = re.search(motif, txt)
    return nb(m.group(1)) if m else None

# Pour chaque gabarit (son nom à l'écran) : (la bonne réponse, une erreur connue, son code, un bout du message).
def resoudre(nom, txt):
    if nom == "Le poids et la masse":
        g, m = cherche(r"g = ([\d{},]+)", txt), cherche(r"masse de (\d+) g", txt)
        return m / 1000 * g, m * g, "GRAMMES", "gardé les grammes"
    if nom == "La hauteur de chute":
        t = cherche(r"tombe pendant t = (\d+)", txt)
        return Fraction(49, 10) * t * t, Fraction(98, 10) * t * t, "DEMI_OUBLIE", "Le ½ compte"
    if nom == "L'écho et la vitesse du son":
        t = cherche(r"l'écho ([\d{},]+) s", txt)
        return 170 * t, 340 * t, "ALLER_RETOUR", "l'aller ET le retour"
    if nom == "Les km/h et les m/s":
        kmh, ms = cherche(r"roule à (\d+) km/h", txt), cherche(r"roule à (\d+) m/s", txt)
        if kmh is not None: return kmh / Fraction(36, 10), kmh / 36, "PUISSANCE_DIX", "puissance de dix"
        return ms * Fraction(36, 10), ms * 36, "PUISSANCE_DIX", "puissance de dix"
    if nom == "La vitesse entre deux images":
        cm, dt = cherche(r"avance de (\d+) cm", txt), cherche(r"Delta t = ([\d{},]+)", txt)
        return cm / 100 / dt, cm / dt, "CENTIMETRES", "gardé les centimètres"
    if nom == "La loi d'Ohm":
        R = cherche(r"R = (\d+)", txt)
        I, U = cherche(r"I = (\d+) mA", txt), cherche(r"U = (\d+) V", txt)
        if I is not None: return R * I / 1000, R * I, "MILLIAMPERES", "gardé les milliampères"
        return 1000 * U / R, U / R, "AMPERES", "en ampères"
    if nom == "Période et fréquence":
        T, f = cherche(r"T = (\d+) ms", txt), cherche(r"f = (\d+) Hz", txt)
        if T is not None: return Fraction(1000) / T, Fraction(1) / T, "MS_S", "gardé les millisecondes"
        return Fraction(1000) / f, Fraction(1) / f, "MS_S", "en secondes"
    if nom == "L'énergie pour fondre la glace":
        m = cherche(r"glaçon de (\d+) g", txt)
        return 334 * m / 1000, 334 * m, "GRAMMES", "gardé les grammes"
    if nom == "La loi des nœuds":
        I, I1 = cherche(r"I = (\d+) mA", txt), cherche(r"I_1 = (\d+) mA", txt)
        return I - I1, I + I1, "SOMME", "ce qui entre ressort"
    if nom == "La loi des mailles":
        UG, U1 = cherche(r"U_G = ([\d{},]+)", txt), cherche(r"U_1 = ([\d{},]+)", txt)
        return UG - U1, UG + U1, "SOMME", "s'ajoutent"
    return None

def en_decimal(f):
    """Une fraction à écriture décimale finie, écrite à la française : 49/10 → « 4,9 »."""
    texte_ = format((Decimal(f.numerator) / Decimal(f.denominator)).normalize(), "f")
    return texte_.replace(".", ",")

PHYSIQUE = {"L'énergie pour fondre la glace", "La vitesse entre deux images", "Les km/h et les m/s", "Le poids et la masse", "La hauteur de chute",
            "Période et fréquence", "L'écho et la vitesse du son", "La loi de Snell-Descartes", "La loi des nœuds", "La loi des mailles", "La loi d'Ohm"}
NOTIONS_DE_2DE = {"L'énergie pour fondre la glace", "Période et fréquence", "La loi de Snell-Descartes", "La loi des nœuds", "La loi des mailles"}

def nom_de_l_exercice(pg):
    pg.wait_for_selector(".seance .gabarit", timeout=30000)
    return pg.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim()")

def taper(pg, valeurs):
    """Tape chaque valeur dans sa case, au pavé (comme un doigt), puis « Valider »."""
    pg.wait_for_selector(".seance math-field", timeout=30000)
    champs = pg.locator(".seance math-field")
    for i, valeur in enumerate(valeurs):
        champs.nth(i).tap()
        pg.wait_for_timeout(300)
        for signe in valeur:
            pg.locator(".seance .pave").get_by_role("button", name="virgule" if signe == "," else signe, exact=True).click()
            pg.wait_for_timeout(60)
    pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()

def verdict(pg):
    """Le verdict après « Valider » : (« juste » | « faux » | « reprendre », le texte affiché)."""
    pg.wait_for_selector(".seance .verdict, .seance .avertissement", timeout=60000)
    if pg.locator(".seance .verdict").count() == 0:
        return "reprendre", texte(pg, ".seance .avertissement")
    return ("juste" if pg.locator(".seance .verdict.bon").count() else "faux"), texte(pg, ".seance .verdict")

def suivant(pg):
    pg.wait_for_timeout(800)
    pg.locator(".seance .reponse > button.bouton-principal").click()
    pg.wait_for_timeout(500)

def repondre_vite(pg):
    """Une réponse quelconque (« 1 » dans chaque case, ou le premier choix) : pour avancer."""
    pg.wait_for_timeout(800)
    if pg.locator(".tuile").count() > 0:
        for _ in range(2): pg.locator(".tuile:not([disabled])").first.click()
        pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
    elif pg.locator(".calcul").count() > 0:
        pg.locator(".calcul").first.click()
        pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
    else:
        taper(pg, ["1"] * pg.locator(".seance math-field").count())
    return verdict(pg)

def jouer_une_seance(pg, quoi, avec_erreur=False, captures=False):
    """Dix exercices. Renvoie les noms des gabarits, et ce qui a été vérifié en route."""
    noms, unites, justes, reponses_justes, erreur_nommee = [], 0, 0, 0, None
    for rang in range(10):
        nom = nom_de_l_exercice(pg)
        noms.append(nom)
        txt = enonce_en_latex(pg)
        en_cases = pg.locator(".seance math-field").count() == 1 and pg.locator(".calcul").count() == 0
        if en_cases and pg.locator(".seance .saisie .unite").count() == 1: unites += 1
        solution = resoudre(nom, txt) if en_cases else None
        if solution and captures and rang == 0:
            pg.screenshot(path=str(CAPTURES / "entrainement-physique-2-exercice.png"))
        if solution and avec_erreur and erreur_nommee is None:
            juste, faux, code, bout = solution
            print(f"    {nom} : je tape l'erreur {code} ({en_decimal(faux)})")
            taper(pg, [en_decimal(faux)])
            v, lu = verdict(pg)
            erreur_nommee = (v == "faux" and bout in lu, nom, code, lu)
            if captures: pg.screenshot(path=str(CAPTURES / "entrainement-physique-3-erreur-nommee.png"))
        elif solution:
            juste = solution[0]
            taper(pg, [en_decimal(juste)])
            v, lu = verdict(pg)
            reponses_justes += 1
            if v == "juste": justes += 1
            else: print(f"    (pas juste : {nom}, tapé {en_decimal(juste)} : {lu[:120]} ; énoncé : {txt[:160]})")
            if captures and justes == 1 and v == "juste" and "," in en_decimal(juste):
                pg.screenshot(path=str(CAPTURES / "entrainement-physique-4-juste.png"))
        else:
            repondre_vite(pg)
        suivant(pg)
    return {"noms": noms, "unites": unites, "justes": justes, "reponses_justes": reponses_justes, "erreur": erreur_nommee}

def programme_du_jour(pg):
    """Ce que dit le bloc « S'entraîner » de « Ta séance »."""
    pg.wait_for_selector(".aujourdhui .bloc.entrainer", timeout=30000)
    pg.wait_for_timeout(1500)
    return texte(pg, ".aujourdhui .bloc.entrainer")

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    demarrer()
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append("zoe : " + str(e)[:300]))
        pg.goto(ICI + "/")
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)

        # ------------------------------------------------------------------------------------------
        print("1. ZOE (2nde) : DES VECTEURS SÛRS, LE POIDS FRAGILE")
        ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
        lu = programme_du_jour(pg)
        print("    « " + lu + " »")
        note("La physique de 2nde" in lu, "« Ta séance » propose la physique de 2nde")
        note("le poids et la masse" in lu, "elle insiste sur la notion fragile : le poids et la masse")
        pg.screenshot(path=str(CAPTURES / "entrainement-physique-1-aujourd-hui.png"))

        # ------------------------------------------------------------------------------------------
        print("2. LA SÉANCE : UNE SÉRIE DE PHYSIQUE")
        pg.locator(".bloc.entrainer").get_by_role("button", name="Lancer ma séance").click()
        r = jouer_une_seance(pg, "zoe", avec_erreur=True, captures=True)
        print("    exercices :", r["noms"])
        note(all(n in PHYSIQUE for n in r["noms"]), "les dix exercices sont de physique")
        note(not any(n in NOTIONS_DE_2DE for n in r["noms"]), "aucune notion de 2de pas encore découverte (rien de traversé)")
        note(r["unites"] >= 1, f"l'unité est écrite après la case ({r['unites']} exercices aux cases)")
        note(r["erreur"] is not None and r["erreur"][0], "une erreur connue de physique est nommée : " + (f"{r['erreur'][2]} dans « {r['erreur'][1]} » — {r['erreur'][3][:110]}" if r["erreur"] else "aucune"))
        note(r["reponses_justes"] >= 1 and r["justes"] == r["reponses_justes"], f"chaque bonne réponse tapée (à la virgule) est jugée juste par Giac ({r['justes']}/{r['reponses_justes']})")
        pg.wait_for_selector(".seance .bilan h2", timeout=10000)
        note(True, "le bilan : " + texte(pg, ".seance .bilan h2"))
        pg.screenshot(path=str(CAPTURES / "entrainement-physique-5-bilan.png"))

        # ------------------------------------------------------------------------------------------
        print("3. LA SÉANCE FINIE")
        ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
        lu = programme_du_jour(pg)
        note("La physique de 2nde" in lu and pg.locator(".bloc.entrainer .fait").count() == 1, "« S'entraîner » est fait, toujours la physique : « " + lu[:90] + " »")
        attendre(lambda: len(progression_du_serveur("zoe").get("historique", [])) >= 10, 30)
        prog = progression_du_serveur("zoe")
        joues = {h["gabarit"] for h in prog.get("historique", [])}
        note(len(prog.get("historique", [])) >= 10 and all(g.startswith("phy-") for g in joues), f"la progression, sur le serveur, a ses dix réponses de physique ({sorted(joues)})")
        if "phy-chute-hauteur" in joues:
            note(len(prog["competences"].get("G_CARRE", {}).get("tentatives", [])) >= 1, "la hauteur de chute est rangée aussi sous le geste G_CARRE de l'appli")
        if "phy-kmh-ms" in joues:
            note(len(prog["competences"].get("G_UNITES", {}).get("tentatives", [])) >= 1, "les km/h sont rangés aussi sous le geste G_UNITES de l'appli")

        # ------------------------------------------------------------------------------------------
        print("4. LE PONT : ZOE FRANCHIT TAMBOUR2 (LE SIGNAL PÉRIODIQUE)")
        ouvrir(pg, LE_JEU + "#tambour2-carte", 3000)
        ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
        note(attendre(lambda: ("etape-traversee", "tambour2") in [(f["fait"], f["sur"]) for f in faits_du_serveur("zoe")], 40), "l'étape tambour2 est traversée (journal du serveur)")
        ouvrir(pg, LE_JEU + "#seance-physique-2nde", 2500)
        r2 = jouer_une_seance(pg, "zoe")
        print("    exercices :", r2["noms"])
        note("Période et fréquence" in r2["noms"], "la séance suivante propose « Période et fréquence » : la notion découverte est entraînable")
        note(not any(n in NOTIONS_DE_2DE - {"Période et fréquence"} for n in r2["noms"]), "les notions de 2de encore à découvrir restent à l'écart")
        note(r2["justes"] == r2["reponses_justes"], f"chaque bonne réponse tapée est juste ({r2['justes']}/{r2['reponses_justes']})")

        # ------------------------------------------------------------------------------------------
        print("5. LA PAGE DU PARENT")
        parent = nav.new_context(viewport={"width": 1000, "height": 900}, locale="fr-FR")
        assert parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"}).ok
        pp = parent.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        pp.goto(ICI + "/parent")
        pp.wait_for_timeout(2000)
        pp.get_by_role("button", name="zoe", exact=True).click()
        pp.wait_for_timeout(2000)
        if pp.locator("#inventaire").count() and pp.locator("#inventaire summary").count():
            pp.locator("#inventaire summary").first.click()
            pp.wait_for_timeout(500)
        seance_du_parent = texte(pp, "#seance")
        note("La physique de 2nde" in seance_du_parent and "Le poids et la masse" in seance_du_parent, "la page du parent montre « La physique de 2nde » et ses compétences")
        pp.locator("#seance").screenshot(path=str(CAPTURES / "entrainement-physique-6-parent.png"))
        parent.close()

        # ------------------------------------------------------------------------------------------
        print("6. LOU (2nde), TROIS JOURS : L'ADAPTATIF MÊLE MATHS ET PHYSIQUE")
        ctx2 = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        connecter(ctx2, "lou", "lou12345")
        pl = ctx2.new_page()
        pl.on("pageerror", lambda e: erreurs.append("lou : " + str(e)[:300]))
        pl.clock.install(time=datetime.datetime.now() - datetime.timedelta(days=3))
        pl.goto(ICI + "/")
        pl.get_by_text("Oui, c'est le mien").click()
        pl.wait_for_timeout(1000)
        suite = []
        for jour in range(3):
            if jour > 0:
                pl.clock.fast_forward(24 * 3600 * 1000)
            ouvrir(pl, LE_JEU + "#aujourd-hui", 2500)
            lu = programme_du_jour(pl)
            suite.append("physique" if "La physique de 2nde" in lu else "vecteurs" if "Les vecteurs" in lu else "?")
            print(f"    jour {jour + 1} : « {lu[:80]} »")
            if jour == 1: pl.screenshot(path=str(CAPTURES / "entrainement-physique-7-lou-jour-2.png"))
            if jour < 2:
                pl.locator(".bloc.entrainer").get_by_role("button", name="Lancer ma séance").click()
                jouer_une_seance(pl, "lou")
                pl.wait_for_selector(".seance .bilan h2", timeout=10000)
                attendre(lambda: sum(1 for f in faits_du_serveur("lou") if f["fait"] == "seance-finie") >= jour + 1, 30)
        note(suite == ["vecteurs", "physique", "vecteurs"], f"trois jours de suite : {suite} (attendu vecteurs, physique, vecteurs)")
        ctx2.close()

        note(erreurs == [], "aucune erreur dans la page" + ("" if not erreurs else " : " + erreurs[0]))
        nav.close()
finally:
    if serveur:
        serveur.kill()
    shutil.rmtree(DATA, ignore_errors=True)

echecs = [b for b in bilan if b.startswith("ÉCHEC")]
print()
print(f"{len(bilan) - len(echecs)}/{len(bilan)} vérifications réussies")
sys.exit(1 if echecs else 0)
