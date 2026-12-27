/* =========================================================================
   Davut Can Kızılkaya — Highlights & Interactive Arcade
   ========================================================================= */

// ---------- Ambient Particle Background ----------
(function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(55, Math.floor((w * h) / 24000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.8
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 130) * 0.14})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

// ---------- Typewriter Hero Subtitle ----------
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;
  const phrases = [
    'Bilgisayar Mühendisi 💻',
    'C • C++ • C# • Python • Unity 🚀',
    'Modern Web & Oyun Geliştirme 🎮',
    'Zonguldak, Türkiye 📍'
  ];
  let pIdx = 0;
  let cIdx = 0;
  let deleting = false;

  function tick() {
    const current = phrases[pIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++cIdx);
      if (cIdx === current.length) {
        deleting = true;
        setTimeout(tick, 1700);
        return;
      }
      setTimeout(tick, 65);
    } else {
      el.textContent = current.slice(0, --cIdx);
      if (cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 36);
    }
  }
  tick();
})();

// ---------- Retro Sound Synth (Web Audio API) ----------
const Sound = (() => {
  let enabled = true;
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep(freq = 520, duration = 0.08, type = 'sine', gainVal = 0.07) {
    if (!enabled) return;
    try {
      const c = getCtx();
      if (!c) return;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(gainVal, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + duration);
    } catch (_) {}
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    eat() { beep(660, 0.08, 'triangle', 0.08); setTimeout(() => beep(880, 0.09, 'triangle', 0.07), 55); },
    hit() { beep(520, 0.06, 'square', 0.05); },
    brick() { beep(740, 0.07, 'triangle', 0.07); },
    flip() { beep(420, 0.05, 'sine', 0.05); },
    match() { beep(587, 0.08, 'triangle', 0.08); setTimeout(() => beep(880, 0.12, 'triangle', 0.08), 80); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.08), i * 90)); },
    over() { beep(240, 0.16, 'sawtooth', 0.07); setTimeout(() => beep(160, 0.25, 'sawtooth', 0.07), 130); }
  };
})();

const soundToggleBtn = document.getElementById('sound-toggle');
soundToggleBtn.addEventListener('click', () => {
  const on = Sound.toggle();
  soundToggleBtn.textContent = on ? '🔊' : '🔇';
});

// ---------- High Scores Helper ----------
const Scores = {
  get(key) {
    return parseInt(localStorage.getItem(`dck_arcade_${key}`) || '0', 10);
  },
  set(key, val) {
    const prev = this.get(key);
    if (val > prev) {
      localStorage.setItem(`dck_arcade_${key}`, String(val));
      this.updateHeroTotal();
      return val;
    }
    return prev;
  },
  updateHeroTotal() {
    const total = this.get('snake') + this.get('breakout') + this.get('memory') + this.get('reflex');
    const el = document.getElementById('total-best-score');
    if (el) el.textContent = total;
  }
};
Scores.updateHeroTotal();

// ---------- Shared Arcade DOM Refs ----------
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const canvasContainer = document.getElementById('canvas-container');
const memoryContainer = document.getElementById('memory-container');
const reflexContainer = document.getElementById('reflex-container');

const overlay = document.getElementById('canvas-overlay');
const overlayEmoji = document.getElementById('overlay-emoji');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const overlayStartBtn = document.getElementById('overlay-start-btn');

const hudGameName = document.getElementById('hud-game-name');
const hudControls = document.getElementById('hud-controls');
const m1Label = document.getElementById('metric-1-label');
const m1Val = document.getElementById('metric-1-val');
const m2Label = document.getElementById('metric-2-label');
const m2Val = document.getElementById('metric-2-val');
const m3Wrap = document.getElementById('metric-3-wrap');
const m3Label = document.getElementById('metric-3-label');
const m3Val = document.getElementById('metric-3-val');

const speedSelect = document.getElementById('snake-speed');
const btnPause = document.getElementById('btn-pause');
const btnRestart = document.getElementById('btn-restart');
const touchControls = document.getElementById('touch-controls');

