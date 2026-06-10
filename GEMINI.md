# Instructions pour Gemini (Projet TSP)

## 1. Contexte du Projet
- **Nom du projet :** Problème du Voyageur de Commerce (TSP - Travelling Salesperson Problem)
- **Objectif principal :** Optimiser l'affichage et les calculs du TSP. Synchroniser parfaitement la matrice des distances, le calcul du chemin minimal (coût total) et le rendu visuel (graphe des villes).
- **Fichiers clés :** `script.js` (version de base fonctionnelle) et `tsp.html` (version optimisée à corriger).

## 2. Directives de Code et d'Arborescence
- Le code doit être propre, moderne (JavaScript ES6+) et documenté avec de brefs commentaires en français.
- L'arborescence des calculs doit lier de façon stricte les données numériques (coordonnées/matrice) et l'affichage graphique (Canvas ou SVG).
- Ne pas ajouter de bibliothèques externes sans mon accord écrit dans le chat.

## 3. Format des Réponses de l'IA
- Reste concis : donne la solution technique ou le bloc de code corrigé en premier, puis explique brièvement les modifications.
- Si une modification est nécessaire dans un fichier existant, montre uniquement les lignes à changer pour faciliter l'insertion.
- Communique toujours en français.

## 4. Gestion des Bugs et Apprentissage Continu (Bug Log)
- **Règle absolue :** Chaque fois que nous rencontrons un bug, une erreur d'arborescence, ou un problème de calcul/affichage (ex: désynchronisation entre matrice et graphe) et que nous le résolvons, tu dois mettre à jour ce fichier `GEMINI.md`.
- **Action de l'agent :** Ajoute une entrée tout en bas dans la section "6. Historique des résolutions (Bug Log)" en respectant scrupuleusement la structure suivante :
  - **Problème :** [Erreur rencontrée ou comportement anormal observé]
  - **Cause :** [Pourquoi cela ne fonctionnait pas techniquement]
  - **Solution validée :** [Le code exact ou la correction appliquée pour résoudre le problème]
- **Consultation obligatoire :** Avant de proposer une modification dans notre chat, vérifie toujours l'historique ci-dessous pour ne jamais proposer une approche qui a déjà échoué.

## 5. Spécifications de l'Interface Visuelle Attendue
- Une matrice/grille des distances claire et accessible.
- Un graphe visuel représentant les villes interconnectées par des chemins.
- Une zone de texte affichant les détails des calculs (coût total du trajet minimal).

## 6. Historique des résolutions (Bug Log)
- **Problème :** Désynchronisation entre la matrice des distances, l'arborescence de décision et le graphe visuel dans `tsp.html`.
- **Cause :** Utilisation de logiques de calcul divergentes entre `script.js` et `tsp.html`, et ID de conteneurs HTML non alignés avec les fonctions de rendu (ex: `#tree-wrap` vs `#tree-visualization`).
- **Solution validée :** Unification de la logique algorithmique (réduction, regrets, anti-retour) basée sur `script.js`, intégration de `style.css` pour un rendu de l'arbre par bulles HTML, et synchronisation systématique des trois panneaux via une fonction `renderAll()` pilotée par un historique d'étapes de simulation.


        [INFINITY, 6, 7, 3, 1, 3],
        [7, INFINITY, 8, 2, 9, 7],
        [5, 10, INFINITY, 10, 1, 7],
        [8, 6, 5, INFINITY, 5, 1],
        [7, 7, 6, 7, INFINITY, 4],
        [9, 8, 8, 5, 3, INFINITY]