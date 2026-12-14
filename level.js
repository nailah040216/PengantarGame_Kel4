const LEVEL_CONFIG = {
  startX: 320,
  startY: 600,
  finishY: 70,
  bankWidth: 52,
  riverCurrent: 14, // Kecepatan arus sungai pelan (Area 1)
  rocks: [
    { x: 210, y: 470, r: 28 },
    { x: 430, y: 400, r: 34 },
    { x: 310, y: 295, r: 26 },
    { x: 175, y: 210, r: 32 },
    { x: 455, y: 185, r: 30 },
    { x: 320, y: 135, r: 22 }
  ]
};

function drawEnvironment(ctx, canvas, waterOffset) {
  // 1. Air Sungai Bergradasi
  const waterGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  waterGrad.addColorStop(0, "#0284c7");
  waterGrad.addColorStop(1, "#1d4ed8");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Riak Arus Bergerak
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  for (let y = waterOffset - 40; y < canvas.height; y += 40) {
    for (let x = 90; x < canvas.width - 90; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 15, y - 8, x + 30, y);
      ctx.stroke();
    }
  }

  // 3. Tepian Sungai (Tanah & Rumput Hijau)
  ctx.fillStyle = "#d97706";
  ctx.fillRect(0, 0, LEVEL_CONFIG.bankWidth, canvas.height);
  ctx.fillRect(canvas.width - LEVEL_CONFIG.bankWidth, 0, LEVEL_CONFIG.bankWidth, canvas.height);

  ctx.fillStyle = "#15803d";
  ctx.fillRect(0, 0, 44, canvas.height);
  ctx.fillRect(canvas.width - 44, 0, 44, canvas.height);

  // 4. Garis Finish Kotak-Kotak
  const tileSize = 14;
  for (let x = LEVEL_CONFIG.bankWidth; x < canvas.width - LEVEL_CONFIG.bankWidth; x += tileSize) {
    const col = Math.floor(x / tileSize);
    ctx.fillStyle = col % 2 === 0 ? "#facc15" : "#1e293b";
    ctx.fillRect(x, LEVEL_CONFIG.finishY - 14, tileSize, 14);
    ctx.fillStyle = col % 2 === 0 ? "#1e293b" : "#facc15";
    ctx.fillRect(x, LEVEL_CONFIG.finishY, tileSize, 14);
  }
}

function drawRocks(ctx) {
  for (let rock of LEVEL_CONFIG.rocks) {
    // Bayangan batu
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.beginPath();
    ctx.arc(rock.x + 5, rock.y + 7, rock.r, 0, Math.PI * 2);
    ctx.fill();

    // Badan batu karang
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();

    // Highlight atas
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.arc(rock.x - rock.r * 0.25, rock.y - rock.r * 0.25, rock.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
}