# -*- coding: utf-8 -*-
# =============================================================================
# LA PRÉ-VERSION V2 : L'ESSAI DE FUMÉE (20/12/2026, PROCHAINE-TRANCHE.md partie D)
# =============================================================================
# Avant que Côme (2nde), Saul (4e) et Lélio (CM2) jouent : le chemin d'un enfant, de bout en bout, sur
# le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs, des données jetables), le jeu compilé de ce
# dépôt (dist/) et Chrome. zoe joue Côme (2nde), leo joue Saul (4e), noe joue Lélio (CE2). Aucun compte
# des enfants n'est touché : tout se passe dans un dossier temporaire, effacé à la fin.
#   1. zoe, son appareil : connexion, « Oui, c'est le mien », « Prêt à jouer sans réseau. » ;
#      « Aujourd'hui » propose la première étape du parcours de 2nde ; « Commencer » l'ouvre ;
#   2. « Lancer ma séance » : « Ma séance » s'ouvre ; une réponse arrive dans sa progression ;
#   3. la carte de l'étape gagnée (le moment « carte » de l'étape, celui où elle est traversée) :
#      « Mon album » la montre ; le fait arrive au serveur ;
#   4. le lendemain (l'horloge de Playwright) : « Revoir » propose la carte ; « Retourner »,
#      « Je savais » ; « Aujourd'hui » passe à l'autre discipline ;
#   5. sans réseau (contexte.set_offline) : le jeu s'ouvre, une étape se traverse ; le réseau revenu,
#      le fait arrive dans journal/zoe.jsonl (le rapprochement de la tranche H3) ;
#   6. le parent : « Repartir de zéro » pour zoe (son nom retapé) ; l'ancienne progression est gardée ;
#      sur l'appareil de zoe, « Aujourd'hui » repropose la même première découverte, « Mon album » est
#      vide, rien à revoir, et le journal de l'appareil repart de zéro ;
#   7. leo (4e), noe (CE2), pia (6e) : le MÊME écran « Ta séance » (trois étapes numérotées, la
#      découverte en avant) ; la première étape attendue, à leur hauteur (le CE2 et la 6e lisent les
#      parcours de 6e) ; « S'entraîner » : « Ma séance » de leur programme, ou « pas encore
#      d'exercices » ; aucune étape de première dans la liste ;
#   8. pia (6e, sans programme) traverse sa découverte : « Fait », « L'océan est à toi », et
#      « Explorer l'océan » ouvre l'océan ;
#   9. leo (4e) et noe (CE2) lancent « Ma séance » : un exercice de leur programme (le calcul de 4e,
#      la course aux maths), le pavé qui va avec (des chiffres seuls pour noe), une réponse tapée, rangée
#      dans leur progression sous un exercice de leur programme.
# LA SÉANCE COMMUNE (20/12/2026, journal/2026-12-20-seance-commune.md) a changé les parties 1, 7 et 8, et ajouté la 9 :
# « Aujourd'hui » s'appelle « Ta séance », noe est en CE2 comme Lélio, pia s'ajoute. pia était en CM1 ;
# le CM1 a reçu les exercices du primaire (20/12, PR suivante) : elle est passée en 6e, une classe
# encore sans exercices, pour que la partie 8 garde le cas « rien de prévu ».
# L'HORLOGE : le jour 1 est AVANT-HIER, le jour 2 HIER ; la remise à zéro, faite par le serveur, est
# donc datée APRÈS tout ce que zoe a joué, comme dans la vraie vie (le journal range ses faits par date).
# AVANT : « npm run build » dans jeu-physique/.
#   python essais/pre-version.py
# Les photos vont dans essais/captures/ (pre-version-*.png), que git ignore.
# =============================================================================
import datetime, json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4179"
ICI = "http://127.0.0.1:" + PORT
# Depuis le retrait de l'ancienne appli (23/12/2026), « / » mène au jeu avec « / » pour retour, plus « /exercices ».
LE_JEU = "/jeu-physique/?retour=/"
DATA = tempfile.mkdtemp(prefix="pre-version-")
CLE_DU_JOURNAL = "jeu-physique:journal:v1"
JOUR = 24 * 3600 * 1000

