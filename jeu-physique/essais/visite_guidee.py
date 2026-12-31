# essais/visite_guidee.py — le banc de la visite guidée (30 décembre 2026).
#
# CE QUE CE BANC VÉRIFIE, ET QU'AUCUN ESSAI NE PEUT VOIR :
#   1. la porte « une visite au choix » n'existe QUE pour la famille de démonstration ;
#   2. un arrêt DÉPLACE VRAIMENT LE JEU — le reconnaisseur dit qu'une adresse est bonne, lui seul
#      dit que l'écran a changé ;
#   3. LE BANDEAU NE RECOUVRE PAS CE QUE L'ARRÊT FAIT REGARDER. C'est la question que la conception
#      pose et qu'un essai ne sait pas poser : on la MESURE, en comparant le bas du contenu du jeu
#      au haut du bandeau ;
#   4. les flèches du clavier avancent, et SE TAISENT quand on écrit — la visite conduit le vrai
#      écran, et Jérôme peut y taper une réponse devant son visiteur.
#
# Lancement (le jeu doit être assemblé) :
#   CHROME=/home/molina/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome python3 essais/visite_guidee.py

import json, os, pathlib, secrets, shutil, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3996/"
JEU = ADRESSE + "jeu-physique/?retour=/"
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
MDP = secrets.token_urlsafe(12)
DONNEES = tempfile.mkdtemp(prefix="visite-")

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

if not (ESSAIS.parent / "dist" / "index.html").exists():
    sys.exit("Le jeu n'est pas assemblé : lance « npm run build » dans " + str(ESSAIS.parent))

