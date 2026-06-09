// =========================================================================
// 1. CONFIGURATION ET VARIABLES GLOBALES
// =========================================================================
const INFINITY = 999;
const cities = ['A', 'B', 'C', 'D', 'E', 'F'];
let simulationQueue = [];
let simulationHistory = [];
let currentStepIndex = -1;
let bestSolution = { bound: INFINITY, path: [] };
let originalMatrixForCost = null;
let matrixSteps = []; // Stocker les étapes de réduction pour la page matrix_steps.html

function formatInfinity(value) {
    return (typeof value === 'number' && value >= INFINITY) ? '∞' : String(value);
}

function edgesToTourNodes(edges) {
    if (!Array.isArray(edges) || edges.length === 0) return null;
    const next = new Map();
    const prev = new Map();
    for (const e of edges) {
        const [u, v] = String(e).split('→');
        if (!u || !v) return null;
        if (next.has(u) || prev.has(v)) return null;
        next.set(u, v);
        prev.set(v, u);
    }
    const starts = cities.filter(c => !prev.has(c) && next.has(c));
    if (starts.length !== 1) return null;
    const start = starts[0];
    const nodes = [start];
    let cur = start;
    for (let i = 0; i < cities.length; i++) {
        if (!next.has(cur)) return null;
        cur = next.get(cur);
        nodes.push(cur);
        if (cur === start) break;
        if (nodes.slice(0, -1).includes(cur)) return null;
    }
    if (nodes.length !== cities.length + 1) return null;
    if (nodes[nodes.length - 1] !== start) return null;
    return nodes;
}

function renderFinalTourSvg(edges, originalMatrix) {
    if (!Array.isArray(edges) || edges.length === 0) return '';

    const w = 320;
    const h = 220;
    const cx = w / 2;
    const cy = h / 2;
    const r = 80;

    const pos = new Map();
    for (let i = 0; i < cities.length; i++) {
        const angle = (-Math.PI / 2) + (i * 2 * Math.PI / cities.length);
        pos.set(cities[i], {
            x: cx + r * Math.cos(angle),
            y: cy + r * Math.sin(angle)
        });
    }

    const edgeSvgs = edges.map((e) => {
        const [u, v] = String(e).split('→');
        const pu = pos.get(u);
        const pv = pos.get(v);
        if (!pu || !pv) return '';
        const dx = pv.x - pu.x;
        const dy = pv.y - pu.y;
        const len = Math.hypot(dx, dy) || 1;
        const ox = (dx / len) * 18;
        const oy = (dy / len) * 18;
        const x1 = pu.x + ox;
        const y1 = pu.y + oy;
        const x2 = pv.x - ox;
        const y2 = pv.y - oy;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const i = cities.indexOf(u);
        const j = cities.indexOf(v);
        const weight = (originalMatrix && i !== -1 && j !== -1) ? originalMatrix[i][j] : null;
        const label = weight === null ? '' : formatInfinity(weight);
        return `
            <path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}" stroke="#111" stroke-width="2" fill="none" marker-end="url(#arrow)" />
            <text x="${mx.toFixed(2)}" y="${(my - 6).toFixed(2)}" text-anchor="middle" font-size="14" font-weight="700" fill="#111">${label}</text>
        `;
    }).join('');

    const nodeSvgs = cities.map((c) => {
        const p = pos.get(c);
        return `
            <circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="18" fill="#fff" stroke="#dc3545" stroke-width="2" stroke-dasharray="3 3" />
            <text x="${p.x.toFixed(2)}" y="${(p.y + 5).toFixed(2)}" text-anchor="middle" font-size="14" font-weight="700" fill="#111">${c}</text>
        `;
    }).join('');

    return `
        <svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px" aria-label="Tour final">
            <defs>
                <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                    <path d="M0,0 L0,6 L9,3 z" fill="#111" />
                </marker>
            </defs>
            ${edgeSvgs}
            ${nodeSvgs}
        </svg>
    `;
}

