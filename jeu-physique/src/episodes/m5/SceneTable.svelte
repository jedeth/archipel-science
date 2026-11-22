<!--
  ÉPISODE M5 — ÉTAPE 5 : « MANIPULATION » — REMPLIR LA TABLE
  ==========================================================
  LIGNE-MESURE.md, 7.1, étape 5 : « le joueur ouvre l'angle de 7,5° en 7,5° et lit la corde.
  L'application remplit la table. Conséquence du pari "oui" : à 120°, la corde vaut 5954,8
  et non 2 × 3438 = 6876. Le graphique de la corde en fonction de l'angle se courbe. »

  La scène a deux temps :
    1. "relever" : le joueur ouvre l'angle et relève la corde de trois angles, chacun double
       du précédent : 30°, 60°, 120°. À côté de chaque corde, la table écrit ce que vaudrait
       le double de la corde de l'angle moitié. C'EST LA CONSÉQUENCE MONTRÉE : les deux
       nombres ne sont pas les mêmes ;
    2. "table"   : l'application remplit les vingt-quatre lignes, et place les cordes sur
       un graphique. Les points ne sont pas alignés avec zéro : ils se courbent.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt ouvre l'angle.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cercle from "./Cercle.svelte";
  import { corde, tableDesCordes } from "../../lib/cordes.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { RAYON, PAS_DE_LA_TABLE, ANGLES_A_RELEVER, RAPPEL_DU_PARI, ADMIS_DE_LA_TABLE, creerRayon, creerAngle, creerCorde } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari).
  // auContinuer : appelée à la fin de la scène.
  let { carnet, auContinuer } = $props();

  let phase = $state("relever");                 // "relever" ou "table"

  // ---- "relever" -----------------------------------------------------------------------------
  let angle = $state(PAS_DE_LA_TABLE);           // l'angle au centre, en degrés
  // Les angles déjà relevés, rangés du plus petit au plus grand.
  // $state.raw : on remplace la liste entière à chaque ajout.
  let releves = $state.raw([]);

  const rayon = creerRayon();
  let valeurDeLAngle = $derived(creerAngle(angle));
  let valeurDeLaCorde = $derived(creerCorde(valeurDeLAngle, rayon));

  // Les trois angles demandés sont-ils relevés ? "every" : la condition est-elle vraie pour tous ?
  let toutReleve = $derived(ANGLES_A_RELEVER.every((demande) => releves.includes(demande)));
  // Le prochain angle à relever, ou null s'il n'en reste pas. "find" rend le premier qui convient.
  let prochain = $derived(ANGLES_A_RELEVER.find((demande) => !releves.includes(demande)) ?? null);

  function regler(degres) {
    angle = Math.min(180, Math.max(PAS_DE_LA_TABLE, degres));
  }

  // Ajoute l'angle en cours à la table, et la garde rangée.
  function relever() {
    if (releves.includes(angle)) { return; }
    // "sort" range la liste ; (a, b) => a - b dit : du plus petit au plus grand.
    releves = [...releves, angle].sort((a, b) => a - b);
  }

  // Écrit une corde avec un chiffre après la virgule, et une espace entre les milliers.
  function ecrire(nombre) {
    // « \u202f » est une espace fine qui ne se coupe pas en fin de ligne : 5 954,8.
    return formaterNombre(nombre, 1).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  }
  function ecrireAngle(degres) {
    return String(degres).replace(".", ",") + "°";
  }

  // ---- "table" -------------------------------------------------------------------------------
  // La table entière : vingt-quatre lignes, de 7,5° à 180°.
  const TABLE = tableDesCordes(RAYON, PAS_DE_LA_TABLE);

  // Le graphique : sa taille, et la place laissée aux axes.
  const G_LARGEUR = 320;
  const G_HAUTEUR = 190;
  const G_GAUCHE = 44;
  const G_BAS = 26;
  const Y_MAX = 7000;
  // On laisse 24 unités à droite, pour que le chiffre « 180° » ne soit pas coupé.
  function gx(degres) { return G_GAUCHE + (degres / 180) * (G_LARGEUR - G_GAUCHE - 24); }
  function gy(valeur) { return G_HAUTEUR - G_BAS - (valeur / Y_MAX) * (G_HAUTEUR - G_BAS - 10); }
  // Le trait gris : la droite qui part de zéro et passe par le premier point. Si la corde
  // doublait avec l'angle, tous les points seraient dessus. Elle sort du graphique par le
  // haut : on calcule l'angle où elle atteint le haut de l'axe.
  const PENTE = TABLE[0].corde / TABLE[0].angle;
  const ANGLE_AU_PLAFOND = Y_MAX / PENTE;
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "relever"}
      Ouvre l'angle, puis touche « Relever cette corde ».
      <strong>Relève les cordes de 30°, de 60° et de 120° : chaque angle est le double du précédent.</strong>
    {:else}
      L'application a rempli toute la table, de 7,5° en 7,5°. Sur le graphique, le trait gris
      part de zéro et passe par le premier point.
      <strong>Les cordes restent-elles sur ce trait ?</strong>
    {/if}
  </div>

  {#if phase === "relever"}
    <Cercle {angle} pas={PAS_DE_LA_TABLE} min={PAS_DE_LA_TABLE} auTourner={regler}
            description="Un cercle, deux rayons qui font un angle de {ecrireAngle(angle)}, et la corde qui joint leurs bouts." />

    <div class="ecran-panneau">
      <div class="boutons">
        <button class="bouton-secondaire" disabled={angle <= PAS_DE_LA_TABLE} onclick={() => regler(angle - PAS_DE_LA_TABLE)}>Fermer de 7,5°</button>
        <button class="bouton-secondaire" disabled={angle >= 180} onclick={() => regler(angle + PAS_DE_LA_TABLE)}>Ouvrir de 7,5°</button>
      </div>
      <div class="valeurs">
        <ValeurAffichee valeur={valeurDeLAngle} />
        <ValeurAffichee valeur={valeurDeLaCorde} />
      </div>
      <button class="bouton-principal" disabled={releves.includes(angle)} onclick={relever}>Relever cette corde</button>

      <!-- La table du joueur : une ligne par corde relevée. -->
      {#if releves.length > 0}
        <table class="table" aria-live="polite">
          <thead><tr><th>angle</th><th>corde</th><th>le double de la corde de l'angle moitié</th></tr></thead>
          <tbody>
            {#each releves as releve (releve)}
              <tr>
                <td>{ecrireAngle(releve)}</td>
                <td>{ecrire(corde(releve, RAYON))}</td>
                <!-- La troisième colonne n'est remplie que si l'angle moitié est lui aussi relevé. -->
                <td class="double">{releves.includes(releve / 2) ? ecrire(2 * corde(releve / 2, RAYON)) : ""}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}

      {#if !toutReleve}
        <p class="ecran-note">Prochaine corde à relever : celle de {prochain}°.</p>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          De 30° à 60°, la corde passe de {ecrire(corde(30, RAYON))} à {ecrire(corde(60, RAYON))} : un peu moins que le double.
          De 60° à 120°, elle passe à {ecrire(corde(120, RAYON))} : bien moins que le double, {ecrire(2 * corde(60, RAYON))}.
          {RAPPEL_DU_PARI[carnet.pari.id]}
        </p>
        <button class="bouton-principal" onclick={() => { phase = "table"; }}>Remplir toute la table</button>
      {/if}
    </div>

  {:else}
    <svg viewBox="0 0 {G_LARGEUR} {G_HAUTEUR}" class="dessin" role="img"
         aria-label="Graphique : la corde en face de l'angle, de 0 à 180 degrés. Les points montent de moins en moins vite et s'écartent de plus en plus du trait droit.">
      <!-- Les deux axes et leurs noms. -->
      <line x1={gx(0)} y1={gy(0)} x2={gx(180)} y2={gy(0)} class="axe" />
      <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(Y_MAX)} class="axe" />
      <text x={gx(180) + 18} y={gy(0) - 7} class="nom fin">angle</text>
      <text x={gx(0) + 6} y={gy(Y_MAX) + 6} class="nom">corde</text>
      <!-- Les chiffres des axes. -->
      {#each [60, 120, 180] as degres (degres)}
        <line x1={gx(degres)} y1={gy(0)} x2={gx(degres)} y2={gy(0) + 5} class="axe" />
        <text x={gx(degres)} y={gy(0) + 17} class="chiffre milieu">{degres}°</text>
      {/each}
      {#each [3438, 6876] as valeur (valeur)}
        <line x1={gx(0) - 5} y1={gy(valeur)} x2={gx(0)} y2={gy(valeur)} class="axe" />
        <text x={gx(0) - 8} y={gy(valeur) + 4} class="chiffre fin">{valeur}</text>
      {/each}
      <!-- Le trait gris : là où seraient les points si la corde doublait avec l'angle. -->
      <line x1={gx(0)} y1={gy(0)} x2={gx(ANGLE_AU_PLAFOND)} y2={gy(Y_MAX)} class="reference" />
      <!-- Les vingt-quatre cordes de la table. -->
      {#each TABLE as ligne (ligne.angle)}
        <circle cx={gx(ligne.angle)} cy={gy(ligne.corde)} r="3.5" class="point" />
      {/each}
    </svg>

    <div class="ecran-panneau">
      <p class="ecran-encadre" aria-live="polite">
        Non : dès les premiers angles, les points passent sous le trait, et ils s'en écartent
        de plus en plus. Le graphique se courbe. On ne peut donc pas trouver une corde par
        une simple proportion : il faut la table.
      </p>
      <!-- La table entière, repliée : on l'ouvre en touchant son titre. -->
      <details class="entiere">
        <summary>Voir les vingt-quatre lignes de la table</summary>
        <table class="table">
          <thead><tr><th>angle</th><th>corde</th></tr></thead>
          <tbody>
            {#each TABLE as ligne (ligne.angle)}
              <tr><td>{ecrireAngle(ligne.angle)}</td><td>{ecrire(ligne.corde)}</td></tr>
            {/each}
          </tbody>
        </table>
      </details>
      <Admis phrases={ADMIS_DE_LA_TABLE} />
      <button class="bouton-principal" onclick={auContinuer}>Couper la corde en deux</button>
    </div>
  {/if}
</div>

<style>
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }

  .table { align-self: center; border-collapse: collapse; font-size: 14px; }
  .table th { padding: 3px 8px; font-weight: 700; color: var(--encre-douce); font-size: 12px; max-width: 130px; }
  .table td { padding: 3px 8px; text-align: right; }
  /* Le double de la corde de l'angle moitié : en rouge, pour le comparer à la corde. */
  .table td.double { color: var(--repere); font-weight: 700; }

  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  .axe { stroke: var(--encre); stroke-width: 1.5; }
  .reference { stroke: #9aa0aa; stroke-width: 2; stroke-dasharray: 6 4; }
  .point { fill: var(--calculee); }
  .chiffre { font-size: 11px; fill: var(--encre); }
  .nom { font-size: 12px; font-weight: 700; fill: var(--encre); }
  /* text-anchor : où le texte s'accroche au point donné (par sa fin, ou par son milieu). */
  .fin { text-anchor: end; }
  .milieu { text-anchor: middle; }

  .entiere { align-self: stretch; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 14px; }
  .entiere summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
</style>
