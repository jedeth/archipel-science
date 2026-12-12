# Audit des routes de l'appli — 8 décembre 2026

> Demandé par Jérôme le 07/12 (« il faudra un audit complet des routes »), fait le 08/12 par
> Claude. Base : `docs/routes.md` (l'inventaire du 07/12) et `serveur.js` de `main` (`3f3935a`).
> **Rien n'a été modifié** : ce document constate et propose. Les corrections feront une tranche,
> après validation de Jérôme.

## En bref

- **Les portes tiennent.** Un élève n'atteint jamais la page ni les données du parent. Nous avons
  essayé 23 adresses tordues : majuscules, signes encodés, doubles barres, `./`, `../`. Le
  dossier servi ne contient rien de privé, et les adresses de retour ne mènent jamais hors du
  site. Un enfant ne peut pas glisser de code dans la page du parent.
- **Un vrai défaut, en trois symptômes : le serveur ne vérifie pas les sessions.** Il fait
  confiance au cookie signé, sans regarder ni son âge, ni le compte, ni l'appareil. Un cookie
  copié reste donc valable **indéfiniment**. Retirer un appareil ou supprimer un compte ne
  coupe rien.
- Deux points moyens (aucune limite d'essais à la connexion, aucun en-tête de sécurité) et sept
  mineurs.

## Comment l'audit a été fait

- **Lecture** de plusieurs fichiers :
  - `serveur.js` en entier, `outils/securite.js` et `outils/journal-du-jeu.js` ;
  - le rendu de `client/js/parent.js` et `creature.js` ;
  - `client/js/porte.js`, et `jeu-physique/src/lib/hote.js` et `retour.js` côté jeu.
- **Essais sur un serveur jetable**, construit par `creerApplication` :
  - un dossier de données temporaire, trois comptes d'essai (un parent, deux élèves) ;
  - une heure simulée, qu'on peut avancer ;
  - environ 60 requêtes, élève, parent et inconnu.

  La production n'a pas été touchée. Chaque constat « reproduit » ci-dessous a été observé
  sur ce serveur. Ces reproductions deviendront des essais automatiques dans la tranche des
  corrections.
- **Le serveur lui-même**. Traefik n'ajoute aucun en-tête et n'a que la compression comme
  intergiciel. fail2ban est actif, mais avec **une seule prison, `sshd`**.

## 1. Ce qui tient (vérifié)

| Sujet | Constat |
|---|---|
| Rôles | `/parent`, `/Parent`, `/PARENT.HTML`, `/parent/`, `/./parent` renvoient un élève sur `/`. `/%70arent`, `/parent%2Ehtml`, `/prive/parent.html` et `/../prive/parent.html` répondent 404. `/api/parent/…` répond 403 en minuscules comme en majuscules, et 404 si l'adresse est encodée ou doublée. `/apercu/…` renvoie un élève sur `/`. Express compare toutes les routes de la même façon, et la page du parent est hors du dossier servi : aucune différence entre « la garde voit » et « le fichier est servi ». |
| Dossier `client/` | Il ne contient que `connexion.html`, `index.html`, `style.css`, `js/` (36 modules) et `donnees/` (3). Aucun essai, aucune donnée, aucun fichier caché. Pas de liste de dossier (`/js/` répond 404), pas de remontée par `../`. |
| Dossier `commun/` | Seuls ses modules sont servis : `journal.js` répond 200 ; `journal.test.js`, `package.json` et `LISEZ-MOI.md` répondent 404. |
| Sans session | Toute page renvoie vers `/connexion`, toute API répond 401, le jeu compris. Seules `/connexion` et `/style.css` répondent 200. |
| Adresses de retour | `porte.js` n'accepte un retour que dans `/jeu-physique/`. Le jeu (`retour.js`) n'accepte qu'un chemin du site, sans `//`, sans `\` ni signe invisible, relu par le lecteur d'adresses. Un lien piégé `retour=https://…` ne mène nulle part, et le journal ne peut partir que vers `…/api/journal` du site. |
| Données d'enfant chez le parent | Le nom du dragon est échappé (`creature.js`), comme les noms d'appareils (`echapperHtml`). Le journal du jeu est écrit en `textContent`. Un enfant ne peut donc pas glisser de code dans la page du parent ni dans l'aperçu. |
| Attaque depuis un autre site | Le cookie est en `SameSite=Strict` et les corps sont en JSON : un site tiers ne peut pas agir au nom de quelqu'un de connecté. |
| Second facteur | Un code d'appareil sert une fois, meurt au cinquième essai et vit dix minutes. Le TOTP refuse le rejeu. Les compteurs sont dans les fichiers, pas dans le cookie. |

## 2. Les constats, du plus grave au plus léger

### Important — le serveur ne vérifie pas les sessions

La session est un cookie signé : le serveur sait qu'il l'a émis, et c'est tout. Il ne vérifie
ni **quand**, ni **pour qui**, ni **depuis quel appareil**.

| | Constat | Reproduit |
|---|---|---|
| **A1** | **Une session n'expire jamais côté serveur.** « Une heure sans activité » n'est qu'une consigne donnée au navigateur (`maxAge` du cookie). Un cookie copié reste valable jusqu'au prochain changement de `SESSION_SECRET`. Pour le compte **parent**, ce cookie ouvre tout **sans TOTP**. | rejoué 3 h puis 30 jours après : 200 |
| **A2** | **Retirer un appareil ne ferme pas sa session** (déjà noté le 07/12). Un téléphone perdu, retiré depuis la page du parent, garde l'appli ouverte, et sans limite de temps à cause de A1. | après le retrait de tous les appareils de l'élève : 200 |
| **A3** | **Supprimer un compte ne ferme pas sa session.** Le compte supprimé écrit encore sa progression et dépose son journal. | PUT `/api/progression` : 200, POST `/api/journal` : 200 |

**Proposition : une garde qui vérifie.** À chaque requête, la garde contrôle déjà qu'une
session existe. Elle vérifierait aussi trois choses :

1. **l'âge** : la dernière minute d'activité (`vu`, déjà dans la session) date de moins d'une
   heure ;
2. **le compte** : il existe toujours, avec le même rôle ;
3. **l'appareil** : la session retient l'appareil par lequel elle s'est ouverte, et cet appareil
   est toujours connu pour ce compte. Un compte qui exige un appareil (un élève, ou un parent qui
   a activé son TOTP) et dont la session n'en porte pas est refusé.

Si l'une manque, la session est effacée : la page part vers `/connexion` et l'API répond 401,
comme aujourd'hui au bout d'une heure. Le coût est de relire deux petits fichiers par requête ;
le serveur relit déjà `comptes.json` dans plusieurs routes.

**À la mise en ligne, chacun retape son mot de passe une fois.** Les sessions d'avant ne
portent pas d'appareil. Aucun code n'est redemandé : les appareils restent connus.

### Moyen

| | Constat | Proposition |
|---|---|---|
| **B1** | **Aucune limite d'essais à la connexion.** L'attente de 0,5 s après un échec ne gêne pas des essais lancés en parallèle. Le commentaire de `serveur.js`, « fail2ban peut s'en servir », ne correspond à rien : aucune prison ne lit ce journal. Le second facteur atténue beaucoup le risque, car un mot de passe deviné n'ouvre rien sur un appareil inconnu. Restent l'essai sans fin des mots de passe et la charge du serveur (bcrypt). C'est la « proposition 2 », en attente depuis octobre. | Une limite **dans l'appli**, en mémoire : par exemple 10 échecs en 15 min par adresse IP, puis 429. Rien à installer. Autre voie : une prison fail2ban qui lit les journaux du conteneur, ce qui demande une configuration système. |
| **B2** | **Aucun en-tête de sécurité**, et `X-Powered-By: Express` annonce le logiciel. Manquent `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` et HSTS. Le `SameSite=Strict` évite déjà l'essentiel. | Un intergiciel de quelques lignes : `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`, HSTS d'un an, et `X-Powered-By` retiré. Aucune page n'utilise d'iframe (vérifié). **La CSP plus tard, à part** : Giac (WebAssembly) demande un réglage fin et un essai dans le navigateur. |

### Mineur

| | Constat | Proposition |
|---|---|---|
| **C1** | Le corps JSON est lu **avant** la garde : un inconnu peut faire lire 1 Mo par requête au serveur. | 10 Ko pour les routes publiques, 1 Mo derrière la garde. |
| **C2** | Les réponses de l'API (progression, journal, devoirs) n'ont pas de `Cache-Control`. Sur un appareil partagé, le navigateur peut les garder. | `Cache-Control: no-store` sur `/api/…` et `/apercu/…/api/…`. |
| **C3** | Des **doublons d'adresses**, tous derrière la même garde, donc sans risque, mais à tenir en tête : `/index.html` = `/exercices`, `/parent.html` = `/parent`, `/?…` = la page des exercices. | Rediriger vers l'adresse unique, en gardant la question (`/?geste=X` → `/exercices?geste=X`) : les anciens favoris marchent encore. |
| **C4** | `X-Progression-Compte` reste facultatif « pour les pages d'avant le 28/11 ». | Le rendre obligatoire, comme pour le journal. Après A1, aucune page aussi ancienne n'a plus de session. |
| **C5** | Modifier un devoir accepte une date impossible (`2026-13-45`), que la création refuse. | La même vérification que la création, en une ligne. |
| **C6** | Un identifiant inconnu répond plus vite à la connexion (pas de bcrypt) : on peut savoir qu'un identifiant existe. Faible enjeu, les identifiants sont des prénoms. | Comparer le mot de passe à un hachage factice. |
| **C7** | `/jeu-physique/` sert aussi `maquettes/` (un `LISEZ-MOI.md`, la table du Chimiodex). Déjà noté dans `ETAT-DE-LA-PLATEFORME.md` § 6.9. | Côté jeu : retirer `public/maquettes/` du build. |

## 3. Les six points du 07/12, un par un

| Point de `routes.md` | Verdict |
|---|---|
| `client/` est servi en entier | **Sain** : rien de privé dedans (§ 1). On pourrait ajouter un essai qui n'admet dans `client/` que des `.html`, `.css`, `.js`, `.json` et des images, pour qu'un fichier posé là par mégarde se voie. |
| `/index.html` seconde adresse | C3 |
| `/?…` mène à l'ancienne page | C3 |
| `/parent` et `/parent.html` doublons | C3 |
| Le parent peut retirer n'importe quel appareil | **Voulu** : un seul parent, qui gère les appareils des enfants. La page marque déjà « celui-ci » pour qu'il ne retire pas le sien par mégarde. |
| Retirer un appareil ne ferme pas la session | A2, corrigé par la garde qui vérifie |

## 4. Proposition : une tranche « sessions et en-têtes »

En TDD, comme d'habitude : chaque constat est d'abord reproduit par un essai, puis corrigé.

1. **Lot 1 — A1, A2, A3** : la garde qui vérifie. C'est le cœur de la tranche.
2. **Lot 2 — B2, C1, C2** : les en-têtes, le corps lu après la garde, `no-store`.
3. **Lot 3 — C3 à C6** : le ménage des adresses et des vérifications.
4. **En option — B1** : la limite d'essais.

C7 se règle côté jeu, à part.

**Décisions pour Jérôme :**

1. **Plafond absolu de session**, par exemple 12 h même en jouant sans arrêt ? Avis de Claude :
   **non**. L'heure d'inactivité, vérifiée par le serveur, suffit pour une appli de famille.
2. **Tout le monde retape son mot de passe une fois** à la mise en ligne : d'accord ?
3. **B1** : une limite dans l'appli, ou fail2ban ? Avis de Claude : **dans l'appli**. C'est plus
   simple, ça se teste, et il n'y a rien à configurer sur le serveur.

**Non retenu** : invalider un cookie copié au moment de la déconnexion. Il faudrait un registre
des sessions côté serveur, et donc renoncer au cookie sans état. Après le lot 1, un cookie copié
meurt au bout d'une heure sans usage, et le parent le coupe à tout moment en retirant l'appareil.
