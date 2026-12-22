# -*- coding: utf-8 -*-
# =============================================================================
# UN SEUL MONDE : LE BANC (22/12/2026, V2-D premier pas, PROCHAINE-TRANCHE.md, partie B)
# =============================================================================
# La carte (le près) et l'océan (le loin) sont un seul lieu, « Le monde » (monde/LeMonde.svelte), à
# deux niveaux de zoom. Ce banc joue le chemin d'un enfant, sur le jeu compilé (dist/), sans hôte :
#   1. depuis « Ta séance », « Le monde » ouvre la carte (de près) ; les deux barres disent « Le monde » ;
#   2. sur la carte, une étape des Nombres ; « Vue d'ensemble » recule vers l'océan, POSÉ SUR L'ARCHIPEL
#      de cette île (pas en haut de l'océan) ;
#   3. de l'océan, toucher une île jouable (« Sous zéro ») Y ENTRE : la carte, à cette île ;
#   4. « Sa fiche » d'une île jouable : la fiche, avec « Entrer sur l'île » ; une île dessinée mais en
#      construction (« serveur ») garde l'océan : sa fiche, sans bouton pour entrer ;
#   5. la place est gardée : quitter (« Accueil ») puis revenir par « Le monde » retrouve la même étape
#      de près, et le même archipel de loin ; « De près » revient à l'étape qu'on regardait ;
#   6. la recherche est joignable des deux côtés ; une étape trouvée dans l'océan s'ouvre de près.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/un_seul_monde.py
# Les photos vont dans essais/captures/ (un-seul-monde-*.png), que git ignore.
# =============================================================================
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ADRESSE, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

CAPTURES = Path(__file__).resolve().parent / "captures"
CAPTURES.mkdir(exist_ok=True)

bilan = []
def note(ok, quoi):
    bilan.append(("OK " if ok else "ÉCHEC ") + quoi)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

def zoom(pg):
    return pg.locator(".monde").get_attribute("data-zoom") if pg.locator(".monde").count() == 1 else None

def lieu(pg):
    return pg.locator(".ocean [data-lieu]").get_attribute("data-lieu") if pg.locator(".ocean [data-lieu]").count() == 1 else None

def fiche(pg):
    """Ce que montre la fiche de la carte : (l'île, le titre de l'étape)."""
    return (pg.locator(".fiche .ile").inner_text().strip(), pg.locator(".fiche h2").inner_text().strip())

