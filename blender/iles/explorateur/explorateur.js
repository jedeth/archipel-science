// =============================================================================
// L'ÎLE DU RESSORT : L'EXPLORATEUR (le cadeau de Noël, 21/12/2026, CADEAU-ILE-3D.md)
// =============================================================================
// On marche dans l'île à la première personne : la souris pour regarder (PointerLockControls),
// ZQSD, WASD ou les flèches pour avancer. La pesanteur et le sol se font par un simple rayon
// lancé vers le bas, contre tout ce qui s'appelle « sol_… » dans le GLB (le terrain, le ponton,
// les dalles des stations). Les arbres, les rochers et les stations arrêtent le promeneur par
// deux rayons lancés devant lui. Pas de moteur physique : c'est un prototype.
//
// Les touches sont lues par leur PLACE sur le clavier (event.code) : ZQSD sur un clavier
// français et WASD sur un clavier anglais sont les mêmes touches.
//
// Le repère : le GLB est exporté « y vers le haut ». Ce qui était (x, y, z) dans Blender est
// (x, z, −y) ici.
// =============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const YEUX = 1.6;          // la hauteur des yeux, en mètres
const VITESSE = 4.5;       // en marchant, en mètres par seconde
const COURSE = 2;          // Maj : deux fois plus vite
const MARCHE = 0.6;        // une marche plus haute arrête (un mur, le bord d'une dalle)
const GRAVITE = 22;        // un peu plus que 9,81 : le saut d'un jeu, pas celui de la Lune
const SAUT = 7;            // la vitesse au départ d'un saut
const EPAISSEUR = 0.35;    // la demi-largeur du promeneur, pour ne pas entrer dans un arbre
const EAU = -0.45;         // on entre dans la mer jusqu'à cette profondeur, pas plus loin
const PRES = 7;            // à moins de 7 m d'une station, son nom s'affiche en bas

const essai = new URLSearchParams(location.search).has('essai');   // pour les essais automatiques

// ---- Le rendu, le ciel, la lumière ------------------------------------------------------------
const rendu = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: essai });
rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
rendu.setSize(window.innerWidth, window.innerHeight);
rendu.shadowMap.enabled = true;
rendu.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(rendu.domElement);

const scene = new THREE.Scene();
const CIEL_HAUT = new THREE.Color('#6fb1ea');
const CIEL_BAS = new THREE.Color('#dcefff');
scene.background = CIEL_BAS;
scene.fog = new THREE.Fog(CIEL_BAS, 90, 380);

// Le ciel : une grande boule qui suit le promeneur, bleue au zénith, presque blanche à l'horizon.
const ciel = new THREE.Mesh(
  new THREE.SphereGeometry(450, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { haut: { value: CIEL_HAUT }, bas: { value: CIEL_BAS } },
    vertexShader: `
      varying float h;
      void main() {
        h = normalize(position).y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 haut;
      uniform vec3 bas;
      varying float h;
      void main() {
        gl_FragColor = vec4(mix(bas, haut, smoothstep(0.0, 0.45, h)), 1.0);
        #include <colorspace_fragment>
      }`,
  }),
);
ciel.renderOrder = -1;
scene.add(ciel);

scene.add(new THREE.HemisphereLight('#e3f1ff', '#7f9b5a', 1.6));
const soleil = new THREE.DirectionalLight('#ffe4bd', 2.4);
soleil.position.set(-0.55, 0.5, 0.75).multiplyScalar(70);   // le soleil du rendu Blender
soleil.castShadow = true;
soleil.shadow.mapSize.set(2048, 2048);
Object.assign(soleil.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 180 });
soleil.shadow.bias = -0.0004;
soleil.shadow.normalBias = 0.04;
scene.add(soleil);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 1000);
const commandes = new PointerLockControls(camera, document.body);

