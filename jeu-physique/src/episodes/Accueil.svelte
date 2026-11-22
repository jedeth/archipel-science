<!--
  L'ÉCRAN D'ACCUEIL
  =================
  Le premier écran de l'application : il présente les épisodes et laisse le joueur choisir.

  Décision de Jérôme (18 novembre 2026) : un accueil simple, SANS mémoire. Rien n'est
  enregistré sur le téléphone : chaque épisode se suffit et peut être joué seul.
  Ce n'est pas encore la « carte libre » du cadrage.

  Les titres suivent la règle « découverte avant le nom » : on n'écrit pas ici le nom de la
  notion (ni celui du savant), que le joueur doit trouver lui-même.
-->
<script>
  import { adresseDeRetour } from "../lib/retour.js";

  // Le bouton de retour vers l'appli qui a ouvert le jeu (19/11/2026) : seulement si
  // l'adresse de la page en donne un (voir src/lib/retour.js). Dans l'APK, il n'y en a pas.
  const retour = adresseDeRetour(window.location.search);

  // auChoisir : la fonction à appeler avec le nom de l'épisode choisi ("ep1" ou "ep2").
  let { auChoisir } = $props();

  // La liste des épisodes jouables, dans l'ordre de la zone « oscillateur harmonique ».
  const EPISODES = [
    {
      id: "ep1",
      numero: "Épisode 1",
      titre: "Le message codé",
      resume: "Londres, 1676. Un savant cache sa découverte dans quatorze lettres. Avec un ressort, une règle et quelques masses, retrouve ce qu'il a trouvé."
    },
    {
      id: "ep2",
      numero: "Épisode 2",
      titre: "Le lustre de Pise",
      resume: "Pise, 1583. Un étudiant regarde un lustre se balancer. Tirée deux fois plus loin, une masse met-elle plus longtemps à revenir ? Chronomètre en main, mesure-le."
    },
    {
      id: "ep3a",
      numero: "Épisode 3",
      titre: "Le jeu de masses",
      resume: "Tirer plus loin ne change pas la durée d'un aller-retour. Alors qu'est-ce qui la change ? Quatre masses, deux ressorts, un chronomètre : cherche la règle cachée."
    },
    {
      id: "ep3b",
      numero: "Épisode 3, suite",
      titre: "Peser un astronaute",
      resume: "En orbite, 1973. Dans la station Skylab, une balance n'indique rien. Avec un ressort, une chaise et un chronomètre, invente la balance qui marche là-haut."
    },
    {
      id: "ep4",
      numero: "Épisode 4",
      titre: "Les lunes de Jupiter",
      resume: "Padoue, 1610. Un professeur voit de petits points aller et venir près de Jupiter, nuit après nuit. Avec un ressort, un disque et une lampe, découvre ce qu'ils font vraiment."
    },
    {
      id: "ep5a",
      numero: "Épisode 5",
      titre: "Les deux jauges",
      resume: "Leyde, 1722. Des boules de laiton tombent dans l'argile. Aux extrémités, la masse du ressort s'arrête : où est passé son mouvement ? Deux jauges vont te le montrer."
    },
    {
      id: "ep5b",
      numero: "Épisode 5, suite",
      titre: "Le lanceur de billes",
      resume: "Les jauges savent-elles prédire une vitesse ? Une formule, une barrière lumineuse, et un lanceur à régler pour que la bille parte à 1 m/s tout juste."
    },
    {
      id: "ep6a",
      numero: "Épisode 6",
      titre: "L'horloge qui retarde",
      resume: "Cayenne, 1672. Une horloge réglée à Paris retarde de deux minutes et demie par jour, sans être cassée. Avec un fil, une bille et un chronomètre, trouve pourquoi."
    },
    {
      id: "ep6b",
      numero: "Épisode 6, suite",
      titre: "Le clou de Galilée",
      resume: "Un mur, un clou, un fil et une balle de plomb : dans le dernier livre de Galilée, un clou raccourcit le pendule en plein vol. La balle remonte-t-elle moins haut ?"
    },
    {
      id: "ep7a",
      numero: "Épisode 7",
      titre: "La liaison-ressort",
      resume: "1800 : au-delà du rouge, une lumière invisible chauffe encore. Pousse une molécule au bon rythme, et mesure la raideur d'une liaison chimique."
    },
    {
      id: "ep7b",
      numero: "Épisode 7, suite",
      titre: "L'hydrogène lourd",
      resume: "Un hydrogène deux fois plus lourd : où sera la raie ? Puis tire sur une liaison jusqu'à la casser, et découvre le nom de tout ce que tu as joué."
    }
  ];

  // La ligne de l'eau (20 novembre 2026) : des molécules en trois dimensions, qu'on défait et
  // qu'on refait au doigt.
  const EAU = [
    {
      id: "c1",
      numero: "Épisode C1",
      titre: "Des bulles dans l'eau",
      resume: "Londres, 1800. Une pile toute neuve, une goutte d'eau, des bulles. Peut-on défaire l'eau ? Défais des molécules au doigt, en trois dimensions."
    },
    {
      id: "c2",
      numero: "Épisode C2",
      titre: "Deux gaz qui font de l'eau",
      resume: "Paris, 1783. Avec deux gaz, on fabrique de l'eau. Combien de chaque ? Et que récupère-t-on en la refaisant ?"
    },
    {
      id: "c3",
      numero: "Épisode C3",
      titre: "La buée sous la casserole",
      resume: "Une casserole d'eau froide sur le gaz se couvre de buée. D'où vient cette eau ? Brûle un méthane au doigt, en trois dimensions."
    },
    {
      id: "c4",
      numero: "Épisode C4",
      titre: "L'enquête de l'eau",
      resume: "1808-1860 : pendant cinquante ans, les chimistes se disputent la formule de l'eau. Mène l'enquête, avec seulement ce qu'on savait à chaque date."
    }
  ];

  // La ligne de la mesure (21 novembre 2026) : les mathématiques, dans l'ordre des dates.
  // Le titre ne nomme ni le théorème ni le savant : le joueur les trouvera à la fin.
  const MESURE = [
    {
      id: "m1",
      numero: "Épisode M1",
      titre: "Le carré de la diagonale",
      resume: "Mésopotamie, vers 1800 avant notre ère. Un scribe grave des nombres dans l'argile, et en laisse un de côté. Avec un quadrillage et trois carrés, cherche comment il pouvait le connaître."
    },
    {
      id: "m2",
      numero: "Épisode M2",
      titre: "L'ombre de la pyramide",
      resume: "Égypte, vers 600 avant notre ère. Une pyramide trop haute pour être mesurée, un bâton de 2 m, le Soleil. Déplace le Soleil, et cherche ce que les ombres disent de la hauteur."
    },
    {
      id: "m3",
      numero: "Épisode M3",
      titre: "La figure qui prouve",
      resume: "Alexandrie, vers 300 avant notre ère. Une règle sans graduation, un compas, et une question : un million d'essais font-ils une preuve ? Compte des régions, puis déplace un carré en trois gestes."
    },
    {
      id: "m4",
      numero: "Épisode M4",
      titre: "Le cône coupé",
      resume: "Perge et Alexandrie, vers 200 avant notre ère. Une lampe de poche, un mur : penche la lampe, et regarde la tache changer de forme. Puis trace la courbe du milieu avec une ficelle."
    },
    {
      id: "m5",
      numero: "Épisode M5",
      titre: "La table des cordes",
      resume: "Rhodes, vers 140 avant notre ère. Un astronome veut la distance de la Lune ; aucune corde n'y va. Ouvre un angle dans un cercle, relève la corde, et remplis la table qui passe des angles aux longueurs."
    },
    {
      id: "m6",
      numero: "Épisode M6",
      titre: "La machine à prévoir",
      resume: "Berlin, 1746. Une corde qui vibre, et une question : y a-t-il une formule pour n'importe quel dessin ? Déplace un chevalet, écoute la note, mesure, et fabrique une règle qui prévoit ce que tu n'as jamais mesuré."
    }
  ];

  // La ligne de la vague (22 novembre 2026) : les ondes mécaniques, à la suite du ressort.
  // Le joueur y garde en main la masse de 100 g et le ressort de 4 N/m.
  const VAGUE = [
    {
      id: "v1",
      numero: "Épisode V1",
      titre: "Deux horloges qui s'accordent",
      resume: "La Haye, 1665. Deux horloges suspendues côte à côte se mettent à battre ensemble, sans se toucher. Relie deux masses par un petit ressort, lâche l'une, et regarde ce que fait l'autre."
    },
    {
      id: "v2",
      numero: "Épisode V2",
      titre: "La file de ressorts",
      resume: "Bâle, 1727. Des masses à la file, reliées par des ressorts. Secoue la première : une bosse s'en va. Chronomètre-la, et trouve ce qui fixe sa vitesse."
    },
    {
      id: "v3",
      numero: "Épisode V3",
      titre: "La note de la corde",
      resume: "Paris, 1636. Une corde tendue par un poids. Pince-la, change le poids, secoue son bout : trouve ce qui fixe sa note, et les cadences où elle s'emballe."
    },
    {
      id: "v4",
      numero: "Épisode V4",
      titre: "Le son a besoin d'air",
      resume: "Oxford, vers 1660. Une montre sous une pompe à air : son tic-tac s'éteint. Suis l'enquête, de Newton à Laplace : un calcul trop court de 16 %, un canon tiré la nuit, et la chaleur qui manquait."
    },
    {
      id: "v5",
      numero: "Épisode V5",
      titre: "Deux ondes au même endroit",
      resume: "Londres, 1802. Deux pointes battent l'eau d'une cuve ; deux haut-parleurs jouent la même note. Promène un micro : le son est fort ici, presque nul là. Relève les trajets, et trouve la règle."
    },
    {
      id: "v6",
      numero: "Épisode V6",
      titre: "La lumière fait des franges",
      resume: "Londres, 1803. La lumière est-elle faite de grains, ou est-ce une onde ? Ouvre deux fentes, mesure les franges à la règle, et tires-en une longueur plus petite qu'un millième de millimètre."
    }
  ];
