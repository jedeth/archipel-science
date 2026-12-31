# -*- coding: utf-8 -*-
"""
ESSAI DU MOBILIER DE RELECTURE (30 décembre 2026)
==================================================
Jérôme relit le parcours EN JOUANT : une poignée au coin de chaque item, un bandeau en bas pour
écrire, une pastille sur ce qui attend sa réponse, et un interrupteur pour tout faire disparaître.

Ce banc entre dans le jeu avec une vraie session (le serveur de l'appli sert le jeu sous
/jeu-physique/), et vérifie les deux gardes qui comptent : RIEN n'existe sans le droit, et rien
n'existe quand l'interrupteur est éteint.

MODE D'EMPLOI, depuis le dossier essais :   python3 relecture.py
Le jeu doit être assemblé (npm run build). Photos dans captures/ (relecture-*.png), 390 px,
clair et sombre, chacune lue.
"""
import json, os, pathlib, secrets, shutil, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3997/"
JEU = ADRESSE + "jeu-physique/?retour=/"
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
MDP = secrets.token_urlsafe(12)
DONNEES = tempfile.mkdtemp(prefix="relecture-")

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

if not (ESSAIS.parent / "dist" / "index.html").exists():
    sys.exit("Le jeu n'est pas assemblé : lance « npm run build » dans " + str(ESSAIS.parent))