// ---- Les morceaux de la page ------------------------------------------------------------------
const voile = document.getElementById('voile');
const message = document.getElementById('message');
const aide = document.getElementById('aide');
const mire = document.getElementById('mire');
const panneau = document.getElementById('station');
let pret = false;
let aideMontree = false;

voile.addEventListener('click', () => { if (pret) commandes.lock(); });
commandes.addEventListener('lock', () => {
  voile.classList.add('cache');
  mire.classList.add('visible');
  if (!aideMontree) {                                  // l'aide, une fois, puis elle s'efface
    aideMontree = true;
    aide.classList.add('visible');
    setTimeout(() => aide.classList.remove('visible'), 7000);
  }
});
commandes.addEventListener('unlock', () => {
  voile.classList.remove('cache');
  mire.classList.remove('visible');
  message.textContent = 'Clique pour reprendre la promenade';
  for (const action of Object.keys(appui)) appui[action] = false;
});

// ---- Le clavier -------------------------------------------------------------------------------
const TOUCHES = {
  KeyW: 'avant', KeyZ: 'avant', ArrowUp: 'avant',
  KeyS: 'arriere', ArrowDown: 'arriere',
  KeyA: 'gauche', KeyQ: 'gauche', ArrowLeft: 'gauche',
  KeyD: 'droite', ArrowRight: 'droite',
};
const appui = { avant: false, arriere: false, gauche: false, droite: false };
let court = false;

function actif() { return commandes.isLocked || essai; }

document.addEventListener('keydown', (e) => {
  if (!actif()) return;
  if (TOUCHES[e.code]) { appui[TOUCHES[e.code]] = true; e.preventDefault(); }
  if (e.code === 'Space') { sauter(); e.preventDefault(); }
  if (e.code === 'KeyR') placerAuDepart();
  court = e.shiftKey;
});
document.addEventListener('keyup', (e) => {
  if (TOUCHES[e.code]) appui[TOUCHES[e.code]] = false;
  court = e.shiftKey;
});

// ---- L'île --------------------------------------------------------------------------------------
const sols = [];           // ce sur quoi on marche
const obstacles = [];      // ce qui arrête : arbres, rochers, stations
const stations = [];       // les dix repères, avec leur titre (les « extras » du GLB)
let depart = null;

function nomDe(objet) {
  // Un objet Blender à une seule matière devient un maillage qui porte son nom ; sinon, c'est
  // son parent qui le porte.
  return objet.name || (objet.parent ? objet.parent.name : '');
}

new GLTFLoader().load(
  'ile_ressort.glb',
  (gltf) => {
    const ile = gltf.scene;
    scene.add(ile);
    ile.updateMatrixWorld(true);
    ile.traverse((objet) => {
      if (/^station_\d+$/.test(objet.name)) stations.push(objet);
      if (objet.name === 'depart') depart = objet;
      if (!objet.isMesh) return;
      const nom = nomDe(objet);
      objet.receiveShadow = true;
      if (nom === 'mer') return;
      objet.castShadow = true;
      (nom.startsWith('sol_') ? sols : obstacles).push(objet);
    });
    stations.sort((a, b) => a.userData.numero - b.userData.numero);
    for (const station of stations) {
      station.userData.place = station.getWorldPosition(new THREE.Vector3());
      const panonceau = etiquette(station.userData.numero, station.userData.titre);
      panonceau.position.copy(station.userData.place);
      scene.add(panonceau);
    }
    placerAuDepart();
    pret = true;
    message.textContent = 'Clique pour entrer';
    if (essai) voile.classList.add('cache');
  },
  undefined,
  () => {
    message.textContent = "L'île n'a pas pu se charger. Lance d'abord rendre.ps1, puis ouvre cette "
      + 'page par promenade.ps1 (pas en double-cliquant le fichier).';
  },
);

// ---- Les panonceaux : le nom de chaque station, toujours tourné vers le promeneur ---------------
function arrondi(c, x, y, l, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + l, y, x + l, y + h, r);
  c.arcTo(x + l, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + l, y, r);
  c.closePath();
}

