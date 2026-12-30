# -*- coding: utf-8 -*-
"""
ESSAI DE L'ESPACE AVANT LE BOUTON D'ACTION, DANS LES DÉFIS DU MOULE (30 décembre 2026)
=======================================================================================
Signalé par Jérôme en jouant, sur tri4 « Le café et le filtre » : « le bouton valider est
juste collé à la dernière boîte de choix, visuellement c'est un peu dommage ».

La liste des cases a bien un espace ENTRE ses éléments (gap: 8px), mais aucune marge EN
DESSOUS, et le cadre qui l'entoure (.ecran) n'est qu'un bloc sans espacement entre ses
enfants : le bouton d'action se pose donc contre la dernière case.

Trois défis ont ce défaut, pas un : « cocher » (Valider), « ranger » (Effacer) et
« atelier » (Un coup de pouce). Jérôme n'en a vu qu'un.

Ce banc MESURE l'écart en pixels plutôt que de le regarder : c'est la seule façon de dire
« réparé » sans se raconter d'histoire. Taille d'écran : celle de Jérôme, 384 × 694.

MODE D'EMPLOI, depuis le dossier essais :   python3 espace_avant_valider.py
Le jeu doit être assemblé (npm run build). Photos dans captures/espace-*.png.
"""
import os, secrets, shutil, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3997/"
JEU = ADRESSE + "jeu-physique/?retour=/"
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
MDP = secrets.token_urlsafe(12)
DONNEES = tempfile.mkdtemp(prefix="espace-")

# L'ÉCART MINIMAL QU'ON EXIGE. Huit pixels séparent déjà deux cases entre elles : si le
# bouton d'action n'en avait que huit, il ferait toujours partie de la liste à l'œil. Il
# lui en faut nettement plus pour se lire comme l'action qui vient APRÈS la liste.
ECART_MINIMAL = 14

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
        sys.exit("Le serveur d'essai ne répond pas.")

    erreurs = []
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        # L'ÉCRAN DE JÉRÔME, au pixel près : c'est la taille que son commentaire porte.
        contexte = nav.new_context(viewport={"width": 384, "height": 694}, device_scale_factor=2,
                                   timezone_id="Europe/Paris", locale="fr-FR")
        page = contexte.new_page()
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
        page.goto(ADRESSE + "connexion")
        page.fill("input[name=identifiant]", "parent-essai")
        page.fill("input[name=motDePasse]", MDP)
        page.click("#formulaire button[type=submit]")
        page.wait_for_url("**/parent")

        def ecart_sous_la_liste(page):
            """Les pixels entre le bas de la dernière case et le haut du bouton d'action."""
            return page.evaluate("""() => {
              const liste = document.querySelector('.liste');
              if (!liste) return null;
              const cases = liste.querySelectorAll('button');
              const derniere = cases[cases.length - 1];
              // Le bouton d'action est le premier bouton APRÈS la liste, dans le même parent.
              let suivant = liste.nextElementSibling;
              while (suivant && suivant.tagName !== 'BUTTON') suivant = suivant.nextElementSibling;
              if (!derniere || !suivant) return null;
              return Math.round(suivant.getBoundingClientRect().top - derniere.getBoundingClientRect().bottom);
            }""")

        def ouvrir(etape):
            # Changer le seul fragment ne recharge PAS la page (le jeu lit son adresse au
            # démarrage) : on recharge pour de bon. Piège déjà noté dans REPRISE.md.
            page.goto(JEU + "#" + etape + "-defis")
            page.reload()
            page.wait_for_selector(".liste", timeout=10000)
            page.wait_for_timeout(500)

        print("1. LE DÉFI « COCHER » DE tri4 — celui que Jérôme a vu")
        ouvrir("tri4")
        bouton = page.locator("button.bouton-principal", has_text="Valider")
        verifier("le bouton « Valider » est bien là", bouton.count() >= 1, bouton.count())
        # On coche une case : sans cela le bouton est désactivé, mais il occupe déjà sa place.
        page.locator(".liste button").first.click()
        page.wait_for_timeout(200)
        ecart = ecart_sous_la_liste(page)
        print("     écart mesuré sous la liste :", ecart, "px")
        verifier("le bouton d'action respire sous la liste", ecart is not None and ecart >= ECART_MINIMAL,
                 str(ecart) + " px, il en faut " + str(ECART_MINIMAL))
        page.screenshot(path=str(CAPTURES / "espace-cocher-tri4.png"), full_page=True)

        print("2. LE MÊME DÉFAUT AILLEURS : le défi « ranger »")
        # tri4 a un défi « ranger » en deuxième position (contenus/tri.js) : on y va.
        suivant = page.locator("button.bouton-principal", has_text="Défi suivant")
        trouve = False
        for _ in range(3):
            if page.locator(".liste button .place:not(.case)").count() > 0:
                trouve = True
                break
            # On répond n'importe comment pour avancer : seul l'espacement nous intéresse.
            page.locator(".liste button").first.click()
            page.wait_for_timeout(150)
            valider = page.locator("button.bouton-principal", has_text="Valider")
            if valider.count() and not valider.first.is_disabled():
                valider.first.click()
                page.wait_for_timeout(300)
            if suivant.count():
                suivant.first.click()
                page.wait_for_timeout(500)
        if trouve:
            ecart2 = ecart_sous_la_liste(page)
            print("     écart mesuré sous la liste :", ecart2, "px")
            verifier("le défi « ranger » respire aussi", ecart2 is not None and ecart2 >= ECART_MINIMAL,
                     str(ecart2) + " px")
            page.screenshot(path=str(CAPTURES / "espace-ranger-tri4.png"), full_page=True)
        else:
            print("     (défi « ranger » non atteint ; le pas 1 suffit à juger)")

        verifier("aucune erreur de page", erreurs == [], erreurs[:3])
        contexte.close()
        nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DONNEES, ignore_errors=True)

print()
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates else 0)
