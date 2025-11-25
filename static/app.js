// DOM Elements
const controlsForm = document.getElementById("controls");
const statusEl = document.getElementById("status");
const cityStatus = document.getElementById("cityStatus");
const canvas = document.getElementById("visCanvas");
const ctx = canvas.getContext("2d");
const iterationSlider = document.getElementById("iterationSlider");
const iterationLabel = document.getElementById("iterationLabel");
const playToggle = document.getElementById("playToggle");
const stopBtn = document.getElementById("stopBtn");
const speedControl = document.getElementById("speedControl");
const metricsEl = document.getElementById("metrics");
const clearCitiesBtn = document.getElementById("clearCities");
const langSwitch = document.getElementById("langSwitch");

// State
let userPoints = [];
let simulationData = null;
let activeIndex = 0;
let playTimerId = null;
let isRunning = false;
let currentLang = 'zh';
let playbackSpeed = 500; // default 1x speed
let forceStop = false; // 用于强制终止动画
let isPlaying = false; // 是否正在播放历史

// Translations
const translations = {
    zh: {
        title: '蚁群算法可视化',
        citySetupTitle: '城市设置',
        clickToAdd: '请在画布上点击设置城市位置',
        cityCount: '城市数量',
        clearCities: '清除所有城市',
        paramTitle: '算法参数',
        labelAnts: '蚂蚁数量',
        labelIterations: '迭代次数',
        labelAlpha: 'Alpha (信息素影响)',
        labelBeta: 'Beta (距离影响)',
        labelEvaporation: '挥发率',
        runBtn: '开始运行',
        controlTitle: '播放控制',
        playToggle: '播放',
        pauseToggle: '暂停',
        stopBtn: '停止',
        labelSpeed: '播放速度',
        labelIteration: '迭代进度',
        statusTitle: '状态信息',
        idle: '空闲',
        running: '运行中...',
        complete: '完成',
        needCities: '请至少设置 5 个城市',
        currentIter: '当前迭代',
        iterBest: '本轮最优',
        algorithmBest: '算法找到的最优解',
        antMoving: '蚂蚁移动中',
        iteration: '迭代',
        tooltipAnts: '每次迭代中同时搜索路径的蚂蚁数量。数量越多，搜索越全面，但计算时间越长。推荐：20-50',
        tooltipIterations: '算法运行的总轮数。迭代次数越多，解的质量可能越好，但也会增加运行时间。推荐：50-100',
        tooltipAlpha: '信息素在路径选择中的重要程度。值越大，蚂蚁越倾向于选择信息素浓度高的路径。推荐：0.5-2.0',
        tooltipBeta: '启发式信息（距离的倒数）在路径选择中的重要程度。值越大，蚂蚁越倾向于选择距离短的路径。推荐：2.0-5.0',
        tooltipEvaporation: '每次迭代后信息素的衰减比例。值越大，旧信息素消失越快，算法探索性越强。推荐：0.3-0.7',
        tooltipSpeed: '控制蚂蚁移动的速度',
        legendTitle: '图例',
        legendPheromone: '信息素浓度（粒子云越密浓度越高）',
        legendAntPaths: '蚂蚁探索路径（带拖尾特效）',
        legendCities: '城市节点'
    },
    en: {
        title: 'Ant Colony Optimization',
        citySetupTitle: 'City Setup',
        clickToAdd: 'Click on canvas to add cities',
        cityCount: 'Cities',
        clearCities: 'Clear All Cities',
        paramTitle: 'Algorithm Parameters',
        labelAnts: 'Number of Ants',
        labelIterations: 'Iterations',
        labelAlpha: 'Alpha (Pheromone)',
        labelBeta: 'Beta (Distance)',
        labelEvaporation: 'Evaporation Rate',
        runBtn: 'Run Simulation',
        controlTitle: 'Playback Control',
        playToggle: 'Play',
        pauseToggle: 'Pause',
        stopBtn: 'Stop',
        labelSpeed: 'Playback Speed',
        labelIteration: 'Iteration Progress',
        statusTitle: 'Status',
        idle: 'Idle',
        running: 'Running...',
        complete: 'Complete',
        needCities: 'Please add at least 5 cities',
        currentIter: 'Current Iteration',
        iterBest: 'Current Iter Best',
        algorithmBest: 'Algorithm Best Found',
        antMoving: 'Ant Moving',
        iteration: 'Iteration',
        tooltipAnts: 'Number of ants exploring paths in each iteration. More ants = more thorough search but longer computation. Recommended: 20-50',
        tooltipIterations: 'Total number of algorithm rounds. More iterations may improve solution quality but increase runtime. Recommended: 50-100',
        tooltipAlpha: 'Importance of pheromone in path selection. Higher values make ants prefer paths with more pheromone. Recommended: 0.5-2.0',
        tooltipBeta: 'Importance of heuristic information (inverse distance). Higher values make ants prefer shorter paths. Recommended: 2.0-5.0',
        tooltipEvaporation: 'Pheromone decay rate per iteration. Higher values = faster evaporation, more exploration. Recommended: 0.3-0.7',
        tooltipSpeed: 'Control the speed of ant movement',
        legendTitle: 'Legend',
        legendPheromone: 'Pheromone (denser particles = higher)',
        legendAntPaths: 'Ant Paths (with trail effect)',
        legendCities: 'City Nodes'
    }
};

