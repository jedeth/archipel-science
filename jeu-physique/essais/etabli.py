# essais/etabli.py — le banc de l'établi des modèles (31 décembre 2026).
#
# CE QUE CE BANC VÉRIFIE, ET QU'AUCUN ESSAI NE PEUT VOIR (brief « les trois établis à l'écran », § 5.2) :
#   1. un compte relecteur voit l'entrée ; l'interrupteur éteint, il ne la voit plus ; trois élèves
#      (primaire, collège, lycée), un élève sans classe et un parent sans le droit ne la voient pas ;
#   2. les quatre adresses s'ouvrent, sans erreur dans la console, sans formule en erreur, sans rien
#      qui dépasse en largeur ;
#   3. chaque question règle l'établi et montre sa piste ;
#   4. un balayage des réglages sans défaut d'affichage : le canon en entier, l'onde en entier, les
#      trois scènes des électrons, chaque bouton touché ;
#   5. chaque bouton qui lance fait bouger la scène, et elle s'arrête ; « Au départ » remet à zéro ;
#      rien ne bouge avant qu'on ait touché ; et avec « moins d'animations », rien ne bouge tout seul ;
#   6. aucun bouton n'est recouvert par « Commenter l'écran » ni par le bandeau de la visite, et tout
#      ce qui se touche fait au moins 44 px ;
#   7. la remarque déposée depuis un établi porte le nom de cet établi ;
#   8. les six captures du brief, rangées avec le journal.
# Le tout à 390 × 844, et les points 2, 5 et 6 aussi à 384 × 694, comme visite_guidee.py.
#
# Lancement (le jeu doit être assemblé) :
#   CHROME=/home/molina/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome python3 essais/etabli.py
# Une partie seule : python3 essais/etabli.py balayage   (entree, adresses, questions, balayage, films, boutons, remarque, captures)

import json, os, pathlib, re, secrets, shutil, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from commun import ESSAIS, ouvrir_le_navigateur

ADRESSE = "http://127.0.0.1:3994/"
JEU = ADRESSE + "jeu-physique/?retour=/"
# Les six captures vont avec le journal de la tranche (le brief le demande).
CAPTURES = ESSAIS.parent.parent / "journal" / "2026-12-31-etablis-a-l-ecran"
CAPTURES.mkdir(parents=True, exist_ok=True)
MDP = secrets.token_urlsafe(12)
DONNEES = tempfile.mkdtemp(prefix="etabli-")
PARTIES = sys.argv[1:] or ["entree", "adresses", "questions", "balayage", "films", "boutons", "remarque", "captures"]
ETABLIS = ["canon", "onde", "electrons"]
TAILLES = [(390, 844), (384, 694)]
# Trois élèves avec une classe, sans le droit ; et une élève de seconde qui le porte : elle arrive sur
# « Ta séance », l'autre écran d'accueil, où le raccourci doit paraître aussi.
ELEVES = [{"identifiant": "lili-essai", "classe": "CM2"}, {"identifiant": "noa-essai", "classe": "5e"}, {"identifiant": "tom-essai", "classe": "2nde"},
          {"identifiant": "lea-essai", "classe": "2nde", "relecteur": True}]

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + ("ok  " if vrai else "RATÉ ") + quoi, detail if (detail != "" and not vrai) or isinstance(detail, (int, float)) else "")
    if not vrai:
        rates.append(quoi + " " + str(detail)[:300])

if not (ESSAIS.parent / "dist" / "index.html").exists():
    sys.exit("Le jeu n'est pas assemblé : lance « npm run build » dans " + str(ESSAIS.parent))

