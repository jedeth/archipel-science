"""
LES CARTES À IMPRIMER
=====================
Ouvre la page « Cartes à imprimer » (imprimer-les-cartes.html) sur le jeu assemblé, choisit
une île, contrôle la page, puis fait écrire au navigateur le PDF qu'aurait obtenu le parent
(« Enregistrer au format PDF »), dans essais/vues/cartes-<île>.pdf.

    python3 imprimer_cartes.py                 # l'île des parts, puis deux autres
    python3 imprimer_cartes.py tri aimant      # les îles demandées

Ce que l'on vérifie, île par île :
  - le bouton de l'île existe et le jeu s'affiche : pour chaque paquet de huit cartes, une feuille de
    rectos puis une de versos (une île de neuf cartes ou plus en a donc quatre, 9 décembre 2026) ;
  - chaque feuille mesure 297 × 210 mm et porte les cartes de son paquet, huit au plus ;
  - aucun verso ne déborde de sa carte ;
  - le PDF a une page par feuille, au format A4 couché (842 × 595 points, lu par pdfinfo).
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import VUES, ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

iles = [mot for mot in sys.argv[1:] if not mot.startswith("--")] or ["parts", "tri", "compas"]
Path(VUES).mkdir(exist_ok=True)

fautes = []
def verifier(ile, quoi, ok):
    print(f"  {ile} : {quoi} : {ok}")
    if not ok:
        fautes.append(f"{ile} : {quoi}")

srv = lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_page(viewport={"width": 1280, "height": 900})
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append(str(e)))
        page.goto(ADRESSE + "imprimer-les-cartes.html")
        page.wait_for_selector("button.ile")
        for ile in iles:
            print(f"== {ile}")
            page.goto(ADRESSE + "imprimer-les-cartes.html#" + ile)
            page.reload()
            page.wait_for_selector(".feuille")
            page.wait_for_selector("button.enregistrer:not([disabled])", timeout=20000)
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(600)
            mesures = page.evaluate("""() => [...document.querySelectorAll('.feuille')].map(f => {
                const r = f.getBoundingClientRect();
                const mm = 96 / 25.4;
                const cartes = f.querySelectorAll(':scope > .case');
                const deborde = [...f.querySelectorAll(':scope > .case')].some(c => {
                  const panneau = c.querySelector('.verso .panneau, .verso [class*=panneau]');
                  return panneau ? panneau.scrollHeight > panneau.clientHeight + 1 : false;
                });
                return { l: Math.round(r.width / mm), h: Math.round(r.height / mm), cartes: cartes.length, deborde };
            })""")
            choisi = page.locator("button.ile.choisie").inner_text()
            nombre = int(re.search(r"(\d+) carte", choisi).group(1))
            # Huit cartes par feuille : une île de 9 cartes fait deux paquets, 8 puis 1. Chaque paquet a sa feuille de
            # rectos puis sa feuille de versos (planches.js, feuillesDuJeu).
            paquets = (nombre + 7) // 8
            attendu = [min(8, nombre - 8 * (i // 2)) for i in range(2 * paquets)]
            verifier(ile, f"{2 * paquets} feuilles, rectos puis versos", len(mesures) == 2 * paquets)
            verifier(ile, "297 × 210 mm", all(m["l"] == 297 and m["h"] == 210 for m in mesures))
            verifier(ile, f"{nombre} cartes, huit au plus par feuille", [m["cartes"] for m in mesures] == attendu)
            verifier(ile, "aucun verso ne déborde", not any(m["deborde"] for m in mesures))
            page.screenshot(path=f"{VUES}/cartes-{ile}-ecran.png", full_page=True)
            page.emulate_media(media="print")
            pdf = f"{VUES}/cartes-{ile}.pdf"
            page.pdf(path=pdf, prefer_css_page_size=True, print_background=True)
            page.emulate_media(media="screen")
            # pdfinfo (Poppler) lit le PDF. Il n'est pas installé partout (le PC de Windows, 25/12/2026) : sans
            # lui, ces deux vérifications sont sautées, et le script le dit (elles ne comptent pas en faute).
            if shutil.which("pdfinfo") is None:
                print(f"  {ile} : pdfinfo absent, pages et format du PDF non vérifiés ({pdf})")
            else:
                infos = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout
                verifier(ile, f"le PDF a {2 * paquets} pages", re.search(rf"^Pages:\s+{2 * paquets}$", infos, re.M) is not None)
                verifier(ile, "A4 couché", re.search(r"Page size:\s+84[12]\.\d+ x 59[45]\.\d+ pts \(A4\)", infos) is not None)
        verifier("page", "aucune erreur", erreurs == [])
        nav.close()
finally:
    arreter_le_serveur(srv)

print("FAUTES :", fautes or "aucune")
