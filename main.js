const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameState = "MENU";
let boat = createBoat();
let elapsedTime = 0;
let shakeTime = 0;
let waterOffset = 0;
let particles = [];

function selectMode(count) {
  configurePlayers(count);
  [2, 4, 6].forEach(n => {
    document.getElementById("m" + n).classList.toggle("selected", n === count);
  });

  const L = seats.filter(s => s.side === "left" && s.active).map(s => `<b>${s.key.toUpperCase()}</b> (${s.id})`).join(", ");
  const R = seats.filter(s => s.side === "right" && s.active).map(s => `<b>${s.key.toUpperCase()}</b> (${s.id})`).join(", ");
  document.getElementById("menuKeyPreview").innerHTML = `Dayung Kiri: ${L} &nbsp;|&nbsp; Dayung Kanan: ${R}`;
}

function buildControlUI() {
  const leftDiv = document.getElementById("leftKeysUI");
  const rightDiv = document.getElementById("rightKeysUI");
  leftDiv.innerHTML = "";
  rightDiv.innerHTML = "";

  seats.forEach(s => {
    if (!s.active) return;
    const btn = document.createElement("div");
    btn.className = "key-cap";
    btn.id = "keyui-" + s.key;
    btn.innerHTML = `${s.key.toUpperCase()}<span>${s.id}</span>`;
    btn.addEventListener("mousedown", () => {
      handlePaddleInput(s.key, gameState, boat, spawnSplash);
    });
    if (s.side === "left") leftDiv.appendChild(btn);
    else rightDiv.appendChild(btn);
  });
}

function startGame() {
  boat = createBoat();
  resetSeatTimers();
  particles = [];
  elapsedTime = 0;
  shakeTime = 0;
  gameState = "PLAYING";

  document.getElementById("mainMenu").classList.add("hidden");
  document.getElementById("resultScreen").classList.add("hidden");
  document.getElementById("hudTop").classList.remove("hidden");
  document.getElementById("hudControls").classList.remove("hidden");
  document.getElementById("statusBadge").innerText = "🚣 Dayung serentak menuju Finish!";
  buildControlUI();
}

function backToMenu() {
  gameState = "MENU";
  document.getElementById("mainMenu").classList.remove("hidden");
  document.getElementById("resultScreen").classList.add("hidden");
  document.getElementById("hudTop").classList.add("hidden");
  document.getElementById("hudControls").classList.add("hidden");
}

function showResult(isWin, title, desc) {
  gameState = "RESULT";
  const resTitle = document.getElementById("resultTitle");
  resTitle.innerText = title;
  resTitle.style.background = isWin
    ? "linear-gradient(to right, #4ade80, #facc15)"
    : "linear-gradient(to right, #f87171, #fb923c)";
  resTitle.style.webkitBackgroundClip = "text";
  resTitle.style.backgroundClip = "text";

  document.getElementById("resultDesc").innerText = desc;
  document.getElementById("resultScreen").classList.remove("hidden");
  document.getElementById("hudControls").classList.add("hidden");
}

function spawnSplash(x, y) {
  for (let i = 0; i < 6; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 60,
      vy: (Math.random() - 0.5) * 60 + 20,
      life: 0.45,
      r: Math.random() * 4 + 2
    });
  }
}

