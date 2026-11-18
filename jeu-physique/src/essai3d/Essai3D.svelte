<!--
  ESSAI 3D — JOUR 1
  =================
  Écran d'essai, à l'image de celui qui avait servi à vérifier Giac. Il ne fait pas partie
  de l'épisode. Son but : lever le risque technique de la ligne « chimie par les modèles
  moléculaires » AVANT d'écrire le moindre épisode.

  CE QU'IL FAUT REGARDER SUR LE TÉLÉPHONE (voir JOUR-1-ESSAI-3D.md) :
    1. la molécule s'affiche-t-elle, hors ligne ?
    2. tourne-t-elle bien sous le doigt ?
    3. les pastilles bleues se touchent-elles sans viser ?
    4. la forme en 3D se lit-elle, surtout pour le méthane ?
    5. combien d'images par seconde ?

  L'écran relève lui-même trois mesures : le temps du premier dessin, le nombre d'images
  par seconde, et le compte des touchers réussis ou tombés à côté.
-->
<script>
  import Molecule3D from "../composants/Molecule3D.svelte";
  import Choix from "../composants/Choix.svelte";
  import { ELEMENTS, estComplete } from "../lib/molecules.js";

  // auRetour : la fonction à appeler pour revenir à l'épisode.
  let { auRetour = null } = $props();

  // Les deux molécules de l'essai. L'eau n'a que deux trous, dans un plan ; le méthane
  // en a quatre, dans l'espace : c'est lui qui met la lecture de la 3D à l'épreuve.
  const MOLECULES = [
    { id: "O", texte: "Eau", nom: "eau", formule: "H₂O", atome: "d'oxygène" },
    { id: "C", texte: "Méthane", nom: "méthane", formule: "CH₄", atome: "de carbone" }
  ];

  // ---- L'état -------------------------------------------------------------------
  let choisie = $state(MOLECULES[0]);            // la molécule en construction
  let occupes = $state([false, false]);          // un vrai / faux par trou de l'atome central
  let reussis = $state(0);                       // touchers qui ont atteint un trou
  let manques = $state(0);                       // touchers brefs tombés à côté
  let imagesParSeconde = $state(null);
  let premierDessinEnMs = $state(null);
  let webgl = $state("");

  // ---- Ce qui se déduit de l'état -------------------------------------------------
  let complete = $derived(estComplete(occupes));
  // filter garde les cases qui valent false ; length les compte.
  let trousLibres = $derived(occupes.filter((occupe) => !occupe).length);

  // ---- Les actions ----------------------------------------------------------------

  // Remet des trous vides pour la molécule choisie.
  // Array(n).fill(false) fabrique une liste de n cases contenant false.
  function vider() {
    occupes = Array(ELEMENTS[choisie.id].trous).fill(false);
  }

  function choisirMolecule(molecule) {
    choisie = molecule;
    vider();
  }

  // Le joueur a touché un trou libre : on y accroche un hydrogène.
  function accrocher(numero) {
    occupes[numero] = true;
    reussis = reussis + 1;
  }

  // Le composant 3D transmet ses mesures, une ou deux à la fois.
  function noterLesMesures(mesures) {
    if (mesures.imagesParSeconde !== undefined) { imagesParSeconde = mesures.imagesParSeconde; }
    if (mesures.premierDessinEnMs !== undefined) { premierDessinEnMs = mesures.premierDessinEnMs; }
    if (mesures.webgl !== undefined) { webgl = mesures.webgl; }
  }
</script>

<div class="ecran">
  <p class="ecran-consigne">
    <strong>Essai 3D, jour 1.</strong> Fais tourner la molécule avec un doigt. Touche une
    pastille bleue : c'est un trou libre, un hydrogène viendra s'y accrocher.
  </p>

  <Choix reponses={MOLECULES} choisie={choisie} auChoisir={choisirMolecule} />

  <!-- La molécule. {#key …} détruit puis recrée le composant quand on change de molécule :
       la vue repart ainsi de face. -->
  <div class="scene-3d">
    {#key choisie.id}
      <Molecule3D centre={choisie.id} occupes={occupes}
                  auToucherUnTrou={accrocher}
                  auToucherAVide={() => { manques = manques + 1; }}
                  auMesurer={noterLesMesures} />
    {/key}
  </div>

  <p class="etat" aria-live="polite">
    {#if complete}
      Molécule complète : {choisie.nom}, {choisie.formule}.
    {:else}
      {trousLibres} {trousLibres > 1 ? "trous libres" : "trou libre"} sur l'atome {choisie.atome}.
    {/if}
  </p>

  <!-- Les mesures de l'essai, à recopier dans JOUR-1-ESSAI-3D.md. -->
  <table class="mesures">
    <tbody>
      <tr><th>Premier dessin</th><td>{premierDessinEnMs === null ? "…" : premierDessinEnMs + " ms"}</td></tr>
      <tr><th>Images par seconde</th><td>{imagesParSeconde === null ? "…" : imagesParSeconde}</td></tr>
      <tr><th>Touchers réussis</th><td>{reussis}</td></tr>
      <tr><th>Touchers à côté</th><td>{manques}</td></tr>
      <tr><th>WebGL</th><td>{webgl === "" ? "…" : webgl}</td></tr>
    </tbody>
  </table>

  <div class="ecran-panneau">
    <button class="bouton-secondaire" onclick={vider}>Recommencer la molécule</button>
    {#if auRetour !== null}
      <button class="bouton-secondaire" onclick={auRetour}>Revenir à l'épisode</button>
    {/if}
  </div>
</div>

<style>
  /* La boîte du dessin 3D : toute la largeur, une hauteur fixe. */
  .scene-3d {
    height: 330px;
    margin: 10px 0 6px 0;
    border: 1px solid var(--trait);
    border-radius: 12px;
    overflow: hidden;           /* les coins arrondis coupent le dessin */
  }

  .etat {
    min-height: 24px;
    margin: 0 0 8px 0;
    text-align: center;
    font-weight: 600;
  }

  .mesures {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .mesures th {
    padding: 2px 8px 2px 0;
    font-weight: 400;
    color: var(--encre-douce);
    text-align: left;
  }

  .mesures td {
    padding: 2px 0;
    font-weight: 600;
    text-align: right;
  }
</style>
