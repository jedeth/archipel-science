<!--
  ÉPISODE V5 — ÉTAPE 5 : « RELEVÉS »
  ==================================
  LIGNE-ONDES.md, 6, V5 : « le joueur déplace le micro et relève, pour chaque calme, la
  différence entre les deux trajets. Pour 440 Hz, la longueur d'onde vaut 0,773 m ; le
  premier calme arrive quand un trajet dépasse l'autre de 0,386 m. »

  Le joueur promène le micro le long du rail. L'aiguille monte et descend. Il doit noter
  QUATRE endroits : deux où le son est au plus fort, deux où il est au plus faible. Pour
  chacun, le jeu mesure les deux trajets, et calcule leur différence :

      fort     0 m          (le milieu)
      calme    0,39 m
      fort     0,77 m
      calme    1,16 m

  Le micro se place de 2 cm en 2 cm : le doigt le tire, et deux boutons l'ajustent d'un cran.
  Le pari est rappelé au premier endroit calme noté.

  LE SON. Un bouton allume une note dont la force suit l'aiguille (src/episodes/v5/sons.js).

  PRÉCAUTION : rien ne change de hauteur au-dessus du dessin pendant qu'on tire le micro.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Salle from "./Salle.svelte";
  import Aiguille from "./Aiguille.svelte";
  import { creerSonDuMicro } from "./sons.js";
  import {
    FREQUENCE, PAS_DU_MICRO, NUMEROS_A_TROUVER, CONSTATS, RAPPEL_DU_PARI, ADMIS_DES_RELEVES,
    placeSurLeRail, niveauDuMicro, jugerLEndroit, creerReleve, creerNiveau
  } from "./donnees.js";

  // carnet : ce que le joueur a noté (son pari).
  // auContinuer reçoit une page de carnet : { releves: les quatre relevés }.
  let { carnet, auContinuer } = $props();

  // ---- Le micro ------------------------------------------------------------------------------
  let micro = $state(0);                              // sa place, en centimètres depuis le milieu
  let niveau = $derived(niveauDuMicro(micro));        // le niveau du son à cet endroit
  let jugement = $derived(jugerLEndroit(micro));      // fort ou calme, juste ou presque
  let releve = $derived(creerReleve(micro));          // les deux trajets et leur différence, ici

  // ---- Le son du micro ------------------------------------------------------------------------
  const son = creerSonDuMicro();
  let sonAllume = $state(false);
  onDestroy(() => son.eteindre());           // la scène disparaît : le son s'arrête

  function basculerLeSon() {
    if (sonAllume) { son.eteindre(); } else { son.allumer(FREQUENCE); }
    sonAllume = !sonAllume;
  }
  // $effect : ce bloc est refait chaque fois que « niveau » ou « sonAllume » change. Il
  // règle la force du son sur l'aiguille (2 sur l'aiguille : le son le plus fort).
  $effect(() => {
    if (sonAllume) { son.regler(niveau / 2); }
  });

  // ---- Les relevés ---------------------------------------------------------------------------
  // La liste des endroits notés, rangée du milieu vers le bord. $state.raw : on remplace la
  // liste entière à chaque relevé ajouté.
  let releves = $state.raw([]);
  // Cet endroit (ou son jumeau de l'autre côté du milieu) est-il déjà noté ?
  // "some" : la condition est-elle vraie pour au moins un relevé ?
  let dejaNote = $derived(releves.some((r) => r.numero === jugement.numero));
  let toutNote = $derived(NUMEROS_A_TROUVER.every((numero) => releves.some((r) => r.numero === numero)));
  let unCalmeNote = $derived(releves.some((r) => r.sorte === "calme"));
  // Les marques à dessiner sous le rail.
  let marques = $derived(releves.map((r) => ({ place: r.place, sorte: r.sorte })));
  // La phrase qui dit ce que vaut l'endroit où est le micro.
  let constat = $derived(jugement.justesse === "non" ? CONSTATS.non : CONSTATS[jugement.justesse + "-" + jugement.sorte]);

  function noter() {
    // « [...releves, releve] » : la liste d'avant, plus le nouveau relevé. "sort" la range.
    releves = [...releves, releve].sort((a, b) => a.numero - b.numero);
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Tire le micro le long du rail, et regarde l'aiguille. Pour chaque endroit, le jeu
    mesure les deux trajets du son.
    <strong>Note quatre endroits : deux où le son est au plus fort, deux où il est au plus faible.</strong>
  </div>

  <Salle {micro} deplacable auDeplacer={(place) => { micro = place; }} {marques} />

  <div class="ecran-panneau">
    <Aiguille {niveau} />
    <!-- Deux boutons pour ajuster d'un cran (2 cm), et le bouton du son. -->
    <div class="reglage">
      <button class="cran" onclick={() => { micro = placeSurLeRail(micro - PAS_DU_MICRO); }} aria-label="Déplacer le micro de 2 centimètres vers la gauche">◀ 2 cm</button>
      <button class="cran son" class:actif={sonAllume} onclick={basculerLeSon}>{sonAllume ? "Couper le son" : "Écouter le micro"}</button>
      <button class="cran" onclick={() => { micro = placeSurLeRail(micro + PAS_DU_MICRO); }} aria-label="Déplacer le micro de 2 centimètres vers la droite">2 cm ▶</button>
    </div>
    <div class="valeurs">
      <ValeurAffichee valeur={creerNiveau(niveau)} />
      <ValeurAffichee valeur={releve.premier} />
      <ValeurAffichee valeur={releve.second} />
      <ValeurAffichee valeur={releve.difference} />
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if dejaNote && jugement.justesse === "juste"}
        Cet endroit est noté (ou son jumeau, de l'autre côté du milieu). Cherche les autres.
      {:else}
        {constat}
      {/if}
    </p>
    <button class="bouton-principal" onclick={noter} disabled={jugement.justesse !== "juste" || dejaNote}>Noter cet endroit</button>

    <!-- Le tableau des relevés. -->
    {#if releves.length > 0}
      <table class="tableau">
        <thead>
          <tr><th>Le son</th><th>Trajet 1</th><th>Trajet 2</th><th>Différence</th></tr>
        </thead>
        <tbody>
          {#each releves as r (r.numero)}
            <tr>
              <td class="sorte">{r.sorte}</td>
              <td><ValeurAffichee valeur={r.premier} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={r.second} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={r.difference} avecSymbole={false} /></td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}

    <!-- Le rappel du pari : dès le premier endroit calme noté. -->
    {#if unCalmeNote}
      <p class="ecran-encadre" aria-live="polite">
        {RAPPEL_DU_PARI[carnet.pari.id]} Deux sons peuvent donc faire presque du silence :
        c'était la porte de l'épisode V4.
      </p>
    {/if}

    {#if toutNote}
      <p class="ecran-encadre">
        Fort, calme, fort, calme. Regarde la colonne des différences : elle augmente à
        chaque ligne du même pas, environ 0,39 m. Ce pas cache quelque chose.
      </p>
      <Admis phrases={ADMIS_DES_RELEVES} />
      <button class="bouton-principal" onclick={() => auContinuer({ releves: releves })}>Chercher ce que cache ce pas</button>
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .reglage { align-self: stretch; display: flex; gap: 6px; }
  .cran {
    min-height: 44px; padding: 0 8px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 14px; font-weight: 700;
  }
  /* flex: 1 : le bouton du son prend la largeur laissée par les deux autres. */
  .cran.son { flex: 1; }
  .cran.actif { background: var(--action); color: #ffffff; }
  /* min-height : la phrase change pendant qu'on règle ; sa place est réservée (deux lignes). */
  .constat { min-height: 3em; text-align: center; }

  .tableau { align-self: stretch; border-collapse: collapse; font-size: 12px; }
  .tableau th { padding: 4px 2px; text-align: left; font-size: 11px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px 2px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  .tableau .sorte { font-weight: 700; }
</style>
