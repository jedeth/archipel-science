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
import json
import sys

from playwright.sync_api import sync_playwright

from commun import ADRESSE, ADRESSE_DE_DEVELOPPEMENT, VUES, lancer_le_serveur, arreter_le_serveur, ouvrir_le_navigateur

DEV = "--dev" in sys.argv[1:]
BASE = ADRESSE_DE_DEVELOPPEMENT if DEV else ADRESSE

# Les seize cartes de la tranche M4a (PROCHAINE-TRANCHE.md du 16/12, 19 h 30) : les lots 1 et 3 du lycée.
M4A = ["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9",
       "zero8", "zero9", "racine9", "recette9", "balance8", "robot11", "robot12"]
# Les neuf de la tranche M4b (PROCHAINE-TRANCHE.md du 16/12, 20 h 15) : le lot 2, la physique du lycée.
M4B = ["tambour2", "tambour3", "tambour4", "tambour5", "tambour7", "rayon9", "rayon10", "rayon11", "rayon14"]
# Les huit de la tranche M4c (PROCHAINE-TRANCHE.md du 16/12, 22 h) : le lot 5, maths et informatique.
M4C = ["tresor7", "tresor11", "tresor12", "compas12", "des11", "sondage9", "python7", "python12"]
# Les douze de la tranche M4d (PROCHAINE-TRANCHE.md du 17/12, 11 h 15) : le lot 4, la chimie.
M4D = ["tableau7", "tableau8", "tableau9", "tableau10", "coeur9", "coeur10", "douzaine2", "douzaine3", "douzaine4", "douzaine5", "douzaine6", "douzaine9"]
# Les quinze de la tranche M4e (PROCHAINE-TRANCHE.md du 17/12, 12 h 10) : les lots 6 à 9, la fin de la seconde.
M4E = ["chute11", "chaud13", "circuit12", "circuit13", "balance10", "balance11", "geants10", "sondage10", "robot13", "tresor13",
       "chute12", "circuit14", "tri13", "carbone12", "robot10"]
# Les cinq de la première, P1 (PROCHAINE-TRANCHE.md du 17/12, 14 h 10) : la dérivation, en-tête « Lycée · première ».
P1 = ["pente3", "pente4", "pente5", "pente6", "chute6"]
# Et les six de P2 (17/12, 16 h 30) : la trigonométrie, « Lycée · première » aussi.
P2 = ["roue2", "roue3", "roue4", "roue5", "roue6", "roue7"]
# Et les cinq de P4a (17/12, 20 h 15) : la chimie, le bloc structure, « Lycée · première » aussi.
P4A = ["tableau11", "carbone2", "carbone3", "carbone4", "carbone5"]
# Et les sept de P4b (18/12, 14 h 15) : la chimie, mesurer et transformer, « Lycée · première » aussi.
P4B = ["douzaine7", "douzaine8", "douzaine10", "rouille6", "rouille7", "chou8", "vite7"]
# Et les sept de P3 (19/12, sans brief) : l'algèbre et les probabilités, « Lycée · première » aussi.
P3 = ["escaliers9", "boule5", "balance9", "tresor8", "tresor9", "des7", "des10"]
# Et les trois de P5 (19/12, PROCHAINE-TRANCHE.md) : la fin de P5 et l'île des charges, « Lycée · première » aussi.
P5 = ["chaud9", "circuit11", "charges1"]
# Et les cinq du Courant qui tourne (22/12, OCEAN-APPLIQUE-COURANT.md), la première île de l'océan des notions appliquées. Sans
# parcours, l'en-tête dit la classe du cycle de leur notion : « Lycée · première » pour la valeur efficace, « Lycée · terminale » sinon.
COURANT = ["alternatif1", "alternatif2", "alternatif3", "alternatif4", "alternatif5"]
def classe_attendue(etape):
    if etape in COURANT: return "Lycée · première" if etape == "alternatif2" else "Lycée · terminale"
    return "Lycée · première" if etape in P1 + P2 + P3 + P4A + P4B + P5 else "Lycée · seconde"

# M4c : le plus petit texte d'une partie de la page, en pixels. Chaque élément visible qui porte
# directement des lettres, hors des dessins (svg) : sa taille de police. Rend [corps, texte] du plus petit.
PLUS_PETIT_TEXTE = """(racines) => {
  let min = [999, ''];
  for (const racine of racines) for (const el of [racine, ...racine.querySelectorAll('*')]) {
    // Ni les dessins, ni la face qu'on ne voit pas (« inert », derrière), ni l'intérieur d'une formule
    // (KaTeX y pose des espaces vides de corps 1, qui ne sont pas du texte).
    if (el.closest('svg') || el.closest('.face[inert]') || el.closest('.katex')) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === 'none' || s.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.replace(/[\\s\\u200b]/g, '') !== '')) continue;
    const corps = parseFloat(s.fontSize);
    if (corps < min[0]) min = [corps, el.className + ' « ' + el.textContent.trim().slice(0, 30) + ' »'];
  }
  return min;
}"""

# M4c : ce que montre une vignette. Le titre tient-il en deux lignes sans être coupé ; à quel corps.
VIGNETTE = """(b) => {
  const titre = b.querySelector('.face.recto .titre');
  const lignes = Math.round(titre.scrollHeight / parseFloat(getComputedStyle(titre).lineHeight));
  return { vignette: b.classList.contains('vignette'), corpsDuTitre: parseFloat(getComputedStyle(titre).fontSize),
    lignes, coupe: titre.scrollHeight > titre.clientHeight + 1,
    noms: b.querySelectorAll('.face.recto .nom, .face.recto .mot').length, resume: b.querySelectorAll('.face.recto .resume').length,
    pied: b.querySelectorAll('.face.recto .pied').length, ile: b.querySelectorAll('.face.recto .entete .ile, .face.recto .entete .niveau').length,
    etoiles: b.querySelectorAll('.face.recto .etoiles').length, cartouche: b.querySelectorAll('.face.recto .cartouche').length };
}"""

