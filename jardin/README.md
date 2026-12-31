# Le Jardin des Créateurs

Un jeu en ligne pour regarder ses croyances en face — et en créer de nouvelles.
Pas d'inscription, rien à télécharger, c'est gratuit.

**Jouer : https://jeu.alturlab.org** (en ligne depuis le 23 décembre 2026)

Le voyage : un Aéroport, trois vaisseaux, des Zones de croyances (Origine, Meme,
Religion, IA, Matrix, Ta Création…), des capitaines et des guides. Chaque étape
est une scène — un « nœud » du voyage.

---

## Exposer votre travail dans le Jardin — guide pour les créatrices et créateurs

Le Jardin accueille le travail d'autres créateurs : artistes, thérapeutes,
chercheurs, auteurs… Vous pouvez y exposer votre approche **en détail**, sous
forme de scènes jouées par les personnages du voyage, et le visiteur qui le
souhaite ressort du jeu vers votre activité réelle.

### Trois façons de participer

**1. Accompagnée** — vous apportez vos textes, vos images et vos idées ;
la production (voix, montage, intégration) est faite avec l'équipe du Jardin,
comme décrit plus bas.

**2. Autonome, si vous avez des capacités techniques — ou un webmaster.**
Vous pouvez préparer vous-même vos scènes, prêtes à brancher, et avancer seule
sur votre partie. Le dépôt du jeu est public : vous pouvez lire le code,
voir comment chaque scène est faite, et préparer la vôtre sur le même modèle.

Pour une intégration directe, livrez un **paquet complet** :

- le nom du nœud (un mot, en minuscules, sans espaces — ex. `nadia`) ;
- les deux vidéos : `<noeud>-16x9.mp4` (960×540) et `<noeud>-9x16.mp4`
  (540×960), H.264 + AAC, aussi légères que possible ;
- les deux affiches : `poster-<noeud>-16x9.jpg` et `poster-<noeud>-9x16.jpg` ;
- la durée de chaque vidéo (en secondes) et son poids (en octets) —
  ce sont les deux valeurs à inscrire dans `assets/manifest.json` ;
- le point d'accroche : à partir de quel écran on arrive chez vous
  (une Zone, un vaisseau, le Portail des créateurs…) et vers où l'on repart ;
- vos textes d'écran (titre de la scène, boutons, légendes) ;
- votre lien de sortie, vers votre activité réelle.

De notre côté, il ne reste alors qu'à brancher le nœud dans le graphe
(le fichier `index.html`), vérifier la scène sur la page réellement servie,
et publier. Si votre webmaster veut aller plus loin et proposer directement
la modification du graphe, c'est possible aussi : la branche proposée est
relue avant mise en ligne, et la validation des textes reste commune,
comme pour tout le monde.

**3. Accès direct au dépôt, pour les personnes de confiance.**
Si vous travaillez régulièrement avec le Jardin, vous pouvez recevoir un
accès au dépôt GitHub du jeu (une invitation de collaborateur, avec vos
propres identifiants) et **ajouter vos scènes vous-même** : déposer les
vidéos et les affiches dans `assets/`, mettre à jour `assets/manifest.json`,
et brancher votre nœud dans le graphe de `index.html`, en suivant les
conventions de nommage décrites plus bas. Chaque ajout est ensuite vérifié
sur la page réellement servie, comme tout le reste du jeu. La validation
des textes reste commune, et l'accord de la personne exposée reste requis
pour ses images, sa voix et ses textes.

### L'exemple d'une psychologue

Une psychologue peut, par exemple :

- raconter sa méthode dans un **dialogue** avec un personnage du Jardin
  (sa pratique devient une scène du voyage, pas une page de publicité) ;
- présenter ses **concepts** un par un, chacun dans une scène courte ;
- disposer d'une **branche à son nom** — un « jardin de personne » rattaché
  à une Zone ;
- et, à la fin du parcours, le jeu fait sa « queue de poisson » : il renvoie
  le visiteur **vers le réel** — un lien vers ses vraies consultations.
  Le Jardin ne fait pas de thérapie : il donne à réfléchir, puis il rend
  la main au réel.

*Exemple en cours : Nadia Nibelungen, psychologue — une scène de dialogue avec
Erwin Schrödinger à bord de l'Arcature : les moteurs à matière noire,
l'entropie négative, puis, par glissement, son travail de psychologue sur les
schémas conditionnés.*

