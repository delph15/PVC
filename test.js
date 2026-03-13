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

function reduceMatrix(matrix) {
    let cost = 0;
    let newMatrix = matrix.map(row => [...row]);
    const size = newMatrix.length;

    for (let i = 0; i < size; i++) {
        let min = Math.min(...newMatrix[i]);
        if (min > 0 && min < INFINITY) {
            cost += min;
            newMatrix[i] = newMatrix[i].map(v => v === INFINITY ? INFINITY : v - min);
        }
    }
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

function getBestArc(matrix) {
    let best = { row: -1, col: -1, regret: -1 };
    for (let i = 0; i < matrix.length; i++) {
        for (let j = 0; j < matrix[i].length; j++) {
            if (matrix[i][j] === 0) {
                let rowVals = [...matrix[i]]; rowVals.splice(j, 1);
                let colVals = matrix.map(r => r[j]); colVals.splice(i, 1);
                let regret = Math.min(...rowVals) + Math.min(...colVals);
                if (regret > best.regret) best = { row: i, col: j, regret };
            }
        }
    }
    return best;
}

/**
 * FONCTION DE VERIFICATION : Somme réelle des coûts
 */
function verifyRealCost(path, originalMatrix) {
    let sum = 0;
    path.forEach(edge => {
        const [u, v] = edge.split('->');
        const rowIndex = cities.indexOf(u);
        const colIndex = cities.indexOf(v);
        sum += originalMatrix[rowIndex][colIndex];
    });
    return sum;
}

function solveLittleFull(initialMatrix) {
    let { matrix: rootMatrix, cost: rootCost } = reduceMatrix(initialMatrix);
    
    let queue = [{
        matrix: rootMatrix,
        bound: rootCost,
        path: []
    }];

    let bestSolution = { bound: INFINITY, path: [] };

    while (queue.length > 0) {
        queue.sort((a, b) => a.bound - b.bound);
        let current = queue.shift();

        if (current.bound >= bestSolution.bound) continue;

        // Si on a 6 arcs, le tour est complet
        if (current.path.length === cities.length) {
            if (current.bound < bestSolution.bound) {
                bestSolution = current;
            }
            continue;
        }

        let bestArc = getBestArc(current.matrix);
        
        // Cas particulier : si on ne trouve plus de zéro mais qu'il reste des arcs à lier
        if (bestArc.row === -1) {
             // On cherche le dernier arc restant pour fermer le cycle
             for(let i=0; i<6; i++) {
                 for(let j=0; j<6; j++) {
                     if(current.matrix[i][j] < INFINITY) {
                         bestArc = {row: i, col: j, regret: 0};
                     }
                 }
             }
        }
        
        if (bestArc.row === -1) continue;

        let u = cities[bestArc.row];
        let v = cities[bestArc.col];

        // --- INCLUSION ---
        let incMat = current.matrix.map(r => [...r]);
        for(let k=0; k<6; k++) { incMat[bestArc.row][k] = INFINITY; incMat[k][bestArc.col] = INFINITY; }
        incMat[bestArc.col][bestArc.row] = INFINITY; 
        
        let incReduc = reduceMatrix(incMat);
        queue.push({
            matrix: incReduc.matrix,
            bound: current.bound + incReduc.cost,
            path: [...current.path, `${u}->${v}`]
        });

        // --- EXCLUSION ---
        let excMat = current.matrix.map(r => [...r]);
        excMat[bestArc.row][bestArc.col] = INFINITY;
        let excReduc = reduceMatrix(excMat);
        queue.push({
            matrix: excReduc.matrix,
            bound: current.bound + bestArc.regret, 
            path: current.path
        });
    }

    const realCost = verifyRealCost(bestSolution.path, initialMatrix);

    console.log("--- RESULTATS DU TEST ---");
    console.log(`Chemin optimal : ${bestSolution.path.join(', ')}`);
    console.log(`Borne finale de l'arbre : ${bestSolution.bound}`);
    console.log(`Somme réelle des arcs   : ${realCost}`);
    console.log(realCost === bestSolution.bound ? "VERIFICATION REUSSIE ✓" : "ERREUR DE CALCUL ✗");
}

solveLittleFull(matrixExample);