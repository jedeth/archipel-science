# -*- coding: utf-8 -*-
# =============================================================================
# LA VIRGULE QUI GLISSE, ET « UNE FONCTION, DEUX VISAGES » : LE BANC (23/12/2026, PROCHAINE-TRANCHE.md
# parties B et D)
# =============================================================================
# Sur le JEU COMPILÉ, Chrome à la taille d'un téléphone (390 × 844) :
#   1. LA VIRGULE QUI GLISSE (« Ma séance » des puissances, « #seance-4e-puissances ») : un exercice
#      « Écrire en écriture scientifique » montre le nombre en grands chiffres ; on tire la virgule du
#      doigt, un arc par rang franchi, sans exposant écrit ; les flèches du clavier la poussent ; les deux
#      cases « ☐ × 10^☐ » ; la bonne réponse tapée est jugée juste, et la correction s'écrit 4,5 × 10⁴ ;
#   2. « UNE FONCTION, DEUX VISAGES » (boite6, le quatrième geste) : trois points sur x² (−2, 0, 2), puis
#      x³, 1/x et √x : le tableau et la courbe suivent, « — » pour 1/x en 0, √x perd −2 (hors de sa fenêtre).
# AVANT : « npm run build ».   py -3.12 essais/virgule_et_fonctions.py
# Les photos vont dans essais/captures/ (virgule-*.png, deux-visages-*.png), que git ignore.
# =============================================================================
import re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur, ADRESSE

CAPTURES = Path(__file__).resolve().parent / "captures"
bilan = []
def note(ok, quoi):
    bilan.append(ok)
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

def en_latex(pg, selecteur):
    """Le texte d'un bloc, chaque formule KaTeX remise en LaTeX."""
    return pg.evaluate("""(s) => { const e = document.querySelector(s); if (!e) return '';
      const c = e.cloneNode(true); c.querySelectorAll('.katex').forEach((k) => { const a = k.querySelector('annotation'); k.replaceWith(document.createTextNode(a ? a.textContent : k.textContent)); });
      return c.textContent.replace(/\\s+/g, ' ').trim(); }""", selecteur)

def taper(pg, texte):
    for signe in texte:
        nom = {",": "virgule", "-": "moins"}.get(signe, signe)
        pg.locator(".seance .pave").get_by_role("button", name=nom, exact=True).click()
        pg.wait_for_timeout(60)

