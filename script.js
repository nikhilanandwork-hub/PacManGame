// Simple Pac-Man: Core Chase
// Grid-based maze. Drawn on canvas. One red ghost chases Pac-Man using BFS.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const messageEl = document.getElementById('message');

const TILE = 20; // Each cell is 20x20 pixels
const COLS = canvas.width / TILE; // 21
const ROWS = canvas.height / TILE; // 21

// Maze layout using characters: '#'=wall, '.'=dot, ' ' = empty path
// 21x21 simple maze - symmetric
const raw = [
  "#####################",
  "#........#........# #",
  "#.###.###.#.###.##.#",
  "#.# #.#   .   # #.# #",
  "#.# #.# ### ### #.# #",
  "#........#.#....#..#",
  "###.###.#.#.#.###.##",
  "#...#   .   .#...# #",
  "#.#####.###.#####..#",
  "#..................#",
  "#####.###.#.###.#####",
  "#..................#",
  "#.#####.###.#####..#",
  "#...#   .   .#...# #",
  "###.#.#.#.#.#.#.###",
  "#....#..#.#.#......#",
  "#.# ###.#.#.###.#..#",
  "#.#   #   .   #.#..#",
  "#.###.###.#.###.##.#",
  "#........#........# #",
  "#####################",
].map(r => r.padEnd(COLS, '#'));

// Convert to grid
let grid = [];
for (let y = 0; y < ROWS; y++) {
  grid[y] = [];
  for (let x = 0; x < COLS; x++) {
    const ch = (raw[y] || '#')[x] || '#';
    if (ch === '#') grid[y][x] = 'wall';
    else if (ch === '.' ) grid[y][x] = 'dot';
    else grid[y][x] = 'empty';
  }
}

// Initial positions
let pac = {x:1, y:1, dir:null, nextDir:null, mouth:0};

// Create multiple ghosts. Each ghost has a color and its own speed.
function findNearestOpen(sx, sy){
  if (valid(sx,sy)) return {x:sx,y:sy};
  const q = [{x:sx,y:sy}];
  const seen = Array.from({length:ROWS}, ()=>Array(COLS).fill(false));
  seen[sy][sx] = true;
  for (let i=0;i<q.length;i++){
    const cur = q[i];
    const dirs = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
    for (const d of dirs){
      const nx = cur.x + d.x, ny = cur.y + d.y;
      if (nx<0||ny<0||nx>=COLS||ny>=ROWS) continue;
      if (seen[ny][nx]) continue;
      seen[ny][nx] = true;
      if (valid(nx,ny)) return {x:nx,y:ny};
      q.push({x:nx,y:ny});
    }
  }
  // fallback
  return {x:1,y:1};
}

const ghostColors = ['#e53935','#ff80ab','#00e5ff'];
const ghostStarts = [ {x:COLS-2,y:ROWS-2}, {x:COLS-2,y:1}, {x:1,y:ROWS-2} ];
let ghosts = ghostStarts.map((s,i)=>{
  const p = findNearestOpen(s.x,s.y);
  return { x: p.x, y: p.y, color: ghostColors[i%ghostColors.length], speed: 320 + i*120 };
});
let score = 0;
let lives = 3;
let playing = true;

function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Draw maze
  for (let y=0;y<ROWS;y++){
    for (let x=0;x<COLS;x++){
      const cell = grid[y][x];
      const px = x*TILE, py = y*TILE;
      if (cell === 'wall'){
        ctx.fillStyle = '#04295a';
        ctx.fillRect(px,py,TILE,TILE);
        // inner lighter border
        ctx.strokeStyle = '#083b6c';
        ctx.strokeRect(px+1,py+1,TILE-2,TILE-2);
      } else {
        // path background
        ctx.fillStyle = '#001a2b';
        ctx.fillRect(px,py,TILE,TILE);

        // dot
        if (cell === 'dot'){
          ctx.fillStyle = '#fff3cc';
          ctx.beginPath();
          ctx.arc(px+TILE/2, py+TILE/2, 3, 0, Math.PI*2);
          ctx.fill();
        }
      }
    }
  }

  // Draw Pac-Man
  const pacPx = pac.x*TILE + TILE/2;
  const pacPy = pac.y*TILE + TILE/2;
  const mouthAngle = 0.25 + 0.15*Math.sin(pac.mouth);
  ctx.fillStyle = '#ffeb3b';
  ctx.beginPath();
  let angle = 0;
  // Determine facing angle
  if (pac.dir === 'left') angle = Math.PI;
  else if (pac.dir === 'up') angle = -Math.PI/2;
  else if (pac.dir === 'down') angle = Math.PI/2;
  else if (pac.dir === 'right') angle = 0;
  ctx.moveTo(pacPx, pacPy);
  ctx.arc(pacPx,pacPy, TILE/2 - 1, angle + mouthAngle, angle - mouthAngle, false);
  ctx.closePath();
  ctx.fill();

  // Draw ghosts
  for (const gh of ghosts){
    const gpx = gh.x*TILE + TILE/2;
    const gpy = gh.y*TILE + TILE/2;
    ctx.fillStyle = gh.color;
    ctx.beginPath();
    ctx.arc(gpx, gpy, TILE/2 - 1, Math.PI, 0);
    ctx.lineTo(gpx + TILE/2 -1, gpy + TILE/2 -1);
    ctx.lineTo(gpx + TILE/4, gpy + TILE/2 -1);
    ctx.lineTo(gpx, gpy + TILE/2 -1);
    ctx.lineTo(gpx - TILE/4, gpy + TILE/2 -1);
    ctx.lineTo(gpx - TILE/2 +1, gpy + TILE/2 -1);
    ctx.closePath();
    ctx.fill();
    // eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(gpx - 4, gpy - 2, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(gpx + 4, gpy - 2, 3, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(gpx - 3, gpy - 1, 1.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(gpx + 5, gpy - 1, 1.5, 0, Math.PI*2); ctx.fill();
  }

}

