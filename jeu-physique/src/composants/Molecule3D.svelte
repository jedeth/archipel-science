<!--
  COMPOSANT « MOLÉCULE EN 3D »
  ============================
  Dessine, en trois dimensions, un atome central et les hydrogènes accrochés à ses trous.
  Le joueur fait tourner la molécule avec un doigt, et touche un trou libre (une pastille
  bleue) pour demander à y accrocher un hydrogène.

  LA BIBLIOTHÈQUE : three.js (licence MIT). Elle dessine en 3D grâce à WebGL, la partie
  du navigateur qui parle à la carte graphique du téléphone. Elle est embarquée dans
  l'application : aucune connexion n'est nécessaire.

  LES MOTS DE THREE.JS utilisés ici :
    - la SCÈNE : la boîte qui contient tout ce qu'on dessine ;
    - la CAMÉRA : l'endroit d'où l'on regarde ;
    - le RENDU : l'outil qui fabrique l'image, plusieurs dizaines de fois par seconde ;
    - un MAILLAGE (Mesh) : un objet, fait d'une FORME (sphère, cylindre) et d'une MATIÈRE
      (sa couleur, sa brillance) ;
    - un GROUPE : plusieurs objets que l'on manipule ensemble ;
    - le VISEUR (Raycaster) : il trace une ligne droite depuis l'œil à travers le point
      touché, et dit quels objets cette ligne traverse.

  Ce composant ne décide de rien : il dessine ce qu'on lui dit et prévient son parent
  quand le joueur touche un trou. C'est le parent qui décide d'y accrocher un atome.

  Utilisation :
    <Molecule3D centre="O" occupes={[true, false]} auToucherUnTrou={(numero) => …} />
