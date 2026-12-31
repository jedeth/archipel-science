# -*- coding: utf-8 -*-
# =============================================================================
# LES DESSINS QUI SE JOUENT : LE BANC (31/12/2026)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. les 54 cartes dont le dessin vit, ouvertes en grand, une par une : le dessin se joue, ses boutons
#      sont sous la brique (44 px au moins), les boutons dessinés restent cachés, chaque bouton répond
#      (au doigt, puis au clavier), la phrase dit ce qui change, rien ne déborde, aucune erreur ;
#      les 12 figures et les molécules tournent au doigt et aux flèches ;
#   2. ce qui tourne s'arrête : bouton « arrêter », carte retournée, carte fermée ;
#   3. MOINS D'ANIMATIONS : rien ne tourne tout seul, un bouton montre le résultat d'un coup ;
#   4. jouer n'est pas jouer une étape : un seul fait « carte-lue », la carte reste grise, la vignette
#      de l'album reste fixe et sans bouton ; à l'impression, pas de bouton ;
#   5. HORS LIGNE : une carte qui joue s'ouvre et joue sans réseau.
# Aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/dessins_qui_se_jouent.py            (tout)
#   py -3.12 essais/dessins_qui_se_jouent.py toutes     (1) ; « reste » (2 à 5) : ils se lancent en même temps
# Les photos vont dans essais/captures/ (dessin-qui-se-joue-*.png), que git ignore.
# =============================================================================
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PARTIES = sys.argv[1:] or ["toutes", "reste"]
PORT = {"toutes": "4187", "reste": "4188"}[PARTIES[0]]
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="dessins-qui-se-jouent-")
JEUX = json.loads((ESSAIS.parent / "outils/ocean/sources/jeux-de-notion.json").read_text(encoding="utf-8"))
A_PHOTOGRAPHIER = ("triangle-du-feu", "fonctions-logiques-industrielles", "defauts-de-l-oeil", "toile-d-araignee", "energie-interne", "etat-cristallin", "amines-amides", "sphere-dans-l-espace", "dosage-air-carburant")

bilan, erreurs = [], []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

def attendre(condition, delai=15.0):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.2)
    return False

ENV = dict(os.environ, COMPTES_EN_PLUS=json.dumps([{"identifiant": "tom", "motDePasse": "tom12345", "classe": "Tle"}, {"identifiant": "lea", "motDePasse": "lea12345", "classe": "1re"}]))
serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()
CAPTURES.mkdir(exist_ok=True)

# Compte les images demandées par la page : ce qui tourne tout seul en demande une par image.
COMPTEUR = "(() => { let n = 0; const vrai = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { n++; return vrai(f); }; window.__images = () => n; })()"
# Le dessin et ses commandes, mesurés.
ETAT = """() => { const d = document.querySelector('dialog[open]'); const c = d.querySelector('[data-se-joue]'); const k = d.querySelector('.commandes-du-dessin');
  if (!c || !k) return null;
  const s = c.querySelector('svg'), b = [...k.querySelectorAll('button')];
  return { svg: s.innerHTML, cadre: s.getAttribute('viewBox'), phrase: k.querySelector('.phrase').textContent,
           boutons: b.map((e) => { const r = e.getBoundingClientRect(); return { cle: e.dataset.choixDuDessin, presse: e.getAttribute('aria-pressed') === 'true', texte: e.textContent.trim(), l: Math.round(r.width), h: Math.round(r.height), tenue: e.classList.contains('tenue') }; }),
           dessines: [...s.querySelectorAll('[data-choix]')].filter((e) => getComputedStyle(e).display !== 'none').length,
           seTourne: !!c.querySelector('.se-tourne'), filtre: getComputedStyle(c).filter,
           deborde: d.scrollWidth > d.clientWidth + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth,
           peint: [...s.querySelectorAll('[fill^="url("], [style*="url("]')].every((e) => { const m = /url\\(["']?#([^)"']+)/.exec((e.getAttribute('fill') || '') + ' ' + (e.getAttribute('style') || '')); return !m || !!s.querySelector('#' + CSS.escape(m[1])); }) } }"""

