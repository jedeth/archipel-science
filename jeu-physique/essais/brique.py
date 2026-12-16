# -*- coding: utf-8 -*-
"""
ESSAI DE LA BRIQUE
==================
Le nouveau moule de carte (MOULE-DE-LA-BRIQUE.md § 10, tranche M0 ; voir
src/composants/Brique.svelte et src/ocean/brique.js). La page de démonstration
« #brique-boite1 » montre une carte dans ses deux tailles, ses deux faces et ses quatre états.

MODE D'EMPLOI
    1. Dans le dossier jeu-physique :  npm run build
    2. Dans le dossier essais       :  python brique.py
    Sans assembler, avec le serveur de développement déjà allumé (« npm run dev ») :
                                       python brique.py --dev
Le script imprime True ou False à chaque vérification. Les photos vont dans essais/vues/
(brique-*.png), une par brique.

CE QU'IL VÉRIFIE, sur un téléphone (390 points de large) puis sur un écran large :
    - les deux polices du moule sont chargées, depuis le jeu lui-même (rien du réseau) ;
    - RIEN NE DÉBORDE : ni le recto, ni le verso, ni un tenon, ni la page ;
    - LES TENONS TIENNENT SUR UNE LIGNE ;
    - LE CONTRASTE : chaque texte d'une brique se lit à 4,5 pour 1 au moins sur son fond ;
    - ce que chaque taille et chaque état montre ou cache (§ 3 du moule) ;
    - l'ancienne carte, à côté, n'a pas changé.

COMMENT LE CONTRASTE EST MESURÉ. Dans la page, pour chaque morceau de texte d'une brique,
on lit sa couleur, puis on remonte de parent en parent jusqu'au premier fond qui n'est pas
transparent. Le contraste des deux couleurs se calcule avec la formule du W3C (la même que
dans brique.js). Un texte caché n'est pas mesuré.
"""
import sys

from playwright.sync_api import sync_playwright

from commun import ADRESSE, ADRESSE_DE_DEVELOPPEMENT, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

DEV = "--dev" in sys.argv[1:]
BASE = ADRESSE_DE_DEVELOPPEMENT if DEV else ADRESSE

rates = []
def verifier(quoi, vrai, detail=""):
    print("  " + quoi + " :", vrai, detail)
    if not vrai:
        rates.append(quoi)

# Ce script tourne DANS la page. Il rend, pour une brique, tout ce qu'on veut mesurer.
MESURER = r"""
(brique) => {
  const lum = (c) => { const v = c.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const lire = (texte) => { const m = /rgba?\(([^)]+)\)/.exec(texte); const n = m[1].split(/[ ,\/]+/).map(Number); return { rvb: n.slice(0, 3), alpha: n.length > 3 ? n[3] : 1 }; };
  const fondDe = (el) => { for (let e = el; e; e = e.parentElement) { const f = lire(getComputedStyle(e).backgroundColor); if (f.alpha > 0.99) return f.rvb; } return [255, 255, 255]; };
  const visible = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; };
  // Les textes : chaque élément qui porte directement des lettres.
  const faibles = [];
  let mesures = 0;
  for (const el of brique.querySelectorAll('.carte *')) {
    if (el.closest('svg') || el.closest('.katex') || !visible(el)) continue;
    const aDuTexte = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== '');
    if (!aDuTexte) continue;
    const style = getComputedStyle(el);
    if (Number(style.opacity) < 1 || el.closest('.inconnue')) continue;     // le grand « ? » d'une silhouette est un dessin, pas un texte
    const a = lum(lire(style.color).rvb), b = lum(fondDe(el));
    const contraste = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    mesures += 1;
    if (contraste < 4.5) faibles.push(el.className + ' « ' + el.textContent.trim().slice(0, 30) + ' » : ' + contraste.toFixed(2));
  }
  const boite = (sel) => brique.querySelector(sel);
  const deborde = (el) => (el ? Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth) : 0);
  const carte = boite('.carte').getBoundingClientRect();
  const tenons = [...brique.querySelectorAll('.tenon:not(.vide)')].map((t) => {
    const r = t.getBoundingClientRect(); const s = getComputedStyle(t);
    return { texte: t.textContent.trim(), coupe: t.scrollWidth > t.clientWidth + 1, uneLigne: s.whiteSpace === 'nowrap', dans: r.left >= carte.left - 0.5 && r.right <= carte.right + 0.5 };
  });
  // Ce qui dépasse de la carte, en bas ou à droite : rien ne doit.
  let horsCarte = 0;
  for (const el of brique.querySelectorAll('.carte *')) { if (!visible(el) || el.closest('svg')) continue; const r = el.getBoundingClientRect(); horsCarte = Math.max(horsCarte, r.bottom - carte.bottom, r.right - carte.right, carte.left - r.left, carte.top - r.top); }
  return {
    rapport: carte.width / carte.height, largeur: carte.width,
    mesures, faibles, tenons, horsCarte,
    debordeMilieu: deborde(boite('.milieu')), debordeDos: deborde(boite('.dos')),
    texte: boite('.carte').innerText.replace(/\s+/g, ' ').trim(),
    etoiles: [...brique.querySelectorAll('.etoiles span')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent).join(''),
    police: getComputedStyle(boite('.titre') ?? boite('.titre-du-verso')).fontFamily, policeDuTexte: getComputedStyle(boite('.carte')).fontFamily,
    corps: boite('.dos') ? boite('.dos').style.getPropertyValue('--corps') : null,
    vide: boite('.dos') ? boite('.dos').clientHeight - [...boite('.dos').children].reduce((bas, e) => Math.max(bas, e.offsetTop + e.offsetHeight), 0) + boite('.dos').offsetTop : null,
  };
}
"""

