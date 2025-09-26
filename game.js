gameLoop();
// Unique 2D Arena Fighter Game
// Modern, non-pixelated visuals and smooth effects

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Load character image (full-body, transparent background)
const charImg = new Image();
charImg.src = 'char2.png'; // Soul reaper fighter

// Game state
const state = {
  p1: { x: 220, y: 400, health: 100, energy: 100, facing: 1, attacking: false, special: false },
  p2: { x: 740, y: 400, health: 100, energy: 100, facing: -1, attacking: false, special: false },
  effects: [],
  keys: {}
};

// Key input
window.addEventListener('keydown', e => state.keys[e.key] = true);
window.addEventListener('keyup', e => state.keys[e.key] = false);

function drawSkeletonFighter(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing, 1);
  // Body
  ctx.beginPath();
  ctx.arc(0, -60, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#eaf6ff';
  ctx.shadowColor = '#00d4ff';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
  // Eyes
  ctx.fillStyle = '#00d4ff';
  ctx.beginPath();
  ctx.arc(-10, -65, 5, 0, Math.PI * 2);
  ctx.arc(10, -65, 5, 0, Math.PI * 2);
  ctx.fill();
  // Torso
  ctx.fillStyle = '#eaf6ff';
  ctx.fillRect(-10, -32, 20, 60);
  // Arms
  ctx.strokeStyle = '#eaf6ff';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-10, -20); ctx.lineTo(-40, 30);
  ctx.moveTo(10, -20); ctx.lineTo(40, 30);
  ctx.stroke();
  // Legs
  ctx.beginPath();
  ctx.moveTo(-5, 28); ctx.lineTo(-15, 80);
  ctx.moveTo(5, 28); ctx.lineTo(15, 80);
  ctx.stroke();
  // Attack effect
  if (p.attacking) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.arc(30 * p.facing, -10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSoulReaperFighter(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing, 1);
  // Draw image if loaded
  if (charImg.complete && charImg.naturalWidth > 0) {
    ctx.drawImage(charImg, -60, -160, 120, 200);
    // Attack effect
    if (p.attacking) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(40 * p.facing, -40, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Fallback: stylized silhouette
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(0, -80, 32, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -120, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEffects() {
  state.effects.forEach(e => {
    ctx.save();
    if (e.type === 'hit') {
      ctx.globalAlpha = 0.7 * e.life;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 32 * e.life, 0, 2 * Math.PI);
      ctx.fillStyle = '#ff4444';
      ctx.fill();
    }
    if (e.type === 'energy') {
      ctx.globalAlpha = 0.5 * e.life;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 44 * e.life, 0, 2 * Math.PI);
      ctx.fillStyle = '#4488ff';
      ctx.fill();
    }
    ctx.restore();
  });
}

function updateEffects() {
  for (let i = state.effects.length - 1; i >= 0; i--) {
    state.effects[i].life -= 0.05;
    if (state.effects[i].life <= 0) state.effects.splice(i, 1);
  }
}

function updateUI() {
  document.querySelector('#p1-health .health-fill').style.width = state.p1.health + '%';
  document.querySelector('#p2-health .health-fill').style.width = state.p2.health + '%';
  document.querySelector('#p1-energy .energy-fill').style.width = state.p1.energy + '%';
  document.querySelector('#p2-energy .energy-fill').style.width = state.p2.energy + '%';
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Draw arena ground
  ctx.save();
  ctx.fillStyle = 'rgba(42,21,72,0.95)';
  ctx.fillRect(0, 480, canvas.width, 60);
  ctx.restore();
  // Draw fighters
  drawSkeletonFighter(state.p1);
  drawSoulReaperFighter(state.p2);
  // Draw effects
  drawEffects();
  updateEffects();
  updateUI();
  requestAnimationFrame(gameLoop);
}


// Controls and attacks
function handleInput() {
  // Player 1
  if (state.keys['a']) state.p1.x -= 6;
  if (state.keys['d']) state.p1.x += 6;
  if (state.keys['w']) state.p1.y -= 6;
  if (state.keys['s']) state.p1.y += 6;
  if (state.keys['f'] && !state.p1.attacking) {
    state.p1.attacking = true;
    state.effects.push({ type: 'hit', x: state.p2.x, y: state.p2.y, life: 1 });
    state.p2.health = Math.max(0, state.p2.health - 10);
    setTimeout(() => state.p1.attacking = false, 300);
  }
  if (state.keys['g'] && state.p1.energy >= 20 && !state.p1.special) {
    state.p1.special = true;
    state.effects.push({ type: 'energy', x: state.p2.x, y: state.p2.y, life: 1 });
    state.p2.health = Math.max(0, state.p2.health - 20);
    state.p1.energy -= 20;
    setTimeout(() => state.p1.special = false, 600);
  }
  // Player 2
  if (state.keys['ArrowLeft']) state.p2.x -= 6;
  if (state.keys['ArrowRight']) state.p2.x += 6;
  if (state.keys['ArrowUp']) state.p2.y -= 6;
  if (state.keys['ArrowDown']) state.p2.y += 6;
  if (state.keys['l'] && !state.p2.attacking) {
    state.p2.attacking = true;
    state.effects.push({ type: 'hit', x: state.p1.x, y: state.p1.y, life: 1 });
    state.p1.health = Math.max(0, state.p1.health - 10);
    setTimeout(() => state.p2.attacking = false, 300);
  }
  if (state.keys['k'] && state.p2.energy >= 20 && !state.p2.special) {
    state.p2.special = true;
    state.effects.push({ type: 'energy', x: state.p1.x, y: state.p1.y, life: 1 });
    state.p1.health = Math.max(0, state.p1.health - 20);
    state.p2.energy -= 20;
    setTimeout(() => state.p2.special = false, 600);
  }
  // Clamp positions
  state.p1.x = Math.max(80, Math.min(canvas.width - 80, state.p1.x));
  state.p2.x = Math.max(80, Math.min(canvas.width - 80, state.p2.x));
  state.p1.y = Math.max(340, Math.min(480, state.p1.y));
  state.p2.y = Math.max(340, Math.min(480, state.p2.y));
}
setInterval(handleInput, 16);

// Energy regen
setInterval(() => {
  state.p1.energy = Math.min(100, state.p1.energy + 1);
  state.p2.energy = Math.min(100, state.p2.energy + 1);
}, 100);