try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        TEL = dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par = nav.new_context(**TEL)
        assert par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"}).ok

        def page_de(ctx, nom):
            pg = ctx.new_page()
            pg.set_default_timeout(8000); pg.set_default_navigation_timeout(25000)
            pg.on("pageerror", lambda e: erreurs.append(f"{nom} : {str(e)[:300]}"))
            pg.add_init_script(COMPTEUR)
            return pg

        def eleve(nom, **plus):
            ctx = nav.new_context(**TEL, **plus)
            code = par.request.post(ICI + "/api/parent/codes/" + nom).json()["code"]
            r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": nom, "motDePasse": nom + "12345"}).json()
            if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok
            return ctx, page_de(ctx, nom)

        def faits(nom):
            return [(f["fait"], f["sur"]) for f in par.request.get(ICI + "/api/parent/journal/" + nom).json()["faits"]]

        def ouvrir(pg, adresse):
            pg.goto("about:blank"); pg.goto(ICI + adresse); pg.wait_for_timeout(1200)
            oui = pg.get_by_text("Oui, c'est le mien")
            if oui.count(): oui.first.click(); pg.wait_for_timeout(600)

        def album(pg, adresse="/jeu-physique/?retour=/#mon-album"):
            ouvrir(pg, adresse); pg.wait_for_selector("h1:has-text('Mon album')"); pg.wait_for_timeout(500)
        fermer = lambda pg: (pg.locator("dialog[open] .fermer").click(), pg.wait_for_timeout(250))
        ouvrir_la_carte = lambda pg, cle: pg.locator(f'[data-a-lire="{cle}"], [data-lue="{cle}"]').first.evaluate("e => (e.matches('button') ? e : e.querySelector('button')).click()")
        def jouer(pg, cle):
            ouvrir_la_carte(pg, cle); pg.wait_for_selector("dialog[open] [data-se-joue] svg"); pg.wait_for_selector("dialog[open] .commandes-du-dessin"); pg.wait_for_timeout(150)
        images = lambda pg, duree=500: (lambda a: (pg.wait_for_timeout(duree), pg.evaluate("window.__images()") - a)[1])(pg.evaluate("window.__images()"))
        bouton = lambda pg, cle: pg.locator(f'dialog[open] [data-choix-du-dessin="{cle}"]')

        if "toutes" in PARTIES:
            print(f"1. LES {len(JEUX)} CARTES DONT LE DESSIN VIT")
            pg = page_de(par, "aperçu")
            album(pg, "/jeu-physique/?retour=/apercu/zoe/#mon-album")   # l'aperçu : toutes les cartes, et rien ne s'y note
            fautes, sourds, redits, compte = [], [], [], {"boutons": 0, "tournent": 0}
            for cle, j in JEUX.items():
                jouer(pg, cle)
                e = pg.evaluate(ETAT); f = []
                if not e: fautes.append((cle, "ne se joue pas")); fermer(pg); continue
                if e["dessines"]: f.append("un bouton dessiné se voit")
                if e["deborde"]: f.append("déborde")
                if not e["peint"]: f.append("un dégradé manque")
                if not e["phrase"].strip(): f.append("pas de phrase")
                petits = [b for b in e["boutons"] if b["h"] < 44 or b["l"] < 44]
                if petits: f.append(f"boutons de moins de 44 px : {petits}")
                if "maille" in j or j.get("jeu") == "molecules":
                    compte["tournent"] += 1
                    if not e["seTourne"] or e["boutons"]: f.append("devrait se tourner, sans bouton")
                    zone = pg.locator("dialog[open] .dessin-qui-se-joue"); zone.focus(); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(60)
                    au_clavier = pg.evaluate(ETAT)["svg"]
                    if au_clavier == e["svg"]: f.append("la flèche ne tourne rien")
                    bo = zone.bounding_box(); x, y = bo["x"] + bo["width"] / 2, bo["y"] + bo["height"] / 2
                    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 40, y + 6, steps=4); pg.mouse.up(); pg.wait_for_timeout(60)
                    if pg.evaluate(ETAT)["svg"] == au_clavier: f.append("le doigt ne tourne rien")
                    if pg.locator("dialog[open] .carte.retournee").count(): f.append("tourner la figure a retourné la brique")
                else:
                    if not e["boutons"]: f.append("aucun bouton")
                    for n, b in enumerate(e["boutons"]):
                        compte["boutons"] += 1
                        avant = pg.evaluate(ETAT); loc = bouton(pg, b["cle"])
                        if b["tenue"]:
                            bo = loc.bounding_box(); pg.mouse.move(bo["x"] + 10, bo["y"] + 10); pg.mouse.down(); pg.wait_for_timeout(80)
                            tenu = pg.evaluate(ETAT); pg.mouse.up(); pg.wait_for_timeout(80)
                            if tenu["svg"] == avant["svg"] and tenu["phrase"] == avant["phrase"]: sourds.append((cle, b["cle"], "tenu"))
                        elif n % 2: loc.focus(); pg.keyboard.press("Enter")   # un bouton sur deux au clavier
                        else: loc.click()
                        pg.wait_for_timeout(60)
                        apres = pg.evaluate(ETAT)
                        deja = next(x["presse"] for x in avant["boutons"] if x["cle"] == b["cle"])   # le choix déjà pris : il ne change rien, c'est attendu
                        if not b["tenue"] and apres["svg"] == avant["svg"] and apres["phrase"] == avant["phrase"]: (redits if deja else sourds).append((cle, b["cle"], b["texte"]))
                        if not apres["phrase"].strip() or not apres["peint"] or apres["deborde"]: f.append(f"après « {b['texte']} » : phrase, dégradé ou débordement")
                if pg.locator("dialog[open] .katex-error").count(): f.append("formule en rouge")
                if cle in A_PHOTOGRAPHIER: pg.wait_for_timeout(250); pg.screenshot(path=str(CAPTURES / f"dessin-qui-se-joue-{cle}.png"))
                if f: fautes.append((cle, f))
                fermer(pg)
            note(not fautes, f"les {len(JEUX)} dessins se jouent, boutons de 44 px au moins, rien ne déborde {fautes[:4]}")
            note(compte["tournent"] == 13, f"{compte['tournent']} figures tournent au doigt et aux flèches, sans retourner la brique")
            # Deux boutons butent d'entrée : on ne baisse pas la pression la plus basse, on ne recule pas avant l'entrée du tube.
            butees = {("evaporateur", "moins"), ("detendeur", "moins")}
            inattendus = [x for x in sourds if (x[0], x[1]) not in butees]
            print(f"       {compte['boutons']} boutons essayés ; {len(redits)} redisent le choix déjà pris ; sans effet : {sourds}")
            note(not inattendus, f"chaque bouton change le dessin ou la phrase, sauf le choix déjà pris et deux butées {inattendus}")

        if "reste" in PARTIES:
            print("2. CE QUI TOURNE S'ARRÊTE")
            ctx, pg = eleve("tom")
            album(pg)
            repos = images(pg)
            jouer(pg, "reseau-triphase")
            note(images(pg) <= repos + 2, f"ouverte, rien ne tourne encore ({repos} images au repos)")
            bouton(pg, "marche").click(); pg.wait_for_timeout(100)
            tourne = images(pg); a = pg.evaluate(ETAT)["svg"]; pg.wait_for_timeout(200)
            note(tourne > 15 and pg.evaluate(ETAT)["svg"] != a and bouton(pg, "marche").inner_text() == "arrêter", f"« faire tourner » : ça tourne ({tourne} images en une demi-seconde), le bouton dit « arrêter »")
            bouton(pg, "marche").click(); pg.wait_for_timeout(100)
            note(images(pg) <= repos + 2 and bouton(pg, "marche").inner_text() == "faire tourner", "« arrêter » : plus rien ne tourne")
            bouton(pg, "marche").click(); pg.wait_for_timeout(100)
            pg.locator("dialog[open] .retourner").click(); pg.wait_for_timeout(500)
            note(images(pg) <= repos + 2 and pg.locator("dialog[open] .commandes-du-dessin").count() == 0, "brique retournée : la boucle s'arrête, les boutons s'effacent")
            pg.locator("dialog[open] .retourner").click(); pg.wait_for_timeout(500)
            note(images(pg) > 15, "revenue au recto : ça reprend")
            fermer(pg); pg.wait_for_timeout(300)
            note(images(pg) <= repos + 2, "carte fermée : la boucle est arrêtée")
            ctx.close()
            ctx, pg = eleve("lea")      # les cartes des métiers sont en première
            album(pg); repos = images(pg)
            jouer(pg, "protection-electrique"); bouton(pg, "court").click(); pg.wait_for_timeout(100)
            avant = pg.evaluate(ETAT)["svg"]; pg.wait_for_timeout(2200)
            note(pg.evaluate(ETAT)["svg"] != avant and images(pg) <= repos + 2, "le disjoncteur coupe après un instant, puis sa minuterie s'arrête")
            fermer(pg)

            print("4. JOUER N'EST PAS JOUER UNE ÉTAPE")
            jouer(pg, "triangle-du-feu")
            for n in ("chaleur", "comburant", "chaleur"): bouton(pg, n).click()
            note(pg.locator("dialog[open] [data-etat='a-lire']").count() == 1, "pendant qu'on joue, la carte est toujours « à lire »")
            fermer(pg)
            note(attendre(lambda: faits("lea") == [("carte-lue", "protection-electrique"), ("carte-lue", "triangle-du-feu")]), f"au journal : deux cartes lues, rien d'autre : ni étape, ni révision ({faits('lea')})")
            pg.wait_for_selector('[data-lue="triangle-du-feu"] .dessin-de-notion svg')
            note(pg.locator('[data-lue="triangle-du-feu"] [data-se-joue]').count() == 0 and pg.locator('[data-lue="triangle-du-feu"] .commandes-du-dessin').count() == 0, "dans l'album, la vignette reste fixe, sans bouton")
            note(pg.locator('[data-lue="triangle-du-feu"] .dessin-de-notion').evaluate("e => getComputedStyle(e).filter") == "grayscale(1)", "et grise")
            jouer(pg, "triangle-du-feu")
            e = pg.evaluate(ETAT)
            note(e["filtre"] == "grayscale(1)" and pg.locator("dialog[open] [data-etat='lue']").count() == 1 and len(e["boutons"]) == 3, "rouverte : toujours grise (« lue, pas encore jouée »), et elle se joue encore")
            note(e["phrase"].startswith("Les trois côtés sont là"), "la partie d'avant est oubliée : elle repart du début")
            pg.screenshot(path=str(CAPTURES / "dessin-qui-se-joue-lue.png"))
            pg.emulate_media(media="print")
            note(pg.locator("dialog[open] .commandes-du-dessin").evaluate("e => getComputedStyle(e).display") == "none", "à l'impression, pas de bouton")
            pg.emulate_media(media="screen"); fermer(pg)
            ouvrir(pg, "/jeu-physique/?retour=/#reviser")
            note("Le triangle du feu" not in pg.locator("body").inner_text() and "Trois côtés" not in pg.locator("body").inner_text(), "la révision ne propose pas la carte")

            ctx.close()
            print("5. HORS LIGNE")
            ctx, pg = eleve("tom")
            album(pg)
            note(attendre(lambda: pg.evaluate("!!navigator.serviceWorker.controller"), 40), "la copie hors ligne est prête")
            pg.wait_for_timeout(1500); ctx.set_offline(True)
            album(pg)
            jouer(pg, "adherence"); bouton(pg, "90").click(); pg.wait_for_timeout(100)
            note("la voiture part tout droit" in pg.evaluate(ETAT)["phrase"], "sans réseau, une carte jamais ouverte se joue (la famille vient de la copie)")
            fermer(pg); ctx.set_offline(False); ctx.close()

            print("3. MOINS D'ANIMATIONS")
            ctx, pg = eleve("tom", reduced_motion="reduce")
            album(pg)
            repos = images(pg)
            jouer(pg, "reseau-triphase")
            a = pg.evaluate(ETAT)["svg"]; bouton(pg, "marche").click(); pg.wait_for_timeout(100)
            note(images(pg) <= repos + 2 and pg.evaluate(ETAT)["svg"] != a and bouton(pg, "marche").inner_text() == "faire tourner", "« faire tourner » : un tour d'un coup, rien ne tourne tout seul")
            fermer(pg)
            jouer(pg, "energie-interne")
            note(images(pg) <= repos + 2, "les grains d'air du piston ne bougent pas tout seuls")
            bouton(pg, "chauffer").click(); pg.wait_for_timeout(100)
            note("Flamme éteinte" in pg.evaluate(ETAT)["phrase"] and "50 = 0 + 50 J" in pg.locator("dialog[open] [data-se-joue]").inner_text().replace("\\n", " "), "« chauffer » : le geste est fait d'un coup, 50 J de chaleur")
            fermer(pg)
            jouer(pg, "stabilite-du-navire"); bouton(pg, "haut").click(); bouton(pg, "pencher").click(); pg.wait_for_timeout(100)
            note(pg.evaluate(ETAT)["phrase"].startswith("Chaviré"), "le navire chargé en haut : chaviré, d'un coup")
            fermer(pg)
            jouer(pg, "evaporateur")
            note(pg.locator("dialog[open] [data-se-joue] animate").count() == 0, "aucune animation dans les scènes")
            fermer(pg); ctx.close()
        note(erreurs == [], f"aucune erreur dans la page {erreurs[:3]}")
        nav.close()
finally:
    serveur.terminate(); serveur.wait(10)
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{sum(bilan)} vérifications sur {len(bilan)}.")
sys.exit(0 if all(bilan) else 1)