### Les formes possibles

1. **Une scène de dialogue** — deux personnages, images ou film, voix.
2. **Un discours** — un personnage-guide présente votre approche.
3. **Un jardin de personne** — une petite branche à votre nom, avec vos
   images et vos textes.
4. **Une page d'exposé** — texte et images, accessible depuis le Portail
   des créateurs (déjà dans le jeu).

### Ce qu'il faut fournir

- **Les textes d'abord.** Tout texte est écrit et validé ensemble *avant*
  toute voix et toute production. Rien n'est publié sans votre accord
  sur le texte final.
- **Des images** qui vous représentent (JPG ou PNG, portrait ou paysage) —
  ou on les crée avec vous.
- **Des vidéos si vous en avez** (MP4, H.264). Sinon, elles sont produites
  à partir de vos images.
- **Votre voix, au choix** : vous filmer vous-même ; une voix synthétique
  de catalogue ; ou une voix clonée à partir d'un échantillon — uniquement
  avec votre accord explicite.
- **Votre lien de sortie** : le site ou la page vers laquelle le jeu
  renverra les visiteurs à la fin de votre parcours.

Vos visages, votre voix, vos textes et vos images ne sont utilisés qu'avec
votre autorisation, et vous gardez vos droits dessus.

### Comment ça s'intègre, techniquement

- Le jeu tient dans **un seul fichier `index.html`** qui contient le graphe
  des nœuds : chaque scène est un nœud, relié aux autres par les choix
  du visiteur.
- Chaque scène vidéo existe en deux orientations, nommées par le nœud :
  `assets/video/<noeud>-16x9.mp4` (960×540) et `assets/video/<noeud>-9x16.mp4`
  (540×960), en H.264 + AAC. Son affiche — l'image affichée avant lecture —
  va dans `assets/img/poster-<noeud>-16x9.jpg` et `poster-<noeud>-9x16.jpg`.
- `assets/manifest.json` déclare la durée et le poids de chaque vidéo.
- Le chargement est **progressif** (`preload="metadata"`) : le visiteur ne
  télécharge que la scène qu'il regarde. Beaucoup de visiteurs sont sur
  téléphone mobile : gardez les fichiers légers.
- **Aucun compte visiteur, aucune donnée stockée** : la progression du
  visiteur reste dans son navigateur, rien ne part sur un serveur.

### Le parcours, en pratique

1. Vous proposez votre idée et vos matériaux.
2. On écrit et on valide les textes ensemble.
3. Production : images, voix, montage.
4. Vous relisez votre scène en ligne, sur la page réelle.
5. Ouverture publique — seulement après votre accord.

---

## Structure technique du jeu

```
index.html                  La séquence jouable (un seul fichier : lecteur, graphe des nœuds, progression locale)
portail/index.html          Le Portail des créateurs (son lien « retour » pointe vers ../index.html)
assets/video/<noeud>-16x9.mp4 et -9x16.mp4
                            Les scènes en versions web (960×540 / 540×960, H.264, AAC)
assets/img/poster-*.jpg     L'affiche de chaque vidéo (affichée avant lecture)
assets/img/logo-*.jpg       Les logos des Zones, affichés en grand à l'arrivée dans chaque Zone
assets/manifest.json        Durées et poids de chaque vidéo
```

### Le voyage (graphe)

Accueil (ancienne introduction) → Aéroport (salle d'embarquement : 3 portes
cliquables — Radeau des Cimes / Dauphin d'Or / Arcature du capitaine
Albatros ; plaques Portail des créateurs, The Work (lien externe
thework.com), Épistémologie) → branches Radeau (sphères, curseur doré
Noosphère–Gaïa–Akasha), Dauphin (panneau de navigation, six Zones + curseur
trois positions), Arcature (poste de pilotage et ses Zones : Matrix, IA,
Meme, Origine, Religion, Ta Création). Chaque Zone s'ouvre par son logo
en grand. Retour à la salle possible en fin de chaque branche.

À chaque arrivée de vaisseau, le visiteur peut aussi poser **une question**
gratuite au guide de bord (une seule, sans compte ni paiement).

## Publication

- Page publiée : https://jeu.alturlab.org — dépôt
  `AlturForge/alturforge.github.io`, dossier `jardin/`.
- Toute modification est déposée dans ce dépôt, puis vérifiée sur la page
  réellement servie (liens, parcours depuis l'accueil, poids des fichiers).
