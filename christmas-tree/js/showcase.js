const THEMES = {
    gold: {
        key: 'A',
        name: '暖金流星',
        type: 'starlit',
        file: './experiences/starlit/dream-gold.html?demo=1',
    },
    aurora: {
        key: 'B',
        name: '极光秘境',
        type: 'starlit',
        file: './experiences/starlit/aurora.html?demo=1',
    },
    ice: {
        key: 'C',
        name: '冰晶白雪',
        type: 'starlit',
        file: './experiences/starlit/frozen.html?demo=1',
    },
    cyber: {
        key: 'D',
        name: '赛博霓虹',
        type: 'starlit',
        file: './experiences/starlit/cyber.html?demo=1',
    },
    galaxy: {
        key: 'E',
        name: '银河杉树',
        type: 'aurora',
        file: './experiences/aurora/index.html',
    },
};

const stage = document.getElementById('stage');
const veil = document.getElementById('transition-veil');
const treeButton = document.getElementById('tree-btn');
const scatterButton = document.getElementById('scatter-btn');
const themeButton = document.getElementById('theme-btn');
const themeCode = document.getElementById('theme-code');
const themeSheet = document.getElementById('theme-sheet');
const sheetClose = document.getElementById('sheet-close');
const sheetBackdrop = document.getElementById('sheet-backdrop');
const bootMessage = document.getElementById('boot-message');
const themeOptions = [...document.querySelectorAll('.theme-option')];

let currentKey = null;
let currentFrame = null;
let currentType = null;
let currentMode = 'TREE';
let switching = false;

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function loadEventOf(iframe) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('页面加载超时')), 30_000);
        iframe.addEventListener('load', () => {
            clearTimeout(timer);
            resolve();
        }, { once: true });
    });
}

async function waitFor(predicate, timeout = 25_000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
        try {
            const value = predicate();
            if (value) return value;
        } catch {
            // The document can briefly be unavailable while the iframe navigates.
        }
        await sleep(100);
    }
    throw new Error('场景启动超时');
}

function injectStyle(documentRef, css) {
    const style = documentRef.createElement('style');
    style.dataset.showcase = 'true';
    style.textContent = css;
    documentRef.head.appendChild(style);
}

async function prepareStarlit(iframe) {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;

    injectStyle(doc, `
        #back-menu, #diag, #webcam-wrapper, #system-loader, #setup-screen { display: none !important; }
        #ui-layer { pointer-events: none !important; }
    `);

    await waitFor(() => win.startThreeEngine && win.__setChristmasTreeMode);
    win.__setChristmasTreeMode('TREE');
    await sleep(700);
}

async function prepareAurora(iframe) {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;

    await waitFor(() => win.__aurora && doc.getElementById('btnClean'));

    const fallbackButton = [...doc.querySelectorAll('button')]
        .find((button) => /仅用鼠标|触摸/.test(button.textContent || ''));
    fallbackButton?.click();

    doc.body.classList.add('clean');

    injectStyle(doc, `
        #exitClean, #intro, #loader, #toast, #photoModal { display: none !important; }
        .topbar, .themeRow, .wish, .gesturebar, .shapebar, .brushbar,
        #studioPanel, #tunePanel, #photoPanel, #camPanel, #fsmHud {
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }
        #scene { touch-action: none; }
    `);

    await sleep(1_500);
}

async function createReadyFrame(key) {
    const config = THEMES[key];
    const iframe = document.createElement('iframe');
    iframe.className = 'scene-frame';
    iframe.dataset.theme = key;
    iframe.title = config.name;
    iframe.setAttribute('allow', 'fullscreen');
    iframe.src = config.file;

    const loaded = loadEventOf(iframe);
    stage.appendChild(iframe);
    await loaded;

    if (config.type === 'starlit') await prepareStarlit(iframe);
    else await prepareAurora(iframe);

    return iframe;
}

function setMode(mode, { notifyFrame = true } = {}) {
    currentMode = mode;
    const isTree = mode === 'TREE';
    treeButton.classList.toggle('is-active', isTree);
    scatterButton.classList.toggle('is-active', !isTree);
    treeButton.setAttribute('aria-pressed', String(isTree));
    scatterButton.setAttribute('aria-pressed', String(!isTree));

    if (!notifyFrame || !currentFrame) return;

    if (currentType === 'starlit') {
        currentFrame.contentWindow.__setChristmasTreeMode?.(mode);
        return;
    }

    if (currentType === 'aurora') {
        currentFrame.contentWindow.dispatchEvent(new KeyboardEvent('keydown', {
            key: ' ',
            code: 'Space',
            bubbles: true,
        }));
    }
}