# Ce que le jeu doit proposer, calculé par le jeu lui-même (Node, src/seance/aujourdhui.js) : la
# première découverte de chaque classe, celle de zoe le lendemain (l'autre discipline), et les étapes
# de première, cachées aux enfants.
ATTENDU = json.loads(subprocess.run([NODE, "--input-type=module", "-e", """
  const { ETAPES_EN_PREPARATION, masquerLesEtapesEnPreparation } = await import('./src/carte/chantiers.js');
  const { journeeDe } = await import('./src/seance/aujourdhui.js');
  const { programmeDeLaClasse } = await import('./src/seance/programmes.js');
  const { TITRES_DU_JEU } = await import('../commun/titres-du-jeu.js');
  masquerLesEtapesEnPreparation(true);
  const maintenant = new Date();
  const titre = (classe, plus = {}) => journeeDe({ classe }, { maintenant, ...plus }).decouverte.titre;
  const etape = (classe) => journeeDe({ classe }, { maintenant }).decouverte.etape;
  const programme = (classe) => programmeDeLaClasse(classe)?.nom ?? null;
  console.log(JSON.stringify({
    zoe: titre('2nde'), leo: titre('4e'), noe: titre('CE2'), pia: titre('6e'), pia_etape: etape('6e'),
    programmes: { zoe: programme('2nde'), leo: programme('4e'), noe: programme('CE2'), pia: programme('6e') },
    exercices: { leo: [...(programmeDeLaClasse('4e')?.competences ?? [])], noe: [...(programmeDeLaClasse('CE2')?.competences ?? [])] },
    zoe_le_lendemain: titre('2nde', { traverses: ['racine5'], hier: { jour: 'la veille', discipline: 'maths' } }),
    racine5: TITRES_DU_JEU.etapes.racine5,
    cachees: ETAPES_EN_PREPARATION.map((id) => ({ id, titre: TITRES_DU_JEU.etapes[id] })),
  }));
"""], cwd=str(JEU), capture_output=True, text=True, check=True).stdout)

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne

def connecter(ctx, qui, mdp):
    """Un élève, sur un appareil neuf : le code du parent, puis son mot de passe (comme jouer_hors_ligne.py)."""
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
    """Un vrai chargement : une adresse qui ne change que par son « # » ne recharge pas la page."""
    pg.goto("about:blank")
    try:
        pg.goto(ICI + chemin)
    except Exception as err:
        print("    (chargement :", str(err).splitlines()[0][:80], ")")
    pg.wait_for_timeout(attente)

def texte(pg):
    return " ".join(pg.inner_text("body").split())

def attendre(condition, delai=30):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.5)
    return False

def faits_du_serveur(qui="zoe"):
    fichier = os.path.join(DATA, "journal", qui + ".jsonl")
    if not os.path.exists(fichier): return []
    return [json.loads(l) for l in open(fichier, encoding="utf-8") if l.strip()]

def progression_du_serveur(qui="zoe"):
    fichier = os.path.join(DATA, "progression", qui + ".json")
    return json.load(open(fichier)) if os.path.exists(fichier) else {}

def journal_de_l_appareil(pg):
    lu = pg.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_JOURNAL)
    return json.loads(lu)["faits"] if lu else []

def depuis_le_dernier_effacement(faits):
    """La règle de commun/journal.js, redite ici pour lire le journal de l'appareil."""
    faits = sorted(faits, key=lambda f: (f["quand"], f["id"]))
    rangs = [i for i, f in enumerate(faits) if f["fait"] == "parcours-efface"]
    return faits if not rangs else [f for f in faits[rangs[-1] + 1:] if not f.get("reprise")]

def titre_de_la_decouverte(pg):
    titre = pg.locator(".aujourdhui .bloc.decouvrir .titre")
    return titre.inner_text().strip() if titre.count() else None

