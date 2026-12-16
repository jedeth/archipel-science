# -*- coding: utf-8 -*-
"""
ESSAI DE LA RÉVISION
====================
La boîte à cartes, derrière la porte « Réviser » (REVISION.md, tranche A2 ; voir
src/revision/Revision.svelte et src/revision/boite.js). Une carte gagnée revient poser sa
question : demain, puis dans trois jours, une semaine, trois semaines.

MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python revision.py
    Sans assembler, avec le serveur de développement déjà allumé (« npm run dev ») :
                                       python revision.py --dev
Le script ouvre le jeu dans Chrome, à la taille d'un téléphone, et imprime True ou False à
chaque vérification. Un False désigne ce qui a changé. Les photos vont dans essais/vues/
(revision-*.png).

L'HISTOIRE QUE LE SCRIPT JOUE, EN SIX JOURS
    mercredi 16   une carte est gagnée (« La machine à nombres », étape boite1) : rien à revoir ;
    jeudi 17      elle est proposée ; on la retourne, on répond « Je savais » : dans trois jours ;
    vendredi 18   rien à revoir ;
    dimanche 20   la revoilà ; on répond « Je ne savais plus » : demain ;
    lundi 21      la revoilà, une dernière fois, sans y répondre.

COMMENT LIRE LE SCRIPT
    - L'HORLOGE. Personne n'attend trois jours : Playwright sait avancer l'heure du
      navigateur (page.clock). avancer(1) fait passer un jour, puis recharge la page.
    - GAGNER UNE CARTE. Une carte de l'océan est gagnée quand son étape est traversée. Le
      script ne rejoue pas l'étape (jouer_moule.py le fait) : il écrit l'étape dans le carnet
      du navigateur d'essai, comme jouer_ocean.py. Au démarrage, le jeu la recopie dans son
      journal, datée du jour : c'est la « reprise ».
    - journal() : les faits que le jeu a notés dans le stockage du navigateur.
"""
import json
import sys

from playwright.sync_api import sync_playwright

from commun import ADRESSE, ADRESSE_DE_DEVELOPPEMENT, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

DEV = "--dev" in sys.argv[1:]
BASE = ADRESSE_DE_DEVELOPPEMENT if DEV else ADRESSE
CLE_DU_CARNET = "jeu-physique:parcours:v1"      # la même que dans src/lib/progression.js
CLE_DU_JOURNAL = "jeu-physique:journal:v1"      # la même que dans src/lib/journal.js
CARTE = "boite1"                                # « La machine à nombres », île « La boîte noire »

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