# M4b, la rangée repliée : pour chaque tranche d'un album, son titre est-il coupé (débordant, ou
# caché), à quel corps, et quel est le plus faible contraste de ses écritures (titre, étoiles,
# distance) sur le fond qu'elles ont vraiment (le premier fond non transparent en remontant).
CONTROLER_LES_TRANCHES = """(liste) => {
  const rvb = (c) => (c.match(/[\\d.]+/g) || []).slice(0, 4).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let x = e; x; x = x.parentElement) { const c = rvb(getComputedStyle(x).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c; } return [255, 255, 255]; };
  const contraste = (e) => { const a = lum(rvb(getComputedStyle(e).color)), b = lum(fond(e)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  return liste.map((t) => {
    const titre = t.querySelector('.titre');
    const ecrits = [...t.querySelectorAll('.titre, .etoiles, .distance')];
    // M4c : un mot du titre coupé en deux lignes (« vecte / ur ») compte comme un titre coupé.
    const motCoupe = (() => { const n = titre.firstChild; if (!n || n.nodeType !== 3) return false; const r = document.createRange(); let i = 0;
      for (const mot of n.textContent.split(' ')) { r.setStart(n, i); r.setEnd(n, i + mot.length); i += mot.length + 1;
        if (mot && new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) return true; } return false; })();
    return { texte: titre.textContent, corps: parseFloat(getComputedStyle(titre).fontSize), motCoupe,
      coupe: motCoupe || titre.scrollWidth > titre.clientWidth + 1 || titre.scrollHeight > titre.clientHeight + 1 || getComputedStyle(titre).textOverflow === 'ellipsis',
      contraste: Math.min(...ecrits.map(contraste)) };
  });
}"""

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
  // La face qu'on voit : l'autre est « inert » (elle est derrière, retournée).
  const face = brique.querySelector('.face:not([inert])');
  for (const el of face.querySelectorAll('*')) {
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
  const tenons = [...face.querySelectorAll('.noms .nom')].map((t) => {
    const r = t.getBoundingClientRect(); const s = getComputedStyle(t);
    return { texte: t.textContent.trim(), coupe: t.scrollWidth > t.clientWidth + 1, uneLigne: s.whiteSpace === 'nowrap', dans: r.left >= carte.left - 0.5 && r.right <= carte.right + 0.5 };
  });
  // Ce qui dépasse de la carte, en bas ou à droite : rien ne doit.
  let horsCarte = 0;
  for (const el of brique.querySelectorAll('.carte *')) { if (!visible(el) || el.closest('svg') || el.closest('.katex-mathml')) continue;   /* le MathML de KaTeX est caché (pour les lecteurs d'écran) */ const r = el.getBoundingClientRect(); horsCarte = Math.max(horsCarte, r.bottom - carte.bottom, r.right - carte.right, carte.left - r.left, carte.top - r.top); }
  return {
    rapport: carte.width / carte.height, largeur: carte.width,
    mesures, faibles, tenons, horsCarte,
    debordeMilieu: deborde(boite('.milieu')), debordeDos: deborde(boite('.dos')),
    texte: face.innerText.replace(/\s+/g, ' ').trim(), face: face.classList.contains('verso') ? 'verso' : 'recto',
    etoiles: [...face.querySelectorAll('.etoiles span')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent).join(''),
    police: getComputedStyle(face.querySelector('.titre, .titre-du-verso')).fontFamily, policeDuTexte: getComputedStyle(boite('.carte')).fontFamily,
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
        # Trois passages : un téléphone, un écran large, puis le téléphone de qui a demandé
        # MOINS D'ANIMATIONS à son appareil (prefers-reduced-motion) : là, rien ne doit bouger.
        for nom_de_l_ecran, largeur, hauteur in [("telephone", 390, 844), ("large", 1280, 900), ("sans-animation", 390, 844)]:
            sans = nom_de_l_ecran == "sans-animation"
            print("=== " + nom_de_l_ecran.upper() + " (" + str(largeur) + " points de large) ===")
            contexte = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2, has_touch=True, locale="fr-FR",
                                       reduced_motion="reduce" if sans else "no-preference")
            # Le vibreur du téléphone est remplacé par un compteur : on saura combien de fois, et
            # combien de temps, la page a demandé à vibrer.
            contexte.add_init_script("window.__vibrations = []; navigator.vibrate = (duree) => { window.__vibrations.push(duree); return true; };")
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
            # (Le glissement et l'emboîtement posent plusieurs briques : on photographie alors leur cadre.)
            def photo(nom, sous=None):
                cible = page.locator(f"[data-brique={nom}] .brique")
                (cible if cible.count() == 1 else page.locator(f"[data-brique={nom}]")).screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-{sous or nom}.png")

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
            # Les tenons en relief, aux mesures du § 7 du moule (16/12, 17 h 45) : des tranches de 90
            # unités, des cylindres de 110 de diamètre et 40 de haut, le premier à 100 du bord puis
            # tous les 150, un par notion fournie ; des creux de même diamètre, en pointillé, un par
            # notion réclamée, à la même place ; la tranche du bas translucide à 40 %. Le soir même,
            # Jérôme a vu le tenon déborder de la tranche, puis arriver à fleur de son bord, et a
            # demandé deux fois 10 % de moins : 72 de diamètre, 26 de haut. (Le texte d'origine :) un tenon 10 % moins large que
            # la brique : 80 de diamètre (pour une tranche de 90), 29 de haut.
            LIRE_LE_RELIEF = """(face) => {
              const cadre = face.getBoundingClientRect(), u = cadre.width / 800;    // une unité de la brique, en points
              const lire = (sens) => [...face.querySelectorAll('.tranche.' + sens + ' .tenon')].map((t) => {
                const sommet = t.querySelector('.sommet'), s = sommet.getBoundingClientRect(), corps = t.querySelector('.corps');
                return { x: (s.left + s.width / 2 - cadre.left) / u, diametre: s.width / u, creux: t.classList.contains('creux'),
                         pointille: getComputedStyle(sommet).strokeDasharray !== 'none', cle: t.dataset.tenon,
                         monte: corps ? (corps.getBoundingClientRect().bottom - (s.top + s.height / 2)) / u - s.height / 2 / u : null };
              });
              const dalle = (sens) => face.querySelector('.tranche.' + sens + ' .dalle');
              return { haut: lire('haut'), bas: lire('bas'), opaciteDuBas: Number(getComputedStyle(dalle('bas')).opacity), faces: dalle('haut').children.length,
                       tranche: face.querySelector('.tranche.bas .relief').getBoundingClientRect().height / u };
            }"""
            relief = page.locator("[data-brique=grande-recto] .face.recto").evaluate(LIRE_LE_RELIEF)
            tenon, creux = relief["haut"][0], relief["bas"][0]
            verifier("relief : UN tenon plein en haut (une notion fournie), de 72 de diamètre et 26 de haut, à 100 du bord",
                     len(relief["haut"]) == 1 and not tenon["creux"] and abs(tenon["diametre"] - 72) < 6 and abs(tenon["monte"] - 26) < 5 and abs(tenon["x"] - 100) < 7, tenon)
            verifier("relief : UN creux en pointillé en bas (une notion réclamée), même diamètre, à la même place",
                     len(relief["bas"]) == 1 and creux["creux"] and creux["pointille"] and abs(creux["diametre"] - 72) < 6 and abs(creux["x"] - tenon["x"]) < 1.5, creux)
            verifier("relief : la tranche fait 90, a trois faces, et celle du bas est translucide à 40 %",
                     relief["faces"] == 3 and abs(relief["opaciteDuBas"] - 0.4) < 0.01 and abs(relief["tranche"] - 90) < 2, relief)
            talon_relief = page.locator("[data-brique=etat-talon] .face.recto").evaluate(LIRE_LE_RELIEF)
            verifier("relief, le talon : deux creux en bas (deux notions réclamées), tous les 150 ; en haut, un creux vide",
                     len(talon_relief["bas"]) == 2 and abs(talon_relief["bas"][1]["x"] - talon_relief["bas"][0]["x"] - 150) < 2
                     and len(talon_relief["haut"]) == 1 and talon_relief["haut"][0]["creux"], talon_relief)
            verifier("les noms sont à côté des tenons, pas dessus", page.locator("[data-brique=grande-recto] .face.recto").evaluate("""(face) => [...face.querySelectorAll('.tranche')].every((t) => {
              const droite = Math.max(...[...t.querySelectorAll('.tenon .corps')].map((c) => c.getBoundingClientRect().right));
              return [...t.querySelectorAll('.nom')].every((n) => n.getBoundingClientRect().left > droite);
            })"""))
            # Les deux bandes vides du recto (PROCHAINE-TRANCHE.md du 16/12, § 0) : le dessin prend
            # la hauteur libre, le bloc nature-titre-résumé est collé au pied.
            vides = page.locator("[data-brique=grande-recto] .face.recto .milieu").evaluate("""(m) => {
              const b = (sel) => m.querySelector(sel).getBoundingClientRect(); const u = m.getBoundingClientRect().width / 792;
              return { avantLeTexte: (b('.texte').top - b('.dessin').bottom) / u, avantLePied: (b('.pied').top - b('.texte').bottom) / u, dessin: b('.dessin').height / u };
            }""")
            verifier("recto : plus de bande vide entre le dessin et la nature, ni entre le résumé et le pied", vides["avantLeTexte"] < 24 and vides["avantLePied"] < 24 and vides["dessin"] > 372, {k: round(v) for k, v in vides.items()})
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
                     and page.locator("[data-brique=etat-talon] .tranche.haut .tenon.creux").count() == 1 and page.locator("[data-brique=etat-talon] .tranche.haut .nom").count() == 0)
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
            # (Depuis M4a, le dessin de boite1 est au cran 3, sans dégradé : l'ancienne carte le montre tel quel.)
            verifier("l'ancienne carte, à côté, est toujours la sienne (800 sur 1120, sa police)",
                     abs(ancienne.locator(".carte").evaluate("(e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height") - 800 / 1120) < 0.005
                     and "Bangers" in ancienne.locator(".titre").evaluate("(e) => getComputedStyle(e).fontFamily"))
            page.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-page.png", full_page=True)

            # ---------------------------------------------------------- les trois gestes (tranche M1)
            print("G. LES TROIS GESTES" + (" SANS ANIMATION" if sans else ""))
            # Ce qui bouge en ce moment dans la page : les animations et les transitions en cours.
            # On ne regarde que les briques : le dessin de l'ANCIENNE carte, montrée à côté pour
            # comparer, a ses petites animations à lui (un piston qui va et vient…), qui ne changent pas.
            def en_mouvement():
                return page.evaluate("document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.brique, .brique-qui-glisse, .emboitement')).length")
            def face_vue(nom):
                return page.locator(f"[data-brique={nom}] .face:not([inert])").first.evaluate("(f) => f.classList.contains('verso') ? 'verso' : 'recto'")
            def vibrations():
                return page.evaluate("window.__vibrations")

            page.goto(BASE + "#brique-boite1")
            page.reload()
            page.wait_for_selector("[data-brique=emboiter] .dessin svg", timeout=30000 if DEV else 10000)
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(1800)
            # Au chargement, une seule chose a bougé : dans l'album fictif (M3), la brique que l'enfant
            # vient de gagner est descendue sur sa rangée, et le téléphone a vibré une fois. C'est la
            # réponse à une carte gagnée, pas un mouvement gratuit. Tout le reste est immobile.
            depart_vib = ([] if sans else [25])
            verifier("RIEN NE BOUGE TOUT SEUL : au chargement, seule la brique fraîche de l'album est descendue (une vibration), le reste est immobile", en_mouvement() == 0
                     and page.locator("[data-brique=glisser] .brique-qui-glisse").get_attribute("data-glisse") == ""
                     and page.locator("[data-brique=emboiter] .emboitement").get_attribute("data-posee") == "non" and vibrations() == depart_vib, vibrations())

            # --- 1. RETOURNER : un demi-tour de 400 ms, au doigt puis au clavier.
            carte = page.locator("[data-brique=retournable] .carte")
            bouton = page.locator("[data-brique=retournable] button.retourner")
            duree = carte.evaluate("(c) => getComputedStyle(c).transitionDuration")
            verifier("retourner : " + ("la face change d'un coup (aucune transition)" if sans else "un demi-tour de 400 ms"), duree == ("0s" if sans else "0.4s"), duree)
            carte.scroll_into_view_if_needed()
            carte.tap(position={"x": 60, "y": 200})
            page.wait_for_timeout(60)
            verifier("retourner, au doigt : " + ("le verso est là aussitôt, sans mouvement" if sans else "la brique tourne"),
                     face_vue("retournable") == "verso" and (en_mouvement() == 0 if sans else en_mouvement() >= 1), en_mouvement())
            page.wait_for_timeout(600)
            verifier("retourner : le demi-tour fini, on lit la règle et plus rien ne bouge", en_mouvement() == 0
                     and "Une fonction est une machine" in mesurer("retournable")["texte"] and carte.evaluate("(c) => getComputedStyle(c).transform") != "none")
            bouton.focus()
            page.keyboard.press("Enter")
            page.wait_for_timeout(600)
            verifier("retourner, au clavier (le bouton, touche Entrée) : le recto revient", face_vue("retournable") == "recto" and "FOURNIT" in mesurer("retournable")["texte"].upper()
                     and bouton.inner_text().strip().endswith("Retourner la brique"))
            verifier("une brique qui n'est pas retournable ne se retourne pas au toucher", (page.locator("[data-brique=grande-recto] .carte").tap(position={"x": 60, "y": 200}), page.wait_for_timeout(500), face_vue("grande-recto"))[2] == "recto")

            # --- 2. GLISSER PAR LES TENONS : 300 ms, par le bord touché.
            glisse = page.locator("[data-brique=glisser] .brique-qui-glisse")
            def courante():
                return glisse.get_attribute("data-brique-courante")
            glisse.scroll_into_view_if_needed()
            verifier("glisser : on part de boite1, ses noms de tenons sont de vrais boutons", courante() == "image-antecedent"
                     and glisse.locator(".tranche.haut button.nom").count() == 1 and glisse.locator(".tranche.bas button.nom").count() == 1
                     and page.locator("[data-brique=grande-recto] button.nom").count() == 0)
            # Personne ne réclame encore « Image et antécédent » : son tenon du haut ne mène nulle part.
            glisse.locator(".tranche.haut button.nom").tap()
            page.wait_for_timeout(500)
            verifier("un tenon qui ne mène nulle part le dit, sans rien bouger", courante() == "image-antecedent" and en_mouvement() == 0
                     and "Aucune brique ne réclame encore celle-ci" in glisse.locator(".message").inner_text() and glisse.locator("button.revenir").is_disabled())
            glisse.locator(".tranche.bas button.nom").first.tap()
            page.wait_for_timeout(60)
            if sans:
                verifier("glisser vers le bas, au doigt : la brique réclamée est là aussitôt, sans mouvement", courante() == "notion-fonction"
                         and glisse.get_attribute("data-glisse") == "" and glisse.locator(".couche.dessus").count() == 0 and en_mouvement() == 0)
            else:
                verifier("glisser vers le bas, au doigt : la brique réclamée entre par le bas", glisse.get_attribute("data-glisse") == "bas"
                         and glisse.locator(".couche.dessus.entre-par-le-bas").count() == 1 and en_mouvement() >= 1
                         and glisse.locator(".couche.dessus").evaluate("(c) => getComputedStyle(c).animationDuration") == "0.3s")
            page.wait_for_timeout(600)
            verifier("glisser : arrivée sur « Une fonction », grise (elle n'a pas encore sa brique), et plus rien ne bouge", courante() == "notion-fonction" and en_mouvement() == 0
                     and glisse.get_attribute("data-glisse") == "" and glisse.locator(".brique.talon").count() == 1
                     and "Tu regardes « Une fonction »." in glisse.locator(".message").inner_text())
            photo("glisser", "glisser-une-fonction")
            # Au clavier, par le tenon du HAUT : la brique qui réclame « Une fonction » entre par le haut.
            haut = glisse.locator(".tranche.haut button.nom")
            haut.focus()
            page.keyboard.press("Enter")
            page.wait_for_timeout(60)
            if not sans:
                verifier("glisser vers le haut, au clavier : la brique entre par le haut", glisse.get_attribute("data-glisse") == "haut" and glisse.locator(".couche.dessus.entre-par-le-haut").count() == 1)
            page.wait_for_timeout(600)
            # Quatre briques réclament « Une fonction » ; la première de la lignée qui a une carte est
            # « La courbe d'une fonction », la carte boite2 (de l'ancien moule, rendue ici en brique).
            verifier("glisser vers le haut : « Le portrait de la machine », la première brique qui réclame « Une fonction »", courante() == "courbe-d-une-fonction" and en_mouvement() == 0
                     and "Le portrait de la machine" in glisse.locator(".face.recto").inner_text() and glisse.locator(".brique.talon").count() == 0)
            revenir = glisse.locator("button.revenir")
            revenir.focus()
            page.keyboard.press("Enter")
            page.wait_for_timeout(700)
            verifier("« Revenir », au clavier, ramène à la brique d'avant", courante() == "notion-fonction")
            # Jusqu'au bout : la brique grise réclame « La proportionnalité », qui a une vraie carte de l'ancien moule.
            glisse.locator(".tranche.bas button.nom").first.tap()
            page.wait_for_timeout(700)
            verifier("plus bas encore : une carte du collège, rendue en brique", courante() == "proportionnalite" and glisse.locator(".brique.talon").count() == 0
                     and glisse.locator(".face.recto .dessin svg > *").count() > 2)
            m_glisse = glisse.locator(".brique").first.evaluate(MESURER)
            verifier("cette brique-là ne déborde pas non plus, et se lit", m_glisse["debordeMilieu"] <= 1 and m_glisse["horsCarte"] <= 1 and m_glisse["faibles"] == []
                     and all(not t["coupe"] for t in m_glisse["tenons"]), (m_glisse["faibles"][:3], [t["texte"] for t in m_glisse["tenons"]]))
            photo("glisser", "glisser-proportionnalite")

            # --- 3. EMBOÎTER : la brique gagnée descend, et le téléphone vibre une fois au contact.
            emb = page.locator("[data-brique=emboiter] .emboitement")
            gagner, recommencer, compte = page.locator("[data-geste=gagner]"), page.locator("[data-geste=recommencer]"), page.locator("[data-planche=emboiter] p.compte")
            def ecart():   # l'écart, en points, entre le tenon du dessous et le creux du dessus
                return emb.evaluate("""(e) => {
                  const c = (sel) => { const r = e.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
                  const [tx, ty] = c('.dessous .tranche.haut .tenon .sommet'), [cx, cy] = c('.dessus .face.recto .tranche.bas .tenon .sommet');
                  return [Math.abs(tx - cx), Math.abs(ty - cy)];
                }""")
            gagner.scroll_into_view_if_needed()
            avant = ecart()
            verifier("emboîter : avant, la brique du dessus est levée, son creux à l'aplomb du tenon", emb.get_attribute("data-posee") == "non" and avant[0] < 1.5 and avant[1] > 30, [round(v, 1) for v in avant])
            photo("emboiter", "emboiter-levee")
            gagner.tap()
            page.wait_for_timeout(60)
            if sans:
                verifier("emboîter, sans animation : posée d'un coup, sans mouvement et SANS VIBRATION", emb.get_attribute("data-posee") == "oui" and en_mouvement() == 0
                         and compte.get_attribute("data-contacts") == "1" and compte.get_attribute("data-vibrations") == "0" and vibrations() == depart_vib)
            else:
                verifier("emboîter, au doigt : la brique descend, et le téléphone ne vibre pas avant le contact", emb.get_attribute("data-posee") == "oui" and en_mouvement() >= 1 and vibrations() == depart_vib)
            page.wait_for_timeout(800)
            pose = ecart()
            verifier("emboîter : le creux coiffe le tenon du dessous (à 2 points près)", pose[0] < 1.5 and pose[1] < 2, [round(v, 1) for v in pose])
            verifier("la tranche du bas de la brique posée laisse voir le tenon", emb.locator(".dessus .tranche.bas").evaluate("(t) => getComputedStyle(t).backgroundColor") in ("rgba(0, 0, 0, 0)", "transparent"))
            if not sans:
                verifier("au contact : UNE vibration, celle du choc de l'atelier (25 ms)", vibrations() == depart_vib + [25] and compte.get_attribute("data-contacts") == "1" and compte.get_attribute("data-vibrations") == "1", vibrations())
            page.wait_for_timeout(1200)
            verifier("ensuite, plus rien : ni mouvement, ni autre vibration", en_mouvement() == 0 and vibrations() == depart_vib + ([] if sans else [25]))
            photo("emboiter", "emboiter-posee")
            recommencer.tap()
            page.wait_for_timeout(700)
            verifier("« Recommencer » relève la brique, sans vibrer", emb.get_attribute("data-posee") == "non" and vibrations() == depart_vib + ([] if sans else [25]))
            gagner.focus()
            page.keyboard.press("Enter")
            page.wait_for_timeout(900)
            verifier("emboîter, au clavier : " + ("posée, toujours sans vibration" if sans else "une seconde descente, une seconde vibration, pas plus"),
                     emb.get_attribute("data-posee") == "oui" and compte.get_attribute("data-contacts") == "2" and vibrations() == depart_vib + ([] if sans else [25, 25]), vibrations())

            # ---------------------------------------------------------- la planche à imprimer
            print("7. LA PLANCHE : A6, QUATRE PAR A4, LES VERSOS EN MIROIR")
            page.goto(BASE + "#ocean-cartes")
            page.reload()
            page.wait_for_selector("[data-planche=briques] .feuille", timeout=30000 if DEV else 10000)
            page.wait_for_timeout(1500)
            feuilles = page.locator("[data-planche=briques] .feuille")
            cases = feuilles.evaluate_all("(liste) => liste.map((f) => [f.dataset.face, [...f.querySelectorAll('.case-a6')].map((c) => c.dataset.etape)])")
            # Quatre-vingt-dix-huit briques depuis le Courant qui tourne (22/12) : vingt-cinq feuilles de rectos, chacune suivie de sa
            # feuille de versos (la dernière a deux briques et deux cases vides). Seules les briques sortent : jamais une ancienne carte.
            verifier("quatre-vingt-dix-huit briques : vingt-cinq feuilles, chaque recto suivi de son verso, quatre cases chacune",
                     [c[0] for c in cases] == ["rectos", "versos"] * 25 and all(len(c[1]) == 4 for c in cases) and sorted(e for c in cases[::2] for e in c[1] if e) == sorted(M4A + M4B + M4C + M4D + M4E + P1 + P2 + P3 + P4A + P4B + P5 + COURANT), [c[0] for c in cases])
            verifier("les versos sont en miroir : les deux colonnes échangées, sur chaque feuille",
                     all(cases[i + 1][1] == [cases[i][1][1], cases[i][1][0], cases[i][1][3], cases[i][1][2]] for i in range(0, len(cases), 2)), cases[:2])
            verifier("la feuille a les proportions d'une page A4", abs(feuilles.first.evaluate("(e) => e.getBoundingClientRect().width / e.getBoundingClientRect().height") - 210 / 296) < 0.01)
            verifier("la feuille des versos montre les versos, celle des rectos les rectos",
                     feuilles.nth(1).locator(".face.verso:not([inert])").count() == 4 and feuilles.first.locator(".face.recto:not([inert])").count() == 4)
            # À l'impression, seules les feuilles sortent : rien d'autre de la planche.
            page.emulate_media(media="print")
            imprime = page.evaluate("""() => [...document.querySelectorAll('.planche > *')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.className)""")
            page.emulate_media(media="screen")
            verifier("à l'impression, seules les feuilles des briques sortent", len(imprime) == 1 and "a-imprimer" in imprime[0], imprime)
            dans_l_ile = page.locator("li[data-etape=boite2] .paire")
            dans_l_ile.scroll_into_view_if_needed()
            page.wait_for_timeout(800)
            verifier("dans la planche de relecture, boite2 est une brique ; une carte du collège garde l'ancienne", dans_l_ile.locator(".brique").count() == 2
                     and page.locator("li[data-etape=zero1] .paire .carte-de-l-ocean").count() == 2 and page.locator("li[data-etape=zero1] .paire .brique").count() == 0)
            feuilles.first.scroll_into_view_if_needed()
            feuilles.first.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-feuille-rectos.png")
            feuilles.nth(1).screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-feuille-versos.png")

            # ---------------------------------------------------------- la brique dans le jeu
            print("8. DANS LE JEU : L'ALBUM DE « LA BOÎTE NOIRE »")
            # Une carte « moule: brique » s'affiche en brique partout où l'ancienne carte s'affichait
            # (CarteDuJeu.svelte). Les autres cartes ne changent pas.
            def ouvrir_l_ile(traversees):
                page.goto(BASE)
                page.evaluate("([cle, valeur]) => { window.localStorage.clear(); if (valeur) window.localStorage.setItem(cle, valeur); }",
                              ["jeu-physique:parcours:v1", json.dumps({"traverses": traversees, "dernier": traversees[-1]}) if traversees else None])
                page.goto(BASE + "#ocean-ile-boite")
                page.reload()
                page.wait_for_selector("button.case[data-etape=boite1]", timeout=30000 if DEV else 10000)
                page.wait_for_timeout(1500)
            tuile1, tuile2 = page.locator("button.case[data-etape=boite1]").first, page.locator("button.case[data-etape=boite2]").first
            ouvrir_l_ile([])
            # Depuis M4a, La boîte noire est la première île entièrement en briques : plus de grille, des rangées.
            rangees_reelles = page.locator(".rangees .rangee").evaluate_all("(liste) => liste.map((r) => ({ tete: r.dataset.rangee, manque: Number(r.dataset.manque), talon: r.querySelector('[data-talon]')?.dataset.talon ?? null, depliee: r.dataset.depliee ?? null, tranches: r.querySelectorAll('.tranche-posee').length }))")
            verifier("La boîte noire, toute en briques : plus de grille, sept rangées par lignée", page.locator("ul.cartes li").count() == 0 and len(rangees_reelles) == 7, rangees_reelles)
            # M4b, la rangée repliée : la tête entière, ses ancêtres en tranches ; aucune rangée dépliée à l'ouverture.
            verifier("M4b : chaque rangée est repliée, sa tête entière, ses ancêtres en tranches",
                     page.locator(".rangees .rangee > .pose:not(.talon-de-bout) .brique").count() == 7 and all(r["depliee"] in (None, "false") for r in rangees_reelles)
                     and all((r["tranches"] > 0) == (r["depliee"] == "false") for r in rangees_reelles) and sum(r["tranches"] for r in rangees_reelles) > 0, rangees_reelles)
            verifier("rien de gagné : têtes entières, étoiles vides (ni dos, ni silhouette : toutes ses étapes se jouent)",
                     page.locator(".rangees .carte-de-l-ocean").count() == 0 and page.locator(".rangees .brique.silhouette").count() == 0
                     and all(e.strip() == "☆☆☆" for e in page.locator(".rangees .etoiles").all_inner_texts()))
            # M4c, la règle du talon : au moins une brique gagnée, au plus une à gagner. Rien de gagné : aucun talon.
            verifier("M4c : rien de gagné, aucun talon en bout de rangée (ni « Fonctions hyperboliques », ni « Le signe d'un trinôme »)",
                     all(r["talon"] is None for r in rangees_reelles) and page.locator(".rangees [data-talon]").count() == 0, rangees_reelles)
            if nom_de_l_ecran == "telephone":
                hauteur = page.evaluate("document.documentElement.scrollHeight")
                verifier("M4b : repliée, La boîte noire tient en moins de quatre écrans de téléphone (moins de 3 400 px)", hauteur < 3400, hauteur)
            # Les tranches : aucun titre coupé (plus petit s'il faut, jamais « … » ni caché), 10 px au moins,
            # et le contraste de 4,5 pour 1 pour le titre et les étoiles.
            tranches = page.locator(".rangees .tranche-de-brique").evaluate_all(CONTROLER_LES_TRANCHES)
            verifier("M4c : dans les tranches, aucun titre coupé, 12 px au moins", all(not t["coupe"] and t["corps"] >= 11.9 for t in tranches), [t for t in tranches if t["coupe"] or t["corps"] < 11.9][:3])
            # M4c, la vignette : aucun texte de l'album sous 12 px ; ses têtes sont des vignettes.
            plus_petit = page.locator(".rangees").evaluate_all(PLUS_PETIT_TEXTE)
            verifier("M4c : aucun texte de l'album sous 12 px", plus_petit[0] >= 11.9, plus_petit)
            tetes = page.locator(".rangees .rangee > .pose:not(.talon-de-bout) .brique").evaluate_all("(l) => l.map((b) => [b.classList.contains('vignette'), Math.round(b.getBoundingClientRect().width)])")
            verifier("M4c : les têtes de l'album sont des vignettes (moins de 240 px)", all(v and w < 240 for v, w in tetes), tetes)
            # M4d : une tranche écrit le nom court de sa NOTION, pas le titre de la carte.
            noms_boite2 = page.locator(".rangees .tranche-posee[data-etape=boite2] .titre").all_inner_texts()
            verifier("M4d : les tranches de boite2 disent « La courbe d'une fonction », pas « Le portrait de la machine »",
                     len(noms_boite2) >= 5 and all(n.strip() == "La courbe d'une fonction" for n in noms_boite2)
                     and not any("Le portrait de la machine" in t for t in page.locator(".rangees .tranche-posee").all_inner_texts()), noms_boite2)
            verifier("M4b : les tranches se lisent, 4,5 pour 1", all(t["contraste"] >= 4.5 for t in tranches), [t for t in tranches if t["contraste"] < 4.5][:3])
            page.locator(".rangees").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-boite.png")
            # Déplier au doigt : les tranches deviennent des briques ; une seule rangée dépliée à la fois.
            premiere, seconde = [r["tete"] for r in rangees_reelles if r["depliee"] == "false"][:2]
            page.locator(f".rangee[data-rangee={premiere}] .tranches").tap()
            page.wait_for_timeout(700)
            ouverte = page.locator(f".rangee[data-rangee={premiere}]")
            verifier("M4b : toucher les tranches déplie la rangée, ses briques entières, emboîtées", ouverte.get_attribute("data-depliee") == "true"
                     and ouverte.locator(".tranche-posee").count() == 0 and ouverte.locator(".dessous .pose .brique").count() >= 1
                     and ouverte.locator(".plier").get_attribute("aria-expanded") == "true")
            if nom_de_l_ecran == "telephone":
                ouverte.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-boite-deplie.png")
            page.locator(f".rangee[data-rangee={seconde}] > .pose:not(.talon-de-bout) > .case").first.tap()
            page.wait_for_timeout(700)
            verifier("M4b : toucher la tête d'une autre rangée la déplie, et replie la première (une seule à la fois)",
                     page.locator(f".rangee[data-rangee={seconde}]").get_attribute("data-depliee") == "true" and ouverte.get_attribute("data-depliee") == "false"
                     and page.locator(".rangee[data-depliee=true]").count() == 1 and page.locator("dialog.couche[open]").count() == 0)
            # Au clavier : le bouton de la rangée (le titre de sa tête) replie, puis déplie.
            bouton = page.locator(f".rangee[data-rangee={seconde}] .plier")
            bouton.focus()
            page.keyboard.press("Enter")
            page.wait_for_timeout(700)
            replie_au_clavier = page.locator(f".rangee[data-rangee={seconde}]").get_attribute("data-depliee") == "false" and bouton.get_attribute("aria-expanded") == "false"
            page.keyboard.press("Enter")
            page.wait_for_timeout(700)
            verifier("M4b : au clavier, le bouton de la rangée la replie puis la déplie (aria-expanded le dit)", replie_au_clavier
                     and page.locator(f".rangee[data-rangee={seconde}]").get_attribute("data-depliee") == "true" and bouton.get_attribute("aria-expanded") == "true"
                     and "la rangée de « " in (bouton.get_attribute("aria-label") or ""))
            ouvrir_l_ile(["boite1", "boite2"])
            verifier("gagnées : boite1 entière, étoiles pleines ; boite2, en tranche, étoiles pleines", tuile1.locator(".etoiles").inner_text().strip() == "★★★"
                     and page.locator(".tranche-posee[data-etape=boite2] .etoiles").first.inner_text().strip() == "★★★")
            petite = tuile1.locator(".brique").evaluate(MESURER)
            vig = tuile1.locator(".brique").evaluate(VIGNETTE)
            verifier("M4c : la vignette de l'album ne déborde pas, se lit, et n'écrit ni noms de tenons, ni résumé, ni pied",
                     petite["debordeMilieu"] <= 1 and petite["horsCarte"] <= 1 and petite["faibles"] == [] and vig["vignette"] and vig["noms"] == 0
                     and vig["resume"] == 0 and vig["pied"] == 0 and vig["ile"] == 0 and vig["etoiles"] == 1 and vig["cartouche"] == 1, (petite["horsCarte"], petite["faibles"][:2], vig))
            if nom_de_l_ecran == "telephone":
                verifier("M4c : à 172 px, le titre de la vignette fait 14 px au moins, deux lignes au plus, sans « … »", vig["corpsDuTitre"] >= 14 and vig["lignes"] <= 2 and not vig["coupe"], vig)
            tuile1.scroll_into_view_if_needed()
            tuile1.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-tuile.png")
            tuile1.click()
            page.wait_for_selector("dialog.couche[open] .brique", timeout=5000)
            page.wait_for_timeout(800)
            grand = page.locator("dialog.couche .brique")
            verifier("ouverte en grand : la brique, retournable par son bouton", grand.locator("button.retourner").count() == 1 and grand.locator(".face.recto:not([inert])").count() == 1)
            grand.locator("button.retourner").click()
            page.wait_for_timeout(700)
            en_grand = grand.evaluate(MESURER)
            verifier("retournée dans l'album : la règle, l'adresse, rien ne déborde, tout se lit", en_grand["face"] == "verso" and "Dans un tableur" in en_grand["texte"]
                     and en_grand["debordeDos"] <= 1 and en_grand["faibles"] == [], en_grand["faibles"][:3])
            page.locator("dialog.couche").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-en-grand.png")
            # Dans l'album, ouverte en grand, la brique a ses tenons à toucher : la lignée se parcourt du doigt (M3).
            grand.locator("button.retourner").click()
            page.wait_for_timeout(500)
            page.locator("dialog.couche .tranche.bas button.nom").first.tap()
            page.wait_for_timeout(700)
            verifier("ouverte en grand dans l'album : un tenon touché fait glisser la brique voisine (« Une fonction », grise)",
                     page.locator("dialog.couche .brique-qui-glisse").get_attribute("data-brique-courante") == "notion-fonction" and page.locator("dialog.couche .brique.talon").count() == 1)
            page.locator("dialog.couche button.fermer").click()
            page.wait_for_timeout(400)

            # L'album du Tambour (M4b) : une île mêlée. Ses trois cartes du collège (tambour1, 6, 8) gardent leur grille ; les
            # briques non gagnées montrent leur dos, et leurs tranches ne disent rien (« ? »).
            page.goto(BASE + "#ocean-ile-tambour")
            page.reload()
            page.wait_for_selector(".rangees .rangee", timeout=30000 if DEV else 10000)
            page.wait_for_timeout(1500)
            verifier("M4b : Le tambour, mêlé : sa grille pour le collège, ses rangées pour les briques, dos et tranches muettes",
                     page.locator("ul.cartes li").count() == 3 and page.locator(".rangees .rangee").count() >= 1
                     and page.locator(".rangees .brique").count() == 0 and page.locator(".rangees .carte-de-l-ocean .dos").count() >= 1
                     and page.locator(".rangees .tranche-posee .tranche-de-brique[data-etat=cachee]").count() == page.locator(".rangees .tranche-posee").count() > 0,
                     (page.locator("ul.cartes li").count(), page.locator(".rangees .rangee").count()))
            if nom_de_l_ecran == "telephone":
                page.locator(".fiche, main").first.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-tambour.png")

            # M4c : les albums du Trésor et du Python (îles mêlées), toutes leurs étapes traversées, pour voir leurs
            # briques en vignettes : la grille pour les anciennes cartes, les rangées pour les briques.
            for ile in ["tresor", "python", "tableau", "chute", "circuit"]:   # M4d : Le grand tableau ; M4e : La chute, Le circuit
                page.goto(BASE + "#ocean-ile-" + ile)
                page.reload()
                page.wait_for_selector(".rangees .rangee", timeout=30000 if DEV else 10000)
                etapes_de_l_ile = page.evaluate("() => [...new Set([...document.querySelectorAll('.fiche [data-etape]')].map((e) => e.dataset.etape))]")
                page.evaluate("([cle, valeur]) => { window.localStorage.clear(); window.localStorage.setItem(cle, valeur); }",
                              ["jeu-physique:parcours:v1", json.dumps({"traverses": etapes_de_l_ile, "dernier": None})])
                page.reload()
                page.wait_for_selector(".rangees .rangee .brique", timeout=30000 if DEV else 10000)
                page.wait_for_timeout(1500)
                vignettes = page.locator(".rangees .brique").evaluate_all("(l) => l.map((b) => b.classList.contains('vignette'))")
                petit_ile = page.locator(".rangees").evaluate_all(PLUS_PETIT_TEXTE)
                tranches_ile = page.locator(".rangees .tranche-de-brique").evaluate_all(CONTROLER_LES_TRANCHES)
                hors = page.locator(".rangees .brique").evaluate_all("(l) => l.map((b) => { const c = b.querySelector('.carte').getBoundingClientRect(); let h = 0; for (const e of b.querySelectorAll('.carte *')) { if (e.closest('svg')) continue; const r = e.getBoundingClientRect(); if (r.width && r.height) h = Math.max(h, r.bottom - c.bottom, r.right - c.right); } return h; })")
                verifier(f"M4c : l'album de « {ile} », tout gagné : ses briques en vignettes, rien ne déborde, aucun texte sous 12 px, aucune tranche coupée",
                         len(vignettes) > 0 and all(vignettes) and max(hors) <= 1 and petit_ile[0] >= 11.9 and all(not t["coupe"] for t in tranches_ile),
                         (len(vignettes), round(max(hors), 1), petit_ile, [t["texte"] for t in tranches_ile if t["coupe"]]))
                if nom_de_l_ecran == "telephone":
                    page.locator(".fiche, main").first.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-{ile}.png")
                # M4e : la tranche écrit le nom de sa notion, pas le titre de la carte. Le circuit a une tranche (circuit13,
                # sous circuit14) ; La chute n'en a aucune : chacune de ses briques est seule dans sa rangée.
                if ile == "circuit":
                    noms = page.locator(".rangees .tranche-posee[data-etape=circuit13] .titre").all_inner_texts()
                    verifier("M4e : la tranche de circuit13 dit « La carte d'identité d'un dipôle » (sa notion), pas « La carte d'identité du dipôle » (son titre)",
                             [n.strip() for n in noms] == ["La carte d'identité d'un dipôle"], noms)
                if ile == "chute":
                    verifier("M4e et P1 : La chute n'a aucune tranche (chute6, chute11 et chute12 sont chacune seule dans sa rangée), trois vignettes",
                             page.locator(".rangees .tranche-posee").count() == 0 and page.locator(".rangees .brique.vignette").count() == 3)

            # ---------------------------------------------------------- l'album d'une île toute en briques (M3)
            print("9. L'ALBUM PAR RANGÉES : UNE ÎLE FICTIVE TOUTE EN BRIQUES" + (" SANS ANIMATION" if sans else ""))
            page.goto(BASE + "#brique-boite1")
            page.reload()
            page.wait_for_selector("[data-brique=album] .rangee", timeout=30000 if DEV else 10000)
            album = page.locator("[data-brique=album]")
            compte_album = page.locator("[data-planche=album] p.compte")
            page.wait_for_timeout(1500)
            rangees = album.locator(".rangee").evaluate_all("(liste) => liste.map((r) => ({ tete: r.dataset.rangee, manque: r.dataset.manque, depliee: r.dataset.depliee ?? null, talon: r.querySelector('[data-talon]')?.dataset.talon ?? null, briques: [...r.querySelectorAll('.pose[data-etape], .tranche-posee[data-etape]')].map((p) => p.dataset.etape + ':' + p.dataset.etat) }))")
            par_tete = {r["tete"]: r for r in rangees}
            verifier("sept rangées, une par brique de tête, dans l'ordre des étapes", [r["tete"] for r in rangees] == ["image-antecedent", "resolution-graphique", "variations", "fonction-cube-racine", "parite-fonction", "tableau-de-signes", "modeliser-par-une-fonction"], [r["tete"] for r in rangees])
            verifier("la lignée du cube : boite6 gagnée sur boite5 gagnée sur boite2 gagnée", par_tete["fonction-cube-racine"]["briques"] == ["boite6:gagnee", "boite5:gagnee", "boite2:gagnee"], par_tete["fonction-cube-racine"])
            verifier("boite3, dont l'étape ne se joue pas encore : en silhouette, à sa place sur boite2", par_tete["resolution-graphique"]["briques"] == ["boite3:silhouette", "boite2:gagnee"]
                     and album.locator(".pose[data-etape=boite3] .brique.silhouette").count() == 1 and "Là où les courbes se croisent" in album.locator(".pose[data-etape=boite3]").inner_text())
            verifier("boite4, qui se joue mais n'est pas gagnée : entière, étoiles vides (l'île est toute en briques)", par_tete["variations"]["briques"][0] == "boite4:a-gagner"
                     and album.locator(".pose[data-etape=boite4] .etoiles").inner_text().strip() == "☆☆☆")
            verifier("le talon en bout de rangée : après boite7 (rangée finie) et boite8 (il en manque une), pas ailleurs",
                     par_tete["parite-fonction"]["talon"] == "fonctions-hyperboliques" and par_tete["tableau-de-signes"]["talon"] is not None
                     and all(r["talon"] is None for r in rangees if int(r["manque"]) > 1) and par_tete["image-antecedent"]["talon"] is None, [(r["tete"], r["manque"], r["talon"]) for r in rangees])
            verifier("le talon dit à combien de briques on est", "la prochaine" in album.locator("[data-talon=fonctions-hyperboliques]").inner_text())
            verifier("M4b : la démonstration déplie deux rangées (la fraîche et une autre), les autres restent repliées",
                     sum(1 for r in rangees if r["depliee"] == "true") == 2 and any(r["depliee"] == "false" for r in rangees) and par_tete["fonction-cube-racine"]["depliee"] == "true",
                     [(r["tete"], r["depliee"]) for r in rangees])
            def ecart_dans_l_album():
                return album.evaluate("""(a) => {
                  const c = (sel) => { const r = a.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
                  const [tx, ty] = c('.pose[data-etape=boite5] .tranche.haut .tenon .sommet'), [cx, cy] = c('.pose[data-etape=boite6] .tranche.bas .tenon .sommet');
                  return [Math.abs(tx - cx), Math.abs(ty - cy)];
                }""")
            ecart_album = ecart_dans_l_album()
            verifier("boite6, la dernière traversée, est descendue sur boite5 : son creux coiffe le tenon", album.locator(".pose[data-etape=boite6].fraiche.posee").count() == 1
                     and ecart_album[0] < 1.5 and ecart_album[1] < 2, [round(v, 1) for v in ecart_album])
            verifier("et le téléphone a vibré une fois au contact" if not sans else "sans animation : posée d'un coup, sans vibration",
                     compte_album.get_attribute("data-contacts") == "1" and compte_album.get_attribute("data-vibrations") == ("0" if sans else "1"))
            verifier("M4b : après l'emboîtement, la rangée reste dépliée", album.locator(".rangee[data-rangee=fonction-cube-racine]").get_attribute("data-depliee") == "true")
            m_album = album.locator(".pose[data-etape=boite6] .brique").evaluate(MESURER)
            verifier("une brique de l'album, petite, ne déborde pas et se lit", m_album["debordeMilieu"] <= 1 and m_album["horsCarte"] <= 1 and m_album["faibles"] == [] and all(not t["coupe"] for t in m_album["tenons"]), (m_album["faibles"][:3], [t["texte"] for t in m_album["tenons"]]))
            album.locator(".rangee[data-rangee=fonction-cube-racine]").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-rangee.png")
            album.screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-album-fictif.png")

            # ---------------------------------------------------------- deux écrans qu'on n'avait pas vus en brique
            print("10. « TU GAGNES UNE CARTE » ET LE CONFÉRENCIER, AVEC BOITE1 EN BRIQUE")
            page.goto(BASE + "#boite1-carte")
            page.reload()
            page.wait_for_selector(".cadre .brique", timeout=30000 if DEV else 15000)
            page.wait_for_timeout(1200)
            verifier("« Tu gagnes une carte » : boite1 en brique, retournable par son bouton", "Tu gagnes une carte" in page.inner_text("body")
                     and page.locator(".cadre .brique button.retourner").count() == 1 and page.locator(".cadre .brique .tranche").count() == 2)
            page.locator(".cadre .brique button.retourner").click()
            page.wait_for_timeout(700)
            m_gagnee = page.locator(".cadre .brique").evaluate(MESURER)
            verifier("retournée : la règle, rien ne déborde", m_gagnee["face"] == "verso" and "Une fonction est une machine" in m_gagnee["texte"] and m_gagnee["debordeDos"] <= 1)
            page.locator(".cadre .brique").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-carte-gagnee.png")
            page.goto(BASE + "#film-seconde-maths/les-fonctions")
            page.reload()
            page.wait_for_selector(".plan", timeout=30000 if DEV else 15000)
            trouve = False
            for _ in range(40):
                if page.locator(".plan.histoire .brique").count() == 1 and "La machine à nombres" in page.locator(".plan.histoire").inner_text():
                    trouve = True
                    break
                page.get_by_role("button", name="Plan suivant").click()
                page.wait_for_timeout(250)
            page.wait_for_timeout(800)
            # M4c : le conférencier pose la brique en taille « auto » : la vignette sous 240 px, la petite au-delà.
            if trouve:
                cadre = page.locator(".plan.histoire .brique").evaluate("(b) => [b.getBoundingClientRect().width, b.classList.contains('vignette'), b.classList.contains('petite')]")
            verifier("le conférencier : le plan de boite1 montre la vignette sous 240 px, la petite brique au-delà",
                     trouve and ((cadre[0] < 240 and cadre[1]) or (cadre[0] >= 240 and cadre[2])), cadre if trouve else None)
            if trouve:
                page.locator(".plan.histoire").screenshot(path=f"{VUES}/brique-{nom_de_l_ecran}-conferencier.png")
            contexte.close()
        nav.close()