function updateLanguage() {
    const t = translations[currentLang];
    document.getElementById('title').textContent = t.title;
    document.getElementById('citySetupTitle').textContent = t.citySetupTitle;
    document.getElementById('paramTitle').textContent = t.paramTitle;
    
    // Update labels (keeping info icon)
    document.getElementById('labelAnts').innerHTML = `${t.labelAnts} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipAnts">${t.tooltipAnts}</span>`;
    document.getElementById('labelIterations').innerHTML = `${t.labelIterations} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipIterations">${t.tooltipIterations}</span>`;
    document.getElementById('labelAlpha').innerHTML = `${t.labelAlpha} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipAlpha">${t.tooltipAlpha}</span>`;
    document.getElementById('labelBeta').innerHTML = `${t.labelBeta} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipBeta">${t.tooltipBeta}</span>`;
    document.getElementById('labelEvaporation').innerHTML = `${t.labelEvaporation} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipEvaporation">${t.tooltipEvaporation}</span>`;
    
    document.getElementById('labelSpeed').innerHTML = `${t.labelSpeed} &#9432;&#xFE0F;
        <span class="tooltiptext" id="tooltipSpeed">${t.tooltipSpeed}</span>`;
    
    document.getElementById('runBtn').textContent = t.runBtn;
    document.getElementById('controlTitle').textContent = t.controlTitle;
    document.getElementById('labelIteration').textContent = t.labelIteration;
    document.getElementById('statusTitle').textContent = t.statusTitle;
    clearCitiesBtn.textContent = t.clearCities;
    stopBtn.textContent = t.stopBtn;
    
    // Update legend
    document.getElementById('legendTitle').textContent = t.legendTitle;
    document.getElementById('legendPheromone').textContent = t.legendPheromone;
    document.getElementById('legendAntPaths').textContent = t.legendAntPaths;
    document.getElementById('legendCities').textContent = t.legendCities;
    
    if (!isRunning) {
        statusEl.textContent = t.idle;
        cityStatus.textContent = t.clickToAdd + ` (${userPoints.length})`;
    }
    
    if (playTimerId) {
        playToggle.textContent = t.pauseToggle;
    } else {
        playToggle.textContent = t.playToggle;
    }
}

langSwitch.addEventListener('change', (e) => {
    currentLang = e.target.value;
    updateLanguage();
});

// Canvas click to add cities
canvas.addEventListener('click', (e) => {
    if (isRunning) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    userPoints.push([x, y]);
    const t = translations[currentLang];
    cityStatus.textContent = `${t.clickToAdd} (${userPoints.length})`;
    drawUserPoints();
});

function drawUserPoints() {
    clearCanvas();
    ctx.fillStyle = "#f4a261";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    userPoints.forEach(([x, y], index) => {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px Arial";
        ctx.fillText(String(index), x + 12, y + 4);
        ctx.fillStyle = "#f4a261";
    });
}