// Event Listeners
document.getElementById("m2").addEventListener("click", () => selectMode(2));
document.getElementById("m4").addEventListener("click", () => selectMode(4));
document.getElementById("m6").addEventListener("click", () => selectMode(6));
document.getElementById("btnStart").addEventListener("click", startGame);
document.getElementById("btnMenu").addEventListener("click", backToMenu);
document.getElementById("btnRestart").addEventListener("click", startGame);
document.getElementById("btnResultMenu").addEventListener("click", backToMenu);
window.addEventListener("keydown", (e) => {
  handlePaddleInput(e.key.toLowerCase(), gameState, boat, spawnSplash);
});

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  waterOffset = (waterOffset + 45 * dt) % 40;
  if (shakeTime > 0) shakeTime -= dt;

  if (gameState === "PLAYING") {
    elapsedTime += dt;
    document.getElementById("timerText").innerText = `⏱️ ${elapsedTime.toFixed(1)}s`;

    const result = updateBoatPhysics(dt, boat, canvas);

    // Sinkronkan tampilan tombol HUD bawah
    for (let s of seats) {
      const keyEl = document.getElementById("keyui-" + s.key);
      if (keyEl) keyEl.classList.toggle("pressed", s.timer > 0);
    }

    if (result.statusText) {
      document.getElementById("statusBadge").innerText = result.statusText;
    }

    if (result.event === "CRASH") {
      shakeTime = 0.35;
      showResult(false, result.title, result.desc);
    } else if (result.event === "WIN") {
      showResult(true, result.title, `Tim (${playerCount} Pemain) menyelesaikan sungai dalam ${elapsedTime.toFixed(1)} detik!`);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  render();
  requestAnimationFrame(loop);
}

function render() {
  ctx.save();
  if (shakeTime > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }

  drawEnvironment(ctx, canvas, waterOffset);

  // Percikan air
  for (let p of particles) {
    ctx.fillStyle = `rgba(224, 242, 254, ${p.life * 2})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRocks(ctx);
  drawBoat();
  drawProgressBar();

  ctx.restore();
}

function drawBoat() {
  ctx.save();
  ctx.translate(boat.x, boat.y);
  ctx.rotate(boat.angle);

  // Bayangan perahu
  ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
  ctx.beginPath();
  ctx.ellipse(4, 6, boat.width / 2 + 2, boat.height / 2 + 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dayung
  for (let s of seats) {
    if (!s.active) continue;
    const isRowing = s.timer > 0;
    const sideSign = s.side === "left" ? -1 : 1;

    ctx.save();
    ctx.translate(sideSign * (boat.width / 2 - 2), s.offsetY);
    ctx.rotate(isRowing ? sideSign * 0.55 : sideSign * -0.2);

    ctx.fillStyle = isRowing ? "#fef08a" : "#d97706";
    ctx.fillRect(sideSign === -1 ? -22 : 0, -2.5, 22, 5);
    ctx.fillStyle = isRowing ? "#facc15" : "#b45309";
    ctx.fillRect(sideSign === -1 ? -26 : 18, -4.5, 8, 9);
    ctx.restore();
  }

  // Lambung perahu
  ctx.fillStyle = "#92400e";
  ctx.beginPath();
  ctx.moveTo(0, -boat.height / 2 - 8);
  ctx.quadraticCurveTo(boat.width / 2 + 4, -10, boat.width / 2 - 2, boat.height / 2);
  ctx.lineTo(-boat.width / 2 + 2, boat.height / 2);
  ctx.quadraticCurveTo(-boat.width / 2 - 4, -10, 0, -boat.height / 2 - 8);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#451a03";
  ctx.stroke();

  ctx.fillStyle = "#b45309";
  ctx.beginPath();
  ctx.ellipse(0, 2, boat.width / 2 - 6, boat.height / 2 - 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Avatar pemain
  for (let s of seats) {
    if (!s.active) continue;
    const sideSign = s.side === "left" ? -1 : 1;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(sideSign * 8, s.offsetY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#0f172a";
    ctx.stroke();
  }
  ctx.restore();
}

function drawProgressBar() {
  const progress = Math.max(0, Math.min(1, (LEVEL_CONFIG.startY - boat.y) / (LEVEL_CONFIG.startY - LEVEL_CONFIG.finishY)));
  const barX = canvas.width - 26;
  const barY = 120;
  const barH = 440;

  ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
  ctx.fillRect(barX - 4, barY - 4, 14, barH + 8);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(barX, barY + barH * (1 - progress), 6, barH * progress);
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(barX + 3, barY + barH * (1 - progress), 6, 0, Math.PI * 2);
  ctx.fill();
}

selectMode(2);
requestAnimationFrame(loop);