srv = lancer_le_serveur()
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, locale="fr-FR")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)[:300]))

        # ------------------------------------------------------------------------------------------
        print("1. LA VIRGULE QUI GLISSE")
        trouve = False
        for essai in range(80):
            pg.goto(ADRESSE + "#seance-4e-puissances"); pg.reload()
            pg.wait_for_selector(".seance .gabarit", timeout=30000)
            if pg.locator("[data-virgule-qui-glisse]").count() == 1: trouve = True; break
        note(trouve, f"un exercice d'écriture scientifique a sa virgule qui glisse (après {essai + 1} séance(s) ouverte(s))")
        enonce = en_latex(pg, ".seance .enonce")
        print("    énoncé :", enonce)
        v = pg.locator("[data-virgule-qui-glisse]")
        chiffres = "".join(v.locator(".chiffre").all_inner_texts())
        depart = int(v.get_attribute("data-place"))
        note(int(v.get_attribute("data-rangs")) == 0 and v.locator(".arcs path").count() == 0 and "10" not in v.inner_text().replace(chiffres, ""),
             f"au départ : les chiffres « {chiffres} », la virgule à sa place, aucun arc, aucun exposant écrit")
        pg.screenshot(path=str(CAPTURES / "virgule-1-depart.png"))
        # La bonne place : juste après le premier chiffre non nul.
        but = next(i for i, c in enumerate(chiffres) if c != "0") + 1
        boite = v.locator(".chiffres").bounding_box()
        largeur = boite["width"] / len(chiffres)
        pg.mouse.move(boite["x"] + depart * largeur, boite["y"] + boite["height"] / 2)
        pg.mouse.down()
        for k in range(1, 7):
            pg.mouse.move(boite["x"] + (depart + (but - depart) * k / 6) * largeur, boite["y"] + boite["height"] / 2); pg.wait_for_timeout(40)
        pg.mouse.up(); pg.wait_for_timeout(200)
        rangs, sens = int(v.get_attribute("data-rangs")), v.get_attribute("data-sens")
        note(int(v.get_attribute("data-place")) == but and rangs == abs(but - depart) and v.locator(".arcs path").count() == rangs,
             f"au doigt, la virgule glisse après le premier chiffre non nul : {rangs} rang(s) vers la {sens}, autant d'arcs")
        lecture = v.locator(".virgule").get_attribute("aria-valuetext")
        note(f"{rangs} rang" in lecture and "10" not in lecture.split(":")[1], f"un lecteur d'écran lit « {lecture} » (le chemin, pas l'exposant)")
        pg.screenshot(path=str(CAPTURES / "virgule-2-glissee.png"))
        v.locator(".virgule").focus()
        pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)
        note(int(v.get_attribute("data-place")) == min(len(chiffres), but + 2), "au clavier, les flèches la poussent (deux rangs à droite)")
        # (Au bout du nombre, la virgule s'arrête : on la ramène d'autant qu'elle a avancé.)
        for _ in range(int(v.get_attribute("data-place")) - but): pg.keyboard.press("ArrowLeft")
        pg.wait_for_timeout(150)
        note(int(v.get_attribute("data-place")) == but and v.locator(".arcs path").count() == rangs, "et la ramènent : les arcs suivent")
        # La réponse : la mantisse lue sur la virgule glissée, l'exposant d'après les rangs et le sens.
        mantisse = chiffres[but - 1] + ("," + chiffres[but:].rstrip("0") if chiffres[but:].rstrip("0") else "")
        k = int(re.search(r"10\^\{(-?\d+)\}", enonce).group(1)) if "times 10^" in enonce else 0
        exposant = k + (rangs if sens == "gauche" else -rangs)
        note(pg.locator(".seance [data-case-exposant]").count() == 1 and "× 10" in pg.locator(".seance .cases").inner_text(), "les deux cases « ☐ × 10^☐ », celle de l'exposant relevée")
        champs = pg.locator(".seance math-field")
        champs.nth(0).tap(); pg.wait_for_timeout(200); taper(pg, mantisse)
        champs.nth(1).tap(); pg.wait_for_timeout(200); taper(pg, str(exposant))
        pg.locator(".seance button:not([disabled])", has_text="Valider").first.click()
        pg.wait_for_selector(".seance .verdict", timeout=60000)
        note(pg.locator(".seance .verdict.bon").count() == 1, f"la bonne réponse, {mantisse} × 10^{exposant}, est jugée juste")
        pg.screenshot(path=str(CAPTURES / "virgule-3-juste.png"))
        # Une réponse fausse, pour voir la correction écrite en décimal (jamais en fraction).
        pg.wait_for_timeout(900)
        pg.locator(".seance .reponse > button.bouton-principal").click(); pg.wait_for_timeout(500)

        # ------------------------------------------------------------------------------------------
        print("2. « UNE FONCTION, DEUX VISAGES » (boite6)")
        pg.goto(ADRESSE + "#boite6"); pg.reload(); pg.wait_for_timeout(2500)
        pg.locator("main button", has_text="√x").first.click(); pg.wait_for_timeout(500)
        for geste in ["La course après 1", "Le cube, d'un bout à l'autre", "Une racine qui part de zéro", "Une fonction, deux visages"]:
            pg.get_by_role("button", name=geste).first.click(); pg.wait_for_timeout(700)
        atelier = pg.locator("[data-atelier]").last
        mesure = lambda: atelier.get_attribute("data-mesure") or ""
        note("f(x) = x²" in mesure() and atelier.locator(".reglage button").count() == 4, "le quatrième geste : la courbe de x², et le choix de la fonction (x², x³, 1/x, √x)")
        def glisser(valeur, de, a):
            boite = atelier.locator("canvas").bounding_box(); echelle = boite["width"] / 320
            px, py = (int(c) for c in atelier.get_attribute("data-position").split(","))
            cible = 40 + (valeur - de) / (a - de) * 260
            pg.mouse.move(boite["x"] + px * echelle, boite["y"] + py * echelle); pg.mouse.down()
            for k in range(1, 9): pg.mouse.move(boite["x"] + (px + (cible - px) * k / 8) * echelle, boite["y"] + 252 * echelle); pg.wait_for_timeout(30)
            pg.mouse.up(); pg.wait_for_timeout(250)
        def lignes():
            pg.wait_for_function("(a) => ![...a.querySelectorAll('[data-tableau-de-valeurs] tr[data-x]')].some((t) => t.dataset.fx === '…')", arg=atelier.element_handle(), timeout=40000)
            return [(t.get_attribute("data-x"), t.get_attribute("data-fx")) for t in atelier.locator("[data-tableau-de-valeurs] tr[data-x]").all()]
        def choisir(nom):
            atelier.locator(".reglage button", has_text=nom).click(); pg.wait_for_timeout(600)
        for x in [-2, 0, 2]: glisser(x, -3, 3)
        note(lignes() == [("-2", "4"), ("0", "0"), ("2", "4")], f"trois points sur x² : {lignes()}")
        atelier.scroll_into_view_if_needed(); atelier.screenshot(path=str(CAPTURES / "deux-visages-1-carre.png"))
        choisir("x³")
        note(lignes() == [("-2", "−8"), ("0", "0"), ("2", "8")] and "f(x) = x³" in mesure(), f"x³ : le tableau se recalcule, la courbe suit : {lignes()}")
        atelier.screenshot(path=str(CAPTURES / "deux-visages-2-cube.png"))
        choisir("1/x")
        note(lignes() == [("-2", "−0,5"), ("0", "—"), ("2", "0,5")] and "f(x) = 1/x" in mesure(), f"1/x : « — » pour 0, on ne divise pas par 0 : {lignes()}")
        atelier.screenshot(path=str(CAPTURES / "deux-visages-3-inverse.png"))
        choisir("√x")
        note(lignes() == [("0", "0"), ("2", "√2")], f"√x : −2 sort de la fenêtre (de −1 à 9), 2 donne √2 : {lignes()}")
        ctx.close(); nav.close()
finally:
    arreter_le_serveur(srv)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