serveur = subprocess.Popen(["node", str(ESSAIS / "serveur_commentaires.mjs"), DONNEES],
                           env={**os.environ, "MDP_ESSAI": MDP},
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

        def entrer(sombre=False):
            contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                       timezone_id="Europe/Paris", locale="fr-FR",
                                       color_scheme="dark" if sombre else "light")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            page.goto(ADRESSE + "connexion")
            page.fill("input[name=identifiant]", "parent-essai")
            page.fill("input[name=motDePasse]", MDP)
            page.click("#formulaire button[type=submit]")
            page.wait_for_url("**/parent")
            page.goto(JEU)
            page.wait_for_selector("body")
            page.wait_for_timeout(1200)   # la synchronisation de la relecture
            return contexte, page

        def aller_a_une_ile(page):
            # « #ocean-ile-<cle> » ouvre directement la fiche d'une île (App.svelte, l. 180) :
            # c'est là que vivent les poignées d'étape. On essaie quelques îles, la première
            # qui montre des étapes suffit.
            for cle in ("parentheses", "parts", "labo"):
                page.goto(JEU + "#ocean-ile-" + cle)
                # Changer le seul fragment ne recharge PAS la page : le jeu lit son adresse
                # au démarrage, et ne verrait rien. On recharge donc pour de bon.
                page.reload()
                try:
                    page.wait_for_selector(".etapes li", timeout=6000)
                    page.wait_for_timeout(600)
                    return True
                except Exception:
                    continue
            return False

        print("1. LE FILET : commenter l'écran, partout")
        contexte, page = entrer()
        filet = page.locator("button.filet")
        verifier("le filet existe pour un compte relecteur", filet.count() == 1, filet.count())
        page.screenshot(path=str(CAPTURES / "relecture-filet-clair.png"))

        print("2. LE BANDEAU S'OUVRE, ET NOMME L'ÉCRAN")
        filet.click()
        page.wait_for_selector(".bandeau")
        titre = " ".join(page.inner_text(".bandeau .tete strong").split())
        verifier("le bandeau nomme l'écran en clair", titre.startswith("Écran ·"), titre)
        verifier("les cinq étiquettes sont là", page.locator(".bandeau .etiquette").count() == 5)
        verifier("le compteur part de 400", "400 signes" in page.inner_text(".bandeau .reste"))
        verifier("l'envoi est fermé tant que rien n'est écrit", page.locator(".bandeau .action").is_disabled())
        page.fill(".bandeau textarea", "Le bouton « Réviser » est trop près du bord en bas.")
        verifier("le compteur descend", "400 signes" not in page.inner_text(".bandeau .reste"), page.inner_text(".bandeau .reste"))
        verifier("l'envoi s'ouvre", not page.locator(".bandeau .action").is_disabled())
        page.screenshot(path=str(CAPTURES / "relecture-bandeau-clair.png"))

        print("3. ENVOYER : le bandeau se ferme, et le commentaire arrive chez l'hôte")
        page.click(".bandeau .action")
        page.wait_for_timeout(300)
        verifier("le bandeau se ferme : on retourne au jeu", page.locator(".bandeau").count() == 0)
        page.wait_for_timeout(900)
        depose = page.evaluate("fetch('/api/commentaires').then(r => r.json())")
        verifier("l'hôte a le commentaire", len(depose.get("fils", [])) >= 1, depose.get("fils"))
        if depose.get("fils"):
            fil = depose["fils"][0]
            verifier("il porte la version du jeu", bool(fil.get("contexte", {}).get("version")), fil.get("contexte"))
            verifier("et la taille de l'écran", fil.get("contexte", {}).get("largeur") == 390, fil.get("contexte"))

        print("4. L'INTERRUPTEUR ÉTEINT FAIT TOUT DISPARAÎTRE")
        page.evaluate("localStorage.setItem('jeu-physique:relecture:montrer:v1', 'non')")
        page.reload()
        page.wait_for_timeout(1200)
        verifier("plus de filet", page.locator("button.filet").count() == 0)
        page.screenshot(path=str(CAPTURES / "relecture-eteint-clair.png"))
        page.evaluate("localStorage.removeItem('jeu-physique:relecture:montrer:v1')")

        print("5. LES POIGNÉES SUR LES ÉTAPES D'UNE ÎLE")
        if aller_a_une_ile(page):
            page.wait_for_timeout(600)
            poignees = page.locator(".etapes li button.poignee")
            verifier("une poignée par étape", poignees.count() > 0, poignees.count())
            page.screenshot(path=str(CAPTURES / "relecture-poignees-clair.png"), full_page=True)
            poignees.first.click()
            page.wait_for_selector(".bandeau")
            titre = " ".join(page.inner_text(".bandeau .tete strong").split())
            verifier("le bandeau nomme l'étape, pas l'écran", titre.startswith("Étape ·"), titre)
            page.screenshot(path=str(CAPTURES / "relecture-poignee-ouverte-clair.png"))
        else:
            verifier("une île avec des étapes a été trouvée", False, "aucune")
        contexte.close()

        print("6. LA PASTILLE : un fil qui attend Jérôme")
        # On pose, côté serveur, un fil déjà repris par Claude Code : la poignée doit le marquer.
        chemin = pathlib.Path(DONNEES) / "commentaires" / "parent-essai.jsonl"
        lignes = [l for l in chemin.read_text(encoding="utf-8").splitlines() if l.strip()]
        premier = json.loads(lignes[0])
        # La version du changement porte un INSTANT (audit du 30/12/2026), et il est très postérieur
        # à l'assemblage du jeu qu'on fait tourner : c'est ce qui doit déclencher l'avertissement.
        # Sans instant, phraseDeLaVersion se tait — deux commits ne s'ordonnent pas (étape 7 bis).
        # L'heure de la réponse se calcule : écrite en dur (« 31/12, 10 h »), elle passait AVANT le
        # commentaire dès que le banc tournait plus tard, et le fil n'attendait plus personne.
        MAINTENANT = time.strftime("%Y-%m-%dT%H:%M:%S.999Z", time.gmtime())
        lignes.append(json.dumps({**premier, "id": "reponse01", "quand": MAINTENANT, "recu": MAINTENANT, "sorte": "change", "etiquette": None,
                                  "texte": "Marge du bas portée à 24 px.", "repond_a": premier["id"],
                                  "contexte": {"version": {"date": "31/12", "commit": "abc1234",
                                                           "instant": "2099-01-01T00:00:00.000Z"}}}))
        chemin.write_text("\n".join(lignes) + "\n", encoding="utf-8")
        contexte, page = entrer()
        verifier("le filet est de retour", page.locator("button.filet").count() == 1)
        page.locator("button.filet").click()
        page.wait_for_selector(".bandeau")
        boutons = [" ".join(b.inner_text().split()) for b in page.locator(".bandeau .pied button").all()]
        verifier("les deux boutons remplacent l'envoi", boutons == ["C’est réglé", "Toujours pas"], boutons)
        verifier("le fil se relit dans le bandeau", page.locator(".bandeau .fil li").count() == 2)
        page.screenshot(path=str(CAPTURES / "relecture-attend-clair.png"))
        contexte.close()

        print("7. L'AVERTISSEMENT DE VERSION")
        # Le jeu n'a qu'UNE palette (aucun « prefers-color-scheme » dans src/app.css) : il n'y
        # a pas de mode sombre à vérifier ici, contrairement à la page du parent.
        contexte, page = entrer()
        page.locator("button.filet").click()
        page.wait_for_selector(".bandeau")
        avertissement = page.locator(".bandeau .version")
        verifier("le bandeau dit que le changement n'est pas ENCORE dans la version jouée",
                 avertissement.count() == 1 and "abc1234" in avertissement.inner_text(),
                 avertissement.inner_text() if avertissement.count() else "absent")
        page.screenshot(path=str(CAPTURES / "relecture-version.png"))
        contexte.close()

        # LE DÉFAUT CORRIGÉ LE 30/12 (audit de claude.ai) : la comparaison se faisait par égalité
        # des commits, donc l'avertissement MENTAIT dès la mise en ligne suivante — il disait
        # « pas encore celle-là » d'un changement que Jérôme avait pourtant sous les yeux, et
        # l'envoyait chercher un défaut déjà réparé. On le mesure dans les deux sens : ici, un
        # changement ENTRÉ AVANT l'assemblage du jeu, qui ne doit RIEN dire.
        ancien = json.loads(lignes[-1])
        ancien["contexte"] = {"version": {"date": "01/01", "commit": "0000001",
                                          "instant": "2000-01-01T00:00:00.000Z"}}
        lignes[-1] = json.dumps(ancien)
        chemin.write_text("\n".join(lignes) + "\n", encoding="utf-8")
        contexte, page = entrer()
        page.locator("button.filet").click()
        page.wait_for_selector(".bandeau")
        muet = page.locator(".bandeau .version")
        verifier("il ne dit RIEN d'un changement déjà joué (le mensonge d'avant)",
                 muet.count() == 0, muet.inner_text() if muet.count() else "")
        contexte.close()

        print("7 bis. L'INTERRUPTEUR SUR L'ÉCRAN D'ACCUEIL")
        contexte, page = entrer()
        bouton = page.locator("button.interrupteur")
        verifier("le bouton est là, et bleu plein", bouton.count() == 1 and bouton.get_attribute("aria-pressed") == "true",
                 bouton.get_attribute("aria-pressed") if bouton.count() else "absent")
        verifier("il dit « Relecture »", "Relecture" in bouton.inner_text(), bouton.inner_text())
        page.screenshot(path=str(CAPTURES / "relecture-interrupteur-allume.png"))
        bouton.click()
        page.wait_for_timeout(300)
        verifier("éteint : gris cerné", bouton.get_attribute("aria-pressed") == "false")
        verifier("et le filet a disparu", page.locator("button.filet").count() == 0)
        page.screenshot(path=str(CAPTURES / "relecture-interrupteur-eteint.png"))
        page.reload()
        page.wait_for_timeout(1200)
        verifier("le réglage survit au rechargement",
                 page.locator("button.interrupteur").get_attribute("aria-pressed") == "false")
        verifier("et le mobilier reste masqué", page.locator("button.filet").count() == 0)
        page.locator("button.interrupteur").click()
        page.wait_for_timeout(300)
        verifier("rallumé : le mobilier revient", page.locator("button.filet").count() == 1)
        contexte.close()

        print("7 ter. LE BATTEMENT : une réponse arrive SANS recharger la page")
        # LE DÉFAUT QUE CE PAS COUVRE (30 décembre 2026, signalé par Jérôme le jour de la mise en
        # ligne) : la relecture n'allait chercher les fils qu'au démarrage, au changement d'écran
        # et après un envoi. Une réponse écrite en session n'arrivait donc jamais toute seule — il
        # fallait recharger la page pour la lire. Ce pas prouve le contraire : la page reste
        # OUVERTE, sans un seul rechargement, et la réponse paraît.
        contexte, page = entrer()
        page.locator("button.filet").click()
        page.wait_for_selector(".bandeau")
        avant = page.locator(".bandeau .fil li").count()
        verifier("le fil est là avant la réponse", avant >= 1, avant)

        # On répond comme en vraie session : par l'outil de l'appli, pas en écrivant le fichier
        # à la main. C'est le chemin de production qui est éprouvé.
        outil = ESSAIS.parent.parent / "olympiade" / "outils" / "commentaires.js"
        fait = subprocess.run(
            ["node", str(outil), "repondre", premier["id"], "lu", "Le battement amene cette phrase tout seul."],
            env={**os.environ, "DATA": DONNEES}, capture_output=True, text=True)
        verifier("l'outil a bien répondu", fait.returncode == 0, (fait.stdout + fait.stderr).strip()[:160])

        # Rien n'est rechargé ici. On laisse seulement le battement passer (BATTEMENT_MS = 20 s).
        paru = False
        for _ in range(40):
            page.wait_for_timeout(1000)
            if "tout seul" in page.inner_text(".bandeau .fil"):
                paru = True
                break
        verifier("la réponse paraît SANS rechargement", paru,
                 " ".join(page.inner_text(".bandeau .fil").split())[-90:])
        apres = page.locator(".bandeau .fil li").count()
        verifier("le fil a bien grandi d'une ligne", apres == avant + 1, (avant, apres))
        page.screenshot(path=str(CAPTURES / "relecture-battement.png"))
        contexte.close()

        print("8. UN COMPTE SANS LE DROIT NE VOIT RIEN")
        chemin = pathlib.Path(DONNEES) / "comptes.json"
        comptes = json.loads(chemin.read_text())
        for c in comptes:
            if c["identifiant"] == "parent-essai":
                c.pop("relecteur", None)
        chemin.write_text(json.dumps(comptes))
        contexte, page = entrer()
        verifier("aucun filet", page.locator("button.filet").count() == 0)
        verifier("aucune poignée", page.locator("button.poignee").count() == 0)
        verifier("aucun bandeau", page.locator(".bandeau").count() == 0)
        verifier("aucun interrupteur", page.locator("button.interrupteur").count() == 0)
        statut = page.evaluate("fetch('/api/commentaires').then(r => r.status)")
        verifier("la route répond 404, jamais 403", statut == 404, statut)
        page.screenshot(path=str(CAPTURES / "relecture-sans-droit-clair.png"))
        contexte.close()

        verifier("aucune erreur de page", erreurs == [], erreurs[:3])
        nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DONNEES, ignore_errors=True)

print()
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates else 0)
