# -*- coding: utf-8 -*-
"""
ESSAI DE LA RÉVISION SANS RÉSEAU
================================
(REVISION.md, tranche A3, 16 décembre 2026.) Une carte révisée sans réseau n'est pas perdue :
son fait « carte-revisee » attend dans le journal de l'appareil, et part vers le serveur dès
que le réseau revient. C'est la mécanique de la route A (tranche H3, jouer_hors_ligne.py),
vérifiée ici pour le fait de la révision. Puis la page du parent : sa ligne « Révisions ».

MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python revision_hors_ligne.py
Le script lance le VRAI serveur de l'appli (serveur_hors_ligne.mjs) sur des données jetables,
avec un parent et une élève d'essai, « zoe ». Rien ne touche aux données du PC ni du site.
Il imprime « ok » ou « ÉCHEC » à chaque vérification. Les photos vont dans essais/vues/.

L'HISTOIRE QUE LE SCRIPT JOUE
    hier         zoe se connecte, dit « Oui, c'est le mien » (l'appareil garde alors une copie
                 du jeu), et gagne une carte, « La machine à nombres » : le fait arrive au serveur ;
    aujourd'hui  LE RÉSEAU EST COUPÉ. Le jeu s'ouvre depuis sa copie ; la porte « Réviser »
                 propose la carte ; zoe la retourne et répond « Je savais ». Le fait est dans
                 le journal de l'appareil, pas sur le serveur ;
    puis         LE RÉSEAU REVIENT. Sans rien toucher, le fait arrive dans journal/zoe.jsonl ;
    ensuite      avec le réseau, zoe revoit sa seconde carte : le fait part aussitôt, sans
                 attendre qu'elle repasse par la carte du jeu (tranche A4) ;
    enfin        le parent ouvre sa page : « Révisions : 2 faites cette semaine · 0 due aujourd'hui. »

COMMENT LIRE LE SCRIPT
    - COUPER LE RÉSEAU : contexte.set_offline(True). Playwright coupe alors le réseau du
      navigateur d'essai, comme le mode avion d'un téléphone ; le serveur, lui, reste allumé.
      (jouer_hors_ligne.py fait autrement : il arrête le serveur. Les deux se complètent.)
    - L'HORLOGE : personne n'attend demain. page.clock règle l'heure du navigateur sur hier,
      puis la fait avancer d'un jour : on retombe sur la vraie heure d'aujourd'hui.
    - LE SERVEUR D'ESSAI range le journal de zoe dans un fichier, journal/zoe.jsonl, une ligne
      par fait : faits_du_serveur() le relit.
"""
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
JEU = ESSAIS.parent
VUES = ESSAIS / "vues"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4177"                                   # un port à lui : ni le jeu (4174), ni jouer_hors_ligne (4176)
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="revision-hors-ligne-")   # les données jetables du serveur d'essai
CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
CLE_DU_JOURNAL = "jeu-physique:journal:v1"      # la même que dans src/lib/journal.js
CARTE = "boite1"                                # « La machine à nombres », île « La boîte noire »
SECONDE = "boite2"                              # « Le portrait de la machine » : revue une fois le réseau revenu
LE_JEU = "/jeu-physique/?retour=/exercices"

if not (JEU / "dist" / "sw.js").exists():
    sys.exit("Le jeu n'est pas assemblé : lance d'abord « npm run build » dans " + str(JEU))

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# ---- Le serveur de l'appli --------------------------------------------------------------------
serveur = None
def demarrer():
    global serveur
    serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT],
                               stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
    ligne = serveur.stdout.readline()
    assert "prêt" in ligne, ligne
def arreter():
    serveur.terminate(); serveur.wait()

# Les faits que le serveur a rangés pour zoe : une ligne du fichier par fait.
def faits_du_serveur():
    fichier = os.path.join(DATA, "journal", "zoe.jsonl")
    if not os.path.exists(fichier):
        return []
    with open(fichier, encoding="utf-8") as f:
        return [json.loads(ligne) for ligne in f if ligne.strip()]