function etiquette(numero, titre) {
  const police = '600 46px system-ui, "Segoe UI", Roboto, sans-serif';
  const toile = document.createElement('canvas');
  const c = toile.getContext('2d');
  c.font = police;
  const H = 100, pastille = 70, marge = 22;
  toile.width = Math.ceil(marge + pastille + 20 + c.measureText(titre).width + marge + 8);
  toile.height = H;
  c.font = police;                                    // redimensionner la toile oublie la police
  arrondi(c, 4, 4, toile.width - 8, H - 8, 24);
  c.fillStyle = '#fdf8ee';
  c.fill();
  c.lineWidth = 5;
  c.strokeStyle = '#3a3f47';
  c.stroke();
  c.beginPath();
  c.arc(marge + pastille / 2, H / 2, pastille / 2 - 4, 0, 2 * Math.PI);
  c.fillStyle = numero === 10 ? '#e0a526' : '#8a5cd6';
  c.fill();
  c.fillStyle = '#ffffff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 36px system-ui, "Segoe UI", Roboto, sans-serif';
  c.fillText(String(numero), marge + pastille / 2, H / 2 + 2);
  c.fillStyle = '#3a3f47';
  c.textAlign = 'left';
  c.font = police;
  c.fillText(titre, marge + pastille + 20, H / 2 + 3);
  const texture = new THREE.CanvasTexture(toile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const panonceau = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false }));
  const hauteur = 0.95;
  panonceau.scale.set((hauteur * toile.width) / toile.height, hauteur, 1);
  return panonceau;
}

// ---- Marcher : le sol, les obstacles, la pesanteur ------------------------------------------------
const rayon = new THREE.Raycaster();
const VERS_LE_BAS = new THREE.Vector3(0, -1, 0);
const pos = new THREE.Vector3();   // x et z du promeneur (y ne sert pas : c'est « pieds »)
let pieds = 0;                     // la hauteur de ses pieds
let vy = 0;                        // sa vitesse verticale
let auSol = false;

function solSous(x, z, depuis) {
  // Le plus haut sol sous (x, z), vu d'un peu au-dessus de la tête (on ne monte pas sur un toit).
  rayon.set(new THREE.Vector3(x, depuis + 3, z), VERS_LE_BAS);
  rayon.far = 60;
  const touches = rayon.intersectObjects(sols, false);
  return touches.length ? touches[0].point.y : -Infinity;
}

function bloque(direction, distance) {
  // Deux rayons devant le promeneur, aux genoux et aux épaules.
  for (const h of [0.45, 1.25]) {
    rayon.set(new THREE.Vector3(pos.x, pieds + h, pos.z), direction);
    rayon.far = distance + EPAISSEUR;
    if (rayon.intersectObjects(obstacles, false).length) return true;
  }
  return false;
}

function essayer(dx, dz) {
  const d = Math.hypot(dx, dz);
  if (d < 1e-6) return false;
  if (bloque(new THREE.Vector3(dx / d, 0, dz / d), d)) return false;
  const sol = solSous(pos.x + dx, pos.z + dz, pieds);
  if (sol < EAU) return false;                        // la mer : on n'y va pas plus loin
  if (sol > pieds + MARCHE) return false;             // trop haut d'un coup : un mur
  pos.x += dx;
  pos.z += dz;
  return true;
}

function sauter() {
  if (auSol) { vy = SAUT; auSol = false; }
}