</script>

<div class="accueil">
  {#if retour !== null}
    <!-- Un lien, pas un bouton : il quitte le jeu pour une autre page. -->
    <a class="retour bouton-secondaire" href={retour}>← Revenir aux exercices</a>
  {/if}
  <p class="zone">L'oscillateur harmonique</p>
  <h1>Jeu de physique</h1>
  <p class="chapeau">
    Chaque épisode part d'une question, te fait mesurer et calculer, et ne donne les noms
    qu'à la fin. Aucune note : l'application mesure et corrige, elle ne juge pas.
  </p>

  {#each EPISODES as episode (episode.id)}
    <!-- Toute la carte est un bouton : on peut la toucher n'importe où. -->
    <button class="carte" onclick={() => auChoisir(episode.id)}>
      <span class="numero">{episode.numero}</span>
      <span class="titre">{episode.titre}</span>
      <span class="resume">{episode.resume}</span>
      <span class="jouer">Jouer</span>
    </button>
  {/each}

  <p class="zone ligne">L'eau</p>
  {#each EAU as episode (episode.id)}
    <button class="carte" onclick={() => auChoisir(episode.id)}>
      <span class="numero">{episode.numero}</span>
      <span class="titre">{episode.titre}</span>
      <span class="resume">{episode.resume}</span>
      <span class="jouer">Jouer</span>
    </button>
  {/each}

  <!-- La ligne de la mesure, à la suite : même carte que pour les autres lignes. -->
  <p class="zone ligne">La mesure</p>
  {#each MESURE as episode (episode.id)}
    <button class="carte" onclick={() => auChoisir(episode.id)}>
      <span class="numero">{episode.numero}</span>
      <span class="titre">{episode.titre}</span>
      <span class="resume">{episode.resume}</span>
      <span class="jouer">Jouer</span>
    </button>
  {/each}

  <!-- La ligne de la vague, à la suite : même carte que pour les autres lignes. -->
  <p class="zone ligne">La vague</p>
  {#each VAGUE as episode (episode.id)}
    <button class="carte" onclick={() => auChoisir(episode.id)}>
      <span class="numero">{episode.numero}</span>
      <span class="titre">{episode.titre}</span>
      <span class="resume">{episode.resume}</span>
      <span class="jouer">Jouer</span>
    </button>
  {/each}
</div>

<style>
  /* Le lien de retour : l'allure d'un bouton secondaire, en haut, avant le titre. */
  .retour {
    display: inline-flex;
    align-items: center;
    margin-bottom: 12px;
    text-decoration: none;
  }

  .accueil {
    padding: calc(16px + env(safe-area-inset-top)) 16px 24px 16px;
  }

  .zone.ligne { margin: 22px 0 8px 0; }

  .zone {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  h1 {
    margin: 0 0 6px 0;
    font-size: 24px;
  }

  .chapeau {
    margin: 0 0 16px 0;
    font-size: 15px;
    color: var(--encre-douce);
  }

  /* Une carte d'épisode : ses textes sont empilés, alignés à gauche. */
  .carte {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
    margin-bottom: 12px;
    padding: 14px;
    border: 2px solid var(--action);
    border-radius: 14px;
    background: var(--carte);
    text-align: left;
  }

  .numero {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  .titre {
    font-size: 20px;
    font-weight: 700;
  }

  .resume {
    font-size: 14px;
  }

  /* Le mot « Jouer », dessiné comme un petit bouton à droite de la carte. */
  .jouer {
    align-self: flex-end;
    margin-top: 6px;
    padding: 8px 20px;
    border-radius: 20px;
    background: var(--action);
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
  }
</style>