clearCitiesBtn.addEventListener('click', () => {
    if (isRunning) return;
    userPoints = [];
    simulationData = null;
    clearCanvas();
    const t = translations[currentLang];
    cityStatus.textContent = `${t.clickToAdd} (0)`;
    disableControls();
    drawUserPoints();
});

controlsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    
    const t = translations[currentLang];
    
    if (userPoints.length < 5) {
        statusEl.textContent = t.needCities;
        return;
    }

    stopAnimation();
    isRunning = true;
    statusEl.textContent = t.running;
    metricsEl.textContent = "";

    const formData = new FormData(controlsForm);
    const payload = Object.fromEntries(formData.entries());

    const body = {
        points: userPoints,
        numAnts: Number(payload.numAnts),
        numIterations: Number(payload.numIterations),
        alpha: Number(payload.alpha),
        beta: Number(payload.beta),
        evaporation: Number(payload.evaporation),
    };

    try {
        const response = await fetch("/run", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Simulation failed");
        }

        const data = await response.json();
        await handleSimulationResult(data);
        statusEl.textContent = t.complete;
    } catch (error) {
        console.error(error);
        statusEl.textContent = error.message;
        simulationData = null;
        clearCanvas();
    } finally {
        isRunning = false;
    }
});

iterationSlider.addEventListener("input", () => {
    if (!simulationData) return;
    stopAnimation(); // 拖动进度条时自动暂停播放
    activeIndex = Number(iterationSlider.value);
    drawIteration(activeIndex);
});

speedControl.addEventListener("change", (e) => {
    playbackSpeed = Number(e.target.value);
    if (isPlaying) {
        stopAnimation();
        startPlayback();
    }
});

playToggle.addEventListener("click", () => {
    if (!simulationData) return;
    if (isPlaying) {
        // 暂停播放
        stopAnimation();
        return;
    }
    // 如果已经播放到最后，从头开始
    if (activeIndex >= simulationData.history.length - 1) {
        activeIndex = 0;
        iterationSlider.value = 0;
        drawIteration(0);
    }
    // 开始播放历史
    isPlaying = true;
    forceStop = false;
    startPlayback();
});

async function startPlayback() {
    const t = translations[currentLang];
    playToggle.textContent = t.pauseToggle;
    
    // 从当前索引开始播放
    while (isPlaying && !forceStop && simulationData) {
        if (activeIndex >= simulationData.history.length - 1) {
            // 播放到最后，保持最后状态
            stopAnimation();
            return;
        }
        
        activeIndex += 1;
        iterationSlider.value = activeIndex;
        
        // 显示当前迭代的蚂蚁动画和信息素
        await animateIterationStep(activeIndex);
        
        if (!isPlaying || forceStop) break;
    }
}

async function animateIterationStep(index) {
    if (!simulationData || forceStop || !isPlaying) return;
    
    const { points, history } = simulationData;
    const iteration = history[index];
    const antPaths = iteration.ant_paths || [];
    const pheromone = iteration.pheromone;
    const bestPath = iteration.best_path || iteration.bestPath || [];
    const t = translations[currentLang];
    
    // 更新信息显示
    iterationLabel.textContent = `${iteration.iteration} / ${history.length}`;
    metricsEl.textContent = `${t.currentIter}: ${iteration.iteration}\n${t.iterBest}: ${iteration.best_length.toFixed(2)}\n${t.algorithmBest}: ${simulationData.bestLength.toFixed(2)}`;
    
    // 所有蚂蚁同时移动
    await drawAllAntsSimultaneously(points, antPaths, pheromone);
    
    // 蚂蚁路径显示完后，清除路径，只保留信息素
    if (isPlaying && !forceStop) {
        clearCanvas();
        drawPheromoneParticles(points, pheromone);
        drawPoints(points);
        await sleep(300); // 短暂停顿再进入下一次迭代
    }
}