function buildCompleteTourEdges(path) {
    const next = new Map();
    const prev = new Map();

    for (const edge of path) {
        const [u, v] = edge.split('→');
        if (!u || !v) return null;
        if (next.has(u) || prev.has(v)) return null;
        next.set(u, v);
        prev.set(v, u);
    }

    const starts = cities.filter(c => !prev.has(c) && next.has(c));
    if (starts.length !== 1) return null;
    const start = starts[0];

    const nodes = [start];
    let cur = start;
    while (next.has(cur)) {
        cur = next.get(cur);
        if (nodes.includes(cur)) return null;
        nodes.push(cur);
    }

    if (nodes.length !== cities.length) return null;
    const end = nodes[nodes.length - 1];

    const edges = [];
    for (let i = 0; i < nodes.length - 1; i++) {
        edges.push(`${nodes[i]}→${nodes[i + 1]}`);
    }
    edges.push(`${end}→${start}`);
    return edges;
}

function computeRealCost(path, originalMatrix) {
    if (!originalMatrix) return null;
    let sum = 0;
    for (const edge of path) {
        const [u, v] = edge.split('→');
        const i = cities.indexOf(u);
        const j = cities.indexOf(v);
        if (i === -1 || j === -1) return null;
        const w = originalMatrix[i][j];
        if (typeof w !== 'number' || w >= INFINITY) return null;
        sum += w;
    }
    return sum;
}

function saveMatrixStep(matrix, bound, reductionCost, description, arc = null, reducedRows = [], reducedCols = [], reductionSteps = []) {
    const step = {
        matrix: matrix,
        bound: bound,
        reductionCost: reductionCost,
        description: description,
        arc: arc,
        cities: cities,
        reducedRows: reducedRows,
        reducedCols: reducedCols,
        reductionSteps: reductionSteps  // Détails des étapes de réduction ligne/colonne
    };
    matrixSteps.push(step);
    localStorage.setItem('matrixSteps', JSON.stringify(matrixSteps));
}

function clearMatrixSteps() {
    matrixSteps = [];
    localStorage.removeItem('matrixSteps');
}

function applySubtourConstraint(matrix, path) {
    const next = new Map();
    const prev = new Map();

    for (const edge of path) {
        const [u, v] = edge.split('→');
        if (!u || !v) continue;
        next.set(u, v);
        prev.set(v, u);
    }

    // Pour chaque chaîne u -> ... -> v, interdire v -> u si cela ferme un cycle prématuré
    for (const start of cities) {
        if (prev.has(start)) continue; // pas un début de chaîne
        let cur = start;
        const chain = [cur];
        while (next.has(cur)) {
            cur = next.get(cur);
            if (chain.includes(cur)) break;
            chain.push(cur);
        }

        const end = cur;
        if (end !== start && chain.length < cities.length) {
            const i = cities.indexOf(end);
            const j = cities.indexOf(start);
            if (i !== -1 && j !== -1) matrix[i][j] = INFINITY;
        }
    }
}

// =========================================================================
// 2. MOTEUR ALGORITHMIQUE (RESPECTE testbug.js)
// =========================================================================

/** Réduit la matrice et calcule le coût de réduction (Borne) */
function reduceMatrix(matrix, captureDetails = false) {
    let cost = 0;
    let newMatrix = matrix.map(row => [...row]);
    const size = newMatrix.length;
    const reducedRows = [];
    const reducedCols = [];
    const reductionSteps = [];

    // Réduction par lignes
    for (let i = 0; i < size; i++) {
        let min = Math.min(...newMatrix[i]);
        if (min > 0 && min < INFINITY) {
            cost += min;
            reducedRows.push(i);
            if (captureDetails) {
                reductionSteps.push({
                    type: 'row',
                    index: i,
                    city: cities[i],
                    value: min,
                    costSoFar: cost
                });
            }
            newMatrix[i] = newMatrix[i].map(v => v === INFINITY ? INFINITY : v - min);
        }
    }
    
    // Réduction par colonnes
    for (let j = 0; j < size; j++) {
        let min = INFINITY;
        for (let i = 0; i < size; i++) min = Math.min(min, newMatrix[i][j]);
        if (min > 0 && min < INFINITY) {
            cost += min;
            reducedCols.push(j);
            if (captureDetails) {
                reductionSteps.push({
                    type: 'col',
                    index: j,
                    city: cities[j],
                    value: min,
                    costSoFar: cost
                });
            }
            for (let i = 0; i < size; i++) {
                if (newMatrix[i][j] !== INFINITY) newMatrix[i][j] -= min;
            }
        }
    }
    
    return { matrix: newMatrix, cost, reducedRows, reducedCols, reductionSteps };
}