let activeGame = 'snake';
let isPaused = false;

// =========================================================================
// 1. NEON SNAKE GAME
// =========================================================================
const SnakeGame = (() => {
  const GRID = 20;
  const COLS = canvas.width / GRID;   // 30
  const ROWS = canvas.height / GRID;  // 21
  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 15, y: 10 };
  let particles = [];
  let score = 0;
  let running = false;
  let timer = null;

  function spawnFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS)
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function addBurst(gx, gy) {
    const cx = gx * GRID + GRID / 2;
    const cy = gy * GRID + GRID / 2;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(a) * (1.8 + Math.random() * 2.2),
        vy: Math.sin(a) * (1.8 + Math.random() * 2.2),
        life: 1
      });
    }
  }

  function reset() {
    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    particles = [];
    score = 0;
    isPaused = false;
    btnPause.textContent = '⏸ Duraklat';
    spawnFood();
    updateHUD();
    draw();
  }

  function updateHUD() {
    m1Label.textContent = 'SKOR';
    m1Val.textContent = score;
    m2Label.textContent = 'REKOR';
    m2Val.textContent = Scores.get('snake');
    m3Wrap.style.display = 'none';
  }

  function step() {
    if (!running || isPaused) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // Wall or self collision
    if (
      head.x < 0 || head.x >= COLS ||
      head.y < 0 || head.y >= ROWS ||
      snake.some(seg => seg.x === head.x && seg.y === head.y)
    ) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      Scores.set('snake', score);
      Sound.eat();
      addBurst(food.x, food.y);
      spawnFood();
      updateHUD();
    } else {
      snake.pop();
    }

    draw();
  }

  function draw() {
    ctx.fillStyle = '#070d1c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle neon grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += GRID) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += GRID) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Food with glow
    const fx = food.x * GRID + GRID / 2;
    const fy = food.y * GRID + GRID / 2;
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#f43f5e';
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(fx, fy, GRID * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Particles
    particles = particles.filter(p => p.life > 0.05);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life *= 0.86;
      ctx.fillStyle = `rgba(251, 113, 133, ${p.life})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snake segments
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      const ratio = 1 - i / (snake.length + 6);
      ctx.save();
      if (isHead) {
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#10b981';
        ctx.fillStyle = '#34d399';
      } else {
        ctx.fillStyle = `rgba(56, 189, 248, ${Math.max(0.35, ratio)})`;
      }
      const pad = isHead ? 1.5 : 2.5;
      roundRect(ctx, seg.x * GRID + pad, seg.y * GRID + pad, GRID - pad * 2, GRID - pad * 2, 5);
      ctx.fill();
      ctx.restore();
    });
  }

  function start() {
    stop();
    reset();
    running = true;
    overlay.classList.add('hidden');
    const delay = parseInt(speedSelect.value, 10) || 95;
    timer = setInterval(step, delay);
  }

  function stop() {
    running = false;
    if (timer) clearInterval(timer);
    timer = null;
  }

  function gameOver() {
    stop();
    Sound.over();
    overlayEmoji.textContent = '💥';
    overlayTitle.textContent = `Oyun Bitti! Skor: ${score}`;
    overlayDesc.textContent = `Rekorun: ${Scores.get('snake')} puan. Tekrar deneyip rekorunu geçebilirsin!`;
    overlayStartBtn.textContent = '↻ Tekrar Oyna';
    overlay.classList.remove('hidden');
  }

  function setDir(name) {
    if (!running || isPaused) return;
    if (name === 'up' && dir.y !== 1) nextDir = { x: 0, y: -1 };
    if (name === 'down' && dir.y !== -1) nextDir = { x: 0, y: 1 };
    if (name === 'left' && dir.x !== 1) nextDir = { x: -1, y: 0 };
    if (name === 'right' && dir.x !== -1) nextDir = { x: 1, y: 0 };
  }

  function mount() {
    hudGameName.textContent = '🐍 Neon Yılan';
    hudControls.textContent = 'Yön Tuşları / WASD';
    speedSelect.style.display = 'inline-block';
    btnPause.style.display = 'inline-flex';
    touchControls.style.display = 'flex';
    reset();
    overlayEmoji.textContent = '🐍';
    overlayTitle.textContent = 'Neon Yılan';
    overlayDesc.textContent = 'Yemleri topla, büyü ve duvarlara ya da kendine çarpmadan en yüksek skoru yap!';
    overlayStartBtn.textContent = '▶ Oyunu Başlat';
    overlay.classList.remove('hidden');
  }

  speedSelect.addEventListener('change', () => {
    if (activeGame === 'snake' && running) {
      clearInterval(timer);
      timer = setInterval(step, parseInt(speedSelect.value, 10) || 95);
    }
  });

  return { mount, start, stop, setDir, isRunning: () => running };
})();

// =========================================================================
// 2. NEON BREAKOUT (TUĞLA KIRMA)
// =========================================================================
const BreakoutGame = (() => {
  let rafId = null;
  let running = false;
  let score = 0;
  let lives = 3;
  let paddle = { x: 250, w: 104, h: 12, speed: 7 };
  let ball = { x: 300, y: 360, dx: 4, dy: -4, r: 7 };
  let bricks = [];
  const keys = { left: false, right: false };
  const colors = ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#38bdf8'];

  function initBricks() {
    bricks = [];
    const rows = 5;
    const cols = 9;
    const pad = 8;
    const offsetX = 24;
    const offsetY = 44;
    const bw = (canvas.width - offsetX * 2 - pad * (cols - 1)) / cols;
    const bh = 20;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: offsetX + c * (bw + pad),
          y: offsetY + r * (bh + pad),
          w: bw,
          h: bh,
          color: colors[r % colors.length],
          alive: true
        });
      }
    }
  }

  function resetBall() {
    paddle.x = (canvas.width - paddle.w) / 2;
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 48;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * 3.8;
    ball.dy = -4.2;
  }

  function reset() {
    score = 0;
    lives = 3;
    isPaused = false;
    btnPause.textContent = '⏸ Duraklat';
    initBricks();
    resetBall();
    updateHUD();
    draw();
  }

  function updateHUD() {
    m1Label.textContent = 'SKOR';
    m1Val.textContent = score;
    m2Label.textContent = 'REKOR';
    m2Val.textContent = Scores.get('breakout');
    m3Wrap.style.display = 'flex';
    m3Label.textContent = 'CAN';
    m3Val.textContent = '❤️'.repeat(Math.max(0, lives));
  }

  function loop() {
    if (!running) return;
    if (!isPaused) {
      update();
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  function update() {
    if (keys.left) paddle.x -= paddle.speed;
    if (keys.right) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x));

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall bounce
    if (ball.x - ball.r < 0 || ball.x + ball.r > canvas.width) {
      ball.dx *= -1;
      Sound.hit();
    }
    if (ball.y - ball.r < 0) {
      ball.dy *= -1;
      Sound.hit();
    }

    // Paddle bounce
    const py = canvas.height - 26;
    if (
      ball.dy > 0 &&
      ball.y + ball.r >= py &&
      ball.y - ball.r <= py + paddle.h &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.w
    ) {
      const hitPos = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      ball.dx = hitPos * 5.2;
      ball.dy = -Math.abs(ball.dy);
      Sound.hit();
    }

    // Bottom miss
    if (ball.y - ball.r > canvas.height) {
      lives--;
      updateHUD();
      if (lives <= 0) {
        finish(false);
        return;
      }
      Sound.over();
      resetBall();
    }

    // Brick collision
    let remaining = 0;
    for (const b of bricks) {
      if (!b.alive) continue;
      remaining++;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + b.h
      ) {
        b.alive = false;
        remaining--;
        ball.dy *= -1;
        score += 15;
        Scores.set('breakout', score);
        Sound.brick();
        updateHUD();
        break;
      }
    }

    if (remaining === 0) {
      score += 100;
      Scores.set('breakout', score);
      updateHUD();
      finish(true);
    }
  }

  function draw() {
    ctx.fillStyle = '#070d1c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bricks
    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.save();
      ctx.shadowBlur = 8;
      ctx.shadowColor = b.color;
      ctx.fillStyle = b.color;
      roundRect(ctx, b.x, b.y, b.w, b.h, 5);
      ctx.fill();
      ctx.restore();
    }

    // Paddle
    const py = canvas.height - 26;
    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#38bdf8';
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, paddle.x, py, paddle.w, paddle.h, 6);
    ctx.fill();
    ctx.restore();

    // Ball
    ctx.save();
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function start() {
    stop();
    reset();
    running = true;
    overlay.classList.add('hidden');
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function finish(won) {
    stop();
    won ? Sound.win() : Sound.over();
    overlayEmoji.textContent = won ? '🏆' : '🧱';
    overlayTitle.textContent = won ? `Tebrikler! Skor: ${score}` : `Oyun Bitti! Skor: ${score}`;
    overlayDesc.textContent = won
      ? 'Tüm tuğlaları temizledin! Yeni bir tur için hazırsın.'
      : `Rekorun: ${Scores.get('breakout')} puan. Tekrar dene!`;
    overlayStartBtn.textContent = '↻ Tekrar Oyna';
    overlay.classList.remove('hidden');
  }

  function mount() {
    hudGameName.textContent = '🧱 Tuğla Kırma';
    hudControls.textContent = 'Fare / Sol-Sağ Ok / A-D';
    speedSelect.style.display = 'none';
    btnPause.style.display = 'inline-flex';
    touchControls.style.display = 'flex';
    reset();
    overlayEmoji.textContent = '🧱';
    overlayTitle.textContent = 'Neon Tuğla Kırma';
    overlayDesc.textContent = 'Raketle topu yakala ve tüm neon tuğlaları kırarak bonus puanı kap!';
    overlayStartBtn.textContent = '▶ Oyunu Başlat';
    overlay.classList.remove('hidden');
  }

  canvas.addEventListener('mousemove', e => {
    if (activeGame !== 'breakout' || !running || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, mx - paddle.w / 2));
  });

  canvas.addEventListener('touchmove', e => {
    if (activeGame !== 'breakout' || !running || isPaused) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const tx = (e.touches[0].clientX - rect.left) * scaleX;
    paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, tx - paddle.w / 2));
  }, { passive: false });

  return {
    mount, start, stop,
    setKey(side, state) { keys[side] = state; },
    nudge(dir) {
      if (!running || isPaused) return;
      paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, paddle.x + (dir === 'left' ? -36 : 36)));
    }
  };
})();

// =========================================================================
// 3. HAFIZA MATRİSİ (MEMORY MATCH)
// =========================================================================
const MemoryGame = (() => {
  const grid = document.getElementById('memory-grid');
  const pairs = [
    { icon: '🐍', label: 'Python' },
    { icon: '⚙️', label: 'C++' },
    { icon: '🎮', label: 'Unity' },
    { icon: '🌐', label: 'HTML5' },
    { icon: '🧩', label: 'OOP' },
    { icon: '💻', label: 'C#' },
    { icon: '🚀', label: 'GitHub' },
    { icon: '⚡', label: 'Code' }
  ];
  let flipped = [];
  let matchedCount = 0;
  let moves = 0;
  let lock = false;

  function updateHUD() {
    const score = Math.max(0, matchedCount * 25 - Math.max(0, moves - matchedCount) * 3);
    m1Label.textContent = 'HAMLE';
    m1Val.textContent = moves;
    m2Label.textContent = 'REKOR';
    m2Val.textContent = Scores.get('memory');
    m3Wrap.style.display = 'flex';
    m3Label.textContent = 'EŞLEŞME';
    m3Val.textContent = `${matchedCount}/8`;
    return score;
  }

  function start() {
    flipped = [];
    matchedCount = 0;
    moves = 0;
    lock = false;
    grid.innerHTML = '';

    const deck = [...pairs, ...pairs].sort(() => Math.random() - 0.5);
    deck.forEach(item => {
      const card = document.createElement('div');
      card.className = 'memory-card';
      card.dataset.label = item.label;
      card.innerHTML = `
        <div class="memory-card-inner">
          <div class="memory-face memory-front">?</div>
          <div class="memory-face memory-back">${item.icon}<span>${item.label}</span></div>
        </div>
      `;
      card.addEventListener('click', () => flipCard(card));
      grid.appendChild(card);
    });
    updateHUD();
  }

  function flipCard(card) {
    if (lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    Sound.flip();
    card.classList.add('flipped');
    flipped.push(card);

    if (flipped.length === 2) {
      moves++;
      lock = true;
      const [a, b] = flipped;
      if (a.dataset.label === b.dataset.label) {
        a.classList.add('matched');
        b.classList.add('matched');
        matchedCount++;
        flipped = [];
        lock = false;
        Sound.match();
        const score = updateHUD();
        if (matchedCount === pairs.length) {
          const finalScore = Math.max(100, 300 - moves * 8);
          Scores.set('memory', finalScore);
          updateHUD();
          Sound.win();
          setTimeout(() => {
            alert(`🏆 Tebrikler! Tüm teknoloji kartlarını ${moves} hamlede eşleştirdin! Puanın: ${finalScore}`);
          }, 300);
        }
      } else {
        updateHUD();
        setTimeout(() => {
          a.classList.remove('flipped');
          b.classList.remove('flipped');
          flipped = [];
          lock = false;
        }, 680);
      }
    }
  }

  function mount() {
    hudGameName.textContent = '🧠 Hafıza Matrisi';
    hudControls.textContent = 'Kartlara Tıkla / Dokun';
    speedSelect.style.display = 'none';
    btnPause.style.display = 'none';
    touchControls.style.display = 'none';
    start();
  }

  return { mount, start, stop() {} };
})();

// =========================================================================
// 4. REFLEKS ARENASI (REFLEX CLICKER)
// =========================================================================
const ReflexGame = (() => {
  const arena = document.getElementById('reflex-arena');
  const rOverlay = document.getElementById('reflex-overlay');
  const rTitle = document.getElementById('reflex-title');
  const rDesc = document.getElementById('reflex-desc');
  const rBtn = document.getElementById('reflex-start-btn');

  let score = 0;
  let timeLeft = 20;
  let combo = 0;
  let timer = null;
  let running = false;

  function updateHUD() {
    m1Label.textContent = 'SKOR';
    m1Val.textContent = score;
    m2Label.textContent = 'REKOR';
    m2Val.textContent = Scores.get('reflex');
    m3Wrap.style.display = 'flex';
    m3Label.textContent = 'SÜRE';
    m3Val.textContent = `${timeLeft}s`;
  }

  function clearTargets() {
    arena.querySelectorAll('.reflex-target').forEach(el => el.remove());
  }

  function spawnTarget() {
    if (!running) return;
    clearTargets();
    const target = document.createElement('button');
    target.className = 'reflex-target';
    target.textContent = '⚡';
    const pad = 42;
    const x = pad + Math.random() * (arena.clientWidth - pad * 2);
    const y = pad + Math.random() * (arena.clientHeight - pad * 2);
    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
    target.addEventListener('click', e => {
      e.stopPropagation();
      combo++;
      score += 10 + Math.min(combo * 2, 20);
      Scores.set('reflex', score);
      Sound.eat();
      updateHUD();
      spawnTarget();
    });
    arena.appendChild(target);
  }

  function start() {
    stop();
    score = 0;
    timeLeft = 20;
    combo = 0;
    running = true;
    rOverlay.classList.add('hidden');
    updateHUD();
    spawnTarget();
    timer = setInterval(() => {
      timeLeft--;
      updateHUD();
      if (timeLeft <= 0) finish();
    }, 1000);
  }

  function stop() {
    running = false;
    if (timer) clearInterval(timer);
    timer = null;
    clearTargets();
  }

  function finish() {
    stop();
    Sound.win();
    rTitle.textContent = `Süre Doldu! Skor: ${score}`;
    rDesc.textContent = `Rekorun: ${Scores.get('reflex')} puan. Reflekslerini bir kez daha test et!`;
    rBtn.textContent = '↻ Tekrar Oyna';
    rOverlay.classList.remove('hidden');
  }

  function mount() {
    stop();
    hudGameName.textContent = '⚡ Refleks Arenası';
    hudControls.textContent = 'Hedeflere Hızlıca Tıkla';
    speedSelect.style.display = 'none';
    btnPause.style.display = 'none';
    touchControls.style.display = 'none';
    score = 0;
    timeLeft = 20;
    updateHUD();
    rTitle.textContent = 'Refleks Arenası';
    rDesc.textContent = '20 saniye içinde beliren neon hedeflere olabildiğince hızlı tıkla ve kombo yap!';
    rBtn.textContent = '▶ Başlat';
    rOverlay.classList.remove('hidden');
  }

  rBtn.addEventListener('click', start);

  return { mount, start, stop };
})();

// =========================================================================
// GAME SWITCHER & CONTROLS
// =========================================================================
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function switchGame(name) {
  SnakeGame.stop();
  BreakoutGame.stop();
  MemoryGame.stop();
  ReflexGame.stop();

  activeGame = name;
  isPaused = false;

  document.querySelectorAll('.game-tab').forEach(btn => {
    const active = btn.dataset.game === name;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  canvasContainer.classList.toggle('active', name === 'snake' || name === 'breakout');
  memoryContainer.classList.toggle('active', name === 'memory');
  reflexContainer.classList.toggle('active', name === 'reflex');

  if (name === 'snake') SnakeGame.mount();
  if (name === 'breakout') BreakoutGame.mount();
  if (name === 'memory') MemoryGame.mount();
  if (name === 'reflex') ReflexGame.mount();
}

document.querySelectorAll('.game-tab').forEach(btn => {
  btn.addEventListener('click', () => switchGame(btn.dataset.game));
});

overlayStartBtn.addEventListener('click', () => {
  if (activeGame === 'snake') SnakeGame.start();
  if (activeGame === 'breakout') BreakoutGame.start();
});

btnRestart.addEventListener('click', () => {
  if (activeGame === 'snake') SnakeGame.start();
  if (activeGame === 'breakout') BreakoutGame.start();
  if (activeGame === 'memory') MemoryGame.start();
  if (activeGame === 'reflex') ReflexGame.start();
});

btnPause.addEventListener('click', () => {
  if (activeGame !== 'snake' && activeGame !== 'breakout') return;
  isPaused = !isPaused;
  btnPause.textContent = isPaused ? '▶ Devam Et' : '⏸ Duraklat';
});

// Keyboard Controls
window.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'SELECT') {
      if (activeGame === 'snake' || activeGame === 'breakout') {
        e.preventDefault();
      }
    }
  }
  if (activeGame === 'snake') {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') SnakeGame.setDir('up');
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') SnakeGame.setDir('down');
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') SnakeGame.setDir('left');
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') SnakeGame.setDir('right');
  } else if (activeGame === 'breakout') {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') BreakoutGame.setKey('left', true);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') BreakoutGame.setKey('right', true);
  }
});

window.addEventListener('keyup', e => {
  if (activeGame === 'breakout') {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') BreakoutGame.setKey('left', false);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') BreakoutGame.setKey('right', false);
  }
});

// Touch D-Pad Controls
document.querySelectorAll('.dpad-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const dir = btn.dataset.dir;
    if (activeGame === 'snake') SnakeGame.setDir(dir);
    if (activeGame === 'breakout' && (dir === 'left' || dir === 'right')) BreakoutGame.nudge(dir);
  });
});

// Boot default game
switchGame('snake');
