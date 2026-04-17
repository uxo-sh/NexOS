/**
 * NexMaze - 3D Raycasting Game for NexOS
 * Style: Wolfenstein/DOOM-like
 */
class NexMaze {
    constructor(window) {
        this.window = window;
        this.fov = Math.PI / 3;
        this.depth = 16.0;
        this.player = { x: 2.0, y: 2.0, a: 0.0 };
        this.playing = false;
        this.won = false;
        
        // Map with Exit 'E'
        this.map = [
            "################",
            "#..............#",
            "#..###..###....#",
            "#..#......#....#",
            "#..#..##..#....#",
            "#..#..##..#....#",
            "#..###..###....#",
            "#..............#",
            "#.......#......#",
            "#.......#....E.#",
            "#....####......#",
            "#....#.........#",
            "#....#.........#",
            "#..............#",
            "################"
        ].map(row => row.split(''));
        
        this.mapW = this.map[0].length;
        this.mapH = this.map.length;
        
        this.keys = {};
        this.gameLoop = null;
    }

    init() {
        this.container = document.createElement('div');
        this.container.style.cssText = 'display: flex; flex-direction: column; height: 100%; background: #000; overflow: hidden; position: relative;';

        this.canvas = document.createElement('canvas');
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.container.appendChild(this.canvas);

        this.minimap = document.createElement('canvas');
        this.minimap.width = 100;
        this.minimap.height = 100;
        this.minimap.style.cssText = 'position: absolute; top: 10px; right: 10px; border: 2px solid #fff; background: rgba(0,0,0,0.5); z-index: 5;';
        this.container.appendChild(this.minimap);

        this.uiOverlay = document.createElement('div');
        this.uiOverlay.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0,0,0,0.8); z-index: 10; color: #fff;';
        this.container.appendChild(this.uiOverlay);

        this.showStartScreen();

        this.ctx = this.canvas.getContext('2d');
        this.mctx = this.minimap.getContext('2d');