/** Calcule les regrets pour trouver le meilleur arc pivot */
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

// =========================================================================
// 3. GESTION DE L'INTERFACE (DOM)
// =========================================================================







/** Génère la grille de saisie 6x6 au chargement */
function createMatrixInputs() {
    const tbody = document.getElementById('input-matrix');
    if(!tbody) return;
    let html = '<tr><th></th>' + cities.map(c => `<th>${c}</th>`).join('') + '</tr>';
    for (let i = 0; i < 6; i++) {
        html += `<tr><th>${cities[i]}</th>`;
        for (let j = 0; j < 6; j++) {
            const isDiag = i === j;
            html += `<td><input type="text" class="matrix-input shadow-sm"
                     value="${isDiag ? '∞' : ''}" ${isDiag ? 'disabled' : ''}></td>`;
        }
        html += '</tr>';
    }
    tbody.innerHTML = html;
}

/** Lit les valeurs saisies par l'utilisateur */
function getMatrixFromInputs() {
    const inputs = document.querySelectorAll('.matrix-input');
    let matrix = [];
    let row = [];
    inputs.forEach((input) => {
        let val = (input.value === '∞' || input.value === '') ? INFINITY : parseInt(input.value);
        row.push(val);
        if (row.length === 6) {
            matrix.push(row);
            row = [];
        }
    });
    return matrix;
}

/** Remplit les inputs avec une matrice donnée */
function setMatrixInputs(matrix) {
    const inputs = document.querySelectorAll('.matrix-input');
    let index = 0;
    inputs.forEach((input) => {
        const row = Math.floor(index / 6);
        const col = index % 6;
        if (row !== col) {
            let val = matrix[row][col];
            input.value = (val === INFINITY) ? '∞' : val.toString();
        }
        index++;
    });
}

function fillTestData() {
    const matrixExample = [
        [INFINITY, 6, 7, 3, 1, 3],
        [7, INFINITY, 8, 2, 9, 7],
        [5, 10, INFINITY, 10, 1, 7],
        [8, 6, 5, INFINITY, 5, 1],
        [7, 7, 6, 7, INFINITY, 4],
        [9, 8, 8, 5, 3, INFINITY]
    ];
    setMatrixInputs(matrixExample);
}


