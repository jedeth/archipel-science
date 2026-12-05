<!--
  L'ATELIER — LA FIGURE QU'ON MANIPULE
  ====================================
  Un canevas, un moteur physique (matter.js), et le doigt. Le joueur attrape un corps, le
  traîne, le lâche : le corps garde la vitesse du geste, glisse, rebondit sur les bords et
  sur les autres corps, et le téléphone vibre au choc.

  DEUX MONDES. Vu de dessus (une patinoire) : pas de pesanteur, seul le frottement du sol
  freine. Vu de côté (monde: "cote", 7 décembre 2026, pour « La chute ») : la pesanteur tire
  vers le bas, un sol ferme la vue, une planche peut être penchée, un corps peut être tenu en
  l'air jusqu'au bouton « Lâcher », un corps fixe peut avancer tout seul (le bateau) et
  d'autres le suivre (le mât, la cible, la bouteille tenue).

  CE QUE LA FICHE DÉCIDE (voir atelier.js) : les corps, les cibles, les poussées toutes
  prêtes (bouton « Pousser »), les réglages, la trace et son compteur, l'objectif.

  L'OBJECTIF : quand il est atteint (le corps visé passe dans la cible, ou s'y arrête),
  auObjectif() est appelée une fois. DefiDuMoule s'en sert pour juger un défi d'atelier.

  POUR LES ESSAIS : l'élément racine écoute l'événement « atelier-reussir » et tient alors
  l'objectif pour atteint ; jouer_moule.py ne sait pas lancer un palet du doigt. Il expose
  aussi data-position (le premier corps), data-corde (les poulies) et data-chrono (les
  écarts de la trace, en cm).

  Utilisation :
    <Atelier figure={…} accent="#1f9d6b" auObjectif={() => …} />