        this.window.el.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.key] = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'z', 'q', 's', 'd', 'w'].includes(e.key.toLowerCase()) || 
                ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'z', 'q', 's', 'd', 'w'].includes(e.key)) {
                e.preventDefault();
            }
        });
        this.window.el.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.key] = false;
        });

        const ro = new ResizeObserver(() => this.resize());
        ro.observe(this.canvas);

        return this.container;
    }

    showStartScreen() {
        this.uiOverlay.style.display = 'flex';
        this.uiOverlay.innerHTML = `
            <h1 style="color:var(--primary); margin-bottom: 20px;">NexMaze</h1>
            <p style="margin-bottom: 20px; text-align: center; color: #ccc;">Find the <span style="color:#00ff00; font-weight:bold;">Green Exit</span> to escape!</p>
            <button id="maze-play" style="padding: 10px 30px; font-size: 18px; background: var(--primary); color: #fff; border: none; border-radius: 8px; cursor: pointer;">Enter Labyrinth</button>
            <p style="margin-top: 20px; font-size: 12px; color: #888;">ZQSD / Arrows to Move | Click Window to Focus</p>
        `;
        this.uiOverlay.querySelector('#maze-play').onclick = () => {
            this.uiOverlay.style.display = 'none';
            this.start();
        };
    }

    start() {
        this.player = { x: 2.0, y: 2.0, a: 0.0 };
        this.playing = true;
        this.won = false;
        this.window.el.focus();
        this.resize();
        if (this.gameLoop) clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), 1000/30);
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
        if (this.playing) this.draw();
    }

    update() {
        if (!this.playing || this.won) return;

        // Rotation
        if (this.keys['ArrowLeft'] || this.keys['q'] || this.keys['a']) this.player.a -= 0.1;
        if (this.keys['ArrowRight'] || this.keys['d']) this.player.a += 0.1;
        
        // Movement calculation (sliding collision)
        let moveX = 0;
        let moveY = 0;
        
        const speed = 0.08;
        const dy = Math.cos(this.player.a) * speed;
        const dx = Math.sin(this.player.a) * speed;

        if (this.keys['ArrowUp'] || this.keys['z'] || this.keys['w']) {
            moveX += dy;
            moveY += dx;
        }
        if (this.keys['ArrowDown'] || this.keys['s']) {
            moveX -= dy;
            moveY -= dx;
        }

        // Apply movement with independent axis check (sliding)
        if (moveX !== 0 || moveY !== 0) {
            const nextX = this.player.x + moveX;
            const nextY = this.player.y + moveY;
            
            // Check X axis
            if (this.isWalkable(nextX, this.player.y)) {
                this.player.x = nextX;
            }
            // Check Y axis
            if (this.isWalkable(this.player.x, nextY)) {
                this.player.y = nextY;
            }
            
            // Goal check
            if (this.map[Math.floor(this.player.x)][Math.floor(this.player.y)] === 'E') {
                this.victory();
            }
        }

        this.draw();
        this.drawMinimap();
    }

    isWalkable(x, y) {
        const tx = Math.floor(x);
        const ty = Math.floor(y);
        if (tx < 0 || tx >= this.mapW || ty < 0 || ty >= this.mapH) return false;
        return this.map[tx][ty] === '.' || this.map[tx][ty] === 'E';
    }

    victory() {
        this.won = true;
        this.uiOverlay.style.display = 'flex';
        this.uiOverlay.innerHTML = `
            <h1 style="color:#00ff00; margin-bottom: 10px;">MISSION ACCOMPLISHED</h1>
            <p style="margin-bottom: 20px; color: #fff;">You escaped the Labyrinth!</p>
            <button id="maze-restart" style="padding: 10px 30px; font-size: 16px; background: #fff; color: #000; border: none; border-radius: 8px; cursor: pointer;">Play Again</button>
        `;
        this.uiOverlay.querySelector('#maze-restart').onclick = () => this.start();
    }

    draw() {
        if (!this.ctx) return;
        const w = this.canvas.width;
        const h = this.canvas.height;
        this.ctx.fillStyle = '#111'; // Ceiling
        this.ctx.fillRect(0, 0, w, h/2);
        this.ctx.fillStyle = '#222'; // Floor
        this.ctx.fillRect(0, h/2, w, h/2);

        for (let x = 0; x < w; x++) {
            const rayAngle = (this.player.a - this.fov / 2.0) + (x / w) * this.fov;
            
            let distToWall = 0;
            let hitWall = false;
            let wallType = '#';
            
            const eyeX = Math.sin(rayAngle);
            const eyeY = Math.cos(rayAngle);
            
            while (!hitWall && distToWall < this.depth) {
                distToWall += 0.05;
                let testX = Math.floor(this.player.x + eyeY * distToWall);
                let testY = Math.floor(this.player.y + eyeX * distToWall);
                
                if (testX < 0 || testX >= this.mapW || testY < 0 || testY >= this.mapH) {
                    hitWall = true;
                    distToWall = this.depth;
                } else {
                    const tile = this.map[testX][testY];
                    if (tile === '#' || tile === 'E') {
                        hitWall = true;
                        wallType = tile;
                    }
                }
            }

            const CA = this.player.a - rayAngle;
            let correctedDist = distToWall * Math.cos(CA);
            if (correctedDist < 0.1) correctedDist = 0.1;

            const ceiling = (h / 2.0) - h / correctedDist;
            const floor = h - ceiling;
            
            const shade = 1.0 - Math.min(distToWall / this.depth, 1.0);
            const color = Math.floor(255 * shade);
            
            if (wallType === 'E') {
                this.ctx.strokeStyle = `rgb(0, ${color}, 0)`; // Exit is green
            } else {
                this.ctx.strokeStyle = `rgb(${color}, ${color}, ${color})`;
            }
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, ceiling);
            this.ctx.lineTo(x, floor);
            this.ctx.stroke();
        }
    }

    drawMinimap() {
        if (!this.mctx) return;
        const mw = this.minimap.width;
        const mh = this.minimap.height;
        this.mctx.clearRect(0, 0, mw, mh);
        
        const cellW = mw / this.mapW;
        const cellH = mh / this.mapH;
        
        for (let i = 0; i < this.mapW; i++) {
            for (let j = 0; j < this.mapH; j++) {
                const tile = this.map[i][j];
                if (tile === '#') {
                    this.mctx.fillStyle = '#fff';
                    this.mctx.fillRect(j * cellW, i * cellH, cellW, cellH);
                } else if (tile === 'E') {
                    this.mctx.fillStyle = '#00ff00';
                    this.mctx.fillRect(j * cellW, i * cellH, cellW, cellH);
                }
            }
        }
        
        this.mctx.fillStyle = '#00a2ff';
        this.mctx.beginPath();
        this.mctx.arc(this.player.y * cellW, this.player.x * cellH, 3, 0, Math.PI * 2);
        this.mctx.fill();
        
        this.mctx.strokeStyle = '#00a2ff';
        this.mctx.beginPath();
        this.mctx.moveTo(this.player.y * cellW, this.player.x * cellH);
        this.mctx.lineTo(
            (this.player.y + Math.sin(this.player.a) * 2) * cellW, 
            (this.player.x + Math.cos(this.player.a) * 2) * cellH
        );
        this.mctx.stroke();
    }
}
