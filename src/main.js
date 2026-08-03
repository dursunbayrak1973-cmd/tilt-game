import './style.css';

const canvas = document.createElement('canvas');
const context = canvas.getContext('2d');
const app = document.querySelector('#app');

if (!context || !app) {
  throw new Error('Oyun başlatılamadı: canvas oluşturulamadı.');
}

const width = 960;
const height = 540;
const player = { x: width / 2, y: 105, width: 126, height: 34, speed: 330 };
const hook = { x: player.x, y: player.y + 30, active: false, speed: 570, radius: 12 };
const keys = new Set();
const fish = [];
const bubbles = [];
let lastTime = 0;
let spawnTimer = 0;
let score = 0;
let lives = 3;
let message = 'Ok/WASD ile tekneyi hareket ettir, SPACE ile oltayı at.';
let messageTimer = 0;
let gameOver = false;

canvas.width = width;
canvas.height = height;
canvas.setAttribute('aria-label', 'Derin Su Balık Avı oyunu');
app.append(canvas);

for (let index = 0; index < 52; index += 1) {
  bubbles.push({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 2 + Math.random() * 6,
    speed: 18 + Math.random() * 48,
    alpha: 0.18 + Math.random() * 0.35,
  });
}

window.addEventListener('keydown', (event) => {
  keys.add(event.key.toLowerCase());
  if (event.code === 'Space') {
    event.preventDefault();
    if (gameOver) restartGame();
    else castHook();
  }
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
});

function restartGame() {
  score = 0;
  lives = 3;
  fish.length = 0;
  player.x = width / 2;
  player.y = 105;
  hook.active = false;
  gameOver = false;
  setMessage('Yeni av başladı! SPACE ile oltayı at.', 2.5);
}

function castHook() {
  if (hook.active) return;
  hook.x = player.x;
  hook.y = player.y + 34;
  hook.active = true;
  setMessage('Balığa denk getir!', 1.2);
}

function reelHook(text) {
  hook.active = false;
  hook.x = player.x;
  hook.y = player.y + 34;
  setMessage(text, 2.2);
}

function setMessage(text, duration) {
  message = text;
  messageTimer = duration;
}

function spawnFish() {
  const fromLeft = Math.random() < 0.5;
  const bonus = Math.random() < 0.22;
  fish.push({
    x: fromLeft ? -70 : width + 70,
    y: 205 + Math.random() * (height - 295),
    width: bonus ? 66 : 52,
    height: bonus ? 30 : 24,
    direction: fromLeft ? 1 : -1,
    speed: (bonus ? 95 : 75) + Math.random() * 95,
    color: bonus ? '#ffdd4a' : '#ff7f6e',
    points: bonus ? 30 : 10,
    wobble: Math.random() * Math.PI * 2,
  });
}

function update(delta) {
  if (gameOver) return;

  const left = keys.has('arrowleft') || keys.has('a');
  const right = keys.has('arrowright') || keys.has('d');
  const up = keys.has('arrowup') || keys.has('w');
  const down = keys.has('arrowdown') || keys.has('s');

  if (left) player.x -= player.speed * delta;
  if (right) player.x += player.speed * delta;
  if (up) player.y -= player.speed * 0.45 * delta;
  if (down) player.y += player.speed * 0.45 * delta;

  player.x = clamp(player.x, 74, width - 74);
  player.y = clamp(player.y, 68, 170);

  if (hook.active) {
    hook.y += hook.speed * delta;
    if (hook.y > height - 55) reelHook('Olta dibe ulaştı! Tekrar dene.');
  } else {
    hook.x = player.x;
    hook.y = player.y + 34;
  }

  spawnTimer -= delta;
  if (spawnTimer <= 0) {
    spawnFish();
    spawnTimer = 0.65 + Math.random() * 0.65;
  }

  fish.forEach((currentFish) => {
    currentFish.x += currentFish.direction * currentFish.speed * delta;
    currentFish.wobble += delta * 5;
    currentFish.y += Math.sin(currentFish.wobble) * 0.38;
  });

  for (let index = fish.length - 1; index >= 0; index -= 1) {
    const currentFish = fish[index];
    const hooked = hook.active && distance(hook.x, hook.y, currentFish.x, currentFish.y) < currentFish.width * 0.55;
    const hitBoat = Math.abs(currentFish.x - player.x) < player.width * 0.56 && Math.abs(currentFish.y - player.y) < 24;

    if (hooked) {
      score += currentFish.points;
      fish.splice(index, 1);
      reelHook(`Harika! +${currentFish.points} puan.`);
      if (score >= 150) setMessage('Kazandın! Daha yüksek skor için avlanmaya devam et.', 3);
    } else if (hitBoat) {
      lives -= 1;
      fish.splice(index, 1);
      setMessage('Balık tekneye çarptı! Dikkatli ol.', 2);
      if (lives <= 0) {
        gameOver = true;
        setMessage('Oyun bitti! Yeniden başlamak için SPACE.', Number.POSITIVE_INFINITY);
      }
    } else if (currentFish.x < -100 || currentFish.x > width + 100) {
      fish.splice(index, 1);
    }
  }

  bubbles.forEach((bubble) => {
    bubble.y -= bubble.speed * delta;
    if (bubble.y < -20) {
      bubble.x = Math.random() * width;
      bubble.y = height + 20;
    }
  });

  if (messageTimer > 0) {
    messageTimer -= delta;
    if (messageTimer <= 0) message = 'SPACE ile oltayı at, balıkları yakala.';
  }
}

