/**
 * NexOS System Controller
 * Manages initialization, themes, persistence, and core OS services.
 */
class System {
    constructor() {
        this.config = {
            theme: 'theme-dark',
            background: 'url',
            backgroundImage: 'nexos_bg.png',
            iconSize: 'medium',
            transparency: 0.7,
            animations: true
        };
        
        this.apps = [];
        this.windowManager = null;
        this.vfs = null; // Virtual File System
    }

    init() {
        console.log("NexOS initializing...");
        this.simulateBoot(() => {
            this.loadSettings();
            if (typeof VFS !== 'undefined') this.vfs = window.vfs;
            this.applyTheme();
        
        // Initialize Window Manager
        if (typeof WindowManager !== 'undefined') {
            this.windowManager = new WindowManager();
            this.windowManager.init();
        }

        this.initClock();
        this.initStartMenu();
        this.initSystemTray();
        this.generateBackground();
        this.registerApps();
        console.log("NexOS Ready.");
    });
}

    simulateBoot(callback) {
        const boot = document.getElementById('boot-screen');
        const progress = boot.querySelector('.boot-progress');
        const text = boot.querySelector('.boot-text');
        
        boot.style.visibility = 'visible';
        boot.style.opacity = '1';
        progress.style.width = '0%';
        
        const steps = ["Initializing Kernel...", "Loading Drivers...", "Starting Desktop...", "Welcome"];
        let currentStep = 0;

        const interval = setInterval(() => {
            currentStep++;
            const percent = (currentStep / steps.length) * 100;
            progress.style.width = percent + '%';
            text.textContent = steps[currentStep - 1];

            if (currentStep >= steps.length) {
                clearInterval(interval);
                setTimeout(() => {
                    boot.style.opacity = '0';
                    setTimeout(() => {
                        boot.style.visibility = 'hidden';
                        if (callback) callback();
                    }, 1000);
                }, 500);
            }
        }, 600);
    }

    loadSettings() {
        const saved = localStorage.getItem('nexOS_settings');
        if (saved) {
            try {
                this.config = { ...this.config, ...JSON.parse(saved) };
            } catch (e) {
                console.error("Failed to load settings", e);
            }
        }
    }

    saveSettings() {
        localStorage.setItem('nexOS_settings', JSON.stringify(this.config));
    }

    applyTheme() {
        document.body.className = this.config.theme;
        document.documentElement.style.setProperty('--surface', `rgba(20, 20, 25, ${this.config.transparency})`);
        
        if (!this.config.animations) {
            document.body.classList.add('no-animations');
        } else {
            document.body.classList.remove('no-animations');
        }
    }

    initClock() {
        const timeEl = document.getElementById('clock-time');
        const dateEl = document.getElementById('clock-date');
        
        const update = () => {
            const now = new Date();
            timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            dateEl.textContent = now.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' });
        };
        
        update();
        setInterval(update, 1000);
    }