/** Affiche les nœuds avec une structure d'arbre réelle - RESPECT du HTML statique */
function renderNode(parentNode, leftChild, rightChild) {
    const container = document.getElementById('tree-visualization');

    if (!container) return;

    // Racine seule
    if (!leftChild && !rightChild) {
        container.innerHTML = `
            <div class="tree-container mt-4">
                <div class="tree-level d-flex justify-content-center">
                    <div class="node-wrapper">
                        <div class="node-bubble border-dark shadow-sm">${parentNode.bound}</div>
                    </div>
                </div>
            </div>`;
        return;
    }

    // Nouveau niveau avec parent + deux enfants
    const previewHtml = (rightChild && typeof rightChild.previewBound === 'number')
        ? `
            <div class="tree-lines-vertical mt-2"></div>
            <div class="node-bubble border-primary mt-2 shadow-sm" style="transform: scale(0.85);">${rightChild.previewBound}</div>
        `
        : '';

    container.innerHTML = `
        <div class="tree-container mt-4">
            <div class="tree-level d-flex justify-content-center">
                <div class="node-wrapper">
                    <div class="node-bubble border-dark shadow-sm">${parentNode.bound}</div>
                </div>
            </div>

            <svg class="tree-lines" viewBox="0 0 200 50">
                <line x1="100" y1="0" x2="40" y2="50" stroke="#dc3545" stroke-width="2" />
                <line x1="100" y1="0" x2="160" y2="50" stroke="#0d6efd" stroke-width="2" />
            </svg>

            <div class="tree-level children-level">
                <div class="node-wrapper">
                    <span class="branch-label text-danger"><s>${leftChild.label.replace('Non ', '')}</s></span>
                    <div class="node-bubble border-danger text-muted bg-light">${leftChild.bound}</div>
                    <small class="text-muted mt-1">Impasse</small>
                </div>

                <div class="node-wrapper">
                    <span class="branch-label text-primary">${rightChild.label}</span>
                    <div class="node-bubble border-primary shadow-sm">${rightChild.bound}</div>
                    ${previewHtml}
                    <small class="text-success mt-1 fw-bold">Suite...</small>
                </div>
            </div>
        </div>
    `;
}

// =========================================================================
// 4. FONCTIONS DE PILOTAGE (SIMULATION) - LOGIQUE testbug.js
// =========================================================================

function startSimulation() {
    document.getElementById('tree-visualization').innerHTML = '';
    simulationHistory = [];
    currentStepIndex = -1;
    bestSolution = { bound: INFINITY, path: [] };

    clearMatrixSteps(); // Effacer les anciennes étapes avant de commencer

    const initialMatrix = getMatrixFromInputs();
    originalMatrixForCost = initialMatrix.map(r => [...r]);
    
    // Sauvegarder la matrice dans localStorage pour reduction.html
    localStorage.setItem('currentMatrix', JSON.stringify(initialMatrix));
    
    const reduction = reduceMatrix(initialMatrix, true);  // true = capturer les détails

    // Sauvegarder la matrice initiale réduite
    saveMatrixStep(
        reduction.matrix,
        reduction.cost,
        reduction.cost,
        "Matrice initiale réduite",
        null,
        reduction.reducedRows,
        reduction.reducedCols,
        reduction.reductionSteps  // Ajouter les détails
    );

    const root = {
        id: "root",
        matrix: reduction.matrix,
        bound: reduction.cost,
        path: [],
        label: "Racine",
        type: "Root",
        excluded: []
    };

    simulationQueue = [root];
    simulationHistory.push({ parent: null, left: null, right: null, current: root });
    currentStepIndex = 0;
    renderNode(root);
    updateStepInfo();
    console.log(`--- SIMULATION DÉMARRÉE ---`);
    console.log(`Racine : Borne = ${root.bound}`);
}

