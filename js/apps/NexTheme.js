/**
 * NexTheme - System Settings for NexOS
 */
class NexTheme {
    constructor(window) {
        this.window = window;
        this.container = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.className = 'nextheme-container';
        this.render();
        return this.container;
    }

    render() {
        if (!this.container) return;
        this.container.innerHTML = '';
        this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%; padding: 20px; gap: 20px; overflow-y: auto; color: var(--text);';

        const sections = [
            {
                title: 'Themes',
                options: [
                    { name: 'Dark', value: 'theme-dark' },
                    { name: 'Light', value: 'theme-light' },
                    { name: 'Solarized', value: 'theme-solarized' },
                    { name: 'Retro CRT', value: 'theme-retro' }
                ],
                current: window.nexOS.config.theme,
                onchange: (val) => {
                    window.nexOS.config.theme = val;
                    window.nexOS.applyTheme();
                    window.nexOS.saveSettings();
                }
            },
            {
                title: 'Transparency',
                type: 'range',
                min: 0.1, max: 1.0, step: 0.1,
                current: window.nexOS.config.transparency,
                onchange: (val) => {
                    window.nexOS.config.transparency = val;
                    window.nexOS.applyTheme();
                    window.nexOS.saveSettings();
                }
            },
            {
                title: 'Animations',
                type: 'toggle',
                current: window.nexOS.config.animations,
                onchange: (val) => {
                    window.nexOS.config.animations = val;
                    window.nexOS.applyTheme();
                    window.nexOS.saveSettings();
                }
            },
            {
                title: 'Desktop Background',
                options: [
                    { name: 'Dynamic', value: 'default' },
                    { name: 'Aurora', value: 'aurora' },
                    { name: 'Deep Space', value: 'space' },
                    { name: 'Cyberpunk', value: 'cyber' },
                    { name: 'External URL', value: 'url' }
                ],
                current: window.nexOS.config.background,
                onchange: (val) => {
                    if (val === 'url') {
                        const url = prompt("Enter Image URL:");
                        if (url) window.nexOS.config.backgroundImage = url;
                    }
                    window.nexOS.config.background = val;
                    window.nexOS.generateBackground();
                    window.nexOS.saveSettings();
                }
            },
            {
                title: 'Icon Size',
                options: [
                    { name: 'Small', value: 'small' },
                    { name: 'Medium', value: 'medium' },
                    { name: 'Large', value: 'large' }
                ],
                current: window.nexOS.config.iconSize,
                onchange: (val) => {
                    window.nexOS.config.iconSize = val;
                    window.nexOS.renderDesktopIcons();
                    window.nexOS.saveSettings();
                }
            }
        ];

        sections.forEach(sec => {
            const el = document.createElement('div');
            el.innerHTML = `<h3 style="margin-bottom: 10px; font-size: 16px;">${sec.title}</h3>`;
            
            if (sec.options) {
                const group = document.createElement('div');
                group.style.display = 'flex';
                group.style.gap = '10px';
                sec.options.forEach(opt => {
                    const btn = document.createElement('button');
                    btn.textContent = opt.name;
                    btn.style.cssText = `padding: 8px 15px; border-radius: 6px; border: 1px solid var(--border); background: ${sec.current === opt.value ? 'var(--primary)' : 'var(--surface-light)'}; color: var(--text); cursor: pointer;`;
                    btn.onclick = () => {
                        sec.onchange(opt.value);
                        this.render(); 
                    };
                    group.appendChild(btn);
                });
                el.appendChild(group);
            } else if (sec.type === 'range') {
                const input = document.createElement('input');
                input.type = 'range';
                input.min = sec.min;
                input.max = sec.max;
                input.step = sec.step;
                input.value = sec.current;
                input.style.width = '100%';
                input.oninput = (e) => sec.onchange(e.target.value);
                el.appendChild(input);
            } else if (sec.type === 'toggle') {
                const btn = document.createElement('button');
                btn.textContent = sec.current ? 'Enabled' : 'Disabled';
                btn.style.cssText = `padding: 8px 15px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface-light); color: var(--text); cursor: pointer;`;
                btn.onclick = () => {
                    sec.onchange(!sec.current);
                    this.render(); 
                };
                el.appendChild(btn);
            }
            
            this.container.appendChild(el);
        });
    }
}
