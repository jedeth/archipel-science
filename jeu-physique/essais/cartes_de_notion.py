# -*- coding: utf-8 -*-
# =============================================================================
# LES CARTES DE NOTION : LE BANC (26/12/2026, V3, première tranche)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. zoe (2nde), sans « en préparation » : aucune carte, aucune section « À lire », la silhouette ne s'ouvre pas ;
#   2. une carte VALIDÉE (le fichier servi est modifié au vol, rien n'est validé dans le dépôt) : elle, et elle
#      seule, se voit, sans la mention « en relecture » ;
#   3. zoe, à qui le parent montre les étapes en préparation : « À lire » en deux gestes depuis « Aujourd'hui »,
#      la silhouette touchée ouvre la carte, refermée elle est grise ; un seul fait au serveur, même relue ;
#      la révision ne la propose pas ; la fiche de l'île la montre aussi ;
#   4. HORS LIGNE : une carte s'ouvre et se lit sans réseau ; le fait part au retour ;
#   5. l'APERÇU du parent : les cartes se voient, rien ne s'écrit ;
#   6. le PARENT qui joue pour lui : il ouvre, lit, retrouve en gris ; « Tout effacer » efface les lues ;
#   7. les 26 cartes, recto et verso, à 390 et 360 px : rien ne déborde, KaTeX n'écrit rien en rouge.
# Aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/cartes_de_notion.py            (tout, l'un après l'autre)
#   py -3.12 essais/cartes_de_notion.py enfant     (1 à 4) ; « parent » (5 et 6) ; « rendu » (7) : ils ne
#                                                  dépendent pas l'un de l'autre et se lancent en même temps
# Les photos vont dans essais/captures/ (carte-de-notion-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PARTIES = sys.argv[1:] or ["enfant", "parent", "rendu"]
PORT = {"enfant": "4197", "parent": "4198", "rendu": "4199"}[PARTIES[0]]
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="cartes-de-notion-")
SOURCES = json.loads((ESSAIS.parent / "outils/ocean/sources/cartes-de-notion-seconde-2026.json").read_text(encoding="utf-8"))["cartes"]
SILHOUETTE = "ensemble-de-definition"   # au bout de la rangée de zero8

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