srv = None if DEV else lancer_le_serveur()
erreurs = []
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        for nom_de_l_ecran, largeur, hauteur in [("telephone", 390, 844), ("large", 1280, 900)]:
            print("=== " + nom_de_l_ecran.upper() + " (" + str(largeur) + " points de large) ===")
            contexte = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2, has_touch=True, locale="fr-FR")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            # Tout ce que la page demande au réseau : rien ne doit venir d'ailleurs que du jeu.
            demandes = []
            page.on("request", lambda r: demandes.append(r.url))
            page.goto(BASE + "#brique-boite1")
            page.reload()
            page.wait_for_selector("[data-brique=grande-recto] .carte", timeout=30000 if DEV else 10000)
            page.wait_for_function("document.querySelector('[data-brique=grande-recto] .dessin svg') !== null")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(1200)

            def mesurer(nom):
                return page.locator(f"[data-brique={nom}] .brique").evaluate(MESURER)

            # « sous » : le nom de la photo, quand ce n'est pas celui de la brique.
            def photo(nom, sous=None):
                page.locator(f"[data-brique={nom}] .brique").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-{sous or nom}.png")

            # ---------------------------------------------------------- les polices, le réseau
            print("1. LES POLICES ET LE RÉSEAU")
            for police in ['800 20px "Bricolage Grotesque"', '600 20px "Bricolage Grotesque"', '400 20px "Literata"', '600 20px "Literata"', 'italic 400 20px "Literata"']:
                verifier("chargée : " + police, page.evaluate("(p) => document.fonts.check(p)", police))
            ailleurs = [u for u in demandes if not u.startswith(BASE) and not u.startswith("data:")]
            verifier("rien n'est demandé hors du jeu", ailleurs == [], ailleurs[:3])
            verifier("les polices viennent du jeu", sum(1 for u in demandes if "bricolage-grotesque" in u or "literata" in u) >= 4)
            verifier("la page tient en largeur", page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))

            # ---------------------------------------------------------- chaque brique
            print("2. CHAQUE BRIQUE : PROPORTIONS, DÉBORDEMENTS, TENONS, CONTRASTE")
            toutes = ["grande-recto", "grande-verso", "petite-recto", "petite-verso", "etat-gagnee", "etat-a-gagner", "etat-silhouette", "etat-talon", "retournable"]
            m = {}
            for nom in toutes:
                m[nom] = mesurer(nom)
                photo(nom)
                b = m[nom]
                verifier(nom + " : les proportions de l'A6 (105 sur 148)", abs(b["rapport"] - 105 / 148) < 0.005, round(b["rapport"], 4))
                verifier(nom + " : rien ne déborde", b["debordeMilieu"] <= 1 and b["debordeDos"] <= 1 and b["horsCarte"] <= 1, (b["debordeMilieu"], b["debordeDos"], round(b["horsCarte"], 1)))
                verifier(nom + " : les tenons tiennent sur une ligne, entiers, dans la carte",
                         all(not t["coupe"] and t["dans"] and t["uneLigne"] for t in b["tenons"]), [t["texte"] for t in b["tenons"]])
                verifier(nom + " : contraste 4,5 pour 1 sur chaque texte (" + str(b["mesures"]) + " mesurés)", b["mesures"] > 0 and b["faibles"] == [], b["faibles"][:4])
                verifier(nom + " : Bricolage pour le titre, Literata pour le texte", "Bricolage Grotesque" in b["police"] and "Literata" in b["policeDuTexte"])

            # ---------------------------------------------------------- ce que chaque face porte
            print("3. CE QUE LA BRIQUE PORTE")
            recto, verso = m["grande-recto"], m["grande-verso"]
            verifier("recto : elle fournit « Image et antécédent »", [t["texte"] for t in recto["tenons"]][0] == "Image et antécédent" and "FOURNIT" in recto["texte"].upper())
            verifier("recto : elle réclame « Une fonction »", [t["texte"] for t in recto["tenons"]][-1] == "Une fonction" and "RÉCLAME" in recto["texte"].upper())
            verifier("recto : l'île, le niveau, trois étoiles pleines", "LA BOÎTE NOIRE" in recto["texte"].upper() and "Lycée · seconde" in recto["texte"] and recto["etoiles"] == "★★★", recto["etoiles"])
            verifier("recto : la nature, le titre, le résumé", "UN OBJET" in recto["texte"].upper() and "La machine à nombres" in recto["texte"] and "Une machine à nombres : à chaque nombre qui entre" in recto["texte"])
            verifier("recto : le pied dit la nature, la date et l'étape", "un objet · 1837" in recto["texte"] and "étape 1" in recto["texte"])
            verifier("recto : ni la règle, ni l'adresse", "LA RÈGLE" not in recto["texte"].upper() and "tableur" not in recto["texte"])
            verifier("le dessin est là, sans dégradé", page.locator("[data-brique=grande-recto] .dessin svg > *").count() > 3
                     and page.locator("[data-brique=grande-recto] .dessin svg [fill^='url(']").evaluate_all("(liste) => liste.every((e) => getComputedStyle(e).fill === 'none')"))
            verifier("verso : la règle, la phrase, la pastille entière, l'adresse, le pied", all(mot in verso["texte"] for mot in
                     ["Une fonction est une machine", "Je suis la boîte", "Euler (1748) exigeait une formule.", "Dans un tableur", "réclame : Une fonction", "fournit : Image et antécédent"]))
            verifier("verso : la date de la pastille est écrite à part", page.locator("[data-brique=grande-verso] .date").inner_text() == "1837")
            verifier("verso : le texte remplit la brique (peu de vide en bas)", verso["vide"] is not None and verso["vide"] < 0.22 * verso["largeur"] * 148 / 105, (verso["corps"], round(verso["vide"])))

            print("4. LA PETITE BRIQUE COUPE")
            petit = m["petite-verso"]
            verifier("petite, verso : ni adresse, ni pied", "tableur" not in petit["texte"] and "réclame :" not in petit["texte"])
            verifier("petite, verso : la règle et la phrase y sont", "Une fonction est une machine" in petit["texte"] and "Je suis la boîte" in petit["texte"])
            verifier("petite, verso : le texte est écrit plus gros que sur la grande", float(petit["corps"]) >= float(verso["corps"]), (petit["corps"], verso["corps"]))
            verifier("petite, recto : les mêmes tenons", [t["texte"] for t in m["petite-recto"]["tenons"]] == [t["texte"] for t in recto["tenons"]])

            print("5. LES QUATRE ÉTATS")
            verifier("gagnée : étoiles pleines, et un ✓ sur ce qu'elle possède", m["etat-gagnee"]["etoiles"] == "★★★" and "✓" in m["etat-gagnee"]["texte"])
            verifier("à gagner : étoiles vides, pas de ✓, tout le reste", m["etat-a-gagner"]["etoiles"] == "☆☆☆" and "✓" not in m["etat-a-gagner"]["texte"] and "Une machine à nombres" in m["etat-a-gagner"]["texte"])
            sil = m["etat-silhouette"]
            verifier("silhouette : le titre seul (ni résumé, ni étoiles, ni tenon, ni dessin)", "La machine à nombres" in sil["texte"] and "chaque nombre" not in sil["texte"]
                     and sil["etoiles"] == "" and sil["tenons"] == [] and page.locator("[data-brique=etat-silhouette] .dessin svg").count() == 0)
            talon = m["etat-talon"]
            verifier("talon : gris pointillé, tenons du haut vides, la phrase du moule", "personne ne l'a encore dessinée ; tu es à 3 briques d'elle" in talon["texte"]
                     and page.locator("[data-brique=etat-talon] .face").evaluate("(e) => getComputedStyle(e).borderTopStyle") == "dashed"
                     and page.locator("[data-brique=etat-talon] .bande.haut .tenon.vide").count() == 1)
            verifier("ni score, ni verrou, sur aucune brique", not any(mot in " ".join(b["texte"] for b in m.values()).lower() for mot in ["score", "points", "verrou", "🔒", "bravo"]))

            print("6. RETOURNER, ET CE QUI NE CHANGE PAS")
            bouton = page.locator("[data-brique=retournable] button.retourner")
            verifier("une brique retournable a son bouton ; les autres sont des images", bouton.count() == 1 and bouton.inner_text().strip().endswith("Retourner la brique")
                     and page.locator("[data-brique=grande-recto] .scene").get_attribute("aria-hidden") == "true" and page.locator("[data-brique=retournable] .scene").get_attribute("aria-hidden") is None)
            bouton.click()
            page.wait_for_timeout(600)
            apres = mesurer("retournable")
            verifier("le bouton montre le verso, qui ne déborde pas", "Une fonction est une machine" in apres["texte"] and apres["debordeDos"] <= 1 and bouton.inner_text().strip().endswith("Revoir le recto"))
            photo("retournable", "retournee")
            bouton.click()
            page.wait_for_timeout(300)
            verifier("et le recto revient", "fournit" in mesurer("retournable")["texte"].lower())
            ancienne = page.locator("[data-brique=ancienne] .carte-de-l-ocean")
            verifier("l'ancienne carte, à côté, est toujours la sienne (800 sur 1120, sa police, son dégradé)",
                     abs(ancienne.locator(".carte").evaluate("(e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height") - 800 / 1120) < 0.005
                     and "Bangers" in ancienne.locator(".titre").evaluate("(e) => getComputedStyle(e).fontFamily")
                     and ancienne.locator(".figure svg [fill^='url(']").evaluate_all("(liste) => liste.length > 0 && liste.some((e) => getComputedStyle(e).fill !== 'none')"))
            page.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-page.png", full_page=True)

            # ---------------------------------------------------------- la planche à imprimer
            print("7. LA PLANCHE : A6, QUATRE PAR A4, LES VERSOS EN MIROIR")
            page.goto(BASE + "#ocean-cartes")
            page.reload()
            page.wait_for_selector("[data-planche=briques] .feuille", timeout=30000 if DEV else 10000)
            page.wait_for_timeout(1500)
            feuilles = page.locator("[data-planche=briques] .feuille")
            cases = feuilles.evaluate_all("(liste) => liste.map((f) => [f.dataset.face, [...f.querySelectorAll('.case-a6')].map((c) => c.dataset.etape)])")
            verifier("une feuille de rectos, puis une feuille de versos, de quatre cases", [c[0] for c in cases] == ["rectos", "versos"] and all(len(c[1]) == 4 for c in cases), cases)
            verifier("au recto, boite1 est en haut à gauche ; au verso, en haut à droite", cases[0][1] == ["boite1", "", "", ""] and cases[1][1] == ["", "boite1", "", ""], cases)
            verifier("la feuille a les proportions d'une page A4", abs(feuilles.first.evaluate("(e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height") - 210 / 296) < 0.01)
            verifier("la case des versos montre bien le verso", "Une fonction est une machine" in feuilles.nth(1).inner_text()
                     and feuilles.nth(1).locator(".bande").count() == 0 and feuilles.first.locator(".bande").count() == 2)
            dans_l_ile = page.locator("li[data-etape=boite1] .paire")
            dans_l_ile.scroll_into_view_if_needed()
            page.wait_for_timeout(800)
            verifier("dans la planche de relecture, boite1 est montrée en brique ; sa voisine boite2 garde l'ancienne carte",
                     dans_l_ile.locator(".brique").count() == 2 and dans_l_ile.locator(".carte-de-l-ocean").count() == 0
                     and page.locator("li[data-etape=boite2] .paire .carte-de-l-ocean").count() == 2 and page.locator("li[data-etape=boite2] .paire .brique").count() == 0)
            feuilles.first.scroll_into_view_if_needed()
            feuilles.first.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-feuille-rectos.png")
            feuilles.nth(1).screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-feuille-versos.png")
            contexte.close()
        nav.close()
finally:
    if srv is not None:
        arreter_le_serveur(srv)

print("ERREURS :", erreurs if erreurs else "aucune")
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates or erreurs else 0)
