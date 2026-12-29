(() => {
  "use strict";

  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const menu = document.querySelector("#main-menu");
  const menuBackdrop = document.querySelector("#menu-backdrop");
  const menuScene = document.querySelector("#menu-scene");
  const menuHome = document.querySelector("#menu-home");
  const menuInstructions = document.querySelector("#menu-instructions");
  const world = { width: 960, height: 620 };
  const keys = new Set();
  const heldPointers = new Set();
  const ui = {
    state: document.querySelector("#flight-state"), altitude: document.querySelector("#altitude"), heading: document.querySelector("#heading"),
    order: document.querySelector("#order-number"), recipient: document.querySelector("#recipient-name"), address: document.querySelector("#recipient-address"),
    priority: document.querySelector("#priority-tag"), pickupName: document.querySelector("#pickup-name"), dropName: document.querySelector("#drop-name"),
    parcel: document.querySelector("#parcel-name"), hint: document.querySelector("#mission-hint"), pickupCheck: document.querySelector("#pickup-check"),
    dropCheck: document.querySelector("#drop-check"), batteryText: document.querySelector("#battery-text"), batteryBar: document.querySelector("#battery-bar"),
    speed: document.querySelector("#speed"), timer: document.querySelector("#timer"), timerBar: document.querySelector("#timer-bar"),
    delivered: document.querySelector("#delivered"), earnings: document.querySelector("#earnings"), toast: document.querySelector("#toast"),
    end: document.querySelector("#end-screen"), endStamp: document.querySelector("#end-stamp"), endTitle: document.querySelector("#end-title"),
    endCopy: document.querySelector("#end-copy"), pause: document.querySelector("#pause-button"), boostControl: document.querySelector("#boost-control"),
    zoomLevel: document.querySelector("#zoom-level"), sound: document.querySelector("#sound-button")
  };

  const lots = [
    { x: 34, y: 58, w: 165, h: 115, tone: 0 }, { x: 254, y: 43, w: 142, h: 125, tone: 1 },
    { x: 449, y: 53, w: 174, h: 113, tone: 2 }, { x: 684, y: 47, w: 220, h: 128, tone: 0 },
    { x: 39, y: 226, w: 147, h: 135, tone: 2 }, { x: 253, y: 222, w: 191, h: 118, tone: 0 },
    { x: 503, y: 216, w: 138, h: 136, tone: 1 }, { x: 700, y: 220, w: 200, h: 120, tone: 2 },
    { x: 39, y: 417, w: 178, h: 149, tone: 1 }, { x: 279, y: 402, w: 165, h: 153, tone: 2 },
    { x: 505, y: 412, w: 160, h: 148, tone: 0 }, { x: 722, y: 403, w: 178, h: 157, tone: 1 }
  ];
  const buildings = lots.map((lot, index) => {
    const inset = index % 3 === 0 ? 13 : 17;
    return { x: lot.x + inset, y: lot.y + inset, w: lot.w - inset * 2, h: lot.h - inset * 2, tone: lot.tone, index };
  });
  const orders = [
    { person: "Mina Chen", address: "14 Willow Walk", pickup: "Corner Supply", drop: "Willow House", parcel: "Fresh bread + jam", pickupPos: [194, 383], dropPos: [795, 186], priority: "STANDARD" },
    { person: "Theo Park", address: "6 Orchard Lane", pickup: "Sunday Market", drop: "Orchard Cottage", parcel: "Garden seeds + twine", pickupPos: [473, 183], dropPos: [118, 380], priority: "GENTLE" },
    { person: "Ada Rivera", address: "22 Juniper Row", pickup: "Little Green Grocer", drop: "Juniper House", parcel: "Peaches, picked today", pickupPos: [688, 382], dropPos: [824, 383], priority: "FRESH" },
    { person: "Sam Okafor", address: "3 Lantern Court", pickup: "Post & Parcel", drop: "Lantern Flat", parcel: "A very good book", pickupPos: [229, 188], dropPos: [477, 381], priority: "STANDARD" },
    { person: "Ivy Flores", address: "9 Fern Close", pickup: "Corner Supply", drop: "Fern Cottage", parcel: "Tea for two", pickupPos: [190, 382], dropPos: [774, 380], priority: "GENTLE" }
  ];
  const houseColors = ["#e6bb86", "#e4d7ac", "#c9d9c1"];
  let state;
  let lastFrame = 0;
  let toastTimer;
  let zoom = 1;
  let audioContext = null;

  function makeState() {
    return { x: 139, y: 190, vx: 0, vy: 0, battery: 100, time: 90, delivered: 0, earnings: 0, orderIndex: 0, carrying: false, paused: false, ended: false, started: false, trail: [], particles: [], heading: 90 };
  }

  function setOrder(index) {
    const order = orders[index % orders.length];
    ui.order.textContent = `ORDER ${String(index + 1).padStart(3, "0")}`;
    ui.recipient.textContent = order.person;
    ui.address.textContent = order.address;
    ui.pickupName.textContent = order.pickup;
    ui.dropName.textContent = order.drop;
    ui.parcel.textContent = order.parcel;
    ui.priority.textContent = order.priority;
    ui.pickupCheck.classList.remove("complete");
    ui.dropCheck.classList.remove("complete");
    updateHint();
  }

  function currentOrder() { return orders[state.orderIndex % orders.length]; }

  function updateHint() {
    if (state.ended) return;
    if (state.carrying) {
      ui.hint.innerHTML = `Parcel secured. Fly to ${currentOrder().drop} and press <b>E</b> to deliver.`;
      ui.state.textContent = "EN ROUTE TO RECIPIENT";
    } else {
      ui.hint.innerHTML = `Fly to ${currentOrder().pickup} and press <b>E</b> to collect.`;
      ui.state.textContent = "READY FOR DISPATCH";
    }
  }

  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove("visible"), 1700);
  }

  function distanceTo(target) { return Math.hypot(state.x - target[0], state.y - target[1]); }

  function playTone(frequency, duration, delay = 0) {
    if (ui.sound.classList.contains("muted")) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    audioContext = audioContext || new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(.055, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function interact() {
    if (!state.started || state.paused || state.ended) return;
    const order = currentOrder();
    const pad = state.carrying ? order.dropPos : order.pickupPos;
    if (distanceTo(pad) > 42) {
      showToast("MOVE CLOSER TO THE LANDING PAD");
      return;
    }
    if (!state.carrying) {
      state.carrying = true;
      ui.pickupCheck.classList.add("complete");
      showToast("PARCEL ON BOARD · NICE AND EASY");
      playTone(520, .16);
      for (let count = 0; count < 10; count++) addParticle(state.x, state.y, "#e5a945");
    } else {
      state.carrying = false;
      state.delivered += 1;
      state.earnings += 35 + Math.max(0, Math.round(state.time / 3));
      state.battery = Math.min(100, state.battery + 24);
      ui.delivered.textContent = String(state.delivered);
      ui.dropCheck.classList.add("complete");
      showToast("DELIVERED · +$" + (35 + Math.max(0, Math.round(state.time / 3))) + " · BATTERY +24%");
      playTone(660, .14);
      playTone(880, .2, .12);
      for (let count = 0; count < 18; count++) addParticle(state.x, state.y, count % 2 ? "#e36142" : "#d6e879");
      if (state.delivered >= 3) {
        finish(true);
        return;
      }
      state.orderIndex += 1;
      setOrder(state.orderIndex);
    }
    updateHint();
  }

  function finish(won) {
    state.ended = true;
    ui.end.hidden = false;
    ui.endStamp.textContent = won ? "SHIFT COMPLETE" : "SHIFT ENDED";
    ui.endTitle.textContent = won ? "Neighborhood legend." : "Good run, Pilot.";
    ui.endCopy.textContent = won ? `Three parcels home. You earned $${state.earnings}.` : `You delivered ${state.delivered} of 3 parcels and earned $${state.earnings}.`;
    ui.state.textContent = won ? "SHIFT COMPLETE" : "FLIGHT WINDOW CLOSED";
    ui.pause.disabled = true;
  }

  function togglePause() {
    if (!state.started || state.ended) return;
    state.paused = !state.paused;
    ui.pause.classList.toggle("paused", state.paused);
    ui.pause.setAttribute("aria-label", state.paused ? "Resume game" : "Pause game");
    ui.pause.title = state.paused ? "Resume game" : "Pause game";
    ui.state.textContent = state.paused ? "FLIGHT PAUSED" : state.carrying ? "EN ROUTE TO RECIPIENT" : "READY FOR DISPATCH";
    if (state.paused) showToast("FLIGHT PAUSED");
  }

  function addParticle(x, y, color) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 26 + Math.random() * 65;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .45 + Math.random() * .5, maxLife: .95, color });
  }

  function collides(x, y) {
    const radius = 11;
    if (x < radius + 5 || x > world.width - radius - 5 || y < radius + 5 || y > world.height - radius - 5) return true;
    return buildings.some((building) => x + radius > building.x && x - radius < building.x + building.w && y + radius > building.y && y - radius < building.y + building.h);
  }

  function update(delta) {
    if (!state.started || state.paused || state.ended) return;
    state.time = Math.max(0, state.time - delta);
    if (state.time <= 0) { finish(false); return; }
    const boost = (keys.has("shift") || heldPointers.has("boost")) && state.battery > 1;
    let ax = (keys.has("arrowright") || keys.has("d") || heldPointers.has("right") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") || heldPointers.has("left") ? 1 : 0);
    let ay = (keys.has("arrowdown") || keys.has("s") || heldPointers.has("down") ? 1 : 0) - (keys.has("arrowup") || keys.has("w") || heldPointers.has("up") ? 1 : 0);
    if (ax && ay) { ax *= .707; ay *= .707; }
    const acceleration = boost ? 560 : 350;
    state.vx += ax * acceleration * delta;
    state.vy += ay * acceleration * delta;
    const friction = Math.pow(.925, delta * 60);
    state.vx *= friction;
    state.vy *= friction;
    const maxSpeed = boost ? 272 : 184;
    const speed = Math.hypot(state.vx, state.vy);
    if (speed > maxSpeed) { state.vx = state.vx / speed * maxSpeed; state.vy = state.vy / speed * maxSpeed; }
    const nextX = state.x + state.vx * delta;
    if (collides(nextX, state.y)) { state.vx *= -.22; state.battery = Math.max(0, state.battery - 1.3); addParticle(state.x, state.y, "#e36142"); }
    else state.x = nextX;
    const nextY = state.y + state.vy * delta;
    if (collides(state.x, nextY)) { state.vy *= -.22; state.battery = Math.max(0, state.battery - 1.3); addParticle(state.x, state.y, "#e36142"); }
    else state.y = nextY;
    const currentSpeed = Math.hypot(state.vx, state.vy);
    if (currentSpeed > 8) state.heading = (Math.atan2(state.vy, state.vx) * 180 / Math.PI + 90 + 360) % 360;
    if (currentSpeed > 4) {
      state.battery = Math.max(0, state.battery - delta * (boost ? 4.8 : .33));
      if (Math.random() < .15) addParticle(state.x, state.y + 7, "#f4eed5");
    }
    state.trail.push({ x: state.x, y: state.y, alpha: Math.min(1, currentSpeed / 100) });
    if (state.trail.length > 22) state.trail.shift();
    state.particles = state.particles.filter((particle) => {
      particle.life -= delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vx *= .96;
      particle.vy *= .96;
      return particle.life > 0;
    });
    updateTelemetry(currentSpeed);
  }

  function updateTelemetry(speed) {
    const order = currentOrder();
    const target = state.carrying ? order.dropPos : order.pickupPos;
    ui.speed.textContent = String(Math.round(speed * .48));
    ui.heading.textContent = String(Math.round(state.heading)).padStart(3, "0");
    ui.altitude.textContent = String(Math.round(12 + Math.min(speed / 15, 8)));
    ui.batteryText.textContent = `${Math.ceil(state.battery)}%`;
    ui.batteryBar.style.width = `${state.battery}%`;
    ui.batteryBar.classList.toggle("low", state.battery < 24);
    const seconds = Math.ceil(state.time);
    ui.timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    ui.timer.style.color = state.time < 20 ? "#c54f36" : "";
    ui.timerBar.style.width = `${Math.max(0, state.time / 90 * 100)}%`;
    ui.earnings.textContent = String(state.earnings).padStart(3, "0");
    if (!state.ended && distanceTo(target) < 52) ui.state.textContent = state.carrying ? "LANDING ZONE · PRESS E" : "PICKUP ZONE · PRESS E";
    else if (!state.ended && !state.paused) ui.state.textContent = state.carrying ? "EN ROUTE TO RECIPIENT" : "READY FOR DISPATCH";
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function drawMap() {
    context.clearRect(0, 0, world.width, world.height);
    context.fillStyle = "#d9e8d0";
    context.fillRect(0, 0, world.width, world.height);
    context.save();
    context.scale(zoom, zoom);
    context.translate((world.width / zoom - world.width) / 2, (world.height / zoom - world.height) / 2);
    drawGround();
    drawRoads();
    drawLots();
    drawRoute();
    drawPads();
    drawBuildings();
    drawTrees();
    drawParticles();
    drawDrone();
    context.restore();
    if (state.paused) {
      context.fillStyle = "#1d312c61";
      context.fillRect(0, 0, world.width, world.height);
      context.fillStyle = "#f5f4e8";
      context.font = "500 18px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText("FLIGHT PAUSED", world.width / 2, world.height / 2);
    }
  }

  function drawGround() {
    context.fillStyle = "#dbe9d1";
    context.fillRect(0, 0, world.width, world.height);
    for (let index = 0; index < 130; index++) {
      const x = (index * 173 + 41) % world.width;
      const y = (index * 97 + 33) % world.height;
      context.fillStyle = index % 3 === 0 ? "#bfd7ae55" : "#f4f0d744";
      context.beginPath();
      context.ellipse(x, y, 15 + index % 11, 5 + index % 4, .4, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "#c8d8bc";
    context.fillRect(0, 0, world.width, 14);
    context.fillRect(0, world.height - 14, world.width, 14);
  }

  function drawRoads() {
    context.fillStyle = "#d5d4c3";
    context.fillRect(0, 185, world.width, 25);
    context.fillRect(0, 370, world.width, 22);
    context.fillRect(0, 0, 25, world.height);
    context.fillRect(226, 0, 18, world.height);
    context.fillRect(454, 0, 20, world.height);
    context.fillRect(660, 0, 22, world.height);
    context.fillRect(916, 0, 18, world.height);
    context.strokeStyle = "#f7f2de";
    context.lineWidth = 1.4;
    context.setLineDash([11, 10]);
    for (const x of [234, 464, 671, 925]) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, world.height); context.stroke();
    }
    context.beginPath(); context.moveTo(0, 197); context.lineTo(world.width, 197); context.stroke();
    context.beginPath(); context.moveTo(0, 381); context.lineTo(world.width, 381); context.stroke();
    context.setLineDash([]);
    context.fillStyle = "#bdc9a9";
    context.fillRect(0, 210, world.width, 2);
    context.fillRect(0, 394, world.width, 2);
  }

  function drawLots() {
    lots.forEach((lot, index) => {
      context.fillStyle = ["#c6d8b8", "#d0ddb7", "#c4d9c0"][lot.tone];
      roundRect(context, lot.x, lot.y, lot.w, lot.h, 9); context.fill();
      context.strokeStyle = "#b3c9a7"; context.lineWidth = 1; context.stroke();
      if (index % 4 === 1) {
        context.fillStyle = "#bdd7c4";
        roundRect(context, lot.x + 19, lot.y + 20, 33, 22, 7); context.fill();
        context.fillStyle = "#e1ead0";
        context.fillRect(lot.x + 24, lot.y + 26, 23, 3);
      }
      context.fillStyle = "#b8ceaa";
      for (let dot = 0; dot < 4; dot++) {
        context.beginPath(); context.arc(lot.x + 12 + dot * 5, lot.y + lot.h - 10, 1, 0, Math.PI * 2); context.fill();
      }
    });
  }

  function drawRoute() {
    const order = currentOrder();
    const start = state.carrying ? order.dropPos : order.pickupPos;
    const goal = state.carrying ? order.dropPos : order.pickupPos;
    context.save();
    context.strokeStyle = state.carrying ? "#e3614266" : "#d69c3966";
    context.lineWidth = 2;
    context.setLineDash([3, 7]);
    context.beginPath();
    context.moveTo(state.x, state.y);
    context.lineTo(goal[0], goal[1]);
    context.stroke();
    context.restore();
    const other = state.carrying ? order.pickupPos : order.dropPos;
    context.save();
    context.globalAlpha = .47;
    context.strokeStyle = state.carrying ? "#d7ad53" : "#df755a";
    context.setLineDash([2, 8]);
    context.beginPath(); context.moveTo(start[0], start[1]); context.lineTo(other[0], other[1]); context.stroke();
    context.restore();
  }

  function drawPads() {
    const order = currentOrder();
    const pickup = order.pickupPos;
    const drop = order.dropPos;
    for (const [position, active, tone] of [[pickup, !state.carrying, "#dfa63e"], [drop, state.carrying, "#e36142"]]) {
      context.save();
      context.globalAlpha = active ? .96 : .43;
      context.fillStyle = tone + "20";
      context.beginPath(); context.arc(position[0], position[1], 29, 0, Math.PI * 2); context.fill();
      context.strokeStyle = tone;
      context.lineWidth = active ? 2 : 1;
      context.setLineDash(active ? [3, 4] : [2, 5]);
      context.beginPath(); context.arc(position[0], position[1], 23, 0, Math.PI * 2); context.stroke();
      context.setLineDash([]);
      context.fillStyle = tone;
      context.beginPath(); context.arc(position[0], position[1], 4, 0, Math.PI * 2); context.fill();
      context.fillStyle = "#384c3f";
      context.font = "500 8px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(active ? state.carrying ? "DELIVER" : "COLLECT" : "PAD", position[0], position[1] + 39);
      context.restore();
    }
  }

  function drawBuildings() {
    buildings.forEach((building) => {
      const color = houseColors[building.tone];
      context.fillStyle = "#45534a25";
      roundRect(context, building.x + 4, building.y + 6, building.w, building.h, 5); context.fill();
      context.fillStyle = color;
      roundRect(context, building.x, building.y, building.w, building.h, 5); context.fill();
      context.strokeStyle = "#a59775"; context.lineWidth = 1; context.stroke();
      context.fillStyle = "#f1e2bc";
      roundRect(context, building.x + 7, building.y + 7, building.w - 14, building.h - 14, 3); context.fill();
      context.fillStyle = ["#d7a975", "#c9b991", "#a4bf9e"][building.tone];
      roundRect(context, building.x + 10, building.y + 9, building.w - 20, building.h - 18, 3); context.fill();
      const centerX = building.x + building.w / 2;
      const centerY = building.y + building.h / 2;
      context.fillStyle = "#f4efdc";
      context.fillRect(centerX - 7, building.y + 7, 14, 3);
      context.fillRect(centerX - 7, building.y + building.h - 10, 14, 3);
      context.fillRect(building.x + 7, centerY - 5, 3, 10);
      context.fillRect(building.x + building.w - 10, centerY - 5, 3, 10);
      context.fillStyle = "#aab797";
      context.font = "7px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(String(12 + building.index * 3), centerX, centerY + 2);
    });
  }

  function drawTrees() {
    const positions = [[25,40],[213,45],[241,65],[434,42],[650,35],[680,188],[920,185],[207,355],[448,356],[677,353],[918,357],[25,399],[247,420],[479,403],[690,415],[913,398],[250,572],[464,580],[685,575],[910,577],[200,201],[430,205],[648,205],[907,204]];
    positions.forEach(([x, y], index) => {
      context.fillStyle = "#9ba87c";
      context.beginPath(); context.arc(x + 2, y + 3, 7, 0, Math.PI * 2); context.fill();
      context.fillStyle = index % 3 === 0 ? "#799e72" : "#88a77b";
      context.beginPath(); context.arc(x, y, 7, 0, Math.PI * 2); context.fill();
      context.fillStyle = "#a5be8d";
      context.beginPath(); context.arc(x - 2, y - 2, 3, 0, Math.PI * 2); context.fill();
    });
  }

  function drawParticles() {
    state.trail.forEach((point, index) => {
      context.globalAlpha = index / state.trail.length * .22 * point.alpha;
      context.fillStyle = "#f9f4d8";
      context.beginPath(); context.arc(point.x, point.y, 1.5 + index / state.trail.length * 2, 0, Math.PI * 2); context.fill();
    });
    context.globalAlpha = 1;
    state.particles.forEach((particle) => {
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      context.beginPath(); context.arc(particle.x, particle.y, 2.5, 0, Math.PI * 2); context.fill();
    });
    context.globalAlpha = 1;
  }

  function drawDrone() {
    context.save();
    context.translate(state.x, state.y);
    context.rotate(state.heading * Math.PI / 180);
    context.fillStyle = "#31473b35";
    context.beginPath(); context.ellipse(2, 8, 15, 10, 0, 0, Math.PI * 2); context.fill();
    context.strokeStyle = "#31473b"; context.lineWidth = 2.5; context.lineCap = "round";
    context.beginPath(); context.moveTo(-9, -5); context.lineTo(-15, -12); context.moveTo(9, -5); context.lineTo(15, -12); context.moveTo(-9, 5); context.lineTo(-15, 12); context.moveTo(9, 5); context.lineTo(15, 12); context.stroke();
    for (const [x, y] of [[-16, -13], [16, -13], [-16, 13], [16, 13]]) {
      context.fillStyle = "#f2eee0"; context.strokeStyle = "#31473b"; context.lineWidth = 1.6;
      context.beginPath(); context.ellipse(x, y, 6, 2.2, .4, 0, Math.PI * 2); context.fill(); context.stroke();
    }
    context.fillStyle = "#e36142";
    roundRect(context, -9, -8, 18, 16, 5); context.fill();
    context.fillStyle = "#f6ead0";
    roundRect(context, -4, -4, 8, 8, 2); context.fill();
    context.fillStyle = "#34483c";
    context.beginPath(); context.arc(0, 0, 1.7, 0, Math.PI * 2); context.fill();
    if (state.carrying) {
      context.fillStyle = "#d8a85f";
      roundRect(context, -5, 10, 10, 8, 2); context.fill();
      context.strokeStyle = "#a87643"; context.lineWidth = 1; context.stroke();
    }
    context.restore();
    context.fillStyle = "#31473b";
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText("H-04", state.x, state.y - 23);
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (lastFrame || timestamp)) / 1000, .04);
    lastFrame = timestamp;
    update(delta);
    drawMap();
    requestAnimationFrame(frame);
  }

  function reset() {
    state = makeState();
    state.started = true;
    menu.hidden = true;
    ui.end.hidden = true;
    ui.pause.disabled = false;
    ui.pause.classList.remove("paused");
    ui.pause.setAttribute("aria-label", "Pause game");
    ui.pause.title = "Pause game";
    ui.delivered.textContent = "0";
    setOrder(0);
    updateTelemetry(0);
    showToast("SHIFT OPEN · COLLECT YOUR FIRST PARCEL");
  }

  function showInstructions(show) {
    menuHome.hidden = show;
    menuInstructions.hidden = !show;
    menu.classList.toggle("showing-instructions", show);
    (show ? document.querySelector("#menu-back") : document.querySelector("#instructions-button")).focus();
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (key === "e" && !event.repeat) interact();
    if ((key === "p" || key === "escape") && !event.repeat) togglePause();
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => { keys.clear(); heldPointers.clear(); });
  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    button.addEventListener("pointerdown", (event) => { event.preventDefault(); button.setPointerCapture(event.pointerId); heldPointers.add(control); });
    button.addEventListener("pointerup", () => heldPointers.delete(control));
    button.addEventListener("pointercancel", () => heldPointers.delete(control));
    button.addEventListener("lostpointercapture", () => heldPointers.delete(control));
  });
  ui.boostControl.addEventListener("pointerdown", (event) => { event.preventDefault(); ui.boostControl.setPointerCapture(event.pointerId); heldPointers.add("boost"); });
  ui.boostControl.addEventListener("pointerup", () => heldPointers.delete("boost"));
  ui.boostControl.addEventListener("pointercancel", () => heldPointers.delete("boost"));
  document.querySelector("#action-control").addEventListener("click", interact);
  document.querySelector("#pause-button").addEventListener("click", togglePause);
  document.querySelector("#restart-button").addEventListener("click", reset);
  document.querySelector("#play-button").addEventListener("click", reset);
  document.querySelector("#instructions-play-button").addEventListener("click", reset);
  document.querySelector("#instructions-button").addEventListener("click", () => showInstructions(true));
  document.querySelector("#menu-back").addEventListener("click", () => showInstructions(false));
  ui.sound.addEventListener("click", () => {
    ui.sound.classList.toggle("muted");
    ui.sound.setAttribute("aria-label", ui.sound.classList.contains("muted") ? "Sound off" : "Toggle sound");
    if (!ui.sound.classList.contains("muted")) playTone(660, .1);
  });
  document.querySelector("#zoom-in").addEventListener("click", () => { zoom = Math.min(1.2, +(zoom + .1).toFixed(1)); ui.zoomLevel.textContent = `${Math.round(zoom * 100)}%`; });
  document.querySelector("#zoom-out").addEventListener("click", () => { zoom = Math.max(.8, +(zoom - .1).toFixed(1)); ui.zoomLevel.textContent = `${Math.round(zoom * 100)}%`; });

  reset();
  state.started = false;
  menu.hidden = false;
  requestAnimationFrame(frame);
  requestAnimationFrame(() => {
    drawMap();
    const mapImage = `url("${canvas.toDataURL()}")`;
    menuBackdrop.style.backgroundImage = mapImage;
    menuScene.style.backgroundImage = `linear-gradient(#1b302c12, #1b302c12), ${mapImage}`;
  });
})();