# Le réglage du parent s'écrit dans la progression de l'élève : il lui en faut une.
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
with open(os.path.join(DATA, "progression", "zoe.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 2, "modifieLe": "2026-12-20T10:00:00.000Z", "serie": 0, "competences": {}, "historique": [], "sessions": [], "niveauxOuverts": [1], "validees": {}}, f)

serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()
CAPTURES.mkdir(exist_ok=True)

try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        TEL = dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par = nav.new_context(**TEL, reduced_motion="reduce")
        assert par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"}).ok

        def page_de(ctx, nom):
            pg = ctx.new_page()
            pg.set_default_timeout(8000); pg.set_default_navigation_timeout(25000)
            pg.on("pageerror", lambda e: erreurs.append(f"{nom} : {str(e)[:300]}"))
            return pg

        def zoe(**plus):
            ctx = nav.new_context(**TEL, **plus)
            code = par.request.post(ICI + "/api/parent/codes/zoe").json()["code"]
            r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": "zoe", "motDePasse": "zoe12345"}).json()
            if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok
            return ctx, page_de(ctx, "zoe")

        def faits_lus():
            faits = par.request.get(ICI + "/api/parent/journal/zoe").json()["faits"]
            return [f["sur"] for f in faits if f["fait"] == "carte-lue"]

        def ouvrir(pg, adresse):
            pg.goto("about:blank"); pg.goto(ICI + adresse); pg.wait_for_timeout(1200)
            oui = pg.get_by_text("Oui, c'est le mien")
            if oui.count(): oui.first.click(); pg.wait_for_timeout(600)

        ALBUM = "/jeu-physique/?retour=/#mon-album"
        def album(pg, adresse=ALBUM):
            ouvrir(pg, adresse); pg.wait_for_selector("h1:has-text('Mon album')"); pg.wait_for_timeout(500)
        local = lambda pg: pg.evaluate("Object.values(localStorage).filter(v => v.includes('carte-lue')).length")
        fermer = lambda pg: (pg.locator("dialog[open] .fermer").click(), pg.wait_for_timeout(300))
        deborde = lambda pg: pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")

        if "enfant" in PARTIES:
            # Un fait de départ : zero8 traversée, déposée par le compte d'essai lui-même.
            ctx, pg = zoe()
            r = ctx.request.post(ICI + "/api/journal", headers={"X-Journal-Compte": "zoe"}, data={"depuis": 0, "faits": [
                {"id": "essai-1", "quand": "2026-12-20T10:00:00.000Z", "qui": "zoe", "appareil": "essai", "fait": "etape-traversee", "sur": "zero8"}]})
            assert r.ok, r.text()

            print("1. UNE ENFANT, SANS « EN PRÉPARATION »")
            album(pg)
            note(pg.locator(f'[data-talon="{SILHOUETTE}"]').count() == 1, "la silhouette est au bout de la rangée")
            note(pg.locator("[data-a-lire], [data-lue], .a-lire, .vers-a-lire").count() == 0, "aucune carte à toucher, aucune section « À lire »")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-1-silhouette-muette.png"), full_page=True)
            ctx.close()

            print("2. UNE CARTE VALIDÉE (au vol)")
            ctx, pg = zoe(service_workers="block")
            change = []
            def valider(route):
                rep = route.fetch(); corps = rep.text()
                neuf = re.sub(r'(notion:.' + SILHOUETTE + r'.,ileProposee(?:(?!notion:).)*?validee:)!1', r'\1!0', corps, flags=re.S)
                if neuf != corps: change.append(route.request.url)
                route.fulfill(response=rep, body=neuf)
            pg.route("**/*.js", valider)
            album(pg)
            note(len(change) == 1, "le fichier servi porte une carte validée")
            note(pg.locator("[data-a-lire]").evaluate_all("l => [...new Set(l.map(e => e.dataset.aLire))]") == [SILHOUETTE], "l'enfant voit cette carte, et elle seule")
            pg.locator(f'.talon-de-bout [data-a-lire="{SILHOUETTE}"]').click(); pg.wait_for_timeout(400)
            note(pg.locator("dialog[open] .relecture").count() == 0, "sans la mention « en relecture »")
            ctx.close()   # sans refermer la carte : rien n'est noté
            note(faits_lus() == [], "la carte n'a pas été refermée : rien au journal")

            print("3. LE PARENT MONTRE LES ÉTAPES EN PRÉPARATION")
            assert par.request.post(ICI + "/api/parent/en-preparation/zoe", data={"montrerEnPreparation": True}).ok
            ctx, pg = zoe()
            ouvrir(pg, "/jeu-physique/?retour=/")
            pg.get_by_text("Mon album").first.click(); pg.wait_for_timeout(700)
            note(pg.locator(".vers-a-lire").is_visible(), "premier geste, « Mon album » : le bouton « " + pg.locator(".vers-a-lire").inner_text() + " »")
            pg.locator(".vers-a-lire").click(); pg.wait_for_timeout(400)
            note(pg.locator(".a-lire li button").count() == 26 and pg.locator(".a-lire h2").evaluate("e => { const y = e.getBoundingClientRect().top; return y >= 0 && y < innerHeight }"), "deuxième geste : la section « À lire », 26 cartes")
            note(not deborde(pg), "l'album ne déborde pas")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-4-a-lire.png"))
            sil = pg.locator(f'.talon-de-bout [data-a-lire="{SILHOUETTE}"]')
            sil.scroll_into_view_if_needed(); pg.screenshot(path=str(CAPTURES / "carte-de-notion-1-silhouette.png"))
            sil.click(); pg.wait_for_timeout(900)
            note(pg.evaluate("""() => { const c = document.querySelector('dialog[open] .cadre-de-la-formule').getBoundingClientRect();
                return [...document.querySelectorAll('dialog[open] .katex-html .base')].every((e) => { const b = e.getBoundingClientRect(); return b.left >= c.left && b.right <= c.right; }) }"""), "sa formule tient dans son cadre, dès la première ouverture (les polices arrivent après)")
            note(pg.locator("dialog[open] [data-etat='a-lire']").count() == 1 and pg.locator("dialog[open] .relecture").is_visible(), "la silhouette touchée ouvre la carte, « en relecture »")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-2-ouverte.png"))
            fermer(pg)
            note(pg.locator(f'.pose[data-lue="{SILHOUETTE}"] [data-etat="lue"]').count() == 1 and pg.locator(f'[data-talon="{SILHOUETTE}"]').count() == 0, "refermée, la carte grise a pris la place de la silhouette")
            note("1 carte lue" in pg.locator(".lues-en-tout").inner_text() and "gagné 1 carte" in " ".join(pg.locator(".bilan").first.inner_text().split()), "elle se compte à part")
            pg.locator(f'.pose[data-lue="{SILHOUETTE}"]').scroll_into_view_if_needed()
            pg.wait_for_timeout(300); pg.screenshot(path=str(CAPTURES / "carte-de-notion-3-grise.png"))
            pg.locator(f'.pose[data-lue="{SILHOUETTE}"] button').click(); pg.wait_for_timeout(300); fermer(pg)
            note(attendre(lambda: faits_lus() == [SILHOUETTE]), f"un seul fait au serveur, même relue ({faits_lus()})")
            note(sil.count() == 0 and pg.locator(".a-lire li button").count() == 25, "elle a quitté « À lire »")
            pg.locator('.a-lire [data-a-lire="grandissement"]').click(); pg.wait_for_timeout(300); fermer(pg)
            note(pg.locator('.lues [data-lue="grandissement"]').count() == 1, "une île sans rien de gagné entre dans l'album avec sa carte lue")
            ouvrir(pg, "/jeu-physique/?retour=/#ocean-ile-zero"); pg.wait_for_timeout(1200)
            note(pg.locator(f'.fiche [data-lue="{SILHOUETTE}"]').count() == 1, "la fiche de l'île montre aussi la carte grise")
            ouvrir(pg, "/jeu-physique/?retour=/#reviser")
            titre = next(c["titre"] for c in SOURCES if c["notion"] == SILHOUETTE)
            note(titre not in pg.locator("body").inner_text(), "la révision ne la propose pas")

            print("4. HORS LIGNE")
            album(pg)
            note(attendre(lambda: pg.evaluate("!!navigator.serviceWorker.controller"), 40), "la copie hors ligne est prête")
            pg.wait_for_timeout(1500); ctx.set_offline(True)
            album(pg)
            pg.locator('.a-lire [data-a-lire="barycentre"]').click(); pg.wait_for_timeout(400)
            note(pg.locator("dialog[open] .katex").count() > 0, "sans réseau, la carte s'ouvre, formule comprise")
            fermer(pg)
            note(pg.locator('[data-lue="barycentre"]').count() == 1 and "barycentre" not in faits_lus(), "lue sur l'appareil, pas encore au serveur")
            ctx.set_offline(False); album(pg)
            note(attendre(lambda: sorted(faits_lus()) == sorted([SILHOUETTE, "grandissement", "barycentre"]), 40), f"au retour du réseau, le fait part ({faits_lus()})")
            ctx.close()

        if "parent" in PARTIES:
            print("5. L'APERÇU DU PARENT")
            assert par.request.post(ICI + "/api/parent/en-preparation/zoe", data={"montrerEnPreparation": True}).ok
            pg = page_de(par, "aperçu"); avant = faits_lus()
            album(pg, "/jeu-physique/?retour=/apercu/zoe/#mon-album")
            note(pg.locator(".a-lire li button").count() > 0, "le réglage de l'enfant vaut aussi dans l'aperçu")
            pg.locator('.a-lire li button').first.click(); pg.wait_for_timeout(300); fermer(pg); pg.wait_for_timeout(1500)
            note(faits_lus() == avant and local(pg) == 0, "rien ne s'écrit, ni au serveur ni sur l'appareil")

            print("6. LE PARENT QUI JOUE POUR LUI")
            album(pg)
            note(pg.locator(".a-lire li button").count() == 26, "il voit les 26 cartes")
            pg.locator('.a-lire [data-a-lire="produit-cartesien"]').click(); pg.wait_for_timeout(400)
            note(pg.locator("dialog[open] .relecture").is_visible(), "« en relecture »")
            fermer(pg)
            note(pg.locator('[data-lue="produit-cartesien"]').count() == 1, "il la retrouve en gris")
            album(pg)
            note(pg.locator('[data-lue="produit-cartesien"]').count() == 1, "encore là après un rechargement")
            ouvrir(pg, "/jeu-physique/?retour=/#liste")
            pg.get_by_role("button", name="Effacer le parcours").click(); pg.get_by_role("button", name="Oui, effacer").click(); pg.wait_for_timeout(400)
            album(pg)
            note(pg.locator("[data-lue]").count() == 0 and pg.locator(".a-lire li button").count() == 26, "« Tout effacer » efface les cartes lues")

        if "rendu" in PARTIES:
            pg = page_de(par, "parent")
            print("7. LES 26 CARTES, RECTO ET VERSO")
            for largeur in (390, 360):
                pg.set_viewport_size({"width": largeur, "height": 844}); album(pg)
                fautes, corps = [], {}
                for c in SOURCES:
                    cle = c["notion"]
                    pg.locator(f'[data-a-lire="{cle}"], [data-lue="{cle}"]').first.evaluate("e => (e.matches('button') ? e : e.querySelector('button')).click()")
                    pg.wait_for_timeout(120)
                    for face in ("recto", "verso"):
                        if face == "verso":
                            pg.locator("dialog[open]").get_by_role("button", name=re.compile("retourner|verso", re.I)).first.click(); pg.wait_for_timeout(200)
                        m = pg.evaluate("""() => { const d = document.querySelector('dialog[open]');
                          const hors = (e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
                          const v = d.querySelector('.dos');
                          return { cote: d.scrollWidth > d.clientWidth + 1, rouge: d.querySelectorAll('.katex-error').length,
                                   recto: [...d.querySelectorAll('.cadre-de-la-formule')].some((c) => { const r = c.getBoundingClientRect();
                                     return r.width > 0 && [...c.querySelectorAll('.katex-html .base, .inconnue')].some((e) => { const b = e.getBoundingClientRect(); return b.left < r.left || b.right > r.right || b.top < r.top || b.bottom > r.bottom; }); }), verso: v ? hors(v) || [...v.querySelectorAll('.katex-html .base')].some((e) => { const b = e.getBoundingClientRect(), r = v.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1; }) : 'pas de verso',
                                   corps: d.querySelector('.cadre-de-la-formule')?.style.getPropertyValue('--corps-de-la-formule') } }""")
                        corps[cle] = int(m["corps"] or 0)
                        if m["cote"] or m["rouge"] or m["recto"] or m["verso"]: fautes.append((cle, face, m))
                        if largeur == 390 and cle in ("faux-positifs-sensibilite", "classes-et-frequences-cumulees", "produit-cartesien", "equation-quotient", "longueur-d-une-courbe"):
                            pg.screenshot(path=str(CAPTURES / f"carte-de-notion-7-{cle}-{face}.png"))
                    fermer(pg)
                note(not fautes, f"{largeur} px : aucun débordement, aucune formule en rouge {fautes[:3]}")
                print("       la formule la plus petite du recto :", sorted(corps.items(), key=lambda x: x[1])[:3])
        note(erreurs == [], f"aucune erreur dans la page {erreurs[:3]}")
        nav.close()
finally:
    serveur.terminate(); serveur.wait(10)
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{sum(bilan)} vérifications sur {len(bilan)}.")
sys.exit(0 if all(bilan) else 1)
