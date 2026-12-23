# -*- coding: utf-8 -*-
# =============================================================================
# LE TABLEAU DE VALEURS DU MONDE DES FONCTIONS : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md partie A)
# =============================================================================
# Dans le mode portrait du monde des fonctions (src/ateliers/mondes/fonctions.js), un tableau de valeurs,
# x et f(x), se tient à côté du repère, et le repère et le tableau se répondent. Ce banc vérifie, sur le
# JEU COMPILÉ, dans Chrome à la taille d'un téléphone (390 × 844), sur les vraies étapes de « La boîte
# noire » :
#   1. L'HYPERBOLE (boite5, la scène : 1/x) : le tableau est sous le repère ; lâcher le curseur sur un x
#      allume sa ligne ET son point ; 1/x en 3 s'écrit « 1/3 » (exact, par Giac) ; 1/x en 0 laisse « — » ;
#      toucher une ligne ramène le curseur sur son x, le point s'allume dans le repère et la ligne avec ;
#      un lecteur d'écran lit la ligne « x = 3, f(x) = 1/3 » ;
#   2. LA RACINE (boite6, le geste « Une racine qui part de zéro » : √x) : √x en 2 s'écrit √2, en 0,5
#      √2/2, et √x en négatif laisse « — » ;
#   3. UN ÉCRAN LARGE (1200 × 900) : dans la colonne étroite d'une étape, le tableau reste sous le repère ;
#      dans un atelier qui a la place (600 px et plus), il passe à côté, de la hauteur du repère.
# Changer de fonction recalcule le tableau : aucune étape d'aujourd'hui n'offre ce réglage dans le
# portrait (journal/2026-12-23-tableau-de-valeurs-et-arcade.md) ; c'est vérifié en Node
# (src/ateliers/mondes/fonctions-tableau.test.js), pas ici.
# AVANT : « npm run build » dans jeu-physique/.
#   py -3.12 essais/tableau_de_valeurs.py
# Les photos vont dans essais/captures/ (tableau-de-valeurs-*.png), que git ignore.
# =============================================================================
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur, ADRESSE

CAPTURES = Path(__file__).resolve().parent / "captures"
bilan = []

def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

# L'atelier visé : une étape peut en montrer plusieurs (les gestes s'empilent sous la scène). Chaque outil
# ci-dessous ne regarde que celui-là : le premier de l'étape, ou celui du dernier geste ouvert.
ATELIER = None
def viser(locator):
    global ATELIER
    ATELIER = locator

# La glissière du monde des fonctions, dans la vue de 320 × 280 : de x = 40 à x = 300, à la hauteur 252.
def glisser(pg, valeur, de, a):
    """Prend le curseur du doigt (la souris) et le lâche sur la valeur, dans une fenêtre [de, a]."""
    boite = ATELIER.locator("canvas").bounding_box()
    echelle = boite["width"] / 320
    px, py = (int(v) for v in ATELIER.get_attribute("data-position").split(","))
    cible = 40 + (valeur - de) / (a - de) * 260
    pg.mouse.move(boite["x"] + px * echelle, boite["y"] + py * echelle)
    pg.mouse.down()
    for k in range(1, 9):
        x = px + (cible - px) * k / 8
        pg.mouse.move(boite["x"] + x * echelle, boite["y"] + 252 * echelle)
        pg.wait_for_timeout(30)
    pg.mouse.up()
    pg.wait_for_timeout(250)

def lignes(pg):
    return ATELIER.evaluate("""(a) => [...a.querySelectorAll('[data-tableau-de-valeurs] tr[data-x]')].map((t) => ({
      x: t.dataset.x, fx: t.dataset.fx, allumee: t.dataset.allumee === 'true', lecture: t.querySelector('button').getAttribute('aria-label') }))""")

def ligne(pg, x):
    return next((l for l in lignes(pg) if l["x"] == x), None)

def toucher_ligne(pg, x):
    ATELIER.locator(f"[data-tableau-de-valeurs] tr[data-x='{x}'] button").click()
    pg.wait_for_timeout(500)

