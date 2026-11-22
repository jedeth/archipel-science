<!--
  ÉPISODE M4 — LA LAMPE ET LE MUR, EN VOLUME
  ==========================================
  ESSAI du 22 novembre 2026, à la demande de Jérôme : la même scène que Lampe.svelte,
  mais en trois dimensions. On voit le faisceau entier, un cône de lumière, et le mur qui
  le coupe. On tourne autour avec le doigt.

  Pourquoi ici : dans cet épisode, l'espace est le sujet. Le dessin à deux vues montre le
  profil et la face ; il faut les réunir dans sa tête. En volume, ce sont deux façons de
  regarder le même objet : les boutons « De profil » et « De face » y mènent.

  Ce composant ne décide de rien : on lui donne l'inclinaison de la lampe et sa distance
  au mur, et il dessine. Les calculs sont dans src/lib/coniques.js (les rayons, la tache)
  et dans volume.js (le repère, la caméra).

  LA 3D est dessinée par la bibliothèque three.js, déjà employée par la paillasse de la
  ligne de l'eau (src/composants/Paillasse3D.svelte). Les mots de three.js :
    scène    : le monde, où l'on pose des objets ;
    maille   : un objet, fait d'une forme (« géométrie ») et d'une matière (sa couleur) ;
    caméra   : le point de vue ;
    rendu    : ce qui dessine la scène vue par la caméra, dans une toile (<canvas>).

  SANS 3D. Si l'appareil ne sait pas dessiner en 3D (pas de WebGL), on prévient le
  composant parent par auSansTroisD : il revient au dessin à deux vues.
