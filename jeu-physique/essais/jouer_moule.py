# Joue les étapes du MOULE, de bout en bout, dans Chrome, à la taille d'un téléphone : le
# pari, les gestes, les trois défis (en se trompant exprès une fois à chacun), la trouvaille,
# la carte gagnée, la porte. Une ligne imprimée par étape.
#
# MODE D'EMPLOI (voir aussi LISEZ-MOI.md, dans ce dossier) :
#   - avant de lancer le script : « npm run build », dans le dossier jeu-physique ;
#   - toutes les îles :      python jouer_moule.py
#   - quelques îles :        python jouer_moule.py zero recette
#   - une seule étape :      python jouer_moule.py zero3
#   - sans photos (rapide) : python jouer_moule.py --sans-photos
#   - sans assembler :       python jouer_moule.py --dev zero
#     (« --dev » parle au serveur de développement déjà allumé sur le port 5173, sans rien
#     lancer ni arrêter : c'est le mode des rédacteurs, qui écrivent à plusieurs en même temps)
# CE QUE CE SCRIPT A DE PARTICULIER : il ne connaît aucune étape. Il lit les fiches (par
# fiches_du_moule.mjs) et joue ce qu'elles décrivent. Une fiche ajoutée est donc essayée sans
# rien changer ici. Les photos (dossier « vues », « moule-<étape>-… ») servent à relire les
# dessins : la scène entière, puis chaque défi réussi.
import json
import shutil
import subprocess
import sys
from playwright.sync_api import sync_playwright
from commun import VUES, ESSAIS, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

demandes = [mot for mot in sys.argv[1:] if not mot.startswith("--")]
PHOTOS = "--sans-photos" not in sys.argv
DEV = "--dev" in sys.argv
ADRESSE = "http://localhost:5173/apercu-du-moule.html" if DEV else "http://localhost:4174/"
ATTENTE = 30000 if DEV else 8000

# Les fiches, lues par Node (ce sont des fichiers JavaScript).
sortie = subprocess.run([shutil.which("node"), str(ESSAIS / "fiches_du_moule.mjs")], capture_output=True, text=True, check=True).stdout
FICHES = json.loads(sortie)
# Un mot demandé est une île (« zero ») ou une seule étape (« zero3 »).
iles = [ile for ile in FICHES if not demandes or ile in demandes or any(mot in FICHES[ile] for mot in demandes)]
def a_jouer(ile, nom): return not demandes or ile in demandes or nom in demandes

# Écrit un nombre comme un enfant le taperait : avec une virgule.
def ecrire(nombre):
    texte = str(int(nombre)) if float(nombre).is_integer() else str(nombre)
    return texte.replace(".", ",")