def attendre_giac(pg, delai=40000):
    """Attend que Giac ait rempli la colonne f(x) : plus aucune case « … »."""
    pg.wait_for_function("(a) => ![...a.querySelectorAll('[data-tableau-de-valeurs] tr[data-x]')].some((t) => t.dataset.fx === '…')", arg=ATELIER.element_handle(), timeout=delai)

def mesure(pg):
    return ATELIER.get_attribute("data-mesure") or ""

srv = lancer_le_serveur()
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))


        # ------------------------------------------------------------------------------------------
        print("1. L'HYPERBOLE (boite5, 1/x, de −4 à 4)")
        pg.goto(ADRESSE + "#boite5"); pg.wait_for_timeout(2500)
        viser(pg.locator("[data-atelier]").first)
        tableau = ATELIER.locator("[data-tableau-de-valeurs]")
        note(tableau.count() == 1 and "Lâche le curseur" in tableau.inner_text(), "le portrait a son tableau de valeurs, vide tant qu'on n'a rien lâché")
        toile, boite = ATELIER.locator("canvas").bounding_box(), tableau.bounding_box()
        note(boite["y"] >= toile["y"] + toile["height"] - 1, "sur un téléphone, le tableau est sous le repère")
        glisser(pg, 3, -4, 4)
        note(ligne(pg, "3") is not None and ligne(pg, "3")["allumee"] and "x = 3 :" in mesure(pg), "lâcher le curseur en 3 allume sa ligne, et le compteur du repère écrit ce point : « " + mesure(pg).split("|")[1] + " »")
        attendre_giac(pg)
        note(ligne(pg, "3")["fx"] == "1/3", "1/x en 3 s'écrit exactement : « " + ligne(pg, "3")["fx"] + " » (Giac)")
        pg.screenshot(path=str(CAPTURES / "tableau-de-valeurs-1-hyperbole.png"), full_page=True)
        glisser(pg, 0, -4, 4)
        l0 = ligne(pg, "0")
        note(l0 is not None and l0["fx"] == "—" and "pas d'image" in l0["lecture"], f"1/x en 0 laisse une case vide : « {l0 and l0['fx']} », lu « {l0 and l0['lecture']} »")
        glisser(pg, 0.25, -4, 4)
        attendre_giac(pg)
        note([l["x"] for l in lignes(pg)] == ["0", "0.25", "3"] and ligne(pg, "0.25")["fx"] == "4" and ligne(pg, "0.25")["allumee"],
             "les lignes sont les x lâchés, dans l'ordre, le dernier allumé : " + str([(l["x"], l["fx"]) for l in lignes(pg)]))
        note(sum(1 for l in lignes(pg) if l["allumee"]) == 1, "une seule ligne allumée à la fois")
        toucher_ligne(pg, "3")
        note(ligne(pg, "3")["allumee"] and not ligne(pg, "0.25")["allumee"] and "x = 3 :" in mesure(pg),
             "toucher la ligne de 3 y ramène le curseur : le point s'allume dans le repère (« " + mesure(pg).split("|")[1] + " ») et la ligne avec")
        note(ligne(pg, "3")["lecture"] == "x = 3, f(x) = 1/3", "un lecteur d'écran lit la ligne « " + ligne(pg, "3")["lecture"] + " »")
        toucher_ligne(pg, "0")
        note(ligne(pg, "0")["allumee"] and "on ne divise pas par 0" in mesure(pg), "toucher la ligne de 0 ramène le curseur en 0, où le compteur dit « on ne divise pas par 0 »")
        toucher_ligne(pg, "3")
        pg.screenshot(path=str(CAPTURES / "tableau-de-valeurs-2-ligne-touchee.png"), full_page=True)

        # ------------------------------------------------------------------------------------------
        print("2. LA RACINE (boite6, √x, de −1 à 9)")
        pg.goto(ADRESSE + "#boite6"); pg.reload(); pg.wait_for_timeout(2500)   # (le seul changement d'adresse ne rouvre pas l'étape)
        pg.locator("main button", has_text="√x").first.click(); pg.wait_for_timeout(500)
        for geste in ["La course après 1", "Le cube, d'un bout à l'autre", "Une racine qui part de zéro"]:
            pg.get_by_role("button", name=geste).first.click(); pg.wait_for_timeout(700)
        viser(pg.locator("[data-atelier]").last)   # les gestes s'empilent : celui de la racine est le dernier
        note("f(x) = √x" in mesure(pg) and ATELIER.locator("[data-tableau-de-valeurs]").count() == 1, "le geste « Une racine qui part de zéro » montre le portrait de √x, avec son tableau")
        for v in [2, -1, 0.5]: glisser(pg, v, -1, 9)
        attendre_giac(pg)
        racine = {l["x"]: l["fx"] for l in lignes(pg)}
        note(racine.get("2") == "√2", f"√x en 2 s'écrit « {racine.get('2')} », pas 1,41…")
        note(racine.get("0.5") == "√2/2", f"√x en 0,5 s'écrit « {racine.get('0.5')} »")
        note(racine.get("-1") == "—", f"√x en −1 laisse une case vide : « {racine.get('-1')} »")
        note(ATELIER.locator("[data-tableau-de-valeurs] tr[data-x='0.5'] .katex").count() == 1, "la valeur exacte s'écrit en mathématiques à l'écran (KaTeX : une fraction, une racine)")
        toucher_ligne(pg, "2")
        note(ligne(pg, "2")["allumee"] and "x = 2 :" in mesure(pg), "toucher la ligne de 2 y ramène le curseur : « " + mesure(pg).split("|")[1] + " »")
        ATELIER.scroll_into_view_if_needed()
        ATELIER.screenshot(path=str(CAPTURES / "tableau-de-valeurs-3-racine.png"))
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("3. UN ÉCRAN LARGE (1200 × 900)")
        ctx = nav.new_context(viewport={"width": 1200, "height": 900}, device_scale_factor=1, locale="fr-FR")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))
        pg.goto(ADRESSE + "#boite5"); pg.wait_for_timeout(2500)
        viser(pg.locator("[data-atelier]").first)
        for v in [-2, 0.5, 2]: glisser(pg, v, -4, 4)
        attendre_giac(pg)
        # La colonne d'une étape reste étroite sur un ordinateur (≈ 430 px) : le tableau y reste sous le repère,
        # qui garde toute sa largeur.
        atelier, toile, boite = ATELIER.bounding_box(), ATELIER.locator("canvas").bounding_box(), ATELIER.locator("[data-tableau-de-valeurs]").bounding_box()
        note(atelier["width"] < 600 and boite["y"] >= toile["y"] + toile["height"] - 1 and toile["width"] >= atelier["width"] - 2,
             f"dans la colonne d'une étape ({round(atelier['width'])} px), le tableau reste sous le repère, qui garde toute sa largeur")
        note([(l["x"], l["fx"]) for l in lignes(pg)] == [("-2", "−0,5"), ("0.5", "2"), ("2", "0,5")], "les valeurs : " + str([(l["x"], l["fx"]) for l in lignes(pg)]))
        # Un atelier qui a la place (on l'élargit ici à 820 px) : le tableau passe à côté du repère, de sa hauteur.
        ATELIER.evaluate("(a) => { a.style.minWidth = '820px'; }")
        pg.wait_for_timeout(400)
        toile, boite = ATELIER.locator("canvas").bounding_box(), ATELIER.locator("[data-tableau-de-valeurs]").bounding_box()
        note(boite["x"] >= toile["x"] + toile["width"] - 1 and abs(boite["y"] - toile["y"]) < 4 and abs(boite["height"] - toile["height"]) < 6,
             f"dans un atelier de 820 px, le tableau est à côté du repère, de sa hauteur ({round(boite['height'])} px pour {round(toile['height'])})")
        ATELIER.screenshot(path=str(CAPTURES / "tableau-de-valeurs-4-a-cote.png"))
        ctx.close()
        nav.close()
finally:
    arreter_le_serveur(srv)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