def la_meme_seance(pg):
    """L'écran commun aux trois enfants (la séance commune, 20/12) : le titre « Ta séance », trois étapes
    numérotées 1, 2, 3 (Découvrir, S'entraîner, Revoir), et la découverte en avant."""
    h1 = pg.locator(".aujourdhui h1")
    numeros = [n.strip() for n in pg.locator(".aujourdhui .etapes .numero").all_inner_texts()]
    titres = [t.strip() for t in pg.locator(".aujourdhui .etapes h2").all_inner_texts()]
    prochaine = pg.locator(".aujourdhui .bloc.prochaine")
    return (h1.count() == 1 and h1.inner_text().strip() == "Ta séance" and numeros == ["1", "2", "3"]
            and [t.lower() for t in titres] == ["découvrir", "s'entraîner", "revoir"]
            and prochaine.count() == 1 and "decouvrir" in (prochaine.get_attribute("class") or ""))

def aujourd_hui(pg, attendu=None):
    """Ouvre « Aujourd'hui », UNE fois ; rend le titre de la découverte (ou None) et le texte de l'écran.
    Avec « attendu » : laisse à l'écran quinze secondes pour le montrer. La classe, les faits du serveur
    arrivent avec la synchronisation, un instant après l'ouverture : l'écran se recompose seul."""
    ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
    pg.wait_for_selector(".aujourdhui", timeout=20000)
    if attendu is not None:
        fin = time.time() + 15
        while time.time() < fin and titre_de_la_decouverte(pg) != attendu:
            pg.wait_for_timeout(300)
    return titre_de_la_decouverte(pg), texte(pg)

def repondre_a_la_seance(pg):
    """Une réponse à l'exercice de « Ma séance » à l'écran, juste ou non (comme jouer_hors_ligne.py)."""
    pg.wait_for_timeout(1500)
    if pg.locator(".tuile").count() > 0:
        for _ in range(2):
            pg.locator(".tuile:not([disabled])").first.click()
    elif pg.locator(".calcul").count() > 0:
        pg.locator(".calcul").first.click()
    else:
        pg.wait_for_selector("math-field", timeout=30000)
        champs = pg.locator("math-field")
        for i in range(champs.count()):
            champs.nth(i).tap()             # un écran tactile : l'enfant touche la case
            # Puis un temps de doigt : une touche pressée dans la même milliseconde que le toucher
            # de la case peut encore écrire dans la case d'avant (sondé le 20/12 : jamais à 300 ms).
            pg.wait_for_timeout(300)
            pg.locator(".touche.chiffre").filter(has_text=re.compile(r"^1$")).first.click()
            pg.wait_for_timeout(300)
    valider = pg.locator("button:not([disabled])", has_text="Valider")
    if valider.count() == 0:
        pg.screenshot(path=str(CAPTURES / "pre-version-seance-sans-valider.png"))
        print("    (pas de « Valider » allumé ; boutons :", pg.locator(".seance button").all_inner_texts(), ")")
        return False
    valider.first.click()
    pg.wait_for_timeout(2500)
    return True

