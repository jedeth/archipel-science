# Sécurité — appareils de confiance et TOTP — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** un mot de passe ne suffit plus depuis un appareil inconnu : code lu
sur la page parent pour un enfant, TOTP pour le parent ; l'appareil devient de
confiance (cookie signé, sans expiration, révocable depuis la page parent).
Personne n'est enfermé dehors par la mise à jour.

**Architecture :** `outils/securite.js` (pur : base32, HOTP/TOTP, codes,
signatures, nom d'appareil), `serveur.js` (fichier `appareils.json`, flux à
deux étapes, routes parent), `outils/compte.js` (quatre commandes),
`client/connexion.html` (seconde étape), `prive/parent.html` + `client/js/parent.js`
(section Appareils), `outils/sauvegarde.sh` inchangé (il copie tout `data/`).

**Tech Stack :** Node 20, `node:crypto`, Express 5, cookie-session ; aucune dépendance nouvelle.

**Spec :** `docs/superpowers/specs/2026-11-05-securite-appareils-totp-design.md`

## Global Constraints

- **Le cookie `appareil` n'est lu qu'après un mot de passe juste.** Jamais avant.
- **Comparaisons en temps constant** pour tout secret (codes, signatures, TOTP).
- **Un parent sans TOTP entre** comme aujourd'hui, avec avertissement. Un
  fichier `appareils.json` absent ou abîmé vaut « aucun appareil » : on ne
  plante pas, on redemande un second facteur.
- **`DATA` honoré** par toute commande de `compte.js` (piège du 13/10).
- **Les tests n'écrivent que dans un dossier temporaire.** Les tests de serveur
  existants restent verts ; la connexion de test pose un cookie d'appareil
  quand il le faut (helper), sans toucher aux assertions d'avant.
- Commentaires exhaustifs en français ; `npm test` vert à chaque tâche ; un
  commit par tâche ; vérification visuelle avant d'annoncer un rendu.

## Review Focus

1. **Rejeu d'un TOTP** : le même code dans la fenêtre ± 1 est refusé la seconde
   fois (`dernierPas` écrit dans `comptes.json` avant de répondre). → Tâche 1, 2.
2. **Cookie d'un autre compte** : Côme connecté sur le téléphone de Saul →
   second facteur, et le cookie de Saul n'est pas écrasé avant succès. → Tâche 2.
3. **Pré-session** : expirée après dix minutes ; un `/api/*` du jeu avec une
   pré-session seule reste 401 (la garde ne regarde que `identifiant`). → Tâche 2.
4. **Cinquième échec** : le code enfant meurt dans le fichier, pas seulement
   en mémoire ; le compteur survit à un redémarrage. → Tâche 2.
5. **Signature de cookie** : tronquée, modifiée, id inconnu, id révoqué → inconnu. → Tâche 1, 2.
6. **Un code enfant n'est rendu qu'une fois** par `POST /api/parent/codes/:eleve` ;
   `GET` ne le rend jamais. → Tâche 2.
7. **`connexion.html`** : un échec de second facteur n'efface pas le mot de
   passe tapé ; après cinq échecs parent, retour à l'étape mot de passe avec
   un message clair. → Tâche 4.

## Structure des fichiers

```
outils/securite.js                  base32, HOTP/TOTP, codes, signatures, nom d'appareil   (nouveau)
test/securite.test.js               vecteurs RFC 6238, fenêtre, rejeu, base32, signatures   (nouveau)
serveur.js                          appareils.json, /api/connexion à deux étapes, routes parent, avertissement
test/serveur.test.js                le flux complet (étendu)
outils/compte.js, test/compte.test.js   totp, appareils, revoquer, code
client/connexion.html               la seconde étape
prive/parent.html, client/js/parent.js, client/style.css   section Appareils, bandeau TOTP
README.md, REPRISE.md, docs/documentation-plateforme.md, registre d'exécution
```

---

### Task 1 : `outils/securite.js`

- [ ] **Step 1 : le test.** Base32 aller-retour (RFC 4648, sans `=`) ; HOTP/TOTP
  sur les vecteurs de la RFC 6238 (secret `12345678901234567890`, SHA1, six
  derniers chiffres) ; `verifierTotp` : juste, ± 1 pas, ± 2 refusé, rejeu refusé
  par `dernierPas` ; codes de secours (8, forme `xxxx-xxxx`) ; `hacherCode` ;
  `signerAppareil`/`lireCookieAppareil` (juste, tronqué, modifié, autre secret) ;
  `nomAppareil` sur trois User-Agent.
- [ ] **Step 2 : le module.** Pur, `node:crypto` seulement.
- [ ] **Step 3 :** `npm test`, commit.

### Task 2 : le serveur

- [ ] **Step 1 : les tests** (serveur.test.js, nouveau bloc) : les cas de la
  conception §7, avec un helper `connexionComplete(identifiant, mdp)` qui joue
  le second facteur (code pris dans le fichier via `POST /api/parent/codes`
  d'un parent connecté, ou TOTP calculé) et rend les cookies ; les tests
  existants utilisent ce helper là où ils ouvraient une session.
- [ ] **Step 2 :** `serveur.js` : `lireAppareils`/`ecrireAppareils`, cookie
  `appareil`, flux à deux étapes, routes parent, `avertissement` dans `/api/compte`.
- [ ] **Step 3 :** `npm test`, commit.

### Task 3 : `compte.js`

- [ ] Fonctions pures testées : `activerTotp(comptes, identifiant)` → nouvelle
  liste + { secret, codesSecours en clair } ; `revoquerAppareil`, `genererCode`
  sur la structure du fichier d'appareils. Commandes `totp`, `appareils`,
  `revoquer`, `code`. Commit.

### Task 4 : les pages

- [ ] `connexion.html` : la seconde étape. `parent.html`/`parent.js` : section
  Appareils (liste, Retirer, Autoriser un nouvel appareil avec compte à
  rebours), bandeau TOTP. CSS. Captures 390 px clair/sombre, lues. Commit.

### Task 5 : documentation et relecture

- [ ] README (mise en service, commandes), journal de bord, REPRISE.md,
  registre ; relecture neuve ; Important reproduits puis corrigés ; fusion.

## Après le plan

Jérôme active son TOTP **avant** la reconstruction (`compte.js totp jerome`
dans le conteneur actuel), puis reconstruit, puis donne un code à chaque enfant.
