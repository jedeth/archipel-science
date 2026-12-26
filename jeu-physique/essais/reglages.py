# -*- coding: utf-8 -*-
# =============================================================================
# LES RÉGLAGES DU PARENT NE S'EFFACENT PLUS : LE BANC (25/12/2026, PROCHAINE-TRANCHE.md du 23/12, 23 h 45)
# =============================================================================
# Sur le VRAI serveur de l'appli (données jetables), Chrome à la taille d'un téléphone (390 px) :
#   1. LE DÉFAUT DU § 1 REJOUÉ (leo, 4e) : le parent allume la lecture à voix haute et met « les puissances »
#      en chapitre du moment ; puis l'appareil de leo, mis à jour, dépose la copie que l'ancienne page avait
#      laissée en attente, plus récente que la version du serveur. Les deux réglages restent, et la séance
#      de leo est bien celle du chapitre.
#   2. L'INVERSE : le parent éteint la lecture ; une vieille copie qui l'avait allumée est déposée ; elle reste
#      éteinte.
#   3. L'APERÇU CONNAÎT LA CLASSE : le parent ouvre l'écran de noe (CE2), leo (4e) et zoe (2nde) ; « Ma séance »
#      y porte le même programme que sur l'écran de l'enfant, et l'aperçu n'écrit rien. Sur les portes de
#      chaque enfant, la carte « Ma séance » dit le programme de sa classe (plus « dix exercices de vecteurs »).
# Des données jetables (effacées à la fin), aucun compte d'enfant. AVANT : « npm run build ».
#   py -3.12 essais/reglages.py
# Les photos vont dans essais/captures/ (reglages-*.png), que git ignore.
# =============================================================================
import json, os, re, shutil, subprocess, sys, tempfile, time
from datetime import datetime, timedelta, timezone
from playwright.sync_api import sync_playwright
from pathlib import Path
from commun import ouvrir_le_navigateur

ESSAIS = Path(__file__).resolve().parent
CAPTURES = ESSAIS / "captures"
NODE = shutil.which("node") or sys.exit("node est introuvable.")
PORT = "4196"
ICI = "http://127.0.0.1:" + PORT
DATA = tempfile.mkdtemp(prefix="reglages-")

bilan = []
def note(ok, quoi):
    bilan.append(bool(ok))
    print(("  ok   " if ok else "  ÉCHEC ") + quoi, flush=True)

maintenant = datetime.now(timezone.utc)
iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%S.000Z")
os.makedirs(os.path.join(DATA, "progression"), exist_ok=True)
def ecrire(qui, p):
    with open(os.path.join(DATA, "progression", qui + ".json"), "w", encoding="utf-8") as f: json.dump(p, f)
def lire(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), encoding="utf-8") as f: return json.load(f)
def octets(qui):
    with open(os.path.join(DATA, "progression", qui + ".json"), "rb") as f: return f.read()
base = lambda modifieLe: {"version": 2, "modifieLe": modifieLe, "serie": 0, "competences": {}, "historique": [], "sessions": [], "niveauxOuverts": [1], "validees": {}}

ilya_deux_jours = iso(maintenant - timedelta(days=2))
for qui in ["leo", "noe", "zoe"]: ecrire(qui, base(ilya_deux_jours))

