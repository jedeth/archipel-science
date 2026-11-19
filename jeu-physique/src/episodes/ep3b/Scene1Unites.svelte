<!--
  ÉPISODE 3b — SCÈNE 1, « LES UNITÉS »
  ====================================
  CADRAGE.md : « en s'appuyant sur F = m a, le joueur décompose le newton et obtient k en
  kg/s². Avec les tuiles m et k, une seule combinaison donne des secondes : √(m/k). »
  PARCOURS-OSCILLATEUR.md, 4.6 : « ce sont les unités qui tranchent ».

  TROIS PHASES, le joueur avance à son rythme :
    1. « newton »   : de quoi est fait un newton ? Puis Giac le confirme (commande mksa,
                      qui ramène toute unité au kilogramme, au mètre et à la seconde) ;
    2. « raideur »  : de quoi est fait un newton par mètre ? Giac le confirme ;
    3. « assembler » : six combinaisons de m et k. Le joueur en touche une ; Giac essaie
                      de la convertir en secondes. S'il refuse, il dit en quelle unité
                      elle s'exprime, et la scène dit ce que cette unité veut dire.

  Une mauvaise réponse est montrée par sa conséquence (ce que donnerait le calcul), jamais
  par « faux ». Le point fragile du cadrage est dit au joueur à la fin, dans « ce qu'on
  admet » : les unités ne démontrent pas.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { demanderAGiac, lireReponseAvecUnite, calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    REPONSES_DU_NEWTON, BONNE_REPONSE_DU_NEWTON, COMMENTAIRES_DU_NEWTON,
    REPONSES_DE_LA_RAIDEUR, BONNE_REPONSE_DE_LA_RAIDEUR, COMMENTAIRES_DE_LA_RAIDEUR,
    COMBINAISONS, MASSE_DE_L_ESSAI, RAIDEUR_DE_L_ESSAI, uniteMksaEnLatex, ADMIS_DES_UNITES
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("newton");          // "newton", "raideur" ou "assembler"
  let reponse = $state(null);            // la réponse touchée dans la phase en cours
  let confirmation = $state(null);       // ce que Giac a répondu, en LaTeX, ou null
  let occupe = $state(false);            // vrai pendant que Giac calcule
  let erreur = $state("");               // un message si Giac n'a pas répondu
  let essai = $state(null);              // la combinaison touchée, avec ce que Giac en dit
  let essayees = $state([]);             // les identifiants des combinaisons déjà essayées

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let reponses = $derived(phase === "newton" ? REPONSES_DU_NEWTON : REPONSES_DE_LA_RAIDEUR);
  let bonne = $derived(phase === "newton" ? BONNE_REPONSE_DU_NEWTON : BONNE_REPONSE_DE_LA_RAIDEUR);
  let commentaires = $derived(phase === "newton" ? COMMENTAIRES_DU_NEWTON : COMMENTAIRES_DE_LA_RAIDEUR);
  let juste = $derived(reponse !== null && reponse.id === bonne);
  let trouvee = $derived(essai !== null && essai.combinaison.duree && essai.secondes !== null);

  // ---- Les actions ------------------------------------------------------------

  // Demander à Giac de quoi est faite une unité. mksa(1_N) → « 1.0_(kg*m*s^-2.0) ».
  async function confirmerAvecGiac(uniteGiac) {
    occupe = true;
    erreur = "";
    try {
      const resultat = lireReponseAvecUnite(await demanderAGiac("mksa(1_" + uniteGiac + ")"));
      confirmation = uniteMksaEnLatex(resultat.unite);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  function phaseSuivante() {
    phase = phase === "newton" ? "raideur" : "assembler";
    reponse = null;
    confirmation = null;
  }

  // Le joueur touche une combinaison : Giac la calcule avec 100 g et 4 N/m, et essaie de
  // donner le résultat en secondes. S'il refuse, on lui demande en quelle unité il est.
  async function essayer(combinaison) {
    if (occupe) { return; }
    occupe = true;
    erreur = "";
    const expression = combinaison.giac(MASSE_DE_L_ESSAI + "_g", RAIDEUR_DE_L_ESSAI + "_(N/m)");
    let secondes = null;
    let autreUnite = null;
    try {
      secondes = await calculerEnUnite(expression, "s");
    } catch (refus) {
      // Giac refuse : les unités ne font pas des secondes. On lui demande lesquelles.
      try {
        const resultat = lireReponseAvecUnite(await demanderAGiac("mksa(" + expression + ")"));
        autreUnite = { nombre: resultat.nombre, latex: uniteMksaEnLatex(resultat.unite) };
      } catch (e) {
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    }
    // Giac n'a rien rendu du tout : on ne montre pas de commentaire, seulement la panne.
    if (secondes === null && autreUnite === null) {
      essai = null;
      occupe = false;
      return;
    }
    essai = { combinaison: combinaison, secondes: secondes, autreUnite: autreUnite };
    if (!essayees.includes(combinaison.id)) {
      essayees = [...essayees, combinaison.id];
    }
    occupe = false;
  }
</script>

<div class="ecran">
  {#if phase !== "assembler"}
    <div class="ecran-consigne consigne">
      {#if phase === "newton"}
        <p>
          Dans l'épisode 3a, tu as vu que la force, la masse et l'accélération vont
          ensemble : <Formule latex={"F = m\\,a"} />. Une masse se compte en kilogrammes ;
          une accélération, en mètres par seconde au carré, m/s².
        </p>
        <p class="demande">Alors un newton, l'unité de force, est fait de…</p>
      {:else}
        <p>
          La raideur d'un ressort se compte en newtons par mètre, N/m : des newtons,
          divisés par des mètres. Et un newton, c'est des kg × m / s².
        </p>
        <p class="demande">Alors un newton par mètre est fait de…</p>
      {/if}
    </div>

    <div class="ecran-panneau">
      <Choix {reponses} choisie={reponse} bloque={juste} enColonne
             auChoisir={(r) => { reponse = r; confirmation = null; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{commentaires[reponse.id]}</p>
      {/if}
      {#if juste && confirmation === null}
        <button class="bouton-secondaire" disabled={occupe}
                onclick={() => confirmerAvecGiac(phase === "newton" ? "N" : "(N/m)")}>
          Demander à Giac
        </button>
      {/if}
      {#if confirmation !== null}
        <p class="ecran-encadre giac">
          Giac ramène l'unité au kilogramme, au mètre et à la seconde :
          <Formule latex={(phase === "newton" ? "1\\,\\mathrm{N} = " : "1\\,\\mathrm{N/m} = ") + "1\\," + confirmation} bloc />
          {#if phase === "raideur"}
            La raideur ne contient plus de mètres : seulement une masse et un temps.
          {/if}
        </p>
        <button class="bouton-principal" onclick={phaseSuivante}>Continuer</button>
      {/if}
      {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
    </div>
  {:else}
    <div class="ecran-consigne consigne">
      <p>
        La période est une durée : elle se compte en secondes. La masse <Formule latex="m" />
        est en kilogrammes, la raideur <Formule latex="k" /> en kg/s². Avec ces deux-là,
        comment fabriquer des secondes ?
      </p>
      <p class="demande">
        Touche une combinaison : Giac la calcule pour 100 g et 4 N/m, et dit si c'est une durée.
      </p>
    </div>

    <div class="combinaisons">
      {#each COMBINAISONS as c (c.id)}
        <button class="bouton-secondaire carte-combinaison"
                class:choisie={essai !== null && essai.combinaison.id === c.id}
                class:essayee={essayees.includes(c.id)}
                disabled={occupe || trouvee}
                onclick={() => essayer(c)}>
          <Formule latex={c.latex} />
        </button>
      {/each}
    </div>

    <div class="ecran-panneau">
      {#if essai !== null}
        <div class="ecran-encadre" class:detour={!trouvee} aria-live="polite">
          {#if essai.secondes !== null}
            <p class="reponse-giac">
              Giac : <Formule latex={essai.combinaison.latex + " = " + formaterNombre(essai.secondes.nombre, 3).replace(",", "{,}") + "\\,\\mathrm{s}"} />
            </p>
          {:else if essai.autreUnite !== null}
            <p class="reponse-giac">
              Giac refuse d'en faire des secondes. Il trouve
              <Formule latex={formaterNombre(essai.autreUnite.nombre, 3).replace(",", "{,}") + "\\," + essai.autreUnite.latex} />.
            </p>
          {/if}
          <p>{essai.combinaison.commentaire}</p>
        </div>
      {/if}

      {#if trouvee}
        <p class="ecran-encadre">
          Une seule combinaison donne des secondes. Mais attention : les unités disent
          seulement de quoi la période est faite. Rien ne dit encore si
          <Formule latex={"T = \\sqrt{m/k}"} />, ou deux fois plus, ou dix fois plus : un
          nombre sans unité pourrait se cacher devant. Ce sera la scène suivante.
        </p>
        <Admis phrases={ADMIS_DES_UNITES} />
        <button class="bouton-principal" onclick={auContinuer}>Chercher le nombre caché</button>
      {:else if essai !== null}
        <p class="ecran-note">Touche une autre combinaison.</p>
      {/if}
      {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .consigne p {
    margin: 0 0 6px 0;
  }

  .demande {
    font-weight: 700;
    margin-bottom: 0 !important;
  }

  .giac {
    text-align: center;
  }

  /* Les six combinaisons : une grille de deux colonnes, de grandes cases faciles à toucher. */
  .combinaisons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 8px;
  }

  .carte-combinaison {
    min-height: 64px;
    border-radius: 12px;
    font-size: 20px;
    color: var(--encre);
  }

  /* Une combinaison déjà essayée reste touchable, mais pâlit un peu. */
  .carte-combinaison.essayee {
    border-color: var(--trait);
  }

  .carte-combinaison.choisie {
    border-color: var(--action);
    background: #e8f0fb;
  }

  .reponse-giac {
    margin: 0 0 6px 0;
    font-weight: 600;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
