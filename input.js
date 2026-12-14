const seats = [
  { id: "P1", side: "left",  key: "q", offsetY: -22, timer: 0, cooldown: 0, active: false, color: "#f43f5e" },
  { id: "P2", side: "left",  key: "a", offsetY: 0,   timer: 0, cooldown: 0, active: true,  color: "#fb923c" },
  { id: "P3", side: "left",  key: "z", offsetY: 22,  timer: 0, cooldown: 0, active: false, color: "#facc15" },
  { id: "P4", side: "right", key: "p", offsetY: -22, timer: 0, cooldown: 0, active: false, color: "#4ade80" },
  { id: "P5", side: "right", key: "l", offsetY: 0,   timer: 0, cooldown: 0, active: true,  color: "#38bdf8" },
  { id: "P6", side: "right", key: "m", offsetY: 22,  timer: 0, cooldown: 0, active: false, color: "#c084fc" }
];

let playerCount = 2;

function configurePlayers(count) {
  playerCount = count;
  seats.forEach(s => {
    s.active = false;
    s.timer = 0;
    s.cooldown = 0;
  });

  if (count >= 2) { seats[1].active = true; seats[4].active = true; } // A & L
  if (count >= 4) { seats[0].active = true; seats[3].active = true; } // Q & P
  if (count === 6) { seats[2].active = true; seats[5].active = true; } // Z & M
}

function resetSeatTimers() {
  seats.forEach(s => {
    s.timer = 0;
    s.cooldown = 0;
  });
}

function handlePaddleInput(keyChar, gameState, boat, onSplash) {
  if (gameState !== "PLAYING") return;

  for (let s of seats) {
    if (s.active && s.key === keyChar && s.cooldown <= 0) {
      s.timer = 0.26;
      s.cooldown = 0.35;

      // Hitung titik ujung dayung untuk efek percikan air
      const sideSign = s.side === "left" ? -1 : 1;
      const localX = sideSign * (boat.width / 2 + 16);
      const localY = s.offsetY;
      const wx = boat.x + localX * Math.cos(boat.angle) - localY * Math.sin(boat.angle);
      const wy = boat.y + localX * Math.sin(boat.angle) + localY * Math.cos(boat.angle);
      onSplash(wx, wy);
    }
  }
}