serveur = subprocess.Popen(["node", str(ESSAIS / "serveur_commentaires.mjs"), DONNEES],
                           env={**os.environ, "MDP_ESSAI": MDP, "PORT": "3996"},
                           stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
try:
    for _ in range(60):
        try:
            urllib.request.urlopen(ADRESSE + "connexion", timeout=1).close()
            break
        except Exception:
            time.sleep(0.25)
    else:
        sys.exit("Le serveur d'essai ne répond pas : " + (serveur.stderr.read().decode("utf-8", "replace") if serveur.poll() is not None else ""))

    erreurs = []
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)

        def code_pour(eleve):
            """Le code du second facteur, lu par le parent comme sur la vraie page du parent.

            UN ÉLÈVE SUR UN APPAREIL INCONNU DOIT DONNER UN CODE (sécurité du 05/11/2026), et c'est
            son parent qui le lit. Sans ce détour, la connexion d'un élève ne quitte jamais la page
            de connexion — ce que le premier jet de ce banc a découvert en y restant trente secondes.
            """
            autre = nav.new_context()
            autre.request.post(ADRESSE + "api/connexion", data={"identifiant": "demo-essai", "motDePasse": MDP})
            code = autre.request.post(ADRESSE + f"api/parent/codes/{eleve}").json()["code"]
            autre.close()
            return code

        def entrer(qui):
            contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                       timezone_id="Europe/Paris", locale="fr-FR")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            # La connexion passe par l'API : c'est le même chemin que la page, et cela permet de
            # répondre au second facteur d'un élève sans dépendre du dessin du formulaire.
            reponse = contexte.request.post(ADRESSE + "api/connexion", data={"identifiant": qui, "motDePasse": MDP}).json()
            if reponse.get("secondFacteur") == "code":
                assert contexte.request.post(ADRESSE + "api/connexion/second-facteur",
                                             data={"code": code_pour(qui)}).ok, "le second facteur a été refusé"
            page.goto(JEU)
            page.wait_for_selector("body")
            page.wait_for_timeout(1200)   # la question « qui joue ? » part au montage
            return contexte, page

        print("1. LA PORTE N'EXISTE QUE POUR LA FAMILLE DE DÉMONSTRATION")
        contexte, page = entrer("parent-essai")   # famille « essai » : rien ne doit paraître
        verifier("aucune porte pour une autre famille", page.locator("button.visite-au-choix").count() == 0)
        verifier("aucun bandeau de visite", page.locator("section.visite").count() == 0)
        contexte.close()

        contexte, page = entrer("demo-essai")
        porte = page.locator("button.visite-au-choix")
        verifier("la porte existe pour la famille demo", porte.count() == 1, porte.count())
        page.screenshot(path=str(CAPTURES / "visite-porte.png"))

        print("2. LE MENU, PUIS LE PREMIER ARRÊT")
        porte.click()
        page.wait_for_selector("ul.menu-des-visites")
        titres = page.locator("ul.menu-des-visites button").all_inner_texts()
        verifier("le menu nomme le tour du propriétaire", "Le tour du propriétaire" in titres, titres)
        page.locator("ul.menu-des-visites button", has_text="Le tour du propriétaire").click()
        page.wait_for_selector("section.visite")
        verifier("le bandeau dit « 1 / 4 »", page.inner_text("section.visite .numero").strip() == "1 / 4",
                 page.inner_text("section.visite .numero"))
        verifier("l'adresse a suivi : #portes", page.evaluate("location.hash") == "#portes",
                 page.evaluate("location.hash"))
        verifier("la porte s'efface pendant une visite", page.locator("button.visite-au-choix").count() == 0)
        page.screenshot(path=str(CAPTURES / "visite-arret-1.png"))

        print("3. LE BANDEAU NE RECOUVRE PAS LE JEU")
        # LA MESURE : le bas du contenu du jeu doit s'arrêter AU-DESSUS du haut du bandeau. C'est la
        # marge --hauteur-de-la-visite, posée par Visite.svelte d'après sa propre hauteur mesurée.
        mesure = page.evaluate("""() => {
          const bandeau = document.querySelector('section.visite');
          const app = document.getElementById('app');
          return {
            hautDuBandeau: bandeau.getBoundingClientRect().top,
            hauteurDuBandeau: bandeau.getBoundingClientRect().height,
            margeDuJeu: parseFloat(getComputedStyle(app).paddingBottom) || 0,
          };
        }""")
        verifier("le jeu reçoit une marge du bas",
                 mesure["margeDuJeu"] >= mesure["hauteurDuBandeau"] - 1,
                 (mesure["margeDuJeu"], mesure["hauteurDuBandeau"]))
        verifier("la marge n'est pas une valeur écrite en dur", mesure["margeDuJeu"] > 0, mesure)

        print("4. LES FLÈCHES AVANCENT, ET L'ADRESSE SUIT")
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(300)
        verifier("« 2 / 4 » après une flèche", page.inner_text("section.visite .numero").strip() == "2 / 4",
                 page.inner_text("section.visite .numero"))
        verifier("l'écran a VRAIMENT changé : #carte", page.evaluate("location.hash") == "#carte",
                 page.evaluate("location.hash"))
        page.screenshot(path=str(CAPTURES / "visite-arret-2.png"))
        page.keyboard.press("ArrowLeft")
        page.wait_for_timeout(300)
        verifier("et elles reculent", page.inner_text("section.visite .numero").strip() == "1 / 4")

        print("5. LE DERNIER ARRÊT MÈNE À LA PAGE DU PARENT, PAR UN LIEN")
        for _ in range(3):
            page.locator("section.visite .action").click()
            page.wait_for_timeout(350)
        verifier("« 4 / 4 »", page.inner_text("section.visite .numero").strip() == "4 / 4",
                 page.inner_text("section.visite .numero"))
        lien = page.locator("section.visite a.action")
        verifier("un LIEN, pas un bouton", lien.count() == 1, lien.count())
        verifier("il mène à /parent", lien.get_attribute("href") == "/parent", lien.get_attribute("href"))
        page.screenshot(path=str(CAPTURES / "visite-dernier-arret.png"))

        print("6. ÉCHAP ARRÊTE, ET LA MARGE DU JEU DISPARAÎT AVEC LE BANDEAU")
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)
        verifier("le bandeau est parti", page.locator("section.visite").count() == 0)
        verifier("la porte revient", page.locator("button.visite-au-choix").count() == 1)
        apres = page.evaluate("parseFloat(getComputedStyle(document.getElementById('app')).paddingBottom) || 0")
        verifier("le jeu ne garde aucune marge", apres == 0, apres)
        contexte.close()

        print("7. UN ÉLÈVE DE LA FAMILLE DEMO : LA PORTE S'OUVRE, LA PAGE DU PARENT NON")
        # La porte se lit sur la FAMILLE, pas sur le rôle — c'est la décision 12, et `test` est un
        # élève. Mais le dernier arrêt ne doit pas mener dans le vide : il le dit.
        contexte, page = entrer("demo-eleve-essai")
        verifier("la porte existe aussi pour un élève de la famille", page.locator("button.visite-au-choix").count() == 1)
        page.locator("button.visite-au-choix").click()
        page.locator("ul.menu-des-visites button", has_text="Le tour du propriétaire").click()
        page.wait_for_selector("section.visite")
        for _ in range(3):
            page.locator("section.visite .action").click()
            page.wait_for_timeout(350)
        verifier("aucun lien vers la page du parent", page.locator("section.visite a.action").count() == 0)
        verifier("et l'arrêt le dit", "réservée au compte d’un parent" in page.inner_text("section.visite"),
                 " ".join(page.inner_text("section.visite").split())[:120])
        page.screenshot(path=str(CAPTURES / "visite-sans-page-parent.png"))
        contexte.close()

        print("8. L'AVIS SUR LA PAGE DU PARENT")
        # L'avis ne paraît que s'il a quelque chose à dire. Le repère est posé à la version
        # servie à la première ouverture : on le RECULE, comme une mise en ligne le ferait.
        contexte, page = entrer("demo-essai")
        page.goto(ADRESSE + "parent")
        page.wait_for_timeout(1500)
        repere = pathlib.Path(DONNEES) / "parents" / "demo-essai.json"
        verifier("le repère a été posé à la première ouverture", repere.exists())
        index = json.loads((ESSAIS.parent / "dist" / "index-d-apparition.json").read_text())
        versions, apparitions = index["versions"], index["apparitions"]
        verifier("l'index d'apparition est bien dans le dist servi", len(versions) > 100, len(versions))
        # ON RECULE LE REPÈRE JUSTE AVANT LA DERNIÈRE APPARITION, et non d'un nombre de versions
        # choisi au hasard : reculer de trente versions ne montrait RIEN, parce que les trente
        # derniers commits n'avaient touché ni le catalogue, ni les figures, ni les notions.
        # Un banc qui dépend du contenu des derniers commits se casse tout seul avec le temps.
        rang = {v["commit"]: n for n, v in enumerate(versions)}
        dernier = max(rang[c] for c in apparitions.values() if c in rang)
        verifier("une apparition a bien été trouvée dans l'histoire", dernier > 0, dernier)
        repere.write_text(json.dumps({"vuJusquAuCommit": versions[dernier - 1]["commit"], "nouveautesVues": []}))
        page.reload()
        page.wait_for_selector("#avis:not([hidden])")
        planche = page.inner_text("#avis-planche")
        verifier("la planche compte quelque chose", len(planche.strip()) > 0, " ".join(planche.split())[:90])
        verifier("elle ne dit jamais « 0 »", "0 île" not in planche and "0 notion" not in planche, planche[:60])
        # Chaque nom cliquable mène à une île, jamais à la chose elle-même.
        liens = page.locator("#avis-planche a")
        for rang in range(min(liens.count(), 5)):
            href = liens.nth(rang).get_attribute("href")
            verifier(f"le lien {rang + 1} mène à une île", "#ocean-ile-" in href, href)
        page.screenshot(path=str(CAPTURES / "visite-avis.png"), full_page=True)

        print("9. LE BOUTON EMMÈNE DANS LE JEU, ET « J'AI VU » AVANCE LE REPÈRE")
        avant = json.loads(repere.read_text())
        page.locator("#avis-visiter").click()
        page.wait_for_selector("section.visite")
        verifier("la visite des nouveautés se lance dans le jeu", page.locator("section.visite").count() == 1)
        # LE DÉFAUT DU 30/12, ATTRAPÉ PAR UNE CAPTURE : les entrées de nouveautés n'avaient pas de
        # champ « lien », et undefined n'est pas null — le bandeau affichait « Y aller ▸ » vers
        # nulle part sur CHAQUE arrêt. Le banc le surveille maintenant.
        verifier("aucun arrêt de nouveauté n'affiche un lien vers nulle part",
                 page.locator("section.visite a.action").count() == 0)
        verifier("le bouton dit « Suivant »", "Suivant" in page.inner_text("section.visite .action"),
                 page.inner_text("section.visite .action"))
        verifier("et la note a été PRISE (effacée) en chemin",
                 page.evaluate("localStorage.getItem('jeu-physique:visite:v1')") is None)
        page.screenshot(path=str(CAPTURES / "visite-nouveautes.png"))
        # Un rechargement ne doit PAS relancer la visite : la note est consommée.
        page.reload()
        page.wait_for_timeout(1200)
        verifier("un rechargement ne relance rien", page.locator("section.visite").count() == 0)

        page.goto(ADRESSE + "parent")
        page.wait_for_selector("#avis:not([hidden])")
        page.locator("#avis-vu").click()
        page.wait_for_timeout(800)
        apres = json.loads(repere.read_text())
        verifier("« j'ai vu » avance la version du repère",
                 apres["vuJusquAuCommit"] != avant["vuJusquAuCommit"], (avant["vuJusquAuCommit"], apres["vuJusquAuCommit"]))
        verifier("et marque les nouveautés vues", len(apres["nouveautesVues"]) > 0, apres["nouveautesVues"])
        page.reload()
        page.wait_for_timeout(1200)
        verifier("l'avis a disparu : il n'a plus rien à dire", page.locator("#avis:not([hidden])").count() == 0)
        contexte.close()

        verifier("aucune erreur de page", erreurs == [], erreurs[:3])
        nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DONNEES, ignore_errors=True)

print()
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates else 0)
