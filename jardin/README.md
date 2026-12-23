# Le Jardin des Créateurs — paquet de publication GitHub (préparé le 2026-12-23)

Version web autonome de la séquence jouable, prête à déposer dans le dépôt
`AlturForge/alturforge.github.io` (future adresse : jeu.alturlab.org).
**Rien n'a été poussé** : la publication attend le test d'Altur et sa validation.

## Structure

```
index.html                  La séquence jouable (un seul fichier : lecteur, graphe des nœuds, progression locale)
portail/index.html          Le Portail des créateurs (page validée par Altur ; son lien « retour » pointe vers ../index.html)
assets/video/<noeud>-16x9.mp4 et -9x16.mp4
                            Les scènes en versions web (960×540 / 540×960, H.264, AAC mono)
assets/img/poster-*.jpg     L'affiche de chaque vidéo (affichée avant lecture)
assets/img/sas-reference-altur-v2.jpg   La salle d'embarquement (portes cliquables)
assets/img/poste-panneau.jpg           Le tableau de bord v4 (pyramide avec Origine Zone)
assets/img/cockpit-large.jpg, siege-assise-16x9.jpg, siege-assise-9x16.jpg   Arrivée au poste en 3 images
assets/img/parfum-guitare-bulles.jpg    L'apparition du Parfum
assets/manifest.json        Durées et poids de chaque vidéo
```

Chargement progressif : les vidéos sont en fichiers séparés avec `preload="metadata"` —
le visiteur ne télécharge que la scène qu'il regarde. Aucun gros export monolithique.

## Le voyage (graphe)

Accueil (ancienne introduction) → Aéroport (salle d'embarquement : 3 portes cliquables
Radeau des Cimes / Dauphin d'Or / Arcatur ; plaques Portail des créateurs, The Work
(lien externe thework.com), Épistémologie) → branches Radeau (sphères, curseur doré
Noosphère–Gaïa–Akasha), Dauphin (Vagabond version courte, Alix × Léane-Akasha,
panneau de navigation sur l'image validée par Altur — six Zones + curseur trois
positions), Arcatur (Albatur costume, dialogue avec Léane-Noosphère, poste de
pilotage et ses six Zones : Matrix, IA, Meme + bibliographie, Origine + liens,
Religion, Ta Création + Portail).
Chaque Zone s'ouvre par son logo EN GRAND (écran d'arrivée à l'emblème ; pour Matrix,
son mini-clip logo + jingle) — décision d'Altur du 2026-12-23 : les logos sont une
pièce centrale du jeu. Le panneau du Dauphin recevra la version renforcée des boutons
(en production) aux mêmes emplacements.
Retour à la salle possible en fin de chaque branche. Cathédrale de Brume non intégrée.

## Publication (à faire après validation d'Altur)

1. Déposer le contenu de ce dossier à la racine du dépôt `alturforge.github.io`
   (ou dans un sous-dossier dédié, p. ex. `jardin/`, si la racine doit rester libre).
2. Vérifier la page publiée sur téléphone et ordinateur.
3. Repointage DNS : faire pointer `jeu.alturlab.org` vers la page publiée
   (simple note — aucune action DNS n'est faite ici).