srv = lancer_le_serveur()
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))

        # ------------------------------------------------------------------------------------------
        print("1. ENTRER DANS LE MONDE")
        pg.goto(ADRESSE + "#aujourd-hui")
        pg.wait_for_selector(".aujourdhui", timeout=20000)
        pg.locator("nav.lieux").get_by_role("button", name="Le monde").click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        note(zoom(pg) == "pres", "« Le monde » ouvre la carte : de près")
        note(pg.locator(".ecran-carte header.barre h1").inner_text().strip() == "Le monde", "la barre de la carte dit « Le monde »")
        note(pg.locator("[data-zoom-arriere]").count() == 1, "la carte a le bouton « Vue d'ensemble »")
        note(pg.locator(".ecran-carte header.barre button", has_text="Océan").count() == 0, "et plus de bouton « Océan » (une seule entrée : le zoom)")
        pg.screenshot(path=str(CAPTURES / "un-seul-monde-1-carte.png"))

        # ------------------------------------------------------------------------------------------
        print("2. RECULER : LA VUE D'ENSEMBLE")
        pg.locator("nav.regions button", has_text="Les Nombres").click()
        pg.wait_for_timeout(500)
        ile, etape = fiche(pg)
        print("    la carte montre :", ile, "·", etape)
        pg.locator("[data-zoom-arriere]").click()
        pg.wait_for_selector(".ocean", timeout=10000)
        note(zoom(pg) == "loin", "« Vue d'ensemble » : l'océan, de loin")
        note(lieu(pg) == "archipel-nombres", f"posé sur l'archipel de l'île regardée ({lieu(pg)})")
        fil = pg.locator("nav.fil li").all_inner_texts()
        note(fil[-1] == "Les Nombres" and fil[0] == "L'océan", f"le fil d'Ariane : {' › '.join(fil)}")
        note(pg.locator(".ocean header.barre h1").inner_text().strip() == "Le monde", "la barre de l'océan dit aussi « Le monde »")
        note(pg.locator("[data-zoom-avant]").count() == 1, "l'océan a le bouton « De près »")
        pg.wait_for_timeout(900)
        pg.screenshot(path=str(CAPTURES / "un-seul-monde-2-archipel.png"))

        # ------------------------------------------------------------------------------------------
        print("3. ENTRER : UNE ÎLE JOUABLE")
        zero = pg.locator("[data-ile=zero]")
        note(zero.get_attribute("data-entrer") is not None and "Entrer sur l'île" in zero.inner_text(), "« Sous zéro » se propose : « Entrer sur l'île »")
        zero.click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        ile_entree, etape_entree = fiche(pg)
        note(zoom(pg) == "pres" and ile_entree == "Sous zéro", f"toucher l'île y entre : la carte, à cette île ({ile_entree} · {etape_entree})")
        note(pg.locator("nav.regions button[aria-pressed=true]").inner_text().strip() == "Les Nombres", "dans sa région, « Les Nombres »")
        pg.screenshot(path=str(CAPTURES / "un-seul-monde-3-entree.png"))

        # ------------------------------------------------------------------------------------------
        print("4. LES FICHES")
        pg.locator("[data-zoom-arriere]").click()
        pg.wait_for_selector(".ocean", timeout=10000)
        note(lieu(pg) == "archipel-nombres", "reculer de « Sous zéro » : de nouveau l'archipel des Nombres")
        pg.locator("[data-fiche=parts]").click()
        pg.wait_for_timeout(500)
        note(lieu(pg) == "ile-parts", "« Sa fiche » des parts du gâteau : sa fiche, dans l'océan")
        entrer = pg.get_by_role("button", name="Entrer sur l'île")
        note(entrer.count() == 1, "la fiche d'une île jouable porte « Entrer sur l'île »")
        pg.screenshot(path=str(CAPTURES / "un-seul-monde-4-fiche.png"))
        entrer.click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        note(fiche(pg)[0] == "Les parts du gâteau", f"« Entrer sur l'île » : la carte, aux parts du gâteau ({fiche(pg)[1]})")
        # Une île dessinée, mais en construction : elle garde l'océan.
        pg.goto("about:blank")
        pg.goto(ADRESSE + "#ocean-archipel-machines")
        pg.wait_for_selector(".ocean", timeout=20000)
        serveur = pg.locator("[data-ile=serveur]")
        note(serveur.get_attribute("data-entrer") is None, "une île en construction (« serveur ») ne se propose pas pour entrer")
        serveur.click()
        pg.wait_for_timeout(500)
        note(lieu(pg) == "ile-serveur" and pg.get_by_role("button", name="Entrer sur l'île").count() == 0, "elle ouvre sa fiche, sans bouton pour entrer")

        # ------------------------------------------------------------------------------------------
        print("5. LA PLACE GARDÉE")
        pg.goto("about:blank")
        pg.goto(ADRESSE + "#aujourd-hui")
        pg.wait_for_selector(".aujourdhui", timeout=20000)
        pg.locator("nav.lieux").get_by_role("button", name="Le monde").click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        pg.locator("nav.regions button", has_text="Les Formes").click()
        pg.wait_for_timeout(400)
        etapes = pg.locator(".mer button.etape")
        etapes.nth(min(3, etapes.count() - 1)).click()
        pg.wait_for_timeout(300)
        regardee = fiche(pg)
        print("    la carte montre :", " · ".join(regardee))
        pg.locator(".ecran-carte header.barre").get_by_role("button", name="Revenir à l'accueil").click()
        pg.wait_for_selector(".aujourdhui", timeout=10000)
        note(True, "« Accueil » quitte le monde : retour à « Ta séance »")
        pg.locator("nav.lieux").get_by_role("button", name="Le monde").click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        note(fiche(pg) == regardee, f"revenir dans le monde : la même étape, de près ({' · '.join(fiche(pg))})")
        pg.locator("[data-zoom-arriere]").click()
        pg.wait_for_selector(".ocean", timeout=10000)
        lieu_loin = lieu(pg)
        note(lieu_loin == "archipel-formes", f"reculer : l'archipel des Formes ({lieu_loin})")
        pg.locator(".ocean header.barre").get_by_role("button", name="Revenir à l'accueil").click()
        pg.wait_for_selector(".aujourdhui", timeout=10000)
        pg.locator("nav.lieux").get_by_role("button", name="Le monde").click()
        pg.wait_for_selector(".ocean", timeout=10000)
        note(zoom(pg) == "loin" and lieu(pg) == lieu_loin, "quitter de loin, puis revenir : le même archipel, de loin")
        pg.locator("[data-zoom-avant]").click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        note(fiche(pg) == regardee, "« De près » : retour à l'étape qu'on regardait")

        # ------------------------------------------------------------------------------------------
        print("6. LA RECHERCHE, DES DEUX CÔTÉS")
        pg.locator(".ecran-carte header.barre").get_by_role("button", name="Chercher dans le jeu").click()
        note(pg.locator(".voile[role=dialog]").count() == 1, "de près : la recherche s'ouvre")
        pg.locator(".voile").get_by_role("button", name="Fermer").click()
        pg.locator("[data-zoom-arriere]").click()
        pg.wait_for_selector(".ocean", timeout=10000)
        pg.locator(".ocean header.barre").get_by_role("button", name="Chercher dans le jeu").click()
        note(pg.locator(".voile[role=dialog]").count() == 1, "de loin : la recherche s'ouvre aussi")
        pg.locator(".voile input[type=search]").fill("pizza")
        pg.wait_for_timeout(400)
        premier = pg.locator(".voile button.resultat").first
        print("    premier résultat :", " ".join(premier.inner_text().split())[:80])
        pg.screenshot(path=str(CAPTURES / "un-seul-monde-5-recherche.png"))
        premier.click()
        pg.wait_for_selector(".ecran-carte", timeout=10000)
        note(zoom(pg) == "pres" and fiche(pg)[1] == "La pizza en bandes", f"une étape trouvée de loin s'ouvre de près, sur elle ({' · '.join(fiche(pg))})")

        note(erreurs == [], "aucune erreur dans la page" + ("" if not erreurs else " : " + erreurs[0]))
        nav.close()
finally:
    arreter_le_serveur(srv)

echecs = [b for b in bilan if b.startswith("ÉCHEC")]
print()
print(f"{len(bilan) - len(echecs)}/{len(bilan)} vérifications réussies")
sys.exit(1 if echecs else 0)