function avancer(dt) {
  const devant = new THREE.Vector3();
  camera.getWorldDirection(devant);
  devant.y = 0;
  devant.normalize();
  const droite = new THREE.Vector3().crossVectors(devant, camera.up).normalize();
  const pas = new THREE.Vector3();
  if (appui.avant) pas.add(devant);
  if (appui.arriere) pas.sub(devant);
  if (appui.droite) pas.add(droite);
  if (appui.gauche) pas.sub(droite);
  if (pas.lengthSq() > 0) {
    pas.normalize().multiplyScalar(VITESSE * (court ? COURSE : 1) * dt);
    // Contre un obstacle, on glisse le long : on essaie chaque direction seule.
    if (!essayer(pas.x, pas.z) && !essayer(pas.x, 0)) essayer(0, pas.z);
  }
  const sol = solSous(pos.x, pos.z, pieds);
  if (auSol && vy <= 0 && sol > pieds - MARCHE) {
    pieds = sol;                                       // on suit le terrain, sans sautiller
  } else {
    vy -= GRAVITE * dt;
    pieds += vy * dt;
    auSol = false;
    if (pieds <= sol) { pieds = sol; vy = 0; auSol = true; }
  }
  if (pieds < -10) placerAuDepart();
}

function placerAuDepart() {
  const p = depart ? depart.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 2, 0);
  pos.set(p.x, 0, p.z);
  pieds = Math.max(p.y, solSous(p.x, p.z, p.y));
  vy = 0;
  auSol = true;
  camera.position.set(pos.x, pieds + YEUX, pos.z);
  // Face à la montée : on regarde vers le sommet.
  const sommet = stations.length ? stations[stations.length - 1].userData.place : new THREE.Vector3();
  camera.lookAt(sommet.x, pieds + YEUX + 2, sommet.z);
}

// ---- La station la plus proche, nommée en bas de l'écran -----------------------------------------
let proche = null;
function regarderAutour() {
  let meilleure = null;
  let plusPres = PRES;
  for (const station of stations) {
    const p = station.userData.place;
    const d = Math.hypot(p.x - pos.x, p.z - pos.z);
    if (d < plusPres) { plusPres = d; meilleure = station; }
  }
  if (meilleure === proche) return;
  proche = meilleure;
  if (!proche) { panneau.classList.remove('visible'); return; }
  const { numero, titre, evoque, niveau } = proche.userData;
  panneau.querySelector('.titre').replaceChildren(
    Object.assign(document.createElement('span'), { className: 'numero', textContent: `${numero} · ` }),
    document.createTextNode(titre),
  );
  panneau.querySelector('.evoque').textContent = evoque;
  panneau.querySelector('.niveau').textContent = niveau;
  panneau.classList.add('visible');
}

// ---- La boucle ------------------------------------------------------------------------------------
const minuterie = new THREE.Timer();
rendu.setAnimationLoop((instant) => {
  minuterie.update(instant);
  // Une image lente (une vieille machine) est découpée en petits pas : on marche à la même
  // vitesse partout, et l'on ne traverse pas un mur d'un seul bond.
  const dt = Math.min(minuterie.getDelta(), 0.25);
  if (pret && actif()) {
    const pas = Math.max(1, Math.ceil(dt / 0.034));
    for (let i = 0; i < pas; i++) avancer(dt / pas);
    camera.position.set(pos.x, pieds + YEUX, pos.z);
    regarderAutour();
  }
  ciel.position.copy(camera.position);
  rendu.render(scene, camera);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  rendu.setSize(window.innerWidth, window.innerHeight);
});

// Pour les essais automatiques (?essai) : où est le promeneur, et le poser où l'on veut.
if (essai) {
  window.ile = {
    pret: () => pret,
    etat: () => ({ x: pos.x, z: pos.z, pieds, auSol, station: proche ? proche.userData.numero : null }),
    stations: () => stations.map((s) => ({ numero: s.userData.numero, titre: s.userData.titre, ...s.userData.place })),
    poser: (x, z, regardX, regardZ) => {
      pos.set(x, 0, z);
      pieds = solSous(x, z, 40);
      vy = 0;
      auSol = true;
      camera.position.set(x, pieds + YEUX, z);
      camera.lookAt(regardX, pieds + YEUX, regardZ);
    },
    regarder: (x, y, z) => camera.lookAt(x, y, z),
    depart: placerAuDepart,
  };
}