function handleNextStep() {
    if (simulationQueue.length === 0) {
        alert('Simulation terminée !');
        return;
    }

    // Trier et prendre le meilleur nœud (Best-First Search)
    // NOTE: l'exemple (PPT) suit généralement la branche d'inclusion en profondeur.
    // Avec un tri uniquement par borne, des égalités peuvent faire "revenir" sur des nœuds
    // concurrents (souvent exclusions) et donner l'impression que certains arcs (ex: C→A)
    // sont "visités" plusieurs fois dans l'arborescence.
    // Tie-break déterministe:
    // 1) borne la plus faible
    // 2) à borne égale, privilégier Inclusion (bleu) sur Exclusion (rouge)
    // 3) à borne égale, privilégier les nœuds plus profonds (path plus long)
    simulationQueue.sort((a, b) => {
        if (a.bound !== b.bound) return a.bound - b.bound;
        const aType = a.type || '';
        const bType = b.type || '';
        const aIsInc = aType === 'Inclusion' ? 1 : 0;
        const bIsInc = bType === 'Inclusion' ? 1 : 0;
        if (aIsInc !== bIsInc) return bIsInc - aIsInc;
        const aDepth = Array.isArray(a.path) ? a.path.length : 0;
        const bDepth = Array.isArray(b.path) ? b.path.length : 0;
        if (aDepth !== bDepth) return bDepth - aDepth;
        return 0;
    });
    let current = simulationQueue.shift();

    // Élagage : si la borne est déjà pire que la meilleure solution
    if (current.bound >= bestSolution.bound) {
        console.log(`Élagage : Nœud ${current.bound} >= ${bestSolution.bound}`);
        handleNextStep(); // Essayer le suivant
        return;
    }

    // Si on a 5 arcs, le 6ème est automatique
    if (current.path.length === cities.length - 1) {
        if (current.bound < bestSolution.bound) {
            bestSolution = current;
            console.log(`✅ Solution trouvée ! Coût : ${current.bound}`);
            showFinalResult(current);
        }
        handleNextStep();
        return;
    }

    // Trouver le meilleur arc à séparer
    let bestArc = getBestArc(current.matrix);
    if (bestArc.row === -1) {
        handleNextStep();
        return;
    }

    let u = cities[bestArc.row];
    let v = cities[bestArc.col];

    console.log(`Étape ${currentStepIndex + 1} : Séparation sur ${u}->${v} (Borne: ${current.bound}, Regret: ${bestArc.regret})`);

    // === BRANCHE GAUCHE (EXCLUSION) === Exclure l'arc
    let leftMat = current.matrix.map(r => [...r]);
    // Appliquer les exclusions héritées
    for (const ex of (current.excluded || [])) {
        const [u, v] = ex.split('→');
        const i = cities.indexOf(u);
        const j = cities.indexOf(v);
        if (i !== -1 && j !== -1) leftMat[i][j] = INFINITY;
    }
    leftMat[bestArc.row][bestArc.col] = INFINITY;
    let leftReduc = reduceMatrix(leftMat, true);  // true = capturer les détails

    let exclusionNode = {
        id: "node_" + Math.random().toString(36).substr(2, 9),
        matrix: leftReduc.matrix,
        bound: current.bound + leftReduc.cost,
        path: [...current.path],
        label: `Non ${u}${v}`,
        type: "Exclusion",
        excluded: [...(current.excluded || []), `${u}→${v}`]
    };

    // === BRANCHE DROITE (INCLUSION) === Inclure l'arc
    let rightMat = current.matrix.map(r => [...r]);
    // Appliquer les exclusions héritées
    for (const ex of (current.excluded || [])) {
        const [u, v] = ex.split('→');
        const i = cities.indexOf(u);
        const j = cities.indexOf(v);
        if (i !== -1 && j !== -1) rightMat[i][j] = INFINITY;
    }
    for(let k = 0; k < cities.length; k++) {
        rightMat[bestArc.row][k] = INFINITY;
        rightMat[k][bestArc.col] = INFINITY;
    }
    rightMat[bestArc.col][bestArc.row] = INFINITY; // Anti-retour

    const nextPath = [...current.path, `${u}→${v}`];
    applySubtourConstraint(rightMat, nextPath);
    let rightReduc = reduceMatrix(rightMat, true);  // true = capturer les détails

    let inclusionNode = {
        id: "node_" + Math.random().toString(36).substr(2, 9),
        matrix: rightReduc.matrix,
        bound: current.bound + rightReduc.cost,
        path: nextPath,
        label: `${u}${v}`,
        type: "Inclusion",
        excluded: current.excluded || []
    };

    // Aperçu (lookahead) : estimer la prochaine borne si on continue sur la branche inclusion
    const nextArc = getBestArc(inclusionNode.matrix);
    if (nextArc && nextArc.row !== -1) {
        let previewMat = inclusionNode.matrix.map(r => [...r]);
        for (let k = 0; k < previewMat.length; k++) {
            previewMat[nextArc.row][k] = INFINITY;
            previewMat[k][nextArc.col] = INFINITY;
        }
        previewMat[nextArc.col][nextArc.row] = INFINITY;
        const previewReduc = reduceMatrix(previewMat);
        inclusionNode.previewBound = inclusionNode.bound + previewReduc.cost;
    }

    // Ajouter à la queue (ordre comme testbug.js)
    simulationQueue.push(exclusionNode, inclusionNode);

    // Enregistrer l'étape
    simulationHistory.push({
        parent: current,
        left: exclusionNode,
        right: inclusionNode,
        current: current
    });
    currentStepIndex = simulationHistory.length - 1;

    // Afficher
    renderNode(current, exclusionNode, inclusionNode);
    updateStepInfo();
}

