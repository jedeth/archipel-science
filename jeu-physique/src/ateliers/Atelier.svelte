<!--
  L'ATELIER — LA FIGURE QU'ON MANIPULE
  ====================================
  Un canevas, un moteur physique (matter.js), et le doigt. Le joueur attrape un corps, le
  traîne, le lâche : le corps garde la vitesse du geste, glisse, rebondit sur les bords et
  sur les autres corps, et le téléphone vibre au choc.

  DOUZE MONDES. Vu de dessus (une patinoire) : pas de pesanteur, seul le frottement du sol
  freine. Vu de côté (monde: "cote", 7 décembre 2026, pour « La chute ») : la pesanteur tire
  vers le bas, un sol ferme la vue, une planche peut être penchée, un corps peut être tenu en
  l'air jusqu'au bouton « Lâcher », un corps fixe peut avancer tout seul (le bateau) et
  d'autres le suivre (le mât, la cible, la bouteille tenue). Autour d'un astre (monde:
  "astre", pour « Le ciel ») : une Terre ronde attire tout en 1/d², un canon tire. Et le monde
  de la pression (monde: "pression", 8 décembre 2026, pour « Le poids de l'air ») : pas de
  moteur du tout, un curseur qu'on traîne sur un axe (le tube du baromètre, la sonde, le
  piston, le ballon, le marcheur sur la neige) et un manomètre qui écrit les mesures. Le monde
  de la chaleur (monde: "chaleur", 9 décembre 2026, pour « Le chaud et le froid ») fait pareil
  avec un thermomètre : la sonde le long d'une barre chauffée, le soleil au-dessus de deux
  bacs, la molette d'une boîte de molécules qui s'agitent. Le 10 décembre, trois mondes de plus,
  chacun dans son fichier de mondes/ et branchés par la même porte : le circuit (l'ampèremètre
  traîné le long de la boucle, la loi d'Ohm, la facture, le filament, les citrons), l'aimant (la
  boussole sous le fil, le moteur, la bobine) et l'optique (le foyer, l'image, la lumière) ; puis
  la matière, les nombres et les puissances, et le 11 décembre la balance (sacs, énigmes, balance
  penchée, deux inconnues, deux droites).

  CE QUE LA FICHE DÉCIDE (voir atelier.js) : les corps, les cibles, les poussées toutes
  prêtes (bouton « Pousser »), les réglages, la trace et son compteur, l'objectif.

  L'OBJECTIF : quand il est atteint (le corps visé passe dans la cible, ou s'y arrête),
  auObjectif() est appelée une fois. DefiDuMoule s'en sert pour juger un défi d'atelier.

  POUR LES ESSAIS : l'élément racine écoute l'événement « atelier-reussir » et tient alors
  l'objectif pour atteint ; jouer_moule.py ne sait pas lancer un palet du doigt. Il expose
  aussi data-position (le premier corps), data-corde (les poulies) et data-chrono (les
  écarts de la trace, en cm).

  LA MOLÉCULE EN VOLUME (18 décembre 2026, tranche « la chimie au propre », PROCHAINE-TRANCHE.md § A.3).
  Un monde qui sait dire quelle molécule il montre (avecVolume et volume, dans le monde de l'atome pour les
  modes alcanes, isomeres et groupes) reçoit un bouton « Voir en 3D » : à côté du canevas (ou dessous, sur un
  téléphone) s'ouvre la vue en boules et bâtons du Chimiodex (Molecule3D.svelte), qu'on tourne au doigt, dans
  une case de même taille que le canevas. Elle suit le curseur : la boucle
  des images redemande au monde sa molécule, et la vue change quand elle change.

  LE TABLEAU DE VALEURS (23 décembre 2026, PROCHAINE-TRANCHE.md partie A). Un monde qui tient un tableau
  de valeurs (avecTableau et tableau : le portrait du monde des fonctions) le voit écrit à côté du
  canevas, dessous sur un téléphone : une ligne par x lâché, x et f(x). Le double sens : la ligne du x du
  curseur s'allume ; toucher une ligne y ramène le curseur, et son point s'allume dans le repère avec ses
  pointillés. La boucle des images redemande le tableau au monde (les valeurs exactes de Giac arrivent
  après coup). Changer de machine le recalcule (garder) au lieu de l'effacer.

  Utilisation :
    <Atelier figure={…} accent="#1f9d6b" auObjectif={() => …} />
