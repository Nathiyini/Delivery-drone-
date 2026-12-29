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
    healthText: document.querySelector("#health-text"), healthBar: document.querySelector("#health-bar"), canvasFrame: document.querySelector(".canvas-frame"),
    speedStatus: document.querySelector("#speed-status"), shieldStatus: document.querySelector("#shield-status"),
    checkpointStatus: document.querySelector("#checkpoint-status"),
    windArrow: document.querySelector("#wind-arrow"), windSpeed: document.querySelector("#wind-speed"),
    delivered: document.querySelector("#delivered"), earnings: document.querySelector("#earnings"), score: document.querySelector("#score"), toast: document.querySelector("#toast"),
    end: document.querySelector("#end-screen"), endStamp: document.querySelector("#end-stamp"), endTitle: document.querySelector("#end-title"),
    endCopy: document.querySelector("#end-copy"), pause: document.querySelector("#pause-button"), boostControl: document.querySelector("#boost-control"),
    zoomLevel: document.querySelector("#zoom-level"), sound: document.querySelector("#sound-button"),
    levelNumber: document.querySelector("#level-number"), mapArea: document.querySelector("#map-area"), restart: document.querySelector("#restart-button"),
    destinationCount: document.querySelector("#destination-count"), coinCount: document.querySelector("#coin-count")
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
  const levelTwoBuildings = buildings.map((building) => building.index === 6
    ? { ...building, x: 510, y: 224, w: 124, h: 124, landmark: true }
    : building);
  const levelThreeBarriers = [
    { x: 302, y: 166, w: 108, h: 14, tone: "#f09a72", barrier: true, index: 20 },
    { x: 382, y: 220, w: 88, h: 14, tone: "#8ce9cf", barrier: true, index: 21 },
    { x: 530, y: 345, w: 105, h: 15, tone: "#d7e879", barrier: true, index: 22 },
    { x: 603, y: 402, w: 88, h: 15, tone: "#f09a72", barrier: true, index: 23 }
  ];
  const levelThreeBuildings = [...levelTwoBuildings, ...levelThreeBarriers];
  const staticObstacles = [
    { x: 329, y: 198, radius: 11, tone: "#f09a72" },
    { x: 566, y: 381, radius: 11, tone: "#8ce9cf" },
    { x: 671, y: 285, radius: 11, tone: "#d7e879" }
  ];
  const levelThreeStaticObstacles = [{ ...staticObstacles[0], x: 566, y: 198 }];
  const orders = [
    { person: "Mina Chen", address: "14 Willow Walk", pickup: "Corner Supply", drop: "Willow House", parcel: "Fresh bread + jam", pickupPos: [194, 383], dropPos: [795, 186], priority: "STANDARD" },
    { person: "Theo Park", address: "6 Orchard Lane", pickup: "Sunday Market", drop: "Orchard Cottage", parcel: "Garden seeds + twine", pickupPos: [473, 183], dropPos: [118, 380], priority: "GENTLE" },
    { person: "Ada Rivera", address: "22 Juniper Row", pickup: "Little Green Grocer", drop: "Juniper House", parcel: "Peaches, picked today", pickupPos: [688, 382], dropPos: [824, 383], priority: "FRESH" },
    { person: "Sam Okafor", address: "3 Lantern Court", pickup: "Post & Parcel", drop: "Lantern Flat", parcel: "A very good book", pickupPos: [229, 188], dropPos: [477, 381], priority: "STANDARD" },
    { person: "Ivy Flores", address: "9 Fern Close", pickup: "Corner Supply", drop: "Fern Cottage", parcel: "Tea for two", pickupPos: [190, 382], dropPos: [774, 380], priority: "GENTLE" }
  ];
  const levelTwoOrders = [
    { person: "Nia Patel", address: "88 Skybridge Walk", pickup: "Orbit Market", drop: "Skybridge Tower", parcel: "Warm noodles + tea", pickupPos: [473, 183], dropPos: [118, 380], priority: "HOT" },
    { person: "Ravi Kim", address: "5 Lumen Plaza", pickup: "Neon Pantry", drop: "Lumen Residences", parcel: "Night-shift supper", pickupPos: [688, 382], dropPos: [824, 383], priority: "HOT" },
    { person: "Zoe Alvarez", address: "12 Cloudline Ave", pickup: "Cloudline Kiosk", drop: "Cloudline Tower", parcel: "Repair parts", pickupPos: [229, 188], dropPos: [477, 381], priority: "STANDARD" }
  ];
  const levelThreeOrders = [
    { person: "Milo Brooks", address: "41 Switchback Way", pickup: "Narrowgate Deli", drop: "Westline Flats", parcel: "Hot cocoa + rolls", pickupPos: [473, 183], dropPos: [118, 380], priority: "HOT" },
    { person: "Sana Iqbal", address: "7 Crosswind Court", pickup: "Crosswind Pantry", drop: "Eastline Tower", parcel: "Med kit refill", pickupPos: [688, 382], dropPos: [824, 383], priority: "URGENT" },
    { person: "Leo Tan", address: "16 Signal Row", pickup: "Signal Kiosk", drop: "Signal House", parcel: "Fresh batteries", pickupPos: [229, 188], dropPos: [477, 381], priority: "STANDARD" }
  ];
  const patrolRoutes = [
    { axis: "x", fixed: 197, min: 366, max: 429, speed: 29, phase: 7, radius: 12, tone: "#f09a72" },
    { axis: "y", fixed: 464, min: 228, max: 339, speed: 35, phase: 49, radius: 12, tone: "#8ce9cf" },
    { axis: "x", fixed: 381, min: 286, max: 414, speed: 25, phase: 83, radius: 12, tone: "#d7e879" }
  ];
  const birdRoutes = [
    { axis: "x", fixed: 217, min: 268, max: 897, speed: 35, phase: 195, radius: 8, tone: "#e4e6d4" },
    { axis: "x", fixed: 357, min: 250, max: 640, speed: 25, phase: 40, radius: 8, tone: "#d5e6db" },
    { axis: "y", fixed: 234, min: 230, max: 352, speed: 28, phase: 65, radius: 8, tone: "#f0d69b" }
  ];
  const levelOneCoins = [[234, 300], [464, 245], [671, 345]];
  const levelTwoCoins = [[234, 300], [671, 345], [234, 381]];
  const levelThreeCoins = [[234, 300], [234, 381], [925, 300]];
  const powerUpSpots = [
    { type: "speed", position: [200, 340], tone: "#f2c65d" },
    { type: "shield", position: [720, 360], tone: "#8ce9cf" }
  ];
  const checkpointPositions = [[464, 300], [800, 360], [800, 360]];
  const laserGates = [
    { level: 2, x1: 437, x2: 500, y: 197, period: 5, activeTime: 2.8, phase: 0 },
    { level: 3, x1: 412, x2: 480, y: 197, period: 4.5, activeTime: 2.5, phase: 1.2 },
    { level: 3, x1: 535, x2: 695, y: 381, period: 5.5, activeTime: 3.2, phase: 2 }
  ];
  const houseColors = ["#e6bb86", "#e4d7ac", "#c9d9c1"];
  let state;
  let lastFrame = 0;
  let toastTimer;
  let zoom = 1;
  let audioContext = null;

  function makeState() {
    return { x: 139, y: 190, vx: 0, vy: 0, battery: 100, health: 100, damageFlash: 0, shieldFlash: 0, speedBoostTime: 0, shieldTime: 0, powerUpsCollected: { speed: false, shield: false }, checkpointReached: false, checkpointUsed: false, invulnerableTime: 0, time: 90, elapsed: 0, level: 1, windAngle: Math.PI / 4, windSpeed: 8, delivered: 0, earnings: 0, score: 0, coinsCollected: [false, false, false], orderIndex: 0, carrying: false, paused: false, ended: false, levelComplete: false, started: false, collisionCooldown: 0, trail: [], particles: [], heading: 90 };
  }

  function setOrder(index) {
    const levelOrders = ordersForCurrentLevel();
    const order = levelOrders[index % levelOrders.length];
    ui.order.textContent = `ORDER ${String(index + 1).padStart(3, "0")}`;
    ui.recipient.textContent = order.person;
    ui.address.textContent = order.address;
    ui.pickupName.textContent = order.pickup;
    ui.dropName.textContent = order.drop;
    ui.parcel.textContent = order.parcel;
    ui.priority.textContent = order.priority;
    ui.levelNumber.textContent = String(state.level).padStart(2, "0");
    ui.mapArea.innerHTML = state.level === 3 ? "NIGHTLINE <span>/</span> UPPER RING"
      : state.level === 2 ? "NEON CORE <span>/</span> SKYBRIDGE" : "SUNNYVALE <span>/</span> NORTH LOOP";
    updateDestinationCount();
    updateCoinCount();
    ui.pickupCheck.classList.remove("complete");
    ui.dropCheck.classList.remove("complete");
    updateHint();
  }

  function beginLevel(level) {
    state.level = level;
    state.ended = false;
    state.levelComplete = false;
    state.paused = false;
    state.coinsCollected = [false, false, false];
    state.powerUpsCollected = { speed: false, shield: false };
    state.speedBoostTime = 0;
    state.shieldTime = 0;
    state.shieldFlash = 0;
    state.checkpointReached = false;
    state.checkpointUsed = false;
    state.invulnerableTime = 0;
    ui.end.hidden = true;
    ui.pause.disabled = false;
    ui.pause.classList.remove("paused");
    ui.pause.setAttribute("aria-label", "Pause game");
    ui.pause.title = "Pause game";
    state.orderIndex = 0;
    state.delivered = 0;
    state.carrying = false;
    state.time = 90;
    state.elapsed = 0;
    state.x = 139;
    state.y = 190;
    state.vx = 0;
    state.vy = 0;
    state.heading = 90;
    state.collisionCooldown = 0;
    state.trail = [];
    state.particles = [];
    ui.delivered.textContent = "0";
    setOrder(0);
    updateTelemetry(0);
    showToast(level === 2 ? "LEVEL 2 · SKYLINE PATROL ONLINE" : "LEVEL 3 · NARROW ROUTES AHEAD");
    playTone(784, .16);
    playTone(988, .2, .14);
  }

  function currentOrder() {
    const levelOrders = ordersForCurrentLevel();
    return levelOrders[state.orderIndex % levelOrders.length];
  }

  function ordersForCurrentLevel() {
    if (state.level === 3) return levelThreeOrders;
    return state.level === 2 ? levelTwoOrders : orders.slice(0, 3);
  }

  function updateDestinationCount() {
    ui.destinationCount.textContent = `${String(Math.max(0, 3 - state.delivered)).padStart(2, "0")} DESTINATIONS`;
  }

  function updateCoinCount() {
    const collected = state.coinsCollected.filter(Boolean).length;
    ui.coinCount.textContent = `COINS ${collected}/3`;
  }

  function coinPositionsForLevel() {
    if (state.level === 3) return levelThreeCoins;
    return state.level === 2 ? levelTwoCoins : levelOneCoins;
  }

  function staticObstaclesForLevel() { return state.level === 3 ? levelThreeStaticObstacles : staticObstacles; }

  function movingObstaclePositions() {
    if (state.level < 2) return [];
    return patrolRoutes.map((route) => {
      const span = route.max - route.min;
      const cycle = (state.elapsed * route.speed + route.phase) % (span * 2);
      const offset = cycle <= span ? cycle : span * 2 - cycle;
      const fixed = state.level === 3 && route.axis === "y" ? 671 : route.fixed;
      return {
        x: route.axis === "x" ? route.min + offset : fixed,
        y: route.axis === "y" ? route.min + offset : fixed,
        radius: route.radius,
        tone: route.tone
      };
    });
  }

  function birdPositions() {
    return birdRoutes.map((route) => {
      const span = route.max - route.min;
      const cycle = (state.elapsed * route.speed + route.phase) % (span * 2);
      const movingForward = cycle <= span;
      const offset = movingForward ? cycle : span * 2 - cycle;
      return {
        x: route.axis === "x" ? route.min + offset : route.fixed,
        y: route.axis === "y" ? route.min + offset : route.fixed,
        angle: route.axis === "x" ? movingForward ? 0 : Math.PI : movingForward ? Math.PI / 2 : -Math.PI / 2,
        radius: route.radius,
        tone: route.tone
      };
    });
  }

  function checkpointPosition() { return checkpointPositions[state.level - 1]; }

  function laserGateStates() {
    return laserGates.filter((gate) => gate.level === state.level).map((gate) => ({
      ...gate,
      active: (state.elapsed + gate.phase) % gate.period < gate.activeTime
    }));
  }

  function windArrowFor(angle) {
    const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    const circle = Math.PI * 2;
    const normalized = (angle % circle + circle) % circle;
    return arrows[Math.round(normalized / (Math.PI / 4)) % arrows.length];
  }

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
      const points = 250 + Math.ceil(state.time) * 10;
      state.score += points;
      const healthRepair = Math.min(12, 100 - state.health);
      state.health += healthRepair;
      state.battery = Math.min(100, state.battery + 24);
      ui.delivered.textContent = String(state.delivered);
      updateDestinationCount();
      ui.dropCheck.classList.add("complete");
      showToast(`DELIVERED · +${points} PTS · HULL +${healthRepair}%`);
      playTone(660, .14);
      playTone(880, .2, .12);
      for (let count = 0; count < 18; count++) addParticle(state.x, state.y, count % 2 ? "#e36142" : "#d6e879");
      if (state.delivered >= 3) {
        completeLevel();
        return;
      }
      state.orderIndex += 1;
      setOrder(state.orderIndex);
    }
    updateHint();
  }

  function finish(won, reason = "time") {
    state.ended = true;
    state.levelComplete = false;
    ui.end.hidden = false;
    ui.endStamp.textContent = won ? "LEVEL 02 COMPLETE" : reason === "damage" ? "AIRCRAFT DOWN" : `LEVEL 0${state.level} ENDED`;
    ui.endTitle.textContent = won ? "Skyline secured." : reason === "damage" ? "Hull compromised." : "Time's up, Pilot.";
    const coins = state.coinsCollected.filter(Boolean).length;
    ui.endCopy.textContent = won ? `Six parcels home. ${state.score} points · ${coins}/3 coins · $${state.earnings} earned.` : `You delivered ${state.delivered} of 3 this level. ${state.score} points · ${coins}/3 coins · $${state.earnings} earned.`;
    ui.restart.textContent = won ? "FLY THE CITY AGAIN ↗" : "RESTART LEVEL 1 ↗";
    ui.state.textContent = won ? "SHIFT COMPLETE" : "FLIGHT WINDOW CLOSED";
    ui.pause.disabled = true;
  }

  function completeLevel() {
    state.ended = true;
    state.levelComplete = true;
    ui.end.hidden = false;
    ui.endStamp.textContent = `LEVEL 0${state.level} COMPLETE`;
    ui.endTitle.textContent = state.level === 1 ? "North Loop complete."
      : state.level === 2 ? "Skyline secured." : "Nightline mastered.";
    const coins = state.coinsCollected.filter(Boolean).length;
    ui.endCopy.textContent = `3 deliveries · ${coins}/3 coins · ${state.score} points · $${state.earnings} earned.`;
    ui.restart.textContent = state.level === 1 ? "CONTINUE TO LEVEL 2 ↗"
      : state.level === 2 ? "CONTINUE TO LEVEL 3 ↗" : "FLY THE CITY AGAIN ↗";
    ui.state.textContent = `LEVEL 0${state.level} COMPLETE`;
    ui.pause.disabled = true;
  }

  function continueFromEnd() {
    if (state.levelComplete && state.level < 3) beginLevel(state.level + 1);
    else reset();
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
    if (state.invulnerableTime > 0) return false;
    const radius = 11;
    if (x < radius + 5 || x > world.width - radius - 5 || y < radius + 5 || y > world.height - radius - 5) return true;
    const activeBuildings = state.level === 3 ? levelThreeBuildings
      : state.level === 2 ? levelTwoBuildings : buildings;
    const hitsBuilding = activeBuildings.some((building) => {
      const closestX = Math.max(building.x, Math.min(x, building.x + building.w));
      const closestY = Math.max(building.y, Math.min(y, building.y + building.h));
      return Math.hypot(x - closestX, y - closestY) < radius;
    });
    return hitsBuilding
      || staticObstaclesForLevel().some((obstacle) => Math.hypot(x - obstacle.x, y - obstacle.y) < radius + obstacle.radius)
      || movingObstaclePositions().some((obstacle) => Math.hypot(x - obstacle.x, y - obstacle.y) < radius + obstacle.radius)
      || birdPositions().some((bird) => Math.hypot(x - bird.x, y - bird.y) < radius + bird.radius)
      || laserGateStates().some((gate) => gate.active && x >= gate.x1 - radius && x <= gate.x2 + radius && Math.abs(y - gate.y) < radius);
  }

  function reportCollision() {
    if (state.collisionCooldown > 0) return;
    state.collisionCooldown = .55;
    if (state.shieldTime > 0) {
      state.shieldFlash = .28;
      ui.canvasFrame.classList.remove("shield-hit");
      void ui.canvasFrame.offsetWidth;
      ui.canvasFrame.classList.add("shield-hit");
      window.setTimeout(() => ui.canvasFrame.classList.remove("shield-hit"), 230);
      showToast("SHIELD ABSORBED IMPACT");
      for (let count = 0; count < 5; count++) addParticle(state.x, state.y, "#8ce9cf");
      return;
    }
    state.battery = Math.max(0, state.battery - 2.5);
    state.health = Math.max(0, state.health - 12);
    state.damageFlash = .32;
    state.score = Math.max(0, state.score - 25);
    ui.canvasFrame.classList.remove("damage-hit");
    void ui.canvasFrame.offsetWidth;
    ui.canvasFrame.classList.add("damage-hit");
    window.setTimeout(() => ui.canvasFrame.classList.remove("damage-hit"), 230);
    showToast(`IMPACT · HULL ${Math.ceil(state.health)}% · SCORE -25`);
    for (let count = 0; count < 5; count++) addParticle(state.x, state.y, "#f09a72");
    if (state.health <= 0) {
      if (state.checkpointReached && !state.checkpointUsed) {
        const [checkpointX, checkpointY] = checkpointPosition();
        state.checkpointUsed = true;
        state.health = 55;
        state.battery = Math.max(0, state.battery - 15);
        state.time = Math.max(0, state.time - 12);
        state.x = checkpointX;
        state.y = checkpointY;
        state.vx = 0;
        state.vy = 0;
        state.invulnerableTime = 1.5;
        state.collisionCooldown = 1.5;
        state.damageFlash = .18;
        showToast("CHECKPOINT RESPAWN · HULL 55%");
        for (let count = 0; count < 12; count++) addParticle(checkpointX, checkpointY, "#8ce9cf");
        updateTelemetry(0);
        return;
      }
      updateTelemetry(Math.hypot(state.vx, state.vy));
      finish(false, "damage");
    }
  }

  function update(delta) {
    if (!state.started || state.ended) return;
    state.damageFlash = Math.max(0, state.damageFlash - delta);
    state.shieldFlash = Math.max(0, state.shieldFlash - delta);
    if (state.paused) return;
    state.elapsed += delta;
    state.speedBoostTime = Math.max(0, state.speedBoostTime - delta);
    state.shieldTime = Math.max(0, state.shieldTime - delta);
    state.invulnerableTime = Math.max(0, state.invulnerableTime - delta);
    state.windAngle = .35 + Math.sin(state.elapsed * .08) * .55 + Math.sin(state.elapsed * .031) * .12;
    state.windSpeed = Math.round(8 + Math.sin(state.elapsed * .16) * 4);
    state.collisionCooldown = Math.max(0, state.collisionCooldown - delta);
    state.time = Math.max(0, state.time - delta);
    if (state.time <= 0) {
      updateTelemetry(Math.hypot(state.vx, state.vy));
      finish(false);
      return;
    }
    const boost = (keys.has("shift") || heldPointers.has("boost")) && state.battery > 1;
    let ax = (keys.has("arrowright") || keys.has("d") || heldPointers.has("right") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") || heldPointers.has("left") ? 1 : 0);
    let ay = (keys.has("arrowdown") || keys.has("s") || heldPointers.has("down") ? 1 : 0) - (keys.has("arrowup") || keys.has("w") || heldPointers.has("up") ? 1 : 0);
    if (ax && ay) { ax *= .707; ay *= .707; }
    const powerMultiplier = state.speedBoostTime > 0 ? 1.4 : 1;
    const acceleration = (boost ? 560 : 350) * powerMultiplier;
    state.vx += ax * acceleration * delta;
    state.vy += ay * acceleration * delta;
    const windForce = state.windSpeed * 1.6;
    state.vx += Math.cos(state.windAngle) * windForce * delta;
    state.vy += Math.sin(state.windAngle) * windForce * delta;
    const friction = Math.pow(.925, delta * 60);
    state.vx *= friction;
    state.vy *= friction;
    const maxSpeed = (boost ? 272 : 184) * powerMultiplier;
    const speed = Math.hypot(state.vx, state.vy);
    if (speed > maxSpeed) { state.vx = state.vx / speed * maxSpeed; state.vy = state.vy / speed * maxSpeed; }
    const nextX = state.x + state.vx * delta;
    if (collides(nextX, state.y)) { state.vx *= -.22; reportCollision(); if (state.ended) return; }
    else state.x = nextX;
    const nextY = state.y + state.vy * delta;
    if (collides(state.x, nextY)) { state.vy *= -.22; reportCollision(); if (state.ended) return; }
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
    collectCoins();
    collectPowerUps();
    collectCheckpoint();
    updateTelemetry(currentSpeed);
  }

  function collectCoins() {
    coinPositionsForLevel().forEach((position, index) => {
      if (state.coinsCollected[index] || distanceTo(position) > 20) return;
      state.coinsCollected[index] = true;
      state.score += 100;
      state.earnings += 10;
      updateCoinCount();
      showToast("COIN BONUS · +100 PTS · +$10");
      playTone(1046, .12);
      for (let count = 0; count < 8; count++) addParticle(position[0], position[1], "#f2c65d");
    });
  }

  function collectPowerUps() {
    powerUpSpots.forEach((powerUp) => {
      if (state.powerUpsCollected[powerUp.type] || distanceTo(powerUp.position) > 20) return;
      state.powerUpsCollected[powerUp.type] = true;
      if (powerUp.type === "speed") {
        state.speedBoostTime = 8;
        showToast("SPEED DRIVE · 8 SECONDS");
        playTone(740, .12);
      } else {
        state.shieldTime = 8;
        showToast("SHIELD UP · 8 SECONDS");
        playTone(980, .16);
      }
      for (let count = 0; count < 10; count++) addParticle(powerUp.position[0], powerUp.position[1], powerUp.tone);
    });
  }

  function collectCheckpoint() {
    if (state.checkpointReached || state.checkpointUsed || distanceTo(checkpointPosition()) > 24) return;
    state.checkpointReached = true;
    showToast("CHECKPOINT SAVED · ONE RESPAWN");
    playTone(620, .16);
    for (let count = 0; count < 10; count++) addParticle(state.x, state.y, "#8ce9cf");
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
    ui.healthText.textContent = `${Math.ceil(state.health)}%`;
    ui.healthBar.style.width = `${state.health}%`;
    ui.healthBar.classList.toggle("damaged", state.health <= 60);
    ui.healthBar.classList.toggle("critical", state.health <= 30);
    ui.speedStatus.textContent = state.speedBoostTime > 0 ? `${Math.ceil(state.speedBoostTime)}s` : "OFFLINE";
    ui.shieldStatus.textContent = state.shieldTime > 0 ? `${Math.ceil(state.shieldTime)}s` : "OFFLINE";
    ui.speedStatus.classList.toggle("powerup-active", state.speedBoostTime > 0);
    ui.shieldStatus.classList.toggle("powerup-active", state.shieldTime > 0);
    ui.checkpointStatus.textContent = state.checkpointUsed ? "USED" : state.checkpointReached ? "SAVED" : "UNSAVED";
    ui.checkpointStatus.classList.toggle("checkpoint-saved", state.checkpointReached && !state.checkpointUsed);
    ui.checkpointStatus.classList.toggle("checkpoint-used", state.checkpointUsed);
    ui.windArrow.textContent = windArrowFor(state.windAngle);
    ui.windSpeed.textContent = String(state.windSpeed).padStart(2, "0");
    const seconds = Math.ceil(state.time);
    ui.timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    ui.timer.classList.toggle("timer-warning", state.time <= 20);
    ui.timer.classList.toggle("timer-critical", state.time <= 10);
    ui.timerBar.style.width = `${Math.max(0, state.time / 90 * 100)}%`;
    ui.timerBar.classList.toggle("urgent", state.time <= 20);
    ui.score.textContent = String(state.score).padStart(5, "0");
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
    drawStaticObstacles();
    drawMovingObstacles();
    drawLaserGates();
    drawRoute();
    drawPads();
    drawCoins();
    drawPowerUps();
    drawCheckpoint();
    drawBuildings();
    drawTrees();
    drawParticles();
    drawWindEffects();
    drawBirds();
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
    if (state.damageFlash > 0) {
      context.fillStyle = `rgba(227, 97, 66, ${.1 * state.damageFlash / .32})`;
      context.fillRect(0, 0, world.width, world.height);
    }
  }

  function drawGround() {
    context.fillStyle = "#142629";
    context.fillRect(0, 0, world.width, world.height);
    context.strokeStyle = "#48a6a044";
    context.lineWidth = 1;
    for (let x = 28; x < world.width; x += 32) {
      context.beginPath(); context.moveTo(x, 14); context.lineTo(x, world.height - 14); context.stroke();
    }
    for (let y = 16; y < world.height; y += 32) {
      context.beginPath(); context.moveTo(25, y); context.lineTo(world.width - 18, y); context.stroke();
    }
    for (let index = 0; index < 72; index++) {
      const x = (index * 173 + 41) % world.width;
      const y = (index * 97 + 33) % world.height;
      context.fillStyle = index % 3 === 0 ? "#e3614280" : "#d7e87970";
      context.beginPath(); context.arc(x, y, index % 4 === 0 ? 1.5 : 1, 0, Math.PI * 2); context.fill();
    }
    context.fillStyle = "#294340";
    context.fillRect(0, 0, world.width, 14);
    context.fillRect(0, world.height - 14, world.width, 14);
  }

  function drawRoads() {
    context.fillStyle = "#203637";
    context.fillRect(0, 185, world.width, 25);
    context.fillRect(0, 370, world.width, 22);
    context.fillRect(0, 0, 25, world.height);
    context.fillRect(226, 0, 18, world.height);
    context.fillRect(454, 0, 20, world.height);
    context.fillRect(660, 0, 22, world.height);
    context.fillRect(916, 0, 18, world.height);
    context.strokeStyle = "#8ce9cf";
    context.lineWidth = 1;
    context.globalAlpha = .42;
    context.setLineDash([11, 10]);
    for (const x of [234, 464, 671, 925]) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, world.height); context.stroke();
    }
    context.beginPath(); context.moveTo(0, 197); context.lineTo(world.width, 197); context.stroke();
    context.beginPath(); context.moveTo(0, 381); context.lineTo(world.width, 381); context.stroke();
    context.setLineDash([]);
    context.globalAlpha = 1;
    context.fillStyle = "#d7e879";
    context.globalAlpha = .55;
    context.fillRect(0, 210, world.width, 2);
    context.fillRect(0, 394, world.width, 2);
    context.globalAlpha = 1;
    context.fillStyle = "#142629";
    for (const [x, y] of [[225, 185], [454, 185], [660, 185], [225, 370], [454, 370], [660, 370]]) {
      context.fillRect(x - 3, y + 2, 25, 3);
      context.fillRect(x - 3, y + 15, 25, 3);
    }
  }

  function drawLots() {
    lots.forEach((lot, index) => {
      context.fillStyle = ["#1b3030", "#203236", "#1c3433"][lot.tone];
      roundRect(context, lot.x, lot.y, lot.w, lot.h, 8); context.fill();
      context.strokeStyle = "#41605a"; context.lineWidth = 1; context.stroke();
      if (index % 4 === 1) {
        context.fillStyle = "#d7e879";
        context.globalAlpha = .18;
        context.beginPath(); context.arc(lot.x + 37, lot.y + 33, 18, 0, Math.PI * 2); context.fill();
        context.globalAlpha = 1;
        context.strokeStyle = "#d7e879";
        context.lineWidth = 1;
        context.beginPath(); context.arc(lot.x + 37, lot.y + 33, 10, 0, Math.PI * 2); context.stroke();
        context.fillStyle = "#d7e879";
        context.fillRect(lot.x + 35, lot.y + 31, 4, 4);
      }
      context.fillStyle = "#8ce9cf";
      context.globalAlpha = .58;
      for (let dot = 0; dot < 4; dot++) {
        context.fillRect(lot.x + 12 + dot * 5, lot.y + lot.h - 8, 2, 2);
      }
      context.globalAlpha = 1;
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
    drawLandingPad(order.pickupPos, "#dfa63e", state.carrying ? "PICKED UP" : "COLLECT", state.carrying ? .4 : .96, false);
    ordersForCurrentLevel().forEach((destination, index) => {
      const completed = index < state.delivered;
      const current = index === state.orderIndex;
      const tone = completed ? "#8ce9cf" : current ? "#e36142" : "#8ce9cf";
      const label = completed ? `DONE ${String(index + 1).padStart(2, "0")}`
        : current && state.carrying ? `DELIVER ${String(index + 1).padStart(2, "0")}`
          : `DROP ${String(index + 1).padStart(2, "0")}`;
      const opacity = completed ? .72 : current ? state.carrying ? .96 : .62 : .46;
      drawLandingPad(destination.dropPos, tone, label, opacity, true);
    });
  }

  function drawCoins() {
    coinPositionsForLevel().forEach((position, index) => {
      if (state.coinsCollected[index]) return;
      const bob = Math.sin(performance.now() / 220 + index) * 2;
      context.save();
      context.translate(position[0], position[1] + bob);
      context.fillStyle = "#f2c65d";
      context.globalAlpha = .2;
      context.beginPath(); context.arc(0, 0, 16, 0, Math.PI * 2); context.fill();
      context.globalAlpha = .96;
      context.fillStyle = "#e5ad3e";
      roundRect(context, -6, -8, 12, 16, 5); context.fill();
      context.strokeStyle = "#fff0ae"; context.lineWidth = 1; context.stroke();
      context.fillStyle = "#fff3c7";
      context.font = "600 9px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText("$", 0, 3);
      context.fillStyle = "#f5e9c2";
      context.font = "6px 'DM Mono', monospace";
      context.fillText("+100", 0, 20);
      context.restore();
    });
  }

  function drawPowerUps() {
    powerUpSpots.forEach((powerUp) => {
      if (state.powerUpsCollected[powerUp.type]) return;
      const bob = Math.sin(performance.now() / 190 + (powerUp.type === "shield" ? 1 : 0)) * 2;
      const [x, y] = powerUp.position;
      context.save();
      context.translate(x, y + bob);
      context.fillStyle = powerUp.tone;
      context.globalAlpha = .2;
      context.beginPath(); context.arc(0, 0, 18, 0, Math.PI * 2); context.fill();
      context.globalAlpha = .96;
      context.strokeStyle = powerUp.tone;
      context.lineWidth = 1.5;
      context.beginPath(); context.arc(0, 0, 11, 0, Math.PI * 2); context.stroke();
      if (powerUp.type === "speed") {
        context.fillStyle = powerUp.tone;
        context.beginPath(); context.moveTo(2, -8); context.lineTo(-5, 1); context.lineTo(-1, 1); context.lineTo(-3, 8); context.lineTo(5, -2); context.lineTo(1, -2); context.closePath(); context.fill();
      } else {
        context.fillStyle = powerUp.tone;
        context.beginPath(); context.moveTo(0, -7); context.lineTo(6, -4); context.lineTo(5, 3); context.lineTo(0, 7); context.lineTo(-5, 3); context.lineTo(-6, -4); context.closePath(); context.fill();
      }
      context.fillStyle = "#f0f3db";
      context.font = "6px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(powerUp.type === "speed" ? "SPEED" : "SHIELD", 0, 23);
      context.restore();
    });
  }

  function drawCheckpoint() {
    const [x, y] = checkpointPosition();
    const tone = state.checkpointUsed ? "#86948d" : state.checkpointReached ? "#d7e879" : "#8ce9cf";
    context.save();
    context.globalAlpha = state.checkpointUsed ? .42 : .82;
    context.strokeStyle = tone;
    context.lineWidth = 1.5;
    context.setLineDash(state.checkpointReached && !state.checkpointUsed ? [] : [3, 4]);
    context.beginPath(); context.arc(x, y, 16, 0, Math.PI * 2); context.stroke();
    context.setLineDash([]);
    context.fillStyle = tone + "24";
    context.beginPath(); context.arc(x, y, 11, 0, Math.PI * 2); context.fill();
    context.fillStyle = tone;
    context.font = "600 8px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText("CP", x, y + 3);
    context.fillStyle = "#f0f3db";
    context.font = "6px 'DM Mono', monospace";
    context.fillText(state.checkpointUsed ? "CP USED" : "CHECKPOINT", x, y + 25);
    context.restore();
  }

  function drawWindEffects() {
    const directionX = Math.cos(state.windAngle);
    const directionY = Math.sin(state.windAngle);
    context.save();
    context.lineWidth = 1;
    for (let index = 0; index < 18; index++) {
      const drift = (state.elapsed * (18 + index % 4 * 7) + index * 19) % 180;
      const x = ((index * 173 + directionX * drift) % world.width + world.width) % world.width;
      const y = ((index * 97 + directionY * drift) % world.height + world.height) % world.height;
      context.globalAlpha = .12 + (index % 3) * .025;
      context.strokeStyle = index % 4 === 0 ? "#d7e879" : "#8ce9cf";
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + directionX * 13, y + directionY * 13);
      context.stroke();
    }
    context.restore();
  }

  function drawBirds() {
    birdPositions().forEach((bird, index) => {
      const flap = Math.sin(state.elapsed * 9 + index * 1.7) * 4;
      context.save();
      context.translate(bird.x, bird.y);
      context.rotate(bird.angle);
      context.strokeStyle = bird.tone;
      context.lineWidth = 2;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(-10, 1);
      context.quadraticCurveTo(-5, -4 - flap, 0, 0);
      context.quadraticCurveTo(5, -4 - flap, 10, 1);
      context.stroke();
      context.fillStyle = "#172a2c";
      context.beginPath(); context.ellipse(0, 0, 3.5, 2, 0, 0, Math.PI * 2); context.fill();
      context.fillStyle = bird.tone;
      context.beginPath(); context.arc(0, 0, 1.5, 0, Math.PI * 2); context.fill();
      context.restore();
    });
  }

  function drawLandingPad(position, tone, label, opacity, destination) {
    context.save();
    context.globalAlpha = opacity;
    context.fillStyle = tone + "20";
    context.beginPath(); context.arc(position[0], position[1], destination ? 29 : 23, 0, Math.PI * 2); context.fill();
    context.strokeStyle = tone;
    context.lineWidth = opacity > .9 ? 2 : 1;
    context.setLineDash(opacity > .9 ? [3, 4] : [2, 5]);
    context.beginPath(); context.arc(position[0], position[1], destination ? 23 : 17, 0, Math.PI * 2); context.stroke();
    context.setLineDash([]);
    if (destination) {
      roundRect(context, position[0] - 9, position[1] - 7, 18, 14, 2);
      context.stroke();
      context.fillStyle = tone;
      context.font = "600 9px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText("H", position[0], position[1] + 3);
    }
    context.fillStyle = tone;
    context.beginPath(); context.arc(position[0], position[1], 4, 0, Math.PI * 2); context.fill();
    context.fillStyle = "#f0f3db";
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "center";
    context.shadowColor = tone;
    context.shadowBlur = 7;
    context.fillText(label, position[0], position[1] + 39);
    context.restore();
  }

  function drawStaticObstacles() {
    staticObstacles.forEach((obstacle) => {
      context.save();
      context.globalAlpha = .18;
      context.fillStyle = obstacle.tone;
      context.beginPath(); context.arc(obstacle.x, obstacle.y, 22, 0, Math.PI * 2); context.fill();
      context.globalAlpha = .9;
      context.strokeStyle = obstacle.tone;
      context.lineWidth = 1;
      context.setLineDash([2, 3]);
      context.beginPath(); context.arc(obstacle.x, obstacle.y, 15, 0, Math.PI * 2); context.stroke();
      context.setLineDash([]);
      context.fillStyle = "#172a2c";
      context.beginPath(); context.arc(obstacle.x, obstacle.y, 7, 0, Math.PI * 2); context.fill();
      context.strokeStyle = obstacle.tone;
      context.lineWidth = 1.5;
      context.beginPath(); context.arc(obstacle.x, obstacle.y, 7, 0, Math.PI * 2); context.stroke();
      context.fillStyle = obstacle.tone;
      context.beginPath(); context.moveTo(obstacle.x, obstacle.y - 5); context.lineTo(obstacle.x + 4, obstacle.y + 3); context.lineTo(obstacle.x - 4, obstacle.y + 3); context.closePath(); context.fill();
      context.restore();
    });
  }

  function drawMovingObstacles() {
    if (state.level < 2) return;
    patrolRoutes.forEach((route) => {
      context.save();
      context.strokeStyle = route.tone;
      context.globalAlpha = .23;
      context.lineWidth = 1;
      context.setLineDash([3, 5]);
      context.beginPath();
      if (route.axis === "x") {
        context.moveTo(route.min, route.fixed);
        context.lineTo(route.max, route.fixed);
      } else {
        context.moveTo(route.fixed, route.min);
        context.lineTo(route.fixed, route.max);
      }
      context.stroke();
      context.setLineDash([]);
      context.restore();
    });
    movingObstaclePositions().forEach((obstacle) => {
      context.save();
      context.translate(obstacle.x, obstacle.y);
      context.rotate(state.elapsed * 1.5);
      context.globalAlpha = .22;
      context.fillStyle = obstacle.tone;
      context.beginPath(); context.arc(0, 0, 22, 0, Math.PI * 2); context.fill();
      context.globalAlpha = .9;
      context.strokeStyle = obstacle.tone;
      context.lineWidth = 1.5;
      context.beginPath(); context.arc(0, 0, 12, 0, Math.PI * 2); context.stroke();
      context.strokeStyle = "#dcefe1";
      context.lineWidth = 2;
      context.lineCap = "round";
      context.beginPath(); context.moveTo(-8, -8); context.lineTo(8, 8); context.moveTo(8, -8); context.lineTo(-8, 8); context.stroke();
      context.fillStyle = "#172a2c";
      roundRect(context, -6, -6, 12, 12, 3); context.fill();
      context.fillStyle = obstacle.tone;
      context.beginPath(); context.arc(0, 0, 2.5, 0, Math.PI * 2); context.fill();
      context.restore();
      context.fillStyle = "#f0f3db";
      context.font = "6px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText("PATROL", obstacle.x, obstacle.y - 17);
    });
  }

  function drawLaserGates() {
    laserGateStates().forEach((gate) => {
      context.save();
      context.strokeStyle = gate.active ? "#ef6262" : "#8ce9cf";
      context.globalAlpha = gate.active ? .9 : .32;
      context.lineWidth = gate.active ? 3 : 1;
      context.shadowColor = gate.active ? "#ef6262" : "transparent";
      context.shadowBlur = gate.active ? 9 : 0;
      if (!gate.active) context.setLineDash([5, 6]);
      context.beginPath(); context.moveTo(gate.x1, gate.y); context.lineTo(gate.x2, gate.y); context.stroke();
      context.setLineDash([]);
      context.fillStyle = gate.active ? "#ffb0a7" : "#8ce9cf";
      context.beginPath(); context.arc(gate.x1, gate.y, 3, 0, Math.PI * 2); context.arc(gate.x2, gate.y, 3, 0, Math.PI * 2); context.fill();
      context.fillStyle = "#f0f3db";
      context.font = "6px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(gate.active ? "LASER LIVE" : "LASER CYCLE", (gate.x1 + gate.x2) / 2, gate.y - 7);
      context.restore();
    });
  }

  function drawBuildings() {
    const activeBuildings = state.level === 3 ? levelThreeBuildings
      : state.level === 2 ? levelTwoBuildings : buildings;
    activeBuildings.forEach((building) => {
      if (building.barrier) {
        context.fillStyle = "#172a2c";
        roundRect(context, building.x, building.y, building.w, building.h, 3); context.fill();
        context.strokeStyle = building.tone;
        context.lineWidth = 1;
        context.stroke();
        context.fillStyle = building.tone;
        for (let light = building.x + 7; light < building.x + building.w - 4; light += 15) {
          context.fillRect(light, building.y + 5, 4, 4);
        }
        context.fillStyle = "#f0f3db";
        context.font = "6px 'DM Mono', monospace";
        context.textAlign = "center";
        context.fillText("GATE", building.x + building.w / 2, building.y + building.h - 2);
        return;
      }
      const roofColors = ["#31535a", "#45435b", "#385b4d"];
      const accentColors = ["#8ce9cf", "#f09a72", "#d7e879"];
      const accent = accentColors[building.tone];
      context.fillStyle = "#07171999";
      roundRect(context, building.x + 5, building.y + 7, building.w, building.h, 5); context.fill();
      context.fillStyle = "#263b3b";
      roundRect(context, building.x, building.y, building.w, building.h, 5); context.fill();
      context.strokeStyle = accent; context.globalAlpha = .68; context.lineWidth = 1; context.stroke();
      context.globalAlpha = 1;
      context.fillStyle = roofColors[building.tone];
      roundRect(context, building.x + 5, building.y + 5, building.w - 10, building.h - 10, 3); context.fill();
      context.strokeStyle = "#a6c7b5"; context.globalAlpha = .3; context.stroke(); context.globalAlpha = 1;
      const centerX = building.x + building.w / 2;
      const centerY = building.y + building.h / 2;
      context.fillStyle = "#182c31";
      const platformWidth = building.landmark ? 46 : 26;
      const platformHeight = building.landmark ? 36 : 22;
      roundRect(context, centerX - platformWidth / 2, centerY - platformHeight / 2, platformWidth, platformHeight, 3); context.fill();
      context.strokeStyle = accent; context.globalAlpha = .7; context.stroke(); context.globalAlpha = 1;
      context.fillStyle = accent;
      context.globalAlpha = .75;
      for (let window = 0; window < 3; window++) {
        const offset = -10 + window * 10;
        context.fillRect(building.x + 7, centerY + offset, 3, 4);
        context.fillRect(building.x + building.w - 10, centerY + offset, 3, 4);
        context.fillRect(centerX + offset, building.y + 7, 4, 3);
        context.fillRect(centerX + offset, building.y + building.h - 10, 4, 3);
      }
      context.globalAlpha = 1;
      context.strokeStyle = "#d7e879";
      context.lineWidth = 1.5;
      context.beginPath(); context.moveTo(centerX - 7, centerY); context.lineTo(centerX + 7, centerY); context.moveTo(centerX, centerY - 6); context.lineTo(centerX, centerY + 6); context.stroke();
      context.fillStyle = "#d7e879";
      context.beginPath(); context.arc(centerX, centerY, 2.5, 0, Math.PI * 2); context.fill();
      context.fillStyle = "#d5e5d6";
      context.font = building.landmark ? "6px 'DM Mono', monospace" : "7px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(building.landmark ? "SKYPORT" : String(12 + building.index * 3), centerX, centerY + 2);
      if (building.landmark) {
        context.strokeStyle = "#8ce9cf";
        context.globalAlpha = .58;
        context.beginPath(); context.arc(centerX, centerY, 32, 0, Math.PI * 2); context.stroke();
        context.globalAlpha = 1;
      }
    });
  }

  function drawTrees() {
    const positions = [[25,40],[213,45],[241,65],[434,42],[650,35],[680,188],[920,185],[207,355],[448,356],[677,353],[918,357],[25,399],[247,420],[479,403],[690,415],[913,398],[250,572],[464,580],[685,575],[910,577],[200,201],[430,205],[648,205],[907,204]];
    positions.forEach(([x, y], index) => {
      const color = index % 3 === 0 ? "#8ce9cf" : "#d7e879";
      context.fillStyle = "#07171980";
      context.beginPath(); context.arc(x + 2, y + 3, 8, 0, Math.PI * 2); context.fill();
      context.fillStyle = color;
      context.globalAlpha = .18;
      context.beginPath(); context.arc(x, y, 12, 0, Math.PI * 2); context.fill();
      context.globalAlpha = .78;
      context.beginPath(); context.arc(x, y, 5, 0, Math.PI * 2); context.fill();
      context.globalAlpha = 1;
      context.fillStyle = "#f1f3db";
      context.beginPath(); context.arc(x, y, 1.5, 0, Math.PI * 2); context.fill();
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
    if (state.damageFlash > 0 && Math.floor(performance.now() / 55) % 2 === 0) context.globalAlpha = .35;
    context.translate(state.x, state.y);
    context.rotate(state.heading * Math.PI / 180);
    if (state.speedBoostTime > 0) {
      context.strokeStyle = "#f2c65d";
      context.lineWidth = 1.5;
      context.setLineDash([3, 4]);
      context.beginPath(); context.arc(0, 0, 29, 0, Math.PI * 2); context.stroke();
      context.setLineDash([]);
    }
    if (state.shieldTime > 0 || state.shieldFlash > 0) {
      context.strokeStyle = "#8ce9cf";
      context.globalAlpha = state.shieldFlash > 0 ? .9 : .5;
      context.lineWidth = 2;
      context.beginPath(); context.arc(0, 0, 34, 0, Math.PI * 2); context.stroke();
      context.globalAlpha = 1;
    }
    context.fillStyle = "#020c0da8";
    context.beginPath(); context.ellipse(2, 8, 20, 15, 0, 0, Math.PI * 2); context.fill();
    context.strokeStyle = "#243b3d"; context.lineWidth = 5; context.lineCap = "round";
    context.beginPath(); context.moveTo(-7, -5); context.lineTo(-17, -14); context.moveTo(7, -5); context.lineTo(17, -14); context.moveTo(-7, 5); context.lineTo(-17, 14); context.moveTo(7, 5); context.lineTo(17, 14); context.stroke();
    context.strokeStyle = "#8ce9cf"; context.lineWidth = 1.25;
    context.beginPath(); context.moveTo(-8, -5); context.lineTo(-16, -13); context.moveTo(8, -5); context.lineTo(16, -13); context.moveTo(-8, 5); context.lineTo(-16, 13); context.moveTo(8, 5); context.lineTo(16, 13); context.stroke();
    const rotorSpin = performance.now() * .018;
    for (const [x, y, color] of [[-17, -14, "#8ce9cf"], [17, -14, "#d7e879"], [-17, 14, "#d7e879"], [17, 14, "#8ce9cf"]]) {
      context.fillStyle = color; context.globalAlpha = .16;
      context.beginPath(); context.arc(x, y, 9, 0, Math.PI * 2); context.fill();
      context.globalAlpha = 1;
      context.strokeStyle = color; context.lineWidth = 1.5;
      context.beginPath(); context.arc(x, y, 5.5, 0, Math.PI * 2); context.stroke();
      context.save(); context.translate(x, y); context.rotate(rotorSpin * (x * y > 0 ? 1 : -1));
      context.strokeStyle = "#e9f4e3"; context.lineWidth = 2; context.lineCap = "round";
      context.beginPath(); context.moveTo(-4, 0); context.lineTo(4, 0); context.moveTo(0, -4); context.lineTo(0, 4); context.stroke();
      context.restore();
    }
    context.fillStyle = "#d7e879";
    context.beginPath(); context.moveTo(-7, -8); context.lineTo(7, -8); context.lineTo(9, 4); context.lineTo(0, 10); context.lineTo(-9, 4); context.closePath(); context.fill();
    context.fillStyle = "#20383a";
    context.beginPath(); context.moveTo(-5, -6); context.lineTo(5, -6); context.lineTo(7, 3); context.lineTo(0, 7); context.lineTo(-7, 3); context.closePath(); context.fill();
    context.fillStyle = "#8ce9cf";
    roundRect(context, -4, -5, 8, 5, 2); context.fill();
    context.fillStyle = "#e36142";
    context.beginPath(); context.arc(0, 6, 2, 0, Math.PI * 2); context.fill();
    context.strokeStyle = "#f0f3db"; context.lineWidth = 1;
    context.beginPath(); context.moveTo(0, -8); context.lineTo(0, -12); context.stroke();
    context.fillStyle = "#e36142";
    context.beginPath(); context.arc(0, -12, 1.5, 0, Math.PI * 2); context.fill();
    if (state.carrying) {
      context.fillStyle = "#d8a85f";
      roundRect(context, -5, 11, 10, 8, 2); context.fill();
      context.strokeStyle = "#f5d795"; context.lineWidth = 1; context.stroke();
      context.strokeStyle = "#a87643"; context.beginPath(); context.moveTo(0, 12); context.lineTo(0, 18); context.stroke();
    }
    context.restore();
    context.fillStyle = "#f0f3db";
    context.strokeStyle = "#102426";
    context.lineWidth = 3;
    context.strokeText("H-04", state.x, state.y - 24);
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
  document.querySelector("#restart-button").addEventListener("click", continueFromEnd);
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
  drawMap();
  const mapImage = `url("${canvas.toDataURL()}")`;
  menuBackdrop.style.backgroundImage = mapImage;
  menuScene.style.backgroundImage = `linear-gradient(#1b302c12, #1b302c12), ${mapImage}`;
  requestAnimationFrame(frame);
})();