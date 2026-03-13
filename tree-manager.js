// /**
//  * ROLE : Piloter l'affichage visuel de l'arbre
//  * TRAITEMENT : Crée des éléments HTML pour chaque étape de l'algorithme
//  */
// /**
//  * ROLE : Créer le nœud de gauche (On refuse l'arc)
//  * TRAITEMENT : Met la case à l'infini et ajoute le regret à la borne
//  */

// /**
//  * ROLE : Créer le nœud de droite (On valide l'arc)
//  * TRAITEMENT : Supprime ligne/colonne, bloque le retour et réduit la matrice
//  */
// function createInclusionNode(parentNode, arc) {
//     // 1. Copie de la matrice
//     let newMatrix = parentNode.matrix.map(row => [...row]);
//     const size = newMatrix.length;

//     // 2. Supprimer la ligne u et la colonne v (on les met à l'infini)
//     for (let k = 0; k < size; k++) {
//         newMatrix[arc.row][k] = INFINITY; // Bloque la ligne
//         newMatrix[k][arc.col] = INFINITY; // Bloque la colonne
//     }

//     // 3. Règle ANTI-RETOUR : Si on fait A->B, on interdit B->A
//     newMatrix[arc.col][arc.row] = INFINITY;

//     // 4. Réduction de la nouvelle matrice (Transition 1)
//     let reduction = reduceMatrix(newMatrix);
    
//     // 5. Calcul de la borne (Borne parent + Coût de la nouvelle réduction)
//     let newBound = parentNode.bound + reduction.cost;

//     return {
//         id: Date.now() + Math.random(),
//         matrix: reduction.matrix,
//         bound: newBound,
//         path: [...parentNode.path, `${cities[arc.row]}->${cities[arc.col]}`],
//         type: "Inclusion",
//         color: "primary" // Bleu pour l'interface
//     };
// }

// function createExclusionNode(parentNode, arc) {
//     // 1. Copie de la matrice du parent
//     let newMatrix = parentNode.matrix.map(row => [...row]);
    
//     // 2. Application de l'exclusion : on interdit cet arc
//     newMatrix[arc.row][arc.col] = INFINITY;
    
//     // 3. Calcul de la nouvelle borne (Borne parent + Regret)
//     // Pourquoi : Le regret est le coût minimum si on évite ce zéro.
//     let newBound = parentNode.bound + arc.regret;

//     return {
//         id: Date.now() + Math.random(), // ID unique pour le DOM
//         matrix: newMatrix,
//         bound: newBound,
//         path: [...parentNode.path], // Le chemin ne change pas
//         type: "Exclusion",
//         color: "danger" // Rouge pour l'interface
//     };
// }


// function renderNodeDynamic(node, parentId = 'tree-visualization') {
//     const container = document.getElementById(parentId);
    
//     // 1. Création du conteneur de nœud
//     const nodeWrapper = document.createElement('div');
//     nodeWrapper.className = 'node-wrapper animate-fade-in'; 
//     nodeWrapper.id = `node-${node.id}`;

//     // 2. Construction du contenu de la bulle (le coût)
//     nodeWrapper.innerHTML = `
//         <div class="node-info">
//             ${node.type ? `<span class="branch-label">${node.type}</span>` : ''}
//             <div class="node-bubble border-${node.color || 'dark'}">
//                 ${node.bound}
//             </div>
//             <small class="text-muted">${node.path.slice(-1) || 'Racine'}</small>
//         </div>
//     `;

//     // 3. Sortie : Ajout physique dans le DOM
//     container.appendChild(nodeWrapper);
// }

// /**
//  * ROLE : Simuler l'étape suivante (Transition de la boucle vers l'UI)
//  */
// function handleSimulationStep() {
//     // SORTIE : On prend le prochain nœud à traiter dans la queue
//     if (queue.length === 0) return;
    
//     let current = queue.shift(); // Extraction
    
//     // TRAITEMENT : Calcul des enfants via l'algorithme de Little
//     let bestArc = getBestArc(current.matrix);
    
//     // Création des objets de données pour les enfants
//     let rightChild = createInclusionNode(current, bestArc); // Branche "OUI"
//     let leftChild = createExclusionNode(current, bestArc);  // Branche "NON"

//     // AFFICHAGE : On dessine les deux nouveaux nœuds
//     renderNodeDynamic(leftChild, 'tree-visualization');
//     renderNodeDynamic(rightChild, 'tree-visualization');
    
//     // MISE À JOUR : On remet les enfants dans la queue pour la suite
//     queue.push(leftChild, rightChild);
//     queue.sort((a, b) => a.bound - b.bound); // Tri pour le Best-First Search
// }