serveur = subprocess.Popen([NODE, str(ESSAIS / "serveur_hors_ligne.mjs"), DATA, PORT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8")
assert "prêt" in serveur.stdout.readline()

def code_pour(nav, qui):
    p = nav.new_context()
    p.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
    code = p.request.post(ICI + f"/api/parent/codes/{qui}").json()["code"]
    p.close()
    return code

def connecter(nav, ctx, qui, mdp):
    code = code_pour(nav, qui)
    r = ctx.request.post(ICI + "/api/connexion", data={"identifiant": qui, "motDePasse": mdp}).json()
    if r.get("secondFacteur") == "code": assert ctx.request.post(ICI + "/api/connexion/second-facteur", data={"code": code}).ok

def attendre(condition, delai=20.0):
    fin = time.time() + delai
    while time.time() < fin:
        if condition(): return True
        time.sleep(0.25)
    return False

# Le programme que « Ma séance » annonce sur l'écran « Aujourd'hui » : « Ma séance — Les vecteurs : … ».
def programme_de_la_seance(pg):
    try: pg.wait_for_selector("text=Ta séance", timeout=20000)
    except Exception: return None
    pg.wait_for_timeout(800)
    bloc = pg.locator(".bloc.entrainer .texte")
    if bloc.count() == 0: return None
    m = re.search(r"Ma séance — ([^:]+):", " ".join(bloc.first.inner_text().split()))
    return m.group(1).strip() if m else None

CAPTURES.mkdir(exist_ok=True)
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)

        def page_d_eleve(qui, mdp):
            ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
            connecter(nav, ctx, qui, mdp)
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: erreurs.append(f"{qui} : {str(e)[:300]}"))
            return ctx, pg

        def oui_c_est_le_mien(pg):
            pg.wait_for_timeout(1200)
            if pg.get_by_text("Oui, c'est le mien").count(): pg.get_by_text("Oui, c'est le mien").click(); pg.wait_for_timeout(800)

        # Pose sur l'appareil la copie que l'ancienne page des exercices aurait laissée en attente.
        def laisser_une_copie(pg, qui, copie):
            pg.goto(ICI + "/connexion"); pg.wait_for_timeout(400)
            pg.evaluate("([q, c]) => { localStorage.setItem('algebre.progression.' + q, c); localStorage.setItem('algebre.envoiEnAttente.' + q, '1'); localStorage.setItem('jeu-physique:joueur', JSON.stringify({ compte: q })); }", [qui, json.dumps(copie)])

        par = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="fr-FR")
        par.request.post(ICI + "/api/connexion", data={"identifiant": "parent", "motDePasse": "papa1234"})
        regler = lambda route, corps: par.request.post(ICI + f"/api/parent/{route}/leo", data=corps)

        # ------------------------------------------------------------------------------------------
        print("1. LE DÉFAUT DU § 1 REJOUÉ (leo, 4e)")
        note(regler("lecture-a-voix-haute", {"lectureAVoixHaute": True}).ok and regler("chapitres", {"chapitresDuMoment": {"4e-puissances": "en-ce-moment"}}).ok, "le parent règle les deux")
        leo = lire("leo")
        note(leo.get("lectureAVoixHaute") is True and leo.get("chapitresDuMoment") == {"4e-puissances": "en-ce-moment"}, "au serveur : lecture allumée, 4e-puissances")
        ctx, pg = page_d_eleve("leo", "leo12345")
        copie = {**base(iso(maintenant + timedelta(minutes=30))), "nomApp": "Vieille appli"}   # plus récente que le serveur, sans réglage
        laisser_une_copie(pg, "leo", copie)
        pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
        note(attendre(lambda: lire("leo").get("nomApp") == "Vieille appli", 30), "la copie de l'ancienne page est déposée, et gagne (elle est plus récente)")
        leo = lire("leo")
        note(leo.get("lectureAVoixHaute") is True, f"la lecture à voix haute reste allumée ({leo.get('lectureAVoixHaute')})")
        note(leo.get("chapitresDuMoment") == {"4e-puissances": "en-ce-moment"}, f"le chapitre du moment reste ({leo.get('chapitresDuMoment')})")
        pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
        programme_leo = programme_de_la_seance(pg)
        note(programme_leo is not None and "puissance" in programme_leo.lower(), f"la séance de leo est celle du chapitre (« Ma séance — {programme_leo} »)")
        pg.screenshot(path=str(CAPTURES / "reglages-1-leo.png"))

        # ------------------------------------------------------------------------------------------
        print("2. L'INVERSE : ÉTEINTE PAR LE PARENT, UNE VIEILLE COPIE NE LA RALLUME PAS")
        note(regler("lecture-a-voix-haute", {"lectureAVoixHaute": False}).ok, "le parent éteint la lecture")
        vieille = {**base(iso(maintenant + timedelta(hours=2))), "nomApp": "Copie allumée", "lectureAVoixHaute": True, "montrerEnPreparation": True}
        laisser_une_copie(pg, "leo", vieille)
        pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
        note(attendre(lambda: lire("leo").get("nomApp") == "Copie allumée", 30), "la vieille copie, qui avait la lecture allumée, est déposée")
        leo = lire("leo")
        note("lectureAVoixHaute" not in leo and "montrerEnPreparation" not in leo, f"la lecture reste éteinte, rien d'autre ne s'allume ({sorted(k for k in leo if k in ('lectureAVoixHaute', 'montrerEnPreparation'))})")
        note(leo.get("chapitresDuMoment") == {"4e-puissances": "en-ce-moment"}, "le chapitre du moment reste")
        ctx.close()

        # ------------------------------------------------------------------------------------------
        print("3. L'APERÇU CONNAÎT LA CLASSE : noe (CE2), leo (4e), zoe (2nde)")
        pp = par.new_page()
        pp.on("pageerror", lambda e: erreurs.append("parent : " + str(e)[:300]))
        for qui, mdp in [("noe", "noe12345"), ("leo", "leo12345"), ("zoe", "zoe12345")]:
            ctx, pg = page_d_eleve(qui, mdp)
            pg.goto(ICI + "/"); oui_c_est_le_mien(pg)
            le_sien = programme_de_la_seance(pg)
            # Les portes (l'ancien accueil) : la carte « Ma séance » dit le programme de la classe (25/12/2026).
            pg.goto(ICI + "/jeu-physique/?retour=/#portes"); pg.reload(); pg.wait_for_timeout(2500)
            carte = pg.locator(".porte.seance .sous")
            texte = " ".join(carte.first.inner_text().split()) if carte.count() else ""
            # Le même programme qu'« Aujourd'hui » (une seule source, entrainementDuJour).
            attendu = f"{le_sien}. Dix exercices choisis pour toi" if le_sien else "?"
            note(texte.startswith(attendu), f"portes de {qui} : « {texte[:60]}… » (Aujourd'hui : « {le_sien} »)")
            pg.screenshot(path=str(CAPTURES / f"reglages-4-portes-{qui}.png"))
            ctx.close()
            avant = octets(qui)
            pp.goto(ICI + f"/apercu/{qui}/"); pp.wait_for_timeout(2500); oui_c_est_le_mien(pp)
            vu = programme_de_la_seance(pp)
            note(le_sien is not None and vu == le_sien, f"aperçu de {qui} : « Ma séance — {vu} » (sur son écran : « {le_sien} »)")
            pp.screenshot(path=str(CAPTURES / f"reglages-2-apercu-{qui}.png"), full_page=True)
            note(pp.locator("a", has_text="← Ma page").count() == 1, f"aperçu de {qui} : « ← Ma page » sous la journée")
            # Le parent lance la séance de l'enfant : le premier exercice est celui de son programme.
            if pp.get_by_role("button", name=re.compile("Lancer ma séance|Encore une séance")).count():
                pp.get_by_role("button", name=re.compile("Lancer ma séance|Encore une séance")).first.click()
                try:
                    pp.wait_for_selector(".seance .gabarit", timeout=20000); pp.wait_for_timeout(600)
                    print(f"         premier exercice de la séance de {qui} en aperçu : « {' '.join(pp.inner_text('.seance .gabarit').split())} »")
                    pp.screenshot(path=str(CAPTURES / f"reglages-3-seance-{qui}.png"))
                except Exception:
                    note(False, f"la séance de {qui} s'ouvre en aperçu")
            pp.wait_for_timeout(1000)
            note(octets(qui) == avant, f"l'aperçu de {qui} n'écrit rien")

        # Sans classe connue : le parent qui joue pour lui arrive sur les portes ; la carte ne nomme aucun chapitre.
        pp.goto(ICI + "/jeu-physique/?retour=/"); pp.wait_for_timeout(2500)
        carte = pp.locator(".porte.seance .sous")
        texte = " ".join(carte.first.inner_text().split()) if carte.count() else ""
        note(texte.startswith("Dix exercices choisis pour toi"), f"portes sans classe (le parent) : « {texte[:60]}… »")
        pp.screenshot(path=str(CAPTURES / "reglages-4-portes-sans-classe.png"))
        nav.close()
finally:
    serveur.terminate()
    shutil.rmtree(DATA, ignore_errors=True)

print()
for e in erreurs: print("  ERREUR DE PAGE", e)
print(f"Bilan : {sum(bilan)}/{len(bilan)}" + ("" if not erreurs else f", {len(erreurs)} erreur(s) de page"))
sys.exit(0 if all(bilan) and not erreurs else 1)
