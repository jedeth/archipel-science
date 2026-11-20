<!--
  ÉPISODE 4 — ÉTAPE « ACCROCHE »
  ==============================
  Matrice d'un épisode, étape 1 : « une scène historique datée, qui pose une question ».
  CADRAGE.md : « Padoue, janvier 1610. Galilée voit des points aller et venir de part et
  d'autre de Jupiter : des cercles vus par la tranche. »

  Correction apportée par la source (le livre de 1610, histoire.js) : le 7 janvier, Galilée
  voit TROIS points ; le quatrième n'apparaît que le 13.

  Trois phases : la première nuit ; les nuits suivantes, que le joueur fait défiler, avec
  une frise qui garde la trace des nuits vues, comme les croquis du livre ; puis un PARI
  (« que font ces points ? »), noté sans commentaire : la trouvaille y répondra.
  Le nom de Galilée n'est pas donné ici (« découverte avant le nom »).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { NUITS, REPONSES_DE_L_ACCROCHE } from "./donnees.js";
  import { ANNEE } from "./histoire.js";

  let { auContinuer } = $props();

  let numero = $state(0);          // la nuit affichée
  let pari = $state(null);

  let nuit = $derived(NUITS[numero]);
  let derniere = $derived(numero === NUITS.length - 1);

  // Un point du dessin : l'écart à Jupiter (en diamètres de Jupiter) devient une abscisse.
  // Jupiter est au milieu (x = 150) ; un diamètre de Jupiter fait 22 points de dessin.
  function abscisse(ecart) {
    return 150 + ecart * 22;
  }
</script>

<div class="ecran accroche">
  <p class="date">Padoue, nuit du {nuit.date} {ANNEE}</p>

  {#if numero === 0}
    <p>
      Un professeur de mathématiques braque sur la planète Jupiter une lunette qu'il a
      construite lui-même. Près de la planète, il voit de petits points brillants, alignés.
    </p>
  {/if}

  <!-- Le ciel de la nuit : Jupiter au milieu, les points sur une ligne.
       « Ori. » (l'est) à gauche, « Occ. » (l'ouest) à droite, comme dans le livre. -->
  <svg viewBox="0 0 300 70" class="ciel" role="img" aria-label={"Jupiter et " + nuit.points.length + " petits points sur une ligne"}>
    <rect x="0" y="0" width="300" height="70" rx="8" class="nuit" />
    <text x="14" y="62" class="cote">Ori. (est)</text>
    <text x="286" y="62" class="cote droite">Occ. (ouest)</text>
    <circle cx="150" cy="32" r="9" class="jupiter" />
    {#each nuit.points as ecart, i (i)}
      <circle cx={abscisse(ecart)} cy="32" r="2.6" class="lune" />
    {/each}
  </svg>
  <p class="texte-nuit">{nuit.texte}</p>

  <!-- La frise des nuits déjà vues : de petits croquis, comme dans le livre. -->
  {#if numero > 0}
    <div class="frise" aria-label="Les nuits déjà vues">
      {#each NUITS.slice(0, numero + 1) as n (n.date)}
        <div class="croquis">
          <span class="jour">{n.date}</span>
          <svg viewBox="0 0 300 16" aria-hidden="true">
            <circle cx="150" cy="8" r="5" class="jupiter-petit" />
            {#each n.points as ecart, i (i)}
              <circle cx={abscisse(ecart)} cy="8" r="2" class="lune-petite" />
            {/each}
          </svg>
        </div>
      {/each}
    </div>
  {/if}

  <div class="ecran-panneau">
    {#if !derniere}
      <button class="bouton-principal" onclick={() => { numero = numero + 1; }}>Nuit suivante</button>
    {:else}
      <p class="question">
        Nuit après nuit, les points changent de place, mais ils restent sur la même ligne et
        ne s'éloignent jamais beaucoup de Jupiter. Que font-ils vraiment ?
      </p>
      <Choix reponses={REPONSES_DE_L_ACCROCHE} choisie={pari} bloque={pari !== null} enColonne
             auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <p class="ecran-note">Ton pari est noté. La réponse viendra à la fin de l'épisode.</p>
        <button class="bouton-principal" onclick={() => auContinuer({ pariDeLAccroche: pari })}>Voir le montage</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .accroche {
    padding: 4px 16px 24px 16px;
    font-size: 16px;
  }

  .date {
    margin: 8px 0;
    font-size: 19px;
    font-weight: 700;
  }

  .ciel {
    display: block;
    width: 100%;
    margin: 6px 0 4px 0;
  }

  .nuit       { fill: #121826; }
  .jupiter    { fill: #f1e3c4; }
  .lune       { fill: #ffffff; }
  .cote       { font-size: 8px; fill: #9aa6b4; }
  .cote.droite { text-anchor: end; }

  .texte-nuit {
    margin: 0 0 8px 0;
    font-size: 15px;
  }

  .frise {
    display: grid;
    gap: 2px;
    margin-bottom: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  .croquis {
    display: grid;
    grid-template-columns: 78px 1fr;
    align-items: center;
  }

  .jour {
    font-size: 12px;
    color: var(--encre-douce);
  }

  .croquis svg { width: 100%; height: 16px; }
  .jupiter-petit { fill: none; stroke: var(--encre); stroke-width: 1.4; }
  .lune-petite   { fill: var(--encre); }

  .question {
    margin: 0;
    font-weight: 600;
  }
</style>
