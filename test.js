// /**
//  * DONNÉES DE TEST : Matrice du document (Villes A, B, C, D, E, F)
//  * On utilise 999 pour représenter l'Infini (∞)
//  */
// const INFINITY = 999;

// const matrixExample = [
//     [INFINITY, 6, 7, 3, 1, 3], // A
//     [7, INFINITY, 8, 2, 9, 7], // B
//     [5, 10, INFINITY, 10, 1, 7], // C
//     [8, 6, 5, INFINITY, 5, 1], // D
//     [7, 7, 6, 7, INFINITY, 4], // E
//     [9, 8, 8, 5, 3, INFINITY]  // F
// ];

// const cities = ['A', 'B', 'C', 'D', 'E', 'F'];

// /**
//  * 1. RÉDUCTION DE LA MATRICE (Bloc 1)
//  */
// function reduceMatrix(matrix) {
//     let reductionCost = 0;
//     const size = matrix.length;
//     let newMatrix = matrix.map(row => [...row]);

//     // Réduction des lignes
//     for (let i = 0; i < size; i++) {
//         const minRow = Math.min(...newMatrix[i]);
//         if (minRow !== INFINITY && minRow > 0) {
//             reductionCost += minRow;
//             for (let j = 0; j < size; j++) {
//                 if (newMatrix[i][j] !== INFINITY) newMatrix[i][j] -= minRow;
//             }
//         }
//     }

//     // Réduction des colonnes
//     for (let j = 0; j < size; j++) {
//         let minCol = INFINITY;
//         for (let i = 0; i < size; i++) {
//             minCol = Math.min(minCol, newMatrix[i][j]);
//         }
//         if (minCol !== INFINITY && minCol > 0) {
//             reductionCost += minCol;
//             for (let i = 0; i < size; i++) {
//                 if (newMatrix[i][j] !== INFINITY) newMatrix[i][j] -= minCol;
//             }
//         }
//     }

//     return { reducedMatrix: newMatrix, cost: reductionCost };
// }

// /**
//  * 2. CALCUL DES REGRETS (Bloc 2)
//  */
// function calculateRegrets(matrix) {
//     const size = matrix.length;
//     let regrets = [];

//     for (let i = 0; i < size; i++) {
//         for (let j = 0; j < size; j++) {
//             if (matrix[i][j] === 0) {
//                 // Min de la ligne (hors actuel)
//                 let rowValues = [...matrix[i]];
//                 rowValues.splice(j, 1);
//                 let minRow = Math.min(...rowValues);

//                 // Min de la colonne (hors actuel)
//                 let colValues = [];
//                 for (let k = 0; k < size; k++) {
//                     if (k !== i) colValues.push(matrix[k][j]);
//                 }
//                 let minCol = Math.min(...colValues);

//                 regrets.push({
//                     arc: `${cities[i]}->${cities[j]}`,
//                     row: i,
//                     col: j,
//                     value: minRow + minCol
//                 });
//             }
//         }
//     }
//     return regrets.sort((a, b) => b.value - a.value); // Trie du plus grand au plus petit
// }

// // --- EXÉCUTION DU TEST ---
// console.log("--- TEST ALGORITHME DE LITTLE (BLOC 1 & 2) ---");

// const result = reduceMatrix(matrixExample);
// console.log("1. Borne Inférieure (Root) :", result.cost); 
// // Doit afficher 20 selon le PDF (1+2+1+1+4+3 pour les lignes, puis les colonnes)

// console.table(result.reducedMatrix); // Affiche la matrice réduite

// const allRegrets = calculateRegrets(result.reducedMatrix);
// console.log("2. Calcul des regrets (Top 3) :");
// console.table(allRegrets.slice(0, 3)); 

// const best = allRegrets[0];
// console.log(`L'arc à séparer est : ${best.arc} avec un regret de ${best.value}`);

const INFINITY = 999;
const cities = ['A', 'B', 'C', 'D', 'E', 'F'];
const matrixExample = [
    [INFINITY, 6, 7, 3, 1, 3],
    [7, INFINITY, 8, 2, 9, 7],
    [5, 10, INFINITY, 10, 1, 7],
    [8, 6, 5, INFINITY, 5, 1],
    [7, 7, 6, 7, INFINITY, 4],
    [9, 8, 8, 5, 3, INFINITY]
];

/**
 * FONCTION : reduceMatrix
 * ROLE : Transformation mathématique (Transition 1)
 * ENTREE : Une matrice de coûts.
 * TRAITEMENT : Soustrait le minimum de chaque ligne et de chaque colonne.
 * SORTIE : La matrice réduite et le coût total de la réduction (la "borne").
 * POURQUOI : Pour faire apparaître des '0' (chemins potentiels) et calculer la valeur de la bulle dans l'arbre.
 */