-->
<script>
  import { onMount, onDestroy } from "svelte";
  import { bordDeLaTache, natureDeLaTache, rayonsDuFaisceau, enRadians } from "../../lib/coniques.js";
  import { DEMI_OUVERTURE } from "./donnees.js";
  import {
    MUR, PORTEE, VUES, versLaScene, borner, cibleDeLaCamera, placeDeLaCamera, rayonPourCadrer, approcher
  } from "./volume.js";

  let {
    inclinaison,              // de combien la lampe est penchée vers le haut, en degrés
    distance,                 // de la lampe au mur, en mètres
    allumee = true,           // la lampe est-elle allumée ?
    auSansTroisD = () => {}   // appelée si l'appareil ne sait pas dessiner en 3D
  } = $props();

  // ---- Les réglages du dessin ------------------------------------------------------------------
  const CHAMP = 34;                         // l'angle de vue de la caméra, en degrés
  const PAS_DES_RAYONS = 6;                 // un rayon tous les 6° autour du faisceau : 60 rayons
  const NOMBRE_DE_RAYONS = 360 / PAS_DES_RAYONS;
  const GRADUATIONS = [1, 2, 3];            // un trait par mètre sur le mur
  const JAUNE = "#ffe98a";
  const ROUGE = "#ff7a66";

  // ---- Ce que le composant retient -------------------------------------------------------------
  let conteneur = $state(null);             // la boîte qui contient la toile
  let toile = $state(null);                 // la toile (<canvas>) où three.js dessine
  let pret = $state(false);                 // la scène est-elle construite ?
  // La vue demandée. La caméra y glisse en quelques images (voir image()).
  let voulue = $state({ ...VUES.troisQuarts });
  // La vue du moment, pendant le glissement. Pas de $state : rien à l'écran ne la lit.
  let azimut = VUES.troisQuarts.azimut;
  let elevation = VUES.troisQuarts.elevation;
  // Les étiquettes « 1 m », « 2 m », « 3 m » : des balises ordinaires, posées sur la toile.
  const etiquettes = {};

  // Ce que dit un lecteur d'écran à la place du dessin (les mêmes mots que Lampe.svelte).
  let nature = $derived(natureDeLaTache(inclinaison, DEMI_OUVERTURE));
  let description = $derived(
    "En volume : une lampe de poche à " + String(distance).replace(".", ",") + " mètre du mur, penchée de " + inclinaison + " degrés. " +
    (!allumee ? "Elle est éteinte."
      : nature === "ronde" ? "Sur le mur, une tache ronde."
      : nature === "fermee" ? "Sur le mur, une tache ovale, qui se referme."
      : "Sur le mur, une tache qui ne se referme pas.")
  );

  // ---- La scène three.js -----------------------------------------------------------------------
  // Ces variables ne sont pas des $state : three.js les modifie sans cesse, et Svelte n'a
  // pas à s'en mêler.
  let THREE = null;                         // la bibliothèque, chargée au premier affichage
  let rendu = null, scene = null, camera = null;
  let groupeDuMur = null;                   // le mur et ses graduations : ils bougent ensemble
  let lampe = null, lentille = null;        // la lampe de poche, et son verre
  let faisceau = null;                      // le cône de lumière
  let generatrices = null;                  // quelques rayons du bord, pour sentir le volume
  let bordDuHaut = null, bordDuBas = null;  // les deux rayons extrêmes
  let tache = null;                         // la tache de lumière sur le mur
  let coupes = [];                          // les plans qui rognent la tache au bord du mur
  let demande = null;                       // le numéro de la prochaine image demandée
  let observateur = null;                   // prévient quand la boîte change de taille
  let aDessiner = true;                     // quelque chose a-t-il changé depuis la dernière image ?
  let detruit = false;

  // Fabrique une ligne brisée passant par des points [X, Y, Z].
  function ligne(points, couleur, opacite = 1) {
    const geometrie = new THREE.BufferGeometry();
    geometrie.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    return new THREE.Line(geometrie, new THREE.LineBasicMaterial({ color: couleur, transparent: opacite < 1, opacity: opacite }));
  }

  // Construit tout ce qui ne change pas de forme : le sol, le mur, la lampe, et les objets
  // vides que mettreAJour() remplira.
  function construire() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(CHAMP, 1, 0.1, 60);

    // Quatre plans qui rognent ce qui dépasse du morceau de mur. Chacun garde un côté de
    // l'espace : le premier, par exemple, ne laisse rien voir au-dessus du haut du mur.
    coupes = [
      new THREE.Plane(new THREE.Vector3(0, -1, 0), MUR.haut),          // rien au-dessus du mur
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -MUR.bas),           // rien en dessous
      new THREE.Plane(new THREE.Vector3(0, 0, -1), MUR.demiLargeur),   // rien à droite
      new THREE.Plane(new THREE.Vector3(0, 0, 1), MUR.demiLargeur)     // rien à gauche
    ];
    // La lumière, elle, n'est rognée qu'en haut. Le mur continue au-dessus de ce qu'on en
    // montre : sans cette coupe, on croirait voir le faisceau passer par-dessus.
    const coupeDuHaut = [coupes[0]];

    // Le sol : un quadrillage discret, 0,8 m sous la lampe. Il donne la profondeur.
    const sol = new THREE.GridHelper(8, 16, "#465070", "#30384c");
    sol.position.set(0.5, MUR.bas, 0);
    scene.add(sol);
    // Un pied sous la lampe : sans lui, on ne sait pas où elle est au-dessus du sol.
    scene.add(ligne([[0, MUR.bas, 0], [0, -0.09, 0]], "#6b7385"));

    // Le mur : un rectangle debout, tourné vers la lampe. Avec lui, son contour, ses
    // graduations et la petite croix en face de la lampe. Le groupe est placé en X = distance.
    groupeDuMur = new THREE.Group();
    const hauteur = MUR.haut - MUR.bas;
    const milieu = (MUR.haut + MUR.bas) / 2;
    const mur = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * MUR.demiLargeur, hauteur),
      new THREE.MeshBasicMaterial({ color: "#333a4b", side: THREE.DoubleSide })   // DoubleSide : visible des deux côtés
    );
    mur.rotation.y = -Math.PI / 2;          // un quart de tour : sa face regarde la lampe
    mur.position.set(0, milieu, 0);
    groupeDuMur.add(mur);
    const L = MUR.demiLargeur;
    const devant = -0.003;                  // un rien devant le mur, pour que les traits ne s'y noient pas
    groupeDuMur.add(ligne([[devant, MUR.bas, -L], [devant, MUR.haut, -L], [devant, MUR.haut, L], [devant, MUR.bas, L], [devant, MUR.bas, -L]], "#aeb6c8"));
    for (const metres of GRADUATIONS) {
      groupeDuMur.add(ligne([[devant, metres, -L], [devant, metres, -L + 0.16]], "#aeb6c8"));
    }
    groupeDuMur.add(ligne([[devant, 0, -0.09], [devant, 0, 0.09]], "#aeb6c8"));
    groupeDuMur.add(ligne([[devant, -0.09, 0], [devant, 0.09, 0]], "#aeb6c8"));
    scene.add(groupeDuMur);

    // La lampe de poche : un corps, une tête plus large, un verre. Elle est couchée le
    // long de X (vers le mur) et tournera autour de Z pour se pencher.
    lampe = new THREE.Group();
    const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 18), new THREE.MeshBasicMaterial({ color: "#7d8799" }));
    corps.geometry.rotateZ(-Math.PI / 2);   // un cylindre naît debout : on le couche
    corps.position.x = -0.22;
    const tete = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.08, 18), new THREE.MeshBasicMaterial({ color: "#d5dbe7" }));
    tete.geometry.rotateZ(-Math.PI / 2);
    tete.position.x = -0.04;
    lentille = new THREE.Mesh(new THREE.CircleGeometry(0.08, 18), new THREE.MeshBasicMaterial({ color: JAUNE }));
    lentille.rotation.y = Math.PI / 2;      // le disque regarde le mur
    lampe.add(corps, tete, lentille);
    scene.add(lampe);

    // Le faisceau : un éventail de triangles qui partent tous de la lampe. Sommet 0 : la
    // lampe ; sommets 1 à 60 : le bout de chaque rayon. mettreAJour() donne leurs places.
    const formeDuFaisceau = new THREE.BufferGeometry();
    formeDuFaisceau.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((NOMBRE_DE_RAYONS + 1) * 3), 3));
    const triangles = [];
    for (let i = 0; i < NOMBRE_DE_RAYONS; i++) {
      triangles.push(0, 1 + i, 1 + ((i + 1) % NOMBRE_DE_RAYONS));
    }
    formeDuFaisceau.setIndex(triangles);
    // Une lumière ne cache pas ce qui est derrière elle (depthWrite: false) : elle l'éclaire.
    // AdditiveBlending : sa couleur s'ajoute à celle du fond, au lieu de la recouvrir.
    faisceau = new THREE.Mesh(formeDuFaisceau, new THREE.MeshBasicMaterial({
      color: JAUNE, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false,
      blending: THREE.AdditiveBlending, clippingPlanes: coupeDuHaut
    }));
    faisceau.renderOrder = 2;               // dessiné après la tache
    scene.add(faisceau);

    // Douze rayons du bord, un sur cinq : ils font sentir que le faisceau est rond.
    const formeDesGeneratrices = new THREE.BufferGeometry();
    formeDesGeneratrices.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((NOMBRE_DE_RAYONS / 5) * 2 * 3), 3));
    generatrices = new THREE.LineSegments(formeDesGeneratrices, new THREE.LineBasicMaterial({ color: JAUNE, transparent: true, opacity: 0.35, clippingPlanes: coupeDuHaut }));
    scene.add(generatrices);

    // Les deux rayons extrêmes, comme dans la vue de profil. Ce sont de fines tiges : un
    // simple trait ne ferait qu'un point d'épaisseur, trop peu pour voir le bord rouge.
    // Chaque tige naît debout, longue de 1 ; tendre() la couche le long de son rayon.
    const formeDeTige = new THREE.CylinderGeometry(0.014, 0.014, 1, 8);
    bordDuHaut = new THREE.Mesh(formeDeTige, new THREE.MeshBasicMaterial({ color: JAUNE, clippingPlanes: coupeDuHaut }));
    bordDuBas = new THREE.Mesh(formeDeTige, new THREE.MeshBasicMaterial({ color: JAUNE, clippingPlanes: coupeDuHaut }));
    scene.add(bordDuHaut, bordDuBas);

    // La tache sur le mur. Sa forme est refaite à chaque changement (voir mettreAJour).
    // Les quatre plans la rognent au bord du mur : une tache très penchée monte bien plus haut.
    tache = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({ color: JAUNE, transparent: true, opacity: 0.92, side: THREE.DoubleSide, clippingPlanes: coupes })
    );
    tache.rotation.y = -Math.PI / 2;        // comme le mur : sa face regarde la lampe
    tache.renderOrder = 1;
    scene.add(tache);
  }

  // Couche une tige le long d'un rayon : de la lampe (le point 0, 0, 0) jusqu'à « bout ».
  function tendre(tige, bout) {
    const fleche = new THREE.Vector3(...bout);
    const longueur = fleche.length();
    tige.position.copy(fleche).multiplyScalar(0.5);                  // son milieu, à mi-chemin
    tige.scale.set(1, longueur, 1);                                  // on l'étire à la bonne longueur
    // On la tourne pour que son axe (vers le haut, au départ) suive le rayon.
    tige.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fleche.normalize());
  }

  // Met la scène d'accord avec l'inclinaison, la distance et l'interrupteur.
  function mettreAJour() {
    if (!THREE || !scene) { return; }
    groupeDuMur.position.x = distance;
    lampe.rotation.z = enRadians(inclinaison);
    lentille.material.color.set(allumee ? "#fff6c9" : "#5d6577");

    const rayons = rayonsDuFaisceau(inclinaison, DEMI_OUVERTURE, distance, PAS_DES_RAYONS, PORTEE);

    // Le faisceau : la lampe, puis le bout de chaque rayon.
    const places = faisceau.geometry.attributes.position;
    places.setXYZ(0, 0, 0, 0);
    rayons.forEach((rayon, i) => places.setXYZ(i + 1, ...versLaScene(rayon.bout)));
    places.needsUpdate = true;              // prévient three.js que les places ont changé
    faisceau.geometry.computeBoundingSphere();

    // Les douze rayons du bord : de la lampe au bout d'un rayon sur cinq.
    const traits = generatrices.geometry.attributes.position;
    for (let k = 0; k < NOMBRE_DE_RAYONS / 5; k++) {
      traits.setXYZ(2 * k, 0, 0, 0);
      traits.setXYZ(2 * k + 1, ...versLaScene(rayons[k * 5].bout));
    }
    traits.needsUpdate = true;
    generatrices.geometry.computeBoundingSphere();

    // Les deux rayons extrêmes. Le premier rayon de la liste est celui du haut ; celui du
    // bas est à mi-tour. Le bord du haut devient rouge quand il ne touche plus le mur.
    const haut = rayons[0];
    const bas = rayons[NOMBRE_DE_RAYONS / 2];
    tendre(bordDuHaut, versLaScene(haut.bout));
    bordDuHaut.material.color.set(haut.touche ? JAUNE : ROUGE);
    tendre(bordDuBas, versLaScene(bas.bout));

    // La tache : le contour calculé par coniques.js, rempli. « Shape » est une forme plate
    // décrite par son contour ; three.js la découpe en triangles.
    const bord = bordDeLaTache(inclinaison, DEMI_OUVERTURE, distance);
    tache.geometry.dispose();               // on rend la mémoire de l'ancienne forme
    if (bord.length >= 3) {
      const forme = new THREE.Shape();
      forme.moveTo(bord[0].x, bord[0].y);
      for (const point of bord.slice(1)) { forme.lineTo(point.x, point.y); }
      tache.geometry = new THREE.ShapeGeometry(forme);
    } else {
      tache.geometry = new THREE.BufferGeometry();
    }
    tache.position.x = distance - 0.006;    // un rien devant le mur

    // Lampe éteinte : pas de lumière du tout.
    for (const objet of [faisceau, generatrices, bordDuHaut, bordDuBas, tache]) { objet.visible = allumee; }
    aDessiner = true;
  }

  // Donne à la toile la taille de sa boîte, dans les mêmes proportions que le dessin à
  // deux vues (340 sur 300).
  function redimensionner() {
    if (!rendu || !conteneur) { return; }
    const largeur = conteneur.clientWidth;
    const hauteur = Math.round((largeur * 300) / 340);
    rendu.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
    aDessiner = true;
  }

  // Pose chaque étiquette « 1 m », « 2 m », « 3 m » sur l'image, là où tombe sa graduation.
  function placerLesEtiquettes() {
    const cadre = toile.getBoundingClientRect();
    for (const metres of GRADUATIONS) {
      const balise = etiquettes[metres];
      if (!balise) { continue; }
      const point = new THREE.Vector3(distance, metres, -MUR.demiLargeur + 0.2).project(camera);
      // project() rend des nombres entre −1 et 1 : on les change en points de l'image.
      const x = (point.x * 0.5 + 0.5) * cadre.width;
      const y = (-point.y * 0.5 + 0.5) * cadre.height;
      balise.style.transform = "translate(" + x.toFixed(1) + "px, " + (y - 7).toFixed(1) + "px)";
    }
  }

  // Dessine une image. Le navigateur rappelle cette fonction avant chaque rafraîchissement
  // de l'écran. On ne redessine que si quelque chose a changé : la batterie y gagne.
  function image() {
    if (detruit) { return; }
    demande = requestAnimationFrame(image);
    if (!rendu) { return; }
    const enMouvement = Math.abs(voulue.azimut - azimut) > 0.05 || Math.abs(voulue.elevation - elevation) > 0.05;
    if (!enMouvement && !aDessiner) { return; }
    // La caméra glisse vers la vue demandée : 18 % du chemin restant à chaque image.
    // Si l'appareil demande moins d'animations, elle y va d'un coup.
    const part = sansAnimation ? 1 : 0.18;
    azimut = enMouvement ? approcher(azimut, voulue.azimut, part) : voulue.azimut;
    elevation = enMouvement ? approcher(elevation, voulue.elevation, part) : voulue.elevation;
    const cible = cibleDeLaCamera(distance);
    const rayon = rayonPourCadrer(CHAMP, camera.aspect);
    camera.position.set(...placeDeLaCamera(azimut, elevation, rayon, cible));
    camera.lookAt(...cible);
    rendu.render(scene, camera);
    placerLesEtiquettes();
    aDessiner = false;
  }

  // L'appareil demande-t-il de réduire les animations ?
  const sansAnimation = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  onMount(async () => {
    try {
      // three.js est chargée seulement ici : qui ne regarde pas la vue en volume ne la télécharge pas.
      THREE = await import("three");
      if (detruit) { return; }              // le composant a pu disparaître pendant le chargement
      rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true });
      rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      rendu.setClearColor("#20242f");       // la pièce sombre
      rendu.localClippingEnabled = true;    // autorise les plans qui rognent la tache
      construire();
      redimensionner();
      mettreAJour();
      observateur = new ResizeObserver(redimensionner);
      observateur.observe(conteneur);
      pret = true;
      demande = requestAnimationFrame(image);
    } catch (erreur) {
      // On le note dans la console, pour savoir pourquoi (appareil sans WebGL, ou erreur).
      console.warn("Lampe sans 3D :", erreur);
      auSansTroisD();
    }
  });

  // Chaque fois que l'inclinaison, la distance ou l'interrupteur change, la scène suit.
  $effect(() => {
    inclinaison; distance; allumee;         // les lire suffit : l'effet se relancera quand ils changent
    if (pret) { mettreAJour(); }
  });

  onDestroy(() => {
    detruit = true;
    if (demande !== null) { cancelAnimationFrame(demande); }
    if (observateur) { observateur.disconnect(); }
    // On rend la mémoire de toutes les formes et de toutes les matières.
    scene?.traverse((objet) => {
      objet.geometry?.dispose();
      objet.material?.dispose();
    });
    // Rendre le contexte WebGL tout de suite : les téléphones en limitent le nombre.
    if (rendu) { rendu.dispose(); rendu.forceContextLoss(); }
  });

  // ---- Les gestes ------------------------------------------------------------------------------
  // Glisser le doigt de gauche à droite fait tourner autour de la scène. Un glissement de
  // haut en bas reste au navigateur : il fait défiler la page (voir touch-action, plus bas).
  let glisse = null;                        // { x, azimut } au moment où le doigt se pose

  function glisserDebut(evenement) {
    glisse = { x: evenement.clientX, azimut: voulue.azimut };
    // La toile garde le doigt, même s'il en sort.
    try { toile.setPointerCapture(evenement.pointerId); } catch (e) { /* rien */ }
  }
  function glisserSuite(evenement) {
    if (glisse === null) { return; }
    // 0,45° par point : un écran de téléphone fait faire un peu moins d'un demi-tour.
    // Le signe moins : la scène suit le doigt, donc la caméra part dans l'autre sens.
    const nouvel = borner(glisse.azimut - (evenement.clientX - glisse.x) * 0.45);
    voulue = { azimut: nouvel, elevation: voulue.elevation };
    azimut = nouvel;                        // sans glissement : la scène colle au doigt
    aDessiner = true;
  }
  function glisserFin() {
    glisse = null;
  }

  // Une vue toute prête : la caméra y glisse.
  function allerA(nom) {
    voulue = { ...VUES[nom] };
  }
  // La vue demandée est-elle exactement une des vues toutes prêtes ?
  function estLaVue(nom) {
    return voulue.azimut === VUES[nom].azimut && voulue.elevation === VUES[nom].elevation;
  }
