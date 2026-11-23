<!--
  STATION A1 — ÉTAPE 6 : « LA PAGE »
  ==================================
  Le cœur de la station : quatre scènes de calcul, dont les lignes restent sur la page.

    Scène 1 — la vitesse entre deux images (un geste à la main) ;
    Scène 2 — le changement de vitesse, comparé à la force du ressort ;
    Scène 3 — la règle qui donne l'image suivante, puis le TÉMOIN : la règle est
              « branchée » sur le film, et une silhouette montre où elle place la masse ;
    Scène 4 — ce que devient une différence quand le pas rétrécit, avec Giac.

  Un geste à la main est une question du composant Question : une mauvaise réponse n'est
  pas punie, son commentaire dit ce qu'elle entraînerait.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1, étape 6.
-->
<script>
  import Question from "../../composants/Question.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Defilement from "./Defilement.svelte";
  import Page from "./Page.svelte";
  import Annonce from "./Annonce.svelte";
  import { ecrire } from "./donnees.js";
  import {
    FILM, REGLE, LECTURES,
    VITESSE_0_1, VITESSE_1_2, CHANGEMENT, FORCE_A_L_IMAGE_1, MASSE_FOIS_CHANGEMENT,
    QUESTION_VITESSE, QUESTION_CHANGEMENT, QUESTION_REGLE,
    ANNONCE_DIFFERENCE, ANNONCE_LIMITE, RAPPEL_DU_PARI
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    pari = null,              // l'identifiant du pari fait à l'étape 4 ("oui", "presque", "non"), ou null
    auContinuer = () => {}    // appelée à la fin de la scène 4
  } = $props();

  // Où on en est : la scène (1 à 4), et ce qui est déjà trouvé dans la scène en cours.
  let scene = $state(1);
  let trouve = $state(false);          // le geste de la scène est-il fait ?
  let image = $state(0);               // scène 3 : l'image affichée quand la règle est branchée
  let branchee = $state(false);        // scène 3 : la règle est-elle branchée sur le film ?
  let limiteDemandee = $state(false);  // scène 4 : la première annonce est-elle passée ?
  let limiteRendue = $state(false);    // scène 4 : Giac a-t-il répondu à la seconde ?

  // Les images où l'on compare la règle au film, dans le tableau de la scène 3.
  const IMAGES_COMPAREES = [2, 3, 5, 10, 20];

  // Passe à la scène suivante, et remet à zéro ce qui appartient à une scène.
  function sceneSuivante() {
    scene = scene + 1;
    trouve = false;
    window.scrollTo(0, 0);
  }

  // ---- Ce que chaque geste écrit sur la page -----------------------------------
  function vitesseTrouvee() {
    trouve = true;
    page.ajouter({ cle: "vitesse-0-1", origine: "toi",
      texte: "Vitesse de l'image 0 à l'image 1 : (4,75 − 5,00) ÷ 0,05 = " + ecrire(VITESSE_0_1, 1) + " cm/s" });
    page.ajouter({ cle: "vitesse-1-2", origine: "calculee",
      texte: "De la même façon, de l'image 1 à l'image 2 : (4,03 − 4,75) ÷ 0,05 = " + ecrire(VITESSE_1_2, 1) + " cm/s" });
  }
  function changementTrouve() {
    trouve = true;
    page.ajouter({ cle: "changement", origine: "toi",
      texte: "Changement de vitesse : (−14,4 − (−5,0)) ÷ 0,05 = " + ecrire(CHANGEMENT, 0) + " cm/s en une seconde" });
    page.ajouter({ cle: "loi", origine: "admise",
      texte: "Loi du mouvement : masse × changement de vitesse en une seconde = force" });
  }
  function regleTrouvee() {
    trouve = true;
    page.ajouter({ cle: "regle", origine: "toi",
      texte: "La règle : image suivante = 1,9 × image − image d'avant. Image 2 : 1,9 × 4,75 − 5,00 = 4,025 cm" });
  }
</script>