function reduceMatrix(matrix) {
    let cost = 0;
    let newMatrix = matrix.map(row => [...row]); // Copie pour ne pas casser l'original
    const size = newMatrix.length;

    // Réduction par lignes : on cherche le plus petit de chaque rangée
    for (let i = 0; i < size; i++) {
        let min = Math.min(...newMatrix[i]);
        if (min > 0 && min < INFINITY) {
            cost += min;
            newMatrix[i] = newMatrix[i].map(v => v === INFINITY ? INFINITY : v - min);
        }
    }
    // Réduction par colonnes : on cherche le plus petit de chaque colonne
    for (let j = 0; j < size; j++) {
        let min = INFINITY;
        for (let i = 0; i < size; i++) min = Math.min(min, newMatrix[i][j]);
        if (min > 0 && min < INFINITY) {
            cost += min;
            for (let i = 0; i < size; i++) {
                if (newMatrix[i][j] !== INFINITY) newMatrix[i][j] -= min;
            }
        }
    }
    return { matrix: newMatrix, cost };
}

/**
 * FONCTION : getBestArc
 * ROLE : Analyse de décision (Transition 2)
 * ENTREE : La matrice réduite.
 * TRAITEMENT : Calcule le "regret" pour chaque zéro (somme des deuxièmes minimums ligne/colonne).
 * SORTIE : L'arc (ligne, colonne) qui a le plus grand regret.
 * POURQUOI : C'est le "pivot". Si on ne prend pas cet arc, la borne augmentera beaucoup. 
 * C'est ce qui crée la séparation Gauche/Droite.
 */
function getBestArc(matrix) {
    let best = { row: -1, col: -1, regret: -1 };
    for (let i = 0; i < matrix.length; i++) {
        for (let j = 0; j < matrix[i].length; j++) {
            if (matrix[i][j] === 0) {
                // On isole les valeurs de la ligne et de la colonne pour trouver les voisins du zéro
                let rowVals = [...matrix[i]]; rowVals.splice(j, 1);
                let colVals = matrix.map(r => r[j]); colVals.splice(i, 1);
                let regret = Math.min(...rowVals) + Math.min(...colVals);
                
                // On garde l'arc qui punit le plus (max regret)
                if (regret > best.regret) best = { row: i, col: j, regret };
            }
        }
    }
    return best;
}

/**
 * FONCTION : solveLittleFull
 * ROLE : Moteur de simulation (Transition 2 & 3)
 * ENTREE : La matrice 6x6 initiale.
 * TRAITEMENT : Gère la file d'attente (queue) et explore l'arbre intelligemment.
 * SORTIE : Affiche le chemin final et le coût optimal (23).
 */
function solveLittleFull(initialMatrix) {
    // Étape racine : première réduction pour obtenir le "20"
    let { matrix: rootMatrix, cost: rootCost } = reduceMatrix(initialMatrix);
    
    // LA QUEUE : C'est le "sac" qui contient les bulles de l'arbre en attente d'exploration
    let queue = [{
        matrix: rootMatrix,
        bound: rootCost,
        path: [],
        excluded: []
    }];

    let bestSolution = { bound: INFINITY, path: [] };

    // LA BOUCLE : Explore tant qu'il y a des branches prometteuses
    while (queue.length > 0) {
        // TRI (Best-First) : On prend toujours la bulle avec le plus petit chiffre (ex: 20 avant 24)
        queue.sort((a, b) => a.bound - b.bound);
        let current = queue.shift();

        // ÉLAGAGE : Si la bulle actuelle est déjà plus chère que notre record, on abandonne cette branche
        if (current.bound >= bestSolution.bound) continue;

        // ARRIVÉE : Si on a trouvé tous les arcs du circuit
        if (current.path.length === cities.length - 1) {
            if (current.bound < bestSolution.bound) {
                bestSolution = current;
            }
            continue;
        }

        // SEPARATION : On trouve l'arc pivot pour diviser l'arbre
        let bestArc = getBestArc(current.matrix);
        if (bestArc.row === -1) continue;

        let u = cities[bestArc.row];
        let v = cities[bestArc.col];

        // --- BRANCHE DROITE (INCLUSION : On prend l'arc) ---
        // ROLE : Avancer dans le chemin. On bloque la ligne et la colonne.
        let leftMat = current.matrix.map(r => [...r]);
        for(let k=0; k<cities.length; k++) { leftMat[bestArc.row][k] = INFINITY; leftMat[k][bestArc.col] = INFINITY; }
        leftMat[bestArc.col][bestArc.row] = INFINITY; // Anti-retour pour éviter les boucles prématurées
        
        let leftReduc = reduceMatrix(leftMat);
        queue.push({
            matrix: leftReduc.matrix,
            bound: current.bound + leftReduc.cost, // La borne est recalculée par réduction
            path: [...current.path, `${u}->${v}`]
        });

        // --- BRANCHE GAUCHE (EXCLUSION : On refuse l'arc) ---
        // ROLE : Alternative si le chemin de droite devient trop cher.
        let rightMat = current.matrix.map(r => [...r]);
        rightMat[bestArc.row][bestArc.col] = INFINITY; // On interdit juste cet arc précis
        
        let rightReduc = reduceMatrix(rightMat);
        queue.push({
            matrix: rightReduc.matrix,
            bound: current.bound + bestArc.regret, // Ici, la borne augmente du REGRET
            path: current.path,
            excluded: [...(current.excluded || []), `${u}->${v}`]
        });
    }

    // FINALISATION : Affichage du résultat dans la console
    console.log(`Chemin optimal : ${bestSolution.path.join(', ')}`);
    console.log(`Coût minimal : ${bestSolution.bound}`);
}

solveLittleFull(matrixExample);