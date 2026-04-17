/**
 * NexCalc - Scientific Calculator for NexOS
 */
class NexCalc {
    constructor(window) {
        this.window = window;
        this.displayValue = '0';
        this.expression = '';
        this.history = [];
        this.mode = 'standard'; // 'standard' or 'scientific'
    }

    init() {
        this.container = document.createElement('div');
        this.container.className = 'nexcalc-container';
        this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%; padding: 10px; gap: 10px;';

        this.renderDisplay();
        this.renderButtons();
        this.addKeyboardSupport();

        return this.container;
    }

    renderDisplay() {
        const screen = document.createElement('div');
        screen.className = 'calc-screen';
        screen.style.cssText = `
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 15px;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            min-height: 80px;
        `;

        this.exprEl = document.createElement('div');
        this.exprEl.style.cssText = 'font-size: 14px; color: var(--text-dim); min-height: 20px;';
        this.exprEl.textContent = '';

        this.valEl = document.createElement('div');
        this.valEl.style.cssText = 'font-size: 32px; font-weight: 600; color: var(--text);';
        this.valEl.textContent = '0';

        screen.appendChild(this.exprEl);
        screen.appendChild(this.valEl);
        this.container.appendChild(screen);
    }

    renderButtons() {
        const grid = document.createElement('div');
        grid.style.cssText = 'display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; flex: 1;';
        
        const buttons = [
            'C', '(', ')', '/',
            '7', '8', '9', '*',
            '4', '5', '6', '-',
            '1', '2', '3', '+',
            '0', '.', 'DEL', '='
        ];

        // Scientific buttons (optional display based on mode)
        const sciBtns = ['sin', 'cos', 'tan', 'sqrt', 'log', 'pow', 'PI', 'e'];
        
        const modeBtn = document.createElement('button');
        modeBtn.textContent = 'Mode: Standard';
        modeBtn.style.cssText = 'grid-column: span 4; padding: 5px; background: var(--surface-light); border: 1px solid var(--border); color: var(--text); border-radius: 4px; cursor: pointer; margin-bottom: 5px;';
        modeBtn.onclick = () => {
            this.mode = this.mode === 'standard' ? 'scientific' : 'standard';
            modeBtn.textContent = 'Mode: ' + (this.mode === 'standard' ? 'Standard' : 'Scientific');
            this.updateGrid(grid, buttons, sciBtns);
        };
        this.container.appendChild(modeBtn);
        
        this.updateGrid(grid, buttons, sciBtns);
        this.container.appendChild(grid);
    }

    updateGrid(grid, base, sci) {
        grid.innerHTML = '';
        const activeSet = this.mode === 'scientific' ? [...sci, ...base] : base;
        grid.style.gridTemplateColumns = this.mode === 'scientific' ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)';

        activeSet.forEach(label => {
            const btn = document.createElement('button');
            btn.textContent = label;
            btn.style.cssText = `
                padding: 15px 5px;
                border: 1px solid var(--border);
                background: ${['/', '*', '-', '+', '='].includes(label) ? 'var(--primary)' : 'var(--surface-light)'};
                color: ${['/', '*', '-', '+', '='].includes(label) ? '#fff' : 'var(--text)'};
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                transition: transform 0.1s;
            `;
            btn.onmousedown = () => btn.style.transform = 'scale(0.95)';
            btn.onmouseup = () => btn.style.transform = 'scale(1)';
            btn.onclick = () => this.handleInput(label);
            grid.appendChild(btn);
        });
    }

    handleInput(input) {
        if (input === 'C') {
            this.displayValue = '0';
            this.expression = '';
        } else if (input === 'DEL') {
            this.displayValue = this.displayValue.length > 1 ? this.displayValue.slice(0, -1) : '0';
        } else if (input === '=') {
            try {
                // Basic implementation using eval safely-ish or math logic
                // For a real scientific calc, we'd use a parser. Here we use a controlled eval.
                let expr = this.expression + this.displayValue;
                // Replace constants
                expr = expr.replace(/PI/g, 'Math.PI').replace(/e/g, 'Math.E');
                // Replace functions
                expr = expr.replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(').replace(/tan\(/g, 'Math.tan(');
                expr = expr.replace(/sqrt\(/g, 'Math.sqrt(').replace(/log\(/g, 'Math.log10(').replace(/pow\(/g, 'Math.pow(');
                
                const result = eval(expr);
                this.history.push(`${expr} = ${result}`);
                this.displayValue = result.toString();
                this.expression = '';
            } catch (e) {
                this.displayValue = 'Error';
            }
        } else if (['+', '-', '*', '/'].includes(input)) {
            this.expression += this.displayValue + input;
            this.displayValue = '0';
        } else if (['sin', 'cos', 'tan', 'sqrt', 'log', 'pow'].includes(input)) {
            this.displayValue = input + '(';
        } else {
            if (this.displayValue === '0' && input !== '.') {
                this.displayValue = input;
            } else {
                this.displayValue += input;
            }
        }
        this.updateDisplay();
    }

    updateDisplay() {
        this.exprEl.textContent = this.expression;
        this.valEl.textContent = this.displayValue;
    }

    addKeyboardSupport() {
        this.window.el.tabIndex = 0;
        this.window.el.addEventListener('keydown', (e) => {
            const key = e.key;
            if (/[0-9]/.test(key)) this.handleInput(key);
            if (['+', '-', '*', '/'].includes(key)) this.handleInput(key);
            if (key === 'Enter') this.handleInput('=');
            if (key === 'Escape') this.handleInput('C');
            if (key === 'Backspace') this.handleInput('DEL');
            if (key === '.') this.handleInput('.');
        });
    }
}
