/**
 * Word Search - Algorithm Visualizer Script
 * Backtracking (DFS) Step-by-Step Visualization Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    const state = {
        board: [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E']
        ],
        word: 'ABCCED',
        trace: [],
        currentStepIndex: 0,
        isPlaying: false,
        playbackSpeed: 1.0,
        timer: null,
        theme: 'dark'
    };

    // --- DOM Elements Reference ---
    const DOM = {
        themeBtn: document.getElementById('btn-theme'),
        fullscreenBtn: document.getElementById('btn-fullscreen'),
        
        // Control Buttons
        startBtn: document.getElementById('btn-start'),
        pauseBtn: document.getElementById('btn-pause'),
        prevBtn: document.getElementById('btn-prev'),
        nextBtn: document.getElementById('btn-next'),
        restartBtn: document.getElementById('btn-restart'),
        shuffleBtn: document.getElementById('btn-shuffle'),
        resetBtn: document.getElementById('btn-reset'),
        exampleBtn: document.getElementById('btn-example'),

        // Speed Dropdown & Progress
        speedDropdown: document.getElementById('speed-dropdown'),
        speedDropdownContainer: document.getElementById('speed-dropdown-container'),
        timelineSlider: document.getElementById('timeline-slider'),
        stepCounter: document.getElementById('step-counter'),

        // Grid & Word Inputs
        wordInput: document.getElementById('word-input'),
        rowsNumInput: document.getElementById('rows-num-input'),
        colsNumInput: document.getElementById('cols-num-input'),
        boardGrid: document.getElementById('board-grid'),

        // Custom Example Modal
        exampleModal: document.getElementById('example-modal'),
        btnModalClose: document.getElementById('btn-modal-close'),
        btnModalRandom: document.getElementById('btn-modal-random'),
        btnModalDefault: document.getElementById('btn-modal-default'),
        btnModalApply: document.getElementById('btn-modal-apply'),
        modalRows: document.getElementById('modal-rows'),
        modalCols: document.getElementById('modal-cols'),
        modalWord: document.getElementById('modal-word'),
        modalLetters: document.getElementById('modal-letters'),

        // Commentary & Status
        explanationIcon: document.getElementById('explanation-icon'),
        explanationText: document.getElementById('explanation-text'),
        statusBadge: document.getElementById('execution-status-badge'),

        // Code Panel
        codeContainer: document.getElementById('code-container'),
        pseudocodeDisplay: document.getElementById('pseudocode-display'),
        codeLines: document.querySelectorAll('.code-line'),

        // Panels
        stackContainer: document.getElementById('stack-container'),
        stackCountBadge: document.getElementById('stack-count-badge'),
        
        // Live Variables
        varRow: document.getElementById('var-row'),
        varCol: document.getElementById('var-col'),
        varIndex: document.getElementById('var-index'),
        varCurChar: document.getElementById('var-curchar'),
        varTargetChar: document.getElementById('var-targetchar'),
        varTemp: document.getElementById('var-temp'),
        varFound: document.getElementById('var-found'),

        // DFS Tree
        treeSvg: document.getElementById('tree-svg'),
        treeNodesLayer: document.getElementById('tree-nodes-layer'),
        treeEdgesLayer: document.getElementById('tree-edges-layer'),

        // Statistics
        statCurrDepth: document.getElementById('stat-curr-depth'),
        statMaxDepth: document.getElementById('stat-max-depth'),
        statCellsVisited: document.getElementById('stat-cells-visited'),
        statBacktracks: document.getElementById('stat-backtracks'),
        statComparisons: document.getElementById('stat-comparisons'),
        statExecTime: document.getElementById('stat-exec-time')
    };

    // --- Initialization ---
    function init() {
        setupEventListeners();
        renderBoardGrid();
        resetTrace();
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // Theme & Fullscreen
        DOM.themeBtn.addEventListener('click', toggleTheme);
        DOM.fullscreenBtn.addEventListener('click', toggleFullscreen);

        // Word Input
        DOM.wordInput.addEventListener('input', (e) => {
            state.word = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            DOM.wordInput.value = state.word;
            resetTrace();
        });

        // Grid Dimensions Spin Inputs
        if (DOM.rowsNumInput) {
            DOM.rowsNumInput.addEventListener('change', (e) => {
                let newRows = parseInt(e.target.value, 10);
                if (isNaN(newRows) || newRows < 1) newRows = 1;
                if (newRows > 8) newRows = 8;
                e.target.value = newRows;
                const rowDelta = newRows - state.board.length;
                modifyGridDimensions(rowDelta, 0);
            });
        }

        if (DOM.colsNumInput) {
            DOM.colsNumInput.addEventListener('change', (e) => {
                let newCols = parseInt(e.target.value, 10);
                if (isNaN(newCols) || newCols < 1) newCols = 1;
                if (newCols > 8) newCols = 8;
                e.target.value = newCols;
                const colDelta = newCols - state.board[0].length;
                modifyGridDimensions(0, colDelta);
            });
        }

        // Playback Buttons
        DOM.startBtn.addEventListener('click', handleStart);
        DOM.pauseBtn.addEventListener('click', handlePause);
        DOM.prevBtn.addEventListener('click', stepBackward);
        DOM.nextBtn.addEventListener('click', stepForward);
        DOM.restartBtn.addEventListener('click', handleRestart);
        DOM.shuffleBtn.addEventListener('click', handleShuffleLetters);
        DOM.resetBtn.addEventListener('click', handleReset);
        
        // Open Modal when clicking Generate Example
        DOM.exampleBtn.addEventListener('click', () => {
            if (state.isPlaying) pausePlayback();
            DOM.modalRows.value = state.board.length;
            DOM.modalCols.value = state.board[0].length;
            DOM.modalWord.value = state.word;
            DOM.modalLetters.value = state.board.map(r => r.join(' ')).join('\n');
            DOM.exampleModal.classList.add('open');
        });

        // Modal Action Buttons
        DOM.btnModalClose.addEventListener('click', () => DOM.exampleModal.classList.remove('open'));
        
        DOM.btnModalRandom.addEventListener('click', () => {
            const r = parseInt(DOM.modalRows.value, 10) || 3;
            const c = parseInt(DOM.modalCols.value, 10) || 4;
            const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            const lines = [];
            for (let i = 0; i < r; i++) {
                const rowChars = [];
                for (let j = 0; j < c; j++) {
                    rowChars.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
                }
                lines.push(rowChars.join(' '));
            }
            DOM.modalLetters.value = lines.join('\n');
        });

        DOM.btnModalDefault.addEventListener('click', () => {
            DOM.modalRows.value = 3;
            DOM.modalCols.value = 4;
            DOM.modalWord.value = 'ABCCED';
            DOM.modalLetters.value = 'A B C E\nS F C S\nA D E E';
        });

        DOM.btnModalApply.addEventListener('click', () => {
            const numRows = Math.max(1, Math.min(8, parseInt(DOM.modalRows.value, 10) || 3));
            const numCols = Math.max(1, Math.min(8, parseInt(DOM.modalCols.value, 10) || 4));
            let word = DOM.modalWord.value.toUpperCase().replace(/[^A-Z]/g, '');
            if (!word) word = 'ABCCED';

            const rawLetters = DOM.modalLetters.value.toUpperCase().replace(/[^A-Z]/g, '');
            const newBoard = [];
            let charIdx = 0;
            const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

            for (let r = 0; r < numRows; r++) {
                const row = [];
                for (let c = 0; c < numCols; c++) {
                    if (charIdx < rawLetters.length) {
                        row.push(rawLetters[charIdx++]);
                    } else {
                        row.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
                    }
                }
                newBoard.push(row);
            }

            state.board = newBoard;
            state.word = word;
            DOM.wordInput.value = word;

            renderBoardGrid();
            resetTrace();

            DOM.exampleModal.classList.remove('open');
        });

        // Speed Dropdown Selector
        if (DOM.speedDropdown) {
            DOM.speedDropdown.addEventListener('change', (e) => {
                setSpeed(parseFloat(e.target.value));
            });
        }

        // Timeline Scrubber Slider
        if (DOM.timelineSlider) {
            DOM.timelineSlider.addEventListener('input', (e) => {
                const stepIdx = parseInt(e.target.value, 10);
                if (state.isPlaying) pausePlayback();
                if (!state.trace.length) {
                    state.trace = generateTrace();
                }
                if (state.trace.length && stepIdx >= 0 && stepIdx < state.trace.length) {
                    state.currentStepIndex = stepIdx;
                    renderStep(stepIdx);
                }
            });
        }
    }

    // --- Theme & Fullscreen Handlers ---
    function toggleTheme() {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => console.log(err));
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
        }
    }

    // --- Shuffle Board Letters ---
    function handleShuffleLetters() {
        if (state.isPlaying) pausePlayback();
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let r = 0; r < state.board.length; r++) {
            for (let c = 0; c < state.board[0].length; c++) {
                state.board[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
        }
        renderBoardGrid();
        resetTrace();
    }

    // --- Grid Modification ---
    function modifyGridDimensions(rowDelta, colDelta) {
        if (state.isPlaying) pausePlayback();

        const numRows = state.board.length;
        const numCols = state.board[0].length;

        const newRows = numRows + rowDelta;
        const newCols = numCols + colDelta;

        if (newRows < 1 || newRows > 8 || newCols < 1 || newCols > 8) return;

        if (rowDelta > 0) {
            const newRow = Array(numCols).fill('A');
            state.board.push(newRow);
        } else if (rowDelta < 0) {
            for (let i = 0; i < Math.abs(rowDelta); i++) state.board.pop();
        }

        if (colDelta > 0) {
            state.board.forEach(row => {
                for (let i = 0; i < colDelta; i++) row.push('A');
            });
        } else if (colDelta < 0) {
            state.board.forEach(row => {
                for (let i = 0; i < Math.abs(colDelta); i++) row.pop();
            });
        }

        renderBoardGrid();
        resetTrace();
    }

    // --- Render Board Grid ---
    function renderBoardGrid() {
        DOM.boardGrid.innerHTML = '';
        const rows = state.board.length;
        const cols = state.board[0].length;

        if (DOM.rowsNumInput) DOM.rowsNumInput.value = rows;
        if (DOM.colsNumInput) DOM.colsNumInput.value = cols;

        DOM.boardGrid.style.gridTemplateColumns = `repeat(${cols}, 58px)`;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cellEl = document.createElement('div');
                cellEl.className = 'cell status-unvisited';
                cellEl.dataset.row = r;
                cellEl.dataset.col = c;
                cellEl.id = `cell-${r}-${c}`;

                const coordEl = document.createElement('span');
                coordEl.className = 'cell-coord';
                coordEl.textContent = `(${r},${c})`;

                const charInput = document.createElement('input');
                charInput.className = 'cell-char-input';
                charInput.value = state.board[r][c];
                charInput.maxLength = 1;

                charInput.addEventListener('focus', () => charInput.select());
                charInput.addEventListener('input', (e) => {
                    let char = e.target.value.toUpperCase();
                    if (!char) char = 'A';
                    e.target.value = char;
                    state.board[r][c] = char;
                    resetTrace();
                });

                cellEl.appendChild(coordEl);
                cellEl.appendChild(charInput);
                DOM.boardGrid.appendChild(cellEl);
            }
        }
    }

    // --- Speed Control ---
    function setSpeed(speed) {
        state.playbackSpeed = speed;
        if (DOM.speedDropdown) DOM.speedDropdown.value = speed;
        // Update color theme on dropdown container
        if (DOM.speedDropdownContainer) {
            DOM.speedDropdownContainer.dataset.speed = String(speed);
        }

        if (state.isPlaying) {
            pausePlayback();
            startPlayback();
        }
    }

    // --- Trace Generation Engine ---
    function generateTrace() {
        const startTime = performance.now();
        const trace = [];

        const boardCopy = state.board.map(row => [...row]);
        const rows = boardCopy.length;
        const cols = boardCopy[0].length;
        const word = state.word;

        const boardState = Array.from({ length: rows }, () => 
            Array.from({ length: cols }, () => 'unvisited')
        );

        const callStack = [];
        const treeNodes = [];
        const treeEdges = [];

        let treeNodeCounter = 0;
        let visitedCount = 0;
        let backtracks = 0;
        let comparisons = 0;
        let maxDepth = 0;

        function addSnapshot(line, explanation, icon = '🔍', vars = {}, matchedPath = []) {
            const snapshotBoard = boardState.map(r => [...r]);
            const snapshotStack = JSON.parse(JSON.stringify(callStack));
            const snapshotNodes = JSON.parse(JSON.stringify(treeNodes));
            const snapshotEdges = JSON.parse(JSON.stringify(treeEdges));

            trace.push({
                stepIndex: trace.length,
                line: line,
                explanation: explanation,
                icon: icon,
                boardState: snapshotBoard,
                callStack: snapshotStack,
                treeNodes: snapshotNodes,
                treeEdges: snapshotEdges,
                vars: {
                    row: vars.row !== undefined ? vars.row : '-',
                    col: vars.col !== undefined ? vars.col : '-',
                    index: vars.index !== undefined ? vars.index : '-',
                    curChar: vars.curChar !== undefined ? vars.curChar : '-',
                    targetChar: vars.targetChar !== undefined ? vars.targetChar : '-',
                    temp: vars.temp !== undefined ? vars.temp : '-',
                    found: vars.found !== undefined ? String(vars.found) : '-'
                },
                stats: {
                    currDepth: callStack.length,
                    maxDepth: maxDepth,
                    cellsVisited: visitedCount,
                    backtracks: backtracks,
                    comparisons: comparisons,
                    execTime: Math.max(1, Math.round(performance.now() - startTime))
                },
                matchedPath: [...matchedPath]
            });
        }

        // Initial snapshot
        addSnapshot(1, `Starting Word Search algorithm for word "${word}"`, '🚀', {});

        // Outer Search Loop
        addSnapshot(3, `Looping through board rows (0 to ${rows - 1})`, '🔄', { row: 0 });

        let wordFoundTotal = false;
        let finalMatchedPath = [];

        outerLoop:
        for (let r = 0; r < rows; r++) {
            addSnapshot(3, `Checking row = ${r}`, '📍', { row: r });

            for (let c = 0; c < cols; c++) {
                addSnapshot(5, `Checking col = ${c}. Testing starting cell (${r}, ${c})`, '📍', { row: r, col: c, index: 0, targetChar: word[0] || '-' });

                addSnapshot(7, `Evaluating search(board, "${word}", ${r}, ${c}, 0)`, '🔍', { row: r, col: c, index: 0, targetChar: word[0] });

                const path = [];
                const res = dfsSearch(r, c, 0, null, path);

                if (res) {
                    wordFoundTotal = true;
                    finalMatchedPath = path;
                    addSnapshot(9, `search() returned true! Target word "${word}" FOUND on board!`, '🎉', { row: r, col: c, found: true }, finalMatchedPath);
                    break outerLoop;
                }
            }
        }

        if (!wordFoundTotal) {
            addSnapshot(13, `Search completed: Target word "${word}" CANNOT be formed on the board. Returning false.`, '❌', { found: false });
        }

        function dfsSearch(r, c, index, parentNodeId, currentPath) {
            const nodeID = ++treeNodeCounter;
            const depth = callStack.length + 1;
            if (depth > maxDepth) maxDepth = depth;

            // Stack Frame
            const frame = {
                id: nodeID,
                r: r,
                c: c,
                index: index,
                targetChar: word[index] || '-',
                label: `search(${r}, ${c}, ${index})`
            };
            callStack.push(frame);

            // Tree Node creation
            const treeNode = {
                id: nodeID,
                parentId: parentNodeId,
                r: r,
                c: c,
                index: index,
                label: `(${r},${c}) i:${index}`,
                status: 'current',
                depth: depth
            };
            treeNodes.push(treeNode);

            if (parentNodeId !== null) {
                treeEdges.push({ from: parentNodeId, to: nodeID, status: 'active' });
            }

            addSnapshot(15, `Called search(row=${r}, col=${c}, index=${index})`, '📥', { row: r, col: c, index: index, targetChar: word[index] });

            // Boundary Check (Line 19)
            comparisons++;
            addSnapshot(19, `Checking boundaries for cell (${r}, ${c})`, '📏', { row: r, col: c, index: index, targetChar: word[index] });

            if (r < 0 || r >= rows || c < 0 || c >= cols) {
                addSnapshot(20, `Cell (${r}, ${c}) is Out of Boundary! Returning false`, '⚠️', { row: r, col: c, index: index, found: false });
                treeNode.status = 'failed';
                updateEdgeStatus(parentNodeId, nodeID, 'failed');
                callStack.pop();
                return false;
            }

            // Cell within boundary
            const curChar = boardCopy[r][c];
            visitedCount++;
            boardState[r][c] = 'exploring';

            addSnapshot(21, `Comparing board[${r}][${c}] ('${curChar}') with word[${index}] ('${word[index]}')`, '🔤', { row: r, col: c, index: index, curChar: curChar, targetChar: word[index] });
            comparisons++;

            if (curChar !== word[index]) {
                boardState[r][c] = 'mismatch';
                addSnapshot(22, `Character mismatch at (${r}, ${c}): '${curChar}' != '${word[index]}'. Returning false`, '❌', { row: r, col: c, index: index, curChar: curChar, targetChar: word[index], found: false });
                
                treeNode.status = 'failed';
                updateEdgeStatus(parentNodeId, nodeID, 'failed');
                
                boardState[r][c] = 'unvisited';
                callStack.pop();
                return false;
            }

            // Character matched!
            boardState[r][c] = 'matched';
            currentPath.push([r, c]);

            addSnapshot(21, `Character matched: '${curChar}' == '${word[index]}' at (${r}, ${c})!`, '✅', { row: r, col: c, index: index, curChar: curChar, targetChar: word[index] });

            // Word Complete Check (Line 23)
            addSnapshot(23, `Checking if word complete: index (${index}) == word.length - 1 (${word.length - 1})`, '🎯', { row: r, col: c, index: index });
            comparisons++;

            if (index === word.length - 1) {
                addSnapshot(24, `Word complete! Final character '${word[index]}' matched at (${r}, ${c}). Returning true`, '🏆', { row: r, col: c, index: index, found: true }, currentPath);
                treeNode.status = 'success';
                updateEdgeStatus(parentNodeId, nodeID, 'success');
                callStack.pop();
                return true;
            }

            // Mark '#' (Line 25-26)
            const temp = boardCopy[r][c];
            boardCopy[r][c] = '#';
            boardState[r][c] = 'head';

            addSnapshot(25, `Marking cell (${r}, ${c}) as visited: temp = '${temp}', board[${r}][${c}] = '#'`, '📌', { row: r, col: c, index: index, temp: temp, curChar: '#' });

            // Recursive Calls (Lines 28-31)
            const directions = [
                { dr: -1, dc: 0, name: 'Up', line: 28 },
                { dr: 1, dc: 0, name: 'Down', line: 29 },
                { dr: 0, dc: -1, name: 'Left', line: 30 },
                { dr: 0, dc: 1, name: 'Right', line: 31 }
            ];

            let found = false;

            for (const dir of directions) {
                const nextR = r + dir.dr;
                const nextC = c + dir.dc;

                addSnapshot(dir.line, `Moving ${dir.name} from (${r}, ${c}) to (${nextR}, ${nextC}) for index ${index + 1} ('${word[index + 1]}')`, '⬆️', { row: r, col: c, index: index, temp: temp });

                found = dfsSearch(nextR, nextC, index + 1, nodeID, currentPath);

                if (found) {
                    treeNode.status = 'success';
                    updateEdgeStatus(parentNodeId, nodeID, 'success');
                    break;
                }
            }

            // Restore (Line 32)
            boardCopy[r][c] = temp;
            boardState[r][c] = 'backtracked';
            backtracks++;

            addSnapshot(32, `Backtracking from (${r}, ${c}): Restoring board[${r}][${c}] = '${temp}'`, '↩️', { row: r, col: c, index: index, temp: temp, found: found });

            if (!found) {
                currentPath.pop();
                treeNode.status = 'failed';
                updateEdgeStatus(parentNodeId, nodeID, 'failed');
            }

            // Return found (Line 33)
            addSnapshot(33, `search(${r}, ${c}, ${index}) returning found = ${found}`, '📤', { row: r, col: c, index: index, temp: temp, found: found });
            callStack.pop();

            return found;
        }

        function updateEdgeStatus(fromId, toId, status) {
            if (fromId === null) return;
            const edge = treeEdges.find(e => e.from === fromId && e.to === toId);
            if (edge) edge.status = status;
        }

        return trace;
    }

    // Dynamic Tree Node Layout Engine
    function calculateTreeLayout(nodes, edges) {
        if (!nodes || !nodes.length) return;

        const nodeMap = {};
        nodes.forEach(n => {
            nodeMap[n.id] = n;
            n.children = [];
        });

        let root = null;
        nodes.forEach(n => {
            if (n.parentId !== null && nodeMap[n.parentId]) {
                nodeMap[n.parentId].children.push(n);
            } else if (n.parentId === null) {
                root = n;
            }
        });

        let currentX = 50;
        const levelYGap = 70;   // taller vertical spacing between levels
        const minXGap = 60;     // wider horizontal spacing between leaf nodes

        function assignPositions(node, depth) {
            node.y = depth * levelYGap + 25;
            if (!node.children || node.children.length === 0) {
                node.x = currentX;
                currentX += minXGap;
            } else {
                node.children.forEach(child => assignPositions(child, depth + 1));
                const firstChildX = node.children[0].x;
                const lastChildX = node.children[node.children.length - 1].x;
                node.x = (firstChildX + lastChildX) / 2;
            }
        }

        if (root) {
            assignPositions(root, 0);
        } else {
            nodes.forEach((n, idx) => {
                n.x = 40 + idx * 45;
                n.y = (n.depth || 1) * levelYGap;
            });
        }
    }

    // --- Playback Controller ---
    function handleStart() {
        if (!state.trace.length || state.currentStepIndex >= state.trace.length - 1) {
            state.trace = generateTrace();
            state.currentStepIndex = 0;
        }

        startPlayback();
    }

    function startPlayback() {
        state.isPlaying = true;
        updateControlsUI();

        const delay = 1000 / state.playbackSpeed;
        clearInterval(state.timer);

        state.timer = setInterval(() => {
            if (state.currentStepIndex < state.trace.length - 1) {
                state.currentStepIndex++;
                renderStep(state.currentStepIndex);
            } else {
                pausePlayback();
            }
        }, delay);
    }

    function handlePause() {
        pausePlayback();
    }

    function pausePlayback() {
        state.isPlaying = false;
        clearInterval(state.timer);
        state.timer = null;
        updateControlsUI();
    }

    function stepForward() {
        if (state.isPlaying) pausePlayback();
        if (!state.trace.length) {
            state.trace = generateTrace();
            state.currentStepIndex = 0;
        }

        if (state.currentStepIndex < state.trace.length - 1) {
            state.currentStepIndex++;
            renderStep(state.currentStepIndex);
        }
    }

    function stepBackward() {
        if (state.isPlaying) pausePlayback();

        if (state.currentStepIndex > 0) {
            state.currentStepIndex--;
            renderStep(state.currentStepIndex);
        }
    }

    function handleRestart() {
        if (state.isPlaying) pausePlayback();
        if (!state.trace.length) state.trace = generateTrace();
        state.currentStepIndex = 0;
        renderStep(0);
    }

    function handleReset() {
        if (state.isPlaying) pausePlayback();
        resetTrace();
        renderBoardGrid();
    }

    function resetTrace() {
        state.trace = [];
        state.currentStepIndex = 0;

        DOM.explanationIcon.textContent = '💡';
        DOM.explanationText.innerHTML = 'Click <strong>Start</strong> or <strong>Next Step</strong> to begin visualizing the Word Search backtracking algorithm.';
        DOM.statusBadge.textContent = 'Ready';
        DOM.statusBadge.className = 'status-badge ready';

        // Clear UI panels
        clearCodeHighlights();
        DOM.stackContainer.innerHTML = '<div class="empty-state">Stack is empty</div>';
        DOM.stackCountBadge.textContent = 'Depth: 0';

        DOM.varRow.textContent = '-';
        DOM.varCol.textContent = '-';
        DOM.varIndex.textContent = '-';
        DOM.varCurChar.textContent = '-';
        DOM.varTargetChar.textContent = '-';
        DOM.varTemp.textContent = '-';
        DOM.varFound.textContent = '-';

        DOM.statCurrDepth.textContent = '0';
        DOM.statMaxDepth.textContent = '0';
        DOM.statCellsVisited.textContent = '0';
        DOM.statBacktracks.textContent = '0';
        DOM.statComparisons.textContent = '0';
        DOM.statExecTime.textContent = '0 ms';

        DOM.stepCounter.textContent = 'Step 0 / 0';
        if (DOM.timelineSlider) {
            DOM.timelineSlider.value = 0;
            DOM.timelineSlider.max = 0;
        }

        // Clear cells status
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.className = 'cell status-unvisited';
        });

        // Clear SVG tree
        DOM.treeNodesLayer.innerHTML = '';
        DOM.treeEdgesLayer.innerHTML = '';

        updateControlsUI();
    }

    function updateControlsUI() {
        DOM.startBtn.disabled = state.isPlaying;
        DOM.pauseBtn.disabled = !state.isPlaying;

        const hasTrace = state.trace.length > 0;
        DOM.prevBtn.disabled = !hasTrace || state.currentStepIndex <= 0;
        DOM.nextBtn.disabled = !hasTrace || state.currentStepIndex >= state.trace.length - 1;

        if (state.isPlaying) {
            DOM.statusBadge.textContent = 'Running';
            DOM.statusBadge.className = 'status-badge running';
        } else if (hasTrace && state.currentStepIndex >= state.trace.length - 1) {
            const lastStep = state.trace[state.trace.length - 1];
            if (lastStep.vars.found === 'true') {
                DOM.statusBadge.textContent = 'Word Found';
                DOM.statusBadge.className = 'status-badge success';
            } else {
                DOM.statusBadge.textContent = 'Not Found';
                DOM.statusBadge.className = 'status-badge failed';
            }
        } else if (hasTrace) {
            DOM.statusBadge.textContent = 'Paused';
            DOM.statusBadge.className = 'status-badge paused';
        }
    }

    // --- Render Single Snapshot Step ---
    function renderStep(stepIndex) {
        if (!state.trace.length || stepIndex < 0 || stepIndex >= state.trace.length) return;

        const step = state.trace[stepIndex];

        // 1. Explanation & Commentary
        DOM.explanationIcon.textContent = step.icon;
        DOM.explanationText.textContent = step.explanation;

        // 2. Step Counter & Timeline
        const totalSteps = state.trace.length;
        DOM.stepCounter.textContent = `Step ${stepIndex + 1} / ${totalSteps}`;
        if (DOM.timelineSlider) {
            DOM.timelineSlider.max = totalSteps > 0 ? totalSteps - 1 : 0;
            DOM.timelineSlider.value = stepIndex;
        }

        // 3. Highlight Pseudocode Line
        highlightCodeLine(step.line);

        // 4. Update Board Cell Statuses & Matched Path
        const rows = step.boardState.length;
        const cols = step.boardState[0].length;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cellEl = document.getElementById(`cell-${r}-${c}`);
                if (cellEl) {
                    let status = step.boardState[r][c];

                    if (step.matchedPath.length && step.matchedPath.some(([pr, pc]) => pr === r && pc === c)) {
                        status = 'matched';
                    }

                    cellEl.className = `cell status-${status}`;
                }
            }
        }

        // 5. Update Call Stack Panel
        renderCallStack(step.callStack);

        // 6. Update Live Variables Panel
        DOM.varRow.textContent = step.vars.row;
        DOM.varCol.textContent = step.vars.col;
        DOM.varIndex.textContent = step.vars.index;
        DOM.varCurChar.textContent = step.vars.curChar;
        DOM.varTargetChar.textContent = step.vars.targetChar;
        DOM.varTemp.textContent = step.vars.temp;
        DOM.varFound.textContent = step.vars.found;

        // 7. Update Statistics Panel
        DOM.statCurrDepth.textContent = step.stats.currDepth;
        DOM.statMaxDepth.textContent = step.stats.maxDepth;
        DOM.statCellsVisited.textContent = step.stats.cellsVisited;
        DOM.statBacktracks.textContent = step.stats.backtracks;
        DOM.statComparisons.textContent = step.stats.comparisons;
        DOM.statExecTime.textContent = `${step.stats.execTime} ms`;

        // 8. Render DFS Search Tree SVG
        renderSearchTree(step.treeNodes, step.treeEdges);

        updateControlsUI();
    }

    // --- Pseudocode Line Highlight ---
    function highlightCodeLine(lineNum) {
        clearCodeHighlights();
        const targetLine = document.querySelector(`.code-line[data-line="${lineNum}"]`);
        if (targetLine) {
            targetLine.classList.add('active');

            const container = DOM.codeContainer;
            if (container) {
                const lineTop = targetLine.offsetTop;
                const lineHeight = targetLine.offsetHeight;
                const containerTop = container.scrollTop;
                const containerHeight = container.clientHeight;

                if (lineTop < containerTop) {
                    container.scrollTop = lineTop;
                } else if (lineTop + lineHeight > containerTop + containerHeight) {
                    container.scrollTop = lineTop + lineHeight - containerHeight;
                }
            }
        }
    }

    function clearCodeHighlights() {
        DOM.codeLines.forEach(line => line.classList.remove('active'));
    }

    // --- Call Stack Render ---
    function renderCallStack(stackFrames) {
        DOM.stackCountBadge.textContent = `Depth: ${stackFrames.length}`;

        if (!stackFrames.length) {
            DOM.stackContainer.innerHTML = '<div class="empty-state">Stack is empty</div>';
            return;
        }

        DOM.stackContainer.innerHTML = '';
        stackFrames.forEach((frame, idx) => {
            const frameEl = document.createElement('div');
            const isActive = idx === stackFrames.length - 1;
            frameEl.className = `stack-frame ${isActive ? 'active-call' : ''}`;

            const labelSpan = document.createElement('span');
            labelSpan.textContent = frame.label;

            const charBadge = document.createElement('span');
            charBadge.className = 'pill-badge';
            charBadge.textContent = `target: '${frame.targetChar}'`;

            frameEl.appendChild(labelSpan);
            frameEl.appendChild(charBadge);
            DOM.stackContainer.appendChild(frameEl);
        });
    }

    // --- Search Tree SVG Render ---
    function renderSearchTree(nodes, edges) {
        DOM.treeNodesLayer.innerHTML = '';
        DOM.treeEdgesLayer.innerHTML = '';

        if (!nodes || !nodes.length) return;

        calculateTreeLayout(nodes, edges);

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        nodes.forEach(n => {
            if (n.x !== undefined && n.x < minX) minX = n.x;
            if (n.x !== undefined && n.x > maxX) maxX = n.x;
            if (n.y !== undefined && n.y < minY) minY = n.y;
            if (n.y !== undefined && n.y > maxY) maxY = n.y;
        });

        if (!isFinite(minX) || !isFinite(maxX)) return;

        const padding = 40;
        const width = Math.max(400, maxX - minX + padding * 2);
        const height = Math.max(300, maxY - minY + padding * 2);
        const viewBoxX = minX - padding;
        const viewBoxY = minY - padding;

        DOM.treeSvg.setAttribute('viewBox', `${viewBoxX} ${viewBoxY} ${width} ${height}`);

        // Render Edges
        edges.forEach(edge => {
            const parentNode = nodes.find(n => n.id === edge.from);
            const childNode = nodes.find(n => n.id === edge.to);

            if (parentNode && childNode && parentNode.x !== undefined && childNode.x !== undefined) {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', parentNode.x);
                line.setAttribute('y1', parentNode.y);
                line.setAttribute('x2', childNode.x);
                line.setAttribute('y2', childNode.y);
                line.setAttribute('class', `tree-edge ${edge.status}`);
                DOM.treeEdgesLayer.appendChild(line);
            }
        });

        // Render Nodes
        nodes.forEach(node => {
            if (node.x === undefined || node.y === undefined) return;

            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('class', `tree-node ${node.status}`);

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', 18);
            circle.setAttribute('class', 'tree-node-circle');

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', node.x);
            text.setAttribute('y', node.y);
            text.setAttribute('class', 'tree-node-text');
            text.textContent = node.label;

            group.appendChild(circle);
            group.appendChild(text);
            DOM.treeNodesLayer.appendChild(group);
        });
    }

    // Run Init
    init();
});
