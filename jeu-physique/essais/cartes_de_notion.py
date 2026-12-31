# -*- coding: utf-8 -*-
# =============================================================================
# LES CARTES DE NOTION : LE BANC (26/12/2026 ; tout le lycée et les dessins, 31/12/2026)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. zoe (2nde), sans aucun réglage : « À lire » en deux gestes, 26 cartes, aucune « en relecture » ;
#      « Plus loin que ma classe » repliée, puis ouverte (première, terminale) ; la silhouette touchée ouvre la
#      carte, son DESSIN en couleurs ; refermée elle est grise, dessin compris ; un seul fait au serveur, même
#      relue ; la révision ne la propose pas ; la fiche de l'île la montre aussi ; leo (4e) : tout est plus loin ;
#   2. une carte EN RELECTURE (le fichier servi est modifié au vol : dans le dépôt, toutes sont validées) :
#      l'enfant ne la voit pas, le parent la voit avec sa mention ;
#   3. HORS LIGNE : une carte s'ouvre et se lit sans réseau, DESSIN compris ; le fait part au retour ;
#   4. tom (Tle) : 169 cartes à lire (47 de maths, 6 de maths expertes, 80 de physique, 36 de chimie) ;
#   5. l'APERÇU du parent : les cartes se voient, rien ne s'écrit ;
#   6. le PARENT qui joue pour lui : il voit toutes les cartes, lit, retrouve en gris ; « Tout effacer » ;
#   7. TOUTES les cartes, recto et verso : rien ne déborde, KaTeX n'écrit rien en rouge, le dessin est là et
#      tient dans son cadre, aucun bouton mort ; puis la carte lue, en gris.
# Aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/cartes_de_notion.py              (tout, l'un après l'autre : une dizaine de minutes)
#   py -3.12 essais/cartes_de_notion.py enfant       (1 à 3) ; « terminale » (4) ; « parent » (5 et 6) ;
#                                                    « rendu » (7, à 390 px) ; « rendu360 » (7, à 360 px) :
#                                                    ils ne dépendent pas l'un de l'autre et se lancent en même temps
# Les photos vont dans essais/captures/ (carte-de-notion-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PARTIES = sys.argv[1:] or ["enfant", "terminale", "parent", "rendu", "rendu360"]
PORT = {"enfant": "4197", "parent": "4198", "rendu": "4199", "terminale": "4196", "rendu360": "4195"}[PARTIES[0]]
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="cartes-de-notion-")
# Les cartes, lot par lot, lues dans les sources : le banc ne recopie aucun compte.
SOURCES_DU_LOT = {f.stem[len("cartes-de-notion-"):]: json.loads(f.read_text(encoding="utf-8"))["cartes"]
                  for f in sorted((ESSAIS.parent / "outils/ocean/sources").glob("cartes-de-notion-*.json"))}
SOURCES = [c for cartes in SOURCES_DU_LOT.values() for c in cartes]
du_lot = lambda *debuts: sorted(c["notion"] for lot, cartes in SOURCES_DU_LOT.items() if lot.startswith(debuts) for c in cartes)
SECONDE, PREMIERE, TERMINALE = du_lot("seconde-"), du_lot("premiere-"), du_lot("terminale-", "maths-expertes-")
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

