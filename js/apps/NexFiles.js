/**
 * NexFiles - Virtual File Explorer for NexOS
 */
class NexFiles {
    constructor(window) {
        this.window = window;
        this.currentPath = '/';
        this.viewMode = 'grid'; // 'grid' or 'list'
    }

    init() {
        try {
            console.log("Initializing NexFiles...");
            this.container = document.createElement('div');
            this.container.className = 'nexfiles-container';
            this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%;';

            this.renderToolbar();
            this.renderFileList();
            this.renderStatusBar();
            this.refresh();

            return this.container;
        } catch (e) {
            console.error("NexFiles init failed", e);
            const err = document.createElement('div');
            err.innerHTML = `<div style="padding:20px; color:red;">Failed to load NexFiles: ${e.message}</div>`;
            return err;
        }
    }

    renderToolbar() {
        const toolbar = document.createElement('div');
        toolbar.className = 'app-toolbar';
        
        const backBtn = document.createElement('button');
        backBtn.textContent = '←';
        backBtn.onclick = () => this.navigateBack();
        
        this.breadcrumb = document.createElement('div');
        this.breadcrumb.style.cssText = 'flex: 1; padding: 0 10px; display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--text); overflow: hidden;';
        
        const newFolderBtn = document.createElement('button');
        newFolderBtn.textContent = '+ 📁';
        newFolderBtn.onclick = () => this.createNewDir();

        const newFileBtn = document.createElement('button');
        newFileBtn.textContent = '+ 📄';
        newFileBtn.onclick = () => this.createNewFile();

        const viewToggle = document.createElement('button');
        viewToggle.textContent = '⊞';
        viewToggle.onclick = () => {
            this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
            this.refresh();
        };

        toolbar.append(backBtn, this.breadcrumb, newFolderBtn, newFileBtn, viewToggle);
        
        toolbar.querySelectorAll('button').forEach(btn => {
            btn.style.cssText += 'padding: 4px 10px; background: var(--surface-light); border: 1px solid var(--border); color: var(--text); border-radius: 4px; cursor: pointer; white-space: nowrap;';
        });

        this.container.appendChild(toolbar);
    }

    renderFileList() {
        this.fileList = document.createElement('div');
        this.fileList.className = 'file-list-area';
        this.fileList.style.cssText = 'flex: 1; overflow-y: auto; padding: 15px;';
        this.container.appendChild(this.fileList);
    }

    renderStatusBar() {
        this.statusBar = document.createElement('div');
        this.statusBar.className = 'app-statusbar';
        this.container.appendChild(this.statusBar);
    }

    refresh() {
        if (!window.vfs) {
            console.error("VFS not available");
            return;
        }
        this.updateBreadcrumb();
        this.fileList.innerHTML = '';
        
        if (this.viewMode === 'grid') {
            this.fileList.style.display = 'grid';
            this.fileList.style.gridTemplateColumns = 'repeat(auto-fill, minmax(80px, 1fr))';
            this.fileList.style.gap = '10px';
        } else {
            this.fileList.style.display = 'flex';
            this.fileList.style.flexDirection = 'column';
            this.fileList.style.gap = '2px';
        }

        const items = window.vfs.listDir(this.currentPath);
        items.forEach(item => {
            const el = this.createItemElement(item);
            this.fileList.appendChild(el);
        });

        });

        if (this.statusBar) {
            this.statusBar.textContent = `${items.length} items`;
        }
    }

    createItemElement(item) {
        const el = document.createElement('div');
        const icon = item.type === 'dir' ? '📁' : '📄';
        
        if (this.viewMode === 'grid') {
            el.className = 'file-item grid';
            el.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 10px; cursor: pointer; border-radius: 8px; transition: 0.2s;';
            el.innerHTML = `
                <div style="font-size: 28px;">${icon}</div>
                <div style="font-size: 11px; text-align: center; color: var(--text); word-break: break-all; max-width: 100%;">${item.name}</div>
            `;
        } else {
            el.className = 'file-item list';
            el.style.cssText = 'display: flex; align-items: center; gap: 10px; padding: 6px 15px; cursor: pointer; border-bottom: 1px solid var(--border);';
            el.innerHTML = `
                <div style="font-size: 16px;">${icon}</div>
                <div style="font-size: 13px; color: var(--text); flex: 1; overflow: hidden; text-overflow: ellipsis;">${item.name}</div>
                <div style="font-size: 11px; color: var(--text-dim);">${item.type}</div>
            `;
        }

        el.onmouseenter = () => el.style.background = 'var(--surface-light)';
        el.onmouseleave = () => el.style.background = 'transparent';
        
        el.ondblclick = (e) => {
            e.stopPropagation();
            const fullPath = (this.currentPath === '/' ? '' : this.currentPath) + '/' + item.name;
            if (item.type === 'dir') {
                this.currentPath = fullPath;
                this.refresh();
            } else {
                this.openFile(fullPath);
            }
        };

        // Right click menu
        el.oncontextmenu = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (confirm(`Delete ${item.name}?`)) {
                const fullPath = (this.currentPath === '/' ? '' : this.currentPath) + '/' + item.name;
                window.vfs.deleteNode(fullPath);
                this.refresh();
            }
        };

        return el;
    }

    updateBreadcrumb() {
        if (!this.breadcrumb) return;
        this.breadcrumb.innerHTML = '';
        const parts = this.currentPath.split('/').filter(p => p !== '');
        
        const rootBtn = document.createElement('span');
        rootBtn.textContent = 'NexOS';
        rootBtn.style.cursor = 'pointer';
        rootBtn.onclick = () => { this.currentPath = '/'; this.refresh(); };
        this.breadcrumb.appendChild(rootBtn);

        let pathAccumulator = '';
        parts.forEach(part => {
            this.breadcrumb.appendChild(document.createTextNode(' > '));
            const partBtn = document.createElement('span');
            partBtn.textContent = part;
            partBtn.style.cursor = 'pointer';
            pathAccumulator += '/' + part;
            const targetPath = pathAccumulator;
            partBtn.onclick = () => { this.currentPath = targetPath; this.refresh(); };
            this.breadcrumb.appendChild(partBtn);
        });
    }

    navigateBack() {
        if (this.currentPath === '/') return;
        const parts = this.currentPath.split('/');
        parts.pop();
        this.currentPath = parts.join('/') || '/';
        this.refresh();
    }

    createNewDir() {
        const name = prompt("Enter folder name:");
        if (name) {
            window.vfs.createDir(this.currentPath, name);
            this.refresh();
        }
    }

    createNewFile() {
        const name = prompt("Enter file name (e.g. log.txt):");
        if (name) {
            window.vfs.createFile(this.currentPath, name, "");
            this.refresh();
        }
    }

    openFile(path) {
        if (path.endsWith('.txt') || path.endsWith('.md') || !path.includes('.')) {
            window.nexOS.windowManager.openApp('nexpad');
            setTimeout(() => {
                const padWin = window.nexOS.windowManager.windows.find(w => w.appId === 'nexpad');
                if (padWin && padWin.appInstance) {
                    padWin.appInstance.loadFileContent(path);
                }
            }, 500);
        }
    }
}
