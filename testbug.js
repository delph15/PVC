// // =========================================================================
// // TESTBUG.JS - Données d'exemple et fonction de validation console
// // Intégré avec script.js - partage les mêmes fonctions algorithmiques
// // =========================================================================

// const matrixExample = [
//     [INFINITY, 6, 7, 3, 1, 3],
//     [7, INFINITY, 8, 2, 9, 7],
//     [5, 10, INFINITY, 10, 1, 7],
//     [8, 6, 5, INFINITY, 5, 1],
//     [7, 7, 6, 7, INFINITY, 4],
//     [9, 8, 8, 5, 3, INFINITY]
// ];

// function computeRealCost(path, originalMatrix) {
//     let sum = 0;
//     for (const edge of path) {
//         const [u, v] = edge.split('→');
//         const i = cities.indexOf(u);
//         const j = cities.indexOf(v);
//         if (i === -1 || j === -1) return INFINITY;
//         sum += originalMatrix[i][j];
//     }
//     return sum;
// }

// /**
//  * Fonction complète de validation (console debug)
//  * Reproduit exactement la logique de script.js pour tests non-interactifs
//  */
// function solveLittleFull(initialMatrix) {
//     let { matrix: rootMatrix, cost: rootCost } = reduceMatrix(initialMatrix);

//     let queue = [{
//         matrix: rootMatrix,
//         bound: rootCost,
//         path: [],
//         excluded: []
//     }];

//     let bestSolution = { bound: INFINITY, path: [] };

//     console.log(`\n════════════════════════════════════════`);
//     console.log(`    RÉSOLUTION COMPLÈTE LITTLE ALGORITHM`);
//     console.log(`════════════════════════════════════════`);

//     while (queue.length > 0) {
//         // Trier pour prendre le meilleur nœud (Best-First)
//         queue.sort((a, b) => a.bound - b.bound);
//         let current = queue.shift();

//         // Élagage : si la borne est déjà pire que notre meilleure solution
//         if (current.bound >= bestSolution.bound) {
//             console.log(`   ❌ Élagage : ${current.bound} >= ${bestSolution.bound}`);
//             continue;
//         }

//         // Si on a sélectionné 5 arcs, le 6ème est automatique
//         if (current.path.length === cities.length - 1) {
//             if (current.bound < bestSolution.bound) {
//                 bestSolution = current;
//                 console.log(`   ✅ SOLUTION TROUVÉE ! Coût = ${current.bound}`);
//                 console.log(`      Chemin : ${current.path.join(' → ')}`);
//                 const realCost = computeRealCost(current.path, initialMatrix);
//                 console.log(`      Somme réelle des arcs : ${realCost}`);
//                 console.log(realCost === current.bound ? '      VERIFICATION OK' : '      VERIFICATION ECART (borne ≠ somme)');
//             }
//             continue;
//         }

//         let bestArc = getBestArc(current.matrix);
//         if (bestArc.row === -1) continue;

//         let u = cities[bestArc.row];
//         let v = cities[bestArc.col];

//         console.log(`\n📍 Niveau ${current.path.length} : Séparation ${u}→${v}`);
//         console.log(`   Borne parent = ${current.bound}, Regret = ${bestArc.regret}`);

//         // --- BRANCHE EXCLUSION ---
//         let leftMat = current.matrix.map(r => [...r]);
//         leftMat[bestArc.row][bestArc.col] = INFINITY;

//         let leftReduc = reduceMatrix(leftMat);
//         queue.push({
//             matrix: leftReduc.matrix,
//             bound: current.bound + leftReduc.cost,
//             path: current.path,
//             excluded: [...(current.excluded || []), `${u}→${v}`]
//         });
//         console.log(`   ↳ Nœud EXCLUSION (Non ${u}${v}) : ${current.bound} + ${leftReduc.cost} = ${current.bound + leftReduc.cost}`);

//         // --- BRANCHE INCLUSION ---
//         let rightMat = current.matrix.map(r => [...r]);
//         for(let k=0; k<cities.length; k++) {
//             rightMat[bestArc.row][k] = INFINITY;
//             rightMat[k][bestArc.col] = INFINITY;
//         }
//         rightMat[bestArc.col][bestArc.row] = INFINITY;

//         let rightReduc = reduceMatrix(rightMat);
//         queue.push({
//             matrix: rightReduc.matrix,
//             bound: current.bound + rightReduc.cost,
//             path: [...current.path, `${u}→${v}`]
//         });
//         console.log(`   ↳ Nœud INCLUSION (${u}${v}) : ${current.bound} + ${rightReduc.cost} = ${current.bound + rightReduc.cost}`);
//     }

//     console.log(`\n════════════════════════════════════════`);
//     console.log(`📊 RÉSULTAT FINAL`);
//     console.log(`════════════════════════════════════════`);
//     console.log(`✅ Chemin optimal   : ${bestSolution.path.join(' → ') || '(Aucune solution)'}`);
//     console.log(`📈 Coût minimal     : ${bestSolution.bound}`);
//     console.log(`════════════════════════════════════════\n`);

//     return bestSolution;
// }

// /**
//  * Lance la validation sur la matrice d'exemple
//  * Décommenter la ligne suivante pour exécuter au chargement
//  */
// // solveLittleFull(matrixExample);
