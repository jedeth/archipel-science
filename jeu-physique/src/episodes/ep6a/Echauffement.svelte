<!--
  ÉPISODE 6a — ÉTAPE « ÉCHAUFFEMENT »
  ===================================
  EPISODE-6-PENDULE.md : (1) masse et raideur doublées : la période change-t-elle ? (sème
  l'idée) ; (2) une bille lourde et une légère lâchées ensemble, sans air ; (3) le pendule
  de l'épisode 2 lâché à 60°.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  let { auContinuer } = $props();

  const QUESTIONS = [
    {
      situation: "Une masse oscille au bout d'un ressort, avec la période T = 2π √(m/k). On double à la fois la masse et la raideur.",
      demande: "La période change-t-elle ?",
      bonne: "non",
      reponses: [
        { id: "oui", texte: "Oui", commentaire: "Regarde la fraction m/k : elle devient 2m / 2k, et le 2 se simplifie. La racine ne bouge pas." },
        { id: "non", texte: "Non", commentaire: "Oui : 2m / 2k = m / k. Une masse plus lourde, mais tirée plus fort : les deux effets se compensent. Garde cette idée." }
      ]
    },
    {
      situation: "On lâche en même temps, de la même hauteur et sans air, une bille lourde et une bille légère.",
      demande: "Laquelle touche le sol la première ?",
      bonne: "ensemble",
      reponses: [
        { id: "lourde", texte: "La lourde", commentaire: "Sans air, elles tombent côte à côte : la lourde est tirée plus fort, mais elle est aussi plus difficile à mettre en mouvement." },
        { id: "ensemble", texte: "Ensemble", commentaire: "Oui : sans air, elles tombent ensemble. La lourde est tirée plus fort, mais elle est plus difficile à mettre en mouvement." },
        { id: "legere", texte: "La légère", commentaire: "Sans air, rien ne freine la légère plus que la lourde : elles tombent côte à côte." }
      ]
    },
    {
      situation: "Dans l'épisode 2, un pendule de 25 cm était lâché de très loin, à 60°, puis de près, à 10°.",
      demande: "Lâché à 60°, sa période était-elle…",
      bonne: "longue",
      reponses: [
        { id: "meme", texte: "La même", commentaire: "C'était le contre-exemple de l'épisode 2 : de loin, le pendule prenait environ 7 % de retard. Il n'est isochrone que pour les petits écarts." },
        { id: "longue", texte: "Plus longue", commentaire: "Oui, d'environ 7 % à 60°. C'est pourquoi nous garderons ici de petits écarts : 8° au plus." }
      ]
    }
  ];

  let numero = $state(0);
  let choisie = $state(null);
  let question = $derived(QUESTIONS[numero]);
  let juste = $derived(choisie !== null && choisie.id === question.bonne);
  let derniere = $derived(numero === QUESTIONS.length - 1);

  function suivante() {
    if (derniere) { auContinuer(); } else { numero = numero + 1; choisie = null; }
  }
</script>

<div class="ecran">
  <p class="progression">Échauffement : question {numero + 1} sur {QUESTIONS.length}</p>
  <div class="ecran-consigne">
    <p class="situation">{question.situation}</p>
    <p class="demande">{question.demande}</p>
  </div>
  <div class="ecran-panneau">
    <Choix reponses={question.reponses} choisie={choisie} bloque={juste} auChoisir={(r) => { choisie = r; }} />
    {#if choisie !== null}
      <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{choisie.commentaire}</p>
    {/if}
    {#if juste}
      <button class="bouton-principal" onclick={suivante}>{derniere ? "Commencer" : "Question suivante"}</button>
    {:else if choisie !== null}
      <p class="ecran-note">Touche une autre réponse.</p>
    {/if}
  </div>
</div>

<style>
  .progression { margin: 4px 2px 8px 2px; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .situation { margin: 0 0 6px 0; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
