<!--
  ÉPISODE M6 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  LIGNE-MESURE.md, 8.2, étape 1 : « Berlin, octobre 1746. Euler lit le mémoire d'un jeune
  Parisien sur une corde qui vibre. Deux ans plus tard, il écrit dans son Introductio
  (1748) [sa définition de la fonction]. Question : "Une corde pincée prend une forme
  dessinée à la main. Existe-t-il une formule pour n'importe quel dessin ?" »

  Le joueur tire un point d'une corde, du doigt : il lui donne une forme « dessinée à la
  main ». Puis il donne un premier avis sur la question, qui n'est pas jugé : la réponse est
  sur la carte souvenir.

  L'idée d'Euler est dite avec nos mots, sans guillemets : ce n'est pas une citation.
  Le mot « fonction » est prononcé ici, parce qu'il est dans la bouche d'Euler ; il ne sera
  expliqué qu'à la trouvaille.

  PRÉCAUTION : pendant que le doigt tire la corde, rien ne change de hauteur au-dessus du
  dessin.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { pointDuDoigt } from "../m1/dessin.js";
  import { LIEU, DATE, IDEE_D_EULER } from "./histoire.js";
  import { REPONSES_DE_L_ACCROCHE, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Le dessin : une corde entre deux clous, et le point que le doigt tire ----------------
  const LARGEUR = 340;
  const HAUTEUR = 150;
  const GAUCHE = { x: 30, y: 75 };
  const DROITE = { x: 310, y: 75 };
  // Le point tiré. Au départ, la corde est droite. $state.raw : on remplace le point entier.
  let tire = $state.raw({ x: 170, y: 75 });
  let dessin = $state(null);            // la balise <svg>, remplie par bind:this
  let tenu = $state(false);             // le doigt tient-il la corde ?
  let aTire = $state(false);            // le joueur a-t-il déjà tiré la corde ?
  let avis = $state(null);              // son premier avis sur la question, ou null

  function poser(evenement) {
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);       // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }
  // Le doigt bouge : le point tiré le suit, sans sortir du dessin ni dépasser les clous.
  function bouger(evenement) {
    if (!tenu) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    tire = {
      x: Math.min(DROITE.x - 20, Math.max(GAUCHE.x + 20, doigt.x)),
      y: Math.min(HAUTEUR - 14, Math.max(14, doigt.y))
    };
    // La corde compte comme « tirée » dès qu'elle s'écarte assez de la ligne droite.
    if (Math.abs(tire.y - GAUCHE.y) > 12) { aTire = true; }
  }
  function lacher() { tenu = false; }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Leonhard Euler écrit à un jeune savant de Paris, d'Alembert. Sa lettre parle d'une corde
    qui vibre : quand on la pince, quelle forme prend-elle, et comment bouge-t-elle ensuite ?
  </p>

  <!-- La corde à tirer. touch-action: none (dans le style) : le doigt ne fait pas défiler la page. -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img"
       aria-label="Une corde tendue entre deux clous. Un point de la corde peut être tiré vers le haut ou vers le bas."
       onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
    <line x1={GAUCHE.x} y1={GAUCHE.y} x2={DROITE.x} y2={DROITE.y} class="repos" />
    <polyline points="{GAUCHE.x},{GAUCHE.y} {tire.x},{tire.y} {DROITE.x},{DROITE.y}" class="corde" />
    <circle cx={GAUCHE.x} cy={GAUCHE.y} r="5" class="clou" />
    <circle cx={DROITE.x} cy={DROITE.y} r="5" class="clou" />
    <circle cx={tire.x} cy={tire.y} r="20" class="halo" />
    <circle cx={tire.x} cy={tire.y} r="9" class="doigt" />
  </svg>
  <p class="ecran-note">Tire la corde du doigt, où tu veux : donne-lui une forme.</p>

  {#if aTire}
    <p>
      Tu viens de dessiner une forme à la main. Deux ans plus tard, en 1748, Euler écrit
      dans un livre que {IDEE_D_EULER}.
    </p>
    <p class="question">Existe-t-il une formule pour n'importe quel dessin de la corde ?</p>
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
      {#if avis !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          Ton avis est noté. La réponse est à la fin de l'épisode. D'abord, il faut écouter
          une corde, et la mesurer.
        </p>
        <Admis phrases={ADMIS_DE_L_ACCROCHE} />
        <button class="bouton-principal" onclick={auContinuer}>Écouter une corde</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }

  .dessin { display: block; width: 100%; height: auto; background: #ffffff; border-radius: 12px; touch-action: none; user-select: none; -webkit-user-select: none; }
  .repos { stroke: #c9c4b8; stroke-width: 1.5; stroke-dasharray: 5 5; }
  .corde { fill: none; stroke: var(--encre); stroke-width: 2.5; stroke-linejoin: round; }
  .clou { fill: var(--encre); }
  .halo { fill: rgba(198, 40, 40, 0.16); }
  .doigt { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
</style>
