/**
 * NexSnake - 2D Snake Game for NexOS
 */
class NexSnake {
    constructor(window) {
        this.window = window;
        this.canvas = null;
        this.ctx = null;
        this.gridSize = 20;
        this.snake = [{x: 10, y: 10}];
        this.food = {x: 15, y: 15};
        this.dir = {x: 1, y: 0};
        this.score = 0;
        this.highScore = localStorage.getItem('nexSnake_highscore') || 0;
        this.speed = 150;
        this.gameLoop = null;
        this.paused = false;
        this.playing = false;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%; background: #000; color: #fff; position: relative;';

        const info = document.createElement('div');
        info.style.cssText = 'padding: 10px; display: flex; justify-content: space-between; font-size: 14px; border-bottom: 1px solid #333;';
        info.innerHTML = `<div>Score: <span id="snake-score">0</span></div><div>High Score: <span id="snake-high">0</span></div>`;
        this.container.appendChild(info);

        this.canvas = document.createElement('canvas');
        this.canvas.style.flex = '1';
        this.canvas.style.cursor = 'none';
        this.container.appendChild(this.canvas);

        this.startScreen = document.createElement('div');
        this.startScreen.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0,0,0,0.8); z-index: 10;';
        this.startScreen.innerHTML = `
            <h1 style="color:var(--primary); margin-bottom: 20px;">NexSnake</h1>
            <button id="snake-play" style="padding: 10px 30px; font-size: 18px; background: var(--primary); color: #fff; border: none; border-radius: 8px; cursor: pointer;">Play Game</button>
            <p style="margin-top: 20px; font-size: 12px; color: #888;">Use Arrow Keys to Move | P to Pause</p>
        `;
        this.container.appendChild(this.startScreen);

        this.startScreen.querySelector('#snake-play').onclick = () => {
            this.startScreen.style.display = 'none';
            this.startGame();
        };

        this.ctx = this.canvas.getContext('2d');
        
        // Handle keyboard on window focus
        this.window.el.addEventListener('keydown', (e) => {
            if (this.playing) this.handleKey(e);
        });

        // Resize observer for canvas
        const ro = new ResizeObserver(() => this.resize());
        ro.observe(this.canvas);

        return this.container;
    }

    startGame() {
        this.playing = true;
        this.paused = false;
        this.resize();
        this.snake = [{x: 5, y: 5}];
        this.dir = {x: 1, y: 0};
        this.score = 0;
        this.speed = 150;
        this.placeFood();
        this.updateInfo();
        
        if (this.gameLoop) clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), this.speed);
        this.window.el.focus(); // Ensure it takes keyboard focus
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
        this.cols = Math.floor(this.canvas.width / this.gridSize);
        this.rows = Math.floor(this.canvas.height / this.gridSize);
        if (this.playing) this.draw();
    }

    placeFood() {
        this.food = {
            x: Math.floor(Math.random() * this.cols),
            y: Math.floor(Math.random() * this.rows)
        };
        // Ensure food not on snake
        if (this.snake.some(s => s.x === this.food.x && s.y === this.food.y)) {
            this.placeFood();
        }
    }

    update() {
        if (this.paused || !this.playing) return;

        const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

        // Wall collision
        if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
            return this.gameOver();
        }

        // Self collision
        if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
            return this.gameOver();
        }

        this.snake.unshift(head);

        // Food collision
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('nexSnake_highscore', this.highScore);
            }
            this.updateInfo();
            this.placeFood();
            // Increase speed
            if (this.speed > 50) {
                clearInterval(this.gameLoop);
                this.speed -= 2;
                this.gameLoop = setInterval(() => this.update(), this.speed);
            }
        } else {
            this.snake.pop();
        }

        this.draw();
    }

    draw() {
        if (!this.ctx) return;
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Food
        this.ctx.fillStyle = '#ff4d4d';
        this.ctx.beginPath();
        this.ctx.arc(this.food.x * this.gridSize + this.gridSize/2, this.food.y * this.gridSize + this.gridSize/2, this.gridSize/2 - 2, 0, Math.PI*2);
        this.ctx.fill();

        // Snake
        this.snake.forEach((s, i) => {
            this.ctx.fillStyle = i === 0 ? '#00a2ff' : '#fff';
            this.ctx.fillRect(s.x * this.gridSize + 1, s.y * this.gridSize + 1, this.gridSize - 2, this.gridSize - 2);
        });
    }

    handleKey(e) {
        const key = e.key;
        if (key === 'ArrowUp' && this.dir.y === 0) { this.dir = {x: 0, y: -1}; e.preventDefault(); }
        if (key === 'ArrowDown' && this.dir.y === 0) { this.dir = {x: 0, y: 1}; e.preventDefault(); }
        if (key === 'ArrowLeft' && this.dir.x === 0) { this.dir = {x: -1, y: 0}; e.preventDefault(); }
        if (key === 'ArrowRight' && this.dir.x === 0) { this.dir = {x: 1, y: 0}; e.preventDefault(); }
        if (key === 'p' || key === 'P') { this.paused = !this.paused; e.preventDefault(); }
    }

    updateInfo() {
        const scoreEl = this.container.querySelector('#snake-score');
        const highEl = this.container.querySelector('#snake-high');
        if (scoreEl) scoreEl.textContent = this.score;
        if (highEl) highEl.textContent = this.highScore;
    }

    gameOver() {
        this.playing = false;
        clearInterval(this.gameLoop);
        this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.canvas.width/2, this.canvas.height/2);
        this.ctx.font = '16px Arial';
        this.ctx.fillText('Press any key or click to restart', this.canvas.width/2, this.canvas.height/2 + 40);
        
        const restart = (e) => {
            if (e) e.preventDefault();
            this.window.el.removeEventListener('keydown', restart);
            this.window.el.removeEventListener('mousedown', restart);
            this.startGame();
        };
        setTimeout(() => {
            this.window.el.addEventListener('keydown', restart);
            this.window.el.addEventListener('mousedown', restart);
        }, 500);
    }
}