</script>

<!-- data-azimut : la vue demandée, lisible par les scripts d'essai. -->
<div class="volume" bind:this={conteneur} data-azimut={Math.round(voulue.azimut)}>
  <div class="cadre">
    <canvas bind:this={toile} class="toile" role="img" aria-label={description}
            onpointerdown={glisserDebut} onpointermove={glisserSuite} onpointerup={glisserFin} onpointercancel={glisserFin}></canvas>
    {#if pret}
      {#each GRADUATIONS as metres (metres)}
        <span class="chiffre" bind:this={etiquettes[metres]} aria-hidden="true">{metres} m</span>
      {/each}
    {/if}
  </div>

  <!-- Les vues toutes prêtes. aria-pressed dit laquelle est en place. -->
  <div class="vues" role="group" aria-label="D'où regarder la scène">
    <button class="vue" aria-pressed={estLaVue("profil")} onclick={() => allerA("profil")}>De profil</button>
    <button class="vue" aria-pressed={estLaVue("troisQuarts")} onclick={() => allerA("troisQuarts")}>De trois quarts</button>
    <button class="vue" aria-pressed={estLaVue("face")} onclick={() => allerA("face")}>De face</button>
  </div>
  <p class="aide">Glisse le doigt sur le dessin, de gauche à droite, pour tourner autour.</p>
</div>

<style>
  .volume { max-width: 420px; margin: 0 auto; }
  .cadre {
    position: relative;         /* les étiquettes se placent par rapport à ce cadre */
    overflow: hidden;           /* une étiquette qui sort du dessin ne déborde pas */
    border-radius: 12px;
    background: #20242f;        /* la pièce sombre, le temps que la 3D arrive */
    line-height: 0;
  }
  .toile {
    display: block;
    width: 100%;
    aspect-ratio: 340 / 300;    /* les proportions du dessin à deux vues : la page ne saute pas */
    touch-action: pan-y;        /* le doigt qui monte ou descend fait défiler la page */
    cursor: grab;
  }
  .chiffre {
    position: absolute;
    left: 0;
    top: 0;
    font-size: 11px;
    line-height: 14px;
    color: #aeb6c8;
    pointer-events: none;       /* le doigt passe au travers */
    white-space: nowrap;
  }

  .vues {
    display: flex;
    gap: 6px;
    margin-top: 8px;
  }
  /* Trois petits boutons côte à côte, de même largeur. Zone sensible : 44 points de haut. */
  .vue {
    flex: 1;
    min-height: 44px;
    padding: 0 4px;
    border: 2px solid var(--trait);
    border-radius: 10px;
    background: var(--carte);
    color: var(--encre);
    font-size: 14px;
    font-weight: 600;
  }
  .vue[aria-pressed="true"] {
    border-color: var(--action);
    color: var(--action);
  }
  .aide {
    margin: 6px 0 0 0;
    font-size: 13px;
    line-height: 1.35;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
