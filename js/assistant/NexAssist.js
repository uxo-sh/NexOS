/**
 * NexAssist - Contextual Assistant for NexOS
 * Rule-based pattern matching for system commands.
 */
class NexAssist {
    constructor(window) {
        this.window = window;
        this.commands = [
            { patterns: ['hello', 'hi', 'hey'], response: "Hello! I am NexAssist. How can I help you today?" },
            { patterns: ['time', 'date', 'what time'], action: () => `The current time is ${new Date().toLocaleTimeString()}.` },
            { patterns: ['open nexpad', 'notepad', 'write'], action: () => { window.nexOS.windowManager.openApp('nexpad'); return "Opening NexPad..."; } },
            { patterns: ['open nexcalc', 'calculator', 'calc'], action: () => { window.nexOS.windowManager.openApp('nexcalc'); return "Opening NexCalc..."; } },
            { patterns: ['open nexfiles', 'files', 'explorer'], action: () => { window.nexOS.windowManager.openApp('nexfiles'); return "Opening NexFiles..."; } },
            { patterns: ['dark mode', 'theme dark'], action: () => { window.nexOS.config.theme = 'theme-dark'; window.nexOS.applyTheme(); window.nexOS.saveSettings(); return "Switched to Dark theme."; } },
            { patterns: ['light mode', 'theme light'], action: () => { window.nexOS.config.theme = 'theme-light'; window.nexOS.applyTheme(); window.nexOS.saveSettings(); return "Switched to Light theme."; } },
            { patterns: ['help', 'what can you do'], response: "I can open apps, change themes, or tell you the time. Try 'Open NexPad' or 'Light mode'." }
        ];
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%; background: var(--surface);';

        this.chatArea = document.createElement('div');
        this.chatArea.style.cssText = 'flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column; gap: 10px;';
        this.container.appendChild(this.chatArea);

        const inputArea = document.createElement('div');
        inputArea.style.cssText = 'padding: 10px; border-top: 1px solid var(--border); display: flex; gap: 10px;';
        
        this.input = document.createElement('input');
        this.input.placeholder = 'Ask me anything...';
        this.input.style.cssText = 'flex: 1; padding: 8px; background: var(--surface-light); border: 1px solid var(--border); color: var(--text); border-radius: 4px;';
        
        const sendBtn = document.createElement('button');
        sendBtn.textContent = 'Send';
        sendBtn.style.cssText = 'padding: 8px 15px; background: var(--primary); color: #fff; border: none; border-radius: 4px; cursor: pointer;';
        
        inputArea.appendChild(this.input);
        inputArea.appendChild(sendBtn);
        this.container.appendChild(inputArea);

        sendBtn.onclick = () => this.handleMessage();
        this.input.onkeydown = (e) => { if (e.key === 'Enter') this.handleMessage(); };

        this.addMessage('System', 'Welcome! I am NexAssist. Type "help" to see what I can do.');

        return this.container;
    }

    handleMessage() {
        const text = this.input.value.trim().toLowerCase();
        if (!text) return;

        this.addMessage('User', this.input.value);
        this.input.value = '';

        let found = false;
        for (const cmd of this.commands) {
            if (cmd.patterns.some(p => text.includes(p))) {
                const response = cmd.action ? cmd.action() : cmd.response;
                this.addMessage('NexAssist', response);
                found = true;
                break;
            }
        }

        if (!found) {
            this.addMessage('NexAssist', "I'm sorry, I don't understand that command. Try 'help' for examples.");
        }
    }

    addMessage(sender, text) {
        const msg = document.createElement('div');
        msg.style.cssText = `
            padding: 8px 12px;
            border-radius: 8px;
            max-width: 80%;
            font-size: 13px;
            ${sender === 'User' ? 'align-self: flex-end; background: var(--primary); color: #fff;' : 'align-self: flex-start; background: var(--surface-light); color: var(--text);'}
        `;
        msg.innerHTML = `<strong>${sender}:</strong> ${text}`;
        this.chatArea.appendChild(msg);
        this.chatArea.scrollTop = this.chatArea.scrollHeight;
    }
}
