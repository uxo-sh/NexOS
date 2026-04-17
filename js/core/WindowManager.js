/**
 * NexOS Window Manager
 * Handles creating, positioning, and managing window states.
 */
class WindowManager {
    constructor() {
        this.container = document.getElementById('windows-container');
        this.taskbarApps = document.getElementById('taskbar-apps');
        this.windows = [];
        this.activeWindow = null;
        this.zIndexCounter = 1000;
        this.snapThreshold = 50;
    }

    init() {
        // Any specific event listeners for the container can go here
    }

    createWindow(appId, title, contentEl, options = {}) {
        const id = 'win-' + Math.random().toString(36).substr(2, 9);
        const winEl = document.createElement('div');
        winEl.className = 'window';
        winEl.id = id;
        winEl.tabIndex = 0; // Make window focusable
        winEl.style.width = options.width || '600px';
        winEl.style.height = options.height || '400px';
        winEl.style.left = options.left || '100px';
        winEl.style.top = options.top || '100px';
        winEl.style.zIndex = ++this.zIndexCounter;

        winEl.innerHTML = `
            <div class="window-titlebar">
                <div class="window-title">${title}</div>
                <div class="window-controls">
                    <div class="window-btn minimize" title="Minimize">⎯</div>
                    <div class="window-btn maximize" title="Maximize">▢</div>
                    <div class="window-btn close" title="Close">✕</div>
                </div>
            </div>
            <div class="window-content"></div>
        `;

        if (contentEl) {
            winEl.querySelector('.window-content').appendChild(contentEl);
        }

        this.container.appendChild(winEl);
        
        const winObj = {
            id,
            appId,
            el: winEl,
            minimized: false,
            maximized: false,
            prevState: null
        };

        this.windows.push(winObj);
        this.focusWindow(winObj);
        this.makeDraggable(winObj);
        this.makeResizable(winObj);
        this.bindControls(winObj);
        this.createTaskbarIcon(winObj);

        return winObj;
    }

    openApp(appId) {
        // Check if app is already open
        const existing = this.windows.find(w => w.appId === appId);
        if (existing) {
            if (existing.minimized) this.restoreWindow(existing);
            this.focusWindow(existing);
            return;
        }

        // Get app definition from System
        const appDef = window.nexOS.apps.find(a => a.id === appId);
        if (!appDef) return;

        // Instantiate app and get its UI
        let contentEl = document.createElement('div');
        contentEl.style.padding = '20px';
        contentEl.innerHTML = `Loading ${appDef.name}...`;

        const win = this.createWindow(appId, appDef.name, contentEl);

        // Actual app initialization (to be implemented in js/apps/)
        if (appDef.class) {
            const appInstance = new appDef.class(win);
            win.appInstance = appInstance; // Store instance
            // Replace loading content with actual app content
            const actualUI = appInstance.init();
            if (actualUI) {
                win.el.querySelector('.window-content').innerHTML = '';
                win.el.querySelector('.window-content').appendChild(actualUI);
            }
        } else {
            contentEl.innerHTML = `<h2>${appDef.name}</h2><p>This application is still under development.</p>`;
        }
    }

    focusWindow(win) {
        if (this.activeWindow) {
            this.activeWindow.el.classList.remove('focused');
        }
        this.activeWindow = win;
        win.el.classList.add('focused');
        win.el.style.zIndex = ++this.zIndexCounter;
        win.el.focus(); // Give focus to the window
        
        // Update taskbar
        document.querySelectorAll('.taskbar-item').forEach(item => {
            item.classList.toggle('active', item.dataset.winId === win.id);
        });
    }

    minimizeWindow(win) {
        win.minimized = true;
        win.el.classList.add('window-minimizing');
        setTimeout(() => {
            win.el.style.display = 'none';
        }, 300);
        
        // Remove focus if it was active
        if (this.activeWindow === win) {
            this.activeWindow = null;
            win.el.classList.remove('focused');
            // Focus next top window
            const next = [...this.windows]
                .filter(w => !w.minimized)
                .sort((a, b) => parseInt(b.el.style.zIndex) - parseInt(a.el.style.zIndex))[0];
            if (next) this.focusWindow(next);
        }
    }