finally:
    if srv is not None:
        arreter_le_serveur(srv)

# ---------------------------------------------------------- M4a : les seize briques, une par une
print("=== M4a à M4e et P1 : LES SOIXANTE-CINQ BRIQUES, UNE PAR UNE ===")
srv = None if DEV else lancer_le_serveur()
try:
    with sync_playwright() as p:
        nav = ouvrir_le_navigateur(p)
        for nom_de_l_ecran, largeur, hauteur in [("telephone", 390, 844), ("large", 1280, 900)]:
            contexte = nav.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2, has_touch=True, locale="fr-FR")
            page = contexte.new_page()
            page.on("pageerror", lambda e: erreurs.append("PAGE: " + str(e)[:300]))
            for etape in M4A + M4B + M4C + M4D + M4E + P1 + P2 + P3 + P4A + P4B + P5 + COURANT:
                page.goto(BASE + "#brique-" + etape)
                page.reload()
                # « La chimie au propre » (18/12) : carbone2, carbone3 et carbone5 montrent leurs molécules en volume
                # (.volume) à la place du dessin plat ; leur vignette garde le dessin.
                page.wait_for_selector("[data-brique=grande-recto] .dessin svg, [data-brique=grande-recto] .volume svg", timeout=30000 if DEV else 10000)
                page.evaluate("document.fonts.ready")
                page.wait_for_timeout(700)
                en_volume = page.locator("[data-brique=grande-recto] .volume").count() > 0
                recto = page.locator("[data-brique=grande-recto] .brique").evaluate(MESURER)
                verso = page.locator("[data-brique=grande-verso] .brique").evaluate(MESURER)
                ecart = nom_de_l_ecran + " · " + etape
                verifier(ecart + " : rien ne déborde (recto, verso, tenons)", recto["debordeMilieu"] <= 1 and recto["horsCarte"] <= 1 and verso["debordeDos"] <= 1 and verso["horsCarte"] <= 1
                         and all(not t["coupe"] for t in recto["tenons"]), (recto["debordeMilieu"], verso["debordeDos"], [t["texte"] for t in recto["tenons"] if t["coupe"]]))
                verifier(ecart + " : contraste 4,5 pour 1 sur les deux faces", recto["faibles"] == [] and verso["faibles"] == [], (recto["faibles"] + verso["faibles"])[:3])
                verifier(ecart + " : le résumé et l'adresse sont là, en entier", page.locator("[data-brique=grande-recto] .resume").count() == 1
                         and "Où ça sert aujourd'hui".upper() in verso["texte"].upper() and classe_attendue(etape) in recto["texte"])
                relief = page.locator("[data-brique=grande-recto] .face.recto").evaluate("""(f) => ({ tenons: f.querySelectorAll('.tranche.haut .tenon:not(.creux)').length,
                    creux: f.querySelectorAll('.tranche.bas .tenon.creux').length, nomsDuHaut: f.querySelectorAll('.tranche.haut .nom').length,
                    nomsDuBas: f.querySelectorAll('.tranche.bas .nom').length })""")
                verifier(ecart + " : un tenon par notion fournie, un creux par notion réclamée", relief["tenons"] == relief["nomsDuHaut"] == 1
                         and relief["creux"] == max(relief["nomsDuBas"], 1), relief)
                if en_volume:
                    verifier(ecart + " : les molécules en volume, à la place du dessin ; la vignette garde le dessin plat", page.locator("[data-brique=grande-recto] .volume .boule").count() > 4
                             and page.locator("[data-brique=vignette] .dessin svg > *").count() > 2)
                else:
                    verifier(ecart + " : le dessin au cran 3, sans dégradé ni ombre", page.locator("[data-brique=grande-recto] .dessin svg [fill^='url(']").count() == 0
                             and page.locator("[data-brique=grande-recto] .dessin svg ellipse[opacity]").count() == 0 and page.locator("[data-brique=grande-recto] .dessin svg > *").count() > 2)
                # M4c : la même, en vignette de 172 px (la largeur d'une rangée de l'album sur un téléphone).
                vm = page.locator("[data-brique=vignette] .brique").evaluate(MESURER)
                vv = page.locator("[data-brique=vignette] .brique").evaluate(VIGNETTE)
                petit_texte = page.locator("[data-brique=vignette] .brique").evaluate_all(PLUS_PETIT_TEXTE)
                verifier(ecart + " : en vignette, rien ne déborde, le titre en deux lignes au plus à 14 px, aucun texte sous 12 px",
                         vm["debordeMilieu"] <= 1 and vm["horsCarte"] <= 1 and vm["faibles"] == [] and vv["vignette"] and vv["lignes"] <= 2 and not vv["coupe"]
                         and vv["corpsDuTitre"] >= 14 and petit_texte[0] >= 11.9 and vv["noms"] == 0 and vv["resume"] == 0,
                         (round(vm["horsCarte"], 1), vm["faibles"][:2], vv["lignes"], vv["corpsDuTitre"], petit_texte))
                if nom_de_l_ecran == "telephone":
                    page.locator("[data-brique=grande-recto] .brique").screenshot(path=f"{VUES}/brique-{etape}-recto.png")
                    page.locator("[data-brique=grande-verso] .brique").screenshot(path=f"{VUES}/brique-{etape}-verso.png")
                    page.locator("[data-brique=vignette] .brique").screenshot(path=f"{VUES}/brique-{etape}-vignette.png")
            contexte.close()
        nav.close()
finally:
    if srv is not None:
        arreter_le_serveur(srv)

print("ERREURS :", erreurs if erreurs else "aucune")
print("RATÉS :", rates if rates else "aucun")
sys.exit(1 if rates or erreurs else 0)
