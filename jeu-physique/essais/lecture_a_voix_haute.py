# -*- coding: utf-8 -*-
# =============================================================================
# LA LECTURE À VOIX HAUTE : LE BANC (21/12/2026, V2-J, PROCHAINE-TRANCHE.md)
# =============================================================================
# Le réglage du parent, de bout en bout, sur le VRAI serveur de l'appli (essais/serveur_hors_ligne.mjs,
# des données jetables), le jeu compilé de ce dépôt (dist/) et Chrome. noe joue Lélio (CE2). Aucun
# compte des enfants n'est touché : tout se passe dans un dossier temporaire, effacé à la fin.
#   1. avant la première partie : le parent ne peut pas encore allumer la lecture (409) ;
#   2. réglage ÉTEINT : noe, son appareil ; ni sur « Ta séance » ni sur l'énoncé de « Ma séance », pas
#      de 🔊 ; noe répond une fois (sa progression existe) ;
#   3. le parent ALLUME la lecture pour noe ; à la réouverture : le 🔊 sur la découverte et sur
#      l'énoncé ; rien n'est lu tout seul ; un toucher lit (speechSynthesis.speak, espionné), en
#      français, un peu lentement, sans code LaTeX ; ⏹ pendant la lecture ; retoucher arrête ;
#      l'exercice suivant fait taire la lecture en cours ;
#   4. SANS RÉSEAU : le jeu rouvert hors ligne garde le 🔊 (le réglage est dans la lecture gardée) ;
#   5. le parent ÉTEINT : plus de 🔊.
# LA VOIX : Chrome sans écran n'a souvent aucune voix ; une fausse synthèse vocale (posée avant le jeu,
# add_init_script) a une voix française « de l'appareil » et note ce qu'on lui fait dire. Le jeu ne
# voit pas la différence : il appelle window.speechSynthesis comme sur le téléphone.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/lecture_a_voix_haute.py
# Les photos vont dans essais/captures/ (lecture-*.png), que git ignore.
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4183"
ICI = "http://127.0.0.1:" + PORT
LE_JEU = "/jeu-physique/?retour=/exercices"
DATA = tempfile.mkdtemp(prefix="lecture-a-voix-haute-")

# La fausse synthèse vocale, posée dans chaque page avant le jeu.
FAUSSE_VOIX = """
(() => {
  const dits = [];
  let coupures = 0;
  let enCours = null;
  const voix = [{ name: "Voix d'essai", lang: "fr-FR", localService: true, default: true, voiceURI: "essai" }];
  const fausse = {
    get speaking() { return enCours !== null; },
    pending: false, paused: false,
    getVoices: () => voix,
    speak(e) { dits.push({ texte: e.text, lang: e.lang, vitesse: e.rate, voix: e.voice ? e.voice.name : null }); enCours = e; },
    cancel() { coupures += 1; enCours = null; },
    pause() {}, resume() {},
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, "speechSynthesis", { configurable: true, get: () => fausse });
  // Le vrai SpeechSynthesisUtterance refuse une voix qui n'est pas une vraie SpeechSynthesisVoice.
  window.SpeechSynthesisUtterance = class { constructor(texte) { this.text = texte; } };
  window.__voix = {
    dits,
    get coupures() { return coupures; },
    finir() { const e = enCours; enCours = null; if (e && e.onend) e.onend(); },
  };
})();
"""

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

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
    """Un vrai chargement : une adresse qui ne change que par son « # » ne recharge pas la page."""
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

def progression_du_serveur(qui):
    fichier = os.path.join(DATA, "progression", qui + ".json")
    return json.load(open(fichier, encoding="utf-8")) if os.path.exists(fichier) else {}

def ta_seance(pg, pour_voir_le_bouton=None):
    """Ouvre « Ta séance ». Avec pour_voir_le_bouton=True : laisse à la lecture de l'hôte (qui arrive un
    instant après l'ouverture) le temps de faire paraître le 🔊."""
    ouvrir(pg, LE_JEU + "#aujourd-hui", 2500)
    pg.wait_for_selector(".aujourdhui", timeout=20000)
    if pour_voir_le_bouton:
        attendre(lambda: pg.locator(".bloc.decouvrir button.lire").count() == 1, 10)