serveur = subprocess.Popen(["node", str(ESSAIS / "serveur_commentaires.mjs"), DONNEES],
                           env={**os.environ, "MDP_ESSAI": MDP, "PORT": "3994", "COMPTES_EN_PLUS": json.dumps(ELEVES)},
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

        def code_pour(eleve):
            """Le code du second facteur d'un élève, lu par son parent (comme visite_guidee.py)."""
            autre = nav.new_context()
            autre.request.post(ADRESSE + "api/connexion", data={"identifiant": "parent-essai", "motDePasse": MDP})
            code = autre.request.post(ADRESSE + f"api/parent/codes/{eleve}").json()["code"]
            autre.close()
            return code

        def entrer(qui, taille=(390, 844), adresse="", densite=2, **plus):
            contexte = nav.new_context(viewport={"width": taille[0], "height": taille[1]}, device_scale_factor=densite,
                                       timezone_id="Europe/Paris", locale="fr-FR", **plus)
            page = contexte.new_page()
            page.set_default_timeout(10000)
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            page.on("console", lambda m: erreurs.append("CONSOLE: " + m.text[:300]) if m.type == "error" else None)
            reponse = contexte.request.post(ADRESSE + "api/connexion", data={"identifiant": qui, "motDePasse": MDP}).json()
            if reponse.get("secondFacteur") == "code":
                assert contexte.request.post(ADRESSE + "api/connexion/second-facteur", data={"code": code_pour(qui)}).ok, "le second facteur a été refusé"
            aller(page, adresse)
            return contexte, page

        def aller(page, adresse):
            page.goto("about:blank")
            page.goto(JEU + ("#" + adresse if adresse else ""))
            page.wait_for_selector("body")
            page.wait_for_timeout(1300)   # la question « qui joue ? » part au montage
            oui = page.get_by_text("Oui, c'est le mien")
            if oui.count():
                oui.first.click(); page.wait_for_timeout(500)

        # Ce qu'on regarde sur un écran de l'établi : rien ne dépasse, aucune formule en erreur, aucun calcul raté.
        ETAT = """() => {
          const e = document.querySelector('main.etabli');
          const texte = e ? e.innerText : '';
          const rate = texte.match(/NaN|undefined|Infinity|\\bnull\\b|\\[object/);
          return { la: !!e, large: document.documentElement.scrollWidth, fenetre: innerWidth, formules: document.querySelectorAll('.katex').length,
                   enErreur: document.querySelectorAll('.katex-error').length, rate: rate ? texte.slice(Math.max(0, rate.index - 60), rate.index + 30) : null };
        }"""
        def sain(page):
            e = page.evaluate(ETAT)
            return e["la"] and e["large"] <= e["fenetre"] and e["enErreur"] == 0 and e["rate"] is None, e
        image = lambda page, n=0: page.locator("main.etabli canvas").nth(n).evaluate("c => c.toDataURL()")
        pressees = lambda page: page.locator("main.etabli button[aria-pressed='true']").all_inner_texts()
        def glisser(page, n, valeur):
            """Pose un curseur sur une valeur, comme le ferait le doigt."""
            page.locator("main.etabli input[type=range]").nth(n).evaluate(
                "(e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }", str(valeur))
            page.wait_for_timeout(60)
        choisir = lambda page, texte: page.locator("main.etabli button.choix", has_text=re.compile("^" + re.escape(texte) + "$")).first.click()

        if "entree" in PARTIES:
            print("1. L'ENTRÉE N'EXISTE QUE POUR UN RELECTEUR, INTERRUPTEUR ALLUMÉ")
            contexte, page = entrer("parent-essai")
            raccourci = page.locator("[data-raccourci-etabli]")
            verifier("le relecteur voit le raccourci sur son écran d'arrivée", raccourci.count() == 1 and raccourci.is_visible(), raccourci.count())
            verifier("il dit « L'établi des modèles », « en relecture »", " ".join(raccourci.inner_text().split()).lower() == "l'établi des modèles en relecture", raccourci.inner_text())
            verifier("il fait au moins 44 px de haut", raccourci.bounding_box()["height"] >= 44, raccourci.bounding_box()["height"])
            page.locator("button.interrupteur").click(); page.wait_for_timeout(200)
            verifier("l'interrupteur éteint, il disparaît", page.locator("[data-raccourci-etabli]").count() == 0)
            verifier("et la poignée « Commenter l'écran » avec lui", page.locator("button.filet").count() == 0)
            page.locator("button.interrupteur").click(); page.wait_for_timeout(200)
            verifier("rallumé, il revient", page.locator("[data-raccourci-etabli]").count() == 1)
            page.locator("[data-raccourci-etabli]").click(); page.wait_for_selector("main.etabli")
            verifier("un toucher : le sommaire des trois établis", page.locator("[data-etabli]").evaluate_all("l => l.map(e => e.dataset.etabli)") == ETABLIS)
            verifier("la mention « en relecture » est en haut", page.inner_text("main.etabli .mention").strip().lower() == "en relecture")
            page.locator("[data-etabli='onde']").click(); page.wait_for_timeout(400)
            verifier("deux touchers : un établi", "De l'oscillateur à l'onde." in page.inner_text("main.etabli header"))
            verifier("le retour ramène au sommaire, d'où l'on vient", page.inner_text("main.etabli .retour").strip() == "Les trois établis")
            page.locator("main.etabli .retour").click(); page.wait_for_timeout(300)
            verifier("au sommaire", page.locator("[data-etabli]").count() == 3 and page.inner_text("main.etabli .retour").strip() == "Accueil")
            page.locator("main.etabli .retour").click(); page.wait_for_timeout(400)
            verifier("puis à l'accueil du jeu", page.locator("main.etabli").count() == 0 and page.locator("[data-raccourci-etabli]").count() == 1)
            contexte.close()
            for qui, ou in (("relecteur-essai", "un élève relecteur"), ("lea-essai", "une élève relectrice de seconde, sur « Ta séance »")):
                contexte, page = entrer(qui)
                verifier(ou + " le voit aussi", page.locator("[data-raccourci-etabli]").count() == 1, page.locator("h1").first.inner_text())
                contexte.close()
            for qui, ou in (("lili-essai", "une élève de CM2"), ("noa-essai", "un élève de 5e"), ("tom-essai", "un élève de 2nde"), ("eleve-essai", "un élève sans classe"), ("demo-essai", "un parent sans le droit")):
                contexte, page = entrer(qui)
                verifier(ou + " ne voit aucune entrée", page.locator("[data-raccourci-etabli]").count() == 0 and "tabli des mod" not in page.inner_text("body"), page.locator("h1").first.inner_text())
                contexte.close()

        if "adresses" in PARTIES:
            print("2. LES QUATRE ADRESSES S'OUVRENT")
            for taille in TAILLES:
                contexte, page = entrer("parent-essai", taille, "etabli")
                verifier(f"{taille[0]} px, #etabli : le sommaire", page.locator("[data-etabli]").count() == 3 and sain(page)[0], sain(page)[1])
                for cle in ETABLIS:
                    aller(page, "etabli-" + cle)
                    ok, e = sain(page)
                    verifier(f"{taille[0]} px, #etabli-{cle} : ouvert, rien ne dépasse, aucune formule en erreur", ok and e["formules"] >= 2 and page.locator("main.etabli canvas").count() >= 1, e)
                    verifier(f"{taille[0]} px, #etabli-{cle} : le retour mène à l'accueil du jeu", page.inner_text("main.etabli .retour").strip() == "Accueil")
                aller(page, "etabli-ciel5")
                verifier(f"{taille[0]} px, une adresse inconnue ouvre le sommaire", page.locator("[data-etabli]").count() == 3)
                contexte.close()
            # Les adresses ne sont pas gardées : un élève qui la connaît ouvre l'établi, sans poignée ni raccourci.
            contexte, page = entrer("tom-essai", adresse="etabli-canon")
            verifier("l'adresse n'est pas gardée (comme #repere) : un élève l'ouvre", sain(page)[0] and page.locator("button.filet").count() == 0)
            contexte.close()

        if "questions" in PARTIES:
            print("3. CHAQUE QUESTION RÈGLE L'ÉTABLI ET MONTRE SA PISTE")
            contexte, page = entrer("parent-essai", adresse="etabli-canon")
            verifier("canon : aucune piste avant de choisir", not page.locator("main.etabli .piste").first.is_visible())
            questions = page.locator("main.etabli section").first.locator("button")
            verifier("canon : quatre questions", questions.count() == 4, questions.count())
            attendus = [["est plat", "est la même partout", "8,8 km"], ["est rond", "faiblit avec la distance", "400 km"], ["est rond", "faiblit avec la distance", "400 km"], ["est rond", "est la même partout", "400 km"]]
            vitesses = ["1,0 km/s", "5,0 km/s", "7,7 km/s", "9,0 km/s"]
            for i in range(4):
                questions.nth(i).click(); page.wait_for_timeout(250)
                piste = page.locator("main.etabli .piste").first
                p = pressees(page)
                verifier(f"canon, question {i + 1} : la piste paraît, les réglages suivent", piste.is_visible() and len(piste.inner_text()) > 40 and all(a in p for a in attendus[i]) and vitesses[i] in page.inner_text("main.etabli output") and sain(page)[0], p)
                if i == 2: verifier("canon, question 3 : le boulet ne retombe pas, un tour en 1 h 33 min", "il fait le tour de la Terre en 1 h 33 min" in page.inner_text("main.etabli"))
            aller(page, "etabli-onde")
            questions = page.locator("main.etabli section").first.locator("button")
            verifier("onde : six questions", questions.count() == 6, questions.count())
            attendus = [["1", "Pincer au milieu", "aucun", "non"], ["2", "Un seul mode", "aucun", "non"], ["40", "Une bosse à gauche", "aucun", "non"], ["8", "Une bosse à gauche", "aucun", "non"],
                        ["20", "Un vibreur à gauche", "faible", "non"], ["40", "Un vibreur à gauche", "faible", "oui, comme des pendules"]]
            for i in range(6):
                questions.nth(i).click(); page.wait_for_timeout(300)
                piste = page.locator("main.etabli .piste").first
                p = pressees(page)
                verifier(f"onde, question {i + 1} : la piste paraît, les réglages suivent", piste.is_visible() and len(piste.inner_text()) > 40 and all(a in p for a in attendus[i]) and sain(page)[0], p)
                if i == 4: verifier("onde, question 5 : le vibreur est à 3,0 Hz", page.inner_text("main.etabli output") == "3,0 Hz", page.inner_text("main.etabli output"))
            aller(page, "etabli-electrons")
            verifier("électrons : aucune question, trois scènes à onglets", page.locator("main.etabli nav button").count() == 3 and "Pars d'une question" not in page.inner_text("main.etabli"))
            pistes = set()
            for i in range(3):
                page.locator("main.etabli nav button").nth(i).click(); page.wait_for_timeout(250)
                pistes.add(page.locator("main.etabli .piste").first.inner_text())
                verifier(f"électrons, scène {i + 1} : sa piste et son titre", page.locator("main.etabli .piste").first.is_visible() and page.inner_text("main.etabli section h2").startswith(f"Scène {i + 1} : ") and sain(page)[0])
            verifier("électrons : une piste par scène", len(pistes) == 3)
            contexte.close()

        if "balayage" in PARTIES:
            print("4. UN BALAYAGE DES RÉGLAGES, SANS DÉFAUT D'AFFICHAGE")
            contexte, page = entrer("parent-essai", adresse="etabli-canon")
            vus, defauts = 0, []
            for sol in ("est plat", "est rond"):
                choisir(page, sol)
                for pes in ("est la même partout", "faiblit avec la distance"):
                    choisir(page, pes)
                    for montagne in ("8,8 km", "32 km", "400 km"):
                        choisir(page, montagne)
                        for vitesse in (0.2, 1, 1.2, 3, 7.7, 9, 10.9, 11.5):
                            glisser(page, 0, vitesse); vus += 1
                            ok, e = sain(page)
                            dite = page.inner_text("main.etabli output").replace("\u202f", " ").replace("\u00a0", " ")
                            if not ok or dite != ("%.1f km/s" % vitesse).replace(".", ","): defauts.append((sol, pes, montagne, vitesse, dite, e))
            verifier(f"le canon en entier : 4 modèles × 3 montagnes × 8 vitesses, {vus} réglages", vus == 96 and defauts == [], defauts[:2])
            verifier("le dessin du canon n'est pas vide", len(image(page)) > 3000)

            aller(page, "etabli-onde")
            vus, defauts = 0, []
            def regarder(nom):
                global_ok, e = sain(page)
                if not global_ok or len(image(page, 0)) < 2000 or len(image(page, 1)) < 2000: defauts.append((nom, e))
            for masses in ("1", "2", "3", "8", "20", "40"):
                choisir(page, masses)
                for geste in ("Pincer au milieu", "Une bosse à gauche", "Un seul mode", "Un vibreur à gauche"):
                    choisir(page, geste)
                    for amorti in ("aucun", "faible", "fort"):
                        choisir(page, amorti)
                        for rappel in ("non", "oui, comme des pendules"):
                            choisir(page, rappel); page.wait_for_timeout(40); vus += 1
                            regarder((masses, geste, amorti, rappel))
                            if geste == "Un seul mode" and masses != "1":          # deux modes : le premier, puis le suivant
                                page.locator("main.etabli .mode button").nth(1).click(); page.wait_for_timeout(40); vus += 1
                                regarder((masses, geste, amorti, rappel, page.inner_text("main.etabli .mode span")))
                                page.locator("main.etabli .mode button").nth(0).click()
                            if geste == "Un vibreur à gauche":                      # trois fréquences
                                for f in (3, 12.5, 30):
                                    glisser(page, 0, f); vus += 1
                                    regarder((masses, geste, amorti, rappel, f))
            verifier(f"l'onde en entier : 6 × 4 × 3 × 2 réglages, deux modes, trois fréquences, {vus} écrans", vus == 144 + 30 + 108 and defauts == [], defauts[:2])

            aller(page, "etabli-electrons")
            touches, defauts = 0, []
            def toucher(bouton, nom):
                bouton.click(); page.wait_for_timeout(120)
                ok, e = sain(page)
                if not ok or len(image(page)) < 2000: defauts.append((nom, e))
            for nom in ("1", "100", "1 000", "une onde", "une bille", "Effacer", "1 000", "une onde"):
                toucher(page.locator("main.etabli button.choix", has_text=re.compile("^" + nom + "$")).first, "scène 1, " + nom); touches += 1
            verifier("scène 1 : 1 000 électrons, l'onde range mieux que la bille", re.search(r"1.000 électrons\. Ta prévision range mal \d+.% des impacts\.", page.inner_text("main.etabli")) is not None, page.inner_text("main.etabli")[400:520])
            toucher(page.locator("main.etabli nav button").nth(1), "scène 2"); touches += 1
            for tension, angle in ((35, 20), (54, 51), (100, 35), (150, 28), (54, 85)):
                glisser(page, 0, tension); glisser(page, 1, angle)
                toucher(page.locator("main.etabli button", has_text="Relever ce maximum"), f"scène 2, relever à {tension} V"); touches += 1
            verifier("scène 2 : un relevé par tension", page.locator("main.etabli ul.releves li").count() == 4, page.locator("main.etabli ul.releves li").count())
            for n in range(4):
                toucher(page.locator("main.etabli .curseur button").nth(n), f"scène 2, bouton {n}"); touches += 1
            verifier("scène 2 : la tension et l'angle sont dits avec leur unité", page.locator("main.etabli output").all_inner_texts() == ["54 V", "85°"], page.locator("main.etabli output").all_inner_texts())
            toucher(page.locator("main.etabli button", has_text="Effacer les relevés"), "scène 2, effacer"); touches += 1
            verifier("scène 2 : relevés effacés", page.locator("main.etabli ul.releves li").count() == 0)
            toucher(page.locator("main.etabli nav button").nth(2), "scène 3"); touches += 1
            for decor, choix in (("rien", ("bosse étroite", "bosse large")), ("une barrière", ("1 eV", "2,6 eV", "5 eV")), ("un puits", ("n = 1", "n = 2", "n = 3", "1 et 2"))):
                toucher(page.locator("main.etabli button.choix", has_text=re.compile("^" + decor + "$")), "scène 3, " + decor); touches += 1
                for c in choix:
                    toucher(page.locator("main.etabli button.choix", has_text=re.compile("^" + re.escape(c) + "$")), f"scène 3, {decor}, {c}"); touches += 1
                    toucher(page.locator("main.etabli button.bouton-principal"), f"scène 3, {decor}, {c}, lancer"); page.wait_for_timeout(250); touches += 1
                    toucher(page.locator("main.etabli button", has_text="Au départ"), f"scène 3, {decor}, {c}, au départ"); touches += 1
            verifier(f"les trois scènes des électrons, chaque bouton touché ({touches} touchers)", defauts == [], defauts[:2])
            contexte.close()

        if "films" in PARTIES:
            print("5. CHAQUE BOUTON QUI LANCE FAIT BOUGER LA SCÈNE, ET ELLE S'ARRÊTE")
            for taille in TAILLES:
                t = f"{taille[0]} px, "
                contexte, page = entrer("parent-essai", taille, "etabli-canon")
                avant = image(page); page.wait_for_timeout(600)
                verifier(t + "canon : rien ne bouge avant « Tirer »", image(page) == avant)
                page.locator("main.etabli button.bouton-principal").click(); page.wait_for_timeout(1500)
                pendant = image(page); texte = page.inner_text("main.etabli")
                verifier(t + "canon : le boulet vole, l'horloge dit le temps du modèle", pendant != avant and "Temps écoulé dans le modèle : " in texte and "Le film est accéléré 7 fois." in texte)
                page.wait_for_timeout(5200); fin = image(page); page.wait_for_timeout(500)
                verifier(t + "canon : le film s'arrête au bout de six secondes", image(page) == fin and fin != pendant and "Temps écoulé dans le modèle : 42,4 s." in page.inner_text("main.etabli"))

                aller(page, "etabli-onde")
                lancer = page.locator("main.etabli button.bouton-principal")
                avant = image(page); page.wait_for_timeout(500)
                verifier(t + "onde : rien ne bouge avant « Lâcher »", image(page) == avant and lancer.inner_text() == "Lâcher" and "Temps du modèle : 0,000 s." in page.inner_text("main.etabli"))
                lancer.click(); page.wait_for_timeout(900)
                verifier(t + "onde : la masse bouge, le bouton dit « Pause »", image(page) != avant and lancer.inner_text() == "Pause")
                lancer.click(); page.wait_for_timeout(250); fige = image(page); heure = re.search(r"Temps du modèle : (\S+) s", page.inner_text("main.etabli")).group(1); page.wait_for_timeout(500)
                verifier(t + "onde : en pause, elle s'arrête ; le bouton dit « Reprendre »", image(page) == fige and lancer.inner_text() == "Reprendre" and heure != "0,000", heure)
                page.locator("main.etabli button", has_text="Au départ").click(); page.wait_for_timeout(250)
                verifier(t + "onde : « Au départ » remet tout à zéro", image(page) == avant and lancer.inner_text() == "Lâcher" and "Temps du modèle : 0,000 s." in page.inner_text("main.etabli"))
                page.locator("main.etabli section").first.locator("button").nth(4).click(); page.wait_for_timeout(300)
                verifier(t + "onde, vibreur : le bouton dit « Mettre en marche », « Sauter 1 s du modèle » paraît", lancer.inner_text() == "Mettre en marche" and page.locator("main.etabli button", has_text="Sauter 1 s du modèle").count() == 1)
                avant = image(page); page.locator("main.etabli button", has_text="Sauter 1 s du modèle").click(); page.wait_for_timeout(400)
                verifier(t + "onde, vibreur : un saut d'une seconde du modèle", "Temps du modèle : 1,000 s." in page.inner_text("main.etabli") and image(page) != avant)

                aller(page, "etabli-electrons")
                page.locator("main.etabli nav button").nth(2).click(); page.wait_for_timeout(300)
                lancer = page.locator("main.etabli button.bouton-principal")
                avant = image(page); page.wait_for_timeout(500)
                verifier(t + "électrons : rien ne bouge avant « Lancer »", image(page) == avant and lancer.inner_text() == "Lancer" and "Temps du modèle : 0,00 fs." in page.inner_text("main.etabli"))
                lancer.click(); page.wait_for_timeout(900)
                verifier(t + "électrons : la bosse avance, le bouton dit « Pause »", image(page) != avant and lancer.inner_text() == "Pause")
                page.wait_for_function("document.querySelector('main.etabli button.bouton-principal').innerText === 'Fini'", timeout=15000)
                fin = image(page); page.wait_for_timeout(500)
                verifier(t + "électrons : au bout de 3,5 fs, le film s'arrête et dit « Fini »", image(page) == fin and "Temps du modèle : 3,50 fs." in page.inner_text("main.etabli"))
                page.locator("main.etabli button", has_text="Au départ").click(); page.wait_for_timeout(250)
                verifier(t + "électrons : « Au départ » remet tout à zéro", image(page) == avant and lancer.inner_text() == "Lancer" and "Temps du modèle : 0,00 fs." in page.inner_text("main.etabli"))
                contexte.close()
            # LE DESSIN REVIENT À L'ÉCRAN QUAND ON LANCE (remarque de Jérôme, 31/12) : le bouton est plus d'un écran sous le dessin.
            for taille in TAILLES:
                contexte, page = entrer("parent-essai", taille, "etabli-canon")
                VU = "() => { const r = document.querySelector('main.etabli canvas').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }"
                def lancer_et_voir(nom, bouton):
                    bouton.scroll_into_view_if_needed(); page.wait_for_timeout(200)
                    cache = not page.evaluate(VU)
                    bouton.click(); page.wait_for_timeout(1200)
                    verifier(f"{taille[0]} px, {nom} : le dessin était hors de l'écran, il y revient en entier quand on lance", cache and page.evaluate(VU))
                lancer_et_voir("canon, « Tirer »", page.locator("main.etabli button.bouton-principal"))
                aller(page, "etabli-onde")
                lancer_et_voir("onde, « Lâcher »", page.locator("main.etabli button.bouton-principal"))
                page.locator("main.etabli button.bouton-principal").scroll_into_view_if_needed(); page.wait_for_timeout(300)
                page.locator("main.etabli button.bouton-principal").click(); page.wait_for_timeout(600)
                verifier(f"{taille[0]} px, onde : « Pause » ne fait pas défiler, le bouton reste sous le doigt", not page.evaluate(VU) and page.locator("main.etabli button.bouton-principal").inner_text() == "Reprendre")
                page.locator("main.etabli section").first.locator("button").nth(4).click(); page.wait_for_timeout(300)
                lancer_et_voir("onde, vibreur, « Mettre en marche »", page.locator("main.etabli button.bouton-principal"))
                lancer_et_voir("onde, vibreur, « Sauter 1 s du modèle »", page.locator("main.etabli button", has_text="Sauter 1 s du modèle"))
                aller(page, "etabli-electrons"); page.locator("main.etabli nav button").nth(2).click(); page.wait_for_timeout(300)
                page.locator("main.etabli button.choix", has_text="un puits").click(); page.wait_for_timeout(200)
                lancer_et_voir("électrons, « Lancer »", page.locator("main.etabli button.bouton-principal"))
                contexte.close()
            # MOINS D'ANIMATIONS : rien ne bouge tout seul.
            contexte, page = entrer("parent-essai", adresse="etabli-canon", reduced_motion="reduce")
            avant = image(page); page.locator("main.etabli button.bouton-principal").click(); page.wait_for_timeout(700)
            verifier("moins d'animations, canon : pas de film, la durée du vol est dite", image(page) == avant and "Durée du vol dans le modèle : 42,4 s." in page.inner_text("main.etabli"))
            aller(page, "etabli-onde")
            lancer = page.locator("main.etabli button.bouton-principal")
            verifier("moins d'animations, onde : le bouton dit « Avancer de 0,01 s »", lancer.inner_text() == "Avancer de 0,01 s")
            lancer.click(); page.wait_for_timeout(200); un = image(page); page.wait_for_timeout(500)
            verifier("moins d'animations, onde : un appui, un pas de 0,01 s, puis plus rien", image(page) == un and "Temps du modèle : 0,010 s." in page.inner_text("main.etabli"))
            aller(page, "etabli-electrons"); page.locator("main.etabli nav button").nth(2).click(); page.wait_for_timeout(300)
            lancer = page.locator("main.etabli button.bouton-principal")
            verifier("moins d'animations, électrons : le bouton dit « Avancer de 0,25 fs »", lancer.inner_text() == "Avancer de 0,25 fs")
            lancer.click(); page.wait_for_timeout(200); un = image(page); page.wait_for_timeout(500)
            verifier("moins d'animations, électrons : un appui, un pas de 0,25 fs, puis plus rien", image(page) == un and "Temps du modèle : 0,25 fs." in page.inner_text("main.etabli"))
            contexte.close()

        # Chaque chose qui se touche : amenée au milieu de l'écran, est-ce bien elle qu'on touche ? Et fait-elle 44 px ?
        TOUCHER = """() => {
          const recouverts = [], petits = [];
          const tout = [...document.querySelectorAll('main.etabli button, main.etabli input')];
          for (const b of tout) {
            b.scrollIntoView({ block: 'center' });
            const r = b.getBoundingClientRect(), dessus = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            const nom = (b.innerText || b.getAttribute('aria-label') || b.type).trim().slice(0, 30);
            if (!(dessus === b || b.contains(dessus))) recouverts.push([nom, dessus ? dessus.className || dessus.tagName : 'rien']);
            if (r.height < 43.5 || r.width < 43.5) petits.push([nom, Math.round(r.width), Math.round(r.height)]);
          }
          // Les quatre coins de chaque bouton sont-ils sous un meuble posé par-dessus le jeu ?
          const meubles = [...document.querySelectorAll('button.filet, section.visite, [data-coin-bas-droit]')].map((m) => m.getBoundingClientRect());
          let caches = 0;
          for (const b of tout) { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect();
            if (meubles.some((m) => r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top)) caches++; }
          scrollTo(0, 0);
          return { combien: tout.length, recouverts, petits, caches, arcade: document.querySelectorAll('[data-coin-bas-droit]').length };
        }"""
        if "boutons" in PARTIES:
            print("6. AUCUN BOUTON N'EST RECOUVERT, ET TOUT CE QUI SE TOUCHE FAIT 44 PX")
            for taille in TAILLES:
                contexte, page = entrer("parent-essai", taille, "etabli")
                verifier(f"{taille[0]} px : la poignée « Commenter l'écran » est là", page.locator("button.filet").count() == 1)
                etats = [("le sommaire", lambda: None)]
                for cle in ETABLIS:
                    etats.append((cle, lambda cle=cle: aller(page, "etabli-" + cle)))
                etats.append(("onde, vibreur", lambda: page.locator("main.etabli section").first.locator("button").nth(4).click()))
                etats.append(("onde, un seul mode", lambda: page.locator("main.etabli section").first.locator("button").nth(1).click()))
                etats.append(("électrons, scène 2", lambda: (aller(page, "etabli-electrons"), page.locator("main.etabli nav button").nth(1).click())))
                etats.append(("électrons, scène 3", lambda: page.locator("main.etabli nav button").nth(2).click()))
                for nom, y_aller in etats:
                    y_aller(); page.wait_for_timeout(300)
                    t = page.evaluate(TOUCHER)
                    verifier(f"{taille[0]} px, {nom} : {t['combien']} boutons, aucun recouvert, aucun sous 44 px, pas de « Salle d'arcade »",
                             t["combien"] >= 4 and t["recouverts"] == [] and t["petits"] == [] and t["caches"] == 0 and t["arcade"] == 0, t)
                contexte.close()
                # PENDANT UNE VISITE GUIDÉE : le bandeau de la visite est en bas, la poignée passe au-dessus de lui.
                contexte, page = entrer("demo-eleve-essai", taille)
                page.locator("button.visite-au-choix").click(); page.wait_for_selector("ul.menu-des-visites")
                page.locator("ul.menu-des-visites button", has_text="Le tour du propriétaire").click(); page.wait_for_selector("section.visite")
                page.locator("[data-raccourci-etabli]").click(); page.wait_for_selector("main.etabli")
                verifier(f"{taille[0]} px, pendant une visite : le bandeau et la poignée sont là tous les deux", page.locator("section.visite").count() == 1 and page.locator("button.filet").count() == 1)
                for cle in ETABLIS:
                    page.locator(f"[data-etabli='{cle}']").click(); page.wait_for_timeout(500)
                    t = page.evaluate(TOUCHER)
                    verifier(f"{taille[0]} px, pendant une visite, {cle} : {t['combien']} boutons, aucun recouvert par le bandeau ni par la poignée",
                             t["combien"] >= 10 and t["recouverts"] == [] and t["caches"] == 0, t)
                    page.locator("main.etabli .retour").click(); page.wait_for_timeout(300)
                contexte.close()

        if "remarque" in PARTIES:
            print("7. LA REMARQUE DÉPOSÉE DEPUIS UN ÉTABLI PORTE LE NOM DE CET ÉTABLI")
            contexte, page = entrer("parent-essai", adresse="etabli")
            attendus = {"": "ecran:etabli"}
            page.locator("button.filet").click(); page.wait_for_selector(".bandeau")
            verifier("sur le sommaire, le bandeau nomme l'écran commun", " ".join(page.inner_text(".bandeau .tete strong").split()) == "Écran · etabli", page.inner_text(".bandeau .tete strong"))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            for cle in ETABLIS:
                aller(page, "etabli-" + cle)
                page.locator("button.filet").click(); page.wait_for_selector(".bandeau")
                titre = " ".join(page.inner_text(".bandeau .tete strong").split())
                verifier(f"{cle} : le bandeau dit sur quel établi on est", titre == "Écran · etabli-" + cle, titre)
                page.fill(".bandeau textarea", "Remarque d'essai déposée depuis l'établi « " + cle + " ».")
                page.click(".bandeau .action"); page.wait_for_timeout(700)
                verifier(f"{cle} : le bandeau se ferme", page.locator(".bandeau").count() == 0)
            chemin = pathlib.Path(DONNEES) / "commentaires" / "parent-essai.jsonl"
            lignes = [json.loads(l) for l in chemin.read_text(encoding="utf-8").splitlines() if l.strip()] if chemin.exists() else []
            verifier("le serveur a rangé les trois remarques, chacune sous le nom de son établi", [l["sur"] for l in lignes] == ["ecran:etabli-" + c for c in ETABLIS], [l.get("sur") for l in lignes])
            # Depuis le sommaire puis un établi choisi : le nom suit l'établi, et revient au commun.
            aller(page, "etabli"); page.locator("[data-etabli='electrons']").click(); page.wait_for_timeout(400)
            page.locator("button.filet").click(); page.wait_for_selector(".bandeau")
            verifier("venu du sommaire, le nom suit l'établi choisi", " ".join(page.inner_text(".bandeau .tete strong").split()) == "Écran · etabli-electrons")
            contexte.close()

        if "captures" in PARTIES:
            print("8. LES SIX CAPTURES DU BRIEF, À 390 PX")
            contexte, page = entrer("parent-essai", adresse="etabli-canon", densite=1)
            def photo(nom):
                page.evaluate("scrollTo(0, 0)"); page.wait_for_timeout(300)
                page.screenshot(path=str(CAPTURES / (nom + ".jpg")), full_page=True, type="jpeg", quality=82)
                verifier(nom + ".jpg", (CAPTURES / (nom + ".jpg")).stat().st_size > 50000, (CAPTURES / (nom + ".jpg")).stat().st_size)
            photo("canon-ouverture")
            page.locator("main.etabli section").first.locator("button").nth(2).click(); page.wait_for_timeout(300)
            page.locator("main.etabli button.bouton-principal").scroll_into_view_if_needed(); page.locator("main.etabli button.bouton-principal").click(); page.wait_for_timeout(6600)
            photo("canon-question-3-apres-le-tir")
            aller(page, "etabli-onde"); photo("onde-ouverture")
            aller(page, "etabli-electrons"); photo("electrons-ouverture")
            page.locator("main.etabli nav button").nth(1).click(); page.wait_for_timeout(300); photo("electrons-scene-2")
            page.locator("main.etabli nav button").nth(2).click(); page.wait_for_timeout(300); photo("electrons-scene-3")
            contexte.close()

        nav.close()

    print("ERREURS DE LA PAGE OU DE LA CONSOLE :", erreurs[:5] if erreurs else "aucune")
    if erreurs:
        rates.append("des erreurs dans la console : " + str(erreurs[:3]))
finally:
    serveur.terminate()
    shutil.rmtree(DONNEES, ignore_errors=True)

if rates:
    print(f"\n{len(rates)} VÉRIFICATION(S) RATÉE(S) :")
    for r in rates:
        print("  - " + r)
    sys.exit(1)
print("\nTout est bon.")