srv = None if DEV else lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        # timezone_id : le navigateur d'essai vit à l'heure de Paris, où que tourne le script.
        contexte = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True,
                                   timezone_id="Europe/Paris", locale="fr-FR")
        page = contexte.new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))

        # L'histoire commence le mercredi 16 décembre 2026, à 17 h, heure de Paris.
        page.clock.install(time="2026-12-16T17:00:00")

        # Ce que la page écrit dans la console du navigateur : c'est là, et seulement là, que
        # Giac (le moteur de calcul) dit qu'il est prêt.
        console = []
        page.on("console", lambda m: console.append(m.text))

        def texte():
            return " ".join(page.inner_text("body").split())

        # Aucun écran de l'enfant ne montre de message technique (« Giac prêt en 229 ms »
        # restait écrit en bas de tous les écrans jusqu'au 16/12/2026).
        def sans_giac(ecran):
            verifier(ecran + " : pas de « Giac » à l'écran", "giac" not in texte().lower() and page.locator("footer").count() == 0)

        def photo(nom):
            page.screenshot(path=f"{VUES}/revision-{nom}.png", full_page=True)

        def journal():
            lu = page.evaluate("(cle) => window.localStorage.getItem(cle)", CLE_DU_JOURNAL)
            return json.loads(lu)["faits"] if lu else []

        def revisions():
            return [(f["sur"], f["resultat"]) for f in journal() if f["fait"] == "carte-revisee"]

        def le_jour():
            return page.evaluate("new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })")

        # Ouvre la porte « Réviser ». L'adresse après « # » n'est lue qu'au chargement.
        def ouvrir_reviser():
            page.goto(BASE + "#reviser")
            page.reload()
            page.wait_for_selector("section.du-jour", timeout=30000 if DEV else 8000)

        # Fait passer des jours, puis rouvre la porte.
        def avancer(jours):
            page.clock.fast_forward(jours * 24 * 3600 * 1000)
            ouvrir_reviser()

        bloc = page.locator("section.du-jour")

        # ------------------------------------------------- mercredi 16 : la carte est gagnée
        print("1. MERCREDI : LA CARTE EST GAGNÉE")
        page.goto(BASE)
        page.evaluate("([cle, valeur]) => window.localStorage.setItem(cle, valeur)",
                      [CLE_DU_CARNET, json.dumps({"traverses": [CARTE], "dernier": CARTE})])
        ouvrir_reviser()
        verifier("l'horloge du navigateur est à mercredi 16", le_jour() == "mercredi 16", le_jour())
        verifier("le journal a repris l'étape", [(f["fait"], f["sur"]) for f in journal()] == [("etape-traversee", CARTE)])
        verifier("le bloc est en tête de la porte", page.locator(".liste > *").first.get_attribute("class").find("du-jour") >= 0)
        verifier("gagnée aujourd'hui : rien à revoir", "Rien à revoir aujourd'hui. Reviens demain." in bloc.inner_text() and bloc.locator("button").count() == 0)
        verifier("le reste de la porte est là", page.locator(".liste button.ligne").count() > 5)
        # Dans « Réviser », un chapitre ne dit plus « 10 étapes se jouent sur 10 · 10 cartes » :
        # le testeur-élève ne savait pas le lire. Le compte reste dans « S'entraîner » (plus bas).
        verifier("dans « Réviser », les chapitres ne comptent plus les étapes", page.locator(".liste button.ligne .etat").count() == 0
                 and "se jouent" not in texte() and "se joue" not in texte())
        sans_giac("la porte « Réviser »")
        photo("1-rien-a-revoir")

        # ------------------------------------------------- la porte « S'entraîner » n'a pas changé
        page.goto(BASE + "#chapitres")
        page.reload()
        page.wait_for_selector(".liste button.ligne")
        verifier("la porte « S'entraîner » n'a pas le bloc", page.locator("section.du-jour").count() == 0)
        verifier("dans « S'entraîner », les chapitres comptent toujours les étapes", page.locator(".liste button.ligne .etat").count() > 5 and "se jouent sur" in texte())
        sans_giac("la porte « S'entraîner »")
        # L'accueil (les trois portes) et la carte du jeu : pas de message technique non plus.
        page.goto(BASE)
        page.reload()
        page.wait_for_timeout(2500)          # le temps que Giac soit prêt : c'est là que le message s'écrivait
        verifier("l'accueil montre les portes", "Réviser" in texte() and "Explorer" in texte())
        sans_giac("l'accueil")
        verifier("Giac est pourtant bien prêt : la console le dit", any("Giac prêt en" in ligne for ligne in console), console[-3:])

        # ------------------------------------------------- jeudi 17 : elle est proposée
        print("2. JEUDI : LA CARTE EST PROPOSÉE, « JE SAVAIS »")
        avancer(1)
        verifier("l'horloge est à jeudi 17", le_jour() == "jeudi 17", le_jour())
        verifier("« Tes cartes du jour : 1 »", "Tes cartes du jour : 1" in bloc.inner_text())
        verifier("le bouton « Revoir »", bloc.get_by_role("button", name="Revoir", exact=True).count() == 1)
        photo("2-entree")
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        page.wait_for_timeout(1200)      # les dessins des cartes arrivent à part
        verifier("la consigne", "Qu'est-ce que cette carte dit ? Dis-le dans ta tête, puis retourne-la." in texte())
        verifier("au recto, rien ne parle encore des trois boutons", "Ton choix décide" not in texte())
        sans_giac("le recto d'une carte")
        verifier("le recto : le titre et la compétence", "La machine à nombres" in page.locator(".la-carte .recto").inner_text() or "LA MACHINE À NOMBRES" in page.locator(".la-carte .recto").inner_text().upper())
        verifier("le dessin est là", page.locator(".la-carte .recto :is(.figure, .dessin) svg > *").count() > 3)
        verifier("la règle est cachée", page.locator(".la-carte .verso:not([inert])").count() == 0)
        # « La machine à nombres » (boite1) est la première carte au NOUVEAU MOULE (tranche M1,
        # 16/12/2026) : la révision la montre en brique, avec ses tenons, et la retourne d'un demi-tour.
        verifier("boite1 est montrée en brique : ses tenons « fournit » et « réclame », pas l'ancienne carte", page.locator(".la-carte .brique").count() == 1
                 and page.locator(".la-carte .carte-de-l-ocean").count() == 0 and page.locator(".la-carte .recto .tranche").count() == 2
                 and page.locator(".la-carte .recto .tranche.haut .nom").inner_text() == "Image et antécédent")
        verifier("ici la brique est une image : ni bouton sous elle, ni tenon à toucher (on révise, on ne se promène pas)",
                 page.locator(".la-carte button").count() == 0 and page.locator(".la-carte .scene").get_attribute("aria-hidden") == "true")
        verifier("un seul bouton : « Retourner »", page.locator(".revision main button").all_inner_texts() == ["Retourner"])
        verifier("la page tient en largeur", page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
        verifier("le bouton se voit sans faire défiler", page.get_by_role("button", name="Retourner", exact=True).bounding_box()["y"] + 48 <= 844)
        photo("3-recto")

        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(80)
        verifier("« Retourner » fait faire un demi-tour à la brique (400 ms)", page.locator(".la-carte .carte").evaluate("(c) => getComputedStyle(c).transitionDuration") == "0.4s"
                 and page.evaluate("document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.brique')).length") >= 1)
        page.wait_for_timeout(900)
        verifier("le verso : la règle", "la règle" in page.locator(".la-carte .verso").inner_text().lower() and "Une fonction est une machine" in page.locator(".la-carte .verso").inner_text())
        deborde = page.locator(".la-carte .verso :is(.panneau, .dos)").evaluate("(e) => e.scrollHeight - e.clientHeight")
        verifier("le verso tient dans son panneau", deborde <= 1, deborde)
        verifier("trois boutons, dans l'ordre", page.locator(".reponses button").all_inner_texts() == ["Je savais", "À moitié", "Je ne savais plus"])
        tailles = page.locator(".reponses button").evaluate_all("(liste) => liste.map((b) => [Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)])")
        verifier("de même taille", len({tuple(t) for t in tailles}) == 1, tailles)
        couleurs = page.locator(".reponses button").evaluate_all("(liste) => liste.map((b) => getComputedStyle(b).backgroundColor + getComputedStyle(b).color + getComputedStyle(b).borderColor)")
        verifier("de même couleur : pas de jugement", len(set(couleurs)) == 1)
        verifier("le dernier bouton se voit sans faire défiler", page.locator(".reponses button").last.bounding_box()["y"] + 48 <= 844)
        # Sous les trois boutons, AVANT de répondre : à quoi sert le choix (le testeur-élève, 16/12/2026).
        sert = page.locator("p.a-quoi-ca-sert")
        verifier("sous les boutons : « Ton choix décide quand la carte revient. »", sert.count() == 1 and sert.inner_text() == "Ton choix décide quand la carte revient."
                 and sert.bounding_box()["y"] > page.locator(".reponses button").last.bounding_box()["y"])
        verifier("cette ligne se voit sans faire défiler", sert.bounding_box()["y"] + sert.bounding_box()["height"] <= 844, sert.bounding_box())
        sans_giac("le verso d'une carte")
        verifier("rien n'est encore noté", revisions() == [])
        photo("4-verso")

        page.get_by_role("button", name="Je savais", exact=True).click()
        page.wait_for_timeout(300)
        verifier("le fait est noté : su", revisions() == [(CARTE, "su")])
        verifier("« On la revoit dans trois jours. »", "On la revoit dans trois jours." in texte())
        verifier("« C'est tout pour aujourd'hui. »", "C'est tout pour aujourd'hui." in texte())
        verifier("plus de bouton de réponse, ni leur ligne", page.locator(".reponses button").count() == 0 and page.locator("p.a-quoi-ca-sert").count() == 0)
        sans_giac("la suite")
        verifier("ni score, ni série", not any(mot in texte().lower() for mot in ["score", "série", "bravo", "points"]))
        photo("5-suite")
        page.get_by_role("button", name="← Accueil").click()
        page.wait_for_timeout(400)
        verifier("« Accueil » ramène aux trois portes", page.locator(".revision").count() == 0 and "Réviser" in texte())

        # ------------------------------------------------- le même soir, le lendemain
        print("3. LE MÊME JOUR, PUIS VENDREDI : RIEN À REVOIR")
        ouvrir_reviser()
        verifier("le soir même : rien à revoir", "Rien à revoir aujourd'hui. Reviens demain." in bloc.inner_text())
        avancer(1)
        verifier("vendredi 18 : rien à revoir", le_jour() == "vendredi 18" and "Rien à revoir aujourd'hui" in bloc.inner_text())
        avancer(1)
        verifier("samedi 19 : rien à revoir", le_jour() == "samedi 19" and "Rien à revoir aujourd'hui" in bloc.inner_text())

        # ------------------------------------------------- dimanche 20 : trois jours après
        print("4. DIMANCHE, TROIS JOURS APRÈS : LA REVOILÀ, « JE NE SAVAIS PLUS »")
        avancer(1)
        verifier("dimanche 20 : « Tes cartes du jour : 1 »", le_jour() == "dimanche 20" and "Tes cartes du jour : 1" in bloc.inner_text())
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        # Quitter au milieu ne perd rien : la carte reste due.
        page.get_by_role("button", name="← Accueil").click()
        ouvrir_reviser()
        verifier("quittée sans répondre, la carte reste due", "Tes cartes du jour : 1" in bloc.inner_text() and revisions() == [(CARTE, "su")])
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(700)
        page.get_by_role("button", name="Je ne savais plus", exact=True).click()
        page.wait_for_timeout(300)
        verifier("le fait est noté : oublie", revisions() == [(CARTE, "su"), (CARTE, "oublie")])
        verifier("« On la revoit demain. »", "On la revoit demain." in texte())
        photo("6-je-ne-savais-plus")

        # ------------------------------------------------- lundi 21 : le lendemain
        print("5. LUNDI, LE LENDEMAIN : LA REVOILÀ")
        avancer(1)
        verifier("lundi 21 : « Tes cartes du jour : 1 »", le_jour() == "lundi 21" and "Tes cartes du jour : 1" in bloc.inner_text())
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(700)
        page.get_by_role("button", name="À moitié", exact=True).click()
        page.wait_for_timeout(300)
        verifier("« à moitié » : elle reste dans sa case, « On la revoit demain. »", "On la revoit demain." in texte() and revisions()[-1] == (CARTE, "a-moitie"))
        faits = journal()
        verifier("les faits de révision sont bien écrits", all(set(f) >= {"id", "quand", "qui", "appareil", "fait", "sur"} for f in faits) and len(faits) == 4)

        # ------------------------------------------------- un écran large
        print("6. UN ÉCRAN LARGE")
        page.set_viewport_size({"width": 1280, "height": 800})
        avancer(1)
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(900)
        hauts = page.locator(".reponses button").evaluate_all("(liste) => liste.map((b) => Math.round(b.getBoundingClientRect().top))")
        verifier("les trois boutons côte à côte", len(set(hauts)) == 1, hauts)
        verifier("le dernier bouton se voit sans faire défiler", page.locator(".reponses button").last.bounding_box()["y"] + 48 <= 800)
        photo("7-ecran-large")

        # ------------------------------------------------- deux cartes : l'une, puis l'autre
        print("7. DEUX CARTES : UNE PAR ÉCRAN")
        page.set_viewport_size({"width": 390, "height": 844})
        # Une deuxième carte, gagnée le mercredi 16 sur un autre appareil : on ajoute son fait
        # au journal, comme s'il venait d'arriver. Elle attend depuis plus longtemps que la
        # première (due depuis le 17) : elle passera devant.
        page.evaluate("""([cle, fait]) => {
            const journal = JSON.parse(window.localStorage.getItem(cle));
            journal.faits.push(fait);
            window.localStorage.setItem(cle, JSON.stringify(journal));
        }""", [CLE_DU_JOURNAL, {"id": "essai-boite2", "quand": "2026-12-16T16:30:00.000Z", "qui": None, "appareil": "autre-appareil",
                                "fait": "etape-traversee", "sur": "boite2"}])
        ouvrir_reviser()
        verifier("« Tes cartes du jour : 2 »", "Tes cartes du jour : 2" in bloc.inner_text())
        bloc.get_by_role("button", name="Revoir", exact=True).click()
        page.wait_for_selector(".revision .la-carte")
        verifier("une carte par écran", page.locator(".la-carte").count() == 1)
        premiere = page.locator(".la-carte .recto .titre").inner_text()
        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(700)
        verifier("au verso, la consigne du recto ne se voit plus", not page.locator("p.consigne").is_visible())
        page.get_by_role("button", name="Je savais", exact=True).click()
        page.wait_for_timeout(300)
        verifier("il en reste une : « Carte suivante », pas encore « C'est tout »", page.get_by_role("button", name="Carte suivante", exact=True).count() == 1 and "C'est tout pour aujourd'hui." not in texte())
        page.get_by_role("button", name="Carte suivante", exact=True).click()
        page.wait_for_timeout(500)
        seconde = page.locator(".la-carte .recto .titre").inner_text()
        verifier("la carte suivante arrive de face, la règle cachée", seconde != premiere and page.locator(".la-carte .verso:not([inert])").count() == 0 and page.locator("p.consigne").is_visible(), premiere + " puis " + seconde)
        # Deux moules dans la même séance : boite2 garde l'ancienne carte, boite1 est une brique.
        verifier("les deux moules se suivent : l'ancienne carte pour boite2, la brique pour boite1", page.locator(".la-carte .brique").count() == 1 and page.locator(".la-carte .carte-de-l-ocean").count() == 0)
        verifier("celle qui attendait depuis le plus longtemps est passée d'abord", seconde.upper() == "LA MACHINE À NOMBRES")
        page.get_by_role("button", name="Retourner", exact=True).click()
        page.wait_for_timeout(700)
        page.get_by_role("button", name="Je savais", exact=True).click()
        page.wait_for_timeout(300)
        verifier("après la dernière : « C'est tout pour aujourd'hui. »", "C'est tout pour aujourd'hui." in texte() and page.get_by_role("button", name="Carte suivante", exact=True).count() == 0)
        verifier("deux faits de plus, un par carte", [r[0] for r in revisions()[-2:]] == ["boite2", CARTE])
        nav.close()
finally:
    if srv is not None:
        arreter_le_serveur(srv)

print("ERREURS :", erreurs if erreurs else "aucune")
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates or erreurs else 0)
