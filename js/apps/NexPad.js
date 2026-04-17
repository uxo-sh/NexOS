/**
 * NexPad - Text Editor for NexOS
 */
class NexPad {
    constructor(window) {
        this.window = window;
        this.container = null;
        this.textarea = null;
        this.currentFilePath = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.className = 'nexpad-container';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.height = '100%';

        this.renderToolbar();
        this.renderEditor();
        this.renderStatusBar();

        return this.container;
    }

    renderToolbar() {
        const toolbar = document.createElement('div');
        toolbar.className = 'app-toolbar';
        toolbar.innerHTML = `
            <button id="pad-new">New</button>
            <button id="pad-open">Open</button>
            <button id="pad-save">Save</button>
            <button id="pad-export">Export .txt</button>
        `;

        toolbar.querySelectorAll('button').forEach(btn => {
            btn.style.marginRight = '5px';
            btn.style.padding = '4px 10px';
            btn.style.background = 'var(--surface-light)';
            btn.style.border = '1px solid var(--border)';
            btn.style.color = 'var(--text)';
            btn.style.borderRadius = '4px';
            btn.style.cursor = 'pointer';
        });

        toolbar.querySelector('#pad-new').onclick = () => this.newFile();
        toolbar.querySelector('#pad-open').onclick = () => this.openFileDialog();
        toolbar.querySelector('#pad-save').onclick = () => this.saveFile();
        toolbar.querySelector('#pad-export').onclick = () => this.exportFile();

        this.container.appendChild(toolbar);
    }

    renderEditor() {
        this.textarea = document.createElement('textarea');
        this.textarea.className = 'nexpad-editor';
        this.textarea.style.flex = '1';
        this.textarea.style.width = '100%';
        this.textarea.style.background = 'transparent';
        this.textarea.style.color = 'var(--text)';
        this.textarea.style.border = 'none';
        this.textarea.style.outline = 'none';
        this.textarea.style.padding = '15px';
        this.textarea.style.fontSize = '14px';
        this.textarea.style.lineHeight = '1.5';
        this.textarea.style.fontFamily = "'Consolas', 'Monaco', monospace";
        this.textarea.style.resize = 'none';
        
        this.textarea.oninput = () => this.updateStatus();
        this.textarea.onclick = () => this.window.el.focus(); // Ensure focus
        
        this.container.appendChild(this.textarea);
    }

    renderStatusBar() {
        this.statusBar = document.createElement('div');
        this.statusBar.className = 'app-statusbar';
        this.statusBar.style.padding = '5px 15px';
        this.statusBar.style.fontSize = '12px';
        this.statusBar.style.color = 'var(--text-dim)';
        this.statusBar.style.borderTop = '1px solid var(--border)';
        this.statusBar.innerHTML = 'Words: 0 | Chars: 0';
        
        this.container.appendChild(this.statusBar);
    }

    updateStatus(message) {
        const text = this.textarea.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        this.statusBar.innerHTML = `Words: ${words} | Chars: ${chars} ${this.currentFilePath ? '| Path: ' + this.currentFilePath : ''} ${message ? ' | <span style="color:var(--primary)">' + message + '</span>' : ''}`;
    }

    newFile() {
        if (this.textarea.value && !this.currentFilePath) {
            if (!confirm("Discard unsaved changes?")) return;
        }
        this.textarea.value = '';
        this.currentFilePath = null;
        this.updateStatus("New file created");
    }

    openFileDialog() {
        const path = prompt("Enter file path (e.g., /Welcome.txt):", this.currentFilePath || '/');
        if (path) {
            this.loadFileContent(path);
        }
    }

    loadFileContent(path) {
        const content = window.vfs.readFile(path);
        if (content !== null) {
            this.textarea.value = content;
            this.currentFilePath = path;
            this.updateStatus("File loaded");
        } else {
            alert("File not found!");
        }
    }

    saveFile() {
        let path = this.currentFilePath;
        if (!path) {
            const name = prompt("Enter file name to save in root (e.g., note.txt):", "note.txt");
            if (!name) return;
            path = '/' + (name.startsWith('/') ? name.substring(1) : name);
        }

        if (window.vfs.exists(path)) {
            window.vfs.writeFile(path, this.textarea.value);
        } else {
            const parts = path.split('/');
            const name = parts.pop();
            const parent = parts.join('/') || '/';
            window.vfs.createFile(parent, name, this.textarea.value);
        }
        
        this.currentFilePath = path;
        this.updateStatus("Saved successfully");
    }

    exportFile() {
        const text = this.textarea.value;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (this.currentFilePath ? this.currentFilePath.split('/').pop() : 'note.txt');
        a.click();
        URL.revokeObjectURL(url);
        this.updateStatus("Exported to download");
    }
}