<div class="ecran">
  {#if scene === 1}
    <div class="ecran-consigne">
      <strong>Scène 1 — la vitesse.</strong> Entre deux images, la masse a changé de place.
      Une vitesse, c'est ce changement divisé par la durée.
    </div>
    <div class="ecran-panneau">
      <Question question={QUESTION_VITESSE} auJuste={vitesseTrouvee} />
      {#if trouve}
        <button class="bouton-principal" onclick={sceneSuivante}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 2}
    <div class="ecran-consigne">
      <strong>Scène 2 — le changement de vitesse.</strong> La vitesse elle-même change d'un
      intervalle au suivant. On refait le même geste, une différence divisée par une durée,
      sur les vitesses.
    </div>
    <div class="ecran-panneau">
      <Question question={QUESTION_CHANGEMENT} auJuste={changementTrouve} />
      {#if trouve}
        <div class="ecran-encadre" aria-live="polite">
          <p>Compare avec le ressort, à l'image 1 :</p>
          <p>le ressort tire 4 N/m × 0,0475 m = <strong>{ecrire(FORCE_A_L_IMAGE_1, 2)} N</strong> ;</p>
          <p>la masse fois le changement de vitesse : 0,1 kg × 1,88 m/s² = <strong>{ecrire(MASSE_FOIS_CHANGEMENT, 3)} N</strong>.</p>
          <p>Les deux nombres s'accordent à 1 % près. C'est la loi du mouvement, qu'on admet ici.</p>
        </div>
        <button class="bouton-principal" onclick={sceneSuivante}>Scène suivante</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else if scene === 3}
    <div class="ecran-consigne">
      <strong>Scène 3 — la règle.</strong> On écrit la loi du mouvement avec trois images qui
      se suivent, séparées par la durée <em>h</em>. Il en sort une règle qui donne l'image
      suivante.
    </div>

    {#if branchee}
      <!-- La règle est branchée : le témoin (en pointillés) suit la règle, la masse suit le film. -->
      <Defilement images={FILM} temoins={REGLE} bind:image />
    {/if}

    <div class="ecran-panneau">
      {#if !branchee}
        <Formule bloc latex={"x_{n+1} = 2\\,x_n - x_{n-1} - \\dfrac{k}{m}\\,h^2\\,x_n"} />
        <p class="ecran-note">Ici, (k ÷ m) × h² = 40 × 0,0025 = 0,1. La règle devient :
          image suivante = 1,9 × image − image d'avant.</p>
        <Question question={QUESTION_REGLE} auJuste={regleTrouvee} />
        {#if trouve}
          <button class="bouton-principal" onclick={() => { branchee = true; window.scrollTo(0, 0); }}>Brancher la règle sur le film</button>
        {/if}
      {:else}
        <p class="ecran-encadre" aria-live="polite">
          La silhouette en pointillés est le <strong>témoin</strong> : il suit la règle, en
          partant des images 0 et 1. La masse pleine suit le film. Fais défiler jusqu'à
          l'image 10, puis jusqu'à la dernière.
        </p>
        <!-- Le tableau de comparaison : la règle et le film, sur quelques images. -->
        <table class="ecran-carnet">
          <thead>
            <tr><th>Image</th><th>Règle (cm)</th><th>Film (cm)</th></tr>
          </thead>
          <tbody>
            {#each IMAGES_COMPAREES as n (n)}
              <tr>
                <td>{n}</td>
                <!-- La règle au millième, le film au centième : c'est la précision de chacun. -->
                <td>{ecrire(REGLE[n], 3)}</td>
                <td>{ecrire(LECTURES[n], 2)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
        {#if image >= 10}
          {#if pari !== null}
            <p class="ecran-encadre" aria-live="polite">{RAPPEL_DU_PARI[pari]}</p>
          {/if}
          <button class="bouton-principal" onclick={sceneSuivante}>Scène suivante</button>
        {/if}
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Scène 4 — quand le pas rétrécit.</strong> Une vitesse entre deux images dépend
      du pas. Que devient-elle si les images sont de plus en plus rapprochées ?
    </div>
    <div class="ecran-panneau">
      {#if !limiteDemandee}
        <Annonce annonce={ANNONCE_DIFFERENCE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { limiteDemandee = true; }} />
      {:else if !limiteRendue}
        <Annonce annonce={ANNONCE_LIMITE} auResultat={(ligne) => page.ajouter(ligne)}
                 auContinuer={() => { limiteRendue = true; }} />
      {:else}
        <p class="ecran-encadre" aria-live="polite">
          Tant que <em>h</em> n'est pas nul, la différence divisée par la durée vaut
          <em>h</em> + 2<em>t</em>. Quand <em>h</em> devient aussi petit qu'on veut, il reste
          2<em>t</em> : un nombre attaché à l'instant <em>t</em> lui-même, et non plus à deux
          images.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Passer à l'épreuve</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>
  {/if}
</div>

<style>
  .ecran-encadre p {
    margin: 2px 0;
  }
</style>
