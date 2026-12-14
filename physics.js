function createBoat() {
  return {
    x: LEVEL_CONFIG.startX,
    y: LEVEL_CONFIG.startY,
    angle: 0,
    speed: 0,
    angVel: 0,
    width: 38,
    height: 86
  };
}

function updateBoatPhysics(dt, boat, canvas) {
  let leftForce = 0;
  let rightForce = 0;

  for (let s of seats) {
    if (s.timer > 0) s.timer -= dt;
    if (s.cooldown > 0) s.cooldown -= dt;

    if (s.active && s.timer > 0) {
      if (s.side === "left") leftForce++;
      else rightForce++;
    }
  }

  const totalForce = leftForce + rightForce;
  const diffForce = leftForce - rightForce;
  const maxPerSide = playerCount / 2;
  let statusText = null;

  if (totalForce > 0) {
    boat.speed += (totalForce / maxPerSide) * 105 * dt;
    boat.angVel += (diffForce / maxPerSide) * 2.5 * dt;

    if (leftForce === rightForce) {
      boat.angVel *= 0.82;
      statusText = "🔥 Ritme Kompak! Melaju Lurus!";
    } else {
      statusText = diffForce > 0
        ? "↪️ Kiri lebih kuat (Belok Kanan)"
        : "↩️ Kanan lebih kuat (Belok Kiri)";
    }
  }

  // Hambatan air & arus sungai
  boat.speed *= 0.96;
  boat.angVel *= 0.91;
  boat.angle += boat.angVel * dt;
  boat.x += Math.sin(boat.angle) * boat.speed * dt;
  boat.y -= Math.cos(boat.angle) * boat.speed * dt;
  boat.y -= LEVEL_CONFIG.riverCurrent * dt;

  // Cek tabrakan tepi sungai
  const minX = LEVEL_CONFIG.bankWidth + 16;
  const maxX = canvas.width - LEVEL_CONFIG.bankWidth - 16;
  if (boat.x < minX || boat.x > maxX || boat.y > canvas.height - 25) {
    return {
      event: "CRASH",
      title: "PERAHU TERBALIK!",
      desc: "Perahu menabrak tepian sungai karena kehilangan kendali."
    };
  }

  // Cek tabrakan batu karang
  for (let rock of LEVEL_CONFIG.rocks) {
    if (Math.hypot(boat.x - rock.x, boat.y - rock.y) < rock.r + 19) {
      return {
        event: "CRASH",
        title: "MENABRAK KARANG!",
        desc: "Perahu hancur menabrak batu karang. Coba jaga ritme lagi!"
      };
    }
  }

  // Cek garis Finish
  if (boat.y <= LEVEL_CONFIG.finishY) {
    return {
      event: "WIN",
      title: "🎉 GARIS FINISH TERCAPAI!"
    };
  }

  return { event: "NONE", statusText };
}