    initStartMenu() {
        const startBtn = document.getElementById('start-button');
        const startMenu = document.getElementById('start-menu');
        
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.toggle('hidden');
        });

        document.getElementById('settings-button').onclick = () => {
            this.windowManager.openApp('nextheme');
            startMenu.classList.add('hidden');
        };

        document.getElementById('power-button').onclick = () => {
            if (confirm("Restart NexOS?")) {
                startMenu.classList.add('hidden');
                this.simulateBoot(() => {
                    this.windowManager.windows.forEach(w => this.windowManager.closeWindow(w));
                    location.reload(); // Actually refresh to clear memory, but simulated boot hides it
                });
            }
        };

        document.addEventListener('click', (e) => {
            if (!startMenu.contains(e.target) && e.target !== startBtn) {
                startMenu.classList.add('hidden');
            }
        });
    }

    initSystemTray() {
        const assistBtn = document.getElementById('tray-assist');
        if (assistBtn) {
            assistBtn.onclick = () => this.windowManager.openApp('nexassist');
        }
    }

    generateBackground() {
        const canvas = document.getElementById('desktop-bg');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            this.drawGradient(ctx, canvas.width, canvas.height);
        };

        window.addEventListener('resize', resize);
        resize();
    }

    drawGradient(ctx, w, h) {
        const bg = this.config.background;
        const desktop = document.getElementById('desktop');
        
        if (bg === 'url' && this.config.backgroundImage) {
            desktop.style.backgroundImage = `url(${this.config.backgroundImage})`;
            desktop.style.backgroundSize = 'cover';
            ctx.clearRect(0,0,w,h);
            return;
        } else {
            desktop.style.backgroundImage = 'none';
        }

        const grd = ctx.createLinearGradient(0, 0, w, h);
        if (bg === 'aurora') {
            grd.addColorStop(0, '#00c3ff');
            grd.addColorStop(0.5, '#ffff1c');
            grd.addColorStop(1, '#00ff84');
        } else if (bg === 'space') {
            grd.addColorStop(0, '#000000');
            grd.addColorStop(1, '#1a0033');
        } else if (bg === 'cyber') {
            grd.addColorStop(0, '#ff0055');
            grd.addColorStop(1, '#00ffee');
        } else {
            // Default/Dark/Solarized logic from before
            if (this.config.theme === 'theme-dark') {
                grd.addColorStop(0, '#0f0c29');
                grd.addColorStop(0.5, '#302b63');
                grd.addColorStop(1, '#24243e');
            } else if (this.config.theme === 'theme-solarized') {
                grd.addColorStop(0, '#002b36');
                grd.addColorStop(1, '#073642');
            } else if (this.config.theme === 'theme-retro') {
                grd.addColorStop(0, '#000');
                grd.addColorStop(1, '#001a00');
            } else {
                grd.addColorStop(0, '#0078d4');
                grd.addColorStop(1, '#00bcf2');
            }
        }
        
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        
        ctx.globalAlpha = 0.05;
        ctx.fillStyle = '#fff';
        for(let i=0; i< (bg === 'space' ? 50 : 10); i++) {
            ctx.beginPath();
            ctx.arc(Math.random()*w, Math.random()*h, Math.random()* (bg === 'space' ? 2 : 200), 0, Math.PI*2);
            ctx.fill();
        }
        ctx.globalAlpha = 1.0;
    }

    registerApps() {
        // App definitions
        const appList = [
            { id: 'nexpad', name: 'NexPad', icon: '📝', class: typeof NexPad !== 'undefined' ? NexPad : null },
            { id: 'nexcalc', name: 'NexCalc', icon: '🔢', class: typeof NexCalc !== 'undefined' ? NexCalc : null },
            { id: 'nexfiles', name: 'NexFiles', icon: '📁', class: typeof NexFiles !== 'undefined' ? NexFiles : null },
            { id: 'nexsnake', name: 'NexSnake', icon: '🐍', class: typeof NexSnake !== 'undefined' ? NexSnake : null },
            { id: 'nexmaze', name: 'NexMaze', icon: '🕸️', class: typeof NexMaze !== 'undefined' ? NexMaze : null },
            { id: 'nextheme', name: 'NexTheme', icon: '⚙️', class: typeof NexTheme !== 'undefined' ? NexTheme : null },
            { id: 'nexassist', name: 'NexAssist', icon: '🤖', class: typeof NexAssist !== 'undefined' ? NexAssist : null }
        ];

        this.apps = appList;
        this.renderStartMenu();
        this.renderDesktopIcons();
    }

    renderStartMenu() {
        const grid = document.querySelector('.start-apps-grid');
        grid.innerHTML = '';
        
        this.apps.forEach(app => {
            const el = document.createElement('div');
            el.className = 'start-app-item';
            el.innerHTML = `
                <div class="start-app-icon">${app.icon}</div>
                <div class="start-app-name">${app.name}</div>
            `;
            el.onclick = () => {
                this.windowManager.openApp(app.id);
                document.getElementById('start-menu').classList.add('hidden');
            };
            grid.appendChild(el);
        });
    }

    renderDesktopIcons() {
        const grid = document.getElementById('icons-grid');
        grid.innerHTML = '';
        const sizeMap = { small: 60, medium: 80, large: 100 };
        const visualSize = { small: 24, medium: 32, large: 48 };
        const currSize = sizeMap[this.config.iconSize] || 80;

        this.apps.forEach((app, index) => {
            const el = document.createElement('div');
            el.className = 'desktop-icon';
            el.style.width = currSize + 'px';
            el.style.height = (currSize + 10) + 'px';
            
            el.innerHTML = `
                <div class="icon-visual" style="font-size: ${visualSize[this.config.iconSize]}px">${app.icon}</div>
                <div class="icon-label" style="font-size: ${this.config.iconSize === 'large' ? 13 : 11}px">${app.name}</div>
            `;
            el.style.left = '20px';
            el.style.top = (20 + index * (currSize + 20)) + 'px';
            el.ondblclick = () => this.windowManager.openApp(app.id);
            this.makeDraggableIcon(el);
            grid.appendChild(el);
        });
    }

    makeDraggableIcon(el) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        el.onmousedown = (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = () => {
                document.onmouseup = null;
                document.onmousemove = null;
            };
            document.onmousemove = (e) => {
                e.preventDefault();
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                el.style.top = (el.offsetTop - pos2) + "px";
                el.style.left = (el.offsetLeft - pos1) + "px";
            };
        };
    }
}