ENV = dict(os.environ, COMPTES_EN_PLUS=json.dumps([{"identifiant": "tom", "motDePasse": "tom12345", "classe": "Tle"}, {"identifiant": "lili", "motDePasse": "lili12345", "classe": "CE2"}, {"identifiant": "noa", "motDePasse": "noa12345", "classe": "5e"}]))
serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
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

        def eleve(nom, **plus):
            ctx = nav.new_context(**TEL, **plus)
            code = par.request.post(ICI + "/api/parent/codes/" + nom).json()["code"]
            r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": nom, "motDePasse": nom + "12345"}).json()
            if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok
            return ctx, page_de(ctx, nom)
        zoe = lambda **plus: eleve("zoe", **plus)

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

        # Ce que « À lire » montre : les cartes de la classe (hors de la partie repliée), puis « Plus loin », classe par classe.
        de_la_classe = lambda pg: pg.locator(".a-lire > .ile-a-lire [data-a-lire]").evaluate_all("l => l.map(e => e.dataset.aLire).sort()")
        plus_loin = lambda pg: pg.locator("[data-classe-plus-loin]").evaluate_all("l => l.map(e => [e.dataset.classePlusLoin, e.querySelectorAll('[data-a-lire]').length])")
        # Le dessin d'une carte ouverte : là, à sa place, dans son cadre, et sans bouton visible.
        DESSIN = """() => { const d = document.querySelector('dialog[open]'); const c = d.querySelector('.dessin-de-notion:not(.en-attente)');
          if (!c) return null;
          const s = c.querySelector('svg'), r = c.getBoundingClientRect(), b = s.getBoundingClientRect(), f = d.getBoundingClientRect();
          return { cle: c.dataset.dessinDeNotion, large: Math.round(b.width), haut: Math.round(b.height), filtre: getComputedStyle(c).filter,
                   hors: b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1 || r.left < f.left - 1 || r.right > f.right + 1 || r.right > innerWidth + 1,
                   boutons: [...s.querySelectorAll('[data-choix]')].filter((e) => getComputedStyle(e).display !== 'none').length,
                   caches: s.querySelectorAll('[data-choix]').length,
                   // un mot du dessin qui sort de son cadre (le dessin est rogné à 320 × 200)
                   mots: [...s.querySelectorAll('text')].filter((t) => !t.closest('[data-choix]')).filter((t) => { const m = t.getBoundingClientRect(); return m.width > 0 && (m.left < b.left - 1 || m.right > b.right + 1 || m.top < b.top - 1 || m.bottom > b.bottom + 1); }).map((t) => t.textContent),
                   textes: [...s.querySelectorAll('text')].map((t) => t.textContent),
                   peint: [...s.querySelectorAll('[fill^="url("], [style*="url("]')].every((e) => { const m = /url\\(["']?#([^)"']+)/.exec((e.getAttribute('fill') || '') + ' ' + (e.getAttribute('style') || '')); return !m || !!s.querySelector('#' + CSS.escape(m[1])); }) } }"""

        if "enfant" in PARTIES:
            # Un fait de départ : zero8 traversée, déposée par le compte d'essai lui-même.
            ctx, pg = zoe()
            r = ctx.request.post(ICI + "/api/journal", headers={"X-Journal-Compte": "zoe"}, data={"depuis": 0, "faits": [
                {"id": "essai-1", "quand": "2026-12-20T10:00:00.000Z", "qui": "zoe", "appareil": "essai", "fait": "etape-traversee", "sur": "zero8"}]})
            assert r.ok, r.text()

            print("1. UNE ENFANT DE SECONDE, SANS AUCUN RÉGLAGE")
            ouvrir(pg, "/jeu-physique/?retour=/")
            pg.get_by_text("Mon album").first.click(); pg.wait_for_timeout(700)
            note(pg.locator(".vers-a-lire").is_visible(), "premier geste, « Mon album » : le bouton « " + pg.locator(".vers-a-lire").inner_text() + " »")
            pg.locator(".vers-a-lire").click(); pg.wait_for_timeout(400)
            note(de_la_classe(pg) == SECONDE and len(SECONDE) == 26 and pg.locator(".a-lire h2").evaluate("e => { const y = e.getBoundingClientRect().top; return y >= 0 && y < innerHeight }"), f"deuxième geste : la section « À lire », {len(de_la_classe(pg))} cartes, celles de seconde")
            note(pg.locator(".en-relecture").count() == 0, "aucune mention « en relecture »")
            replie = pg.locator("details[data-plus-loin]")
            note(replie.count() == 1 and not replie.evaluate("e => e.open") and not replie.locator("[data-a-lire]").first.is_visible(), "« Plus loin que ma classe » est là, repliée : « " + " ".join(replie.locator("summary").inner_text().split()) + " »")
            note(not deborde(pg), "l'album ne déborde pas")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-a-lire-seconde.png"))
            replie.locator("summary").click(); pg.wait_for_timeout(300)
            note(plus_loin(pg) == [["1re", len(PREMIERE)], ["Tle", len(TERMINALE)]] and replie.locator("[data-a-lire]").first.is_visible(), f"ouverte : par classe puis par île {plus_loin(pg)}")
            note(pg.locator("[data-classe-plus-loin] h3").all_inner_texts() == ["Première", "Terminale"] and not deborde(pg), "« Première », « Terminale », sans déborder")
            replie.scroll_into_view_if_needed(); pg.evaluate("document.querySelector('details[data-plus-loin]').scrollIntoView({ block: 'start' }); scrollBy(0, -120)"); pg.wait_for_timeout(200)
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-a-lire-seconde-plus-loin.png"))
            replie.locator("summary").click()
            sil = pg.locator(f'.talon-de-bout [data-a-lire="{SILHOUETTE}"]')
            sil.scroll_into_view_if_needed(); pg.screenshot(path=str(CAPTURES / "carte-de-notion-1-silhouette.png"))
            sil.click(); pg.wait_for_selector("dialog[open] .dessin-de-notion svg"); pg.wait_for_timeout(500)
            d = pg.evaluate(DESSIN)
            note(pg.locator("dialog[open] [data-etat='a-lire']").count() == 1 and pg.locator("dialog[open] .relecture").count() == 0, "la silhouette touchée ouvre la carte, sans « en relecture »")
            note(d and d["cle"] == SILHOUETTE and d["filtre"] == "none" and not d["hors"] and d["peint"] and d["large"] > 200, f"son dessin est au recto, en couleurs, dans son cadre ({d and (d['large'], d['haut'])})")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-2-ouverte.png"))
            fermer(pg)
            note(pg.locator(f'.pose[data-lue="{SILHOUETTE}"] [data-etat="lue"]').count() == 1 and pg.locator(f'[data-talon="{SILHOUETTE}"]').count() == 0, "refermée, la carte grise a pris la place de la silhouette")
            pg.wait_for_selector(f'.pose[data-lue="{SILHOUETTE}"] .dessin-de-notion svg')
            note(pg.locator(f'.pose[data-lue="{SILHOUETTE}"] .dessin-de-notion').evaluate("e => getComputedStyle(e).filter") == "grayscale(1)", "son dessin est gris aussi")
            note("1 carte lue" in pg.locator(".lues-en-tout").inner_text() and "gagné 1 carte" in " ".join(pg.locator(".bilan").first.inner_text().split()), "elle se compte à part")
            pg.locator(f'.pose[data-lue="{SILHOUETTE}"]').scroll_into_view_if_needed()
            pg.wait_for_timeout(300); pg.screenshot(path=str(CAPTURES / "carte-de-notion-3-grise.png"))
            pg.locator(f'.pose[data-lue="{SILHOUETTE}"] button').click(); pg.wait_for_timeout(400)
            d = pg.evaluate(DESSIN)
            note(d and d["filtre"] == "grayscale(1)" and d["peint"], "rouverte, elle est grise en grand, et son dessin reste entier (deux poses du même dessin sur la page)")
            fermer(pg)
            note(attendre(lambda: faits_lus() == [SILHOUETTE]), f"un seul fait au serveur, même relue ({faits_lus()})")
            note(sil.count() == 0 and len(de_la_classe(pg)) == 25, "elle a quitté « À lire »")
            pg.locator('.a-lire [data-a-lire="grandissement"]').click(); pg.wait_for_timeout(300); fermer(pg)
            note(pg.locator('.lues [data-lue="grandissement"]').count() == 1, "une île sans rien de gagné entre dans l'album avec sa carte lue")
            ouvrir(pg, "/jeu-physique/?retour=/#ocean-ile-zero"); pg.wait_for_timeout(1200)
            note(pg.locator(f'.fiche [data-lue="{SILHOUETTE}"]').count() == 1, "la fiche de l'île montre aussi la carte grise")
            ouvrir(pg, "/jeu-physique/?retour=/#reviser")
            titre = next(c["titre"] for c in SOURCES if c["notion"] == SILHOUETTE)
            note(titre not in pg.locator("body").inner_text(), "la révision ne la propose pas")
            ctx.close()
            ctx, pg = eleve("leo")
            album(pg)
            note(de_la_classe(pg) == [] and pg.locator(".vers-a-lire").count() == 0 and plus_loin(pg) == [["2de", len(SECONDE)], ["1re", len(PREMIERE)], ["Tle", len(TERMINALE)]], f"leo (4e) : rien à lire de sa classe, tout le lycée plus loin {plus_loin(pg)}")
            note(not pg.locator("details[data-plus-loin]").evaluate("e => e.open") and not deborde(pg), "repliée, sans déborder")
            pg.locator("details[data-plus-loin]").scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            pg.screenshot(path=str(CAPTURES / "plus-loin-4e.png"))
            ctx.close()
            # (31/12/2026) « Plus loin que ma classe » ne s'ouvre qu'à partir de la 4e : la règle porte sur la classe.
            for nom, classe in (("lili", "CE2"), ("pia", "6e"), ("noa", "5e")):
                ctx, pg = eleve(nom)
                album(pg)
                note(pg.locator("details[data-plus-loin]").count() == 0 and plus_loin(pg) == [] and de_la_classe(pg) == [] and "Plus loin que ma classe" not in pg.locator("body").inner_text() and not deborde(pg), f"{nom} ({classe}) : pas de « Plus loin que ma classe », rien du lycée dans son album")
                if nom == "lili": pg.screenshot(path=str(CAPTURES / "plus-loin-ce2.png"), full_page=True)
                ctx.close()

            print("2. UNE CARTE EN RELECTURE (au vol)")
            EN_RELECTURE = "barycentre"
            change = []
            def remettre_en_relecture(route):
                rep = route.fetch(); corps = rep.text()
                neuf = re.sub(r'(notion:.' + EN_RELECTURE + r'.,ileProposee(?:(?!notion:).)*?validee:)!0', r'\1!1', corps, flags=re.S)
                if neuf != corps: change.append(route.request.url)
                route.fulfill(response=rep, body=neuf)
            ctx, pg = eleve("lou", service_workers="block")
            pg.route("**/*.js", remettre_en_relecture)
            album(pg)
            note(len(change) == 1, "le fichier servi porte une carte qui n'est pas validée")
            note(de_la_classe(pg) == [c for c in SECONDE if c != EN_RELECTURE] and pg.locator(f'[data-a-lire="{EN_RELECTURE}"]').count() == 0, "l'enfant voit les 25 autres, pas elle")
            ctx.close()
            ctx = nav.new_context(**TEL, service_workers="block")
            assert ctx.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"}).ok
            pg = page_de(ctx, "parent, carte en relecture"); pg.route("**/*.js", remettre_en_relecture)
            album(pg)
            note(pg.locator(".en-relecture").count() == 1 and pg.locator(f'[data-a-lire="{EN_RELECTURE}"] .en-relecture').count() == 1, "le parent la voit, et elle seule porte « en relecture »")
            pg.locator(f'[data-a-lire="{EN_RELECTURE}"]').click(); pg.wait_for_timeout(400)
            note(pg.locator("dialog[open] .relecture").is_visible(), "ouverte : « En relecture »")
            ctx.close()

            print("3. HORS LIGNE")
            ctx, pg = zoe()
            album(pg)
            note(attendre(lambda: pg.evaluate("!!navigator.serviceWorker.controller"), 40), "la copie hors ligne est prête")
            pg.wait_for_timeout(1500); ctx.set_offline(True)
            album(pg)
            pg.locator('.a-lire [data-a-lire="barycentre"]').click(); pg.wait_for_timeout(400)
            note(pg.locator("dialog[open] .katex").count() > 0, "sans réseau, la carte s'ouvre, formule comprise")
            note(attendre(lambda: pg.locator("dialog[open] .dessin-de-notion svg").count() == 1, 8) and pg.evaluate(DESSIN)["peint"], "sans réseau, son dessin s'affiche")
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-hors-ligne.png"))
            fermer(pg)
            note(pg.locator('[data-lue="barycentre"]').count() == 1 and "barycentre" not in faits_lus(), "lue sur l'appareil, pas encore au serveur")
            ctx.set_offline(False); album(pg)
            note(attendre(lambda: sorted(faits_lus()) == sorted([SILHOUETTE, "grandissement", "barycentre"]), 40), f"au retour du réseau, le fait part ({faits_lus()})")
            ctx.close()

        if "terminale" in PARTIES:
            print("4. UN ÉLÈVE DE TERMINALE")
            ctx, pg = eleve("tom")
            album(pg)
            vues = de_la_classe(pg)
            par_lot = [len(du_lot(d)) for d in ("terminale-maths-", "maths-expertes-", "terminale-physique-", "terminale-chimie-")]
            note(vues == TERMINALE, f"« À lire » : {len(vues)} cartes, celles de terminale")
            note(par_lot == [47, 6, 80, 36] and sum(par_lot) == 169 == len(vues), f"47 de maths, 6 de maths expertes, 80 de physique, 36 de chimie {par_lot}")
            note(pg.locator("details[data-plus-loin]").count() == 0 and pg.locator(".en-relecture").count() == 0, "rien n'est plus loin que la terminale, aucune « en relecture »")
            note(not deborde(pg), "l'album ne déborde pas")
            # Son album est vide : la section est déjà sous les yeux, sans bouton pour y aller.
            pg.locator(".a-lire h2").scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            pg.screenshot(path=str(CAPTURES / "carte-de-notion-a-lire-terminale.png"))
            pg.locator('.a-lire [data-a-lire="evaporateur"]').click(); pg.wait_for_selector("dialog[open] .dessin-de-notion svg")
            note(pg.locator("dialog[open] .dessin-de-notion animate").count() > 0, "le dessin de l'évaporateur bouge")
            fermer(pg); ctx.close()
            ctx, pg = eleve("tom", reduced_motion="reduce")
            album(pg)
            pg.locator('[data-lue="evaporateur"], [data-a-lire="evaporateur"]').first.evaluate("e => (e.matches('button') ? e : e.querySelector('button')).click()"); pg.wait_for_selector("dialog[open] .dessin-de-notion svg")
            note(pg.locator("dialog[open] .dessin-de-notion animate").count() == 0 and pg.evaluate(DESSIN)["large"] > 200, "à qui demande moins d'animations, il est à l'arrêt, et entier")
            ctx.close()

        if "parent" in PARTIES:
            print("5. L'APERÇU DU PARENT")
            pg = page_de(par, "aperçu"); avant = faits_lus()
            album(pg, "/jeu-physique/?retour=/apercu/zoe/#mon-album")
            note(de_la_classe(pg) == SECONDE, "l'aperçu montre ce que l'enfant voit : les 26 de seconde")
            pg.locator('.a-lire li button').first.click(); pg.wait_for_timeout(300); fermer(pg); pg.wait_for_timeout(1500)
            note(faits_lus() == avant and local(pg) == 0, "rien ne s'écrit, ni au serveur ni sur l'appareil")

            print("6. LE PARENT QUI JOUE POUR LUI")
            album(pg)
            note(len(de_la_classe(pg)) == len(SOURCES) == 322 and pg.locator("details[data-plus-loin]").count() == 0, f"il voit les {len(de_la_classe(pg))} cartes, d'un bloc")
            note(pg.locator(".en-relecture").count() == 0 and not deborde(pg), "aucune « en relecture », rien ne déborde")
            pg.locator('.a-lire [data-a-lire="produit-cartesien"]').click(); pg.wait_for_timeout(400)
            fermer(pg)
            note(pg.locator('[data-lue="produit-cartesien"]').count() == 1, "il la retrouve en gris")
            album(pg)
            note(pg.locator('[data-lue="produit-cartesien"]').count() == 1, "encore là après un rechargement")
            ouvrir(pg, "/jeu-physique/?retour=/#liste")
            pg.get_by_role("button", name="Effacer le parcours").click(); pg.get_by_role("button", name="Oui, effacer").click(); pg.wait_for_timeout(400)
            album(pg)
            note(pg.locator("[data-lue]").count() == 0 and len(de_la_classe(pg)) == 322, "« Tout effacer » efface les cartes lues")

        for partie, largeur in (("rendu", 390), ("rendu360", 360)):
            if partie not in PARTIES: continue
            pg = page_de(par, "parent")
            print(f"7. LES {len(SOURCES)} CARTES, RECTO ET VERSO, À {largeur} px")
            A_PHOTOGRAPHIER = ("faux-positifs-sensibilite", "combustion-incomplete", "montage-a-reflux", "derivees-de-reference", "evaporateur", "synthese-soustractive", "comparaison-additive-multiplicative")
            # Par l'APERÇU d'une élève de seconde : toutes les cartes y sont (les siennes, puis « Plus loin »), et rien
            # ne s'y note. L'album ne se remplit donc pas de cartes lues, et chaque carte s'ouvre dans le même état.
            pg.set_viewport_size({"width": largeur, "height": 844}); album(pg, "/jeu-physique/?retour=/apercu/zoe/#mon-album")
            note(pg.locator(".a-lire [data-a-lire]").count() == len(SOURCES), f"l'aperçu donne les {len(SOURCES)} cartes")
            fautes, corps, sans_dessin, mots_coupes, boutons_caches, dessins, urgence = [], {}, [], {}, 0, {}, ("", None)
            ouvrir_la_carte = lambda cle: pg.locator(f'[data-a-lire="{cle}"], [data-lue="{cle}"]').first.evaluate("e => (e.matches('button') ? e : e.querySelector('button')).click()")
            for c in SOURCES:
                cle = c["notion"]
                ouvrir_la_carte(cle)
                if c["illustration"]: pg.wait_for_selector("dialog[open] .dessin-de-notion svg")
                pg.wait_for_timeout(120)
                for face in ("recto", "verso"):
                    if face == "verso":
                        pg.locator("dialog[open]").get_by_role("button", name=re.compile("retourner|verso", re.I)).first.click(); pg.wait_for_timeout(200)
                    m = pg.evaluate("""() => { const d = document.querySelector('dialog[open]');
                      const hors = (e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
                      const v = d.querySelector('.dos');
                      return { cote: d.scrollWidth > d.clientWidth + 1, rouge: d.querySelectorAll('.katex-error').length,
                               recto: [...d.querySelectorAll('.cadre-de-la-formule')].some((c) => { const r = c.getBoundingClientRect();
                                 return r.width > 0 && [...c.querySelectorAll('.katex-html .base, .inconnue')].some((e) => { const b = e.getBoundingClientRect(); return b.left < r.left || b.right > r.right || b.top < r.top || b.bottom > r.bottom; }); }),
                               verso: v ? hors(v) || [...v.querySelectorAll('.katex-html .base')].some((e) => { const b = e.getBoundingClientRect(), r = v.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1; }) : 'pas de verso',
                               corps: d.querySelector('.cadre-de-la-formule')?.style.getPropertyValue('--corps-de-la-formule') } }""")
                    if face == "verso" and cle == "combustion-incomplete": urgence = (" ".join(pg.locator("dialog[open] .dos").inner_text().split()), m["verso"])
                    if m["corps"]: corps[cle] = int(m["corps"])
                    if m["cote"] or m["rouge"] or m["recto"] or m["verso"]: fautes.append((cle, face, m))
                    if face == "recto":
                        d = pg.evaluate(DESSIN)
                        if c["illustration"]:
                            if not d or d["cle"] != c["illustration"] or d["hors"] or d["boutons"] or not d["peint"] or d["filtre"] != "none" or d["large"] < largeur * 0.6:
                                fautes.append((cle, "dessin", d and {k: d[k] for k in ("cle", "large", "haut", "hors", "boutons", "peint", "filtre")}))
                            else:
                                dessins[cle] = d; boutons_caches += d["caches"]
                                if d["mots"]: mots_coupes[cle] = d["mots"]
                        else:
                            sans_dessin.append(cle)
                            if d or not pg.locator("dialog[open] .cadre-de-la-formule").count(): fautes.append((cle, "sans dessin : la formule", d))
                    if cle in A_PHOTOGRAPHIER:
                        pg.screenshot(path=str(CAPTURES / f"carte-de-notion-7-{largeur}-{cle}-{face}.png"))
                fermer(pg)
            # Les mêmes, LUES : grises, dessin compris. Dans l'album du parent, où une carte refermée est notée.
            album(pg)
            for cle in A_PHOTOGRAPHIER:
                if not next(c for c in SOURCES if c["notion"] == cle)["illustration"]: continue
                ouvrir_la_carte(cle); pg.wait_for_selector("dialog[open] .dessin-de-notion svg"); fermer(pg)
                ouvrir_la_carte(cle); pg.wait_for_selector("dialog[open] [data-etat='lue'] .dessin-de-notion svg"); pg.wait_for_timeout(200)
                d = pg.evaluate(DESSIN)
                if d["filtre"] != "grayscale(1)" or not d["peint"]: fautes.append((cle, "lue : pas grise", d["filtre"]))
                pg.screenshot(path=str(CAPTURES / f"carte-de-notion-7-{largeur}-{cle}-lue.png"))
                fermer(pg)
            note(not fautes, f"{largeur} px : aucun débordement, aucune formule en rouge, chaque dessin à sa place, aucun bouton visible {fautes[:4]}")
            note(len(dessins) == sum(1 for c in SOURCES if c["illustration"]) == 321 and sans_dessin == ["comparaison-additive-multiplicative"], f"{len(dessins)} dessins vus ; sans dessin, la formule : {sans_dessin}")
            note(boutons_caches > 0, f"{boutons_caches} boutons de dessin, tous cachés et gardés dans la page")
            # Les numéros d'urgence sont au verso (« À quoi ça sert ») : écrits en entier, dans un verso qui ne déborde pas.
            note("on appelle le 18, le 15 ou le 112 (114 par SMS)" in urgence[0] and urgence[1] is False, "« combustion-incomplete » : le 18, le 15, le 112 et le 114 se lisent en entier au verso")
            print(f"       les mots qui sortent du cadre de leur dessin ({len(mots_coupes)} dessins) :", json.dumps(mots_coupes, ensure_ascii=False)[:1500])
            print("       la formule la plus petite du recto :", sorted(corps.items(), key=lambda x: x[1])[:3])
        note(erreurs == [], f"aucune erreur dans la page {erreurs[:3]}")
        nav.close()
finally:
    serveur.terminate(); serveur.wait(10)
    shutil.rmtree(DATA, ignore_errors=True)

print(f"\n{sum(bilan)} vérifications sur {len(bilan)}.")
sys.exit(0 if all(bilan) else 1)
