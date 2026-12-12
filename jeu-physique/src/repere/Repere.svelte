<!--
  LE REPÈRE
  =========
  Le « mini GeoGebra maison » (demandé le 2 décembre 2026, validé dans le plan de l'Olympiade de
  seconde le 13) : un repère orthonormé où l'on trace des courbes et pose des points et des
  vecteurs. Les points de la courbe sont calculés par Giac ; les réponses (zéros, extremums,
  images, milieux, équations de droites) sont EXACTES et rendues en LaTeX par KaTeX.

      <Repere auQuitter={…} />

  DEUX MODES
    courbes   : f(x) et, en option, g(x) ; on glisse un point sur la courbe de f, on demande les
                zéros, les extremums, les croisements, l'image d'un nombre, les antécédents d'un
                nombre, le tableau de variations, le tableau de signes ;
    vecteurs  : on pose jusqu'à trois points A, B, C en touchant le repère (ils tombent sur la
                grille), on les déplace, et l'on demande les coordonnées de AB, la somme AB + AC,
                le milieu de [AB], le centre de gravité de ABC, la longueur AB, la droite (AB),
                si AB et AC sont colinéaires.

  Les calculs sans écran sont dans repere.js (testé) ; Giac est dans src/lib/giac.js.
  Rien n'est enregistré : le repère est un outil, pas une étape.
