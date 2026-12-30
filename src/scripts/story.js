// Scroll-driven Fenêtre demo. While the story plays, every frame is a pure function of the scroll
// position (like the App Preview film). The last step hands the same stage over to the visitor.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeIO = (x) => { const v = clamp(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const easeOutBack = (x) => { const v = clamp(x); const c1 = 1.4; const c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const prog = (k, a, b, ease = easeIO) => ease((k - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });
// 0 -> 1 -> 0 bump between a and c, peaking at b.
const bump = (k, a, b, c) => (k < a || k > c ? 0 : k < b ? prog(k, a, b) : 1 - prog(k, b, c));
const HEADER = 68;

const LAYOUTS = {
    wide: { w: 1200, h: 720, editor: [40, 48, 820, 640], browser: [200, 62, 880, 600], fen: [300, 330, 560, 315] },
    narrow: { w: 620, h: 760, editor: [16, 44, 588, 700], browser: [30, 54, 560, 470], fen: [60, 420, 500, 281] },
    // Short phones: a landscape-ish desktop leaves room for the text below.
    short: { w: 620, h: 540, editor: [16, 44, 588, 480], browser: [30, 54, 560, 400], fen: [60, 230, 500, 281] }
};

export const initStory = (root) => {
    if (!root) return;
    const $ = (sel) => root.querySelector(sel);
    const stage = $('[data-stage]');
    const screen = $('[data-screen]');
    const fen = $('[data-fen]');
    const layer = $('[data-layer]');
    const editor = $('[data-editor]');
    const browser = $('[data-browser]');
    const pillBar = $('[data-pillbar]');
    const menu = $('[data-menu]');
    const opacityBar = $('[data-opacity-bar]');
    const slider = $('[data-opacity]');
    const hint = $('[data-ct-hint]');
    const tray = $('[data-tray]');
    const trayTip = $('[data-tray-tip]');
    const keys = $('[data-keys]');
    const chip = $('[data-chip]');
    const cursorEl = $('[data-cursor]');
    const ripple = $('[data-ripple]');
    const toastEl = $('[data-toast]');
    const target = $('[data-target]');
    const ctToggle = $('[data-ct-toggle]');
    const steps = [...root.querySelectorAll('[data-step]')];
    const railButtons = [...root.querySelectorAll('[data-goto]')];
    const lens = JSON.parse(root.dataset.steps);
    const totalLen = lens.reduce((n, l) => n + l, 0);
    const PLAY = lens.length - 1;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let L = LAYOUTS.wide;
    let scale = 1;
    let geo = null;
    let rect = { x: 0, y: 0, w: 0, h: 0 };
    let playing = false;
    let opacity = 1;
    let clickThrough = false;
    let closed = false;

    // ---------- Layout and measurements (design-space coordinates) ----------
    const place = (el, [x, y, w, h]) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    const applyRect = () => place(fen, [rect.x, rect.y, rect.w, rect.h]);
    const local = (r) => ({ x: (r.left - screen.getBoundingClientRect().left) / scale, y: (r.top - screen.getBoundingClientRect().top) / scale, w: r.width / scale, h: r.height / scale });
    const toLocal = (e) => {
        const r = screen.getBoundingClientRect();
        return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
    };

    const measure = () => {
        // Measure the pill with the window at its final spot and the controls fully in.
        const [fx, fy, fw, fh] = L.fen;
        const saved = { rect: { ...rect }, t: pillBar.style.transform, v: pillBar.style.visibility, bar: opacityBar.className, browser: browser.style.display };
        browser.style.display = 'flex';
        rect = { x: fx, y: fy, w: fw, h: fh };
        applyRect();
        pillBar.style.transform = 'none';
        pillBar.style.visibility = 'visible';
        opacityBar.classList.add('show');
        positionOpacityBar();
        const c = (el) => { const r = local(el.getBoundingClientRect()); return { x: r.x + r.w / 2, y: r.y + r.h / 2, r }; };
        const s = local(slider.getBoundingClientRect());
        geo = {
            caret: c($('[data-act="menu"]')),
            alpha: c($('[data-act="alpha"]')),
            slider: s,
            target: c(target),
            address: c($('[data-address]')),
            tray: c(tray)
        };
        geo.address.x = geo.address.r.x + 90;
        pillBar.style.transform = saved.t;
        pillBar.style.visibility = saved.v;
        opacityBar.className = saved.bar;
        browser.style.display = saved.browser;
        rect = saved.rect;
        applyRect();
    };

    const layout = () => {
        const next = stage.clientWidth >= 560 ? LAYOUTS.wide : window.innerHeight < 900 ? LAYOUTS.short : LAYOUTS.narrow;
        const changed = next !== L || !geo;
        L = next;
        scale = stage.clientWidth / L.w;
        Object.assign(screen.style, { width: `${L.w}px`, height: `${L.h}px`, transform: `scale(${scale})` });
        stage.style.height = `${L.h * scale}px`;
        place(editor, L.editor);
        place(browser, L.browser);
        if (changed) { const [x, y, w, h] = L.fen; rect = { x, y, w, h }; }
        applyRect();
        measure();
    };

    const positionOpacityBar = () => {
        const b = $('[data-act="alpha"]').getBoundingClientRect();
        const bar = pillBar.getBoundingClientRect();
        opacityBar.style.left = `${(b.left + b.width / 2 - bar.left) / scale - opacityBar.offsetWidth / 2}px`;
        opacityBar.style.top = `${(b.bottom - bar.top) / scale + 4}px`;
    };

    // ---------- Shared appliers ----------
    const setOpacity = (value) => {
        opacity = value;
        layer.style.opacity = String(value);
        fen.style.setProperty('--shadow-o', String(value));
        slider.value = String(value);
        slider.style.setProperty('--range-pct', `${((value - 0.1) / 0.9) * 100}%`);
    };
    const shadow = $('[data-shadow]');
    const SHADOW_PAD = 90;
    const setMask = (el, m) => { el.style.webkitMaskImage = m; el.style.maskImage = m; };
    const hole = (x, y) => `radial-gradient(110px at ${x}px ${y}px, transparent 0, transparent 99%, #000 100%)`;
    const setHole = (p) => {
        if (!p) { setMask(layer, ''); setMask(shadow, ''); return; }
        const x = p.x - rect.x;
        const y = p.y - rect.y;
        setMask(layer, hole(x, y));
        setMask(shadow, hole(x + SHADOW_PAD, y + SHADOW_PAD));
    };
    const setBrowser = (front) => {
        browser.style.display = front ? 'flex' : 'none';
        $('[data-appname]').textContent = front ? 'Browser' : 'Code';
    };
    const setCursor = (p, click = 0) => {
        cursorEl.style.display = p ? 'block' : 'none';
        ripple.style.opacity = String(p ? click : 0);
        if (!p) return;
        cursorEl.style.transform = `translate(${p.x - 5}px, ${p.y - 3}px)`;
        ripple.style.transform = `translate(${p.x}px, ${p.y}px) scale(${1 + (1 - click) * 0.7})`;
    };

    // ---------- Story frame: a pure function of (step, k) ----------
    const renderStory = (step, k) => {
        const [fx, fy, fw, fh] = L.fen;
        const final = { x: fx, y: fy, w: fw, h: fh };
        const offscreen = { x: L.w + 40, y: L.h + 40 };
        let browserFront = false;
        let keysO = 0;
        let cursor = null;
        let click = 0;
        let chipState = null;
        let trayHot = false;
        let win = step >= 2 ? final : null;
        let pill = 0;
        let menuOn = false;
        let barOn = false;
        let op = 1;
        let ct = false;
        let hintO = 0;
        let hole = null;
        let selected = false;

        if (step === 0) {
            browserFront = k < 0.5;
            keysO = bump(k, 0.36, 0.48, 0.66);
        } else if (step === 1) {
            browserFront = k >= 0.06;
            keysO = bump(k, -0.2, 0.04, 0.16);
            if (k >= 0.14 && k < 0.78) {
                cursor = k < 0.36 ? mix(offscreen, geo.address, prog(k, 0.14, 0.32)) : mix(geo.address, geo.tray, prog(k, 0.4, 0.7));
                click = bump(k, 0.32, 0.34, 0.42);
            }
            if (k >= 0.38 && k < 0.74) {
                const shrink = 1 - prog(k, 0.66, 0.74);
                const p = cursor || geo.tray;
                chipState = { x: Math.min(p.x + 16, L.w - 290), y: p.y + 20, s: shrink };
            }
            trayHot = k >= 0.6 && k < 0.86;
            if (k >= 0.74) {
                const g = prog(k, 0.74, 0.95, easeOutBack);
                const t = { x: geo.tray.x - 15, y: geo.tray.y - 10, w: 30, h: 20 };
                win = { x: lerp(t.x, final.x, g), y: lerp(t.y, final.y, g), w: lerp(t.w, final.w, g), h: lerp(t.h, final.h, g), fade: clamp((k - 0.74) / 0.04) };
            }
        } else if (step === 2) {
            browserFront = k < 0.42;
            keysO = bump(k, 0.24, 0.4, 0.58);
        } else if (step === 3) {
            const top = { x: final.x + final.w / 2, y: final.y + 20 };
            if (k < 0.4) cursor = mix(offscreen, { x: final.x + final.w * 0.62, y: final.y + final.h * 0.55 }, prog(k, 0, 0.18));
            if (k >= 0.18 && k < 0.4) cursor = mix({ x: final.x + final.w * 0.62, y: final.y + final.h * 0.55 }, top, prog(k, 0.2, 0.32));
            if (k >= 0.4) cursor = mix(top, geo.caret, prog(k, 0.4, 0.54));
            click = bump(k, 0.56, 0.58, 0.66);
            pill = prog(k, 0.1, 0.22);
            menuOn = k >= 0.6;
        } else if (step === 4) {
            pill = 1;
            const thumb = (o) => ({ x: geo.slider.x + 8 + ((o - 0.1) / 0.9) * (geo.slider.w - 16), y: geo.slider.y + geo.slider.h / 2 });
            op = lerp(1, 0.45, prog(k, 0.42, 0.86));
            if (k < 0.24) cursor = mix(geo.caret, geo.alpha, prog(k, 0.04, 0.2));
            else if (k < 0.4) cursor = mix(geo.alpha, thumb(1), prog(k, 0.28, 0.38));
            else cursor = thumb(op);
            click = bump(k, 0.2, 0.22, 0.3);
            barOn = k >= 0.24;
        } else if (step === 5) {
            pill = 1 - prog(k, 0, 0.1);
            op = lerp(0.45, 0.7, prog(k, 0.04, 0.2));
            ct = k >= 0.12;
            hintO = bump(k, 0.12, 0.17, 0.46);
            const center = { x: final.x + final.w * 0.6, y: final.y + final.h * 0.7 };
            cursor = k < 0.46 ? center : mix(center, geo.target, prog(k, 0.46, 0.8));
            click = bump(k, 0.84, 0.86, 0.94);
            selected = k >= 0.86;
            if (ct) hole = { x: cursor.x + 4, y: cursor.y + 8 };
        }

        setBrowser(browserFront);
        keys.style.opacity = String(keysO);
        tray.classList.toggle('hot', trayHot);
        if (chipState) {
            chip.style.display = 'block';
            chip.style.opacity = String(chipState.s);
            chip.style.transform = `translate(${chipState.x}px, ${chipState.y}px) scale(${chipState.s})`;
        } else chip.style.display = 'none';
        fen.classList.toggle('gone', !win);
        if (win) {
            rect = { x: win.x, y: win.y, w: win.w, h: win.h };
            applyRect();
            fen.style.opacity = String(win.fade ?? 1);
        }
        pillBar.style.visibility = pill > 0 ? 'visible' : 'hidden';
        pillBar.style.transform = `translateY(${(pill - 1) * 100}%)`;
        menu.classList.toggle('show', menuOn);
        $('[data-act="menu"]').setAttribute('aria-expanded', String(menuOn));
        opacityBar.classList.toggle('show', barOn);
        if (barOn) positionOpacityBar();
        setOpacity(op);
        fen.classList.toggle('clicked-through', ct);
        hint.style.opacity = String(hintO);
        setHole(hole);
        target.classList.toggle('selected', selected);
        setCursor(cursor, click);
    };

    // ---------- Play mode ----------
    const quests = new Set();
    const questCount = root.querySelectorAll('[data-quest]').length;
    // On small screens only the next quest is listed.
    const markNext = () => {
        const items = [...root.querySelectorAll('[data-quest]')];
        items.forEach((li) => li.classList.remove('next'));
        const next = items.find((li) => !li.classList.contains('done'));
        if (next) next.classList.add('next');
    };
    const complete = (id) => {
        if (!playing || quests.has(id)) return;
        quests.add(id);
        root.querySelector(`[data-quest="${id}"]`).classList.add('done');
        markNext();
        $('[data-count]').textContent = String(quests.size);
        $('[data-progress]').style.width = `${(quests.size / questCount) * 100}%`;
        if (quests.size === questCount) {
            $('[data-done]').hidden = false;
            root.classList.add('quests-finished');
            $('[data-continue]').classList.add('finished');
            $('[data-continue-label]').textContent = 'Keep scrolling to discover even more';
            if (!reduceMotion) confetti();
        }
    };
    const confetti = () => {
        const box = $('.quests').getBoundingClientRect();
        const colors = ['#ea585d', '#262261', '#b05486', '#ff9a8b', '#6c5ce7'];
        for (let i = 0; i < 40; i += 1) {
            const c = document.createElement('i');
            c.className = 'confetti';
            c.style.background = colors[i % colors.length];
            c.style.left = `${box.left + box.width / 2}px`;
            c.style.top = `${box.top + 20}px`;
            document.body.appendChild(c);
            const a = Math.random() * Math.PI * 2;
            const d = 80 + Math.random() * 180;
            c.animate([
                { transform: 'translate(0, 0) rotate(45deg)', opacity: 1 },
                { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 140}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 0 }
            ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' }).onfinish = () => c.remove();
        }
    };
    let toastTimer = 0;
    const toast = (text) => {
        toastEl.textContent = text;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
    };

    const closeMenus = () => {
        menu.classList.remove('show');
        $('[data-act="menu"]').setAttribute('aria-expanded', 'false');
        opacityBar.classList.remove('show');
        $('[data-act="alpha"]').setAttribute('aria-expanded', 'false');
    };
    let hoverLock = false;
    const setHover = (on) => {
        if (!playing) return;
        // Refocusing the page must not bring the pill back over a click-through window.
        if (on && clickThrough) return;
        fen.classList.toggle('hover', on);
        if (on) complete('controls');
        else closeMenus();
    };

    let hintTimer = 0;
    let lastPointer = null;
    const setClickThrough = (on) => {
        clickThrough = on;
        fen.classList.toggle('clicked-through', on);
        $('[data-act="clickthrough"]').setAttribute('aria-pressed', String(on));
        ctToggle.setAttribute('aria-pressed', String(on));
        $('[data-ct-state]').textContent = on ? 'on' : 'off';
        clearTimeout(hintTimer);
        if (on) {
            closeMenus();
            fen.classList.remove('hover');
            hint.style.opacity = '1';
            hintTimer = setTimeout(() => { hint.style.opacity = '0'; }, 2600);
        } else hint.style.opacity = '0';
        setHole(on ? (lastPointer || { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }) : null);
    };

    const META = {
        video: { title: 'Lake Braies.mp4' },
        doc: { title: 'README.md' },
        web: { title: 'Trail map, part 3: lakes at sunrise' }
    };
    const favicon = $('[data-favicon]');
    const ICONS = {
        video: favicon.innerHTML,
        doc: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
        web: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
    };
    const setContent = (id) => {
        fen.dataset.content = id;
        fen.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('show', p.dataset.pane === id));
        $('[data-title]').textContent = META[id].title;
        favicon.innerHTML = ICONS[id];
        root.querySelectorAll('.drop-chip').forEach((c) => c.classList.toggle('active', c.dataset.content === id));
    };

    const trayCenter = () => ({ x: geo.tray.x, y: geo.tray.y });
    const flyWindow = (away) => new Promise((resolve) => {
        if (reduceMotion) { resolve(); return; }
        const c = trayCenter();
        const dx = c.x - (rect.x + rect.w / 2);
        const dy = c.y - (rect.y + rect.h / 2);
        const frames = [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(0.04)`, opacity: 0.2 }];
        fen.animate(away ? frames : frames.reverse(), { duration: 420, easing: away ? 'cubic-bezier(0.6, 0, 0.8, 0.4)' : 'cubic-bezier(0.2, 0.9, 0.3, 1.15)' }).onfinish = resolve;
    });
    let wasClosed = false;
    const closeWindow = async (label) => {
        if (closed) return;
        closed = true;
        setClickThrough(false);
        closeMenus();
        await flyWindow(true);
        if (!playing) return;
        fen.classList.add('gone');
        tray.classList.add('pulse');
        trayTip.classList.add('show');
        wasClosed = true;
        if (label) toast(label);
    };
    const reopen = async () => {
        if (!closed) return;
        closed = false;
        tray.classList.remove('pulse');
        trayTip.classList.remove('show');
        fen.classList.remove('gone');
        await flyWindow(false);
        if (wasClosed) complete('tray');
    };

    const enterPlay = () => {
        playing = true;
        root.classList.add('playing');
        setCursor(null);
        chip.style.display = 'none';
        keys.style.opacity = '0';
        tray.classList.remove('hot');
        setBrowser(false);
        target.classList.remove('selected');
        pillBar.style.transform = '';
        pillBar.style.visibility = '';
        fen.style.opacity = '';
        fen.classList.remove('gone', 'hover');
        menu.classList.remove('show');
        opacityBar.classList.remove('show');
        const [x, y, w, h] = L.fen;
        rect = { x, y, w, h };
        applyRect();
        setOpacity(1);
        setClickThrough(false);
        fen.tabIndex = 0;
        tray.tabIndex = 0;
    };
    const enterStory = () => {
        playing = false;
        root.classList.remove('playing');
        fen.getAnimations().forEach((a) => a.cancel());
        closed = false;
        wasClosed = false;
        tray.classList.remove('pulse');
        trayTip.classList.remove('show');
        fen.classList.remove('hover', 'favorized', 'dragging');
        $('[data-pane="doc"]').classList.remove('source');
        $('[data-md-label]').textContent = 'Markdown Source';
        $('[data-mute-label]').textContent = 'Mute';
        root.querySelectorAll('.line.active').forEach((l) => l.classList.remove('active'));
        setContent('video');
        clickThrough = false;
        fen.tabIndex = -1;
        tray.tabIndex = -1;
        toastEl.classList.remove('show');
        hint.style.opacity = '0';
    };

    // Hover
    fen.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setHover(true); });
    fen.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !hoverLock) setHover(false); });
    fen.addEventListener('focusin', () => setHover(true));
    fen.addEventListener('focusout', (e) => { if (!fen.contains(e.relatedTarget)) setHover(false); });

    // Drag and resize
    let drag = null;
    fen.addEventListener('pointerdown', (e) => {
        if (!playing || clickThrough || e.button !== 0) return;
        if (e.target.closest('button, input, .pill-dropdown, .pill-opacity-bar')) return;
        drag = { resize: Boolean(e.target.closest('[data-resize]')), start: toLocal(e), rect: { ...rect }, moved: 0, type: e.pointerType };
        fen.setPointerCapture(e.pointerId);
        fen.classList.add('dragging');
        hoverLock = true;
        e.preventDefault();
    });
    fen.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const p = toLocal(e);
        const dx = p.x - drag.start.x;
        const dy = p.y - drag.start.y;
        drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
        if (drag.resize) {
            rect.w = Math.min(L.w - 20, Math.max(280, drag.rect.w + dx));
            rect.h = rect.w * 9 / 16;
        } else {
            rect.x = Math.min(L.w - 60, Math.max(60 - rect.w, drag.rect.x + dx));
            rect.y = Math.min(L.h - 40, Math.max(28, drag.rect.y + dy));
        }
        applyRect();
    });
    const endDrag = (e) => {
        if (!drag) return;
        const { moved, type, resize } = drag;
        drag = null;
        fen.classList.remove('dragging');
        hoverLock = false;
        if (moved > 30 && !resize) complete('moved');
        if (moved < 6 && type !== 'mouse') setHover(!fen.classList.contains('hover'));
        if (type === 'mouse' && !fen.matches(':hover')) setHover(false);
        if (e && fen.hasPointerCapture(e.pointerId)) fen.releasePointerCapture(e.pointerId);
    };
    fen.addEventListener('pointerup', endDrag);
    fen.addEventListener('pointercancel', endDrag);
    fen.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 60 : 20;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (!playing || !moves[e.key] || e.target !== fen) return;
        e.preventDefault();
        rect.x = Math.min(L.w - 60, Math.max(60 - rect.w, rect.x + moves[e.key][0]));
        rect.y = Math.min(L.h - 40, Math.max(28, rect.y + moves[e.key][1]));
        applyRect();
        complete('moved');
    });

    slider.addEventListener('input', () => {
        setOpacity(Number(slider.value));
        if (opacity < 0.8) complete('faded');
    });

    stage.addEventListener('pointermove', (e) => {
        lastPointer = toLocal(e);
        if (playing && clickThrough) setHole(lastPointer);
    });
    ctToggle.addEventListener('click', () => setClickThrough(!clickThrough));
    document.addEventListener('keydown', (e) => {
        if (playing && e.altKey && e.shiftKey && e.code === 'KeyC') {
            e.preventDefault();
            setClickThrough(!clickThrough);
        }
    });
    // Anything behind the window counts as clicked through: code, sidebar, title bar or desktop. This uses
    // press and release rather than click, whose target is lost when the pointer slips to the next line.
    let press = null;
    screen.addEventListener('dragstart', (e) => e.preventDefault());
    screen.addEventListener('pointerdown', (e) => {
        press = playing && e.button === 0 && !e.target.closest('[data-fen], [data-tray]') ? toLocal(e) : null;
    });
    screen.addEventListener('pointercancel', () => { press = null; });
    screen.addEventListener('pointerup', (e) => {
        const p = press;
        press = null;
        if (!playing || !p) return;
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const line = hit && hit.closest('.line');
        if (line) {
            root.querySelectorAll('.line.active').forEach((l) => l.classList.remove('active'));
            line.classList.add('active');
        }
        if (!clickThrough || closed) return;
        const inside = p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
        if (inside) {
            complete('through');
            const what = line ? `line ${line.dataset.line}` : hit && hit.closest('[data-editor]') ? 'the editor' : 'the desktop';
            toast(`Clicked ${what}, right through the window`);
        } else if (!quests.has('through')) toast('Almost! Click inside the Fenêtre window');
    });
    tray.addEventListener('click', () => {
        if (!playing) return;
        if (closed) reopen();
        else toast('This is Fenêtre in your menu bar. Drop links and files here.');
    });

    fen.addEventListener('click', (e) => {
        if (!playing) return;
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === 'close') closeWindow();
        else if (act === 'hide') closeWindow('Hidden. It is still in the menu bar.');
        else if (act === 'clickthrough') setClickThrough(true);
        else if (act === 'alpha') {
            const show = !opacityBar.classList.contains('show');
            closeMenus();
            if (show) {
                opacityBar.classList.add('show');
                positionOpacityBar();
                btn.setAttribute('aria-expanded', 'true');
                slider.focus({ preventScroll: true });
            }
        } else if (act === 'favorite') {
            const on = !fen.classList.contains('favorized');
            fen.classList.toggle('favorized', on);
            btn.setAttribute('aria-pressed', String(on));
            toast(on ? 'Saved to your favorites' : 'Removed from favorites');
        } else if (act === 'menu') {
            const show = !menu.classList.contains('show');
            closeMenus();
            menu.classList.toggle('show', show);
            btn.setAttribute('aria-expanded', String(show));
        } else if (act === 'mute') {
            const label = $('[data-mute-label]');
            const muted = label.textContent === 'Mute';
            label.textContent = muted ? 'Unmute' : 'Mute';
            toast(muted ? 'Muted' : 'Sound back on');
            closeMenus();
        } else if (act === 'markdown') {
            const source = $('[data-pane="doc"]').classList.toggle('source');
            $('[data-md-label]').textContent = source ? 'Markdown Preview' : 'Markdown Source';
            closeMenus();
        } else if (act === 'refresh') {
            const page = $('.web-page');
            page.classList.remove('reloading');
            void page.offsetWidth;
            page.classList.add('reloading');
            closeMenus();
        } else if (act === 'settings') {
            toast('Settings live behind the menu bar icon');
            closeMenus();
        }
    });
    document.addEventListener('pointerdown', (e) => { if (playing && !e.target.closest('.pill-bar')) closeMenus(); });

    root.querySelectorAll('.drop-chip').forEach((c) => c.addEventListener('click', async () => {
        if (!playing) return;
        const from = c.getBoundingClientRect();
        const to = tray.getBoundingClientRect();
        if (!reduceMotion) {
            const ghost = document.createElement('div');
            ghost.className = 'flying-chip';
            ghost.textContent = c.textContent.trim();
            ghost.style.left = `${from.left}px`;
            ghost.style.top = `${from.top}px`;
            document.body.appendChild(ghost);
            const dx = to.left + to.width / 2 - from.left - 12;
            const dy = to.top + to.height / 2 - from.top - 12;
            tray.classList.add('hot');
            await ghost.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${dx * 0.6}px, ${Math.min(dy, 0) - 40}px) scale(0.9)`, opacity: 1, offset: 0.55 },
                { transform: `translate(${dx}px, ${dy}px) scale(0.15)`, opacity: 0.2 }
            ], { duration: 750, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' }).finished;
            ghost.remove();
            setTimeout(() => tray.classList.remove('hot'), 250);
        }
        setContent(c.dataset.content);
        if (closed) reopen();
    }));

    // The continue link jumps past the pinned story, wherever the visitor is in it.
    $('[data-continue]').addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: window.scrollY + root.getBoundingClientRect().bottom - HEADER, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    $('[data-reset]').addEventListener('click', () => {
        enterStory();
        enterPlay();
    });

    // ---------- Scroll ----------
    const stepAt = (p) => {
        let acc = 0;
        const pos = p * totalLen;
        for (let i = 0; i < lens.length; i += 1) {
            if (pos < acc + lens[i] || i === lens.length - 1) return { step: i, k: clamp((pos - acc) / lens[i]) };
            acc += lens[i];
        }
        return { step: PLAY, k: 1 };
    };
    let currentStep = -1;
    const progress = () => {
        const r = root.getBoundingClientRect();
        const range = r.height - (window.innerHeight - HEADER);
        return clamp((HEADER - r.top) / range);
    };
    const frame = () => {
        const p = progress();
        const { step, k } = stepAt(p);
        root.classList.toggle('past-start', p > 0.01);
        if (step !== currentStep) {
            currentStep = step;
            steps.forEach((s, i) => s.classList.toggle('on', i === step));
            railButtons.forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('past', i < step); });
        }
        if (step === PLAY) {
            if (!playing) enterPlay();
        } else {
            if (playing) enterStory();
            renderStory(step, k);
        }
    };
    let queued = false;
    const onScroll = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; frame(); });
    };
    railButtons.forEach((b, i) => b.addEventListener('click', () => {
        const before = lens.slice(0, i).reduce((n, l) => n + l, 0);
        const into = i === PLAY ? 0.1 : 0.65;
        const r = root.getBoundingClientRect();
        const range = r.height - (window.innerHeight - HEADER);
        const top = window.scrollY + r.top - HEADER + ((before + lens[i] * into) / totalLen) * range;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));

    setContent('video');
    markNext();
    layout();
    frame();
    window.addEventListener('scroll', onScroll, { passive: true });
    new ResizeObserver(() => { layout(); if (!playing) frame(); }).observe(stage);
    document.fonts?.ready.then(() => { layout(); frame(); });
};