srv = None if DEV else lancer_le_serveur()
rates = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        page = nav.new_context(viewport={"width": 384, "height": 750}, device_scale_factor=2, has_touch=True).new_page()
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:200]))

        def texte(): return " ".join(page.locator("main").inner_text().split())
        def propre(phrase): return " ".join(phrase.split())
        def bouton(nom, attente=150): page.get_by_role("button", name=nom, exact=True).first.click(); page.wait_for_timeout(attente)
        def present(nom): return page.get_by_role("button", name=nom, exact=True).count() > 0
        def vue(nom):
            if PHOTOS: page.screenshot(path=f"{VUES}/moule-{nom}.png", full_page=True)
        # Touche une réponse (ou un élément) par son texte, dans la liste affichée.
        def toucher(libelle): page.locator("main button", has_text=libelle).filter(has=page.locator(f"xpath=self::*[normalize-space(.)={json.dumps(propre(libelle))}]")).first.click(); page.wait_for_timeout(120)
        def toucher_element(rang): page.locator("main .liste button").nth(rang).click(); page.wait_for_timeout(100)

        for ile in iles:
            for nom, fiche in FICHES[ile].items():
                if not a_jouer(ile, nom): continue
                soucis = []
                def verifier(quoi, vrai):
                    if not vrai: soucis.append(quoi)
                page.goto("about:blank")
                page.goto(f"{ADRESSE}#{nom}"); page.wait_for_selector("main .ecran-consigne", timeout=ATTENTE)
                page.wait_for_timeout(200)

                # ---- La scène : l'accroche, le pari, les gestes --------------------------
                t = texte()
                verifier("accroche", all(propre(phrase) in t for phrase in fiche["accroche"]))
                pari = fiche["pari"]
                # On parie faux une étape sur deux, pour lire les deux sortes de relecture.
                faux = [r for r in pari["reponses"] if r["id"] != pari["bonne"]]
                choisie = faux[0] if len(nom) % 2 == 0 else next(r for r in pari["reponses"] if r["id"] == pari["bonne"])
                page.locator("main .choix button").nth(pari["reponses"].index(choisie)).click(); page.wait_for_timeout(150)
                verifier("pari noté", "Pari noté" in texte())
                for geste in fiche["gestes"]:
                    verifier("bouton " + geste["bouton"], present(geste["bouton"]))
                    page.locator("main .ecran-panneau > button.bouton-principal").last.click(); page.wait_for_timeout(250)
                    verifier("geste", propre(geste["texte"]) in texte())
                t = texte()
                verifier("relecture du pari", propre(pari["relectures"][choisie["id"]]) in t)
                if "aRefaire" in fiche: verifier("à refaire", propre(fiche["aRefaire"]) in t)
                page.wait_for_timeout(350)
                vue(f"{nom}-1-scene")
                bouton("À toi", 250)

                # ---- Les trois défis ------------------------------------------------------
                for rang, defi in enumerate(fiche["defis"]):
                    etiquette = f"défi {rang + 1}"
                    t = texte()
                    verifier(etiquette + " consigne", propre(defi["consigne"]) in t and f"défi {rang + 1} sur 3" in t.lower())
                    suite = "J'ai fini" if rang == 2 else "Défi suivant"
                    genre = defi["type"]
                    if genre == "choix":
                        ids = [r["id"] for r in defi["reponses"]]
                        mauvaise = next(i for i in ids if i != defi["bonne"])
                        page.locator("main .choix button").nth(ids.index(mauvaise)).click(); page.wait_for_timeout(150)
                        verifier(etiquette + " erreur", propre(defi["relectures"][mauvaise]) in texte() and not present(suite))
                        page.locator("main .choix button").nth(ids.index(defi["bonne"])).click(); page.wait_for_timeout(150)
                        verifier(etiquette + " réussite", propre(defi["relectures"][defi["bonne"]]) in texte())
                    elif genre == "nombre":
                        case = page.locator("main input")
                        indices = defi.get("indices", {})
                        # L'erreur : celle d'un indice s'il y en a un, sinon un nombre voisin.
                        fausse = next(iter(indices), None)
                        attendu_rate = indices[fausse] if fausse is not None else defi["rate"]
                        if fausse is None: fausse = ecrire(defi["attendu"] + 1000)
                        case.fill(ecrire(float(fausse.replace(",", ".").replace("−", "-")))); bouton("Valider")
                        verifier(etiquette + " erreur", propre(attendu_rate) in texte() and not present(suite))
                        case.fill("abc"); bouton("Valider")
                        verifier(etiquette + " illisible", "avec des chiffres" in texte())
                        case.fill(ecrire(defi["attendu"])); bouton("Valider")
                        verifier(etiquette + " réussite", propre(defi["reussi"]) in texte())
                    elif genre == "ranger":
                        ids = [e["id"] for e in defi["elements"]]
                        for rang_e in range(len(ids)): toucher_element(rang_e)        # dans l'ordre affiché : faux
                        verifier(etiquette + " erreur", propre(defi["rate"]) in texte() and not present(suite))
                        bouton("Effacer")
                        for i in defi["ordre"]: toucher_element(ids.index(i))
                        verifier(etiquette + " réussite", propre(defi["reussi"]) in texte())
                    elif genre == "atelier":
                        # Le script ne sait pas lancer un palet du doigt : il demande d'abord le coup de
                        # pouce, puis tient l'objectif pour atteint par l'événement prévu pour les essais.
                        bouton("Un coup de pouce")
                        verifier(etiquette + " coup de pouce", propre(defi["rate"]) in texte() and not present(suite))
                        page.locator("main [data-atelier]").first.dispatch_event("atelier-reussir"); page.wait_for_timeout(200)
                        verifier(etiquette + " réussite", propre(defi["reussi"]) in texte())
                    elif genre == "cocher":
                        ids = [e["id"] for e in defi["elements"]]
                        for rang_e in range(len(ids)): toucher_element(rang_e)        # tout coché : faux
                        bouton("Valider")
                        verifier(etiquette + " erreur", propre(defi["rate"]) in texte() and not present(suite))
                        for i in ids:
                            if i not in defi["bonnes"]: toucher_element(ids.index(i))  # on décoche les intrus
                        bouton("Valider")
                        verifier(etiquette + " réussite", propre(defi["reussi"]) in texte())
                    vue(f"{nom}-2-defi{rang + 1}")
                    verifier(etiquette + " suite", present(suite))
                    if present(suite): bouton(suite, 250)

                # ---- La trouvaille, la carte, la porte ------------------------------------
                t = texte()
                verifier("trouvaille", "Ta trouvaille" in t and all(propre(m["mot"]) in t and propre(m["texte"]) in t for m in fiche["mots"]))
                vue(f"{nom}-3-trouvaille")
                if present("Continuer"): bouton("Continuer", 700)
                verifier("carte", "Tu gagnes une carte" in texte() and page.locator(".cadre svg").count() >= 1)
                vue(f"{nom}-4-carte")
                if present("Continuer"): bouton("Continuer", 250)
                t = texte()
                verifier("porte", ("Une porte s'ouvre" in t or "Tu as fait le tour de l'île" in t) and "Fin de l'étape" in t)
                vue(f"{nom}-5-porte")
                traversees = page.evaluate("JSON.stringify(Object.values(localStorage))")
                verifier("étape notée traversée", '"' + nom + '"' in traversees.replace("\\", ""))
                print(f"  {nom} :", "True" if not soucis else "FAUX " + " | ".join(soucis))
                if soucis: rates.append(nom)
        print("ÉTAPES FAUTIVES :", rates or "aucune")
        print("ERREURS :", erreurs or "aucune")
        nav.close()
finally:
    if srv is not None: arreter_le_serveur(srv)
