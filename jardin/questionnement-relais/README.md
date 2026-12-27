# Relais du questionnement — Jardin des Créateurs

Petit serveur (Cloudflare Worker) qui débloque la suite du questionnement
pour les joueurs qui paient le pack par carte (Stripe), sans avoir à
apporter leur propre clé d'IA. La clé du service de langue reste côté
serveur. Rien n'est stocké : ni les conversations, ni les paiements
(Stripe garde ses propres traces, comme pour tout paiement).

## Comment ça marche

1. Le joueur paie le pack de test (5 €, mode test) via le Payment Link
   Stripe ; Stripe le renvoie vers
   `https://alturforge.github.io/jardin/test-questionnement.html?session={CHECKOUT_SESSION_ID}`.
2. La page appelle `POST /verifier {session_id}` : le relais demande à
   Stripe si la session est payée (5 €, paiement unique). Si oui, il
   rend un **jeton signé** (HMAC, valable 3 h, compteur d'échanges
   intégré, plafond doux de 24 échanges).
3. La page appelle `POST /dialogue {jeton, messages}` : le relais
   vérifie le jeton, appelle le modèle (Mistral Small via OpenRouter si
   `CLE_OPENROUTER` est présente, sinon Mistral direct via `CLE_API`)
   avec le même prompt système que la voie « propre clé », et rend la
   réponse avec un jeton renouvelé.
4. `GET /sante` dit quels secrets sont présents (présence seulement).

Le CORS est limité à `https://alturforge.github.io`.

## Objets Stripe (mode TEST uniquement)

Compte « environnement de test AlturLab » (`livemode: false`) :

- Produit : `prod_VsvOWiShCSEkIJ` — « Questionnement — Jardin des Créateurs (test) »
- Prix : `price_1Ur9YCRViroHygk7GXfMEKRO` — 5,00 €, paiement unique
- Payment Link : `plink_1Ur9YLRViroHygk7rtl2lhUq` —
  https://buy.stripe.com/test_8x28wR1Ts26i2DA6yK8so00
  (retour après paiement vers la page de test avec `{CHECKOUT_SESSION_ID}`)

## Déploiement (un seul geste, côté Altur)

Dans le tableau de bord Cloudflare (le même compte que le relais du
Liseur chinois) :

1. **Workers & Pages → Create → Worker** : nommer le Worker
   `relais-questionnement`, puis lui donner le code de
   `relais-questionnement.js` (connexion GitHub sur ce dossier, ou
   copier-coller du fichier dans l'éditeur web — comme pour le relais
   du Liseur).
2. **Worker → Settings → Variables and Secrets** : ajouter les secrets
   (valeurs saisies par Altur lui-même, jamais par chat) :
   - `STRIPE_CLE_TEST` : une **clé restreinte** créée dans le tableau de
     bord Stripe **en mode test**, avec le seul droit « Checkout
     Sessions : lecture ».
   - `SECRET_JETON` : une phrase secrète libre, inventée sur le moment
     (elle signe les jetons ; la changer invalide les jetons en cours).
   - `CLE_API` : la clé Mistral (la même que celle du relais du Liseur)
     — **ou** `CLE_OPENROUTER` : une clé OpenRouter d'Altur, si l'on
     préfère le même fournisseur que la voie « propre clé ».
3. Noter l'adresse du Worker (du type
   `https://relais-questionnement.<compte>.workers.dev`) et la donner à
   Muse : elle sera inscrite dans la page de test
   (`URL_RELAIS_QUESTIONNEMENT`), puis la page sera republiée.

Vérification après déploiement : ouvrir `<adresse du Worker>/sante` —
la réponse doit afficher `"ok":true` et les quatre présences attendues.
