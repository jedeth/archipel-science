<!--
  ÉTAPE 5 « TROIS QUARTS DE LA CLASSE » — LA SCÈNE
  ================================================
  La cour de récréation : 24 élèves, et les trois quarts veulent jouer au ballon. Combien
  de dossards ? Une fraction s'applique ici à un NOMBRE d'élèves, plus à un gâteau.

  Les deux nombres de la fraction commandent deux gestes :
    le 4 du bas PARTAGE : on range la classe en 4 équipes égales ;
    le 3 du haut PREND  : 3 équipes reçoivent un dossard.

  La scène passe par trois phases :
    "pari"      : la question, trois réponses ;
    "rangement" : ranger les 24 élèves en 4 équipes. Un appui sur le tas envoie un élève
                  dans l'équipe la moins nombreuse ; on peut aussi le glisser où l'on veut.
                  Le coup de sifflet range tout le monde d'un coup ;
    "dossards"  : toucher les équipes qui jouent.
-->
<script>
  import Partage from "./Partage.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { ACCROCHES, CLASSE, LES_JOUEURS, PARI_5 } from "./donnees.js";
  import { partager, equipeLaMoinsNombreuse, fractionDUnNombre } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée par le bouton « À toi »

  const EQUIPES = LES_JOUEURS.bas;                    // 4 équipes
  const PAR_EQUIPE = partager(CLASSE, EQUIPES).parGroupe;   // 6 élèves par équipe
  // Une équipe ne peut pas avaler la moitié de la classe : au-delà, sa case déborderait.
  const PLAFOND = 12;

  let phase = $state("pari");
  let pari = $state(null);
  let effectifs = $state(Array(EQUIPES).fill(0));   // combien d'élèves dans chaque équipe
  let pris = $state(Array(EQUIPES).fill(false));    // les équipes qui ont un dossard

  let dansLaCour = $derived(CLASSE - effectifs.reduce((somme, effectif) => somme + effectif, 0));
  let egales = $derived(effectifs.every((effectif) => effectif === PAR_EQUIPE));

  // ---- Phase « rangement » ---------------------------------------------------------------
  function envoyer(rang) {
    if (dansLaCour === 0 || effectifs[rang] >= PLAFOND) return;
    effectifs[rang] += 1;
  }

  function coupDeSifflet() {
    effectifs = Array(EQUIPES).fill(PAR_EQUIPE);
  }

  // ---- Phase « dossards » ----------------------------------------------------------------
  let equipesPrises = $derived(pris.filter((prise) => prise).length);
  let dossards = $derived(equipesPrises * PAR_EQUIPE);
  let trouve = $derived(equipesPrises === LES_JOUEURS.haut);

  function toucherUneEquipe(rang) {
    if (trouve) return;   // une fois les trois équipes trouvées, on ne touche plus
    pris[rang] = !pris[rang];
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each ACCROCHES.parts5 as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  <div class="cour">
    <Partage groupes={effectifs} reste={dansLaCour} {pris} objet="eleve" rangees={3}
             nomDuGroupe="équipe" nomDuTas="la cour"
             auToucherLeTas={phase === "rangement" ? () => envoyer(equipeLaMoinsNombreuse(effectifs)) : null}
             auDeposer={phase === "rangement" ? envoyer : null}
             auToucherUnGroupe={phase === "dossards" ? toucherUneEquipe : null} />
  </div>

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={PARI_5.reponses} choisie={pari === null ? null : { id: pari }} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse.id; }} />
      {#if pari !== null}
        <p class="ecran-note">Pari noté. Maintenant, vérifie avec tes mains.</p>
        <button class="bouton-principal" onclick={() => { phase = "rangement"; }}>Ranger la classe en 4 équipes</button>
      {/if}

    {:else if phase === "rangement"}
      {#if dansLaCour > 0}
        <p class="ecran-encadre">Quatre équipes égales, pour les quarts. Touche la cour : un élève part dans une équipe. Tu peux aussi le faire glisser.</p>
        <button class="bouton-secondaire" onclick={coupDeSifflet}>Coup de sifflet : tout le monde se range</button>
      {:else if egales}
        <p class="ecran-encadre" role="status">24 élèves, 4 équipes égales : {PAR_EQUIPE} élèves par équipe. Chaque équipe est un quart de la classe.</p>
        <button class="bouton-principal" onclick={() => { phase = "dossards"; }}>Donner les dossards</button>
      {:else}
        <p class="ecran-encadre" role="status">Tout le monde a une équipe, mais les équipes ne sont pas égales. Des quarts, ce sont quatre parts égales.</p>
        <button class="bouton-principal" onclick={coupDeSifflet}>Coup de sifflet : tout le monde se range</button>
      {/if}

    {:else}
      {#if !trouve}
        <p class="ecran-encadre">Les trois quarts jouent au ballon. Touche les équipes qui reçoivent un dossard.</p>
        <p class="ecran-note" role="status">
          Équipes avec dossard : {equipesPrises} sur {EQUIPES}
        </p>
      {:else}
        <p class="ecran-encadre" role="status">{LES_JOUEURS.haut} équipes de {PAR_EQUIPE} : {fractionDUnNombre(LES_JOUEURS, CLASSE)} dossards. Les 3/4 de 24, c'est {dossards}.</p>
        <p class="ecran-encadre">{PARI_5.relectures[pari]}</p>
        <button class="bouton-principal" onclick={auContinuer}>À toi</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .ecran-consigne p { margin: 0 0 4px 0; }
  .ecran-consigne p:last-child { margin-bottom: 0; font-weight: 700; }
  .cour { margin-top: 8px; }
  .ecran-encadre { margin: 0; }
</style>
