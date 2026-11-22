<!--
  ÉPISODE M4 — MANIPULATION, TROISIÈME TEMPS : « REDRESSER LA COURBE »
  ====================================================================
  LIGNE-MESURE.md, 6.1, étape 5 : « Il redresse la courbe : y en fonction de x² donne une
  droite (le geste de O3a). »

  La scène a trois temps :
    1. "relever" : le joueur touche trois points de la courbe, qui tombent sur des
       croisements du quadrillage. Chaque point touché remplit une ligne du tableau ;
    2. "courbe"  : un graphique place la hauteur y en face de la distance x. Les points ne
       sont pas alignés avec zéro : y n'est pas proportionnel à x ;
    3. "droite"  : le joueur met x × x en bas, à la place de x. Les points s'alignent.

  « Redresser », c'est cela : changer ce qu'on met en bas du graphique, jusqu'à ce qu'une
  courbe devienne une droite. Une droite qui passe par zéro, c'est une proportion (épisode
  M2).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { hauteurDeLaCourbe } from "../../lib/coniques.js";
  import { PUNAISE, DEMI_LARGEUR, HAUT_DE_LA_REGLE, ABSCISSES_RELEVEES, QUESTION_DE_L_ALIGNEMENT, creerAbscisse, creerHauteurRelevee, creerCarre } from "./donnees.js";
  import { LARGEUR, HAUTEUR, px, py, TRAITS_VERTICAUX, TRAITS_HORIZONTAUX, morceauDeCourbe } from "./dessin.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // ---- Les trois points à relever ------------------------------------------------------------
  // Pour chacun : ses deux valeurs lues (x et y), et le carré de x, calculé.
  // "map" fabrique une liste nouvelle en transformant chaque élément ; « rang » est sa place (0, 1, 2).
  const POINTS = ABSCISSES_RELEVEES.map((x, rang) => {
    const abscisse = creerAbscisse(rang + 1, x);
    return {
      numero: rang + 1,
      x: abscisse,
      y: creerHauteurRelevee(rang + 1, hauteurDeLaCourbe(x, PUNAISE)),
      carre: creerCarre(abscisse)
    };
  });
  // La courbe entière, écrite une fois pour toutes pour une balise <polyline>.
  const COURBE = morceauDeCourbe(-DEMI_LARGEUR, DEMI_LARGEUR);

  // ---- Où en est le joueur -------------------------------------------------------------------
  let phase = $state("relever");             // "relever", "courbe" ou "droite"
  // Les numéros des points déjà touchés. $state.raw : la liste est remplacée à chaque ajout.
  let releves = $state.raw([]);
  // Phase "courbe" : les points sont-ils alignés avec zéro ? Le joueur répond oui ou non.
  const OUI_OU_NON = [
    { id: "oui", texte: "Oui" },
    { id: "non", texte: "Non" }
  ];
  let avis = $state(null);
  let avisJuste = $derived(avis !== null && avis.id === "non");
  // Phase "droite" : la question de l'alignement.
  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DE_L_ALIGNEMENT.bonne);
  let tousReleves = $derived(releves.length === POINTS.length);

  function relever(point) {
    if (!releves.includes(point.numero)) { releves = [...releves, point.numero]; }
  }

  // ---- Le graphique --------------------------------------------------------------------------
  // Sa taille, et la place laissée aux axes.
  const G_LARGEUR = 320;
  const G_HAUTEUR = 180;
  const G_GAUCHE = 36;                       // la place de l'axe vertical et de ses chiffres
  const G_BAS = 28;                          // la place de l'axe horizontal et de ses chiffres
  const Y_MAX = 10;                          // le haut de l'axe vertical, en carreaux
  // Le bout de l'axe horizontal dépend de ce qu'on met en bas : x (jusqu'à 7) ou x × x (jusqu'à 40).
  let xMax = $derived(phase === "droite" ? 40 : 7);
  // D'une valeur à une position dans le graphique.
  function gx(valeur) { return G_GAUCHE + (valeur / xMax) * (G_LARGEUR - G_GAUCHE - 12); }
  function gy(valeur) { return G_HAUTEUR - G_BAS - (valeur / Y_MAX) * (G_HAUTEUR - G_BAS - 10); }
  // Ce que vaut l'abscisse d'un point, selon ce qu'on met en bas.
  function enBas(point) { return phase === "droite" ? point.carre.nombre : point.x.nombre; }
  // La droite qui part de zéro et passe par le premier point, prolongée jusqu'au bout de
  // l'axe : si les autres points sont dessus, tout est aligné.
  let hauteurAuBout = $derived((POINTS[0].y.nombre / enBas(POINTS[0])) * xMax);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "relever"}
      Ta courbe passe par trois croisements du quadrillage, à droite.
      <strong>Touche ces trois points pour relever leur place.</strong>
    {:else if phase === "courbe"}
      En bas du graphique, la distance x à l'axe ; à gauche, la hauteur y. Le trait gris part
      de zéro et passe par le premier point.
      <strong>Les trois points sont-ils alignés avec zéro ?</strong>
    {:else}
      En bas, x × x a pris la place de x.
      <strong>{QUESTION_DE_L_ALIGNEMENT.demande}</strong>
    {/if}
  </div>

  {#if phase === "relever"}
    <svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="group" aria-label="La courbe tracée à la ficelle, sur son quadrillage, avec trois points à toucher.">
      {#each TRAITS_VERTICAUX as x (x)}
        <line x1={px(x)} y1={py(-PUNAISE)} x2={px(x)} y2={py(HAUT_DE_LA_REGLE)} class="quadrillage" />
      {/each}
      {#each TRAITS_HORIZONTAUX as y (y)}
        <line x1={px(-DEMI_LARGEUR)} y1={py(y)} x2={px(DEMI_LARGEUR)} y2={py(y)} class="quadrillage" />
      {/each}
      <!-- L'axe de la courbe (x = 0) et la ligne du creux (y = 0), d'où l'on compte x et y. -->
      <line x1={px(0)} y1={py(-PUNAISE)} x2={px(0)} y2={py(HAUT_DE_LA_REGLE)} class="axe" />
      <line x1={px(-DEMI_LARGEUR)} y1={py(0)} x2={px(DEMI_LARGEUR)} y2={py(0)} class="axe" />
      <polyline points={COURBE} class="courbe" />
      <circle cx={px(0)} cy={py(PUNAISE)} r="5" class="punaise" />

      <!-- Les trois points. Chacun est un bouton ; une fois touché, deux traits montrent x et y. -->
      {#each POINTS as point (point.numero)}
        {@const releve = releves.includes(point.numero)}
        {#if releve}
          <line x1={px(point.x.nombre)} y1={py(point.y.nombre)} x2={px(point.x.nombre)} y2={py(0)} class="rappel" />
          <line x1={px(point.x.nombre)} y1={py(point.y.nombre)} x2={px(0)} y2={py(point.y.nombre)} class="rappel" />
        {/if}
        <!-- Un grand rond invisible reçoit le doigt ; le petit rond se voit. -->
        <g role="button" tabindex="0" aria-label="Point {point.numero} de la courbe" aria-pressed={releve}
           onclick={() => relever(point)}
           onkeydown={(evenement) => { if (evenement.key === "Enter" || evenement.key === " ") { evenement.preventDefault(); relever(point); } }}>
          <circle cx={px(point.x.nombre)} cy={py(point.y.nombre)} r="22" class="zone" />
          <circle cx={px(point.x.nombre)} cy={py(point.y.nombre)} r="8" class="point" class:releve />
        </g>
      {/each}
    </svg>

  {:else}
    <svg viewBox="0 0 {G_LARGEUR} {G_HAUTEUR}" class="dessin graphique" role="img"
         aria-label={phase === "droite" ? "Graphique : la hauteur y en face de x fois x. Les trois points sont alignés avec zéro." : "Graphique : la hauteur y en face de la distance x. Les trois points ne sont pas alignés avec zéro."}>
      <!-- Les deux axes. -->
      <line x1={gx(0)} y1={gy(0)} x2={gx(xMax)} y2={gy(0)} class="trait-d-axe" />
      <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(Y_MAX)} class="trait-d-axe" />
      <!-- Le nom de l'axe du bas est écrit au-dessus de son bout, pour ne pas recouvrir les chiffres. -->
      <text x={gx(xMax) + 8} y={gy(0) - 7} class="nom-d-axe fin">{phase === "droite" ? "x × x" : "x"}</text>
      <text x={gx(0) - 6} y={gy(Y_MAX) + 4} class="nom-d-axe fin">y</text>
      <text x={gx(0) - 6} y={gy(0) + 14} class="chiffre fin">0</text>

      <!-- Le trait gris : de zéro au premier point, prolongé. -->
      <line x1={gx(0)} y1={gy(0)} x2={gx(xMax)} y2={gy(hauteurAuBout)} class="reference" />

      <!-- Les trois points, avec leurs chiffres sur les axes. -->
      {#each POINTS as point (point.numero)}
        <line x1={gx(enBas(point))} y1={gy(0)} x2={gx(enBas(point))} y2={gy(0) + 5} class="trait-d-axe" />
        <text x={gx(enBas(point))} y={gy(0) + 17} class="chiffre milieu">{enBas(point)}</text>
        <line x1={gx(0) - 5} y1={gy(point.y.nombre)} x2={gx(0)} y2={gy(point.y.nombre)} class="trait-d-axe" />
        <text x={gx(0) - 8} y={gy(point.y.nombre) + 4} class="chiffre fin">{point.y.nombre}</text>
        <circle cx={gx(enBas(point))} cy={gy(point.y.nombre)} r="6" class="point releve" />
      {/each}
    </svg>
  {/if}

  <div class="ecran-panneau">
    <!-- Le tableau des relevés : une ligne par point touché. -->
    <table class="releve">
      <thead>
        <tr><th>point</th><th>x</th>{#if phase === "droite"}<th>x × x</th>{/if}<th>y</th></tr>
      </thead>
      <tbody>
        {#each POINTS as point (point.numero)}
          <tr>
            <td>{point.numero}</td>
            {#if releves.includes(point.numero)}
              <td><ValeurAffichee valeur={point.x} avecSymbole={false} /></td>
              {#if phase === "droite"}<td><ValeurAffichee valeur={point.carre} avecSymbole={false} /></td>{/if}
              <td><ValeurAffichee valeur={point.y} avecSymbole={false} /></td>
            {:else}
              <td>?</td><td>?</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>

    {#if phase === "relever"}
      {#if tousReleves}
        <button class="bouton-principal" onclick={() => { phase = "courbe"; }}>Les placer sur un graphique</button>
      {/if}

    {:else if phase === "courbe"}
      <Choix reponses={OUI_OU_NON} choisie={avis} bloque={avisJuste} auChoisir={(choix) => { avis = choix; }} />
      {#if avis !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={!avisJuste} aria-live="polite">
          {#if avisJuste}
            Non, en effet : les deux autres points sont au-dessus du trait. Quand x double,
            de 2 à 4, y ne double pas : il passe de 1 à 4. La hauteur n'est pas
            proportionnelle à la distance.
          {:else}
            Regarde le trait gris : il passe par zéro et par le premier point. Les deux
            autres points sont au-dessus de lui.
          {/if}
        </p>
      {/if}
      {#if avisJuste}
        <button class="bouton-principal" onclick={() => { phase = "droite"; }}>Mettre x × x en bas</button>
      {/if}

    {:else}
      <Choix reponses={QUESTION_DE_L_ALIGNEMENT.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <p class="ecran-encadre">
          Tu viens de redresser une courbe : en changeant ce qu'on met en bas du graphique,
          elle est devenue une droite. Un carré se cachait dans la courbe.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  .quadrillage { stroke: #e3e0d6; stroke-width: 1; }
  .axe { stroke: var(--encre-douce); stroke-width: 1.5; }
  .courbe { fill: none; stroke: var(--calculee); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  .punaise { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .rappel { stroke: var(--lue); stroke-width: 1.5; stroke-dasharray: 4 3; }
  /* La zone invisible qui reçoit le doigt, plus grande que le point. */
  .zone { fill: transparent; }
  .point { fill: #ffffff; stroke: var(--action); stroke-width: 3; }
  .point.releve { fill: var(--lue); stroke: #ffffff; stroke-width: 2; }
  g[role="button"] { cursor: pointer; }
  g[role="button"]:focus { outline: none; }
  g[role="button"]:focus-visible .point { stroke-width: 5; }

  .trait-d-axe { stroke: var(--encre); stroke-width: 1.5; }
  .reference { stroke: #9aa0aa; stroke-width: 2; stroke-dasharray: 6 4; }
  .chiffre { font-size: 11px; fill: var(--encre); }
  .nom-d-axe { font-size: 13px; font-weight: 700; font-style: italic; fill: var(--encre); }
  /* text-anchor : où le texte s'accroche au point donné (par sa fin, ou par son milieu). */
  .fin { text-anchor: end; }
  .milieu { text-anchor: middle; }

  .releve { align-self: center; border-collapse: collapse; font-size: 14px; }
  .releve th { padding: 2px 10px; font-weight: 700; color: var(--encre-douce); }
  .releve td { padding: 3px 6px; text-align: center; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
