# -*- coding: utf-8 -*-
# =============================================================================
# LA SALLE D'ARCADE : LE BANC (23/12/2026, V2-E·b·1, PROCHAINE-TRANCHE.md « La vérification »)
# =============================================================================
# La partie bonus des astéroïdes de l'ancienne appli revient dans le jeu (src/arcade/). Ce banc vérifie,
# sur le VRAI serveur de l'appli, avec le jeu compilé et Chrome à la taille d'un téléphone :
#   1. LE MONDE : leo (4e) voit la pastille « Salle d'arcade » sur la carte ET sur l'océan, et la ligne
#      d'« Aujourd'hui » ; noe (CE2) n'a pas de partie dans la salle (pas de ligne) ;
#   2. UNE PARTIE REGARDÉE : un gabarit de développement nourrit l'arcade ; les morceaux descendent ;
#      toucher le bon REMPLIT UN TROU DANS L'ORDRE ; un PIÈGE coûte une vie et NOMME L'ERREUR ; trois
#      pièges FINISSENT la partie ; le record est un fait « partie-arcade » du journal, relu à l'accueil
#      de la salle, et il arrive au serveur ;
#   3. LE VAISSEAU : après deux calculs, il arrive ; on le glisse sous le bon morceau et on tire ;
#   4. RIEN NE TOUCHE LES FENÊTRES DE MAÎTRISE : le fichier de progression de leo, sur le serveur, est le
#      même, octet pour octet, avant et après ses parties ;
#   5. L'INVITATION : zoe (2nde) a 14 bonnes réponses d'affilée ; la 15e, dans « Ma séance », fait
#      proposer une partie. « Jouer » ouvre la salle par-dessus la séance, qui reste où elle était, et
#      la progression de zoe ne bouge pas pendant la partie ; « Revenir à ma séance » la retrouve ;
#   6. « PLUS TARD » : lou (2nde), même série ; « Plus tard » ferme l'invitation, la séance continue.
#   7. noe (CE2) n'a pas de partie.
# Et les finitions du 23/12 (la tranche suivante, partie B) :
#   5. la salle ouverte par-dessus la séance n'a pas la calculatrice (elle revient avec la séance) ;
#   8. LES VECTEURS DE CÔME : zoe (2nde) joue une manche de vecteurs, « AB(□ ; □) » : deux coordonnées
#      à attraper, x puis y ; le piège « x et y échangés » coûte une vie et se nomme ; sa progression ne
#      bouge pas d'un octet.
# Des données jetables (effacées à la fin), aucun compte d'enfant.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/salle_d_arcade.py
# Les photos vont dans essais/captures/ (salle-d-arcade-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4187"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="salle-d-arcade-")

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# ---- Les données jetables : les progressions, posées avant que le serveur démarre ----
def fenetre(justes):
    return {"tentatives": [{"juste": i < justes, "code": None if i < justes else "CALCUL", "temps": 9000, "mode": "trous", "date": "2026-12-20T10:00:00.000Z", "forme": "nue"} for i in range(10)]}
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
def poser(qui, progression):
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f:
        json.dump(progression, f)