function setControlsBusy(busy) {
    treeButton.disabled = busy;
    scatterButton.disabled = busy;
    themeButton.disabled = busy;
}

function updateThemeLabels(key) {
    const config = THEMES[key];
    themeCode.textContent = config.key;
    themeButton.setAttribute('aria-label', `当前为 ${config.key} ${config.name}，点击切换风格`);
    document.body.dataset.theme = key;
    themeOptions.forEach((option) => {
        const selected = option.dataset.theme === key;
        option.classList.toggle('is-current', selected);
        option.setAttribute('aria-current', selected ? 'true' : 'false');
    });
}

function openThemeSheet() {
    themeSheet.classList.add('is-open');
    themeSheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
}

function closeThemeSheet() {
    themeSheet.classList.remove('is-open');
    themeSheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sheet-open');
}

async function switchTheme(key) {
    if (switching || key === currentKey) {
        closeThemeSheet();
        return;
    }

    switching = true;
    closeThemeSheet();
    setControlsBusy(true);
    veil.classList.add('is-active');

    const oldFrame = currentFrame;
    const nextConfig = THEMES[key];
    bootMessage.textContent = `正在准备 ${nextConfig.key} · ${nextConfig.name}…`;

    let nextFrame;
    try {
        nextFrame = await createReadyFrame(key);
    } catch (error) {
        console.error('[showcase] 风格加载失败', error);
        veil.classList.remove('is-active');
        setControlsBusy(false);
        switching = false;
        oldFrame?.classList.remove('is-leaving');
        return;
    }

    void nextFrame.offsetWidth;

    requestAnimationFrame(() => {
        oldFrame?.classList.add('is-leaving');
        nextFrame.classList.add('is-active');
        veil.classList.remove('is-active');
    });

    await sleep(900);
    oldFrame?.remove();

    currentFrame = nextFrame;
    currentKey = key;
    currentType = nextConfig.type;
    updateThemeLabels(key);
    setMode('TREE', { notifyFrame: false });
    setControlsBusy(false);
    switching = false;
    bootMessage.textContent = '准备第一盏灯…';
}

treeButton.addEventListener('click', () => {
    if (currentMode !== 'TREE') setMode('TREE');
});

scatterButton.addEventListener('click', () => {
    if (currentMode !== 'SCATTER') setMode('SCATTER');
});

themeButton.addEventListener('click', openThemeSheet);
sheetClose.addEventListener('click', closeThemeSheet);
sheetBackdrop.addEventListener('click', closeThemeSheet);

themeOptions.forEach((option) => {
    option.addEventListener('click', () => switchTheme(option.dataset.theme));
});

window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeThemeSheet();
});

window.addEventListener('message', (event) => {
    if (!currentFrame || event.source !== currentFrame.contentWindow) return;
    if (event.data?.type === 'tree-mode' && ['TREE', 'SCATTER'].includes(event.data.mode)) {
        setMode(event.data.mode, { notifyFrame: false });
    }
});

function prefetchOtherThemes() {
    const resources = [
        './experiences/starlit/aurora.html',
        './experiences/starlit/frozen.html',
        './experiences/starlit/cyber.html',
        './experiences/aurora/index.html',
        './experiences/aurora/assets/index-BkuY7_hY.js',
        './experiences/aurora/assets/index-2_kVX9uk.css',
    ];
    resources.forEach((href) => {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = href;
        document.head.appendChild(link);
    });
}

async function boot() {
    try {
        const firstFrame = await createReadyFrame('gold');
        currentFrame = firstFrame;
        currentKey = 'gold';
        currentType = 'starlit';
        updateThemeLabels(currentKey);
        setMode('TREE', { notifyFrame: false });
        requestAnimationFrame(() => {
            firstFrame.classList.add('is-active');
            document.body.classList.remove('is-booting');
        });
        setTimeout(prefetchOtherThemes, 1_200);
    } catch (error) {
        console.error('[showcase] 初始场景加载失败', error);
        bootMessage.textContent = '加载失败，请刷新页面重试';
        document.querySelector('.boot-progress')?.remove();
    }
}

boot();
