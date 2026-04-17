/**
 * NexOS Virtual File System (VFS)
 * Simulates a Unix-like file system stored in localStorage.
 */
class VFS {
    constructor() {
        this.storageKey = 'nexOS_vfs';
        this.fs = {
            '/': { type: 'dir', children: {}, parent: null }
        };
        this.currentPath = '/';
        this.load();
    }

    load() {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
            try {
                this.fs = JSON.parse(saved);
            } catch (e) {
                console.error("VFS load failed", e);
            }
        } else {
            // Initial files
            this.createFile('/', 'Welcome.txt', 'Welcome to NexOS!\n\nThis is your virtual desktop environment.');
            this.createDir('/', 'Documents');
            this.save();
        }
    }

    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.fs));
    }

    getNode(path) {
        if (path === '/') return this.fs['/'];
        const parts = path.split('/').filter(p => p !== '');
        let current = this.fs['/'];
        for (const part of parts) {
            if (current.type !== 'dir' || !current.children[part]) return null;
            current = current.children[part];
        }
        return current;
    }

    createDir(parentPath, name) {
        const parent = this.getNode(parentPath);
        if (!parent || parent.type !== 'dir') return false;
        if (parent.children[name]) return false;
        
        parent.children[name] = {
            type: 'dir',
            children: {},
            created: Date.now()
        };
        this.save();
        return true;
    }

    createFile(parentPath, name, content = '') {
        const parent = this.getNode(parentPath);
        if (!parent || parent.type !== 'dir') return false;
        
        parent.children[name] = {
            type: 'file',
            content: content,
            created: Date.now(),
            modified: Date.now()
        };
        this.save();
        return true;
    }

    writeFile(path, content) {
        const node = this.getNode(path);
        if (node && node.type === 'file') {
            node.content = content;
            node.modified = Date.now();
            this.save();
            return true;
        }
        return false;
    }

    readFile(path) {
        const node = this.getNode(path);
        return (node && node.type === 'file') ? node.content : null;
    }

    deleteNode(path) {
        if (path === '/') return false;
        const lastSlash = path.lastIndexOf('/');
        const parentPath = path.substring(0, lastSlash) || '/';
        const name = path.substring(lastSlash + 1);
        
        const parent = this.getNode(parentPath);
        if (parent && parent.children[name]) {
            delete parent.children[name];
            this.save();
            return true;
        }
        return false;
    }

    listDir(path) {
        const node = this.getNode(path);
        if (node && node.type === 'dir') {
            return Object.keys(node.children).map(name => {
                return { name, ...node.children[name] };
            });
        }
        return [];
    }

    exists(path) {
        return this.getNode(path) !== null;
    }
}

// Global VFS instance
window.vfs = new VFS();