    restoreWindow(win) {
        win.minimized = false;
        win.el.style.display = 'flex';
        win.el.classList.remove('window-minimizing');
        this.focusWindow(win);
    }

    toggleMaximize(win) {
        if (win.maximized) {
            const s = win.prevState;
            win.el.style.top = s.top;
            win.el.style.left = s.left;
            win.el.style.width = s.width;
            win.el.style.height = s.height;
            win.el.style.borderRadius = 'var(--window-border-radius)';
            win.maximized = false;
        } else {
            win.prevState = {
                top: win.el.style.top,
                left: win.el.style.left,
                width: win.el.style.width,
                height: win.el.style.height
            };
            win.el.style.top = '0';
            win.el.style.left = '0';
            win.el.style.width = '100%';
            win.el.style.height = '100%';
            win.el.style.borderRadius = '0';
            win.maximized = true;
        }
    }

    closeWindow(win) {
        win.el.style.transform = 'scale(0.9)';
        win.el.style.opacity = '0';
        setTimeout(() => {
            win.el.remove();
            const icon = document.querySelector(`.taskbar-item[data-win-id="${win.id}"]`);
            if (icon) icon.remove();
            this.windows = this.windows.filter(w => w.id !== win.id);
            if (this.activeWindow === win) {
                this.activeWindow = null;
                const next = [...this.windows].sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
                if (next) this.focusWindow(next);
            }
        }, 200);
    }

    bindControls(win) {
        const titlebar = win.el.querySelector('.window-titlebar');
        const minBtn = win.el.querySelector('.minimize');
        const maxBtn = win.el.querySelector('.maximize');
        const closeBtn = win.el.querySelector('.close');

        minBtn.onclick = () => this.minimizeWindow(win);
        maxBtn.onclick = () => this.toggleMaximize(win);
        closeBtn.onclick = () => this.closeWindow(win);
        
        win.el.onmousedown = () => this.focusWindow(win);
    }

    makeDraggable(win) {
        const header = win.el.querySelector('.window-titlebar');
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        header.onmousedown = (e) => {
            if (win.maximized || e.button !== 0) return;
            this.focusWindow(win);
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = () => {
                document.onmouseup = null;
                document.onmousemove = null;
                this.checkSnap(win);
            };
            document.onmousemove = (e) => {
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                win.el.style.top = (win.el.offsetTop - pos2) + "px";
                win.el.style.left = (win.el.offsetLeft - pos1) + "px";
            };
        };
    }

    checkSnap(win) {
        const rect = win.el.getBoundingClientRect();
        if (rect.top < this.snapThreshold) {
            this.toggleMaximize(win);
        }
    }

    makeResizable(win) {
        // Add resize handle in bottom-right
        const resizer = document.createElement('div');
        resizer.style.cssText = 'width: 15px; height: 15px; position: absolute; right: 0; bottom: 0; cursor: nwse-resize; z-index: 10;';
        win.el.appendChild(resizer);

        resizer.onmousedown = (e) => {
            if (win.maximized || e.button !== 0) return;
            e.stopPropagation();
            this.focusWindow(win);
            let startW = win.el.offsetWidth;
            let startH = win.el.offsetHeight;
            let startX = e.clientX;
            let startY = e.clientY;

            document.onmousemove = (e) => {
                win.el.style.width = (startW + e.clientX - startX) + 'px';
                win.el.style.height = (startH + e.clientY - startY) + 'px';
            };
            document.onmouseup = () => {
                document.onmousemove = null;
                document.onmouseup = null;
            };
        };
    }

    createTaskbarIcon(win) {
        const appDef = window.nexOS.apps.find(a => a.id === win.appId);
        const item = document.createElement('div');
        item.className = 'taskbar-item active';
        item.dataset.winId = win.id;
        item.title = appDef ? appDef.name : 'Window';
        item.innerHTML = `<span>${appDef ? appDef.icon : '?'}</span>`;
        
        item.onclick = () => {
            if (win.minimized) {
                this.restoreWindow(win);
            } else if (this.activeWindow === win) {
                this.minimizeWindow(win);
            } else {
                this.focusWindow(win);
            }
        };
        
        this.taskbarApps.appendChild(item);
    }
}