async function drawAllAntsSimultaneously(points, antPaths, pheromone) {
    if (!antPaths || antPaths.length === 0 || forceStop || !isPlaying) return;
    
    const trailLength = 5; // 拖尾长度
    const maxPathLength = Math.max(...antPaths.map(p => p.length));
    
    // 所有蚂蚁同时移动
    for (let step = 0; step < maxPathLength; step++) {
        if (forceStop || !isPlaying) return;
        
        // 重绘背景
        clearCanvas();
        drawPheromoneParticles(points, pheromone);
        drawPoints(points);
        
        // 绘制所有蚂蚁的拖尾和位置
        for (const path of antPaths) {
            if (step >= path.length) continue;
            
            // 绘制拖尾
            for (let j = Math.max(0, step - trailLength); j <= step; j++) {
                const alpha = (j - Math.max(0, step - trailLength)) / trailLength;
                const current = points[path[j]];
                const next = points[path[(j + 1) % path.length]];
                
                ctx.strokeStyle = `rgba(230, 111, 81, ${0.2 + 0.6 * alpha})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(current[0], current[1]);
                ctx.lineTo(next[0], next[1]);
                ctx.stroke();
            }
            
            // 绘制蚂蚁本体
            const currentPos = points[path[step]];
            ctx.fillStyle = "#ff6b35";
            ctx.shadowColor = "#ff6b35";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(currentPos[0], currentPos[1], 6, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.shadowBlur = 0;
        
        // 速度控制 - playbackSpeed越小越快
        await sleep(playbackSpeed / 10);
    }
}

function drawPheromoneParticles(points, pheromone) {
    if (!pheromone) return;
    
    const n = points.length;
    let maxPher = 0;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (i !== j) maxPher = Math.max(maxPher, pheromone[i][j]);
        }
    }
    
    // 绘制信息素粒子云
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const value = pheromone[i][j];
            if (value > 1e-12) {
                const norm = value / maxPher;
                const p1 = points[i];
                const p2 = points[j];
                
                // 粒子数量根据信息素浓度决定
                const particleCount = Math.floor(5 + 15 * norm);
                
                for (let k = 0; k < particleCount; k++) {
                    const t = k / particleCount;
                    const x = p1[0] + (p2[0] - p1[0]) * t;
                    const y = p1[1] + (p2[1] - p1[1]) * t;
                    
                    // 添加随机偏移
                    const offsetX = (Math.random() - 0.5) * 10;
                    const offsetY = (Math.random() - 0.5) * 10;
                    
                    const size = 1 + 3 * norm;
                    const alpha = 0.2 + 0.6 * norm;
                    
                    ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
                    ctx.beginPath();
                    ctx.arc(x + offsetX, y + offsetY, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
}

function stopAnimation() {
    if (playTimerId) {
        clearInterval(playTimerId);
        playTimerId = null;
    }
    forceStop = true;
    isPlaying = false;
    const t = translations[currentLang];
    playToggle.textContent = t.playToggle;
}

stopBtn.addEventListener("click", () => {
    stopAnimation();
});

async function handleSimulationResult(data) {
    simulationData = data;
    forceStop = false;
    isPlaying = false;
    
    if (!data.history.length) {
        const t = translations[currentLang];
        statusEl.textContent = "No iterations recorded";
        clearCanvas();
        disableControls();
        return;
    }

    iterationSlider.disabled = false;
    iterationSlider.max = Math.max(data.history.length - 1, 0);
    iterationSlider.value = 0;
    activeIndex = 0;
    
    playToggle.disabled = false;
    stopBtn.disabled = false;
    speedControl.disabled = false;
    const t = translations[currentLang];
    playToggle.textContent = t.playToggle;
    
    // 只显示城市点，不显示其他内容
    clearCanvas();
    drawPoints(simulationData.points);
    
    iterationLabel.textContent = `0 / ${data.history.length}`;
    metricsEl.textContent = '';
}

// Animation and Drawing functions (remains unchanged)
async function animateIteration(index) {
    if (!simulationData || forceStop) return;
    
    const { points, history } = simulationData;
    const iteration = history[index];
    const t = translations[currentLang];
    
    // Update info
    iterationLabel.textContent = `${iteration.iteration} / ${history.length}`;
    metricsEl.textContent = `${t.currentIter}: ${iteration.iteration}\n${t.iterBest}: ${iteration.best_length.toFixed(2)}\n${t.algorithmBest}: ${simulationData.bestLength.toFixed(2)}`;
    
    // Show ants exploring (simulate ant movements)
    if (iteration.ant_paths) {
        for (let antPath of iteration.ant_paths.slice(0, 3)) {
            if (forceStop) return;
            await drawAntPath(points, antPath);
        }
    }
    
    // Draw final state
    clearCanvas();
    drawPoints(points);
}

async function drawAntPath(points, path) {
    if (!path || path.length === 0 || forceStop) return;
    
    clearCanvas();
    drawPoints(points);
    
    // Draw path progressively
    for (let i = 0; i < path.length; i++) {
        if (forceStop) return;
        
        const current = points[path[i]];
        const next = points[path[(i + 1) % path.length]];
        
        // Draw existing path
        ctx.strokeStyle = "rgba(100, 150, 200, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let j = 0; j <= i; j++) {
            const p1 = points[path[j]];
            const p2 = points[path[(j + 1) % path.length]];
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
        }
        ctx.stroke();
        
        // Draw ant
        const t = 0.5; // midpoint
        const antX = current[0] + (next[0] - current[0]) * t;
        const antY = current[1] + (next[1] - current[1]) * t;
        
        ctx.fillStyle = "#e76f51";
        ctx.beginPath();
        ctx.arc(antX, antY, 5, 0, Math.PI * 2);
        ctx.fill();
        
        await sleep(30);
    }
}

async function animateIterationStep(index) {
    if (!simulationData || forceStop || !isPlaying) return;
    
    const { points, history } = simulationData;
    const iteration = history[index];
    const antPaths = iteration.ant_paths || [];
    const pheromone = iteration.pheromone;
    const bestPath = iteration.best_path || iteration.bestPath || [];
    const t = translations[currentLang];
    
    // 更新信息显示
    iterationLabel.textContent = `${iteration.iteration} / ${history.length}`;
    metricsEl.textContent = `${t.currentIter}: ${iteration.iteration}\n${t.iterBest}: ${iteration.best_length.toFixed(2)}\n${t.algorithmBest}: ${simulationData.bestLength.toFixed(2)}`;
    
    // 逐个显示蚂蚁的移动（带拖尾效果）
    for (let i = 0; i < antPaths.length; i++) {
        if (forceStop || !isPlaying) break;
        await drawAntWithTrail(points, antPaths[i], pheromone);
        if (forceStop || !isPlaying) break;
    }
    
    // 蚂蚁路径显示完后，清除路径，只保留信息素
    if (isPlaying && !forceStop) {
        clearCanvas();
        drawPheromoneParticles(points, pheromone);
        drawPoints(points);
    }
}

async function animateIterationWithAnts(index) {
    if (!simulationData || forceStop) return;
    
    const { points, history } = simulationData;
    const iteration = history[index];
    const pheromone = iteration.pheromone;
    const antPaths = iteration.ant_paths || [];
    const t = translations[currentLang];
    
    // 更新信息
    iterationLabel.textContent = `${iteration.iteration} / ${history.length}`;
    metricsEl.textContent = `${t.currentIter}: ${iteration.iteration}\n${t.iterBest}: ${iteration.best_length.toFixed(2)}\n${t.algorithmBest}: ${simulationData.bestLength.toFixed(2)}`;
    
    const completedAntPaths = [];
    
    // 逐个显示蚂蚁轨迹
    for (let i = 0; i < antPaths.length; i++) {
        if (forceStop || !isPlaying) break;
        
        // 动画绘制当前蚂蚁的完整轨迹
        await drawAntPathAnimatedWithBackground(points, antPaths[i], pheromone, completedAntPaths);
        
        // 将当前蚂蚁轨迹加入已完成列表
        completedAntPaths.push(antPaths[i]);
        
        if (!isPlaying || forceStop) break;
        await sleep(100);
    }
    
    // 显示完整状态
    if (isPlaying && !forceStop) {
        clearCanvas();
        if (pheromone) {
            drawPheromone(points, pheromone);
        }
        antPaths.forEach(path => drawAntPathStatic(points, path));
        drawPoints(points);
    }
}

function drawIteration(index) {
    if (!simulationData) return;
    const { points, history } = simulationData;
    const iteration = history[index];
    const pheromone = iteration.pheromone;
    const antPaths = iteration.ant_paths || [];
    const t = translations[currentLang];
    clearCanvas();
    // 信息素可视化
    if (pheromone) {
        drawPheromone(points, pheromone);
    }
    // 所有蚂蚁轨迹
    antPaths.forEach(path => drawAntPathStatic(points, path));
    drawPoints(points);
    iterationLabel.textContent = `${iteration.iteration} / ${history.length}`;
    metricsEl.textContent = `${t.currentIter}: ${iteration.iteration}\n${t.iterBest}: ${iteration.best_length.toFixed(2)}\n${t.algorithmBest}: ${simulationData.bestLength.toFixed(2)}`;
}

function drawPheromone(points, pheromone) {
    const n = points.length;
    let maxPher = 0;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (i !== j) maxPher = Math.max(maxPher, pheromone[i][j]);
        }
    }
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const value = pheromone[i][j];
            if (value > 1e-12) {
                const norm = value / maxPher;
                ctx.strokeStyle = `rgba(44, 130, 201, ${0.15 + 0.85 * norm})`;
                ctx.lineWidth = 1 + 6 * norm;
                ctx.beginPath();
                ctx.moveTo(points[i][0], points[i][1]);
                ctx.lineTo(points[j][0], points[j][1]);
                ctx.stroke();
            }
        }
    }
    ctx.lineWidth = 2;
}

function drawPheromoneParticles(points, pheromone) {
    if (!pheromone) return;
    
    const n = points.length;
    let maxPher = 0;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (i !== j) maxPher = Math.max(maxPher, pheromone[i][j]);
        }
    }
    
    // 绘制信息素粒子云
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const value = pheromone[i][j];
            if (value > 1e-12) {
                const norm = value / maxPher;
                const p1 = points[i];
                const p2 = points[j];
                const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
                
                // 粒子数量根据信息素浓度决定
                const particleCount = Math.floor(5 + 15 * norm);
                
                for (let k = 0; k < particleCount; k++) {
                    const t = k / particleCount;
                    const x = p1[0] + (p2[0] - p1[0]) * t;
                    const y = p1[1] + (p2[1] - p1[1]) * t;
                    
                    // 添加随机偏移
                    const offsetX = (Math.random() - 0.5) * 10;
                    const offsetY = (Math.random() - 0.5) * 10;
                    
                    const size = 1 + 3 * norm;
                    const alpha = 0.2 + 0.6 * norm;
                    
                    ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
                    ctx.beginPath();
                    ctx.arc(x + offsetX, y + offsetY, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
}

function drawAntPathStatic(points, path) {
    if (!path || path.length === 0) return;
    ctx.strokeStyle = "rgba(230, 111, 81, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const first = points[path[0]];
    ctx.moveTo(first[0], first[1]);
    for (let i = 1; i < path.length; i++) {
        const point = points[path[i]];
        ctx.lineTo(point[0], point[1]);
    }
    ctx.lineTo(first[0], first[1]);
    ctx.stroke();
}

async function drawAntPathAnimated(points, path) {
    if (!path || path.length === 0 || forceStop || !isPlaying) return;
    
    ctx.strokeStyle = "rgba(230, 111, 81, 0.6)";
    ctx.lineWidth = 2.5;
    
    // 逐步绘制路径
    for (let i = 0; i < path.length; i++) {
        if (forceStop || !isPlaying) return;
        
        const current = points[path[i]];
        const next = points[path[(i + 1) % path.length]];
        
        ctx.beginPath();
        ctx.moveTo(current[0], current[1]);
        ctx.lineTo(next[0], next[1]);
        ctx.stroke();
        
        // 绘制移动的蚂蚁
        ctx.fillStyle = "#e76f51";
        ctx.beginPath();
        ctx.arc(next[0], next[1], 5, 0, Math.PI * 2);
        ctx.fill();
        
        await sleep(30);
    }
    
    // 最后变为静态轨迹
    ctx.strokeStyle = "rgba(230, 111, 81, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const first = points[path[0]];
    ctx.moveTo(first[0], first[1]);
    for (let i = 1; i < path.length; i++) {
        const point = points[path[i]];
        ctx.lineTo(point[0], point[1]);
    }
    ctx.lineTo(first[0], first[1]);
    ctx.stroke();
}

async function drawAntWithTrail(points, path, pheromone) {
    if (!path || path.length === 0 || forceStop || !isPlaying) return;
    
    const trailLength = 5; // 拖尾长度
    
    for (let i = 0; i < path.length; i++) {
        if (forceStop || !isPlaying) return;
        
        // 重绘背景
        clearCanvas();
        drawPheromoneParticles(points, pheromone);
        drawPoints(points);
        
        // 绘制拖尾
        for (let j = Math.max(0, i - trailLength); j <= i; j++) {
            const alpha = (j - Math.max(0, i - trailLength)) / trailLength;
            const current = points[path[j]];
            const next = points[path[(j + 1) % path.length]];
            
            ctx.strokeStyle = `rgba(230, 111, 81, ${0.2 + 0.6 * alpha})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(current[0], current[1]);
            ctx.lineTo(next[0], next[1]);
            ctx.stroke();
        }
        
        // 绘制蚂蚁本体
        const currentPos = points[path[i]];
        ctx.fillStyle = "#ff6b35";
        ctx.shadowColor = "#ff6b35";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(currentPos[0], currentPos[1], 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        await sleep(50);
    }
}

async function drawAntPathAnimatedWithBackground(points, path, pheromone, completedPaths) {
    if (!path || path.length === 0 || forceStop || !isPlaying) return;
    
    // 逐步绘制当前蚂蚁的路径
    for (let i = 0; i < path.length; i++) {
        if (forceStop || !isPlaying) return;
        
        // 重绘整个背景
        clearCanvas();
        
        // 绘制信息素
        if (pheromone) {
            drawPheromone(points, pheromone);
        }
        
        // 绘制已完成的蚂蚁轨迹
        completedPaths.forEach(p => drawAntPathStatic(points, p));
        
        // 绘制当前蚂蚁的部分轨迹
        ctx.strokeStyle = "rgba(230, 111, 81, 0.6)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const first = points[path[0]];
        ctx.moveTo(first[0], first[1]);
        for (let j = 1; j <= i; j++) {
            const point = points[path[j]];
            ctx.lineTo(point[0], point[1]);
        }
        ctx.stroke();
        
        // 绘制移动的蚂蚁
        const currentPos = points[path[i]];
        ctx.fillStyle = "#e76f51";
        ctx.beginPath();
        ctx.arc(currentPos[0], currentPos[1], 6, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制城市点
        drawPoints(points);
        
        await sleep(30);
    }
    
    // 完成后重绘，将当前蚂蚁轨迹变为静态
    clearCanvas();
    if (pheromone) {
        drawPheromone(points, pheromone);
    }
    completedPaths.forEach(p => drawAntPathStatic(points, p));
    drawAntPathStatic(points, path);
    drawPath(points, bestPath, true);
    drawPoints(points);
}

function drawPath(points, path, highlight = false) {
    if (!path || path.length === 0) return;
    ctx.strokeStyle = highlight ? "#e76f51" : "#2a9d8f";
    ctx.lineWidth = highlight ? 4 : 3;
    ctx.shadowColor = highlight ? "#e76f51" : "#2a9d8f";
    ctx.shadowBlur = highlight ? 16 : 10;
    ctx.beginPath();
    const first = points[path[0]];
    ctx.moveTo(first[0], first[1]);
    for (let i = 1; i < path.length; i += 1) {
        const point = points[path[i]];
        ctx.lineTo(point[0], point[1]);
    }
    ctx.lineTo(first[0], first[1]);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
}

function drawPoints(points) {
    ctx.fillStyle = "#f4a261";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    
    points.forEach(([x, y], index) => {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px Arial";
        ctx.fillText(String(index), x + 12, y + 4);
        ctx.fillStyle = "#f4a261";
    });
}

function clearCanvas() {
    ctx.fillStyle = "#0f1419";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function disableControls() {
    iterationSlider.disabled = true;
    playToggle.disabled = true;
    stopBtn.disabled = true;
    speedControl.disabled = true;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Initialize
clearCanvas();
disableControls();
updateLanguage();
