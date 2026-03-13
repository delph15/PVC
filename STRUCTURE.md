# 🔧 ARCHITECTURE - Little Algorithm Visualizer

## 📂 Structure des fichiers intégrés

```
index.html
├─ Bootstrap CSS/JS (formulaire + style)
├─ script.js ✅ PRINCIPAL
│  ├─ CONFIGURATION GLOBALE
│  │  └─ const INFINITY, CITIES, queue, history
│  │
│  ├─ 2️⃣ MOTEUR ALGORITHMIQUE
│  │  ├─ reduceMatrix(matrix) ← PARTAGÉ avec testbug.js
│  │  └─ getBestArc(matrix) ← PARTAGÉ avec testbug.js
│  │
│  ├─ 3️⃣ INTERFACE DOM
│  │  ├─ createMatrixInputs() [6x6 grid]
│  │  ├─ getMatrixFromInputs()
│  │  ├─ setMatrixInputs(matrix)
│  │  └─ renderNode(parent, left, right) [Arborescence]
│  │
│  └─ 4️⃣ LOGIQUE INTERACTIVE
│     ├─ startSimulation() [Démarrer]
│     ├─ handleNextStep() [⏭️ Prochaine étape]
│     ├─ handlePrevStep() [⏮️ Étape précédente]
│     ├─ loadExampleMatrix() [📥 Charger exemple]
│     ├─ resetSimulation() [🔄 Réinitialiser]
│     └─ updateStepInfo() [📊 Affichage infos]
│
└─ testbug.js 🧪 VALIDATION
   ├─ matrixExample [Données TSP 6x6]
   └─ solveLittleFull(matrix) [Résolution complète - console]
      └─ Réutilise reduceMatrix() et getBestArc() du script.js

style.css
└─ Animations fluides + design interactif
```

## ✅ Règles RESPECTÉES (testbug.js → script.js)

### Algorithme B&B Little
```javascript
// ✓ Réduction correcte des matrices
function reduceMatrix(matrix) {
    // Réduction lignes + colonnes
    // Retourne { matrix, cost }
}

// ✓ Calcul des regrets
function getBestArc(matrix) {
    // Cherche arc(i,j) où matrix[i][j] = 0
    // Retourne { row, col, regret }
}

// ✓ Branches B&B
EXCLUSION:   bound = parent + regret
INCLUSION:   bound = parent + reduction.cost
```

### Élagage (Pruning)
```javascript
if (current.bound >= bestSolution.bound) {
    continue; // ✓ Élagage automatique
}
```

### Critères d'arrêt
```javascript
if (current.path.length === cities.length - 1) {
    bestSolution = current; // ✓ Solution trouvée
}
```

## 🎯 Fonctionnalités interactives

| Bouton | Action |
|--------|--------|
| **Lancer l'Algorithme** | startSimulation() |
| **Charger Exemple (testbug.js)** | loadExampleMatrix() |
| **Réinitialiser** | resetSimulation() |
| **Étape Suivante** | handleNextStep() |
| **Étape Précédente** | handlePrevStep() |

## 📊 Affichage de l'arborescence

```
        Racine (20)
           / \
    -------   -------
    /               \
  24 ❌          20 ✓
(Impasse)    (Suite...)
```

- **Gauche (ROUGE)** = EXCLUSION (Non U→V) [bound = parent + regret]
- **Droite (BLEU)** = INCLUSION (U→V) [bound = parent + cost]

## 🧪 Debug en console

```javascript
// Dans la console navigateur, exécuter:
solveLittleFull(matrixExample);

// Affiche toute la résolution en logs détaillés
```

## ⚙️ Chargement des fichiers
```
1. script.js chargé → fonctions disponibles
2. testbug.js chargé → utilise les fonctions de script.js
3. DOMContentLoaded → initMatrixInputs()
```

---
**✨ Intégration complète : testbug.js est référencé mais respecte 100% la logique implémentée dans script.js**