-->
<script>
  import Matter from "matter-js";
  import { couleur, ENCRE, ENCRE_DOUCE, SOMME, VALEURS_PAR_DEFAUT, COULEURS, estDansLaCible, sommeDesPoussees, elanDUnePoussee, chargeDesPoulies, vitesseDuLancer,
           echelleDeLaPesanteur, poseSurLaPlanche, intervalleDeLaTrace, ecartsDeLaTrace, vitessesDeLaTrace, pesanteurDeLAstre } from "./atelier.js";

  let {
    figure,                      // la donnée de l'atelier (atelier.js)
    accent = "#1d5fbf",          // la couleur de l'île
    auObjectif = null            // appelée une fois quand l'objectif est atteint
  } = $props();

  const { Engine, Bodies, Body, Composite, Events } = Matter;
  // La vitesse d'un corps en pixels par 1/60 s, quel que soit le pas du moteur.
  const vitesse = (b) => Body.getVelocity(b);
  // La figure est lue une fois, à la création : Figure.svelte recrée l'atelier si elle change.
  // svelte-ignore state_referenced_locally
  const [LARGEUR, HAUTEUR] = figure.vue;
  const PAS = 1000 / 60;         // l'unité de temps des vitesses de matter.js (pixels par 1/60 s)
  // svelte-ignore state_referenced_locally
  const COTE = figure.monde === "cote";      // vu de côté : la pesanteur, un sol en bas
  // svelte-ignore state_referenced_locally
  const ASTRE = figure.monde === "astre" ? figure.astre : null;   // un astre au milieu, qui attire en 1/d²
  // De côté et autour d'un astre, le moteur avance par pas de 1/240 s : la chute mesurée au
  // compteur colle alors à d = ½ g t² à 1 cm près (à 1/60 s, l'intégration décale tout d'une
  // demi-image : 6 cm au lieu de 5 pour le premier dixième de seconde), et l'orbite tient.
  const PAS_MOTEUR = COTE || ASTRE !== null ? 1000 / 240 : PAS;
  // svelte-ignore state_referenced_locally
  const TIR = ASTRE !== null ? (figure.tir ?? null) : null;   // le canon : un corps, une direction
  const trace = [];              // les marques du premier corps, une toutes les CHAQUE millisecondes
  // svelte-ignore state_referenced_locally
  const POULIES = figure.poulies ?? null;    // le mécanisme à corde, s'il y en a un (atelier.js)
  const RAYON_DE_POULIE = 12;
  const SOL = COTE ? 12 : 0;                 // l'épaisseur du sol dessiné, en bas de la vue
  // svelte-ignore state_referenced_locally
  const CHAQUE = intervalleDeLaTrace(figure.trace);
  // svelte-ignore state_referenced_locally
  const REPERE = (COTE && figure.trace?.repere) || null;   // la trace est gardée par rapport à ce corps
  // Un corps tenu par la corde ne connaît pas le moteur : il suit la main.
  const parLaCorde = (id) => POULIES !== null && (id === POULIES.main || id === POULIES.charge);
  // Un corps qui avance tout seul, ou qui en suit un : posé plus loin à chaque image, hors du moteur.
  const donnees = (id) => figure.corps.find((c) => c.id === id);
  const meneur = (c) => (c.suit !== undefined ? donnees(c.suit) : c.vitesse !== undefined ? c : null);
  let departs = {};              // id -> { x, y } : où chaque corps est posé au départ
  let corde = $state({ tiree: 0, montee: 0 });   // la corde tirée et la montée de la charge, en mètres
  let tenus = $state(new Set()); // les corps retenus en l'air, jusqu'au bouton « Lâcher »
  let horloge = null;            // ms depuis que le premier corps s'est mis en route (null : pas encore)
  let prochaineMarque = 0;       // l'horloge de la prochaine marque de la trace
  let precedente = null;         // où était le premier corps avant l'image en cours (la première marque)
  const roulis = {};             // id -> l'angle dessiné d'un disque qui roule (de côté : il glisse, on le dessine qui tourne)
  const avances = {};            // id -> de combien un corps qui avance s'est déplacé (il s'arrête au bord)

  let canevas = $state();        // l'élément <canvas>
  let racine = $state();         // l'élément racine, pour l'événement des essais
  // svelte-ignore state_referenced_locally
  let choix = $state((figure.reglages ?? []).map(() => 0));   // par réglage, le rang de la valeur choisie
  let atteint = $state(false);   // l'objectif est-il atteint ?
  // svelte-ignore state_referenced_locally
  let poussePrete = $state((figure.poussees ?? []).length > 0);   // le bouton « Pousser » est-il à prendre ?
  let tirPret = $state(TIR !== null);        // le bouton « Tirer » est-il à prendre ?
  let sommeVisible = $state(false);

  // ---- Les réglages ------------------------------------------------------------------------
  const valeursDe = (r) => r.valeurs ?? VALEURS_PAR_DEFAUT[r.cle];
  function valeurChoisie(cle, corps) {
    const rang = (figure.reglages ?? []).findIndex((r) => r.cle === cle && (corps === undefined || r.corps === corps));
    return rang === -1 ? undefined : valeursDe(figure.reglages[rang])[choix[rang]].valeur;
  }
  // Vu de dessus, le sol freine un peu par défaut ; de côté et autour d'un astre, rien (pas d'air).
  let frottement = $derived(valeurChoisie("frottement") ?? figure.sol?.frottement ?? (COTE || ASTRE !== null ? 0 : 0.02));
  let pesanteur = $derived(valeurChoisie("pesanteur") ?? figure.pesanteur ?? 9.8);
  const angleDe = (c) => valeurChoisie("angle", c.id) ?? c.angle ?? 0;
  const vitesseDe = (c) => valeurChoisie("vitesse", c.id) ?? c.vitesse ?? 0;
  const vitesseDuTir = () => valeurChoisie("tir") ?? TIR?.vitesse ?? 0;
  // Autour d'un astre, un réglage « distance » pose le CENTRE du corps à tant de rayons du centre
  // de l'astre, au-dessus (à 1 R, il est à moitié dans le sol : le compteur dit bien « g ÷ 1,0 »).
  function positionDeDepart(c) {
    const distance = ASTRE !== null ? valeurChoisie("distance", c.id) : undefined;
    if (distance === undefined) return { x: c.x, y: c.y };
    return { x: ASTRE.x, y: ASTRE.y - distance * ASTRE.r };
  }

  // ---- Le monde ---------------------------------------------------------------------------
  // svelte-ignore state_referenced_locally
  const engine = Engine.create({ gravity: COTE ? { x: 0, y: 1, scale: echelleDeLaPesanteur(pesanteur) } : { x: 0, y: 0 } });
  const corps = {};              // id -> corps de matter.js
  function construireLeMonde() {
    Composite.clear(engine.world, false);
    const epaisseur = 40;
    // De côté, le plafond est une vue plus haut : une balle lancée en l'air sort et revient.
    const haut = COTE ? -HAUTEUR : 0, bas = HAUTEUR - SOL;
    const options = { isStatic: true, restitution: COTE ? 0.5 : 0.7, friction: 0 };
    // Autour d'un astre, pas de bords : l'astre lui-même, rond, est le seul sol.
    if (ASTRE !== null) Composite.add(engine.world, Bodies.circle(ASTRE.x, ASTRE.y, ASTRE.r, { isStatic: true, restitution: 0.1, friction: 0.5, label: "astre" }, 60));
    else Composite.add(engine.world, [
      Bodies.rectangle(LARGEUR / 2, haut - epaisseur / 2, LARGEUR + 2 * epaisseur, epaisseur, options),
      Bodies.rectangle(LARGEUR / 2, bas + epaisseur / 2, LARGEUR + 2 * epaisseur, epaisseur, options),
      Bodies.rectangle(-epaisseur / 2, (haut + bas) / 2, epaisseur, bas - haut + 2 * epaisseur, options),
      Bodies.rectangle(LARGEUR + epaisseur / 2, (haut + bas) / 2, epaisseur, bas - haut + 2 * epaisseur, options),
    ]);
    departs = {};
    for (const id of Object.keys(corps)) delete corps[id];
    for (const id of Object.keys(roulis)) delete roulis[id];
    for (const id of Object.keys(avances)) delete avances[id];
    const retenus = new Set();
    for (const c of figure.corps) {
      // La main des poulies se place au bout de la corde, à droite de la poulie fixe.
      const depart = positionDeDepart(c);
      const x = POULIES !== null && c.id === POULIES.main ? positionDeLaMain() : depart.x;
      // Un disque posé sur une planche prend la hauteur qui le fait toucher.
      const y = c.pose !== undefined ? poseSurLaPlanche({ x, r: c.r }, { ...donnees(c.pose), angle: angleDe(donnees(c.pose)) }) : depart.y;
      const commun = {
        isStatic: c.fixe === true || parLaCorde(c.id),
        restitution: COTE ? 0.35 : ASTRE !== null ? 0.1 : 0.75, friction: COTE ? 0 : ASTRE !== null ? 0.3 : 0.02, frictionStatic: 0, frictionAir: frottement,
        angle: (angleDe(c) * Math.PI) / 180, label: c.id,
      };
      const corpsMatter = c.forme === "disque"
        ? Bodies.circle(x, y, c.r, commun)
        : Bodies.rectangle(x, y, c.largeur, c.hauteur, { ...commun, chamfer: { radius: 3 } });
      if (c.masse !== undefined && c.fixe !== true) Body.setMass(corpsMatter, c.masse);
      // Le corps du canon attend le tir, retenu.
      if (c.tenu === true || (TIR !== null && c.id === TIR.corps)) { Body.setStatic(corpsMatter, true); retenus.add(c.id); }
      corps[c.id] = corpsMatter;
      departs[c.id] = { x, y };
      Composite.add(engine.world, corpsMatter);
    }
    tenus = retenus;
    corde = { tiree: 0, montee: 0 };
    trace.length = 0;
    horloge = null;
    prochaineMarque = 0;
    atteint = false;
    poussePrete = (figure.poussees ?? []).length > 0;
    tirPret = TIR !== null;
    sommeVisible = false;
  }
  // La géométrie des poulies : la poulie fixe pend du plafond, à droite de la charge ; la
  // corde en descend à la verticale jusqu'à la main.
  function donneesDeLaCharge() { return donnees(POULIES.charge); }
  function hautDeLaCharge(c) { return c.forme === "disque" ? c.r : c.hauteur / 2; }
  function pouliesFixes() {
    const charge = donneesDeLaCharge();
    const R = RAYON_DE_POULIE;
    const y = (POULIES.plafond ?? 20) + R + 2;
    return { x: charge.x + (POULIES.mobile ? 2 * R : R), y, R };
  }
  function positionDeLaMain() { return pouliesFixes().x + RAYON_DE_POULIE; }
  construireLeMonde();

  // Le frottement et la pesanteur suivent leur réglage.
  $effect(() => {
    for (const c of figure.corps) if (corps[c.id] && c.fixe !== true) corps[c.id].frictionAir = frottement;
  });
  $effect(() => {
    if (COTE) engine.gravity.scale = echelleDeLaPesanteur(pesanteur);
  });
  // Un réglage d'angle, de vitesse ou de distance remet tout en place.
  function regler(rang, valeur) {
    choix[rang] = valeur;
    if (["angle", "vitesse", "distance"].includes(figure.reglages[rang].cle)) construireLeMonde();
  }

  // Le choc : une petite vibration, si le téléphone sait le faire.
  Events.on(engine, "collisionStart", (evenement) => {
    for (const paire of evenement.pairs) {
      const a = vitesse(paire.bodyA), b = vitesse(paire.bodyB);
      const choc = Math.hypot(a.x - b.x, a.y - b.y);
      if (choc > 1.5) { try { navigator.vibrate?.(choc > 6 ? 25 : 10); } catch { /* pas de vibreur */ } }
      // Ce qui touche l'astre s'y arrête net : un boulet retombé ne glisse pas autour de la Terre.
      if (ASTRE !== null) for (const [moi, autre] of [[paire.bodyA, paire.bodyB], [paire.bodyB, paire.bodyA]]) if (moi.label === "astre" && !autre.isStatic) Body.setStatic(autre, true);
    }
  });

  // ---- L'astre ---------------------------------------------------------------------------
  // À chaque image, chaque corps libre est tiré vers le centre de l'astre, en 1/d².
  function attirer() {
    if (ASTRE === null) return;
    for (const c of figure.corps) {
      if (c.fixe === true) continue;
      const b = corps[c.id];
      if (b.isStatic) continue;
      const { a, ux, uy } = pesanteurDeLAstre(ASTRE, b.position);
      // Le moteur compte les forces en masse × pixels par milliseconde carrée.
      Body.applyForce(b, b.position, { x: (ux * a * b.mass) / 1e6, y: (uy * a * b.mass) / 1e6 });
    }
  }
  // « Tirer » : le corps du canon part dans la direction du tir, à la vitesse choisie.
  function tirer() {
    if (!tirPret) return;
    const b = corps[TIR.corps];
    const n = Math.hypot(TIR.dx, TIR.dy);
    const v = (vitesseDuTir() * PAS) / 1000;
    Body.setStatic(b, false);
    tenus = new Set([...tenus].filter((id) => id !== TIR.corps));
    Body.setVelocity(b, { x: (TIR.dx / n) * v, y: (TIR.dy / n) * v });
    tirPret = false;
  }

  // ---- Les corps qui avancent tout seuls ----------------------------------------------
  // Le bateau avance de sa vitesse à chaque image et s'arrête au bord de la vue ; le mât, la
  // cible et la bouteille tenue le suivent, du même déplacement.
  function avancer(dt) {
    for (const c of figure.corps) {
      if (c.vitesse === undefined) continue;
      const b = corps[c.id];
      const demi = c.largeur / 2;
      const voulu = (avances[c.id] ?? 0) + (vitesseDe(c) * dt) / 1000;
      const borne = Math.min(LARGEUR - demi - c.x, Math.max(-c.x + demi, voulu));
      avances[c.id] = borne;
      Body.setPosition(b, { x: c.x + borne, y: c.y }, true);
    }
    for (const c of figure.corps) {
      if (c.suit === undefined || (!tenus.has(c.id) && c.fixe !== true)) continue;   // un corps lâché vole de ses propres ailes
      const d = avances[c.suit] ?? 0;
      Body.setPosition(corps[c.id], { x: departs[c.id].x + d, y: departs[c.id].y }, true);
    }
  }
  // Où est une cible maintenant (elle peut suivre le bateau).
  function positionDeLaCible(cible) {
    const d = cible.suit !== undefined ? (avances[cible.suit] ?? 0) : 0;
    return { x: cible.x + d, y: cible.y, r: cible.r };
  }
  // La vitesse (en pixels par image) qu'un corps tenu emporte quand on le lâche : celle du corps qu'il suit.
  function vitesseEmportee(id) {
    const c = donnees(id);
    const m = meneur(c);
    return { x: m === null || m === c ? 0 : (vitesseDe(m) * PAS) / 1000, y: 0 };
  }

  // ---- Le doigt ---------------------------------------------------------------------------
  let tenu = null;               // { id, dx, dy, passages, x, y } tant qu'un corps est tenu du doigt
  function pointDuDoigt(evenement) {
    const boite = canevas.getBoundingClientRect();
    return { x: (evenement.clientX - boite.left) * (LARGEUR / boite.width), y: (evenement.clientY - boite.top) * (HAUTEUR / boite.height), t: performance.now() };
  }
  function attraper(evenement) {
    const p = pointDuDoigt(evenement);
    // Le corps le plus proche sous le doigt (avec une marge, pour les petits disques).
    let choisi = null, plusPres = Infinity;
    for (const c of figure.corps) {
      if (c.fixe || c.attrapable === false || (POULIES !== null && c.id === POULIES.charge)) continue;   // la charge se tire par la corde
      const b = corps[c.id];
      const d = Math.hypot(b.position.x - p.x, b.position.y - p.y);
      const rayon = c.forme === "disque" ? c.r : Math.max(c.largeur, c.hauteur) / 2;
      if (d <= rayon + 14 && d < plusPres) { choisi = c.id; plusPres = d; }
    }
    if (choisi === null) return;
    canevas.setPointerCapture(evenement.pointerId);
    const b = corps[choisi];
    if (tenus.has(choisi)) { Body.setStatic(b, false); tenus = new Set([...tenus].filter((id) => id !== choisi)); if (TIR !== null && choisi === TIR.corps) tirPret = false; }
    Body.setVelocity(b, { x: 0, y: 0 });
    Body.setAngularVelocity(b, 0);
    tenu = { id: choisi, dx: b.position.x - p.x, dy: b.position.y - p.y, passages: [p], x: b.position.x, y: b.position.y };
  }
  function trainer(evenement) {
    if (tenu === null) return;
    const p = pointDuDoigt(evenement);
    const b = corps[tenu.id];
    if (parLaCorde(tenu.id)) { tirerLaCorde(p.y + tenu.dy); return; }
    tenu.x = Math.min(LARGEUR, Math.max(0, p.x + tenu.dx));
    tenu.y = Math.min(HAUTEUR, Math.max(0, p.y + tenu.dy));
    Body.setPosition(b, { x: tenu.x, y: tenu.y });
    Body.setVelocity(b, { x: 0, y: 0 });
    tenu.passages.push(p);
    if (tenu.passages.length > 12) tenu.passages.shift();
  }
  function lacher() {
    if (tenu === null) return;
    if (!parLaCorde(tenu.id)) {
      const { vx, vy } = vitesseDuLancer(tenu.passages);     // en pixels par milliseconde
      Body.setVelocity(corps[tenu.id], { x: vx * PAS, y: vy * PAS });   // matter compte en pixels par image
    }
    tenu = null;
  }
  // Avant chaque image : où est le premier corps (sa première marque, s'il se met en route), et
  // le corps tenu du doigt reste sous le doigt (entre deux passages, la pesanteur le tirerait).
  function avantLImage() {
    const b = corps[figure.corps[0].id];
    precedente = { x: b.position.x, y: b.position.y };
    if (tenu === null || parLaCorde(tenu.id)) return;
    const sousLeDoigt = corps[tenu.id];
    Body.setPosition(sousLeDoigt, { x: tenu.x, y: tenu.y });
    Body.setVelocity(sousLeDoigt, { x: 0, y: 0 });
  }
  // La corde : la main descend dans sa course, la charge monte d'autant ou de moitié.
  function tirerLaCorde(yVoulu) {
    const main = corps[POULIES.main], charge = corps[POULIES.charge];
    const etat = chargeDesPoulies(POULIES, yVoulu, departs[POULIES.main].y, departs[POULIES.charge].y);
    Body.setPosition(main, { x: departs[POULIES.main].x, y: etat.yMain });
    Body.setPosition(charge, { x: departs[POULIES.charge].x, y: etat.yCharge });
    corde = { tiree: etat.tiree, montee: etat.montee };
  }

  // ---- Les boutons ------------------------------------------------------------------------
  function pousser() {
    if (!poussePrete) return;
    for (const p of figure.poussees) {
      const b = corps[p.corps];
      const { vx, vy } = elanDUnePoussee(p, donnees(p.corps)?.masse ?? 1);
      const v = vitesse(b);
      Body.setVelocity(b, { x: v.x + vx, y: v.y + vy });
    }
    poussePrete = false;
    sommeVisible = true;
    setTimeout(() => { sommeVisible = false; }, 2500);
  }
  // « Lâcher » : tous les corps retenus partent en même temps, avec la vitesse de ce qu'ils suivaient.
  function lacherTout() {
    for (const id of tenus) {
      Body.setStatic(corps[id], false);
      Body.setVelocity(corps[id], vitesseEmportee(id));
    }
    tenus = new Set();
    tirPret = false;
  }
  function recommencer() {
    construireLeMonde();
  }

  // ---- La trace et l'objectif ---------------------------------------------------------
  // La trace : une marque là où le premier corps se met en route, puis une toutes les CHAQUE ms
  // tant qu'il bouge. Avec un repère, la marque est gardée par rapport à lui (vue du bateau).
  function marquer(position) {
    const d = REPERE !== null ? (avances[REPERE] ?? 0) : 0;
    trace.push({ x: position.x - d, y: position.y });
    if (trace.length > 60) trace.shift();
  }
  function surveiller(dt) {
    if (figure.trace) {
      const b = corps[figure.corps[0].id];
      const v = vitesse(b);
      // Retenu en l'air ou sous le doigt, il ne bouge pas (même si la pesanteur le fait frémir d'un centième de pixel).
      const bouge = !tenus.has(figure.corps[0].id) && tenu?.id !== figure.corps[0].id && Math.hypot(v.x, v.y) > 0.05;
      if (horloge === null) {
        // Il vient de partir : la première marque est là où il était avant cette image.
        if (bouge) { horloge = dt; prochaineMarque = CHAQUE; marquer(precedente); }
      } else {
        horloge += dt;
        if (horloge >= prochaineMarque - 1e-6) { prochaineMarque += CHAQUE; if (bouge) marquer(b.position); }
      }
    }
    // De côté, un disque est dessiné qui roule : son angle suit le chemin fait.
    if (COTE) for (const c of figure.corps) if (c.forme === "disque" && c.fixe !== true && !tenus.has(c.id) && tenu?.id !== c.id) roulis[c.id] = (roulis[c.id] ?? 0) + corps[c.id].velocity.x / c.r;
    const objectif = figure.objectif;
    if (objectif && !atteint) {
      const b = corps[objectif.corps];
      const cible = positionDeLaCible(figure.cibles.find((c) => c.id === objectif.cible));
      const dedans = estDansLaCible(b.position, cible);
      const v = vitesse(b);
      const arrete = Math.hypot(v.x, v.y) < 0.08;
      if (dedans && (objectif.mode !== "arreter" || arrete)) reussir();
    }
  }
  function reussir() {
    if (atteint) return;
    atteint = true;
    try { navigator.vibrate?.([20, 40, 20]); } catch { /* pas de vibreur */ }
    auObjectif?.();
  }

  // ---- Le dessin --------------------------------------------------------------------------
  const virgule = (x, decimales = 0) => x.toFixed(decimales).replace(".", ",");
  function fleche(ctx, x1, y1, x2, y2, teinte, epaisseur = 3, pointilles = false) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
    if (pointilles) ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 11 * Math.cos(angle - 0.45), y2 - 11 * Math.sin(angle - 0.45));
    ctx.lineTo(x2 - 11 * Math.cos(angle + 0.45), y2 - 11 * Math.sin(angle + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Le plafond, la poulie fixe, la poulie mobile sur la charge, la corde d'un bout à l'autre,
  // et le compteur : la corde tirée, la montée.
  function dessinerLesPoulies(ctx) {
    const charge = donneesDeLaCharge();
    const bCharge = corps[POULIES.charge], bMain = corps[POULIES.main];
    const F = pouliesFixes();
    const R = F.R;
    const plafond = POULIES.plafond ?? 20;
    ctx.save();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 3; ctx.lineCap = "round";
    // Le plafond : une poutre, hachurée au-dessus.
    ctx.beginPath(); ctx.moveTo(12, plafond); ctx.lineTo(LARGEUR - 12, plafond); ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let x = 16; x < LARGEUR - 12; x += 12) { ctx.beginPath(); ctx.moveTo(x, plafond); ctx.lineTo(x - 6, plafond - 8); ctx.stroke(); }
    // L'attache de la poulie fixe.
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(F.x, plafond); ctx.lineTo(F.x, F.y); ctx.stroke();
    // La corde.
    const hautCharge = bCharge.position.y - hautDeLaCharge(charge);
    ctx.strokeStyle = "#8d6e3f"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (POULIES.mobile) {
      // Du plafond, à gauche de la charge, en bas autour de la poulie mobile, en haut par la poulie fixe, jusqu'à la main.
      const M = { x: bCharge.position.x, y: hautCharge - R - 4 };
      ctx.moveTo(M.x - R, plafond);
      ctx.lineTo(M.x - R, M.y);
      ctx.arc(M.x, M.y, R, Math.PI, 0, true);
      ctx.lineTo(M.x + R, F.y);
      ctx.arc(F.x, F.y, R, Math.PI, 0, false);
      ctx.lineTo(F.x + R, bMain.position.y);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(M.x, M.y); ctx.lineTo(M.x, hautCharge); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.stroke();
      dessinerUnePoulie(ctx, M.x, M.y, R);
    } else {
      ctx.moveTo(bCharge.position.x, hautCharge);
      ctx.lineTo(F.x - R, F.y);
      ctx.arc(F.x, F.y, R, Math.PI, 0, false);
      ctx.lineTo(F.x + R, bMain.position.y);
      ctx.stroke();
    }
    dessinerUnePoulie(ctx, F.x, F.y, R);
    // Le compteur, en haut à droite, loin de la corde.
    ctx.restore();
    ctx.save();
    ctx.textAlign = "right"; ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText("corde tirée : " + virgule(corde.tiree, 2) + " m", LARGEUR - 12, plafond + 24);
    ctx.fillText("montée : " + virgule(corde.montee, 2) + " m", LARGEUR - 12, plafond + 42);
    ctx.restore();
  }
  function dessinerUnePoulie(ctx, x, y, R) {
    ctx.save();
    ctx.fillStyle = "#d9d5cb"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 2 * Math.PI); ctx.fillStyle = ENCRE; ctx.fill();
    ctx.restore();
  }
  // Le sol du monde de côté : une bande en bas, de la terre, de l'herbe ou de l'eau.
  function dessinerLeSol(ctx) {
    const y = HAUTEUR - SOL;
    ctx.save();
    const decor = figure.decor ?? "gris";
    ctx.fillStyle = decor === "eau" ? COULEURS.eau : decor === "herbe" ? "#bfe3a8" : COULEURS.gris;
    ctx.fillRect(0, y, LARGEUR, SOL);
    ctx.strokeStyle = decor === "eau" ? "#4a90d9" : ENCRE; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath();
    if (decor === "eau") for (let x = 0; x <= LARGEUR; x += 16) { ctx.moveTo(x, y + 3); ctx.quadraticCurveTo(x + 4, y - 2, x + 8, y + 3); ctx.quadraticCurveTo(x + 12, y + 8, x + 16, y + 3); }
    else { ctx.moveTo(0, y); ctx.lineTo(LARGEUR, y); }
    ctx.stroke();
    if (decor !== "eau") { ctx.lineWidth = 1.2; for (let x = 8; x < LARGEUR; x += 12) { ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x - 5, y + SOL - 2); ctx.stroke(); } }
    ctx.restore();
  }
  // L'astre : un disque bleu, et le canon posé là où part son boulet.
  function dessinerLAstre(ctx) {
    ctx.save();
    ctx.beginPath(); ctx.arc(ASTRE.x, ASTRE.y, ASTRE.r, 0, 2 * Math.PI);
    ctx.fillStyle = COULEURS.eau; ctx.fill();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.stroke();
    // Quelques continents, pour qu'on voie la Terre tourner... non : pour qu'on la reconnaisse.
    ctx.fillStyle = "#bfe3a8";
    const k = ASTRE.r / 64;
    for (const [dx, dy, rx, ry] of [[-20, -12, 18, 12], [16, 8, 14, 18], [-8, 30, 12, 8], [24, -30, 10, 7]]) {
      ctx.beginPath(); ctx.ellipse(ASTRE.x + dx * k, ASTRE.y + dy * k, rx * k, ry * k, 0.4, 0, 2 * Math.PI); ctx.fill();
    }
    if (ASTRE.nom) { ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(ASTRE.nom, ASTRE.x, ASTRE.y + ASTRE.r * 0.55); }
    if (TIR !== null) {
      // La montagne et le canon, là où le corps du tir est posé au départ.
      const d = departs[TIR.corps];
      const angle = Math.atan2(TIR.dy, TIR.dx);
      ctx.fillStyle = COULEURS.gris; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(d.x - 14, d.y + 8); ctx.lineTo(d.x, d.y - 2 + 8); ctx.lineTo(d.x + 14, d.y + 8); ctx.lineTo(d.x + 6, ASTRE.y - ASTRE.r + 6); ctx.lineTo(d.x - 6, ASTRE.y - ASTRE.r + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(angle);
      ctx.fillStyle = ENCRE; ctx.fillRect(-8, -3, 18, 6);
      ctx.restore();
    }
    ctx.restore();
  }
  // Le compteur de pesanteur : la distance du premier corps au centre, en rayons, et « g ÷ … ».
  function dessinerLaPesanteur(ctx) {
    const b = corps[figure.corps[0].id];
    const { rapport, d, ux, uy } = pesanteurDeLAstre(ASTRE, b.position);
    ctx.save();
    ctx.textAlign = "right"; ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif";
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    const lignes = ["distance au centre : " + virgule(d / ASTRE.r, 1) + " R", "pesanteur : g ÷ " + virgule(rapport, 1)];
    lignes.forEach((ligne, rang) => { ctx.strokeText(ligne, LARGEUR - 10, 18 + 17 * rang); ctx.fillText(ligne, LARGEUR - 10, 18 + 17 * rang); });
    ctx.restore();
    // La flèche de la force : 40 pixels à la surface, plus courte en 1/d².
    const L = 40 / rapport;
    if (L > 3) fleche(ctx, b.position.x, b.position.y, b.position.x + ux * L, b.position.y + uy * L, "#1d5fbf", 2.5);
  }
  // Le compteur de la trace, en haut à droite : le temps, les écarts, les vitesses.
  function dessinerLeCompteur(ctx) {
    const ecarts = ecartsDeLaTrace(trace).slice(0, 6);
    const vitesses = vitessesDeLaTrace(trace, CHAQUE).slice(0, 6);
    ctx.save();
    ctx.textAlign = "right"; ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif";
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    const lignes = [
      "t = " + virgule(((trace.length > 0 ? trace.length - 1 : 0) * CHAQUE) / 1000, 1) + " s",
      "écarts (cm) : " + (ecarts.length > 0 ? ecarts.map((e) => virgule(e)).join(" · ") : "…"),
    ];
    if (figure.compteur === "vitesses") lignes.push("vitesses (cm/s) : " + (vitesses.length > 0 ? vitesses.map((v) => virgule(v)).join(" · ") : "…"));
    lignes.forEach((ligne, rang) => { ctx.strokeText(ligne, LARGEUR - 10, 18 + 17 * rang); ctx.fillText(ligne, LARGEUR - 10, 18 + 17 * rang); });
    ctx.restore();
  }
  function dessiner() {
    // Pour les essais : la position du premier corps, lisible dans la page.
    const premier = corps[figure.corps[0].id];
    racine.dataset.position = Math.round(premier.position.x) + "," + Math.round(premier.position.y);
    if (POULIES !== null) racine.dataset.corde = corde.tiree.toFixed(2) + "," + corde.montee.toFixed(2);
    if (figure.trace) racine.dataset.chrono = ecartsDeLaTrace(trace).map((e) => Math.round(e)).join(",");
    const ctx = canevas.getContext("2d");
    const echelle = canevas.width / LARGEUR;
    ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    ctx.clearRect(0, 0, LARGEUR, HAUTEUR);
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    if (COTE) dessinerLeSol(ctx);
    if (ASTRE !== null) dessinerLAstre(ctx);
    // Les cibles : un cercle en pointillés, plein quand l'objectif est atteint.
    for (const cible of figure.cibles ?? []) {
      const ici = positionDeLaCible(cible);
      ctx.save();
      ctx.beginPath(); ctx.arc(ici.x, ici.y, cible.r, 0, 2 * Math.PI);
      ctx.fillStyle = couleur(cible.classe ?? "jaune", accent);
      ctx.globalAlpha = atteint && figure.objectif?.cible === cible.id ? 0.85 : 0.35;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.setLineDash([5, 4]); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      if (cible.nom) { ctx.fillStyle = ENCRE_DOUCE; ctx.fillText(cible.nom, ici.x, ici.y + cible.r + 14); }
    }
    // La corde et ses poulies, derrière les corps.
    if (POULIES !== null) dessinerLesPoulies(ctx);
    // La trace (ramenée au repère qui bouge, s'il y en a un), numérotée quand il y a un compteur.
    const decalage = REPERE !== null ? (avances[REPERE] ?? 0) : 0;
    trace.forEach((p, rang) => {
      ctx.beginPath(); ctx.arc(p.x + decalage, p.y, 3, 0, 2 * Math.PI); ctx.fillStyle = "#b9b4a8"; ctx.fill();
      if (figure.compteur && rang < 9) { ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(String(rang + 1), p.x + decalage + 6, p.y - 5); ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center"; }
    });
    // Les corps.
    for (const c of figure.corps) {
      const b = corps[c.id];
      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(COTE && c.forme === "disque" ? (roulis[c.id] ?? 0) : b.angle);
      if (ASTRE !== null && c.id === TIR?.corps && tenus.has(c.id)) { ctx.restore(); continue; }   // le boulet attend dans le canon
      ctx.fillStyle = couleur(c.classe ?? (c.fixe ? "gris" : "p"), accent);
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
      ctx.beginPath();
      if (c.forme === "disque") { ctx.arc(0, 0, c.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c.r * 0.6, 0); ctx.lineWidth = 1.5; ctx.strokeStyle = ENCRE_DOUCE; ctx.stroke(); }
      else { ctx.rect(-c.largeur / 2, -c.hauteur / 2, c.largeur, c.hauteur); ctx.fill(); ctx.stroke(); }
      ctx.restore();
      // Un corps retenu : un anneau en pointillés, le temps qu'on le lâche.
      if (tenus.has(c.id)) {
        ctx.save();
        ctx.setLineDash([3, 4]); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(b.position.x, b.position.y, (c.forme === "disque" ? c.r : Math.max(c.largeur, c.hauteur) / 2) + 6, 0, 2 * Math.PI); ctx.stroke();
        ctx.restore();
      }
      // Le nom du corps s'efface pendant que ses flèches de poussée sont dessinées : elles ont leurs noms.
      const flechesDessus = figure.poussees?.some((p) => p.corps === c.id) && (poussePrete || sommeVisible);
      // Et il s'efface dans une cible, qui porte le sien.
      const dansUneCible = (figure.cibles ?? []).some((cible) => cible.nom && estDansLaCible(b.position, positionDeLaCible(cible)));
      if (c.nom && !flechesDessus && !dansUneCible) {
        // Le nom, sous le corps ; au-dessus s'il toucherait le sol, et jamais coupé par un bord.
        const rayon = c.forme === "disque" ? c.r : c.hauteur / 2;
        const demi = ctx.measureText(c.nom).width / 2 + 4;
        let yNom = b.position.y + rayon + 15;
        if (yNom > HAUTEUR - SOL - 2) yNom = b.position.y - rayon - 7;
        ctx.fillStyle = ENCRE; ctx.fillText(c.nom, Math.min(LARGEUR - demi, Math.max(demi, b.position.x)), yNom);
      }
    }
    // Les poussées toutes prêtes : des flèches posées sur le corps, puis leur somme en pointillés.
    if (figure.poussees && (poussePrete || sommeVisible)) {
      const K = 18;    // pixels de flèche par unité de poussée
      for (const p of figure.poussees) {
        const b = corps[p.corps];
        const longueur = Math.hypot(p.dx, p.dy) * K;
        fleche(ctx, b.position.x, b.position.y, b.position.x + p.dx * K, b.position.y + p.dy * K, "#1d5fbf");
        if (p.nom) {
          // Le nom : au-dessus du milieu d'une flèche couchée, 16 pixels au-delà de la pointe
          // d'une flèche debout. Avec un halo blanc, pour rester lisible sur un mur ou une trace.
          const ux = p.dx * K / longueur, uy = p.dy * K / longueur;
          const c = donnees(p.corps);
          const rayon = c.forme === "disque" ? c.r : c.hauteur / 2;
          let [x, y] = Math.abs(uy) < 0.5
            ? [b.position.x + p.dx * K / 2, b.position.y - rayon - 8]
            : [b.position.x + p.dx * K + ux * 16, b.position.y + p.dy * K + uy * 16 + 4];
          ctx.font = "bold 12px system-ui, sans-serif";
          // Le nom reste dans la vue, même quand le corps part vers un bord.
          const demi = ctx.measureText(p.nom).width / 2 + 4;
          x = Math.min(LARGEUR - demi, Math.max(demi, x));
          y = Math.min(HAUTEUR - 4, Math.max(12, y));
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.strokeText(p.nom, x, y);
          ctx.fillStyle = "#1d5fbf"; ctx.fillText(p.nom, x, y);
          ctx.font = "12px system-ui, sans-serif";
        }
      }
      if (sommeVisible) {
        // La somme, corps par corps, quand un corps reçoit plusieurs poussées.
        for (const id of new Set(figure.poussees.map((p) => p.corps))) {
          if (figure.poussees.filter((p) => p.corps === id).length < 2) continue;
          const b = corps[id];
          const s = sommeDesPoussees(figure.poussees, id);
          if (Math.hypot(s.dx, s.dy) > 0.01) fleche(ctx, b.position.x, b.position.y, b.position.x + s.dx * K, b.position.y + s.dy * K, SOMME, 3, true);
        }
      }
    }
    // Le doigt : la vitesse du geste, en flèche, pendant qu'on tient le corps.
    if (tenu !== null) {
      const b = corps[tenu.id];
      const { vx, vy } = vitesseDuLancer(tenu.passages);
      if (Math.hypot(vx, vy) > 0.05) fleche(ctx, b.position.x, b.position.y, b.position.x + vx * 60, b.position.y + vy * 60, "#1d5fbf", 2.5);
    }
    if (figure.compteur === "pesanteur") dessinerLaPesanteur(ctx);
    else if (figure.compteur) dessinerLeCompteur(ctx);
  }

  // ---- La boucle --------------------------------------------------------------------------
  $effect(() => {
    if (!canevas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canevas.width = LARGEUR * dpr;
    canevas.height = HAUTEUR * dpr;
    let vivant = true, avant = performance.now(), reste = 0;
    const image = (maintenant) => {
      if (!vivant) return;
      reste += Math.min(100, maintenant - avant);
      avant = maintenant;
      while (reste >= PAS_MOTEUR) { avantLImage(); avancer(PAS_MOTEUR); attirer(); Engine.update(engine, PAS_MOTEUR); surveiller(PAS_MOTEUR); reste -= PAS_MOTEUR; }
      dessiner();
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
    const essai = () => reussir();
    racine.addEventListener("atelier-reussir", essai);
    return () => { vivant = false; racine?.removeEventListener("atelier-reussir", essai); };
  });
</script>

<div class="atelier" bind:this={racine} data-atelier role="group" aria-label={figure.alt}>
  <!-- Le canevas se manipule au doigt ; sa description est portée par le groupe. -->
  <canvas bind:this={canevas} aria-hidden="true" style:aspect-ratio={LARGEUR + " / " + HAUTEUR} style:max-width={Math.round(LARGEUR * 1.2) + "px"}
          onpointerdown={attraper} onpointermove={trainer} onpointerup={lacher} onpointercancel={lacher}></canvas>
  <div class="commandes">
    {#each figure.reglages ?? [] as r, rang (r.cle)}
      <div class="reglage" role="group" aria-label={r.nom}>
        <span class="nom">{r.nom}</span>
        {#each valeursDe(r) as v, valeur (v.nom)}
          <button type="button" class:choisi={choix[rang] === valeur} aria-pressed={choix[rang] === valeur} onclick={() => regler(rang, valeur)}>{v.nom}</button>
        {/each}
      </div>
    {/each}
    {#if TIR !== null}
      <button type="button" class="principal" disabled={!tirPret} onclick={tirer}>Tirer</button>
    {/if}
    {#if figure.corps.some((c) => c.tenu === true)}
      <button type="button" class="principal" disabled={tenus.size === 0} onclick={lacherTout}>Lâcher</button>
    {/if}
    {#if figure.poussees?.length > 0}
      <button type="button" class="principal" disabled={!poussePrete} onclick={pousser}>Pousser</button>
    {/if}
    <button type="button" class="secondaire" onclick={recommencer}>Recommencer</button>
  </div>
</div>

<style>
  .atelier { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  canvas {
    display: block; width: 100%; height: auto;
    background: #ffffff; border: 1px solid var(--trait); border-radius: 10px;
    touch-action: none;            /* le doigt qui lance le palet ne fait pas défiler la page */
    user-select: none; -webkit-user-select: none;
    cursor: grab;
  }
  .commandes { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; width: 100%; }
  .reglage { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
  .reglage .nom { font-size: 13px; color: var(--encre-douce); margin-right: 4px; }
  .reglage button { padding: 5px 10px; border-radius: 999px; border: 2px solid var(--trait); background: var(--carte); color: var(--encre); font: inherit; font-size: 13px; cursor: pointer; }
  .reglage button.choisi { border-color: var(--action); background: color-mix(in srgb, var(--action) 14%, #ffffff); font-weight: 700; }
  .principal, .secondaire { padding: 7px 16px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .principal { border: 2px solid var(--action); background: var(--action); color: #ffffff; }
  .principal:disabled { opacity: 0.45; cursor: default; }
  .secondaire { border: 2px solid var(--action); background: var(--carte); color: var(--action); }
  button:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
