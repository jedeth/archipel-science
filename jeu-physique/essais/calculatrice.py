# -*- coding: utf-8 -*-
"""
ESSAI DE LA CALCULATRICE (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif B)
=========================================================================================
Ouvre l'étape « Le nombre de la pente » (pente3), passe le pari et les gestes, réussit le défi
d'atelier (par l'événement d'essai de l'atelier), puis, au défi « nombre », ouvre la calculatrice,
tape cos(π/6) sur son pavé et calcule : Giac doit rendre √3/2, puis 0,866… au bouton décimal.
Et le défi « choix » d'après n'a pas de raccourci (la pastille commune, elle, reste : voir
calculatrice_partout.py, la calculatrice partout, 22/12/2026).

MODE D'EMPLOI, depuis le dossier essais (le jeu assemblé : « npm run build » d'abord) :
    py -3.12 calculatrice.py
Photos : essais/vues/calculatrice-exacte.png et calculatrice-decimale.png.
"""
import sys
from playwright.sync_api import sync_playwright
from commun import ADRESSE, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

srv = lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR").new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append(str(e)[:200]))
        page.goto(ADRESSE + "#pente3")
        page.wait_for_selector("text=2, et pas un autre", timeout=20000)
        page.get_by_text("2, et pas un autre").click()
        # Les gestes, puis « À toi ».
        for bouton in ["Zoomer sur la loupe", "Promener la loupe", "Changer de courbe", "À toi"]:
            page.get_by_role("button", name=bouton).click()
            page.wait_for_timeout(300)
        # Le défi d'atelier : on le réussit par l'événement d'essai de l'atelier.
        page.wait_for_selector("[data-atelier]", timeout=10000)
        page.evaluate("document.querySelector('[data-atelier]').dispatchEvent(new Event('atelier-reussir'))")
        page.wait_for_timeout(500)
        page.get_by_role("button", name="Défi suivant").click()
        page.wait_for_timeout(500)
        # Le défi « nombre » : la calculatrice est proposée.
        verifier("le défi « nombre » propose la calculatrice", page.locator("[data-raccourci-calculatrice]").count() == 1)
        page.locator("[data-raccourci-calculatrice]").click()
        page.wait_for_selector("[data-calculatrice] math-field", timeout=20000)
        page.wait_for_timeout(800)
        for nom in ["cosinus", "pi", "fraction", "6"]:
            page.locator("[data-calculatrice]").get_by_role("button", name=nom, exact=True).click()
            page.wait_for_timeout(150)
        page.locator("[data-calculatrice]").get_by_role("button", name="=", exact=True).click()
        page.wait_for_selector("[data-valeur], .resultat .erreur", timeout=60000)
        print("  résultat :", page.locator(".resultat").inner_text(), "| case :", page.locator("[data-calculatrice] math-field").evaluate("(c) => c.value"))
        exacte = page.locator("[data-valeur]").inner_text()
        verifier("cos(π/6) : la valeur exacte de Giac, √3/2", "√3/2" in exacte, exacte)
        page.locator("[data-tiroir-calculatrice]").screenshot(path=VUES + "/calculatrice-exacte.png")
        page.get_by_role("button", name="Valeur décimale").click()
        decimale = page.locator("[data-valeur]").inner_text()
        verifier("puis la valeur décimale, 0,866…", "0,866" in decimale, decimale)
        page.locator("[data-tiroir-calculatrice]").screenshot(path=VUES + "/calculatrice-decimale.png")
        # Le tiroir (commun depuis le 22/12/2026) couvre le bas de l'écran : on le ferme, comme l'enfant.
        page.locator("[data-tiroir-calculatrice]").get_by_role("button", name="Fermer", exact=True).click()
        page.locator(".saisie input").fill("2,1")
        page.get_by_role("button", name="Valider").first.click()
        page.wait_for_timeout(400)
        page.get_by_role("button", name="Défi suivant").click()
        page.wait_for_timeout(400)
        verifier("le défi « choix » d'après n'a pas de raccourci", page.locator("[data-raccourci-calculatrice]").count() == 0)
        verifier("aucune erreur dans la page", erreurs == [], erreurs[:2])
        nav.close()
finally:
    arreter_le_serveur(srv)
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates else 0)