-->
<script>
  import { onMount } from "svelte";
  import { demanderAGiac, etatDeGiac } from "../lib/giac.js";
  import Formule from "../composants/Formule.svelte";
  import {
    CADRE_DE_DEPART, LARGEUR, versEcran, versMaths, pasDesGraduations, graduations, zoomer, glisser, auPas,
    enEcritureGiac, COMMANDES, nettoyer, estUneErreur, lireListe, lireSolutions, lireTableau, lireCase, lireCouple, enFrancais,
  } from "./repere.js";

  let { auQuitter } = $props();

  // ---- L'état ----
  let mode = $state("courbes");
  let cadre = $state({ ...CADRE_DE_DEPART });
  let occupe = $state(false);
  let erreur = $state(null);
  let giacPret = $state(etatDeGiac.pret);
  let svg = $state();

  // Les courbes.
  let texteF = $state("x² − 3x + 1");
  let texteG = $state("");
  let courbes = $state([]);          // [{ nom, expression, points: [{ x, y }|null], couleur }]
  let reponses = $state([]);         // ce que le panneau affiche : [{ titre, latex, lignes, tableau, texte }]
  let marques = $state([]);          // les points marqués sur le dessin : [{ x, y, nom }]
  let pointSurF = $state(null);      // le point qu'on glisse : { x, y } (approché)
  let valeurA = $state("2");
  let valeurK = $state("1");

  // Les vecteurs.
  const NOMS = ["A", "B", "C"];
  let points = $state([]);           // [{ nom, x, y }]
  let traits = $state([]);           // ce qu'on dessine en plus : [{ sorte: "vecteur"|"point"|"droite", … }]
  let glissement = $state(null);     // le point qu'on déplace : son nom

  onMount(() => {
    // Giac se charge au démarrage du jeu ; ici on attend qu'il soit prêt, puis on trace f.
    const attendre = () => { if (etatDeGiac.pret) { giacPret = true; tracer(); } else setTimeout(attendre, 300); };
    attendre();
  });

  // ---- Giac ----
  async function giac(commande) {
    const reponse = await demanderAGiac(commande);
    if (estUneErreur(reponse)) throw new Error("Giac n'a pas compris : " + commande);
    return reponse;
  }
  async function latexDe(expression) {
    return nettoyer(await giac(COMMANDES.latex(expression)));
  }
  async function approcheDe(expression) {
    return nettoyer(await giac(COMMANDES.approche(expression)));
  }
  // Lance un calcul, en montrant qu'on attend et en disant l'erreur s'il y en a une.
  async function calculer(travail) {
    occupe = true; erreur = null;
    try { await travail(); } catch (e) { erreur = e.message; }
    occupe = false;
  }

  // ---- Le dessin : la grille, les axes, les graduations ----
  let pas = $derived(pasDesGraduations(cadre));
  let gradsX = $derived(graduations(cadre.xMin, cadre.xMax, pas));
  let gradsY = $derived(graduations(cadre.yMin, cadre.yMax, pas));
  let origine = $derived(versEcran(cadre, 0, 0));
  const e = (x, y) => versEcran(cadre, x, y);
  const n = (v) => Math.round(v * 10) / 10;

  // Le chemin SVG d'une courbe : on lève le crayon à chaque trou (infini, complexe) et à chaque
  // saut qui sort du cadre (les deux branches de 1/x ne doivent pas être reliées).
  function cheminDe(courbe) {
    let d = "", crayonLeve = true;
    const limite = (cadre.yMax - cadre.yMin) * 2;
    let precedent = null;
    for (const p of courbe.points) {
      if (p === null || Math.abs(p.y) > Math.abs(cadre.yMax) + limite || (precedent && Math.abs(p.y - precedent.y) > limite)) { crayonLeve = true; precedent = p; continue; }
      const q = e(p.x, p.y);
      d += (crayonLeve ? "M" : "L") + n(q.x) + " " + n(q.y);
      crayonLeve = false; precedent = p;
    }
    return d;
  }

  // ---- Les courbes ----
  async function tracer() {
    await calculer(async () => {
      const nouvelles = [];
      for (const [nom, texte, couleur] of [["f", texteF, "#1d5fbf"], ["g", texteG, "#c8471f"]]) {
        const expression = enEcritureGiac(texte);
        if (expression === "") continue;
        const liste = lireListe(await giac(COMMANDES.pointsDeLaCourbe(expression, cadre.xMin, cadre.xMax, 240)));
        if (liste === null) throw new Error("Je ne sais pas tracer « " + texte + " ».");
        const pasX = (cadre.xMax - cadre.xMin) / 240;
        nouvelles.push({ nom, expression, couleur, points: liste.map((y, i) => (y === null ? null : { x: cadre.xMin + i * pasX, y })) });
      }
      courbes = nouvelles;
      marques = [];
      pointSurF = null;
    });
  }
  const f = () => courbes.find((c) => c.nom === "f")?.expression ?? null;
  const g = () => courbes.find((c) => c.nom === "g")?.expression ?? null;

  // La valeur de f en x, lue sur les points tracés (approchée, pour suivre le doigt).
  function yApproche(x) {
    const courbe = courbes.find((c) => c.nom === "f");
    if (!courbe) return null;
    const pasX = (cadre.xMax - cadre.xMin) / 240;
    const i = Math.round((x - cadre.xMin) / pasX);
    return courbe.points[i]?.y ?? null;
  }

  function ajouterReponse(reponse) {
    reponses = [reponse, ...reponses].slice(0, 6);
  }

  async function demanderZeros() {
    if (!f()) return;
    await calculer(async () => {
      const solutions = lireSolutions(await giac(COMMANDES.zeros(f())));
      const lignes = [];
      marques = [];
      for (const s of solutions) {
        const approche = Number(await approcheDe(s));
        if (Number.isFinite(approche)) marques = [...marques, { x: approche, y: 0, nom: "" }];
        lignes.push({ latex: "x = " + (await latexDe(s)), texte: Number.isFinite(approche) ? "≈ " + approche : "" });
      }
      ajouterReponse({ titre: solutions.length === 0 ? "f ne s'annule pas" : solutions.length === 1 ? "Un zéro" : solutions.length + " zéros", lignes });
    });
  }

  async function demanderExtremums() {
    if (!f()) return;
    await calculer(async () => {
      const xs = lireSolutions(await giac(COMMANDES.extremums(f())));
      const lignes = [];
      marques = [];
      for (const x of xs) {
        const y = nettoyer(await giac(COMMANDES.image(f(), x)));
        const ax = Number(await approcheDe(x)), ay = Number(await approcheDe(y));
        if (Number.isFinite(ax) && Number.isFinite(ay)) marques = [...marques, { x: ax, y: ay, nom: "" }];
        lignes.push({ latex: "f\\left(" + (await latexDe(x)) + "\\right) = " + (await latexDe(y)), texte: "" });
      }
      ajouterReponse({ titre: xs.length === 0 ? "Pas d'extremum : la pente ne s'annule jamais" : "Là où la pente s'annule", lignes });
    });
  }

  async function demanderCroisements() {
    if (!f() || !g()) return;
    await calculer(async () => {
      const xs = lireSolutions(await giac(COMMANDES.croisements(f(), g())));
      const lignes = [];
      marques = [];
      for (const x of xs) {
        if (/rootof|and|or|</.test(x)) { lignes.push({ latex: "", texte: "x ≈ " + enFrancais(await approcheDe(x)) }); continue; }
        const y = nettoyer(await giac(COMMANDES.image(f(), x)));
        const ax = Number(await approcheDe(x)), ay = Number(await approcheDe(y));
        if (Number.isFinite(ax) && Number.isFinite(ay)) marques = [...marques, { x: ax, y: ay, nom: "" }];
        lignes.push({ latex: "x = " + (await latexDe(x)) + "\\ ;\\ y = " + (await latexDe(y)), texte: "" });
      }
      ajouterReponse({ titre: xs.length === 0 ? "Les courbes ne se croisent pas" : "Là où f et g se croisent", lignes });
    });
  }

  async function demanderImage() {
    if (!f()) return;
    await calculer(async () => {
      const a = enEcritureGiac(valeurA);
      const y = nettoyer(await giac(COMMANDES.image(f(), a)));
      const ax = Number(await approcheDe(a)), ay = Number(await approcheDe(y));
      if (Number.isFinite(ax) && Number.isFinite(ay)) marques = [{ x: ax, y: ay, nom: "" }];
      ajouterReponse({ titre: "L'image de " + valeurA, lignes: [{ latex: "f\\left(" + (await latexDe(a)) + "\\right) = " + (await latexDe(y)), texte: Number.isFinite(ay) ? "≈ " + ay : "" }] });
    });
  }

  async function demanderAntecedents() {
    if (!f()) return;
    await calculer(async () => {
      const k = enEcritureGiac(valeurK);
      const xs = lireSolutions(await giac(COMMANDES.antecedents(f(), k)));
      const lignes = [];
      marques = [];
      for (const x of xs) {
        if (/rootof|and|or|</.test(x)) { lignes.push({ latex: "", texte: "x ≈ " + enFrancais(await approcheDe(x)) }); continue; }
        const ax = Number(await approcheDe(x)), ak = Number(await approcheDe(k));
        if (Number.isFinite(ax) && Number.isFinite(ak)) marques = [...marques, { x: ax, y: ak, nom: "" }];
        lignes.push({ latex: "x = " + (await latexDe(x)), texte: Number.isFinite(ax) ? "≈ " + ax : "" });
      }
      ajouterReponse({ titre: xs.length === 0 ? valeurK + " n'a pas d'antécédent" : xs.length === 1 ? "Un antécédent de " + valeurK : xs.length + " antécédents de " + valeurK, lignes });
    });
  }

  async function demanderTableau(sorte) {
    if (!f()) return;
    await calculer(async () => {
      const commande = sorte === "variations" ? COMMANDES.tableauDeVariations(f()) : COMMANDES.tableauDeSignes(f());
      const tableau = lireTableau(await giac(commande));
      if (tableau === null) throw new Error("Giac n'a pas pu dresser ce tableau.");
      // Le tableau de variations de Giac a quatre lignes : x, y', y, y''. On garde x et y.
      const lignes = sorte === "variations" ? [tableau[0], tableau[2]] : tableau;
      ajouterReponse({ titre: sorte === "variations" ? "Le tableau de variations de f" : "Le tableau de signes de f", tableau: lignes.map((l, i) => ({ tete: i === 0 ? "x" : "f(x)", cases: l.cases.map(lireCase) })) });
    });
  }

  // ---- Le point qu'on glisse sur f ----
  function positionDuPointeur(evenement) {
    const boite = svg.getBoundingClientRect();
    return versMaths(cadre, ((evenement.clientX - boite.left) / boite.width) * LARGEUR, ((evenement.clientY - boite.top) / boite.height) * LARGEUR);
  }
  function toucher(evenement) {
    const p = positionDuPointeur(evenement);
    if (mode === "courbes") {
      if (!f()) return;
      svg.setPointerCapture(evenement.pointerId);
      suivre(p.x);
    } else {
      // Un point existant à moins d'un demi-pas : on le déplace ; sinon on en pose un nouveau.
      const proche = points.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < pas * 0.5);
      if (proche) { glissement = proche.nom; svg.setPointerCapture(evenement.pointerId); return; }
      if (points.length >= 3) return;
      points = [...points, { nom: NOMS[points.length], x: auPas(p.x, pasDesPoints()), y: auPas(p.y, pasDesPoints()) }];
      traits = [];
    }
  }
  function bouger(evenement) {
    if (mode === "courbes") { if (pointSurF !== null && evenement.buttons > 0) suivre(positionDuPointeur(evenement).x); return; }
    if (glissement === null) return;
    const p = positionDuPointeur(evenement);
    points = points.map((q) => (q.nom === glissement ? { ...q, x: auPas(p.x, pasDesPoints()), y: auPas(p.y, pasDesPoints()) } : q));
    traits = [];
  }
  async function lacher() {
    if (mode === "vecteurs") { glissement = null; return; }
    if (pointSurF === null) return;
    // Au lâcher, on arrondit x au demi-pas et on demande à Giac la valeur exacte.
    const x = auPas(pointSurF.x, pas / 2);
    await calculer(async () => {
      const y = nettoyer(await giac(COMMANDES.image(f(), x)));
      const ay = Number(await approcheDe(y));
      pointSurF = { x, y: Number.isFinite(ay) ? ay : null };
      ajouterReponse({ titre: "Le point glissé", lignes: [{ latex: "f\\left(" + (await latexDe(String(x))) + "\\right) = " + (await latexDe(y)), texte: Number.isFinite(ay) ? "≈ " + ay : "" }] });
    });
  }
  function suivre(x) {
    const y = yApproche(x);
    pointSurF = { x, y };
  }
  const pasDesPoints = () => (pas >= 1 ? 1 : 0.5);

  // ---- Les vecteurs ----
  const P = (nom) => points.find((q) => q.nom === nom);
  const vecteurDe = (a, b) => ({ x: P(b).x - P(a).x, y: P(b).y - P(a).y });

  async function demanderVecteur(a, b) {
    if (!P(a) || !P(b)) return;
    await calculer(async () => {
      const u = lireCouple(await giac(COMMANDES.vecteur(P(a), P(b))));
      traits = [{ sorte: "vecteur", de: P(a), vers: P(b), nom: a + b }];
      ajouterReponse({ titre: "Le vecteur " + a + b, lignes: [{ latex: "\\overrightarrow{" + a + b + "}\\ \\left(" + (await latexDe(u.x)) + "\\ ;\\ " + (await latexDe(u.y)) + "\\right)", texte: "" }] });
    });
  }
  async function demanderSomme() {
    if (points.length < 3) return;
    await calculer(async () => {
      const u = vecteurDe("A", "B"), v = vecteurDe("A", "C");
      const s = lireCouple(await giac(COMMANDES.somme(u, v)));
      const D = { nom: "D", x: P("A").x + Number(s.x), y: P("A").y + Number(s.y) };
      traits = [{ sorte: "vecteur", de: P("A"), vers: P("B"), nom: "AB" }, { sorte: "vecteur", de: P("A"), vers: P("C"), nom: "AC" }, { sorte: "vecteur", de: P("A"), vers: D, nom: "AB + AC", couleur: "#e65100" }, { sorte: "point", point: D, nom: "D" }];
      ajouterReponse({ titre: "La somme AB + AC", lignes: [{ latex: "\\overrightarrow{AB}+\\overrightarrow{AC}\\ \\left(" + (await latexDe(s.x)) + "\\ ;\\ " + (await latexDe(s.y)) + "\\right) = \\overrightarrow{AD}", texte: "D est le quatrième sommet du parallélogramme ABDC" }] });
    });
  }
  async function demanderMilieu() {
    if (points.length < 2) return;
    await calculer(async () => {
      const I = lireCouple(await giac(COMMANDES.milieu(P("A"), P("B"))));
      traits = [{ sorte: "segment", de: P("A"), vers: P("B") }, { sorte: "point", point: { x: Number(await approcheDe(I.x)), y: Number(await approcheDe(I.y)) }, nom: "I" }];
      ajouterReponse({ titre: "Le milieu de [AB]", lignes: [{ latex: "I\\left(" + (await latexDe(I.x)) + "\\ ;\\ " + (await latexDe(I.y)) + "\\right)", texte: "la moyenne des coordonnées de A et de B" }] });
    });
  }
  async function demanderCentreDeGravite() {
    if (points.length < 3) return;
    await calculer(async () => {
      const G = lireCouple(await giac(COMMANDES.centreDeGravite(P("A"), P("B"), P("C"))));
      traits = [{ sorte: "segment", de: P("A"), vers: P("B") }, { sorte: "segment", de: P("B"), vers: P("C") }, { sorte: "segment", de: P("C"), vers: P("A") },
        { sorte: "point", point: { x: Number(await approcheDe(G.x)), y: Number(await approcheDe(G.y)) }, nom: "G" }];
      ajouterReponse({ titre: "Le centre de gravité de ABC", lignes: [{ latex: "G\\left(" + (await latexDe(G.x)) + "\\ ;\\ " + (await latexDe(G.y)) + "\\right)", texte: "la moyenne des trois sommets : là où se croisent les médianes" }] });
    });
  }
  async function demanderDistance() {
    if (points.length < 2) return;
    await calculer(async () => {
      const d = nettoyer(await giac(COMMANDES.distance(P("A"), P("B"))));
      traits = [{ sorte: "segment", de: P("A"), vers: P("B") }];
      ajouterReponse({ titre: "La longueur AB", lignes: [{ latex: "AB = " + (await latexDe(d)), texte: "≈ " + enFrancais(await approcheDe(d)) + " (Pythagore sur les coordonnées)" }] });
    });
  }
  async function demanderDroite() {
    if (points.length < 2) return;
    await calculer(async () => {
      const cartesienne = nettoyer(await giac(COMMANDES.equationCartesienne(P("A"), P("B"))));
      const reduites = lireSolutions(await giac(COMMANDES.equationReduite(P("A"), P("B"))));
      traits = [{ sorte: "droite", de: P("A"), vers: P("B") }];
      const lignes = [{ latex: (await latexDe(cartesienne)) + " = 0", texte: "équation cartésienne" }];
      if (reduites.length === 1) lignes.push({ latex: "y = " + (await latexDe(reduites[0])), texte: "équation réduite" });
      else lignes.push({ latex: "x = " + (await latexDe(String(P("A").x))), texte: "une droite verticale n'a pas d'équation réduite" });
      ajouterReponse({ titre: "La droite (AB)", lignes });
    });
  }
  async function demanderColinearite() {
    if (points.length < 3) return;
    await calculer(async () => {
      const u = vecteurDe("A", "B"), v = vecteurDe("A", "C");
      const det = nettoyer(await giac(COMMANDES.determinant(u, v)));
      traits = [{ sorte: "vecteur", de: P("A"), vers: P("B"), nom: "AB" }, { sorte: "vecteur", de: P("A"), vers: P("C"), nom: "AC" }];
      ajouterReponse({ titre: det === "0" ? "AB et AC sont colinéaires : A, B et C sont alignés" : "AB et AC ne sont pas colinéaires", lignes: [{ latex: "x\\,y' - x'\\,y = " + (await latexDe(det)), texte: "le déterminant : nul si et seulement si les vecteurs sont colinéaires" }] });
    });
  }

  // ---- Le cadre ----
  function changerLeCadre(nouveau) {
    cadre = nouveau;
    if (mode === "courbes" && courbes.length > 0) tracer();
  }
  function effacerLesPoints() { points = []; traits = []; reponses = []; }
  function changerDeMode(nouveau) { mode = nouveau; reponses = []; marques = []; pointSurF = null; traits = []; erreur = null; }

  // Les flèches des vecteurs dessinés : du point de départ au point d'arrivée, avec sa pointe.
  function fleche(de, vers) {
    const a = e(de.x, de.y), b = e(vers.x, vers.y);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const px = b.x - 10 * Math.cos(angle), py = b.y - 10 * Math.sin(angle);
    const qx = -Math.sin(angle) * 5, qy = Math.cos(angle) * 5;
    return { ligne: `M${n(a.x)} ${n(a.y)}L${n(px)} ${n(py)}`, pointe: `M${n(b.x)} ${n(b.y)}L${n(px + qx)} ${n(py + qy)}L${n(px - qx)} ${n(py - qy)}Z` };
  }
  // Une droite par deux points, prolongée jusqu'aux bords du dessin.
  function droite(de, vers) {
    const dx = vers.x - de.x, dy = vers.y - de.y;
    const t = 100;
    const a = e(de.x - t * dx, de.y - t * dy), b = e(de.x + t * dx, de.y + t * dy);
    return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`;
  }
</script>

<div class="repere">
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auQuitter}>← Quitter</button>
    <h1>Le repère</h1>
    <div class="modes" role="tablist" aria-label="Ce qu'on fait dans le repère">
      <button type="button" role="tab" aria-selected={mode === "courbes"} onclick={() => changerDeMode("courbes")}>Courbes</button>
      <button type="button" role="tab" aria-selected={mode === "vecteurs"} onclick={() => changerDeMode("vecteurs")}>Vecteurs</button>
    </div>
  </header>

  <div class="corps">
    <div class="dessin">
      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
      <svg bind:this={svg} viewBox="0 0 {LARGEUR} {LARGEUR}" role="img" aria-label={mode === "courbes" ? "Le repère et les courbes" : "Le repère et les points"}
        onpointerdown={toucher} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher} style="touch-action: none">
        <rect width={LARGEUR} height={LARGEUR} fill="#fffdf6" />
        <!-- La grille et les graduations. -->
        {#each gradsX as x (x)}
          <line x1={n(e(x, 0).x)} y1="0" x2={n(e(x, 0).x)} y2={LARGEUR} stroke={x === 0 ? "#1f2430" : "#e3e0d6"} stroke-width={x === 0 ? 1.6 : 1} />
          {#if x !== 0}<text x={n(e(x, 0).x)} y={n(Math.min(Math.max(origine.y + 13, 12), LARGEUR - 4))} class="grad">{x}</text>{/if}
        {/each}
        {#each gradsY as y (y)}
          <line x1="0" y1={n(e(0, y).y)} x2={LARGEUR} y2={n(e(0, y).y)} stroke={y === 0 ? "#1f2430" : "#e3e0d6"} stroke-width={y === 0 ? 1.6 : 1} />
          {#if y !== 0}<text x={n(Math.min(Math.max(origine.x - 4, 14), LARGEUR - 4))} y={n(e(0, y).y + 4)} class="grad droite">{y}</text>{/if}
        {/each}
        <!-- Les courbes. -->
        {#each courbes as courbe (courbe.nom)}
          <path d={cheminDe(courbe)} fill="none" stroke={courbe.couleur} stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />
        {/each}
        {#each courbes as courbe (courbe.nom)}
          {@const dernier = [...courbe.points].reverse().find((p) => p !== null && Math.abs(p.y) < cadre.yMax)}
          {#if dernier}<text x={n(e(dernier.x, dernier.y).x - 6)} y={n(e(dernier.x, dernier.y).y - 6)} fill={courbe.couleur} class="nom">{courbe.nom}</text>{/if}
        {/each}
        <!-- Les points marqués par un calcul. -->
        {#each marques as m, i (i)}
          <circle cx={n(e(m.x, m.y).x)} cy={n(e(m.x, m.y).y)} r="5" fill="#f2b705" stroke="#1f2430" stroke-width="1.5" />
        {/each}
        {#if pointSurF !== null && pointSurF.y !== null}
          <line x1={n(e(pointSurF.x, 0).x)} y1={n(e(0, pointSurF.y).y)} x2={n(e(pointSurF.x, 0).x)} y2={n(origine.y)} stroke="#1d5fbf" stroke-dasharray="4 4" />
          <line x1={n(origine.x)} y1={n(e(0, pointSurF.y).y)} x2={n(e(pointSurF.x, 0).x)} y2={n(e(0, pointSurF.y).y)} stroke="#1d5fbf" stroke-dasharray="4 4" />
          <circle cx={n(e(pointSurF.x, pointSurF.y).x)} cy={n(e(pointSurF.x, pointSurF.y).y)} r="6" fill="#1d5fbf" stroke="#fff" stroke-width="2" />
        {/if}
        <!-- Les vecteurs, segments, droites et points demandés. -->
        {#each traits as t, i (i)}
          {#if t.sorte === "vecteur"}
            {@const fl = fleche(t.de, t.vers)}
            <path d={fl.ligne} stroke={t.couleur ?? "#1d5fbf"} stroke-width="3" fill="none" stroke-linecap="round" />
            <path d={fl.pointe} fill={t.couleur ?? "#1d5fbf"} />
          {:else if t.sorte === "segment"}
            <line x1={n(e(t.de.x, t.de.y).x)} y1={n(e(t.de.x, t.de.y).y)} x2={n(e(t.vers.x, t.vers.y).x)} y2={n(e(t.vers.x, t.vers.y).y)} stroke="#1d5fbf" stroke-width="2.4" />
          {:else if t.sorte === "droite"}
            <path d={droite(t.de, t.vers)} stroke="#1d5fbf" stroke-width="2.4" fill="none" />
          {:else if t.sorte === "point"}
            <circle cx={n(e(t.point.x, t.point.y).x)} cy={n(e(t.point.x, t.point.y).y)} r="5" fill="#f2b705" stroke="#1f2430" stroke-width="1.5" />
            <text x={n(e(t.point.x, t.point.y).x + 8)} y={n(e(t.point.x, t.point.y).y - 8)} class="nom">{t.nom}</text>
          {/if}
        {/each}
        {#each points as p (p.nom)}
          <circle cx={n(e(p.x, p.y).x)} cy={n(e(p.x, p.y).y)} r="7" fill="#e5484d" stroke="#fff" stroke-width="2" />
          <text x={n(e(p.x, p.y).x + 9)} y={n(e(p.x, p.y).y - 9)} class="nom">{p.nom}</text>
        {/each}
      </svg>
      <div class="cadre-boutons">
        <button type="button" class="rond" onclick={() => changerLeCadre(zoomer(cadre, 0.5))} aria-label="Zoomer">+</button>
        <button type="button" class="rond" onclick={() => changerLeCadre(zoomer(cadre, 2))} aria-label="Dézoomer">−</button>
        <button type="button" class="rond" onclick={() => changerLeCadre(glisser(cadre, -pas * 2, 0))} aria-label="Vers la gauche">←</button>
        <button type="button" class="rond" onclick={() => changerLeCadre(glisser(cadre, pas * 2, 0))} aria-label="Vers la droite">→</button>
        <button type="button" class="rond" onclick={() => changerLeCadre(glisser(cadre, 0, pas * 2))} aria-label="Vers le haut">↑</button>
        <button type="button" class="rond" onclick={() => changerLeCadre(glisser(cadre, 0, -pas * 2))} aria-label="Vers le bas">↓</button>
        <button type="button" class="rond large" onclick={() => changerLeCadre({ ...CADRE_DE_DEPART })}>Recentrer</button>
      </div>
      {#if !giacPret}<p class="attente">Le moteur de calcul se charge…</p>{/if}
    </div>

    <div class="panneau">
      {#if mode === "courbes"}
        <label>f(x) = <input type="text" bind:value={texteF} onkeydown={(ev) => ev.key === "Enter" && tracer()} aria-label="La formule de f" autocomplete="off" /></label>
        <label>g(x) = <input type="text" bind:value={texteG} onkeydown={(ev) => ev.key === "Enter" && tracer()} placeholder="facultatif" aria-label="La formule de g" autocomplete="off" /></label>
        <div class="touches" aria-label="Des morceaux à insérer">
          {#each ["x²", "x³", "√(", "1/x", "|x|", "(", ")"] as morceau (morceau)}
            <button type="button" onclick={() => (texteF += morceau === "|x|" ? "abs(x)" : morceau)}>{morceau}</button>
          {/each}
        </div>
        <button type="button" class="bouton-principal" onclick={tracer} disabled={occupe || !giacPret}>Tracer</button>
        <div class="demandes">
          <button type="button" onclick={demanderZeros} disabled={occupe || !f()}>Les zéros de f</button>
          <button type="button" onclick={demanderExtremums} disabled={occupe || !f()}>Les extremums</button>
          <button type="button" onclick={demanderCroisements} disabled={occupe || !f() || !g()}>f et g se croisent</button>
          <button type="button" onclick={() => demanderTableau("variations")} disabled={occupe || !f()}>Tableau de variations</button>
          <button type="button" onclick={() => demanderTableau("signes")} disabled={occupe || !f()}>Tableau de signes</button>
        </div>
        <div class="deux">
          <label>L'image de <input type="text" bind:value={valeurA} aria-label="Un nombre" size="4" /></label>
          <button type="button" onclick={demanderImage} disabled={occupe || !f()}>Calculer f(a)</button>
          <label>Les antécédents de <input type="text" bind:value={valeurK} aria-label="Un nombre" size="4" /></label>
          <button type="button" onclick={demanderAntecedents} disabled={occupe || !f()}>Résoudre f(x) = k</button>
        </div>
        <p class="aide">Glisse ton doigt sur le repère : le point suit la courbe de f, et Giac dit sa valeur exacte quand tu lâches.</p>
      {:else}
        <p class="aide">Touche le repère pour poser A, B puis C (ils tombent sur la grille). Glisse un point pour le déplacer.</p>
        <p class="coordonnees">
          {#each points as p (p.nom)}<span>{p.nom} ({p.x} ; {p.y})</span>{/each}
          {#if points.length === 0}<span>Aucun point encore.</span>{/if}
        </p>
        <div class="demandes">
          <button type="button" onclick={() => demanderVecteur("A", "B")} disabled={occupe || points.length < 2}>Le vecteur AB</button>
          <button type="button" onclick={demanderDistance} disabled={occupe || points.length < 2}>La longueur AB</button>
          <button type="button" onclick={demanderMilieu} disabled={occupe || points.length < 2}>Le milieu de [AB]</button>
          <button type="button" onclick={demanderDroite} disabled={occupe || points.length < 2}>La droite (AB)</button>
          <button type="button" onclick={demanderSomme} disabled={occupe || points.length < 3}>AB + AC</button>
          <button type="button" onclick={demanderColinearite} disabled={occupe || points.length < 3}>AB et AC colinéaires ?</button>
          <button type="button" onclick={demanderCentreDeGravite} disabled={occupe || points.length < 3}>Le centre de gravité</button>
          <button type="button" onclick={effacerLesPoints} disabled={points.length === 0}>Effacer les points</button>
        </div>
      {/if}

      {#if erreur !== null}<p class="erreur">{erreur}</p>{/if}
      <div class="reponses" aria-live="polite">
        {#each reponses as reponse, i (i)}
          <section class="reponse">
            <h2>{reponse.titre}</h2>
            {#if reponse.lignes}
              {#each reponse.lignes as ligne, j (j)}
                <p class="ligne">{#if ligne.latex}<Formule latex={ligne.latex} />{/if}{#if ligne.texte}<span class="texte">{ligne.texte}</span>{/if}</p>
              {/each}
            {/if}
            {#if reponse.tableau}
              <div class="tableau-defile"><table class="tableau"><tbody>
                {#each reponse.tableau as ligne, j (j)}
                  <tr><th>{ligne.tete}</th>{#each ligne.cases as c, k (k)}<td class:fleche={c === "↗" || c === "↘"}>{c}</td>{/each}</tr>
                {/each}
              </tbody></table></div>
            {/if}
          </section>
        {/each}
      </div>
    </div>
  </div>
</div>

<style>
  .repere { display: flex; flex-direction: column; min-height: 100vh; background: var(--fond); }
  .barre { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  /* Sur un téléphone, les deux modes passent sous le titre : « Le repère » reste lisible. */
  @media (max-width: 600px) { .modes { order: 3; flex-basis: 100%; } .modes button { flex: 1; } }
  .barre h1 { flex: 1; margin: 0; font-size: 20px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .modes { display: flex; gap: 2px; }
  .modes button { min-height: 40px; padding: 0 12px; border: 2px solid var(--trait); border-radius: 16px; background: transparent; color: var(--encre-douce); font: inherit; font-weight: 700; }
  .modes button[aria-selected="true"] { border-color: var(--action); background: var(--action); color: #fff; }
  .corps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 12px; max-width: 1100px; margin: 0 auto; width: 100%; }
  @media (min-width: 900px) { .corps { grid-template-columns: minmax(320px, 480px) minmax(0, 1fr); align-items: start; } }
  .dessin { display: grid; gap: 8px; }
  svg { width: 100%; max-width: 480px; height: auto; border: 1px solid var(--trait); border-radius: 8px; background: #fffdf6; display: block; cursor: crosshair; }
  .grad { font-size: 11px; fill: #5c6370; text-anchor: middle; }
  .grad.droite { text-anchor: end; }
  .nom { font-size: 13px; font-weight: 700; fill: #1f2430; }
  .cadre-boutons { display: flex; flex-wrap: wrap; gap: 6px; }
  .rond { min-width: 40px; min-height: 40px; border: 2px solid var(--trait); border-radius: 20px; background: var(--carte); font: inherit; font-size: 18px; color: var(--encre); }
  .rond.large { padding: 0 14px; font-size: 14px; font-weight: 600; }
  .attente { margin: 0; color: var(--encre-douce); font-size: 14px; }
  .panneau { display: grid; gap: 10px; align-content: start; min-width: 0; }
  label { display: flex; align-items: center; gap: 8px; font-weight: 600; }
  input[type="text"] { flex: 1; min-width: 0; min-height: 40px; padding: 0 10px; border: 2px solid var(--trait); border-radius: 10px; font: inherit; font-size: 16px; background: var(--carte); color: var(--encre); }
  input[type="text"]:focus { outline: none; border-color: var(--action); }
  .touches { display: flex; flex-wrap: wrap; gap: 6px; }
  .touches button, .demandes button, .deux button { min-height: 38px; padding: 0 12px; border: 2px solid var(--trait); border-radius: 12px; background: var(--carte); font: inherit; font-size: 14px; font-weight: 600; color: var(--encre); }
  .touches button:disabled, .demandes button:disabled, .deux button:disabled, .bouton-principal:disabled { opacity: .45; }
  .demandes { display: flex; flex-wrap: wrap; gap: 6px; }
  .deux { display: grid; grid-template-columns: 1fr auto; gap: 6px 8px; align-items: center; }
  .deux input { flex: none; width: 5em; }
  .aide, .coordonnees { margin: 0; color: var(--encre-douce); font-size: 14px; }
  .coordonnees span { display: inline-block; margin-right: 12px; font-weight: 700; color: var(--encre); }
  .erreur { margin: 0; padding: 8px 12px; border-left: 4px solid #c62828; background: #fbe7ea; color: var(--encre); font-size: 14px; }
  .reponses { display: grid; gap: 8px; }
  .reponse { padding: 10px 12px; background: var(--carte); border: 1px solid var(--trait); border-radius: 10px; display: grid; gap: 4px; }
  .reponse h2 { margin: 0; font-size: 15px; color: var(--action); }
  .ligne { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px; }
  .texte { color: var(--encre-douce); font-size: 14px; }
  .tableau-defile { overflow-x: auto; }
  .tableau { border-collapse: collapse; font-size: 15px; }
  .tableau th, .tableau td { border: 1px solid var(--trait); padding: 6px 10px; text-align: center; white-space: nowrap; }
  .tableau th { background: var(--fond); }
  .tableau td.fleche { font-size: 22px; color: var(--action); }
</style>