-->
<script>
  // onMount : lance du code une fois que la balise du composant existe à l'écran.
  import { onMount } from "svelte";
  import * as THREE from "three";
  // Les « commandes d'orbite » : elles font tourner la caméra autour de la scène quand
  // le doigt glisse. Vu de l'écran, c'est la molécule qui tourne.
  import { OrbitControls } from "three/addons/controls/OrbitControls.js";
  import { ELEMENTS, LONGUEUR_LIAISON, directionsDesTrous } from "../lib/molecules.js";

  let {
    centre,                        // l'atome central : "O" ou "C"
    occupes,                       // pour chaque trou du centre, vrai si un hydrogène y est accroché
    auToucherUnTrou = () => {},    // appelée avec le numéro du trou libre touché
    auToucherAVide = () => {},     // appelée quand un toucher bref n'atteint aucun trou
    auMesurer = () => {}           // appelée avec des mesures : { imagesParSeconde } ou { premierDessinEnMs, webgl }
  } = $props();

  // La balise <div> qui contiendra le dessin. « bind:this », plus bas, la range ici.
  let boite;

  // Les objets de three.js. Ce sont des variables ordinaires, pas des $state :
  // three.js redessine tout seul, Svelte n'a pas à les surveiller.
  let scene;
  let camera;
  let rendu;
  let commandes;
  let groupe;            // le groupe qui contient toute la molécule
  let zones = [];        // les zones sensibles des trous libres, pour le viseur
  let atomes = [];       // les boules des atomes : elles peuvent cacher un trou
  const viseur = new THREE.Raycaster();

  // ---- Les formes et les matières, fabriquées une seule fois --------------------
  // Une sphère de rayon 1 et un cylindre de hauteur 1 : chaque objet les réutilise en
  // les agrandissant ou en les rétrécissant. C'est plus léger que d'en fabriquer une par atome.
  const formeSphere = new THREE.SphereGeometry(1, 40, 28);
  const formeBaton = new THREE.CylinderGeometry(0.13, 0.13, 1, 20);
  const matieres = {
    H: new THREE.MeshStandardMaterial({ color: ELEMENTS.H.couleur, roughness: 0.35 }),
    O: new THREE.MeshStandardMaterial({ color: ELEMENTS.O.couleur, roughness: 0.35 }),
    C: new THREE.MeshStandardMaterial({ color: ELEMENTS.C.couleur, roughness: 0.35 }),
    baton: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.5 }),
    trou: new THREE.MeshStandardMaterial({ color: 0x1d5fbf, roughness: 0.4 }),
    // Une matière complètement transparente : la zone sensible d'un trou ne se voit pas,
    // mais le viseur la trouve. depthWrite: false : elle ne cache rien de ce qui est derrière.
    zone: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  };

  // La taille des trous. La pastille visible est petite ; la zone sensible, invisible,
  // est plus grande, pour qu'un doigt l'atteigne sans viser.
  const RAYON_PASTILLE = 0.30;
  const RAYON_ZONE = 0.55;

  // ---- Fabriquer les objets ------------------------------------------------------

  // Ajoute une sphère au groupe et la rend.
  //   matiere : une des matières ci-dessus ; rayon : sa taille ; position : un Vector3.
  function ajouterSphere(matiere, rayon, position) {
    const sphere = new THREE.Mesh(formeSphere, matiere);
    sphere.scale.setScalar(rayon);          // la sphère de rayon 1 prend le rayon voulu
    sphere.position.copy(position);
    groupe.add(sphere);
    return sphere;
  }

  // Ajoute un bâton entre deux points : une liaison.
  function ajouterBaton(depart, arrivee) {
    const baton = new THREE.Mesh(formeBaton, matieres.baton);
    // Le cylindre de hauteur 1 est étiré à la distance entre les deux points…
    baton.scale.y = depart.distanceTo(arrivee);
    // … placé au milieu…
    baton.position.copy(depart).add(arrivee).multiplyScalar(0.5);
    // … et tourné : au départ il est vertical (axe y), on l'aligne sur la liaison.
    const direction = arrivee.clone().sub(depart).normalize();
    baton.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    groupe.add(baton);
  }

  // Reconstruit toute la molécule d'après ce que le parent demande.
  function construire(element, etats) {
    groupe.clear();                         // on retire tous les objets précédents
    zones = [];
    atomes = [];

    const origine = new THREE.Vector3(0, 0, 0);
    atomes.push(ajouterSphere(matieres[element], ELEMENTS[element].rayon, origine));

    directionsDesTrous(element).forEach((d, numero) => {
      const direction = new THREE.Vector3(d[0], d[1], d[2]);
      if (etats[numero]) {
        // Trou occupé : un bâton, et un hydrogène au bout.
        const position = direction.clone().multiplyScalar(LONGUEUR_LIAISON);
        ajouterBaton(origine, position);
        atomes.push(ajouterSphere(matieres.H, ELEMENTS.H.rayon, position));
      } else {
        // Trou libre : une pastille bleue posée à la surface de l'atome…
        const position = direction.clone().multiplyScalar(ELEMENTS[element].rayon * 0.97);
        ajouterSphere(matieres.trou, RAYON_PASTILLE, position);
        // … et, au même endroit, sa zone sensible invisible, qui porte le numéro du trou.
        const zone = ajouterSphere(matieres.zone, RAYON_ZONE, position);
        zone.userData.numero = numero;
        zones.push(zone);
      }
    });
  }

  // Chaque fois que le parent change "centre" ou "occupes", on reconstruit la molécule.
  // $effect relance cette fonction dès qu'une des valeurs qu'elle lit a changé.
  $effect(() => {
    const element = centre;
    const etats = [...occupes];             // on lit chaque case de la liste
    if (groupe !== undefined) {
      construire(element, etats);
    }
  });

  // ---- Le toucher ----------------------------------------------------------------
  // Un même doigt sert à deux choses : glisser pour tourner, toucher brièvement pour
  // désigner un trou. On les distingue par la distance parcourue entre le moment où le
  // doigt se pose et celui où il se lève.
  const GLISSEMENT_MAXIMAL = 8;             // en pixels : au-delà, c'est une rotation
  let depart = null;

  function debutDuToucher(evenement) {
    depart = { x: evenement.clientX, y: evenement.clientY };
  }

  function finDuToucher(evenement) {
    if (depart === null) { return; }
    const glissement = Math.hypot(evenement.clientX - depart.x, evenement.clientY - depart.y);
    depart = null;
    if (glissement > GLISSEMENT_MAXIMAL) { return; }

    // La position du toucher dans le dessin, ramenée entre -1 et +1 dans les deux sens :
    // c'est ce que le viseur attend. (-1, -1) est le coin en bas à gauche.
    const cadre = rendu.domElement.getBoundingClientRect();
    const x = ((evenement.clientX - cadre.left) / cadre.width) * 2 - 1;
    const y = -((evenement.clientY - cadre.top) / cadre.height) * 2 + 1;
    viseur.setFromCamera(new THREE.Vector2(x, y), camera);

    // Le viseur rend les objets traversés, du plus proche au plus lointain. On ne regarde
    // que le premier : un trou caché derrière un atome ne doit pas pouvoir être touché.
    const traverses = viseur.intersectObjects([...zones, ...atomes]);
    if (traverses.length > 0 && traverses[0].object.userData.numero !== undefined) {
      auToucherUnTrou(traverses[0].object.userData.numero);
    } else {
      auToucherAVide();
    }
  }

  // Le dessin prend la taille de sa boîte.
  function ajusterLaTaille() {
    const largeur = boite.clientWidth;
    const hauteur = boite.clientHeight;
    rendu.setSize(largeur, hauteur);
    camera.aspect = largeur / hauteur;      // le rapport largeur / hauteur de l'image
    camera.updateProjectionMatrix();        // à appeler après tout changement de la caméra
  }

  onMount(() => {
    const debut = performance.now();        // l'heure, en millisecondes, pour mesurer les durées

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f5ef);     // le fond de l'application

    // La caméra : un angle de vue de 40 degrés, placée à 7,5 unités devant la molécule.
    // Plus près, la molécule serait plus grande, mais le méthane sortirait du cadre.
    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.3, 7.5);

    // Le rendu. antialias adoucit les bords. On limite la finesse à 2 points par pixel :
    // au-delà, le téléphone travaille davantage sans que l'œil voie la différence.
    rendu = new THREE.WebGLRenderer({ antialias: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    boite.appendChild(rendu.domElement);    // la toile du dessin entre dans la page
    ajusterLaTaille();

    // Deux lumières : une lumière d'ambiance venue du ciel, et un « soleil » de côté
    // qui donne leur relief aux boules.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2.4));
    const soleil = new THREE.DirectionalLight(0xffffff, 1.6);
    soleil.position.set(3, 5, 4);
    scene.add(soleil);

    groupe = new THREE.Group();
    scene.add(groupe);
    construire(centre, [...occupes]);

    // La rotation au doigt. On interdit de déplacer et de grossir la molécule :
    // un seul geste à apprendre. enableDamping : la rotation ralentit en douceur.
    commandes = new OrbitControls(camera, rendu.domElement);
    commandes.enablePan = false;
    commandes.enableZoom = false;
    commandes.enableDamping = true;

    const toile = rendu.domElement;
    toile.addEventListener("pointerdown", debutDuToucher);
    toile.addEventListener("pointerup", finDuToucher);

    // ResizeObserver prévient quand la boîte change de taille (téléphone tourné, par exemple).
    const observateur = new ResizeObserver(ajusterLaTaille);
    observateur.observe(boite);

    // POUR LES ESSAIS AUTOMATIQUES SEULEMENT : où sont les trous libres à l'écran ?
    // Un script de test s'en sert pour savoir où poser le doigt.
    window.__molecule3d = {
      trousALEcran: () => zones.map((zone) => {
        const p = zone.getWorldPosition(new THREE.Vector3()).project(camera);
        const cadre = toile.getBoundingClientRect();
        return {
          numero: zone.userData.numero,
          x: cadre.left + ((p.x + 1) / 2) * cadre.width,
          y: cadre.top + ((1 - p.y) / 2) * cadre.height,
          // p.z dit la profondeur : plus il est petit, plus le trou est près de l'œil.
          profondeur: p.z
        };
      })
    };

    // La boucle de dessin : three.js appelle cette fonction avant chaque image.
    let images = 0;
    let dernierReleve = performance.now();
    let premiereImage = true;
    rendu.setAnimationLoop(() => {
      commandes.update();
      rendu.render(scene, camera);

      if (premiereImage) {
        premiereImage = false;
        const gl = rendu.getContext();
        auMesurer({
          premierDessinEnMs: Math.round(performance.now() - debut),
          webgl: gl.getParameter(gl.VERSION)
        });
      }

      // Une fois par seconde, on compte les images dessinées depuis le dernier relevé.
      images = images + 1;
      const maintenant = performance.now();
      if (maintenant - dernierReleve >= 1000) {
        auMesurer({ imagesParSeconde: Math.round((images * 1000) / (maintenant - dernierReleve)) });
        images = 0;
        dernierReleve = maintenant;
      }
    });

    // La fonction rendue ici est lancée quand le composant disparaît de l'écran.
    // On arrête tout et on rend la mémoire de la carte graphique : sans cela, chaque
    // retour sur cet écran en consommerait un peu plus.
    return () => {
      rendu.setAnimationLoop(null);
      observateur.disconnect();
      toile.removeEventListener("pointerdown", debutDuToucher);
      toile.removeEventListener("pointerup", finDuToucher);
      commandes.dispose();
      formeSphere.dispose();
      formeBaton.dispose();
      for (const matiere of Object.values(matieres)) { matiere.dispose(); }
      rendu.dispose();
      toile.remove();
      delete window.__molecule3d;
    };
  });
</script>

<div class="boite" bind:this={boite}></div>

<style>
  .boite {
    width: 100%;
    height: 100%;
    /* touch-action: none : le navigateur ne fait pas défiler la page quand le doigt
       glisse sur le dessin. Le geste est réservé à la rotation. */
    touch-action: none;
  }

  /* La toile est fabriquée par three.js, pas écrite dans ce fichier : d'où :global. */
  .boite :global(canvas) {
    display: block;
    touch-action: none;
  }
</style>