function valid(x,y){
  return x>=0 && x<COLS && y>=0 && y<ROWS && grid[y][x] !== 'wall';
}

function tryMove(entity){
  if (!entity.nextDir) return;
  const off = dirToOffset(entity.nextDir);
  if (valid(entity.x + off.x, entity.y + off.y)){
    entity.dir = entity.nextDir;
    entity.nextDir = null;
  }
}

function dirToOffset(d){
  if (d === 'left') return {x:-1,y:0};
  if (d === 'right') return {x:1,y:0};
  if (d === 'up') return {x:0,y:-1};
  if (d === 'down') return {x:0,y:1};
  return {x:0,y:0};
}

// Move pac one cell if possible
function movePac(){
  if (!pac.dir) return;
  const off = dirToOffset(pac.dir);
  if (valid(pac.x + off.x, pac.y + off.y)){
    pac.x += off.x; pac.y += off.y;
    pac.mouth += 0.6;
    // eat dot
    if (grid[pac.y][pac.x] === 'dot'){
      grid[pac.y][pac.x] = 'empty';
      score += 10;
      scoreEl.textContent = 'Score: ' + score;
      checkWin();
    }
  } else {
    pac.dir = null;
  }
}

function checkWin(){
  for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) if (grid[y][x] === 'dot') return;
  // win
  playing = false;
  showMessage('You win! Final score: ' + score);
}

function showMessage(text){
  messageEl.textContent = text;
  messageEl.classList.remove('hidden');
}

function hideMessage(){
  messageEl.classList.add('hidden');
}

function resetPositions(){
  pac.x = 1; pac.y = 1; pac.dir = null; pac.nextDir = null; pac.mouth = 0;
  // reset each ghost to its nearest start location
  ghosts = ghostStarts.map((s,i)=>{
    const p = findNearestOpen(s.x,s.y);
    return { x: p.x, y: p.y, color: ghostColors[i%ghostColors.length], speed: 320 + i*120 };
  });
  playing = true;
  hideMessage();
}

function loseLife(){
  lives -= 1;
  livesEl.textContent = 'Lives: ' + lives;
  if (lives <= 0){
    playing = false;
    showMessage('Game Over. Score: ' + score);
  } else {
    // brief pause then reset positions
    playing = false;
    showMessage('Ouch! Lives left: ' + lives);
    setTimeout(()=>{ resetPositions(); }, 1000);
  }
}

function checkCollision(){
  for (const gh of ghosts){
    if (pac.x === gh.x && pac.y === gh.y && playing){
      loseLife();
      return;
    }
  }
}

// BFS path from ghost to pac to pick next step
// BFS path from a single ghost to pac to pick next step
function ghostStep(gh){
  if (!playing) return;
  const sx = gh.x, sy = gh.y;
  const tx = pac.x, ty = pac.y;
  if (sx === tx && sy === ty) return;
  const q = [{x:sx,y:sy}];
  const prev = Array.from({length:ROWS}, ()=>Array(COLS).fill(null));
  prev[sy][sx] = 'start';
  let found = false;
  for (let i=0;i<q.length && !found;i++){
    const cur = q[i];
    const dirs = [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}];
    for (const d of dirs){
      const nx = cur.x + d.x, ny = cur.y + d.y;
      if (!valid(nx,ny)) continue;
      if (prev[ny][nx] !== null) continue;
      prev[ny][nx] = cur;
      if (nx === tx && ny === ty){ found = true; break; }
      q.push({x:nx,y:ny});
    }
  }
  if (!found) return;
  let cur = {x:tx,y:ty};
  while (prev[cur.y][cur.x] && prev[cur.y][cur.x] !== 'start'){
    cur = prev[cur.y][cur.x];
  }
  gh.x = cur.x; gh.y = cur.y;
}

// Input
window.addEventListener('keydown', e => {
  const map = {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
  const d = map[e.key];
  if (d){
    pac.nextDir = d;
    // attempt to set dir immediately if possible
    tryMove(pac);
  }
  if (e.key === 'r' || e.key === 'R'){
    // restart
    location.reload();
  }
});

// Game loops
// Pac moves at fixed interval so movement is grid-based
setInterval(()=>{
  if (!playing) return;
  tryMove(pac);
  movePac();
  checkCollision();
}, 160);

// Start independent intervals for each ghost based on their speed
for (const gh of ghosts){
  setInterval(()=>{
    if (!playing) return;
    ghostStep(gh);
    checkCollision();
  }, gh.speed);
}

// Render loop
function loop(){
  draw();
  requestAnimationFrame(loop);
}

// init UI
scoreEl.textContent = 'Score: ' + score;
livesEl.textContent = 'Lives: ' + lives;
loop();

// Quick tip overlay
showMessage('Collect all dots. Arrow keys to move. Press R to restart.');
setTimeout(hideMessage,2000);

// Small helper to ensure there's at least some dots — if none in layout, scatter a few (defensive)
(function ensureDots(){
  let any=false; for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) if (grid[y][x]==='dot') any=true;
  if (!any){
    for (let y=1;y<ROWS-1;y++) for (let x=1;x<COLS-1;x++) if (grid[y][x] !== 'wall') grid[y][x] = 'dot';
  }
})();