def lancer_ma_seance(pg):
    pg.get_by_role("button", name="Lancer ma séance").click()
    pg.wait_for_selector(".seance .enonce", timeout=30000)
    pg.wait_for_timeout(800)

def repondre(pg):
    """Une réponse à l'exercice à l'écran, juste ou non (comme pre-version.py), puis « Valider »."""
    if pg.locator(".tuile").count() > 0:
        for _ in range(2):
            pg.locator(".tuile:not([disabled])").first.click()
    elif pg.locator(".calcul").count() > 0:
        pg.locator(".calcul").first.click()
    else:
        pg.wait_for_selector("math-field", timeout=30000)
        champs = pg.locator("math-field")
        for i in range(champs.count()):
            champs.nth(i).tap()
            pg.wait_for_timeout(300)
            pg.locator(".touche.chiffre").filter(has_text="1").first.click()
            pg.wait_for_timeout(300)
    valider = pg.locator("button:not([disabled])", has_text="Valider")
    if valider.count() == 0:
        return False
    valider.first.click()
    pg.wait_for_timeout(2000)
    return True

# La session du parent (une requête Playwright, sans page), ouverte une fois plus bas.
_parent = None
def regler(valeur, qui="noe"):
    """Le parent coche ou décoche « Lire les consignes à voix haute » (la route de sa page). Rend le statut."""
    return _parent.post(ICI + f"/api/parent/lecture-a-voix-haute/{qui}", data={"lectureAVoixHaute": valeur}).status

