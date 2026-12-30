# -*- coding: utf-8 -*-
"""
ESSAI DE LA SECTION « LES COMMENTAIRES DE RELECTURE » (30 décembre 2026)
========================================================================
La page du parent (olympiade/prive/parent.html) : les fils qui attendent encore quelqu'un.
Deux gardes à vérifier à l'œil : la section ne paraît QUE pour un parent qui porte le droit,
et un fil réglé n'y figure pas.

MODE D'EMPLOI, depuis le dossier essais :   python3 commentaires_parent.py
Photos dans essais/captures/ (commentaires-parent-*.png), à 390 px, clair et sombre.
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3997/"
CAPTURES = ESSAIS / "captures"
CAPTURES.mkdir(exist_ok=True)
MDP = secrets.token_urlsafe(12)
DONNEES = tempfile.mkdtemp(prefix="commentaires-parent-")

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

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

    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)

        def entrer(identifiant, sombre):
            contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                       timezone_id="Europe/Paris", locale="fr-FR",
                                       color_scheme="dark" if sombre else "light")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            page.clock.install(time="2026-12-30T12:00:00")
            page.goto(ADRESSE + "connexion")
            page.fill("input[name=identifiant]", identifiant)
            page.fill("input[name=motDePasse]", MDP)
            page.click("#formulaire button[type=submit]")
            page.wait_for_url("**/parent")
            return contexte, page

        erreurs = []

        print("1. LE PARENT RELECTEUR VOIT LA SECTION")
        for sombre in (False, True):
            contexte, page = entrer("parent-essai", sombre)
            page.wait_for_selector("#commentaires:not([hidden])")
            lignes = page.eval_on_selector_all("#commentaires-liste li", "els => els.map(e => ' '.join ? e.innerText : e.innerText)")
            lignes = [" ".join(l.split()) for l in lignes]
            nom = "sombre" if sombre else "clair"
            page.screenshot(path=str(CAPTURES / ("commentaires-parent-" + nom + ".png")), full_page=True)
            # La section seule, lisible d'un coup d'œil : c'est elle qu'on relit.
            page.locator("#commentaires").screenshot(path=str(CAPTURES / ("commentaires-section-" + nom + ".png")))
            if not sombre:
                verifier("deux fils, pas trois", len(lignes) == 2, lignes)
                verifier("le plus vieux d'abord (l'étape du 27)", lignes and "Le message codé" in lignes[0], lignes[:1])
                verifier("l'étape et la figure se distinguent", any("Figure ·" in l for l in lignes) and any("Étape ·" in l for l in lignes), lignes)
                verifier("qui attend est dit", any("attend ta réponse" in l for l in lignes) and any("attend Claude Code" in l for l in lignes), lignes)
                verifier("depuis quand", any("il y a 3 jours" in l for l in lignes), lignes)
                verifier("le fil réglé n'y est pas", not any("distributivité" in l.lower() for l in lignes), lignes)
            contexte.close()

        print("2. UN PARENT SANS LE DROIT NE VOIT RIEN — et la route répond 404")
        # On retire le droit du parent dans comptes.json, puis on rouvre la page.
        import json, pathlib
        chemin = pathlib.Path(DONNEES) / "comptes.json"
        comptes = json.loads(chemin.read_text())
        for c in comptes:
            if c["identifiant"] == "parent-essai":
                c.pop("relecteur", None)
        chemin.write_text(json.dumps(comptes))
        contexte, page = entrer("parent-essai", False)
        page.wait_for_selector("#tableau:not([hidden])")
        page.wait_for_timeout(300)
        verifier("la section reste masquée", page.locator("#commentaires").is_hidden())
        statut = page.evaluate("fetch('/api/parent/commentaires').then(r => r.status)")
        verifier("la route répond 404, jamais 403", statut == 404, statut)
        page.screenshot(path=str(CAPTURES / "commentaires-parent-sans-droit.png"), full_page=True)
        contexte.close()

        verifier("aucune erreur de page", erreurs == [], erreurs)
        nav.close()
finally:
    serveur.terminate()
    import shutil
    shutil.rmtree(DONNEES, ignore_errors=True)

print()
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates else 0)