function draw() {
  drawOcean();
  drawBubbles();
  drawFish();
  drawBoat();
  drawHook();
  drawUi();
}

function drawOcean() {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#0879a6');
  gradient.addColorStop(0.55, '#075077');
  gradient.addColorStop(1, '#03243b');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.fillStyle = 'rgba(13, 134, 166, 0.12)';
  for (let index = 0; index < 8; index += 1) {
    context.beginPath();
    context.arc(100 + index * 125, 120 + Math.sin(index) * 50, 75, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = '#8b6a35';
  context.fillRect(0, height - 35, width, 35);
  context.fillStyle = '#4d351d';
  context.fillRect(0, height - 35, width, 5);
}

function drawBubbles() {
  bubbles.forEach((bubble) => {
    context.globalAlpha = bubble.alpha;
    context.strokeStyle = '#c7f3ff';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
    context.stroke();
  });
  context.globalAlpha = 1;
}

function drawBoat() {
  context.save();
  context.translate(player.x, player.y);
  context.fillStyle = '#f6b23f';
  context.strokeStyle = '#7f4515';
  context.lineWidth = 4;
  roundedRect(-63, -5, 126, 28, 12);
  context.fill();
  context.stroke();

  context.fillStyle = '#fff0a5';
  context.beginPath();
  context.moveTo(-34, -6);
  context.lineTo(6, -36);
  context.lineTo(35, -6);
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
}

function drawHook() {
  context.strokeStyle = '#d5f7ff';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(player.x, player.y + 16);
  context.lineTo(hook.x, hook.y);
  context.stroke();

  context.strokeStyle = '#f4f9ff';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(hook.x, hook.y - 14);
  context.lineTo(hook.x, hook.y + 8);
  context.arc(hook.x + 8, hook.y + 8, 8, Math.PI, Math.PI * 1.7);
  context.stroke();
}

function drawFish() {
  fish.forEach((currentFish) => {
    context.save();
    context.translate(currentFish.x, currentFish.y);
    context.scale(currentFish.direction, 1);
    context.fillStyle = currentFish.color;
    context.beginPath();
    context.ellipse(0, 0, currentFish.width / 2, currentFish.height / 2, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(-currentFish.width / 2 + 2, 0);
    context.lineTo(-currentFish.width / 2 - 24, -14);
    context.lineTo(-currentFish.width / 2 - 24, 14);
    context.closePath();
    context.fill();
    context.fillStyle = '#05344f';
    context.beginPath();
    context.arc(currentFish.width / 5, -4, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
  });
}

function drawUi() {
  context.fillStyle = '#e7fbff';
  context.font = '700 30px Arial';
  context.textAlign = 'center';
  context.fillText('Derin Su Balık Avı', width / 2, 42);

  context.font = '700 22px Arial';
  context.textAlign = 'left';
  context.fillText(`Skor: ${score}`, 24, 34);
  context.fillText(`Can: ${lives}`, 24, 64);

  context.textAlign = 'center';
  context.font = '20px Arial';
  const panelWidth = context.measureText(message).width + 34;
  context.fillStyle = 'rgba(6, 65, 93, 0.72)';
  roundedRect(width / 2 - panelWidth / 2, height - 72, panelWidth, 42, 12);
  context.fill();
  context.fillStyle = '#dff8ff';
  context.fillText(message, width / 2, height - 45);
}

function roundedRect(x, y, rectWidth, rectHeight, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + rectWidth, y, x + rectWidth, y + rectHeight, radius);
  context.arcTo(x + rectWidth, y + rectHeight, x, y + rectHeight, radius);
  context.arcTo(x, y + rectHeight, x, y, radius);
  context.arcTo(x, y, x + rectWidth, y, radius);
  context.closePath();
}

function distance(firstX, firstY, secondX, secondY) {
  return Math.hypot(firstX - secondX, firstY - secondY);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function gameLoop(time) {
  const delta = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;
  update(delta);
  draw();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