def revisions_du_serveur():
    return [(f["sur"], f["resultat"], f["qui"]) for f in faits_du_serveur() if f["fait"] == "carte-revisee"]

# Attend qu'une condition devienne vraie ; au plus « delai » secondes. « pg » : la page, pour
# que le navigateur continue de travailler pendant qu'on attend.
def attendre(pg, condition, delai=30):
    fin = time.time() + delai
    while time.time() < fin:
        if condition():
            return True
        pg.wait_for_timeout(500)
    return False

def texte(pg):
    return " ".join(pg.inner_text("body").split())

# Connecte un élève : le parent lit d'abord le code de l'appareil (le second facteur des
# enfants), dans un navigateur à part. Repris de jouer_hors_ligne.py.
def connecter(ctx, qui, mdp):
    p = ctx.browser.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code":
        r = ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code})
        assert r.ok, r.text()

VUES.mkdir(exist_ok=True)
erreurs = []
try:
    with sync_playwright() as p:
        demarrer()
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        connecter(ctx, "zoe", "zoe12345")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))

        # L'histoire commence HIER, à la même heure : dans un jour, l'horloge du navigateur
        # sera revenue à la vraie heure, celle du serveur et de la page du parent.
        hier = datetime.datetime.now() - datetime.timedelta(days=1)
        pg.clock.install(time=hier)

        def journal():
            lu = pg.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_JOURNAL)
            return json.loads(lu)["faits"] if lu else []

        # ------------------------------------------------------------ hier : la carte est gagnée
        print("1. HIER, AVEC LE RÉSEAU : L'APPAREIL EST RATTACHÉ, LA CARTE EST GAGNÉE")
        # L'étape s'écrit dans le carnet AVANT que le jeu s'ouvre (comme revision.py) : on passe
        # par une adresse du site qui n'est pas le jeu.
        pg.goto(ICI + "/api/compte")
        pg.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                    [CLE_DU_CARNET, json.dumps({"traverses": [CARTE, SECONDE], "dernier": SECONDE})])
        pg.goto(ICI + "/")
        pg.get_by_text("Oui, c'est le mien").click()
        pg.wait_for_timeout(1000)
        pg.goto(ICI + LE_JEU + "#liste")
        pg.reload()
        note(attendre(pg, lambda: "Prêt à jouer sans réseau." in texte(pg), 90), "« Prêt à jouer sans réseau. » : l'appareil a sa copie du jeu")
        note(attendre(pg, lambda: sorted((f["fait"], f["sur"]) for f in faits_du_serveur()) == [("etape-traversee", CARTE), ("etape-traversee", SECONDE)]),
             "les deux cartes gagnées sont arrivées au serveur : " + str([(f["fait"], f["sur"]) for f in faits_du_serveur()]))
        pg.goto(ICI + LE_JEU + "#reviser")
        pg.reload()
        pg.wait_for_selector("section.du-jour", timeout=20000)
        note("Rien à revoir aujourd'hui. Reviens demain." in pg.locator("section.du-jour").inner_text(), "gagnée aujourd'hui : rien à revoir")

        # ------------------------------------------------------------ aujourd'hui : plus de réseau
        print("2. LE LENDEMAIN, SANS RÉSEAU : LA CARTE EST PROPOSÉE, « JE SAVAIS »")
        pg.clock.fast_forward(24 * 3600 * 1000)
        ctx.set_offline(True)
        note(pg.evaluate("navigator.onLine") is False, "le navigateur d'essai n'a plus de réseau")
        refuse = pg.evaluate("fetch('/api/compte').then(() => 'répondu', () => 'pas de réseau')")
        note(refuse == "pas de réseau", "le serveur est hors d'atteinte : " + refuse)
        # Un vrai chargement, sans réseau : la page vient de la copie gardée par l'appareil.
        pg.goto("about:blank")
        pg.goto(ICI + LE_JEU + "#reviser")
        pg.wait_for_selector("section.du-jour", timeout=20000)
        bloc = pg.locator("section.du-jour")
        note("Tes cartes du jour : 2" in bloc.inner_text(), "sans réseau, la porte « Réviser » s'ouvre : « Tes cartes du jour : 2 »")
        pg.screenshot(path=str(VUES / "revision-hors-ligne-1-entree.png"))
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        pg.wait_for_selector(".revision .la-carte")
        pg.wait_for_timeout(1500)        # le dessin de la carte arrive à part, lui aussi de la copie
        note(pg.locator(".la-carte .recto :is(.figure, .dessin) svg > *").count() > 3, "le dessin de la carte vient de la copie")
        pg.get_by_role("button", name="Retourner", exact=True).click()
        pg.wait_for_timeout(900)
        note("LA RÈGLE" in pg.locator(".la-carte .verso").inner_text().upper(), "le verso : la règle")
        premiere = pg.locator(".la-carte .verso :is(.titre, .titre-du-verso)").inner_text() if pg.locator(".la-carte .verso :is(.titre, .titre-du-verso)").count() else ""
        pg.get_by_role("button", name="Je savais", exact=True).click()
        pg.wait_for_timeout(500)
        note("On la revoit dans trois jours." in texte(pg) and pg.get_by_role("button", name="Carte suivante", exact=True).count() == 1,
             "« On la revoit dans trois jours. », et « Carte suivante » : il en reste une")
        pg.screenshot(path=str(VUES / "revision-hors-ligne-2-suite.png"))
        sur_l_appareil = [(f["sur"], f["resultat"]) for f in journal() if f["fait"] == "carte-revisee"]
        note(len(sur_l_appareil) == 1 and sur_l_appareil[0][1] == "su", "le fait est dans le journal de l'appareil : " + str(sur_l_appareil))
        REVUE = sur_l_appareil[0][0] if sur_l_appareil else CARTE       # la carte revue sans réseau
        AUTRE = SECONDE if REVUE == CARTE else CARTE                    # celle qui reste
        pg.wait_for_timeout(3000)        # on laisse au jeu le temps d'essayer de déposer : il ne peut pas
        note(revisions_du_serveur() == [], "et pas sur le serveur : " + str(revisions_du_serveur()))
        note(erreurs == [], "sans réseau, la page n'a signalé aucune erreur : " + str(erreurs))

        # ------------------------------------------------------------ le réseau revient
        print("3. LE RÉSEAU REVIENT : LE FAIT PART TOUT SEUL")
        ctx.set_offline(False)
        # Rien n'est touché ni rechargé : c'est le retour du réseau qui relance le dépôt (H3).
        note(attendre(pg, lambda: revisions_du_serveur() == [(REVUE, "su", "zoe")], 40),
             "le fait « carte-revisee » est dans journal/zoe.jsonl, au nom de zoe : " + str(revisions_du_serveur()))
        rangee = [f for f in faits_du_serveur() if f["fait"] == "carte-revisee"]
        note(len(rangee) == 1 and rangee[0]["id"] == [f for f in journal() if f["fait"] == "carte-revisee"][0]["id"] and "recu" in rangee[0],
             "c'est le même fait (même identifiant), une seule fois, avec son heure d'arrivée")

        # ------------------------------------------------------------ avec le réseau : la seconde carte
        print("4. AVEC LE RÉSEAU : LA SECONDE CARTE PART AUSSITÔT (tranche A4)")
        # Le testeur l'a montré le 16/12 : en ligne, une carte revue attendait, pour partir, que
        # l'enfant repasse par la carte du jeu ou rouvre la page. Elle part maintenant à la réponse.
        pg.get_by_role("button", name="Carte suivante", exact=True).click()
        pg.wait_for_timeout(500)
        pg.get_by_role("button", name="Retourner", exact=True).click()
        pg.wait_for_timeout(900)
        pg.get_by_role("button", name="Je ne savais plus", exact=True).click()
        note(attendre(pg, lambda: revisions_du_serveur() == [(REVUE, "su", "zoe"), (AUTRE, "oublie", "zoe")], 15),
             "sans quitter l'écran ni recharger, le second fait est sur le serveur : " + str(revisions_du_serveur()))
        note("On la revoit demain." in texte(pg) and "C'est tout pour aujourd'hui." in texte(pg), "« On la revoit demain. » « C'est tout pour aujourd'hui. »")
        pg.goto("about:blank")
        pg.goto(ICI + LE_JEU + "#reviser")
        pg.wait_for_selector("section.du-jour", timeout=20000)
        note("Rien à revoir aujourd'hui. Reviens demain." in pg.locator("section.du-jour").inner_text(), "les cartes revues ne sont plus proposées aujourd'hui")
        pg.wait_for_timeout(3000)
        note(len(revisions_du_serveur()) == 2, "une page rouverte ne dépose pas les faits une seconde fois")

        # ------------------------------------------------------------ la page du parent
        print("5. LA PAGE DU PARENT : SA LIGNE « RÉVISIONS »")
        parent = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        r = parent.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        assert r.ok, r.text()
        pp = parent.new_page()
        pp.on("pageerror", lambda e: erreurs.append("PARENT: " + str(e)[:300]))
        pp.goto(ICI + "/parent")
        pp.wait_for_timeout(2500)
        # Un onglet par enfant : celui de zoe, puis celui de leo, qui n'a rien fait.
        pp.get_by_role("button", name="zoe", exact=True).click()
        pp.wait_for_timeout(1500)
        # Depuis le tableau de bord (19/12/2026, V2-F), la section « Jeu de sciences » est dans
        # « Tout le détail », replié : on l'ouvre, sinon son texte se lit vide (20/12/2026).
        if not pp.locator("#inventaire").evaluate("(d) => d.open"):
            pp.locator("#inventaire-titre").click()
            pp.wait_for_timeout(300)
        ligne = pp.locator("#jeu-revisions").inner_text()
        note(ligne == "Révisions : 2 faites cette semaine · 0 due aujourd’hui.", "zoe : « " + ligne + " »")
        note("révisée : je savais" in pp.locator("#jeu-faits").inner_text() and "révisée : je ne savais plus" in pp.locator("#jeu-faits").inner_text(), "et la liste de ses faits dit les deux révisions, avec les mots de l'enfant")
        # Une seule ligne pour toutes les cartes gagnées (16/12/2026) : ici, deux cartes de l'océan.
        cartes = pp.locator("#jeu-cartes").inner_text()
        note(cartes == "2 cartes gagnées.", "zoe : « " + cartes + " » (plus « Aucune carte gagnée » au-dessus des révisions)")
        pp.locator("#jeu-sciences").scroll_into_view_if_needed()
        pp.screenshot(path=str(VUES / "revision-hors-ligne-3-parent.png"), full_page=True)
        pp.locator("#jeu-sciences").screenshot(path=str(VUES / "revision-hors-ligne-4-parent-jeu.png"))
        pp.get_by_role("button", name="leo", exact=True).click()
        pp.wait_for_timeout(1500)
        note(pp.locator("#jeu-revisions").inner_text() == "", "leo, qui n'a rien déposé : pas de ligne (« " + pp.locator("#jeu-etapes").inner_text() + " »)")
        note(pp.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "la page du parent tient en largeur")
        nav.close()
finally:
    if serveur is not None and serveur.poll() is None:
        arreter()
    shutil.rmtree(DATA, ignore_errors=True)

print("ERREURS :", erreurs if erreurs else "aucune")
print(sum(1 for x in bilan if x.startswith("OK")), "sur", len(bilan))
sys.exit(0 if bilan and all(x.startswith("OK") for x in bilan) and not erreurs else 1)