# leo (4e) : ses fenêtres de calcul littéral, une série de 3. On vérifiera qu'elles ne bougent pas.
poser("leo", {"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 3, "competences": {"lit-developper": fenetre(6), "lit-reduire": fenetre(8)}, "historique": []})
# zoe et lou (2nde) : 14 bonnes réponses d'affilée, rien d'autre.
for qui in ["zoe", "lou"]:
    poser(qui, {"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 14, "competences": {}, "historique": []})

def octets(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), "rb") as f:
        return f.read()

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

def texte(pg, selecteur="body"):
    return " ".join(pg.locator(selecteur).first.inner_text().split()) if pg.locator(selecteur).count() else ""

def faits_du_serveur(qui):
    fichier = os.path.join(DATA, "journal", qui + ".jsonl")
    if not os.path.exists(fichier): return []
    return [json.loads(l) for l in open(fichier, encoding="utf-8") if l.strip()]

def faits_de_l_appareil(pg):
    return pg.evaluate("() => { try { return JSON.parse(localStorage.getItem('jeu-physique:journal:v1')).faits ?? []; } catch { return []; } }")

def en_latex(pg, selecteur):
    """Le texte d'un bloc, chaque formule KaTeX remise en LaTeX (sa source est dans une « annotation »)."""
    return pg.evaluate("""(s) => {
      const e = document.querySelector(s); if (!e) return '';
      const c = e.cloneNode(true);
      c.querySelectorAll('.katex').forEach((k) => { const a = k.querySelector('annotation'); k.replaceWith(document.createTextNode(a ? a.textContent : k.textContent)); });
      return c.textContent.replace(/\\s+/g, ' ').trim();
    }""", selecteur)

# ---- Résoudre une manche de l'arcade, d'après son énoncé ----
def termes(expression):
    """« 3x + 2 - 5x + 1 » → [(3, 'x'), (2, ''), (-5, 'x'), (1, '')]."""
    sortie = []
    for signe, nombre, lettre in re.findall(r"([+-]?)\s*(\d*)\s*(x?)", expression.replace(" ", "")):
        if nombre == "" and lettre == "": continue
        valeur = int(nombre) if nombre else 1
        sortie.append((-valeur if signe == "-" else valeur, lettre))
    return sortie

def coordonnees_du_vecteur(enonce):
    """Les deux coordonnées attendues d'une manche de vecteurs (les gabarits de vecteurs.js à réponse entière)."""
    pts = [(int(a), int(b)) for a, b in re.findall(r"\((-?\d+)\\ ;\\ (-?\d+)\)", enonce)]
    if "coordonnées du vecteur" in enonce: (a, b), (c, d) = pts[:2]; return [c - a, d - b]
    if "vec u + \\vec v" in enonce: (a, b), (c, d) = pts[:2]; return [a + c, b + d]
    if "vec u - \\vec v" in enonce: (a, b), (c, d) = pts[:2]; return [a - c, b - d]
    if "parallélogramme" in enonce: (a, b), (c, d), (e, f) = pts[:3]; return [a + e - c, b + f - d]
    if "overrightarrow{AD}" in enonce: (a, b), (c, d) = pts[:2]; return [a + c, b + d]
    k = int(re.search(r"(-?\d+)\\,\\vec u", enonce).group(1)); (a, b) = pts[0]; return [k * a, k * b]

def bons_morceaux(enonce):
    """Les coefficients des trous, dans l'ordre : [terme en x, constante], sans les termes nuls ; ou les deux coordonnées d'un vecteur."""
    if "coordonnées" in enonce: return coordonnees_du_vecteur(enonce)
    m = re.search(r"A = (-?\d+)\((.*?)\)", enonce)
    if m and "Développe" in enonce:
        k = int(m.group(1))
        dedans = termes(m.group(2))
        x = k * sum(c for c, l in dedans if l == "x"); b = k * sum(c for c, l in dedans if l == "")
    else:
        m = re.search(r"A = (.*?)\.?$", enonce)
        tout = termes(m.group(1).split("$")[0])
        x = sum(c for c, l in tout if l == "x"); b = sum(c for c, l in tout if l == "")
    coefs = [c for c in (x, b) if c != 0]
    return coefs if coefs else [b]

def etat(pg):
    return pg.evaluate("""() => { const p = document.querySelector('[data-arcade-partie]'); return p ? { trou: +p.dataset.trou, vies: +p.dataset.vies } : null; }""")

def toucher(pg, coef):
    """Touche l'astéroïde qui porte ce coefficient (il bouge : on lui envoie le toucher directement)."""
    pg.locator(f'.asteroide[data-coef="{coef}"]:not([disabled])').first.dispatch_event("click")
    pg.wait_for_timeout(350)

def un_piege(pg, bon):
    coefs = pg.evaluate("() => [...document.querySelectorAll('.asteroide:not([disabled])')].map((b) => +b.dataset.coef)")
    autres = [c for c in coefs if c != bon]
    return autres[0] if autres else None

def manche(pg):
    pg.wait_for_selector("[data-arcade-enonce]", timeout=15000)
    enonce = en_latex(pg, "[data-arcade-enonce]")
    return enonce, bons_morceaux(enonce)

# ---- La séance de physique (repris d'entrainement_physique.py) ----
def nb(s):
    return Fraction(s.replace("{,}", ".").replace("\\,", "").replace(",", "."))
def cherche(motif, txt):
    m = re.search(motif, txt)
    return nb(m.group(1)) if m else None
def resoudre(nom, txt):
    if nom == "Le poids et la masse":
        g, m = cherche(r"g = ([\d{},]+)", txt), cherche(r"masse de (\d+) g", txt)
        return m / 1000 * g
    if nom == "La hauteur de chute":
        t = cherche(r"tombe pendant t = (\d+)", txt)
        return Fraction(49, 10) * t * t
    if nom == "L'écho et la vitesse du son":
        return 170 * cherche(r"l'écho ([\d{},]+) s", txt)
    if nom == "Les km/h et les m/s":
        kmh, ms = cherche(r"roule à (\d+) km/h", txt), cherche(r"roule à (\d+) m/s", txt)
        return kmh / Fraction(36, 10) if kmh is not None else ms * Fraction(36, 10)
    if nom == "La vitesse entre deux images":
        return cherche(r"avance de (\d+) cm", txt) / 100 / cherche(r"Delta t = ([\d{},]+)", txt)
    if nom == "La loi d'Ohm":
        R = cherche(r"R = (\d+)", txt)
        I, U = cherche(r"I = (\d+) mA", txt), cherche(r"U = (\d+) V", txt)
        return R * I / 1000 if I is not None else 1000 * U / R
    return None
def en_decimal(f):
    return format((Decimal(f.numerator) / Decimal(f.denominator)).normalize(), "f").replace(".", ",")

def repondre_juste(pg):
    """Répond juste à l'exercice de physique affiché. Renvoie le verdict, ou None si on ne sait pas le résoudre."""
    pg.wait_for_selector(".seance .gabarit", timeout=30000)
    nom = pg.evaluate("() => document.querySelector('.seance .gabarit').textContent.trim()")
    if pg.locator(".seance math-field").count() != 1:
        print("    (pas aux cases :", nom, ")"); return None
    juste = resoudre(nom, en_latex(pg, ".seance .enonce"))
    if juste is None:
        print("    (je ne sais pas résoudre :", nom, ")"); return None
    pg.locator(".seance math-field").first.tap()
    pg.wait_for_timeout(300)
    for signe in en_decimal(juste):
        pg.locator(".seance .pave").get_by_role("button", name="virgule" if signe == "," else signe, exact=True).click()
        pg.wait_for_timeout(60)
    pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
    pg.wait_for_selector(".seance .verdict", timeout=60000)
    return "juste" if pg.locator(".seance .verdict.bon").count() else "faux"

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

        ctx, pg = appareil("leo", "leo12345")
        progression_de_leo = octets("leo")

        # ------------------------------------------------------------------------------------------
        print("1. LA SALLE DANS LE MONDE")
        ouvrir(pg, LE_JEU + "#carte", 3000)
        note(pg.locator("[data-vers-l-arcade]").is_visible(), "la carte du monde a la pastille « Salle d'arcade »")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-1-monde.png"))
        ouvrir(pg, LE_JEU + "#ocean", 3000)
        note(pg.locator("[data-vers-l-arcade]").is_visible(), "l'océan (le monde de loin) l'a aussi")
        pg.locator("[data-vers-l-arcade]").click()
        pg.wait_for_selector("[data-salle-d-arcade]", timeout=10000)
        lu = texte(pg, "[data-salle-d-arcade]")
        note("Les astéroïdes" in lu and "Pas encore de record" in lu and "rien ne se perd" in lu, "la pastille ouvre la salle : la règle, « rien ne se perd », pas encore de record")
        note(pg.locator("[data-outil-calculatrice]").count() == 0, "pas de calculatrice dans la salle")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-2-accueil.png"))
        ouvrir(pg, LE_JEU + "#aujourd-hui", 3000)
        note(pg.locator(".aujourdhui [data-vers-l-arcade]").count() == 1, "« Aujourd'hui » a la ligne « La salle d'arcade » (leo, 4e)")

        # ------------------------------------------------------------------------------------------
        print("2. UNE PARTIE REGARDÉE")
        ouvrir(pg, LE_JEU + "#arcade-20261223", 2500)
        pg.get_by_role("button", name="Jouer", exact=True).click()
        enonce, bons = manche(pg)
        print("    énoncé :", enonce, "→", bons)
        note(("Développe" in enonce or "Réduis" in enonce) and "Écris-la" not in enonce, "un calcul littéral nourrit l'arcade, sans la consigne de forme : « " + enonce + " »")
        reponse = texte(pg, "[data-arcade-reponse]")
        note(reponse.startswith("A =") and reponse.count("□") == len(bons), f"la réponse est à trous : « {reponse} »")
        pg.wait_for_timeout(900)
        y0 = pg.evaluate("() => [...document.querySelectorAll('.asteroide')].map((b) => new DOMMatrix(getComputedStyle(b).transform).m42)")
        pg.wait_for_timeout(700)
        y1 = pg.evaluate("() => [...document.querySelectorAll('.asteroide')].map((b) => new DOMMatrix(getComputedStyle(b).transform).m42)")
        note(len(y0) >= 2 and all(b > a or b < 0 for a, b in zip(y0, y1)), f"les morceaux descendent ({len(y0)} astéroïdes)")
        note(pg.locator(f'.asteroide[data-coef="{bons[0]}"]').count() == 1, "le bon morceau du premier trou est dans le ciel")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-3-partie.png"))
        # Chaque vague ne porte que des morceaux du trou en cours (un terme en x, puis un nombre seul).
        coefs = pg.evaluate("() => [...document.querySelectorAll('.asteroide')].map((b) => b.textContent.trim())")
        note(len(bons) < 2 or all(c.endswith("x") for c in coefs), f"la vague du premier trou ne porte que des termes en x : {coefs}")
        piege = un_piege(pg, bons[0]); toucher(pg, piege)
        note(etat(pg)["trou"] == 0, "le piège ne remplit pas le trou")
        message = texte(pg, "[data-arcade-message]")
        note(etat(pg)["vies"] == 2 and len(message) > 15 and message != "Ce n’est pas ce morceau-là.", f"un piège coûte une vie et nomme l'erreur : « {message[:110]} »")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-4-piege-nomme.png"))
        toucher(pg, bons[0])
        if len(bons) == 2:
            note(etat(pg)["trou"] == 1 and texte(pg, "[data-arcade-reponse] .rempli") != "", "toucher le bon remplit le premier trou : « " + texte(pg, "[data-arcade-reponse]") + " »")
            toucher(pg, bons[1])
        score = texte(pg, "[data-arcade-score]")
        note(score != "Score : 0", f"le calcul complété compte : {score}")
        enonce2, bons2 = manche(pg)
        note(enonce2 != enonce, "un nouveau calcul arrive : « " + enonce2 + " »")
        # Deux pièges de plus : trois en tout, la partie est finie.
        for _ in range(2):
            piege = un_piege(pg, bons2[0])
            if piege is not None: toucher(pg, piege)
        pg.wait_for_timeout(500)
        note(pg.locator("[data-arcade-fin]").count() == 1, "trois pièges finissent la partie : « " + texte(pg, "[data-arcade-fin]")[:80] + " »")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-5-fin.png"))
        faits = [f for f in faits_de_l_appareil(pg) if f.get("fait") == "partie-arcade"]
        note(len(faits) == 1 and faits[0].get("qui") == "leo" and re.match(r"^\d+:1$", faits[0].get("sur") or ""), f"le journal note la partie : {[(f.get('qui'), f.get('sur')) for f in faits]}")
        premier_score = int(faits[0]["sur"].split(":")[0]) if faits else 0
        note("Nouveau record" in texte(pg, "[data-arcade-fin]"), "la première partie est un nouveau record")

        # ------------------------------------------------------------------------------------------
        print("3. LE VAISSEAU")
        pg.get_by_role("button", name="Rejouer", exact=True).click()
        for q in range(2):
            _, b = manche(pg)
            for c in b: toucher(pg, c)
        pg.wait_for_timeout(600)
        note(pg.locator("[data-arcade-vaisseau]").count() == 1 and pg.get_by_role("button", name="Feu").count() == 1, "après deux calculs, le vaisseau arrive, avec « Feu »")
        _, b = manche(pg)
        avant = etat(pg)
        score_avant = texte(pg, "[data-arcade-score]")
        pris = False
        fin = time.time() + 20
        while time.time() < fin and not pris:
            pos = pg.evaluate("""(c) => {
              const a = document.querySelector(`.asteroide[data-coef="${c}"]`); const v = document.querySelector('[data-arcade-vaisseau]');
              if (!a || !v) return null;
              const ma = new DOMMatrix(getComputedStyle(a).transform), mv = new DOMMatrix(getComputedStyle(v).transform);
              return { ax: ma.m41 + a.offsetWidth / 2, ay: ma.m42, vx: mv.m41 + v.offsetWidth / 2 };
            }""", b[0])
            if pos is None: break
            if pos["vx"] < pos["ax"] - 12: pg.keyboard.press("ArrowRight")
            elif pos["vx"] > pos["ax"] + 12: pg.keyboard.press("ArrowLeft")
            elif 0 <= pos["ay"] <= 220: pg.keyboard.press("Space")
            pg.wait_for_timeout(90)
            e = etat(pg)
            # Pris : le trou suivant est ouvert (ou le calcul fini, et un nouveau est arrivé), sans vie perdue.
            pris = e is not None and e["vies"] == avant["vies"] and (e["trou"] > avant["trou"] or texte(pg, "[data-arcade-score]") != score_avant)
        note(pris, "on glisse le vaisseau sous le bon morceau (les flèches) et on tire : le morceau est pris")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-6-vaisseau.png"))
        # Finir cette partie : on revient à l'accueil de la salle (le record y est relu).
        pg.get_by_role("button", name="← Quitter").click()
        pg.wait_for_timeout(800)
        ouvrir(pg, LE_JEU + "#arcade", 2500)
        note(f"Ton record : {premier_score}" in texte(pg, "[data-arcade-record]"), "l'accueil de la salle relit le record dans le journal : « " + texte(pg, "[data-arcade-record]") + " »")

        # ------------------------------------------------------------------------------------------
        print("4. RIEN NE TOUCHE LES FENÊTRES DE MAÎTRISE")
        ouvrir(pg, LE_JEU + "#carte", 3000)   # la carte : le jeu dépose son journal
        note(attendre(lambda: any(f.get("fait") == "partie-arcade" for f in faits_du_serveur("leo")), 40), "le fait « partie-arcade » arrive au serveur, dans le journal de leo")
        note(octets("leo") == progression_de_leo, "la progression de leo, sur le serveur, n'a pas changé d'un octet (fenêtres, série, historique)")
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("5. L'INVITATION APRÈS UNE SÉRIE : « JOUER »")
        ctx, pg = appareil("zoe", "zoe12345")
        ouvrir(pg, LE_JEU + "#seance-physique-2nde", 3500)
        v = repondre_juste(pg)
        note(v == "juste", "zoe répond juste : sa 15e bonne réponse d'affilée")
        pg.wait_for_timeout(500)
        invitation = texte(pg, "[data-invitation-arcade]")
        note("15 bonnes réponses d'affilée" in invitation and pg.get_by_role("button", name="Plus tard").count() == 1, f"la séance propose une partie, avec « Plus tard » : « {invitation[:90]} »")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-7-invitation.png"))
        attendre(lambda: len(json.loads(octets("zoe")).get("historique", [])) >= 1, 30)
        pg.wait_for_timeout(1500)
        avant_partie = octets("zoe")
        note(json.loads(avant_partie)["serie"] == 15, "la 15e réponse est rangée sur le serveur (série 15)")
        rang_avant = texte(pg, ".seance .compte")
        pg.locator("[data-invitation-arcade]").get_by_role("button", name="Jouer").click()
        pg.wait_for_selector("[data-salle-d-arcade][data-ecran='partie']", timeout=10000)
        note(not pg.locator(".seance").is_visible(), "« Jouer » ouvre la salle par-dessus la séance, la partie commence tout de suite")
        note(pg.locator("[data-outil-calculatrice]").count() == 0 and pg.locator("[data-calculatrice-du-pave]").count() == 0, "la salle ouverte par-dessus la séance n'a pas la calculatrice (finition B.3), ni flottante ni dans le pavé")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-8-partie-en-seance.png"))
        for _ in range(3):
            _, b = manche(pg)
            piege = un_piege(pg, b[0])
            if piege is not None: toucher(pg, piege)
        pg.wait_for_selector("[data-arcade-fin]", timeout=10000)
        pg.wait_for_timeout(2000)
        note(octets("zoe") == avant_partie, "pendant la partie, la progression de zoe n'a pas bougé d'un octet")
        pg.get_by_role("button", name="Revenir à ma séance").click()
        pg.wait_for_timeout(600)
        note(pg.locator(".seance").is_visible() and texte(pg, ".seance .compte") == rang_avant and pg.locator(".seance .verdict.bon").count() == 1 and pg.locator("[data-invitation-arcade]").count() == 0,
             f"« Revenir à ma séance » la retrouve où elle était ({rang_avant}, la correction affichée), sans nouvelle invitation")
        # Depuis le 25/12/2026, pendant une saisie au pavé, la calculatrice est un bouton posé au-dessus du pavé (sans pastille).
        note(pg.locator("[data-outil-calculatrice]").count() + pg.locator("[data-calculatrice-du-pave]").count() == 1, "la calculatrice revient avec la séance (la pastille, ou le bouton du pavé)")
        pg.locator(".seance .reponse > button.bouton-principal").click()
        pg.wait_for_timeout(800)
        note(texte(pg, ".seance .compte").startswith("2 /"), "la séance continue : « Suivant » mène au deuxième exercice")
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("6. « PLUS TARD »")
        ctx, pg = appareil("lou", "lou12345")
        ouvrir(pg, LE_JEU + "#seance-physique-2nde", 3500)
        v = repondre_juste(pg)
        pg.wait_for_timeout(500)
        note(v == "juste" and pg.locator("[data-invitation-arcade]").count() == 1, "lou a la même invitation à sa 15e bonne réponse")
        pg.get_by_role("button", name="Plus tard").click()
        pg.wait_for_timeout(400)
        note(pg.locator("[data-invitation-arcade]").count() == 0 and pg.locator("[data-salle-d-arcade]").count() == 0, "« Plus tard » ferme l'invitation, sans partie")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-9-plus-tard.png"))
        pg.locator(".seance .reponse > button.bouton-principal").click()
        pg.wait_for_timeout(800)
        note(texte(pg, ".seance .compte").startswith("2 /"), "la séance continue après « Plus tard »")
        v2 = repondre_juste(pg)
        pg.wait_for_timeout(400)
        if v2 == "juste": note(pg.locator("[data-invitation-arcade]").count() == 0, "la 16e bonne réponse ne repropose pas (la suivante sera à 30)")
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("7. NOE (CE2) : PAS DE PARTIE POUR SA CLASSE")
        ctx, pg = appareil("noe", "noe12345")
        ouvrir(pg, LE_JEU + "#aujourd-hui", 3000)
        note(pg.locator(".aujourdhui").count() == 1 and pg.locator("[data-vers-l-arcade]").count() == 0, "« Aujourd'hui » de noe n'a pas la ligne de la salle")
        ouvrir(pg, LE_JEU + "#arcade", 2500)
        note("pas encore de partie pour ta classe" in texte(pg, "[data-salle-d-arcade]"), "la salle le lui dit, sans rien d'autre")
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("8. LES VECTEURS DE CÔME (zoe, 2nde)")
        # Une graine dont la première manche est « les coordonnées de AB », avec le piège « x et y échangés »
        # (les règles sont pures : Node la trouve, et la salle rejoue ce tirage par « #arcade-<graine> »).
        code_js = ("import { creerHasard } from './src/olympiade/hasard.js'; import { tirerUneManche, gabaritsDeLArcade } from './src/arcade/arcade.js';"
                   "const g2 = gabaritsDeLArcade('2nde'); for (let g = 1; g < 2000; g++) { const m = tirerUneManche(g2, creerHasard(g), null);"
                   "if (m.gabarit === 'vec-coordonnees' && m.trous[0].choix.some((c) => c.code === 'ECHANGE')) { console.log(JSON.stringify({ g, echange: m.trous[0].choix.find((c) => c.code === 'ECHANGE').coef })); break; } }")
        trouve = json.loads(subprocess.run([NODE, "--input-type=module", "-e", code_js], cwd=str(ESSAIS.parent), capture_output=True, text=True, encoding="utf-8", check=True).stdout)
        ctx, pg = appareil("zoe", "zoe12345")
        progression_de_zoe = octets("zoe")
        ouvrir(pg, LE_JEU + f"#arcade-{trouve['g']}", 2500)
        pg.get_by_role("button", name="Jouer", exact=True).click()
        enonce, bons = manche(pg)
        print("    énoncé :", enonce, "→", bons)
        note(pg.locator("[data-arcade-reponse][data-forme='couple']").count() == 1 and "overrightarrow{AB}" in en_latex(pg, "[data-arcade-reponse]"),
             "un gabarit de vecteurs nourrit l'arcade : « " + en_latex(pg, "[data-arcade-reponse]") + " »")
        note(pg.locator(".trou[data-coordonnee='x'].actif").count() == 1 and pg.locator(".trou[data-coordonnee='y']").count() == 1,
             "les deux trous se lisent comme les deux coordonnées, x (le trou en cours) puis y")
        coefs = pg.evaluate("() => [...document.querySelectorAll('.asteroide')].map((b) => b.textContent.trim())")
        note(str(bons[0]).replace("-", "−") in coefs and all(re.fullmatch(r"−?\d+", c) for c in coefs), f"la vague de x porte des nombres, dont le bon : {coefs}")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-10-vecteurs.png"))
        toucher(pg, trouve["echange"])
        message = texte(pg, "[data-arcade-message]")
        note(etat(pg)["vies"] == 2 and etat(pg)["trou"] == 0 and "échangé x et y" in message, f"le piège « x et y échangés » coûte une vie et se nomme : « {message[:100]} »")
        pg.screenshot(path=str(CAPTURES / "salle-d-arcade-11-vecteurs-piege.png"))
        toucher(pg, bons[0])
        note(etat(pg)["trou"] == 1 and "ordonnée" in texte(pg, "[data-arcade-message]") and pg.locator("[data-arcade-reponse] .rempli[data-coordonnee='x']").count() == 1,
             "la bonne abscisse remplit le trou de x, et l'on passe à l'ordonnée : « " + texte(pg, "[data-arcade-reponse]") + " »")
        toucher(pg, bons[1])
        note(texte(pg, "[data-arcade-score]") != "Score : 0", "la bonne ordonnée complète le calcul : " + texte(pg, "[data-arcade-score]"))
        pg.get_by_role("button", name="← Quitter").click()
        pg.wait_for_timeout(1500)
        note(octets("zoe") == progression_de_zoe, "la progression de zoe, sur le serveur, n'a pas changé d'un octet")
        ctx.close()
        nav.close()
finally:
    if serveur:
        serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
ok = sum(1 for b in bilan if b.startswith("OK"))
print(f"Bilan : {ok}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if ok == len(bilan) and not erreurs else 1)