-->
<script>
  import Matter from "matter-js";
  import { couleur, ENCRE, ENCRE_DOUCE, SOMME, VALEURS_PAR_DEFAUT, COULEURS, estDansLaCible, sommeDesPoussees, elanDUnePoussee, chargeDesPoulies, vitesseDuLancer,
           echelleDeLaPesanteur, poseSurLaPlanche, intervalleDeLaTrace, ecartsDeLaTrace, vitessesDeLaTrace, pesanteurDeLAstre,
           reglagesDeLaPression, mesuresDeLaPression, nombre, PIXELS_PAR_METRE,
           reglagesDeLaChaleur, mesuresDeLaChaleur, departDuCurseur, plancherDuCurseur, temperatureDeLaBarre, ZERO_ABSOLU } from "./atelier.js";
  import { MONDES_A_CURSEUR, pointDeLAxe, projeterSurLAxe } from "./mondes/index.js";
  import Molecule3D from "../composants/Molecule3D.svelte";
  import { preparerLeModele, HAUTEUR as HAUTEUR_DU_VOLUME } from "../lib/molecule-3d.js";
  import { geometrieDuVolume } from "../lib/geometrie-alcanes.js";
  import Formule from "../composants/Formule.svelte";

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
  const PRESSION = figure.monde === "pression" ? figure.pression : null;   // le manomètre et son curseur, sans moteur
  const MODE = PRESSION?.mode ?? null;
  // svelte-ignore state_referenced_locally
  const CHALEUR = figure.monde === "chaleur" ? figure.chaleur : null;   // le thermomètre et son curseur, sans moteur non plus
  const MODE_DE_CHALEUR = CHALEUR?.mode ?? null;
  // Les mondes à curseur du 10 décembre (circuit, aimant, optique) : chacun dans son fichier de mondes/,
  // qui dit ses modes, ses mesures, son axe et son dessin (voir mondes/index.js).
  const MONDE = MONDES_A_CURSEUR[figure.monde] ?? null;
  // Un monde qui a besoin de Giac (la pente, la roue) le prépare une fois, en arrière-plan : le dessin
  // n'attend pas, et prend les réponses de Giac dès qu'elles arrivent (17 décembre 2026, correctifs D et E).
  if (typeof MONDE?.preparer === "function") MONDE.preparer().catch(() => {});
  const DONNEE = MONDE !== null ? figure[MONDE.monde] : null;
  const MODE_DU_MONDE = DONNEE?.mode ?? null;
  let etatDuMonde = {};          // ce qui y vit entre deux images (l'angle du moteur, la vitesse de l'aimant…), déclaré avant construireLeMonde()
  const CURSEUR = PRESSION !== null || CHALEUR !== null || MONDE !== null;   // un monde sans moteur : le premier corps est un curseur sur un axe
  let temps = 0;                 // la barre chauffée : les secondes écoulées (le temps y passe plus vite)
  let molecules = [];            // la boîte des grains : { x, y, vx, vy, cx, cy } par molécule
  let pollen = null;             // le grain de pollen : { x, y, vx, vy }
  const N_MOLECULES = 36;        // (déclaré ici, avant construireLeMonde() : la zone morte temporelle)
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
  let curseur = 0;               // le monde de la pression : où en est le curseur, de 0 à 1
  let horloge = null;            // ms depuis que le premier corps s'est mis en route (null : pas encore)
  let prochaineMarque = 0;       // l'horloge de la prochaine marque de la trace
  let precedente = null;         // où était le premier corps avant l'image en cours (la première marque)
  const roulis = {};             // id -> l'angle dessiné d'un disque qui roule (de côté : il glisse, on le dessine qui tourne)
  const avances = {};            // id -> de combien un corps qui avance s'est déplacé (il s'arrête au bord)

  let canevas = $state();        // l'élément <canvas>
  let racine = $state();         // l'élément racine, pour l'événement des essais
  // svelte-ignore state_referenced_locally
  let choix = $state((figure.reglages ?? []).map(() => 0));   // par réglage, le rang de la valeur choisie
  // La molécule en volume : le bouton, la vue ouverte ou non, et la molécule montrée (sa description, en texte :
  // la boucle des images la compare à celle du moment, et ne refait le modèle que si elle a changé).
  // svelte-ignore state_referenced_locally
  const AVEC_VOLUME = MONDE?.avecVolume?.(MODE_DU_MONDE) === true;
  let enVolume = $state(false);
  let descriptionDuVolume = $state(null);
  let modeleEnVolume = $derived.by(() => {
    if (descriptionDuVolume === null) return null;
    const { geometrie, liaisons } = geometrieDuVolume(JSON.parse(descriptionDuVolume));
    return preparerLeModele(geometrie, liaisons);
  });
  function suivreLeVolume() {
    const description = JSON.stringify(MONDE.volume(regleDuMonde(), MODE_DU_MONDE, curseur));
    if (description !== descriptionDuVolume) descriptionDuVolume = description;
  }
  function basculerLeVolume() {
    enVolume = !enVolume;
    if (enVolume) suivreLeVolume();
  }
  // Le tableau de valeurs (23/12/2026) : ce que le monde en dit, gardé en texte pour ne le refaire que
  // s'il a changé (la boucle des images le redemande à chaque image).
  // svelte-ignore state_referenced_locally
  const AVEC_TABLEAU = MONDE?.avecTableau?.(MODE_DU_MONDE) === true && typeof MONDE?.tableau === "function";
  let tableau = $state(null);
  let texteDuTableau = "";
  let boiteDuTableau = $state();   // la boîte qui défile, pour garder la ligne allumée en vue
  function suivreLeTableau() {
    const t = MONDE.tableau(regleDuMonde(), MODE_DU_MONDE, curseur, etatDuMonde);
    const texte = JSON.stringify(t);
    if (texte === texteDuTableau) return;
    texteDuTableau = texte;
    tableau = t;
  }
  // Toucher une ligne : le curseur revient sur son x, et le point s'allume dans le repère.
  function toucherUneLigne(ligne) {
    curseur = ajusterLeCurseur(ligne.s);
    suivreLeTableau();
  }
  // La ligne allumée reste en vue dans sa boîte (sans faire défiler la page).
  $effect(() => {
    const cle = tableau?.lignes.find((l) => l.allumee)?.cle;
    if (cle === undefined || !boiteDuTableau) return;
    const ligne = boiteDuTableau.querySelector(`tr[data-x="${CSS.escape(cle)}"]`);
    if (!ligne) return;
    const haut = ligne.offsetTop - (boiteDuTableau.querySelector("thead")?.offsetHeight ?? 0), bas = ligne.offsetTop + ligne.offsetHeight;
    if (haut < boiteDuTableau.scrollTop) boiteDuTableau.scrollTop = haut;
    else if (bas > boiteDuTableau.scrollTop + boiteDuTableau.clientHeight) boiteDuTableau.scrollTop = bas - boiteDuTableau.clientHeight;
  });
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
    else if (!CURSEUR) Composite.add(engine.world, [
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
        isStatic: c.fixe === true || parLaCorde(c.id) || CURSEUR,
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
    curseur = CHALEUR !== null ? departDuCurseur(CHALEUR, choisis()) : 0;
    // Dans un monde de mondes/, le curseur part de là où la fiche l'a posé, ramené sur son axe.
    if (MONDE !== null) {
      etatDuMonde = MONDE.etatDeDepart?.(regleDuMonde(), MODE_DU_MONDE) ?? {};
      curseur = ajusterLeCurseur(projeterSurLAxe(geometrieDuMonde(), figure.corps[0].x, figure.corps[0].y));
    }
    temps = 0;
    if (CHALEUR !== null) semerLesMolecules();
    if (CURSEUR) placerLeCurseur();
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
    if (MONDE !== null) curseur = ajusterLeCurseur(curseur);
    if (MONDE?.refaire?.includes(figure.reglages[rang].cle)) {
      // Un monde qui sait garder ses essais (le tableau de valeurs du portrait) les recalcule ; les autres repartent de zéro.
      const garde = MONDE.garder?.(etatDuMonde, regleDuMonde(), MODE_DU_MONDE) ?? null;
      construireLeMonde();
      if (garde !== null) etatDuMonde = garde;
      return;
    }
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
      if (CURSEUR && c !== figure.corps[0]) continue;   // seul le curseur se prend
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
    if (CURSEUR) { deplacerLeCurseur(p); return; }
    tenu.x = Math.min(LARGEUR, Math.max(0, p.x + tenu.dx));
    tenu.y = Math.min(HAUTEUR, Math.max(0, p.y + tenu.dy));
    Body.setPosition(b, { x: tenu.x, y: tenu.y });
    Body.setVelocity(b, { x: 0, y: 0 });
    tenu.passages.push(p);
    if (tenu.passages.length > 12) tenu.passages.shift();
  }
  function lacher() {
    if (tenu === null) return;
    if (!parLaCorde(tenu.id) && !CURSEUR) {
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
    if (tenu === null || parLaCorde(tenu.id) || CURSEUR) return;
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

  // ---- Les mondes sans moteur : la pression, la chaleur -------------------------------
  // Le curseur (le premier corps) va de « depart » (s = 0) à « fin » (s = 1) sur son axe, les
  // autres corps sont posés d'après lui, et le manomètre ou le thermomètre écrit les mesures
  // (mesuresDeLaPression, mesuresDeLaChaleur, dans atelier.js).
  // Les réglages choisis, { cle: valeur }, et les nombres du mode une fois réglés.
  // (Des fonctions déclarées, pas des constantes : construireLeMonde() les appelle avant cette ligne.)
  function choisis() { return Object.fromEntries((figure.reglages ?? []).map((r, rang) => [r.cle, valeursDe(r)[choix[rang]].valeur])); }
  function regle() { return reglagesDeLaPression(PRESSION, choisis()); }
  function regleDeChaleur() { return reglagesDeLaChaleur(CHALEUR, choisis()); }
  function mesures() {
    if (MONDE !== null) return MONDE.mesures(regleDuMonde(), MODE_DU_MONDE, curseur, etatDuMonde);
    return PRESSION !== null ? mesuresDeLaPression(PRESSION, curseur, choisis()) : mesuresDeLaChaleur(CHALEUR, curseur, choisis(), temps);
  }
  // Un monde de mondes/ : ses nombres réglés, son axe, ses crans.
  function regleDuMonde() { return MONDE.regler(DONNEE, choisis()); }
  function geometrieDuMonde() { return MONDE.geometrie(regleDuMonde(), MODE_DU_MONDE); }
  function ajusterLeCurseur(s) { return MONDE.ajuster ? MONDE.ajuster(regleDuMonde(), MODE_DU_MONDE, s) : s; }
  // L'axe du curseur et les repères du dessin, pour le mode de la figure.
  function geometrieDuCurseur() {
    if (MONDE !== null) return geometrieDuMonde();
    if (CHALEUR !== null) return geometrieDeLaChaleur();
    const c0 = figure.corps[0], r = regle();
    switch (MODE) {
      case "surface": { const neige = HAUTEUR - 24, y = neige - c0.hauteur / 2; return { depart: { x: c0.x, y }, fin: { x: LARGEUR - c0.largeur / 2 - 6, y }, neige }; }
      case "barometre": { const niveau = HAUTEUR - 46, fond = HAUTEUR - 8; return { depart: { x: c0.x, y: fond - 6 - c0.hauteur / 2 }, fin: { x: c0.x, y: niveau - 8 - c0.hauteur / 2 }, niveau, fond, pxParMetre: r.liquide >= 5000 ? 150 : 11 }; }
      case "profondeur": { const surface = 28, fond = HAUTEUR - 12; return { depart: { x: c0.x, y: surface }, fin: { x: c0.x, y: fond - c0.r }, surface, fond, pxParMetre: (fond - c0.r - surface) / r.profondeur }; }
      case "verin": return { depart: { x: c0.x, y: c0.y }, fin: { x: c0.x, y: c0.y + r.course }, base: c0.y + r.course + c0.hauteur / 2 + 10 };
      case "seringue": return { depart: { x: c0.x, y: c0.y }, fin: { x: c0.x, y: c0.y + r.course * (1 - 1 / r.rapport) }, fond: c0.y + c0.hauteur / 2 + r.course };
      default: { const sol = HAUTEUR - 12; return { depart: { x: c0.x, y: sol - c0.r }, fin: { x: c0.x, y: c0.r + 6 }, sol, pxParMetre: (sol - 2 * c0.r - 6) / r.sommet }; }
    }
  }
  // La chaleur : la sonde au-dessus de la barre, le soleil au-dessus des bacs, la molette le long du thermomètre.
  function geometrieDeLaChaleur() {
    const c0 = figure.corps[0];
    switch (MODE_DE_CHALEUR) {
      case "barre": { const bout = LARGEUR - 30, y = c0.y + c0.r + 19; return { depart: { x: c0.x, y: c0.y }, fin: { x: bout, y: c0.y }, barre: { x0: c0.x, x1: bout, y, epaisseur: 14 }, pxParCm: (bout - c0.x) / regleDeChaleur().longueur }; }
      case "soleil": return { depart: { x: c0.x, y: c0.y }, fin: { x: LARGEUR - c0.x, y: c0.y }, bacs: [{ x: 40, y: 150, largeur: 80, hauteur: 86 }, { x: 196, y: 150, largeur: 80, hauteur: 86 }] };
      default: { const haut = 30, bas = HAUTEUR - 30; return { depart: { x: c0.x, y: bas }, fin: { x: c0.x, y: haut }, haut, bas, boite: { x0: 100, y0: 92, x1: LARGEUR - 10, y1: HAUTEUR - 14 } }; }
    }
  }
  // Jusqu'où le curseur peut aller : nulle part si le vérin est bloqué, si la seringue est
  // pleine d'eau, ou si le marcheur s'est enfoncé dans la neige.
  function bornesDuCurseur() {
    if (MONDE !== null) return 1;
    const m = mesures();
    if (MODE === "verin" && m.bloque) return 0;
    if (MODE === "seringue" && regle().contenu <= 0) return 0;
    if (MODE === "surface" && m.enfonce) return curseur;
    return 1;
  }
  // Et d'où il ne descend pas : la molette bute au zéro absolu.
  function plancher() { return CHALEUR !== null ? plancherDuCurseur(CHALEUR, choisis()) : 0; }
  // Le doigt traîne le curseur : sa position se projette sur l'axe.
  function deplacerLeCurseur(p) {
    const g = geometrieDuCurseur();
    const x = p.x + tenu.dx, y = p.y + tenu.dy;
    if (MONDE !== null) { curseur = ajusterLeCurseur(projeterSurLAxe(g, x, y)); return; }   // sur un axe ou le long d'un chemin
    const ax = g.fin.x - g.depart.x, ay = g.fin.y - g.depart.y, L2 = ax * ax + ay * ay;
    const s = L2 > 0 ? ((x - g.depart.x) * ax + (y - g.depart.y) * ay) / L2 : 0;
    curseur = Math.min(bornesDuCurseur(), Math.max(plancher(), s));
  }
  // Entre deux images : la seringue bouchée repousse son piston quand on le lâche (0,4 s pour
  // revenir) ; le temps passe le long de la barre chauffée ; les molécules s'agitent.
  function avancerLeCurseur(dt) {
    if (MODE === "seringue" && tenu === null && regle().bouchon > 0 && curseur > 0) curseur = Math.max(0, curseur - dt / 400);
    if (MODE_DE_CHALEUR === "barre") { const r = regleDeChaleur(); temps = Math.min(r.duree, temps + (dt / 1000) * r.vitesse); }
    if (MODE_DE_CHALEUR === "grains") agiterLesMolecules(dt);
    if (MONDE !== null) MONDE.avancer?.(etatDuMonde, dt, { r: regleDuMonde(), mode: MODE_DU_MONDE, s: curseur, tenu: tenu !== null, g: geometrieDuMonde(), m: mesures() });
    curseur = Math.min(bornesDuCurseur(), Math.max(plancher(), curseur));
  }
  // La boîte des grains : 36 molécules rangées en bas au départ, et le grain de pollen au milieu.
  function semerLesMolecules() {
    if (MODE_DE_CHALEUR !== "grains") return;
    const b = geometrieDeLaChaleur().boite;
    const colonnes = 9, pas = (b.x1 - b.x0 - 24) / (colonnes - 1);
    molecules = Array.from({ length: N_MOLECULES }, (_, k) => {
      const cx = b.x0 + 12 + (k % colonnes) * pas, cy = b.y1 - 10 - Math.floor(k / colonnes) * 14;
      return { x: cx, y: cy, vx: 0, vy: 0, cx, cy };
    });
    pollen = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 + 24, vx: 0, vy: 0 };
  }
  // À chaque pas, les molécules s'agitent d'autant plus que c'est chaud : en pixels, la vitesse
  // suit les kelvins (exagérée par rapport à la racine carrée du vrai gaz, pour qu'on la voie).
  // Rangées et vibrant sur place dans un solide ; serrées en bas, se bousculant, dans un
  // liquide ; partout, en ligne droite d'un mur à l'autre, dans un gaz.
  function agiterLesMolecules(dt) {
    const m = mesures(), b = geometrieDeLaChaleur().boite, r = regleDeChaleur();
    const K = m.kelvin, v = 0.45 * K, h = dt / 1000;
    const hasard = () => Math.random() * 2 * Math.PI;
    const yLiquide = b.y1 - (b.y1 - b.y0) * 0.42;
    for (const g of molecules) {
      if (m.etat === "solide") {
        const amp = (3.5 * K) / 300;
        g.x += (g.cx + (Math.random() - 0.5) * 2 * amp - g.x) * 0.35;
        g.y += (g.cy + (Math.random() - 0.5) * 2 * amp - g.y) * 0.35;
        g.vx = 0; g.vy = 0;
      } else if (m.etat === "liquide") {
        const a = hasard();
        g.x += Math.cos(a) * v * 0.6 * h; g.y += Math.sin(a) * v * 0.6 * h;
        if (g.y < yLiquide) g.y += (yLiquide - g.y) * 0.1 + 0.5;   // ce qui monte trop retombe
        g.x = Math.min(b.x1 - 6, Math.max(b.x0 + 6, g.x)); g.y = Math.min(b.y1 - 6, g.y);
      } else {
        const n = Math.hypot(g.vx, g.vy);
        if (n < 1e-6) { const a = hasard(); g.vx = Math.cos(a); g.vy = Math.sin(a); } else { g.vx /= n; g.vy /= n; }
        g.x += g.vx * v * h; g.y += g.vy * v * h;
        if (g.x < b.x0 + 5) { g.x = b.x0 + 5; g.vx = Math.abs(g.vx); } else if (g.x > b.x1 - 5) { g.x = b.x1 - 5; g.vx = -Math.abs(g.vx); }
        if (g.y < b.y0 + 5) { g.y = b.y0 + 5; g.vy = Math.abs(g.vy); } else if (g.y > b.y1 - 5) { g.y = b.y1 - 5; g.vy = -Math.abs(g.vy); }
      }
    }
    // Le grain de pollen, bien plus gros : bousculé de tous côtés, il danse d'autant plus que c'est chaud.
    if (r.pollen > 0 && pollen !== null && m.etat !== "solide") {
      const a = hasard(), coup = 0.5 * K * h;
      pollen.vx = pollen.vx * 0.85 + Math.cos(a) * coup; pollen.vy = pollen.vy * 0.85 + Math.sin(a) * coup;
      pollen.x += pollen.vx * h * 6; pollen.y += pollen.vy * h * 6;
      const yMin = m.etat === "liquide" ? yLiquide : b.y0 + 10;
      pollen.x = Math.min(b.x1 - 10, Math.max(b.x0 + 10, pollen.x)); pollen.y = Math.min(b.y1 - 10, Math.max(yMin, pollen.y));
    }
  }
  // Pose le curseur sur son axe, et ce qui dépend de lui : le grand piston et ce qui le suit.
  function placerLeCurseur() {
    const g = geometrieDuCurseur(), m = mesures();
    const c0 = figure.corps[0];
    const ici = MONDE !== null ? (MONDE.positionDuCurseur?.(g, curseur, MODE_DU_MONDE) ?? pointDeLAxe(g, curseur))
      : { x: g.depart.x + curseur * (g.fin.x - g.depart.x), y: g.depart.y + curseur * (g.fin.y - g.depart.y) };
    // Dans la neige qui cède, le marcheur descend d'autant plus que la pression dépasse ce qu'elle porte.
    if (MODE === "surface" && m.enfonce) ici.y += Math.min(40, 10 + 30 * Math.log10(m.pression / regle().seuil));
    Body.setPosition(corps[c0.id], ici);
    if (MODE === "verin") {
      const montee = m.montee * PIXELS_PAR_METRE;
      const c1 = figure.corps[1];
      Body.setPosition(corps[c1.id], { x: c1.x, y: c1.y - montee });
      for (const c of figure.corps) if (c.suit === c1.id) Body.setPosition(corps[c.id], { x: departs[c.id].x, y: departs[c.id].y - montee });
    }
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
      // La cible (facultative quand l'objectif porte sur une mesure), et la mesure exigée.
      const cibleVisee = objectif.cible !== undefined ? figure.cibles.find((c) => c.id === objectif.cible) : null;
      const dedans = cibleVisee ? estDansLaCible(b.position, positionDeLaCible(cibleVisee)) : true;
      const exigees = objectif.mesure === undefined ? [] : Array.isArray(objectif.mesure) ? objectif.mesure : [objectif.mesure];
      const lu = exigees.length > 0 ? mesures() : null;
      const mesureTenue = exigees.every((e) => { const v = lu[e.cle]; return typeof v === "number" && (e.min === undefined || v >= e.min - 1e-9) && (e.max === undefined || v <= e.max + 1e-9); });
      const v = vitesse(b);
      const arrete = CURSEUR ? tenu === null : Math.hypot(v.x, v.y) < 0.08;
      // Et les réglages qu'il faut avoir choisis (la seringue bouchée), s'il en exige.
      const regles = Object.entries(objectif.reglages ?? {}).every(([cle, valeur]) => valeurChoisie(cle) === valeur);
      if (dedans && regles && mesureTenue && (objectif.mode !== "arreter" || arrete)) reussir();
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
  // ---- Le dessin du monde de la pression -------------------------------------------------
  // Les lignes du manomètre, en haut à droite, avec un halo blanc.
  function ecrireLesLignes(ctx, lignes) {
    ctx.save();
    ctx.textAlign = "right"; ctx.fillStyle = ENCRE; ctx.font = "bold 12px system-ui, sans-serif";
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    lignes.forEach((ligne, rang) => { ctx.strokeText(ligne, LARGEUR - 10, 18 + 17 * rang); ctx.fillText(ligne, LARGEUR - 10, 18 + 17 * rang); });
    ctx.restore();
  }
  // Le cadran du manomètre, en haut à gauche : un arc, des graduations, une aiguille.
  function dessinerLaJauge(ctx, jauge) {
    const x = 38, y = 40, R = 28, de = 0.75 * Math.PI, a = 1.5 * Math.PI;
    const part = Math.min(1, Math.max(0, (jauge.valeur - jauge.min) / (jauge.max - jauge.min)));
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R - 5, de, de + a); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.stroke();
    for (let k = 0; k <= 10; k++) {
      const t = de + (a * k) / 10, long = k % 5 === 0 ? 7 : 4;
      ctx.beginPath(); ctx.moveTo(x + (R - 5) * Math.cos(t), y + (R - 5) * Math.sin(t)); ctx.lineTo(x + (R - 5 - long) * Math.cos(t), y + (R - 5 - long) * Math.sin(t)); ctx.stroke();
    }
    const t = de + a * part;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (R - 8) * Math.cos(t), y + (R - 8) * Math.sin(t)); ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 2 * Math.PI); ctx.fillStyle = ENCRE; ctx.fill();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(jauge.unite, x, y + R - 9);
    ctx.fillText(nombre(jauge.min), x - R + 4, y + R + 10); ctx.fillText(nombre(jauge.max), x + R - 4, y + R + 10);
    ctx.restore();
  }
  // Une règle graduée verticale : « pas » pixels par graduation, une étiquette toutes les « toutes » graduations.
  function regleVerticale(ctx, x, y0, sens, pas, nombreDeTraits, toutes, etiquette) {
    ctx.save();
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "right";
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + sens * pas * nombreDeTraits); ctx.stroke();
    for (let k = 0; k <= nombreDeTraits; k++) {
      const y = y0 + sens * pas * k;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (k % toutes === 0 ? 6 : 3), y); ctx.stroke();
      if (k % toutes === 0) ctx.fillText(etiquette(k), x - 8, y + 3);
    }
    ctx.restore();
  }
  // Le nom d'un corps, sous lui (au-dessus s'il toucherait le bas), jamais coupé par un bord.
  function ecrireLeNom(ctx, nom, x, y, rayon, bas = HAUTEUR - SOL - 2) {
    const demi = ctx.measureText(nom).width / 2 + 4;
    let yNom = y + rayon + 15;
    if (yNom > bas) yNom = y - rayon - 7;
    ctx.fillStyle = ENCRE; ctx.textAlign = "center"; ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(nom, Math.min(LARGEUR - demi, Math.max(demi, x)), yNom);
  }
  // Le marcheur sur la neige : raquettes, bottes, talons ou clou sous ses pieds, selon la surface.
  function dessinerLaSurface(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regle();
    const x = b.position.x, y = b.position.y, demi = c0.largeur / 2, bas = y + c0.hauteur / 2;
    ctx.save();
    // Le corps, la tête, les jambes.
    ctx.fillStyle = couleur(c0.classe ?? "p", accent); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - demi, y - c0.hauteur / 2, c0.largeur, c0.hauteur, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - c0.hauteur / 2 - demi + 1, demi - 2, 0, 2 * Math.PI); ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 6, bas); ctx.lineTo(x - 8, bas + 14); ctx.moveTo(x + 6, bas); ctx.lineTo(x + 8, bas + 14); ctx.stroke();
    // Ce qu'il a sous les pieds.
    const pieds = bas + 14;
    ctx.fillStyle = COULEURS.jaune; ctx.lineWidth = 1.5;
    if (r.appui >= 1000) { for (const dx of [-9, 9]) { ctx.beginPath(); ctx.ellipse(x + dx, pieds + 2, 17, 4, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); } }
    else if (r.appui >= 100) { for (const dx of [-13, 3]) { ctx.beginPath(); ctx.roundRect(x + dx, pieds - 2, 11, 6, 2); ctx.fill(); ctx.stroke(); } }
    else if (r.appui >= 5) { ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8, pieds); ctx.lineTo(x - 8, pieds + 8); ctx.moveTo(x + 8, pieds); ctx.lineTo(x + 8, pieds + 8); ctx.stroke(); }
    else { ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.moveTo(x - 3, pieds); ctx.lineTo(x + 3, pieds); ctx.lineTo(x, pieds + 12); ctx.closePath(); ctx.fill(); }
    // La neige, par-dessus : ce qui s'y enfonce disparaît à moitié.
    ctx.globalAlpha = 0.85; ctx.fillStyle = "#eef3f9"; ctx.fillRect(0, g.neige, LARGEUR, HAUTEUR - g.neige); ctx.globalAlpha = 1;
    ctx.strokeStyle = "#9fb3c8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, g.neige); ctx.lineTo(LARGEUR, g.neige); ctx.stroke();
    if (m.enfonce) { ctx.fillStyle = COULEURS.rouge; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("ça cède !", x, y - c0.hauteur / 2 - 2 * demi - 4); }
    ctx.restore();
    if (c0.nom) ecrireLeNom(ctx, c0.nom, x, y, c0.hauteur / 2 + 16, HAUTEUR - 4);
  }
  // Le baromètre : la cuve, le tube qu'on soulève, la colonne qui reste à sa hauteur, le vide au-dessus.
  function dessinerLeBarometre(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id];
    const x = b.position.x, demi = c0.largeur / 2, haut = b.position.y - c0.hauteur / 2, bas = b.position.y + c0.hauteur / 2;
    const teinte = m.mercure ? "#b8bcc4" : COULEURS.eau;
    const sommet = Math.max(haut, g.niveau - m.hauteur * g.pxParMetre);   // le haut de la colonne, jamais au-dessus du tube
    ctx.save();
    // La cuve et son liquide.
    ctx.fillStyle = teinte; ctx.fillRect(x - 72, g.niveau, 144, g.fond - g.niveau);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 72, g.niveau - 14); ctx.lineTo(x - 72, g.fond); ctx.lineTo(x + 72, g.fond); ctx.lineTo(x + 72, g.niveau - 14); ctx.stroke();
    // Le tube : du verre, ouvert en bas, fermé en haut ; dedans, la colonne, puis le vide.
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x - demi, haut, c0.largeur, c0.hauteur);
    ctx.fillStyle = teinte; ctx.fillRect(x - demi, sommet, c0.largeur, bas - sommet);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - demi, bas); ctx.lineTo(x - demi, haut); ctx.lineTo(x + demi, haut); ctx.lineTo(x + demi, bas); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left";
    if (sommet - haut >= 12) ctx.fillText("vide", x + demi + 4, (haut + sommet) / 2 + 4);
    else ctx.fillText("plein", x + demi + 4, haut + 12);
    // La hauteur de la colonne, en pointillés depuis la cuve, et la règle à gauche.
    ctx.setLineDash([3, 3]); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 60, g.niveau); ctx.lineTo(x - 60, sommet); ctx.moveTo(x - 64, sommet); ctx.lineTo(x - demi, sommet); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (m.mercure) regleVerticale(ctx, x - 60, g.niveau, -1, 15, 10, 5, (k) => (k === 0 ? "0" : k * 10 + " cm"));
    else regleVerticale(ctx, x - 60, g.niveau, -1, 11, 14, 5, (k) => (k === 0 ? "0" : k + " m"));
    const vide = Math.max(0, sommet - haut) / g.pxParMetre;
    ecrireLesLignes(ctx, [...m.lignes, "vide au-dessus : " + (m.mercure ? nombre(vide * 100) + " cm" : nombre(vide, 1) + " m")]);
    if (m.jauge) dessinerLaJauge(ctx, m.jauge);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, x, haut - 24, 0, HAUTEUR);
  }
  // La sonde dans l'eau : l'eau de plus en plus sombre, la règle des profondeurs, le câble.
  function dessinerLaProfondeur(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regle();
    ctx.save();
    const fond = ctx.createLinearGradient(0, g.surface, 0, g.fond);
    fond.addColorStop(0, r.liquide >= 5000 ? "#c9ccd2" : COULEURS.eau); fond.addColorStop(1, r.liquide >= 5000 ? "#7d828c" : "#2f6fb0");
    ctx.fillStyle = fond; ctx.fillRect(0, g.surface, LARGEUR, g.fond - g.surface);
    ctx.strokeStyle = "#4a90d9"; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= LARGEUR; x += 16) { ctx.moveTo(x, g.surface); ctx.quadraticCurveTo(x + 4, g.surface - 4, x + 8, g.surface); ctx.quadraticCurveTo(x + 12, g.surface + 4, x + 16, g.surface); }
    ctx.stroke();
    // Le câble, depuis la bouée.
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.position.x, g.surface - 4); ctx.lineTo(b.position.x, b.position.y); ctx.stroke();
    ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.arc(b.position.x, g.surface - 4, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    // La sonde.
    ctx.fillStyle = couleur(c0.classe ?? "jaune", accent); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.position.x, b.position.y, c0.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    const pas = 5 * g.pxParMetre;
    regleVerticale(ctx, LARGEUR - 14, g.surface, 1, pas, Math.floor(r.profondeur / 5), 2, (k) => (k === 0 ? "" : k * 5 + " m"));
    ecrireLesLignes(ctx, m.lignes);
    if (m.jauge) dessinerLaJauge(ctx, m.jauge);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, b.position.x, b.position.y, c0.r, HAUTEUR);
  }
  // Le vérin : deux cylindres reliés par le bas, de l'huile, le petit piston qu'on pousse, le grand qui monte.
  function dessinerLeVerin(ctx, g, m) {
    const c0 = figure.corps[0], c1 = figure.corps[1], b0 = corps[c0.id], b1 = corps[c1.id], r = regle();
    const w1 = c0.largeur + 4, w2 = Math.min(150, c0.largeur * Math.sqrt(r.rapport)) + 4;
    const hautGrand = Math.max(8, c1.y - c1.hauteur / 2 - r.course / r.rapport - 8);
    ctx.save();
    // L'huile : sous chaque piston, et dans le conduit du bas.
    ctx.fillStyle = "#f0d58a";
    ctx.fillRect(c0.x - w1 / 2, b0.position.y, w1, g.base - b0.position.y);
    ctx.fillRect(c1.x - w2 / 2, b1.position.y, w2, g.base - b1.position.y);
    ctx.fillRect(Math.min(c0.x, c1.x), g.base - 10, Math.abs(c1.x - c0.x), 10);
    // Les parois.
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(c0.x - w1 / 2, c0.y - c0.hauteur / 2 - 8); ctx.lineTo(c0.x - w1 / 2, g.base); ctx.lineTo(c1.x - w2 / 2, g.base); ctx.lineTo(c1.x - w2 / 2, hautGrand);
    ctx.moveTo(c1.x + w2 / 2, hautGrand); ctx.lineTo(c1.x + w2 / 2, g.base); ctx.lineTo(c1.x + w2 / 2, g.base);
    ctx.moveTo(c0.x + w1 / 2, c0.y - c0.hauteur / 2 - 8); ctx.lineTo(c0.x + w1 / 2, g.base - 10); ctx.lineTo(c1.x - w2 / 2, g.base - 10);
    ctx.stroke();
    // Les pistons : le petit avec sa tige, le grand aussi large que son cylindre.
    ctx.fillStyle = couleur(c0.classe ?? "p", accent);
    ctx.beginPath(); ctx.rect(c0.x - c0.largeur / 2, b0.position.y - c0.hauteur / 2, c0.largeur, c0.hauteur); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(c0.x, b0.position.y - c0.hauteur / 2); ctx.lineTo(c0.x, Math.max(4, b0.position.y - c0.hauteur / 2 - 30)); ctx.stroke(); ctx.lineWidth = 2;
    ctx.fillStyle = couleur(c1.classe ?? "gris", accent);
    ctx.beginPath(); ctx.rect(c1.x - w2 / 2 + 2, b1.position.y - c1.hauteur / 2, w2 - 4, c1.hauteur); ctx.fill(); ctx.stroke();
    if (m.bloque) { ctx.fillStyle = COULEURS.rouge; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("bloqué", c0.x, b0.position.y - c0.hauteur / 2 - 36); }
    ctx.restore();
    ecrireLesLignes(ctx, m.lignes);
    if (c0.nom) { ctx.save(); ctx.fillStyle = ENCRE; ctx.textAlign = "left"; ctx.font = "12px system-ui, sans-serif"; ctx.fillText(c0.nom, c0.x + w1 / 2 + 8, b0.position.y + 4); ctx.restore(); }
    if (c1.nom) ecrireLeNom(ctx, c1.nom, c1.x, b1.position.y, c1.hauteur / 2, HAUTEUR);
  }
  // La seringue debout : le corps gradué, l'air (des points qui se serrent) ou l'eau, le piston et sa tige, le bout bouché ou ouvert.
  const GRAINS = Array.from({ length: 28 }, (_, k) => ({ u: ((k * 37) % 23) / 23, v: ((k * 53) % 29) / 29 }));
  function dessinerLaSeringue(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regle();
    const x = c0.x, w = c0.largeur + 4, haut = c0.y - c0.hauteur / 2 - 6, basPiston = b.position.y + c0.hauteur / 2;
    ctx.save();
    // Le contenu, entre le piston et le fond.
    if (r.contenu > 0) {
      ctx.fillStyle = "#eef3f8"; ctx.fillRect(x - w / 2, basPiston, w, g.fond - basPiston);
      ctx.fillStyle = "#4a90d9";
      for (const grain of GRAINS) { ctx.beginPath(); ctx.arc(x - w / 2 + 3 + grain.u * (w - 6), basPiston + 3 + grain.v * (g.fond - basPiston - 6), 1.6, 0, 2 * Math.PI); ctx.fill(); }
    } else { ctx.fillStyle = COULEURS.eau; ctx.fillRect(x - w / 2, basPiston, w, g.fond - basPiston); }
    // Le corps de la seringue et son bout.
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, haut); ctx.lineTo(x - w / 2, haut); ctx.lineTo(x - w / 2, g.fond); ctx.lineTo(x - 5, g.fond + 6); ctx.lineTo(x - 5, g.fond + 20); ctx.lineTo(x + 5, g.fond + 20); ctx.lineTo(x + 5, g.fond + 6); ctx.lineTo(x + w / 2, g.fond); ctx.lineTo(x + w / 2, haut); ctx.lineTo(x + w / 2 + 8, haut); ctx.stroke();
    if (r.bouchon > 0) { ctx.fillStyle = COULEURS.rouge; ctx.beginPath(); ctx.roundRect(x - 11, g.fond + 20, 22, 14, 6); ctx.fill(); ctx.stroke(); }
    else { ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x + dx, g.fond + 24); ctx.lineTo(x + dx, g.fond + 34); ctx.stroke(); } }
    // Les graduations, en millilitres, à gauche.
    const pxParMl = r.course / r.volume;
    regleVerticale(ctx, x - w / 2 - 4, g.fond, -1, 10 * pxParMl, Math.floor(r.volume / 10), 2, (k) => (k === 0 ? "0" : k * 10 + " mL"));
    // Le piston et sa tige.
    ctx.fillStyle = couleur(c0.classe ?? "p", accent); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(x - c0.largeur / 2, b.position.y - c0.hauteur / 2, c0.largeur, c0.hauteur); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, b.position.y - c0.hauteur / 2); ctx.lineTo(x, Math.max(6, haut - 24)); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 14, Math.max(6, haut - 24)); ctx.lineTo(x + 14, Math.max(6, haut - 24)); ctx.stroke();
    ctx.restore();
    ecrireLesLignes(ctx, m.lignes);
    if (m.jauge) dessinerLaJauge(ctx, m.jauge);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, x + w / 2 + 34, b.position.y, -8, HAUTEUR);
  }
  // Le ballon devant la montagne : deux sommets connus, la règle des altitudes, le ballon qui gonfle.
  function dessinerLAltitude(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id];
    // Les altitudes se comptent depuis le centre du ballon posé au sol (g.depart.y), comme son compteur.
    const y = (altitude) => g.depart.y - altitude * g.pxParMetre;
    ctx.save();
    // La montagne : le mont Blanc devant, l'Everest derrière.
    ctx.fillStyle = "#d9d5cb"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(120, g.sol); ctx.lineTo(200, y(8849)); ctx.lineTo(LARGEUR - 50, g.sol); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e8e4dc";
    ctx.beginPath(); ctx.moveTo(100, g.sol); ctx.lineTo(150, y(4808)); ctx.lineTo(210, g.sol); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.textAlign = "right"; ctx.fillText("Everest 8 849 m", 194, y(8849) + 18);   // sous les lignes du manomètre, à gauche de la pente
    ctx.textAlign = "left"; ctx.fillText("mont Blanc 4 808 m", 156, y(4808) + 4);
    // Le sol.
    ctx.fillStyle = "#bfe3a8"; ctx.fillRect(0, g.sol, LARGEUR, HAUTEUR - g.sol);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, g.sol); ctx.lineTo(LARGEUR, g.sol); ctx.stroke();
    // Le ballon : son rayon grandit comme la racine cubique du volume ; sa nacelle.
    const R = c0.r * Math.cbrt(m.gonfle);
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(b.position.x, b.position.y + R); ctx.lineTo(b.position.x, b.position.y + R + 10); ctx.stroke();
    ctx.fillStyle = couleur(c0.classe ?? "rouge", accent); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(b.position.x, b.position.y, R, R * 1.1, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    const km = Math.floor(regle().sommet / 1000);
    regleVerticale(ctx, LARGEUR - 14, g.depart.y, -1, 1000 * g.pxParMetre, km, 2, (k) => (k === 0 ? "0" : k === km ? "" : k + " km"));
    ecrireLesLignes(ctx, m.lignes);
    if (m.jauge) dessinerLaJauge(ctx, m.jauge);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, b.position.x, b.position.y, R + 10, HAUTEUR);
  }
  // ---- Le dessin du monde de la chaleur --------------------------------------------------
  // La couleur d'une température, du bleu (froid) au rouge (chaud).
  function teinteDeLaTemperature(t, froid, chaud) {
    const k = Math.min(1, Math.max(0, (t - froid) / (chaud - froid)));
    const de = [74, 144, 217], a = [209, 73, 91];
    return "rgb(" + de.map((c, i) => Math.round(c + (a[i] - c) * k)).join(",") + ")";
  }
  // Un thermomètre debout : le tube, la colonne rouge, la boule, et ses deux bornes à droite si on les veut.
  function dessinerUnThermometre(ctx, x, bas, hauteur, valeur, min, max, etiquettes = true) {
    const part = Math.min(1, Math.max(0, (valeur - min) / (max - min)));
    ctx.save();
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x - 5, bas - hauteur, 10, hauteur, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COULEURS.rouge;
    ctx.beginPath(); ctx.roundRect(x - 2.5, bas - 6 - part * (hauteur - 14), 5, part * (hauteur - 14) + 4, 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, bas + 2, 7, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    if (etiquettes) { ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(nombre(max) + " °C", x + 9, bas - hauteur + 10); ctx.fillText(nombre(min) + " °C", x + 9, bas - 4); }
    ctx.restore();
  }
  // La barre chauffée : la soupe à gauche, la barre colorée par sa température, la règle en cm, la sonde.
  function dessinerLaBarre(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regleDeChaleur(), B = g.barre;
    const haut = B.y - B.epaisseur / 2, bas = B.y + B.epaisseur / 2;
    ctx.save();
    // Le bol de soupe, et sa vapeur.
    const rebord = haut - 6;
    ctx.fillStyle = "#f3b26b"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(16, rebord); ctx.lineTo(24, rebord + 46); ctx.quadraticCurveTo(52, rebord + 60, 82, rebord + 46); ctx.lineTo(90, rebord); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(52 + dx, rebord - 10); ctx.quadraticCurveTo(46 + dx, rebord - 20, 52 + dx, rebord - 30); ctx.quadraticCurveTo(58 + dx, rebord - 40, 52 + dx, rebord - 48); ctx.stroke(); }
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("la soupe, " + nombre(r.chaud) + " °C", 53, rebord + 74);
    // La barre, colorée tous les deux pixels par la température qu'elle a là.
    for (let x = B.x0; x < B.x1; x += 2) {
      ctx.fillStyle = teinteDeLaTemperature(temperatureDeLaBarre((x + 1 - B.x0) / g.pxParCm, m.temps, r.matiere, r.chaud, r.froid), r.froid, r.chaud);
      ctx.fillRect(x, haut, 2, B.epaisseur);
    }
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.strokeRect(B.x0, haut, B.x1 - B.x0, B.epaisseur);
    // La règle des centimètres, sous la barre.
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.textAlign = "center";
    for (let k = 0; k * 5 <= r.longueur; k++) {
      const x = B.x0 + k * 5 * g.pxParCm;
      ctx.beginPath(); ctx.moveTo(x, bas + 2); ctx.lineTo(x, bas + 8); ctx.stroke();
      if (k > 0) ctx.fillText(k * 5 + " cm", x, bas + 20);
    }
    // La sonde : son aiguille jusqu'à la barre, et sa couleur, celle de ce qu'elle lit.
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.position.x, b.position.y + c0.r); ctx.lineTo(b.position.x, haut); ctx.stroke();
    ctx.fillStyle = teinteDeLaTemperature(m.temperature, r.froid, r.chaud);
    ctx.beginPath(); ctx.arc(b.position.x, b.position.y, c0.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    ecrireLesLignes(ctx, m.lignes);
    if (m.jauge) dessinerLaJauge(ctx, m.jauge);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, b.position.x, b.position.y, c0.r, b.position.y);
  }
  // Les deux bacs sous le soleil : le sable à gauche, ce qu'on a choisi à droite, un thermomètre pour chacun.
  function dessinerLeSoleil(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regleDeChaleur();
    const teintes = { 4185: COULEURS.eau, 2000: "#f2d16b", 450: "#b8bcc4" };
    ctx.save();
    // Le chemin du soleil, du matin au soir.
    ctx.setLineDash([3, 4]); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.depart.x, g.depart.y); ctx.lineTo(g.fin.x, g.fin.y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("matin", g.depart.x, g.depart.y + 30); ctx.fillText("soir", g.fin.x, g.fin.y + 30);
    // Les rayons : les mêmes sur les deux bacs.
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.7;
    for (const bac of g.bacs) for (const dx of [-24, 0, 24]) { ctx.beginPath(); ctx.moveTo(b.position.x, b.position.y); ctx.lineTo(bac.x + bac.largeur / 2 + dx, bac.y + 4); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // Les bacs et leur contenu.
    g.bacs.forEach((bac, rang) => {
      const t = rang === 0 ? m.sable : m.bac;
      ctx.fillStyle = rang === 0 ? "#f2d98a" : (teintes[r.bac] ?? "#dcd6c8");
      ctx.fillRect(bac.x + 2, bac.y + 12, bac.largeur - 4, bac.hauteur - 14);
      if (rang === 0) { ctx.fillStyle = "#c9a85a"; for (let k = 0; k < 24; k++) { ctx.beginPath(); ctx.arc(bac.x + 8 + ((k * 37) % 64), bac.y + 18 + ((k * 53) % 64), 1.5, 0, 2 * Math.PI); ctx.fill(); } }
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 2; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(bac.x, bac.y); ctx.lineTo(bac.x + 2, bac.y + bac.hauteur); ctx.lineTo(bac.x + bac.largeur - 2, bac.y + bac.hauteur); ctx.lineTo(bac.x + bac.largeur, bac.y); ctx.stroke();
      dessinerUnThermometre(ctx, bac.x + bac.largeur + 16, bac.y + bac.hauteur - 10, bac.hauteur - 16, t, 0, 100, rang === 0);
      ctx.fillStyle = ENCRE; ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(rang === 0 ? "le sable, 1 kg" : m.nomDuBac + ", " + nombre(r.masse) + " kg", bac.x + bac.largeur / 2, bac.y + bac.hauteur + 18);
      ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText(nombre(t, 1) + " °C", bac.x + bac.largeur / 2, bac.y + bac.hauteur + 34);
    });
    // Le soleil.
    ctx.strokeStyle = "#e0a400"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(b.position.x + Math.cos(a) * (c0.r + 4), b.position.y + Math.sin(a) * (c0.r + 4)); ctx.lineTo(b.position.x + Math.cos(a) * (c0.r + 10), b.position.y + Math.sin(a) * (c0.r + 10)); ctx.stroke(); }
    ctx.fillStyle = couleur(c0.classe ?? "jaune", accent); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.position.x, b.position.y, c0.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
    ecrireLesLignes(ctx, m.lignes);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, b.position.x, b.position.y, c0.r + 6, b.position.y);
  }
  // La boîte des grains : le thermomètre et sa molette à gauche, les molécules à droite, le pollen s'il y en a.
  function dessinerLesGrains(ctx, g, m) {
    const c0 = figure.corps[0], b = corps[c0.id], r = regleDeChaleur(), B = g.boite;
    const y = (celsius) => g.bas - ((celsius - r.min) / (r.max - r.min)) * (g.bas - g.haut);
    ctx.save();
    // La boîte et ses molécules.
    ctx.fillStyle = "#f5f7fa"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = teinteDeLaTemperature(m.celsius, ZERO_ABSOLU, 150); ctx.lineWidth = 1.2;
    for (const grain of molecules) { ctx.beginPath(); ctx.arc(grain.x, grain.y, 4, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
    if (r.pollen > 0 && pollen !== null) { ctx.fillStyle = COULEURS.jaune; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pollen.x, pollen.y, 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
    // Le thermomètre : le tube, la colonne jusqu'à la molette, les graduations tous les 50 °C.
    const x = c0.x;
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = ENCRE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x - 6, g.haut - 10, 12, g.bas - g.haut + 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COULEURS.rouge; ctx.fillRect(x - 3, b.position.y, 6, g.bas + 6 - b.position.y);
    ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.2; ctx.fillStyle = ENCRE_DOUCE; ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "right";
    for (let t = Math.ceil(r.min / 50) * 50; t <= r.max; t += 50) { ctx.beginPath(); ctx.moveTo(x - 6, y(t)); ctx.lineTo(x - 11, y(t)); ctx.stroke(); ctx.fillText(nombre(t), x - 13, y(t) + 3); }
    ctx.textAlign = "left"; ctx.fillText("°C", x + 11, g.bas + 9);
    // Le fond, s'il est sur l'échelle : la molette ne descend pas plus bas.
    if (r.min < ZERO_ABSOLU) {
      ctx.strokeStyle = COULEURS.rouge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 10, y(ZERO_ABSOLU)); ctx.lineTo(x + 10, y(ZERO_ABSOLU)); ctx.stroke();
      ctx.fillStyle = COULEURS.rouge; ctx.textAlign = "left"; ctx.fillText("le fond", x + 13, y(ZERO_ABSOLU) + 3);
    }
    // La molette.
    ctx.fillStyle = couleur(c0.classe ?? "p", accent); ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.position.x, b.position.y, c0.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.position.x - c0.r + 3, b.position.y); ctx.lineTo(b.position.x + c0.r - 3, b.position.y); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.restore();
    ecrireLesLignes(ctx, m.lignes);
    if (c0.nom) ecrireLeNom(ctx, c0.nom, x, g.haut - 27, 0, HAUTEUR);
  }
  function dessinerLeCurseur(ctx) {
    const g = geometrieDuCurseur(), m = mesures();
    racine.dataset.mesure = m.lignes.join("|");
    if (MONDE !== null) {
      MONDE.dessiner(ctx, g, m, {
        r: regleDuMonde(), mode: MODE_DU_MONDE, s: curseur, etat: etatDuMonde, accent, LARGEUR, HAUTEUR, nom: figure.corps[0].nom,
        outils: { ecrireLesLignes, ecrireLeNom, fleche, jauge: (contexte, j) => { if (j) dessinerLaJauge(contexte, j); } },
      });
      return;
    }
    if (MODE_DE_CHALEUR === "barre") dessinerLaBarre(ctx, g, m);
    else if (MODE_DE_CHALEUR === "soleil") dessinerLeSoleil(ctx, g, m);
    else if (MODE_DE_CHALEUR === "grains") dessinerLesGrains(ctx, g, m);
    else if (MODE === "surface") { dessinerLaSurface(ctx, g, m); ecrireLesLignes(ctx, m.lignes); }
    else if (MODE === "barometre") dessinerLeBarometre(ctx, g, m);
    else if (MODE === "profondeur") dessinerLaProfondeur(ctx, g, m);
    else if (MODE === "verin") dessinerLeVerin(ctx, g, m);
    else if (MODE === "seringue") dessinerLaSeringue(ctx, g, m);
    else dessinerLAltitude(ctx, g, m);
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
    if (CURSEUR) dessinerLeCurseur(ctx);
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
      if (CURSEUR && (c === figure.corps[0] || (MODE === "verin" && c === figure.corps[1]))) continue;   // dessinés par le mode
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
        if (yNom > HAUTEUR - SOL - 2 || CURSEUR) yNom = b.position.y - rayon - 7;   // dans le monde de la pression, au-dessus (la moto sur son piston)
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
    // LA RÉSOLUTION (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif A). Le tampon du canevas
    // suit sa taille RÉELLEMENT affichée, multipliée par la densité de l'écran (jusqu'à 3) : avant, il était
    // accroché à LARGEUR, puis agrandi par le navigateur, et le trait était flou sur un écran de PC. Le
    // repère du dessin ne change pas : dessiner() met l'échelle canevas.width ÷ LARGEUR, et le doigt se lit
    // en proportion de la boîte affichée (pointDuDoigt). Un ResizeObserver suit les changements de taille.
    const dimensionner = () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const large = canevas.clientWidth || LARGEUR;
      const w = Math.max(1, Math.round(large * dpr)), h = Math.max(1, Math.round((large * HAUTEUR / LARGEUR) * dpr));
      if (canevas.width !== w) canevas.width = w;
      if (canevas.height !== h) canevas.height = h;
    };
    dimensionner();
    const observateur = typeof ResizeObserver === "function" ? new ResizeObserver(dimensionner) : null;
    observateur?.observe(canevas);
    let vivant = true, avant = performance.now(), reste = 0;
    const image = (maintenant) => {
      if (!vivant) return;
      reste += Math.min(100, maintenant - avant);
      avant = maintenant;
      while (reste >= PAS_MOTEUR) {
        if (CURSEUR) { avancerLeCurseur(PAS_MOTEUR); placerLeCurseur(); surveiller(PAS_MOTEUR); }
        else { avantLImage(); avancer(PAS_MOTEUR); attirer(); Engine.update(engine, PAS_MOTEUR); surveiller(PAS_MOTEUR); }
        reste -= PAS_MOTEUR;
      }
      dessiner();
      if (enVolume) suivreLeVolume();
      if (AVEC_TABLEAU) suivreLeTableau();
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
    const essai = () => reussir();
    racine.addEventListener("atelier-reussir", essai);
    return () => { vivant = false; observateur?.disconnect(); racine?.removeEventListener("atelier-reussir", essai); };
  });