function handlePrevStep() {
    if (currentStepIndex <= 0) return;
    currentStepIndex--;
    const step = simulationHistory[currentStepIndex];
    if (step.parent === null) {
        renderNode(step.current);
    } else {
        renderNode(step.parent, step.left, step.right);
    }
    updateStepInfo();
}

function loadExampleMatrix() {
    if (typeof matrixExample !== 'undefined') {
        setMatrixInputs(matrixExample);
        alert('✓ Matrice d\'exemple chargée depuis testbug.js');
    } else {
        alert('✗ testbug.js non disponible');
    }
}

function resetSimulation() {
    document.getElementById('tree-visualization').innerHTML = '';
    simulationQueue = [];
    simulationHistory = [];
    currentStepIndex = -1;
    bestSolution = { bound: INFINITY, path: [] };
    document.querySelector('.badge.bg-info').innerText = 'Borne Actuelle: -';
    document.getElementById('final-result-container').classList.add('d-none');
    updateStepInfo();
}

function updateStepInfo() {
    const stepInfo = document.querySelector('.badge.bg-info');
    if (stepInfo) {
        if (currentStepIndex >= 0 && currentStepIndex < simulationHistory.length) {
            const step = simulationHistory[currentStepIndex];
            const current = step.current;
            let info = `Étape: ${currentStepIndex}`;
            if (current) {
                info += ` | Borne: ${current.bound} | Chemin: [${current.path.join(', ') || 'Racine'}]`;
            }
            stepInfo.innerText = info;
        }
    }
}

function showFinalResult(solutionNode) {
    const container = document.getElementById('final-result-container');
    const pathDisplay = document.getElementById('final-path');

    if (container && pathDisplay) {
        const completeEdges = buildCompleteTourEdges(solutionNode.path);
        const realCost = computeRealCost(completeEdges || solutionNode.path, originalMatrixForCost);
        const ok = (completeEdges !== null && realCost !== null && realCost === solutionNode.bound);
        const shownEdges = completeEdges || solutionNode.path;
        const tourNodes = completeEdges ? edgesToTourNodes(completeEdges) : null;
        const shownTour = tourNodes ? tourNodes.join(' → ') : shownEdges.join(' → ');
        const note = completeEdges ? '' : ' (tour incomplet)';
        pathDisplay.textContent = `${shownTour}${note} | Coût: ${solutionNode.bound}`;

        let graph = container.querySelector('#final-graph');
        if (!graph) {
            graph = document.createElement('div');
            graph.id = 'final-graph';
            graph.className = 'mt-3';
            container.appendChild(graph);
        }
        const svg = renderFinalTourSvg(shownEdges, originalMatrixForCost);
        graph.innerHTML = svg || '<div class="text-muted small">Graphe indisponible (aucun arc à afficher).</div>';
        container.classList.remove('d-none');

        const msg = [
            `Borne finale de l'arbre : ${solutionNode.bound}`,
            `Somme réelle des arcs   : ${realCost === null ? 'N/A' : realCost}`,
            ok ? 'VERIFICATION REUSSIE ✓' : 'ERREUR DE CALCUL ✗'
        ].join('\n');
        alert(msg);
    }
}

// Initialisation au chargement
document.addEventListener('DOMContentLoaded', createMatrixInputs);