def montre_une_etape_cachee(pg):
    """La liste des étapes (« #liste ») montre-t-elle une étape de première ? Rend les titres trouvés."""
    ouvrir(pg, LE_JEU + "#liste", 2500)
    # Les titres exacts des étapes de la liste (« Le carburant », caché, est le début de « Le carburant
    # de course », montré : une recherche dans le texte de la page se tromperait).
    titres = {" ".join(s.split()) for s in pg.locator(".titre").all_inner_texts()}
    note(len(titres) > 50, f"la liste montre {len(titres)} titres d'étapes")
    return [c["titre"] for c in ATTENDU["cachees"] if c["titre"] in titres]

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    with sync_playwright() as p:
        demarrer()
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append("zoe : " + str(e)[:300]))
        pg.clock.install(time=datetime.datetime.now() - datetime.timedelta(days=2))

        # ------------------------------------------------------------------------------------------
        print("1. ZOE (2nde), AVANT-HIER : RATTACHER L'APPAREIL, LA PREMIÈRE DÉCOUVERTE")
        pg.goto(ICI + "/")
        note(pg.url.endswith(LE_JEU), "l'accueil de l'appli mène au jeu : " + pg.url)
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        ouvrir(pg, LE_JEU + "#liste")
        note(attendre(lambda: "Prêt à jouer sans réseau." in texte(pg), 90), "« Prêt à jouer sans réseau. »")
        titre, lu = aujourd_hui(pg, ATTENDU["zoe"])
        note(titre == ATTENDU["zoe"], f"« Aujourd'hui » propose la première étape de 2nde : « {titre} » (attendu « {ATTENDU['zoe']} »)")
        note("Lancer ma séance" in lu, "« S'entraîner » : « Lancer ma séance »")
        note(la_meme_seance(pg), "« Ta séance » : trois étapes numérotées, la découverte en avant")
        note(pg.locator(".bloc.revoir .vignette").count() == 0 and "Aucune carte à revoir aujourd'hui." in texte(pg), "rien à revoir : « Aucune carte à revoir aujourd'hui. »")
        pg.screenshot(path=str(CAPTURES / "pre-version-1-aujourd-hui.png"))
        pg.locator(".bloc.decouvrir").get_by_role("button", name="Commencer").click()
        pg.wait_for_timeout(2500)
        note(pg.locator(".aujourdhui").count() == 0 and ATTENDU["zoe"] in texte(pg), "« Commencer » ouvre l'étape : « " + texte(pg)[:90] + "… »")
        pg.screenshot(path=str(CAPTURES / "pre-version-2-etape.png"))

        # ------------------------------------------------------------------------------------------
        print("2. MA SÉANCE")
        aujourd_hui(pg, ATTENDU["zoe"])
        pg.get_by_role("button", name="Lancer ma séance").click()
        pg.wait_for_timeout(1500)
        note(pg.locator(".seance h1").count() == 1 and pg.locator(".seance h1").inner_text().strip() == "Ma séance", "« Ma séance » s'ouvre")
        note(repondre_a_la_seance(pg), "une réponse donnée, « Valider »")
        note(attendre(lambda: len(progression_du_serveur().get("historique", [])) >= 1), "la réponse est arrivée dans sa progression, sur le serveur")
        pg.screenshot(path=str(CAPTURES / "pre-version-3-seance.png"))

        # ------------------------------------------------------------------------------------------
        print("3. LA CARTE GAGNÉE, DANS « MON ALBUM »")
        ouvrir(pg, LE_JEU + "#racine5-carte", 3000)
        aujourd_hui(pg, ATTENDU["zoe"])
        # Le jeu dépose ses faits à la synchronisation : ici, à la réouverture.
        note(attendre(lambda: ("etape-traversee", "racine5") in [(f["fait"], f["sur"]) for f in faits_du_serveur()]), "l'étape traversée est arrivée au serveur (journal/zoe.jsonl)")
        pg.get_by_role("button", name="Mon album").click()
        pg.wait_for_timeout(1500)
        bilan_album = pg.locator(".bilan").inner_text() if pg.locator(".bilan").count() else ""
        note(" ".join(bilan_album.split()) == "Tu as gagné 1 carte, sur 1 île.", "« Mon album » : « " + " ".join(bilan_album.split()) + " »")
        pg.screenshot(path=str(CAPTURES / "pre-version-4-album.png"))

        # ------------------------------------------------------------------------------------------
        print("4. HIER : LA CARTE REVIENT ; « JE SAVAIS »")
        pg.clock.fast_forward(JOUR)
        titre_du_lendemain, lu = aujourd_hui(pg, ATTENDU["zoe_le_lendemain"])
        note(titre_du_lendemain == ATTENDU["zoe_le_lendemain"], f"la découverte du lendemain : « {titre_du_lendemain} » (attendu « {ATTENDU['zoe_le_lendemain']} »)")
        veille = json.loads(pg.evaluate("localStorage.getItem('jeu-physique:aujourd-hui:v1')") or "{}")
        note(veille.get("discipline") == "physique-chimie", "un jour sur deux, l'autre discipline : " + str(veille))
        note(pg.locator(".bloc.revoir .vignette").count() == 1 and "Une carte revient aujourd'hui." in lu, "« Revoir » : « Une carte revient aujourd'hui. »")
        pg.screenshot(path=str(CAPTURES / "pre-version-5-lendemain.png"))
        pg.locator(".bloc.revoir").get_by_role("button", name="Revoir", exact=True).click()
        pg.wait_for_timeout(1500)
        pg.get_by_role("button", name="Retourner", exact=True).click()
        pg.wait_for_timeout(900)
        pg.get_by_role("button", name="Je savais", exact=True).click()
        pg.wait_for_timeout(800)
        note("C'est tout pour aujourd'hui." in texte(pg), "« C'est tout pour aujourd'hui. »")
        note(attendre(lambda: ("carte-revisee", "racine5", "su") in [(f["fait"], f["sur"], f.get("resultat")) for f in faits_du_serveur()]), "la révision est arrivée au serveur")
        # A5 (Jérôme, 20/12/2026 : « lanterne éteinte pour ce test ») : une révision n'allume rien sur la carte.
        traversees = sorted(f["sur"] for f in faits_du_serveur() if f["fait"] == "etape-traversee")
        note(traversees == ["racine5"], "une révision réussie ne traverse rien d'autre (A5, lanterne éteinte) : " + str(traversees))

        # ------------------------------------------------------------------------------------------
        print("5. SANS RÉSEAU, PUIS LE RÉSEAU REVENU")
        ctx.set_offline(True)
        titre_sans_reseau, _ = aujourd_hui(pg, titre_du_lendemain)
        note(titre_sans_reseau == titre_du_lendemain, "sans réseau, « Aujourd'hui » s'ouvre, la même journée")
        ouvrir(pg, LE_JEU + "#racine6-porte", 3000)
        note(("etape-traversee", "racine6") in [(f["fait"], f["sur"]) for f in journal_de_l_appareil(pg)], "une étape traversée sans réseau : le fait est dans le journal de l'appareil")
        pg.wait_for_timeout(2000)
        note("racine6" not in [f["sur"] for f in faits_du_serveur()], "et pas encore sur le serveur")
        ctx.set_offline(False)
        note(attendre(lambda: "racine6" in [f["sur"] for f in faits_du_serveur()], 40), "le réseau revenu, le fait part tout seul (H3)")
        note(erreurs == [], "aucune erreur dans la page : " + str(erreurs))

        # ------------------------------------------------------------------------------------------
        print("6. LE PARENT : « REPARTIR DE ZÉRO » POUR ZOE")
        parent = nav.new_context(viewport={"width": 1000, "height": 900}, locale="fr-FR")
        assert parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"}).ok
        pp = parent.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        pp.on("dialog", lambda d: (erreurs.append("parent : une boîte de dialogue « " + d.message[:80] + " »"), d.dismiss()))
        pp.goto(ICI + "/parent")
        pp.wait_for_timeout(2000)
        pp.get_by_role("button", name="zoe", exact=True).click()
        pp.wait_for_timeout(1500)
        pp.locator("#inventaire-titre").click()
        pp.locator("#zero-confirmation").scroll_into_view_if_needed()
        bouton = pp.locator("#zero-repartir")
        note(bouton.is_disabled(), "le bouton « Repartir de zéro » est éteint tant que le nom n'est pas retapé")
        pp.locator("#zero-confirmation").fill("leo")
        note(bouton.is_disabled(), "le nom d'un autre enfant ne l'allume pas")
        pp.locator("#zero-confirmation").fill("Zoé")
        note(bouton.is_enabled(), "« Zoé » l'allume")
        pp.locator("#reinitialisation").screenshot(path=str(CAPTURES / "pre-version-6-repartir-de-zero.png"))
        bouton.click()
        note(attendre(lambda: "repart de zéro" in pp.locator("#zero-etat").inner_text(), 15), "la page le dit : « " + pp.locator("#zero-etat").inner_text() + " »")
        note(faits_du_serveur()[-1]["fait"] == "parcours-efface", "le journal de zoe, sur le serveur, finit par « parcours effacé »")
        note(progression_du_serveur().get("historique", []) == [] and progression_du_serveur().get("neuveDepuis") is not None, "sa progression est neuve, datée")
        gardees = os.listdir(os.path.join(DATA, "avant-remise-a-neuf")) if os.path.isdir(os.path.join(DATA, "avant-remise-a-neuf")) else []
        note(len(gardees) == 1 and gardees[0].startswith("zoe-"), "l'ancienne progression est gardée : " + str(gardees))
        note(pp.locator("#zero-repartir").is_disabled() and pp.locator("#zero-confirmation").input_value() == "", "la case est revenue éteinte et vide")

        print("   …puis l'appareil de zoe")
        titre, lu = aujourd_hui(pg, titre_du_lendemain)
        note(titre == titre_du_lendemain, f"« Aujourd'hui » repropose la première découverte du jour : « {titre} »")
        note(pg.locator(".bloc.revoir .vignette").count() == 0 and "Aucune carte à revoir aujourd'hui." in texte(pg), "rien à revoir : « Aucune carte à revoir aujourd'hui. »")
        pg.screenshot(path=str(CAPTURES / "pre-version-7-apres-remise.png"))
        note(depuis_le_dernier_effacement(journal_de_l_appareil(pg)) == [], "le journal de l'appareil repart de zéro")
        pg.get_by_role("button", name="Mon album").click()
        pg.wait_for_timeout(1500)
        note(pg.locator(".vide").count() == 1 and "Ton album est vide" in pg.locator(".vide").inner_text(), "« Mon album » est vide")
        pg.wait_for_timeout(2000)
        note(faits_du_serveur()[-1]["fait"] == "parcours-efface", "l'appareil n'a rien redéposé par-dessus l'effacement")
        trouvees = montre_une_etape_cachee(pg)
        note(trouvees == [], "aucune étape de première dans la liste de zoe : " + str(trouvees))

        # ------------------------------------------------------------------------------------------
        print("7. LEO (4e), NOE (CE2) ET PIA (6e), CHACUN SUR SON APPAREIL : LE MÊME ÉCRAN (9 : LES SÉANCES DE LEO ET NOE)")
        for qui, mdp, classe in [("leo", "leo12345", "4e"), ("noe", "noe12345", "CE2"), ("pia", "pia12345", "6e")]:
            autre = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
            connecter(autre, qui, mdp)
            pa = autre.new_page()
            pa.on("pageerror", lambda e, qui=qui: erreurs.append(qui + " : " + str(e)[:300]))
            pa.goto(ICI + "/")
            pa.get_by_text("Oui, c'est le mien").click()
            pa.wait_for_timeout(1000)
            titre, lu = aujourd_hui(pa, ATTENDU[qui])
            note(titre == ATTENDU[qui], f"{qui} ({classe}) : « Aujourd'hui » propose « {titre} » (attendu « {ATTENDU[qui]} »)")
            note(la_meme_seance(pa), f"{qui} : « Ta séance », trois étapes numérotées, la découverte en avant")
            programme = ATTENDU["programmes"][qui]
            if programme is None:
                note("Pas encore d'exercices pour ta classe." in lu and "Lancer ma séance" not in lu, f"{qui} : pas encore d'exercices pour sa classe")
            else:
                # Le nom du programme ouvre la phrase, avec sa majuscule (« Ma séance — La course aux maths ») :
                # on le cherche sans tenir compte des majuscules.
                note("Lancer ma séance" in lu and programme.lower() in lu.lower(), f"{qui} : « Lancer ma séance », sur {programme}")
            note("Choisir une série" not in lu, f"{qui} : plus de « Choisir une série »")
            pa.screenshot(path=str(CAPTURES / f"pre-version-8-{qui}.png"))
            if qui in ("leo", "noe"):
                print(f"9. {qui.upper()} ({classe}) : SA SÉANCE, {programme.upper()}")
                pa.get_by_role("button", name="Lancer ma séance").click()
                pa.wait_for_timeout(1500)
                note(pa.locator(".seance h1").count() == 1, f"{qui} : « Ma séance » s'ouvre")
                enonce = texte(pa)
                note("vecteur" not in enonce.lower(), f"{qui} : l'exercice n'est pas de vecteurs : « " + enonce[:140].replace("\n", " ") + "… »")
                # Le pavé : des chiffres seuls en CE2 ; √, a/b, aⁿ en 4e.
                pa.wait_for_selector(".touche", timeout=30000)
                etiquettes = [e.strip() for e in pa.locator(".touche").all_inner_texts()]
                if qui == "noe":
                    note("√" not in etiquettes and "a/b" not in etiquettes and "×" not in etiquettes and "0" in etiquettes,
                         f"noe : le pavé de chiffres, sans √ ni a/b ni × ({etiquettes})")
                else:
                    note("√" in etiquettes and "a/b" in etiquettes, "leo : le pavé des nombres exacts, avec √ et a/b")
                pa.screenshot(path=str(CAPTURES / f"pre-version-11-seance-{qui}.png"))
                note(repondre_a_la_seance(pa), f"{qui} : une réponse tapée, « Valider »")
                pa.screenshot(path=str(CAPTURES / f"pre-version-12-seance-{qui}-corrigee.png"))
                gabarits = lambda: [r.get("gabarit") for r in progression_du_serveur(qui).get("historique", [])]
                note(attendre(lambda: len(gabarits()) >= 1) and all(g in ATTENDU["exercices"][qui] for g in gabarits()),
                     f"{qui} : sa réponse arrive dans sa progression, sous un exercice de son programme ({gabarits()})")
            if qui == "pia":
                print("8. PIA (6e) : SA DÉCOUVERTE FAITE, L'OCÉAN EST À ELLE")
                ouvrir(pa, LE_JEU + "#" + ATTENDU["pia_etape"] + "-carte", 3000)
                titre, lu = aujourd_hui(pa, ATTENDU["pia"])
                note(titre == ATTENDU["pia"], f"pia : l'étape du jour reste « {titre} », une fois traversée")
                fait = pa.locator(".bloc.decouvrir .fait")
                note(fait.count() == 1 and fait.inner_text().strip() == "Fait", "pia : « Découvrir » dit « Fait »")
                note("L'océan est à toi" in lu and "Ta séance est faite." in lu, "pia : « L'océan est à toi », « Ta séance est faite. »")
                note(pa.locator(".bloc.decouvrir").get_by_role("button", name="Y retourner").count() == 1, "pia : « Y retourner » rouvre l'étape, si elle veut")
                pa.screenshot(path=str(CAPTURES / "pre-version-9-ocean-est-a-toi.png"))
                pa.get_by_role("button", name="Explorer l'océan").click()
                pa.wait_for_timeout(1500)
                note(pa.locator(".ocean").count() == 1 and pa.locator(".aujourdhui").count() == 0, "pia : « Explorer l'océan » ouvre l'océan")
                pa.screenshot(path=str(CAPTURES / "pre-version-10-ocean.png"))
            trouvees = montre_une_etape_cachee(pa)
            note(trouvees == [], f"{qui} : aucune étape de première dans sa liste : " + str(trouvees))
            autre.close()

        note(erreurs == [], "aucune erreur dans les pages : " + str(erreurs))
        nav.close()
finally:
    if serveur is not None and serveur.poll() is None:
        serveur.terminate(); serveur.wait()
    shutil.rmtree(DATA, ignore_errors=True)

rates = [b for b in bilan if b.startswith("ÉCHEC")]
print()
print(f"{len(bilan) - len(rates)}/{len(bilan)} vérifications réussies.")
for r in rates: print("  " + r)
sys.exit(1 if rates else 0)