</script>

<div class="atelier" bind:this={racine} data-atelier role="group" aria-label={figure.alt}>
  <!-- Le dessin, et la molécule en volume quand elle est ouverte : deux cases de même taille (« 50-50 »,
       demandé par Jérôme le 18/12), côte à côte sur un écran large, l'une sous l'autre sur un téléphone. -->
  <div class="vues" class:avec-volume={enVolume && modeleEnVolume !== null} class:avec-tableau={AVEC_TABLEAU} style:--plus-large={Math.round(LARGEUR * 2) + "px"}>
    <!-- Le canevas se manipule au doigt ; sa description est portée par le groupe. -->
    <canvas bind:this={canevas} aria-hidden="true" style:aspect-ratio={LARGEUR + " / " + HAUTEUR}
            onpointerdown={attraper} onpointermove={trainer} onpointerup={lacher} onpointercancel={lacher}></canvas>
    {#if enVolume && modeleEnVolume !== null}
      <!-- La case de la molécule a la proportion du canevas ; le cadre de Molecule3D la suit. -->
      <div class="volume" data-volume style:aspect-ratio={LARGEUR + " / " + HAUTEUR}>
        <Molecule3D modele={modeleEnVolume} largeur={HAUTEUR_DU_VOLUME * LARGEUR / HAUTEUR} invite={0.6} />
      </div>
    {/if}
    {#if AVEC_TABLEAU && tableau !== null}
      <!-- Le tableau de valeurs : à côté du repère sur un écran large, dessous sur un téléphone. Chaque
           ligne est un bouton : un lecteur d'écran la lit « x = 3, f(x) = 9 », et la toucher ramène le curseur. -->
      <div class="tableau-de-valeurs" bind:this={boiteDuTableau} data-tableau-de-valeurs data-allume={tableau.lignes.find((l) => l.allumee)?.cle ?? ""}>
        <table>
          <caption>Le tableau de valeurs{tableau.recette ? ` de f(x) = ${tableau.recette}` : ""}</caption>
          <thead><tr><th scope="col">x</th><th scope="col">f(x)</th></tr></thead>
          <tbody>
            {#each tableau.lignes as ligne (ligne.cle)}
              <tr class:allumee={ligne.allumee} data-x={ligne.cle} data-fx={ligne.fx} data-allumee={ligne.allumee}>
                <td colspan="2">
                  <button type="button" aria-label={ligne.lecture} aria-current={ligne.allumee ? "true" : undefined} onclick={() => toucherUneLigne(ligne)}>
                    <span class="x">{ligne.x}</span>
                    <span class="fx" class:pas-exacte={!ligne.exacte}>{#if ligne.latex}<Formule latex={ligne.latex} />{:else}{ligne.fx}{/if}</span>
                  </button>
                </td>
              </tr>
            {:else}
              <tr class="vide"><td colspan="2">Lâche le curseur : chaque x s'inscrit ici, avec son image.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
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
    {#if AVEC_VOLUME}
      <button type="button" class="secondaire" aria-pressed={enVolume} onclick={basculerLeVolume}>{enVolume ? "Cacher la 3D" : "Voir en 3D"}</button>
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
  /* Les vues : le canevas seul, centré, au plus deux fois sa largeur de dessin ; avec la molécule en volume,
     deux colonnes égales dès qu'elles ont chacune 260 px, sinon l'une sous l'autre, chacune de pleine largeur. */
  .vues { width: 100%; max-width: var(--plus-large); display: grid; grid-template-columns: 1fr; gap: 8px; }
  .vues.avec-volume { max-width: calc(2 * var(--plus-large) + 8px); grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
  /* Le tableau de valeurs : dessous le repère (sa boîte défile au-delà de huit lignes environ) ; à côté,
     en une colonne étroite de la hauteur du canevas, dès que l'ATELIER (pas l'écran) a 600 px : la colonne
     d'une étape, sur un ordinateur, n'en a que 430 environ, et le repère y serait écrasé. */
  .atelier:has(.vues.avec-tableau) { container: atelier / inline-size; }
  .vues.avec-tableau { max-width: calc(var(--plus-large) + 208px); }
  @container atelier (min-width: 600px) {
    .vues.avec-tableau { grid-template-columns: minmax(0, 1fr) 200px; align-items: stretch; }
    /* contain: size : le tableau ne pèse pas sur la hauteur de la ligne, il s'étire à celle du canevas et défile. */
    .vues.avec-tableau .tableau-de-valeurs { max-height: none; contain: size; }
  }
  .tableau-de-valeurs { width: 100%; max-height: 250px; overflow-y: auto; background: var(--carte); border: 1px solid var(--trait); border-radius: 10px; box-sizing: border-box; }
  .tableau-de-valeurs table { width: 100%; border-collapse: collapse; table-layout: fixed; font-variant-numeric: tabular-nums; }
  .tableau-de-valeurs caption { padding: 6px 8px 2px; font-size: 12px; color: var(--encre-douce); text-align: left; }
  .tableau-de-valeurs thead th { position: sticky; top: 0; background: var(--carte); padding: 4px 8px; font-size: 14px; border-bottom: 2px solid var(--trait); text-align: center; }
  .tableau-de-valeurs td { padding: 0; border-bottom: 1px solid var(--trait); }
  .tableau-de-valeurs tr:last-child td { border-bottom: none; }
  .tableau-de-valeurs button { display: grid; grid-template-columns: 1fr 1fr; align-items: center; width: 100%; min-height: 36px; padding: 2px 0; border: none; background: transparent; color: var(--encre); font: inherit; font-size: 15px; cursor: pointer; text-align: center; }
  .tableau-de-valeurs button .x { border-right: 1px solid var(--trait); }
  .tableau-de-valeurs .pas-exacte { color: var(--encre-douce); }
  .tableau-de-valeurs tr.allumee button { background: color-mix(in srgb, var(--action) 16%, #ffffff); font-weight: 700; box-shadow: inset 4px 0 0 var(--action); }
  .tableau-de-valeurs tr.vide td { padding: 10px; font-size: 13px; color: var(--encre-douce); text-align: center; }
  .volume {
    width: 100%;
    background: #f6f3ec; border: 1px solid var(--trait); border-radius: 10px; overflow: hidden;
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