dits = lambda pg: pg.evaluate("() => window.__voix.dits.slice()")
coupures = lambda pg: pg.evaluate("() => window.__voix.coupures")

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    demarrer()
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        parent = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        _parent = parent.request

        # ------------------------------------------------------------------------------------------
        print("1. AVANT LA PREMIÈRE PARTIE")
        note(regler(True) == 409, "le parent ne peut pas allumer la lecture avant la première partie de noe (409)")

        # ------------------------------------------------------------------------------------------
        print("2. RÉGLAGE ÉTEINT : PAS DE 🔊")
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        ctx.add_init_script(FAUSSE_VOIX)
        connecter(ctx, "noe", "noe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))
        pg.goto(ICI + "/")
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        ta_seance(pg)
        pg.wait_for_timeout(2500)
        note(pg.locator("button.lire").count() == 0, "« Ta séance » : pas de 🔊 sur la découverte")
        lancer_ma_seance(pg)
        note(pg.locator("button.lire").count() == 0, "« Ma séance » : pas de 🔊 sur l'énoncé")
        pg.screenshot(path=str(CAPTURES / "lecture-1-eteinte.png"))
        note(repondre(pg), "noe répond une fois, « Valider »")
        note(attendre(lambda: len(progression_du_serveur("noe").get("historique", [])) >= 1), "sa progression existe sur le serveur")
        # Le service worker a eu le temps de garder le jeu (pour la partie 4).
        note(attendre(lambda: pg.evaluate("() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)"), 30), "le jeu est gardé sur l'appareil (service worker)")

        # ------------------------------------------------------------------------------------------
        print("3. LE PARENT ALLUME LA LECTURE")
        # Sur sa page, comme Jérôme : l'onglet de noe, « Tout le détail », la case.
        pp = parent.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        pp.goto(ICI + "/parent")
        pp.locator("#onglets-eleves button", has_text="noe").click()
        pp.wait_for_timeout(1500)
        pp.evaluate("() => { document.getElementById('inventaire').open = true; }")
        case = pp.locator("#choix-voix-haute")
        case.scroll_into_view_if_needed()
        note(case.is_visible() and not case.is_checked(), "sa page : la case « Lire les consignes à voix haute », décochée")
        case.check()
        note(attendre(lambda: "Enregistré" in pp.locator("#etat-voix-haute").inner_text(), 10), "cochée : « " + pp.locator("#etat-voix-haute").inner_text() + " »")
        pp.locator("#formulaire-voix-haute").scroll_into_view_if_needed()
        pp.screenshot(path=str(CAPTURES / "lecture-0-page-du-parent.png"))
        pp.close()
        note(progression_du_serveur("noe").get("lectureAVoixHaute") is True, "le réglage est dans sa progression")
        ta_seance(pg, pour_voir_le_bouton=True)
        bouton = pg.locator(".bloc.decouvrir button.lire")
        note(bouton.count() == 1 and bouton.get_attribute("aria-label") == "Lire à voix haute", "« Ta séance » : le 🔊 sur la découverte, « Lire à voix haute »")
        note(dits(pg) == [], "rien n'est lu tout seul")
        titre = pg.locator(".bloc.decouvrir .titre").inner_text().strip()
        bouton.click()
        lu = dits(pg)
        note(len(lu) == 1 and lu[0]["texte"].startswith("Découvrir.") and titre in lu[0]["texte"], f"un toucher lit la découverte : « {lu[0]['texte'] if lu else ''} »")
        pg.evaluate("() => window.__voix.finir()")
        pg.screenshot(path=str(CAPTURES / "lecture-2-ta-seance.png"))

        lancer_ma_seance(pg)
        bouton = pg.locator(".seance .tete-enonce button.lire")
        note(bouton.count() == 1, "« Ma séance » : le 🔊 à côté de l'énoncé")
        note(len(dits(pg)) == 1, "l'exercice ouvert, rien n'est lu tout seul")
        enonce = " ".join(pg.locator(".seance .enonce").inner_text().split())
        bouton.click()
        lu = dits(pg)[-1]
        note(lu["lang"].startswith("fr") and lu["voix"] == "Voix d'essai" and lu["vitesse"] < 1,
             f"lu avec la voix française de l'appareil, un peu lentement ({lu['lang']}, vitesse {lu['vitesse']})")
        note("$" not in lu["texte"] and "\\" not in lu["texte"], f"le texte lu n'a pas de code : « {lu['texte']} » (à l'écran : « {enonce} »)")
        note(bouton.get_attribute("aria-label") == "Arrêter la lecture" and "⏹" in bouton.inner_text(), "pendant la lecture : ⏹, « Arrêter la lecture »")
        pg.screenshot(path=str(CAPTURES / "lecture-3-ma-seance-en-lecture.png"))
        avant = coupures(pg)
        bouton.click()
        note(coupures(pg) == avant + 1 and bouton.get_attribute("aria-label") == "Lire à voix haute", "retoucher arrête la lecture ; le 🔊 revient")
        pg.screenshot(path=str(CAPTURES / "lecture-4-ma-seance.png"))
        # L'exercice suivant pendant une lecture : elle se tait.
        bouton.click()
        note(repondre(pg), "une réponse pendant la lecture, « Valider »")
        avant = coupures(pg)
        pg.locator("button", has_text="Suivant").first.click()
        pg.wait_for_timeout(1500)
        note(coupures(pg) == avant + 1, "l'exercice suivant fait taire la lecture en cours")
        note(pg.locator(".seance .tete-enonce button.lire").get_attribute("aria-label") == "Lire à voix haute", "et son 🔊 est prêt à lire le nouvel énoncé")

        # ------------------------------------------------------------------------------------------
        print("4. SANS RÉSEAU")
        ctx.set_offline(True)
        ta_seance(pg, pour_voir_le_bouton=True)
        note(pg.locator(".bloc.decouvrir button.lire").count() == 1, "hors ligne, le 🔊 est toujours là (le réglage est gardé sur l'appareil)")
        pg.locator(".bloc.decouvrir button.lire").click()
        note(len(dits(pg)) >= 1 and dits(pg)[-1]["texte"].startswith("Découvrir."), "hors ligne, il lit (la voix est sur l'appareil)")
        pg.evaluate("() => window.__voix.finir()")
        pg.screenshot(path=str(CAPTURES / "lecture-5-hors-ligne.png"))
        ctx.set_offline(False)

        # ------------------------------------------------------------------------------------------
        print("5. LE PARENT ÉTEINT LA LECTURE")
        note(regler(False) == 200, "le parent éteint la lecture")
        note("lectureAVoixHaute" not in progression_du_serveur("noe"), "la clé quitte sa progression")
        ta_seance(pg)
        note(attendre(lambda: pg.locator("button.lire").count() == 0, 15), "plus de 🔊 sur « Ta séance »")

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
