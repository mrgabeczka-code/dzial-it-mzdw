// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Silnik 3D FPP
// Przestronne pokoje z oknami, ciche dwukierunkowe drzwi (1.55x2.35), brak dziur w ścianach,
// anatomiczne siedzenie (udo+łydka), kolizje z meblami oraz otoczenie ul. Kolejowej!
// ============================================================================

window.World3D = (function () {
  const FLOOR_H = 4.2;
  const WALL_H = FLOOR_H - 0.16; // Łączy się szczelnie ze stropem wyżej (zero szpar!)
  const CORRIDOR_Z_MIN = -2.35;
  const CORRIDOR_Z_MAX = 2.15;
  const ROOM_Z_MIN = 2.25;
  const ROOM_Z_MAX = 11.45; // Większe, przestronne pokoje!

  let scene, camera, renderer, container;
  let elevatorCabMesh = null;
  let elevatorDoors = {};
  let serverLeds = [];
  let ticketBeacons = {};
  let goldArrows = {};
  let roomDoors = {};
  let repairFx = {};
  let roomScreens = {};
  let taskStations = {};
  let serverAnim = { doorPivot: null, blade: null, baseZ: 0 };
  let plotterAnim = { paper: null, baseZ: 0 };
  let npcList = [];
  let heroMeshes = {};
  let colliders = [];
  let corridorLamps = [];
  let collectibles = []; // { id, mesh, floor, x, z, collected, label, type }

  const camState = {
    yaw: 0,
    pitch: 0,
    swagOrbitAngle: 0.35,
    currentPos: new THREE.Vector3(-12, FLOOR_H + 1.68, 4.5),
    currentLook: new THREE.Vector3(-12, FLOOR_H + 1.68, 5.5),
    switching: false,
    switchPhase: "none",
    switchTimer: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0
  };

  function addCollider(floor, cx, cz, w, d) {
    colliders.push({
      floor,
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2
    });
  }

  function makeSignTexture(text, bg = "#0f172a", fg = "#38bdf8", border = "#38bdf8", fontSize = 32) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 120);
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontSize}px Segoe UI, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    return new THREE.CanvasTexture(canvas);
  }

  function makeMonitorTexture(mode = "normal") {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext("2d");
    if (mode === "excel") {
      ctx.fillStyle = "#14532d";
      ctx.fillRect(0, 0, 256, 26);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 26, 256, 134);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      for (let r = 26; r < 160; r += 22) { ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(256, r); ctx.stroke(); }
      for (let c = 0; c < 256; c += 52) { ctx.beginPath(); ctx.moveTo(c, 26); ctx.lineTo(c, 160); ctx.stroke(); }
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(54, 48, 50, 20);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(158, 92, 48, 20);
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 256, 160);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(14, 18, 120, 18);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(14, 48, 228, 92);
      ctx.fillStyle = "#10b981";
      ctx.fillRect(26, 62, 140, 12);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(26, 86, 180, 10);
    }
    return new THREE.CanvasTexture(canvas);
  }

  function makeNameSprite(name, color) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
    ctx.fillRect(16, 10, 224, 44);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 10, 224, 44);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 128, 32);
    const tex = new THREE.CanvasTexture(canvas);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    spr.scale.set(2.0, 0.5, 1);
    return spr;
  }

  function makeBubbleSprite(text) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 110;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(12, 10, 488, 86);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 10, 488, 86);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text.slice(0, 38), 256, 53);
    const tex = new THREE.CanvasTexture(canvas);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    spr.scale.set(3.4, 0.72, 1);
    return spr;
  }

  function init(containerEl, data) {
    container = containerEl;
    container.innerHTML = "";

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x60a5fa);
    scene.fog = new THREE.FogExp2(0x93c5fd, 0.0028);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 600;
    camera = new THREE.PerspectiveCamera(72, w / h, 0.18, 320);

    renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.85);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.72);
    sunLight.position.set(28, 60, -34);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.35);
    fillLight.position.set(-20, 22, 20);
    scene.add(fillLight);

    colliders = [];
    corridorLamps = [];
    collectibles = [];
    buildBuilding3D(data);
    buildExteriorEnvironment3D();
    buildCollectiblesAndCoffee3D();
    buildHeroes3D(data);
    bindMouseDragLook();

    window.addEventListener("resize", onResize);
  }

  function onResize() {
    if (!container || !renderer || !camera) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function bindMouseDragLook() {
    const dom = renderer.domElement;
    dom.addEventListener("mousedown", (e) => {
      camState.isDragging = true;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
    });
    window.addEventListener("mouseup", () => {
      camState.isDragging = false;
    });
    window.addEventListener("mousemove", (e) => {
      if (!camState.isDragging) return;
      const dx = e.clientX - camState.lastX;
      const dy = e.clientY - camState.lastY;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      camState.yaw += dx * 0.0042;
      camState.pitch = Math.max(-1.15, Math.min(1.15, camState.pitch - dy * 0.0035));
    });
  }

  function addWallBox(cx, baseY, cz, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(cx, baseY + h / 2, cz);
    scene.add(m);
  }

  // --------------------------------------------------------------------------
  // BUDYNEK 7-PIĘTROWY (BEZ DZIUR MIĘDZY POKOJAMI!)
  // --------------------------------------------------------------------------
  function buildBuilding3D(data) {
    serverLeds = [];
    ticketBeacons = {};
    goldArrows = {};
    roomDoors = {};
    repairFx = {};
    roomScreens = {};
    taskStations = {};
    elevatorDoors = {};
    npcList = [];

    const wallMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const outerWallMat = new THREE.MeshLambertMaterial({ color: 0x293548 });
    const ceilingMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const corridorFloorMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const thresholdMat = new THREE.MeshLambertMaterial({ color: 0x64748b });

    data.FLOORS.forEach((f) => {
      const y = f.level * FLOOR_H;

      const corrFloor = new THREE.Mesh(new THREE.BoxGeometry(36.9, 0.16, 4.5), corridorFloorMat);
      corrFloor.position.set(0, y - 0.08, -0.1);
      scene.add(corrFloor);

      const corrCeil = new THREE.Mesh(new THREE.BoxGeometry(37.2, 0.12, 4.75), ceilingMat);
      corrCeil.position.set(0, y + FLOOR_H - 0.24, -0.02);
      scene.add(corrCeil);

      if (f.level === 0) {
        addWallBox(-13.15, y, CORRIDOR_Z_MIN, 10.7, WALL_H, 0.22, outerWallMat);
        addWallBox(-6.0, y + 2.6, CORRIDOR_Z_MIN, 3.6, WALL_H - 2.6, 0.22, outerWallMat);
        addWallBox(-2.8, y, CORRIDOR_Z_MIN, 2.8, WALL_H, 0.22, outerWallMat);
        addWallBox(9.95, y, CORRIDOR_Z_MIN, 17.1, WALL_H, 0.22, outerWallMat);

        buildSwingingDoor("exit_door", -6.0, y, CORRIDOR_Z_MIN, 2.6, 2.6, 0x38bdf8, true, false, false);
        addWallBox(-7.55, y, CORRIDOR_Z_MIN, 0.5, 2.6, 0.22, outerWallMat);
        addWallBox(-4.45, y, CORRIDOR_Z_MIN, 0.5, 2.6, 0.22, outerWallMat);

        const exitTex = makeSignTexture("🚬 WYJŚCIE: PALARNIA & DZIEDZINIEC", "#064e3b", "#a7f3d0", "#10b981", 25);
        const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.65), new THREE.MeshBasicMaterial({ map: exitTex }));
        exitSign.position.set(-6.0, y + 3.2, CORRIDOR_Z_MIN + 0.14);
        scene.add(exitSign);
      } else {
        addWallBox(-9.95, y, CORRIDOR_Z_MIN, 17.1, WALL_H, 0.22, outerWallMat);
        addWallBox(9.95, y, CORRIDOR_Z_MIN, 17.1, WALL_H, 0.22, outerWallMat);
      }

      addWallBox(0, y + 2.6, CORRIDOR_Z_MIN, 2.8, WALL_H - 2.6, 0.22, outerWallMat);
      const elevTex = makeSignTexture(`WINDA • ${f.name}`, "#0f172a", f.locked ? "#ef4444" : "#38bdf8", f.locked ? "#ef4444" : "#38bdf8");
      const elevSign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.62), new THREE.MeshBasicMaterial({ map: elevTex }));
      elevSign.position.set(0, y + 3.2, CORRIDOR_Z_MIN + 0.14);
      scene.add(elevSign);

      const eDoorMat = new THREE.MeshLambertMaterial({ color: f.locked ? 0x450a0a : 0x64748b });
      const eLeft = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.6, 0.12), eDoorMat);
      eLeft.position.set(-0.69, y + 1.3, CORRIDOR_Z_MIN);
      const eRight = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.6, 0.12), eDoorMat);
      eRight.position.set(0.69, y + 1.3, CORRIDOR_Z_MIN);
      scene.add(eLeft, eRight);
      elevatorDoors[f.level] = { left: eLeft, right: eRight, openAmt: 0, locked: !!f.locked };

      addWallBox(-18.5, y, -0.1, 0.22, WALL_H, 4.7, outerWallMat);
      const flTex = makeSignTexture(`${f.name} • ${f.zone}`, "#0f172a", f.color, f.color, 28);
      const flSign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: flTex }));
      flSign.position.set(-18.36, y + 2.4, -0.1);
      flSign.rotation.y = Math.PI / 2;
      scene.add(flSign);

      addWallBox(18.5, y, -1.55, 0.22, WALL_H, 1.7, outerWallMat);
      addWallBox(18.5, y, 2.0, 0.22, WALL_H, 2.4, outerWallMat);
      addWallBox(18.5, y + 2.38, 0, 0.22, WALL_H - 2.38, 1.7, outerWallMat);

      const stDoorColor = f.locked ? 0x7f1d1d : 0x0f766e;
      buildSwingingDoor(`stair_${f.level}`, 18.5, y, 0, 1.6, 2.35, stDoorColor, false, !!f.locked, true);

      const stBadgeText = f.locked ? "🔒 BRAK DOSTĘPU (OBCA FIRMA)" : (f.accessCard ? "🔓 KARTA MZDW • SCHODY" : "🪜 SCHODY");
      const stDoorSign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 0.58),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(stBadgeText, f.locked ? "#450a0a" : "#064e3b", "#f8fafc", f.locked ? "#ef4444" : "#10b981", 24) })
      );
      stDoorSign.position.set(18.36, y + 3.1, 0);
      stDoorSign.rotation.y = -Math.PI / 2;
      scene.add(stDoorSign);

      [-14, -7, 0, 7, 14].forEach((lx) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.65), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
        lamp.position.set(lx, y + FLOOR_H - 0.32, -0.1);
        scene.add(lamp);
        corridorLamps.push(lamp);
      });

      buildStairwellFloor(f, y, outerWallMat, ceilingMat, corridorFloorMat);

      // Szczelne zaślepienie korytarza od strony +Z (z = 2.2) pomiędzy pokojami (ZERO DZIUR!)
      if (f.level === 0) {
        // Duża Recepcja (-17.25..+5.25) + Kancelaria (+6.45..+17.55) -> zakryj szpary (-18.5..-17.25), (5.25..6.45), (17.55..18.5)
        addWallBox(-17.88, y, 2.2, 1.3, WALL_H, 0.24, wallMat);
        addWallBox(5.85, y, 2.2, 1.35, WALL_H, 0.24, wallMat);
        addWallBox(18.02, y, 2.2, 1.0, WALL_H, 0.24, wallMat);
      } else if (!f.locked) {
        addWallBox(-18.02, y, 2.2, 1.0, WALL_H, 0.24, wallMat);
        addWallBox(-6.0, y, 2.2, 1.0, WALL_H, 0.24, wallMat);
        addWallBox(6.0, y, 2.2, 1.0, WALL_H, 0.24, wallMat);
        addWallBox(18.02, y, 2.2, 1.0, WALL_H, 0.24, wallMat);
      } else {
        // Piętra zamknięte: pełna ściana po stronie +Z
        addWallBox(0, y, 2.2, 37.0, WALL_H, 0.24, wallMat);
      }

      f.rooms.forEach((room) => {
        if (!room.outdoor) {
          buildRoom3D(room, f, y, wallMat, ceilingMat, thresholdMat);
        }
      });
    });

    const shaftWallMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, FLOOR_H * 7, 0.25), shaftWallMat);
    shaftBack.position.set(0, (FLOOR_H * 7) / 2, -5.0);
    const shaftL = new THREE.Mesh(new THREE.BoxGeometry(0.25, FLOOR_H * 7, 2.7), shaftWallMat);
    shaftL.position.set(-1.5, (FLOOR_H * 7) / 2, -3.7);
    const shaftR = new THREE.Mesh(new THREE.BoxGeometry(0.25, FLOOR_H * 7, 2.7), shaftWallMat);
    shaftR.position.set(1.5, (FLOOR_H * 7) / 2, -3.7);
    scene.add(shaftBack, shaftL, shaftR);

    elevatorCabMesh = new THREE.Group();
    const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 2.4), new THREE.MeshLambertMaterial({ color: 0x64748b }));
    const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 2.4), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    cabCeil.position.set(0, 3.0, 0);
    const cabLight = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.2), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    cabLight.position.set(0, 2.92, 0);
    elevatorCabMesh.add(cabFloor, cabCeil, cabLight);
    elevatorCabMesh.position.set(0, FLOOR_H, -3.7);
    scene.add(elevatorCabMesh);
  }

  function buildStairwellFloor(f, y, wallMat, ceilingMat, floorMat) {
    addWallBox(25.0, y, 0.425, 0.22, WALL_H, 5.55, wallMat);
    addWallBox(21.75, y, CORRIDOR_Z_MIN, 6.5, WALL_H, 0.22, wallMat);
    addWallBox(21.75, y, 3.2, 6.5, WALL_H, 0.22, wallMat);

    if (f.level === 6) {
      const topCeil = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.14, 5.55), ceilingMat);
      topCeil.position.set(21.75, y + FLOOR_H - 0.28, 0.425);
      scene.add(topCeil);
    }

    const stLamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    stLamp.position.set(19.5, y + FLOOR_H - 0.36, 0.4);
    scene.add(stLamp);

    const mainLanding = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 5.3), floorMat);
    mainLanding.position.set(19.55, y - 0.08, 0.4);
    scene.add(mainLanding);

    const lblTex = makeSignTexture(`${f.name}`, "#0f172a", f.color, f.color, 36);
    const lblMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), new THREE.MeshBasicMaterial({ map: lblTex }));
    lblMesh.position.set(18.65, y + 2.3, 2.2);
    lblMesh.rotation.y = Math.PI / 2;
    scene.add(lblMesh);

    if (f.level < 6) {
      const upSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.5),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(`⬆️ P${f.level + 1}`, "#064e3b", "#a7f3d0", "#10b981", 32) })
      );
      upSign.position.set(20.5, y + 2.6, 1.75);
      upSign.rotation.y = -Math.PI / 2;
      scene.add(upSign);

      buildXStairFlight(20.5, 23.3, y, y + FLOOR_H / 2, 1.75, 2.5);

      const halfLanding = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 5.3), floorMat);
      halfLanding.position.set(24.1, y + FLOOR_H / 2 - 0.08, 0.4);
      scene.add(halfLanding);

      buildXStairFlight(23.3, 20.5, y + FLOOR_H / 2, y + FLOOR_H, -1.1, 2.1);

      const midWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, FLOOR_H, 0.25), wallMat);
      midWall.position.set(21.9, y + FLOOR_H / 2, 0.22);
      scene.add(midWall);
    }

    if (f.level > 0) {
      const dnSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 0.5),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(`⬇️ P${f.level - 1}`, "#7f1d1d", "#fecaca", "#ef4444", 32) })
      );
      dnSign.position.set(20.5, y + 2.6, -1.1);
      dnSign.rotation.y = -Math.PI / 2;
      scene.add(dnSign);
    }
  }

  function buildXStairFlight(xStart, xEnd, yStart, yEnd, centerZ, widthZ) {
    const steps = 10;
    const stepMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const stepLenX = Math.abs(xEnd - xStart) / steps;
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sx = xStart + (xEnd - xStart) * t;
      const sy = yStart + (yEnd - yStart) * t;
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepLenX + 0.04, 0.22, widthZ), stepMat);
      step.position.set(sx, sy - 0.11, centerZ);
      scene.add(step);
    }
  }

  function buildSwingingDoor(id, cx, y, cz, width, height, colorHex, isGlass = false, locked = false, rotatedY = false) {
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    if (rotatedY) {
      addWallBox(cx, y, cz - width / 2 - 0.05, 0.24, height, 0.1, frameMat);
      addWallBox(cx, y, cz + width / 2 + 0.05, 0.24, height, 0.1, frameMat);
      addWallBox(cx, y + height, cz, 0.24, 0.1, width + 0.2, frameMat);
    } else {
      addWallBox(cx - width / 2 - 0.05, y, cz, 0.1, height, 0.24, frameMat);
      addWallBox(cx + width / 2 + 0.05, y, cz, 0.1, height, 0.24, frameMat);
      addWallBox(cx, y + height, cz, width + 0.2, 0.1, 0.24, frameMat);
    }

    const doorPivot = new THREE.Group();
    if (rotatedY) doorPivot.position.set(cx, y, cz - width / 2);
    else doorPivot.position.set(cx - width / 2, y, cz);

    const mat = isGlass
      ? new THREE.MeshPhongMaterial({ color: colorHex, transparent: true, opacity: 0.42, shininess: 90 })
      : new THREE.MeshLambertMaterial({ color: colorHex });
    const doorPanel = new THREE.Mesh(
      rotatedY ? new THREE.BoxGeometry(0.09, height, width) : new THREE.BoxGeometry(width, height, 0.09),
      mat
    );
    if (rotatedY) doorPanel.position.set(0, height / 2, width / 2);
    else doorPanel.position.set(width / 2, height / 2, 0);

    if (!isGlass) {
      const glassStrip = new THREE.Mesh(
        rotatedY ? new THREE.BoxGeometry(0.11, 0.9, 0.26) : new THREE.BoxGeometry(0.26, 0.9, 0.11),
        new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 })
      );
      if (rotatedY) glassStrip.position.set(0, 1.5, width * 0.65);
      else glassStrip.position.set(width * 0.65, 1.5, 0);
      doorPivot.add(glassStrip);
    }

    const handle = new THREE.Mesh(
      rotatedY ? new THREE.BoxGeometry(0.22, 0.06, 0.2) : new THREE.BoxGeometry(0.2, 0.06, 0.22),
      new THREE.MeshLambertMaterial({ color: locked ? 0xef4444 : 0xe2e8f0 })
    );
    if (rotatedY) handle.position.set(0, 1.05, width - 0.2);
    else handle.position.set(width - 0.2, 1.05, 0);

    doorPivot.add(doorPanel, handle);
    scene.add(doorPivot);
    roomDoors[id] = { pivot: doorPivot, x: cx, y: y, z: cz, openAngle: 0, isOpen: false, swingSign: 1, holdTimer: 0, locked, rotatedY };
  }

  // Tylna ściana pokoju z oknami wychodzącymi na otoczenie zewnętrzne!
  function buildRoomBackWallWithWindows(rx, y, roomW, wallMat, hasWindows) {
    if (!hasWindows) {
      addWallBox(rx, y, ROOM_Z_MAX, roomW, WALL_H, 0.22, wallMat);
      return;
    }
    const winMat = new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.3, shininess: 100 });
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    // Parapet (0 .. 1.05) + Nadproże (2.8 .. WALL_H) + Słupki
    addWallBox(rx, y, ROOM_Z_MAX, roomW, 1.05, 0.22, wallMat);
    addWallBox(rx, y + 2.8, ROOM_Z_MAX, roomW, WALL_H - 2.8, 0.22, wallMat);

    // 2 szerokie okna w każdym pokoju z widokiem na dwór!
    const winW = 3.2;
    const pillarW = (roomW - winW * 2) / 3;
    addWallBox(rx - roomW / 2 + pillarW / 2, y + 1.05, ROOM_Z_MAX, pillarW, 1.75, 0.22, wallMat);
    addWallBox(rx, y + 1.05, ROOM_Z_MAX, pillarW, 1.75, 0.22, wallMat);
    addWallBox(rx + roomW / 2 - pillarW / 2, y + 1.05, ROOM_Z_MAX, pillarW, 1.75, 0.22, wallMat);

    const winLX = rx - pillarW / 2 - winW / 2;
    const winRX = rx + pillarW / 2 + winW / 2;
    [winLX, winRX].forEach((wx) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(winW, 1.72, 0.06), winMat);
      glass.position.set(wx, y + 1.92, ROOM_Z_MAX);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.1, 0.08, 0.34), frameMat);
      sill.position.set(wx, y + 1.05, ROOM_Z_MAX);
      scene.add(glass, sill);
    });
  }

  function buildRoom3D(room, floorData, y, wallMat, ceilingMat, thresholdMat) {
    const rx = room.x;
    const roomW = room.width || 11.1;
    const roomD = ROOM_Z_MAX - ROOM_Z_MIN;
    const cz = ROOM_Z_MIN + roomD / 2;

    const floorColors = {
      director: 0x4c1d2b, legal: 0x36274d, audit: 0x4a2c1a,
      plotter: 0x3d331b, cad: 0x22364d, roads: 0x1d4036,
      finance: 0x1c3d2d, tenders: 0x2e304d, projects: 0x1e3652,
      itbase: 0x1e3a66, server: 0x0f2d38, hr: 0x36284d,
      reception: 0x42244d, smoking: 0x26344a, office: 0x36312f
    };

    const rFloor = new THREE.Mesh(
      new THREE.BoxGeometry(roomW, 0.16, roomD),
      new THREE.MeshLambertMaterial({ color: floorColors[room.theme] || 0x263248 })
    );
    rFloor.position.set(rx, y - 0.08, cz);
    scene.add(rFloor);

    const thresh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.1), thresholdMat);
    thresh.position.set(rx, y - 0.08, 2.2);
    scene.add(thresh);

    const rCeil = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.12, roomD), ceilingMat);
    rCeil.position.set(rx, y + FLOOR_H - 0.28, cz);
    scene.add(rCeil);

    [cz - 1.5, cz + 1.8].forEach((lz) => {
      const rLamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.0), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      rLamp.position.set(rx, y + FLOOR_H - 0.36, lz);
      scene.add(rLamp);
    });

    // Tylna ściana z oknami (Serwerownia 102 bez okien ze względów bezpieczeństwa!)
    buildRoomBackWallWithWindows(rx, y, roomW, wallMat, room.theme !== "server");

    addWallBox(rx - roomW / 2, y, cz, 0.22, WALL_H, roomD, wallMat);
    addWallBox(rx + roomW / 2, y, cz, 0.22, WALL_H, roomD, wallMat);

    // Drzwi biurowe mniejsze, zgrabne (1.55m x 2.35m)
    const doorW = 1.65;
    const doorH = 2.35;
    const segW = (roomW - doorW) / 2;
    addWallBox(rx - roomW / 2 + segW / 2, y, 2.2, segW, WALL_H, 0.2, wallMat);
    addWallBox(rx + roomW / 2 - segW / 2, y, 2.2, segW, WALL_H, 0.2, wallMat);
    addWallBox(rx, y + doorH, 2.2, doorW, WALL_H - doorH, 0.2, wallMat);

    buildSwingingDoor(room.id, rx, y, 2.2, 1.55, doorH, 0x78350f, false, false, false);

    const signTex = makeSignTexture(`${room.short}`, "#0b1120", "#f8fafc", floorData.color);
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ map: signTex }));
    signMesh.position.set(rx, y + 3.05, 2.07);
    signMesh.rotation.y = Math.PI;
    scene.add(signMesh);

    populateRoomFurnitureAndNPCs(room, rx, y, cz, floorData.level);

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    beacon.position.set(rx, y + 2.55, 1.75);
    beacon.visible = false;
    scene.add(beacon);
    ticketBeacons[room.id] = beacon;

    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.75, 4), arrowMat);
    arrow.rotation.x = Math.PI;
    arrow.position.set(rx, y + 3.25, 1.75);
    arrow.userData.baseY = y + 3.25;
    arrow.visible = false;
    scene.add(arrow);
    goldArrows[room.id] = arrow;

    const fxGroup = new THREE.Group();
    fxGroup.position.set(rx, y + 1.4, cz);
    fxGroup.visible = false;
    const gear = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.09, 6, 8),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    fxGroup.add(gear);
    const sparks = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.1, 0.1),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0x38bdf8 })
      );
      fxGroup.add(sp);
      sparks.push(sp);
    }
    scene.add(fxGroup);
    repairFx[room.id] = { group: fxGroup, gear, sparks };
  }

  function addDeskAndPC(roomId, floor, x, y, z, deskColor = 0x78350f, registerScreen = false) {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 1.0), new THREE.MeshLambertMaterial({ color: deskColor }));
    desk.position.set(x, y + 0.78, z);
    scene.add(desk);
    addCollider(floor, x, z, 2.0, 1.0);

    const legGeo = new THREE.BoxGeometry(0.1, 0.78, 0.85);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(x - 0.88, y + 0.39, z);
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(x + 0.88, y + 0.39, z);
    scene.add(legL, legR);

    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.56, 0.08), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    mon.position.set(x, y + 1.15, z + 0.2);
    const normalTex = makeMonitorTexture("normal");
    const workTex = makeMonitorTexture("excel");
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.46), new THREE.MeshBasicMaterial({ map: normalTex }));
    screen.position.set(x, y + 1.15, z + 0.15);
    screen.rotation.y = Math.PI;
    scene.add(mon, screen);

    if (registerScreen) {
      roomScreens[roomId] = { mesh: screen, normalTex, workTex };
    }

    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    chair.position.set(x, y + 0.225, z - 0.75);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.1), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    chairBack.position.set(x, y + 0.7, z - 1.0);
    scene.add(chair, chairBack);
  }

  function spawnRoomNPC(roomId, name, shirt, hair, skin, x, y, z, standX, standZ, options = {}) {
    const npc = createCharacterMesh({ id: "npc", shirt, hair, skin });
    npc.group.position.set(x, y, z);
    npc.group.rotation.y = options.rotY !== undefined ? options.rotY : 0;
    const lbl = makeNameSprite(name, "#94a3b8");
    lbl.position.set(0, 2.35, 0);
    npc.group.add(lbl);
    scene.add(npc.group);
    npcList.push({
      ...npc,
      roomId,
      isPrimaryWorker: !!options.isPrimaryWorker,
      isSeatedNPC: options.seated !== false,
      seatRotY: options.rotY !== undefined ? options.rotY : 0,
      seatX: x,
      seatZ: z,
      standX,
      standZ,
      y,
      curX: x,
      curZ: z
    });
  }

  function populateRoomFurnitureAndNPCs(room, rx, y, cz, floor) {
    const id = room.id;
    if (room.theme === "server") {
      const rackBody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.8, 1.3), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
      rackBody.position.set(rx - 3.2, y + 1.4, cz + 1.6);
      scene.add(rackBody);
      addCollider(floor, rx - 3.2, cz + 1.6, 1.5, 1.5);

      const rackDoorPivot = new THREE.Group();
      rackDoorPivot.position.set(rx - 3.85, y, cz + 0.92);
      const rackDoor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.7, 0.08), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      rackDoor.position.set(0.65, 1.4, 0);
      rackDoorPivot.add(rackDoor);
      scene.add(rackDoorPivot);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 0.9), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
      blade.position.set(rx - 3.2, y + 1.45, cz + 1.4);
      scene.add(blade);
      serverAnim = { doorPivot: rackDoorPivot, blade, baseZ: cz + 1.4 };

      [-1.2, 1.2, 3.2].forEach((ox, idx) => {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.8, 1.3), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
        rack.position.set(rx + ox, y + 1.4, cz + 1.6);
        scene.add(rack);
        addCollider(floor, rx + ox, cz + 1.6, 1.5, 1.5);
        const led = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.12, 0.06),
          new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x10b981 : 0x38bdf8 })
        );
        led.position.set(rx + ox, y + 2.1, cz + 0.94);
        scene.add(led);
        serverLeds.push(led);
      });
      const wallScr = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 0.1), new THREE.MeshBasicMaterial({ color: 0x064e3b }));
      wallScr.position.set(rx, y + 2.3, ROOM_Z_MAX - 0.2);
      scene.add(wallScr);

      taskStations[id] = { type: "server", heroX: rx - 3.2, heroZ: cz + 0.1, rotY: 0, camDx: 1.9, camDy: 1.85, camDz: -1.6, lookDx: 0, lookDy: 1.35, lookDz: 1.1 };
    } else if (room.theme === "plotter") {
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.1), new THREE.MeshLambertMaterial({ color: 0x334155 }));
      body.position.set(rx - 2.2, y + 1.25, cz + 1.5);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 0.8), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      stand.position.set(rx - 2.2, y + 0.42, cz + 1.5);
      const paper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.9), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      paper.position.set(rx - 2.2, y + 1.15, cz + 0.75);
      scene.add(body, stand, paper);
      addCollider(floor, rx - 2.2, cz + 1.5, 3.5, 1.2);
      plotterAnim = { paper, baseZ: cz + 0.75 };

      addDeskAndPC(id, floor, rx + 2.6, y, cz + 0.8, 0x78350f, true);
      addDeskAndPC(id, floor, rx + 2.6, y, cz - 1.6, 0x78350f, false);
      spawnRoomNPC(id, "Geodeta Piotr", "#0284c7", "#451a03", "#fbd3b6", rx + 2.6, y, cz - 0.02, rx + 4.1, cz - 0.3, { isPrimaryWorker: false });
      spawnRoomNPC(id, "Inż. Kasia", "#c026d3", "#fde047", "#fde2cc", rx + 2.6, y, cz - 2.42, rx + 4.1, cz - 2.2, { isPrimaryWorker: false });

      taskStations[id] = { type: "plotter", heroX: rx - 2.2, heroZ: cz + 0.15, rotY: 0, camDx: 1.9, camDy: 1.9, camDz: -1.6, lookDx: 0, lookDy: 1.25, lookDz: 1.0 };
    } else if (room.theme === "director") {
      addDeskAndPC(id, floor, rx, y, cz + 1.4, 0x451a03, true);
      const conf = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.78, 1.6), new THREE.MeshLambertMaterial({ color: 0x78350f }));
      conf.position.set(rx - 3.2, y + 0.39, cz - 0.6);
      scene.add(conf);
      addCollider(floor, rx - 3.2, cz - 0.6, 3.7, 1.7);

      spawnRoomNPC(id, "Dyrektor", "#1e293b", "#64748b", "#f5cba7", rx, y, cz + 0.58, rx + 2.0, cz + 0.2, { isPrimaryWorker: true });
      spawnRoomNPC(id, "Audytor IOD", "#334155", "#1e293b", "#fbd3b6", rx - 3.2, y, cz - 1.75, rx - 4.4, cz - 1.7, { isPrimaryWorker: false });

      taskStations[id] = { type: "pc", heroX: rx, heroZ: cz + 0.58, rotY: 0, camDx: 1.6, camDy: 1.9, camDz: -1.7, lookDx: 0, lookDy: 1.15, lookDz: 0.9 };
    } else if (room.theme === "reception") {
      // DUŻA RECEPCJA (x = -6, z = 6.85)
      const counter = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 1.3), new THREE.MeshLambertMaterial({ color: 0x6b21a8 }));
      counter.position.set(rx, y + 0.575, cz);
      scene.add(counter);
      addCollider(floor, rx, cz, 7.3, 1.35);

      const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 1.0), new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
      sofa1.position.set(rx - 7.5, y + 0.225, cz + 0.6);
      const sofa1Back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.16), new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
      sofa1Back.position.set(rx - 7.5, y + 0.65, cz + 1.05);
      const sofa2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 1.0), new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
      sofa2.position.set(rx + 7.5, y + 0.225, cz + 0.6);
      const sofa2Back = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.16), new THREE.MeshLambertMaterial({ color: 0x1e3a8a }));
      sofa2Back.position.set(rx + 7.5, y + 0.65, cz + 1.05);
      scene.add(sofa1, sofa1Back, sofa2, sofa2Back);
      addCollider(floor, rx - 7.5, cz + 0.6, 3.1, 1.1);
      addCollider(floor, rx + 7.5, cz + 0.6, 3.1, 1.1);

      // Kinga stoi/siedzi za ladą skierowana PRZODEM do wejścia (-Z, rotY = Math.PI)!
      spawnRoomNPC(id, "Kinga", "#ec4899", "#fde047", "#fbd3b6", rx, y, cz + 1.15, rx + 1.8, cz + 1.15, { isPrimaryWorker: true, rotY: Math.PI });
      // Ochroniarz stoi wyprostowany przy stanowisku!
      spawnRoomNPC(id, "Ochrona", "#0f172a", "#334155", "#f5cba7", rx - 4.4, y, cz - 1.1, rx - 4.4, cz - 1.1, { seated: false, rotY: Math.PI });
      // Petent Jan siedzi przodem na sofie (-Z)!
      spawnRoomNPC(id, "Petent Jan", "#65a30d", "#78350f", "#fde2cc", rx - 7.5, y, cz + 0.55, rx - 7.5, cz + 0.55, { seated: true, rotY: Math.PI });

      taskStations[id] = { type: "pc", heroX: rx - 1.4, heroZ: cz - 1.1, rotY: 0, camDx: 1.8, camDy: 1.9, camDz: -1.7, lookDx: 0, lookDy: 1.2, lookDz: 1.0 };
    } else {
      addDeskAndPC(id, floor, rx - 2.6, y, cz + 1.2, 0x78350f, true);
      addDeskAndPC(id, floor, rx + 2.6, y, cz + 1.2, 0x78350f, false);
      addDeskAndPC(id, floor, rx + 2.6, y, cz - 1.6, 0x78350f, false);

      const npcsByTheme = {
        finance: [["Pani Basia", "#db2777", "#fde047"], ["Księgowa Ewa", "#be185d", "#451a03"], ["Księgowy Jan", "#9d174d", "#1e293b"]],
        tenders: [["Pan Tomek", "#6366f1", "#1e293b"], ["Spec. Anna", "#4f46e5", "#78350f"], ["Kier. Piotr", "#3730a3", "#64748b"]],
        projects: [["Koord. Ola", "#0891b2", "#92400e"], ["Analityk Jan", "#0e7490", "#334155"], ["Asyst. Maja", "#06b6d4", "#fde047"]],
        hr: [["Kadrowa Zofia", "#9333ea", "#451a03"], ["Spec. Marek", "#7e22ce", "#1e293b"], ["Płace Kasia", "#a855f7", "#fde047"]],
        roads: [["Drogowiec Adam", "#ea580c", "#78350f"], ["Prawnik Beata", "#1e293b", "#fde047"], ["Inspektor Lew", "#c2410c", "#451a03"]],
        office: [["Pani Halina", "#65a30d", "#92400e"], ["Kurier Bartek", "#4d7c0f", "#1e293b"], ["Sekr. Anna", "#84cc16", "#451a03"]]
      };
      const trio = npcsByTheme[room.theme];
      if (trio) {
        spawnRoomNPC(id, trio[0][0], trio[0][1], trio[0][2], "#fbd3b6", rx - 2.6, y, cz + 0.38, rx - 4.2, cz - 0.2, { isPrimaryWorker: true });
        spawnRoomNPC(id, trio[1][0], trio[1][1], trio[1][2], "#f5cba7", rx + 2.6, y, cz + 0.38, rx + 4.1, cz - 0.2, { isPrimaryWorker: false });
        spawnRoomNPC(id, trio[2][0], trio[2][1], trio[2][2], "#fde2cc", rx + 2.6, y, cz - 2.42, rx + 4.1, cz - 2.2, { isPrimaryWorker: false });
      }

      taskStations[id] = { type: "pc", heroX: rx - 2.6, heroZ: cz + 0.38, rotY: 0, camDx: 1.6, camDy: 1.9, camDz: -1.7, lookDx: 0, lookDy: 1.1, lookDz: 0.85 };
    }
  }

  // --------------------------------------------------------------------------
  // OTOCZENIE ZEWNĘTRZNE (UL. KOLEJOWA, SĄSIEDNIE BIUROWCE, AUTA, DRZEWA)
  // --------------------------------------------------------------------------
  function buildExteriorEnvironment3D() {
    const facadeMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
    const bandMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const windowMat = new THREE.MeshPhongMaterial({ color: 0x1d4ed8, shininess: 100, opacity: 0.78, transparent: true });

    for (let fl = 0; fl < 7; fl++) {
      const y = fl * FLOOR_H;
      const band = new THREE.Mesh(new THREE.BoxGeometry(43.8, 0.55, 0.16), bandMat);
      band.position.set(3.25, y + FLOOR_H - 0.15, -2.54);
      scene.add(band);

      if (fl > 0) {
        [-13.5, -6.5, 6.5, 13.5, 21.5].forEach((wx) => {
          const win = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.1, 0.12), windowMat);
          win.position.set(wx, y + 1.85, -2.52);
          scene.add(win);
        });
      }
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(44.2, 0.4, 14.8), bandMat);
    roof.position.set(3.25, 7 * FLOOR_H + 0.05, 4.3);
    scene.add(roof);

    const leftExt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7 * FLOOR_H, 14.4), facadeMat);
    leftExt.position.set(-18.68, 3.5 * FLOOR_H, 4.4);
    const rightExt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7 * FLOOR_H, 6.4), facadeMat);
    rightExt.position.set(25.18, 3.5 * FLOOR_H, 0.4);
    scene.add(leftExt, rightExt);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.12, 2.4),
      new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
    );
    canopy.position.set(-6.0, 3.0, -3.6);
    scene.add(canopy);

    const mzdwSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.3),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("MZDW CENTRALA • UL. KOLEJOWA 5/7", "#0f172a", "#f8fafc", "#38bdf8", 23) })
    );
    mzdwSign.position.set(-6.0, 4.2, -2.65);
    mzdwSign.rotation.y = Math.PI;
    scene.add(mzdwSign);

    // Rozległy teren trawiasty wokół całego kompleksu (widoczny też z okien pokoi!)
    const ground = new THREE.Mesh(new THREE.BoxGeometry(180, 0.2, 140), new THREE.MeshLambertMaterial({ color: 0x166534 }));
    ground.position.set(0, -0.15, 10);
    scene.add(ground);

    // Dziedziniec przed wejściem
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(58, 0.2, 22), new THREE.MeshLambertMaterial({ color: 0x64748b }));
    plaza.position.set(2, -0.06, -13.4);
    scene.add(plaza);

    // Ulica Kolejowa z pasami!
    const road = new THREE.Mesh(new THREE.BoxGeometry(160, 0.22, 8.5), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    road.position.set(0, -0.05, -28.0);
    scene.add(road);
    for (let dx = -60; dx <= 60; dx += 8) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.24, 0.35), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      stripe.position.set(dx, -0.04, -28.0);
      scene.add(stripe);
    }

    // Sąsiednie biurowce Airtech Business Park (z przodu po drugiej stronie ulicy i z tyłu za oknami!)
    const bgBldgMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    [
      [-32, -46, 22, 18, 12], [8, -48, 28, 22, 12], [44, -44, 20, 15, 12],
      [-28, 32, 24, 20, 12], [12, 34, 28, 24, 12], [46, 30, 20, 16, 12]
    ].forEach(([bx, bz, bw, bh, bd]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bgBldgMat);
      b.position.set(bx, bh / 2, bz);
      scene.add(b);
    });

    // Zaparkowane auta na parkingu
    [[-16, -18, 0xef4444], [-11, -18, 0x3b82f6], [14, -18, 0x10b981], [19, -18, 0xe2e8f0]].forEach(([cx, cz, col]) => {
      const car = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 4.2), new THREE.MeshLambertMaterial({ color: col }));
      car.position.set(cx, 0.45, cz);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 2.2), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      cabin.position.set(cx, 1.15, cz);
      scene.add(car, cabin);
      addCollider(0, cx, cz, 2.3, 4.4);
    });

    // PALARNIA NA ZEWNĄTRZ (x = 6.5, z = -6.5) z koliderami na ławkę i kosz!
    const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 3.4), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    shelterRoof.position.set(6.5, 2.75, -6.5);
    scene.add(shelterRoof);
    [[4.2, -5.0], [8.8, -5.0], [4.2, -8.0], [8.8, -8.0]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 0.14), new THREE.MeshLambertMaterial({ color: 0x475569 }));
      post.position.set(px, 1.375, pz);
      scene.add(post);
    });
    const palSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.65),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("🚬 PALARNIA MZDW", "#0f172a", "#fde68a", "#f59e0b", 30) })
    );
    palSign.position.set(6.5, 3.15, -6.5);
    palSign.rotation.y = Math.PI;
    scene.add(palSign);
    addBench3D(6.5, 0, -7.2);
    const ashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.95, 12), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    ashBin.position.set(8.3, 0.475, -6.2);
    scene.add(ashBin);
    addCollider(0, 8.3, -6.2, 0.6, 0.6);

    // Drzewa z przodu ORAZ za budynkiem (widoczne z okien pokoi!)
    [
      [-14, -7], [-19, -12], [-13, -17], [11, -9], [16, -13], [21, -9], [12, -18],
      [-15, 16], [-5, 18], [5, 16], [15, 19], [-24, 10], [28, 12]
    ].forEach(([tx, tz]) => addTree3D(tx, 0, tz));

    addBench3D(-10.5, 0, -5.2);

    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.8), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    rack.position.set(-1.5, 0.28, -5.5);
    scene.add(rack);
    addCollider(0, -1.5, -5.5, 2.7, 0.9);

    [-9.5, -2.5, 7.5].forEach((lx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 8), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      pole.position.set(lx, 2.1, -10.5);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      head.position.set(lx, 4.3, -10.5);
      scene.add(pole, head);
    });
  }

  function addTree3D(x, y, z) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8), new THREE.MeshLambertMaterial({ color: 0x78350f }));
    trunk.position.set(x, y + 1.2, z);
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 10), new THREE.MeshLambertMaterial({ color: 0x166534 }));
    c1.position.set(x, y + 3.0, z);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), new THREE.MeshLambertMaterial({ color: 0x15803d }));
    c2.position.set(x + 0.5, y + 3.8, z - 0.3);
    scene.add(trunk, c1, c2);
    addCollider(0, x, z, 0.9, 0.9);
  }

  function addBench3D(x, y, z) {
    const wood = new THREE.MeshLambertMaterial({ color: 0x92400e });
    const metal = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.65), wood);
    seat.position.set(x, y + 0.48, z);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.1), wood);
    back.position.set(x, y + 0.78, z - 0.28); // Oparcie z tyłu ławki
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.6), metal);
    legL.position.set(x - 0.9, y + 0.24, z);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.6), metal);
    legR.position.set(x + 0.9, y + 0.24, z);
    scene.add(seat, back, legL, legR);
    addCollider(0, x, z, 2.3, 0.8);
  }

  // --------------------------------------------------------------------------
  // POSTACIE Z ANATOMICZNYMI BIODRAMI I KOLANAMI (BRAK PRZENIKANIA PRZEZ KRZESŁA!)
  // --------------------------------------------------------------------------
  function createCharacterMesh(heroDef) {
    const group = new THREE.Group();
    const id = heroDef.id;
    const heightScale = id === "maciek2" ? 1.18 : 1.0;
    const widthScale = id === "jacek" ? 1.32 : id === "maciek2" ? 0.92 : 1.0;

    const body = new THREE.Group();
    body.scale.set(widthScale, heightScale, widthScale);

    const legMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    // Przeguby bioder na y = 0.78 + uda + kolana + łydki
    function makeLeg(xOff) {
      const hip = new THREE.Group();
      hip.position.set(xOff, 0.78, 0);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.24), legMat);
      thigh.position.set(0, -0.21, 0);
      const knee = new THREE.Group();
      knee.position.set(0, -0.40, 0);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.40, 0.22), legMat);
      shin.position.set(0, -0.19, 0);
      knee.add(shin);
      hip.add(thigh, knee);
      return { hip, knee };
    }

    const legL = makeLeg(-0.16);
    const legR = makeLeg(0.16);
    body.add(legL.hip, legR.hip);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 0.38), new THREE.MeshLambertMaterial({ color: heroDef.shirt }));
    torso.position.set(0, 1.18, 0);
    body.add(torso);

    if (id === "daniel" || id === "jacek") {
      const belly = new THREE.Mesh(
        new THREE.SphereGeometry(id === "jacek" ? 0.33 : 0.26, 12, 10),
        new THREE.MeshLambertMaterial({ color: heroDef.shirt })
      );
      belly.scale.set(1.05, 0.95, 0.85);
      belly.position.set(0, 1.02, 0.16);
      body.add(belly);
    }

    const armGeo = new THREE.BoxGeometry(0.2, 0.72, 0.22);
    const armMat = new THREE.MeshLambertMaterial({ color: heroDef.shirt });
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.46, 1.18, 0);
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.46, 1.18, 0);
    body.add(leftArm, rightArm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), new THREE.MeshLambertMaterial({ color: heroDef.skin }));
    head.position.set(0, 1.88, 0);
    body.add(head);

    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.1, 0.1].forEach((ex) => {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), eyeWhiteMat);
      ew.position.set(ex, 1.92, 0.242);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.025), pupilMat);
      ep.position.set(ex, 1.92, 0.246);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      brow.position.set(ex, 1.99, 0.245);
      body.add(ew, ep, brow);
    });

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.05), new THREE.MeshLambertMaterial({ color: 0xe6b89c }));
    nose.position.set(0, 1.85, 0.255);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x7f1d1d }));
    mouth.position.set(0, 1.76, 0.245);
    body.add(nose, mouth);

    if (id === "daniel") {
      const glassMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const glL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), glassMat);
      glL.position.set(-0.1, 1.92, 0.255);
      const glR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), glassMat);
      glR.position.set(0.1, 1.92, 0.255);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), glassMat);
      bridge.position.set(0, 1.93, 0.255);
      body.add(glL, glR, bridge);
    }

    const hairMat = new THREE.MeshLambertMaterial({ color: heroDef.hair });
    if (id === "mirek") {
      const goatee = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.03), new THREE.MeshLambertMaterial({ color: 0x334155 }));
      goatee.position.set(0, 1.69, 0.245);
      body.add(goatee);
    } else if (id === "maciek") {
      const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), hairMat);
      hTop.position.set(0, 2.18, -0.02);
      const hQuiff = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22), hairMat);
      hQuiff.position.set(0, 2.22, 0.22);
      const hSideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.44), hairMat);
      hSideL.position.set(-0.26, 1.98, -0.04);
      const hSideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.44), hairMat);
      hSideR.position.set(0.26, 1.98, -0.04);
      body.add(hTop, hQuiff, hSideL, hSideR);
    } else if (id === "maciek2") {
      const hCap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.54), hairMat);
      hCap.position.set(0, 2.14, -0.02);
      const hBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.12), hairMat);
      hBack.position.set(0, 1.92, -0.26);
      const hairTie = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
      hairTie.position.set(0, 1.74, -0.30);
      const ponytail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.12), hairMat);
      ponytail.position.set(0, 1.38, -0.32);
      body.add(hCap, hBack, hairTie, ponytail);
    } else {
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.52), hairMat);
      hair.position.set(0, 2.14, 0);
      body.add(hair);
    }

    let swagExtras = null;
    if (id === "mirek") {
      const cigGroup = new THREE.Group();
      const cigStick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      cigStick.rotation.x = Math.PI / 2;
      cigStick.position.set(0.46, 0.92, 0.32);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      ember.position.set(0.46, 0.92, 0.46);
      cigGroup.add(cigStick, ember);

      const smokePuffs = [];
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.08 + i * 0.03, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 })
        );
        cigGroup.add(puff);
        smokePuffs.push(puff);
      }

      const swagShades = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.06), new THREE.MeshBasicMaterial({ color: 0x020617 }));
      swagShades.position.set(0, 1.92, 0.26);
      const goldChain = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      goldChain.rotation.x = Math.PI / 2.6;
      goldChain.position.set(0, 1.52, 0.16);

      cigGroup.visible = false;
      swagShades.visible = false;
      goldChain.visible = false;
      body.add(cigGroup, swagShades, goldChain);
      swagExtras = { cigGroup, smokePuffs, swagShades, goldChain };
    }

    group.add(body);
    return { group, body, leftLeg: legL.hip, rightLeg: legR.hip, leftKnee: legL.knee, rightKnee: legR.knee, leftArm, rightArm, heightScale, swagExtras };
  }

  function applySitPose(rig, yBase) {
    rig.group.position.y = yBase - 0.33; // Siedzi na siedzisku krzesła (y = 0.45)
    rig.leftLeg.rotation.x = -Math.PI / 2;
    rig.rightLeg.rotation.x = -Math.PI / 2;
    rig.leftKnee.rotation.x = Math.PI / 2;
    rig.rightKnee.rotation.x = Math.PI / 2;
  }

  function applyStandPose(rig, yBase) {
    rig.group.position.y = yBase;
    rig.leftKnee.rotation.x = 0;
    rig.rightKnee.rotation.x = 0;
  }

  function buildHeroes3D(data) {
    heroMeshes = {};
    data.HEROES.forEach((h) => {
      const rig = createCharacterMesh(h);
      const labelSprite = makeNameSprite(h.name, h.color);
      labelSprite.position.set(0, 2.65 * rig.heightScale, 0);
      rig.group.add(labelSprite);
      scene.add(rig.group);
      heroMeshes[h.id] = { ...rig, labelSprite, bubbleSprite: null, bubbleTimer: 0 };
    });
  }

  function showSpeech3D(heroId, text, duration = 3.5) {
    const hm = heroMeshes[heroId];
    if (!hm) return;
    if (hm.bubbleSprite) hm.group.remove(hm.bubbleSprite);
    const spr = makeBubbleSprite(text);
    spr.position.set(0, 3.25 * hm.heightScale, 0);
    hm.group.add(spr);
    hm.bubbleSprite = spr;
    hm.bubbleTimer = duration;
  }

  function triggerGTASwitch(hero) {
    camState.switching = true;
    camState.switchPhase = "up";
    camState.switchTimer = 0;

    const overlay = document.getElementById("gta-switch-overlay");
    const nameEl = document.getElementById("gta-switch-name");
    const roleEl = document.getElementById("gta-switch-role");
    if (overlay && nameEl && roleEl) {
      nameEl.textContent = hero.name.toUpperCase();
      nameEl.style.color = hero.color;
      roleEl.textContent = hero.title;
      overlay.classList.remove("hidden");
      overlay.style.animation = "none";
      overlay.offsetHeight;
      overlay.style.animation = "";
      setTimeout(() => overlay.classList.add("hidden"), 650);
    }
  }

  function getTaskStation(roomId) {
    return taskStations[roomId] || null;
  }

  function hitsObjectCollider(floor, nx, nz, pad = 0.22) {
    for (const c of colliders) {
      if (c.floor !== floor) continue;
      if (nx + pad > c.minX && nx - pad < c.maxX && nz + pad > c.minZ && nz - pad < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  function update(dt, state, timeSec) {
    if (!renderer || !scene || !camera) return;

    serverLeds.forEach((led, i) => {
      led.visible = Math.sin(timeSec * 5 + i * 1.7) > -0.3;
    });

    Object.keys(ticketBeacons).forEach((rid) => {
      const b = ticketBeacons[rid];
      const t = state.tickets.find((tk) => tk.roomId === rid);
      if (t) {
        b.visible = true;
        b.rotation.y += dt * 2.8;
        b.material.color.setHex(t.timeLeft / t.maxTime < 0.3 ? 0xef4444 : 0xf59e0b);
      } else {
        b.visible = false;
      }
    });

    Object.keys(goldArrows).forEach((rid) => {
      const arr = goldArrows[rid];
      const show = state.kingaVisionTimer > 0 && state.kingaVisionRooms && state.kingaVisionRooms.includes(rid);
      arr.visible = show;
      if (show) {
        arr.rotation.y += dt * 3.5;
        arr.position.y = arr.userData.baseY + Math.sin(timeSec * 6) * 0.18;
      }
    });

    // Spokojna, płynna animacja drzwi — blokuje kierunek otwarcia i trzyma drzwi przy przejściu przez próg!
    Object.keys(roomDoors).forEach((rid) => {
      const door = roomDoors[rid];
      if (door.locked) {
        door.pivot.rotation.y = 0;
        return;
      }
      let nearest = null;
      let bestDist = 999;
      state.heroes.forEach((h) => {
        if (Math.abs(h.y3d - door.y) < 1.5) {
          const d = Math.hypot(h.x3d - door.x, h.z3d - door.z);
          if (d < bestDist) { bestDist = d; nearest = h; }
        }
      });

      const openRadius = door.isOpen ? 3.2 : 2.1;
      if (nearest && bestDist < openRadius) {
        if (!door.isOpen) {
          // Zapisz kierunek otwarcia TYLKO raz przy otwieraniu, żeby drzwi nie przeskakiwały na progu!
          if (door.rotatedY) door.swingSign = nearest.x3d < door.x ? 1 : -1;
          else door.swingSign = nearest.z3d < door.z ? -1 : 1;
        }
        door.isOpen = true;
        door.holdTimer = 0.7;
      } else if (door.holdTimer > 0) {
        door.holdTimer -= dt;
      } else {
        door.isOpen = false;
      }

      const targetAngle = door.isOpen ? door.swingSign * Math.PI * 0.48 : 0;
      door.openAngle += (targetAngle - door.openAngle) * Math.min(1, dt * 3.0);
      door.pivot.rotation.y = door.openAngle;
    });

    // Pulsowanie lamp alarmowych na korytarzu przy awarii Serwerowni!
    const srvAlert = state.crisisActive || state.tickets.some((t) => t.category === "server");
    const lampCol = srvAlert && Math.sin(timeSec * 6) > 0.2 ? 0xfca5a5 : 0xf8fafc;
    corridorLamps.forEach((l) => l.material.color.setHex(lampCol));

    // Obracanie znajdziek na korytarzach
    collectibles.forEach((c) => {
      if (!c.collected) {
        c.mesh.visible = true;
        c.mesh.rotation.y += dt * 2.4;
        c.mesh.position.y = c.floor * FLOOR_H + 0.9 + Math.sin(timeSec * 3.2 + c.x) * 0.14;
      } else {
        c.mesh.visible = false;
      }
    });

    Object.keys(elevatorDoors).forEach((flKey) => {
      const fl = Number(flKey);
      const ed = elevatorDoors[flKey];
      const cabHere = Math.abs(state.elevator.floor - fl) < 0.08;
      const shouldOpen = !ed.locked && cabHere && !state.elevator.doorsClosed;
      const target = shouldOpen ? 1 : 0;
      ed.openAmt += (target - ed.openAmt) * Math.min(1, dt * 6);
      ed.left.position.x = -0.69 - ed.openAmt * 1.15;
      ed.right.position.x = 0.69 + ed.openAmt * 1.15;
    });

    const srvWorking = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === "f1_serwerownia");
    if (serverAnim.doorPivot && serverAnim.blade) {
      const tgtAngle = srvWorking ? -Math.PI * 0.55 : 0;
      serverAnim.doorPivot.rotation.y += (tgtAngle - serverAnim.doorPivot.rotation.y) * Math.min(1, dt * 5);
      const tgtZ = srvWorking ? serverAnim.baseZ - 0.65 + Math.sin(timeSec * 5) * 0.14 : serverAnim.baseZ;
      serverAnim.blade.position.z += (tgtZ - serverAnim.blade.position.z) * Math.min(1, dt * 5);
    }

    const plotWorking = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === "f5_ploter");
    if (plotterAnim.paper) {
      plotterAnim.paper.position.z = plotWorking
        ? plotterAnim.baseZ - 0.35 + Math.sin(timeSec * 8) * 0.25
        : plotterAnim.baseZ;
    }

    Object.keys(roomScreens).forEach((rid) => {
      const scr = roomScreens[rid];
      const workingHere = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      const desiredMap = workingHere ? scr.workTex : scr.normalTex;
      if (scr.mesh.material.map !== desiredMap) {
        scr.mesh.material.map = desiredMap;
        scr.mesh.material.needsUpdate = true;
      }
    });

    Object.keys(repairFx).forEach((rid) => {
      const fx = repairFx[rid];
      const someoneWorking = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      fx.group.visible = someoneWorking;
      if (someoneWorking) {
        fx.gear.rotation.z += dt * 6;
        fx.gear.rotation.y += dt * 2;
        fx.sparks.forEach((sp, idx) => {
          const ang = timeSec * 7 + idx * 1.1;
          const r = 0.55 + Math.sin(timeSec * 12 + idx) * 0.25;
          sp.position.set(Math.cos(ang) * r, Math.sin(ang * 1.3) * 0.45, Math.sin(ang) * r);
        });
      }
    });

    if (elevatorCabMesh) {
      elevatorCabMesh.position.y = state.elevator.floor * FLOOR_H;
    }

    npcList.forEach((npc, idx) => {
      const heroNearSeat = state.heroes.some((h) => {
        if (h.floor !== Math.round(npc.y / FLOOR_H)) return false;
        if (h.aiPhase === "working" && h.roomId === npc.roomId) return true;
        return Math.hypot(h.x3d - npc.seatX, h.z3d - npc.seatZ) < 1.25;
      });
      const roomBusy = npc.isPrimaryWorker && heroNearSeat;
      const tgtX = roomBusy ? npc.standX : npc.seatX;
      const tgtZ = roomBusy ? npc.standZ : npc.seatZ;
      npc.curX += (tgtX - npc.curX) * Math.min(1, dt * 5);
      npc.curZ += (tgtZ - npc.curZ) * Math.min(1, dt * 5);
      npc.group.position.x = npc.curX;
      npc.group.position.z = npc.curZ;

      if (roomBusy || !npc.isSeatedNPC) {
        applyStandPose(npc, npc.y);
        npc.leftLeg.rotation.x = 0;
        npc.rightLeg.rotation.x = 0;
        npc.leftArm.rotation.x = 0;
        npc.rightArm.rotation.x = 0;
        npc.group.rotation.y = roomBusy ? Math.atan2(npc.seatX - npc.curX, npc.seatZ - npc.curZ) : npc.seatRotY;
      } else {
        applySitPose(npc, npc.y);
        npc.leftArm.rotation.x = -0.8 + Math.sin(timeSec * 4 + idx) * 0.1;
        npc.rightArm.rotation.x = -0.8 - Math.sin(timeSec * 4 + idx) * 0.1;
        npc.group.rotation.y = npc.seatRotY;
      }
    });

    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    const mirekHero = state.heroes.find((x) => x.id === "mirek");
    const mirekSwagCam = mirekHero && mirekHero.isSmoking && state.selectedHeroId === "mirek";
    const taskCamActive = activeHero && activeHero.aiPhase === "working" && !camState.switching;

    state.heroes.forEach((h) => {
      const hm = heroMeshes[h.id];
      if (!hm) return;
      hm.group.position.set(h.x3d, h.y3d, h.z3d);
      hm.group.rotation.y = h.rotY || 0;
      hm.group.visible = camState.switching || h.id !== state.selectedHeroId || (h.id === "mirek" && h.isSmoking) || (h.id === state.selectedHeroId && h.aiPhase === "working");

      if (hm.bubbleTimer > 0) {
        hm.bubbleTimer -= dt;
        if (hm.bubbleTimer <= 0 && hm.bubbleSprite) {
          hm.group.remove(hm.bubbleSprite);
          hm.bubbleSprite = null;
        }
      }

      if (h.id === "mirek" && hm.swagExtras) {
        const sx = hm.swagExtras;
        sx.cigGroup.visible = !!h.isSmoking;
        sx.swagShades.visible = !!h.isSmoking;
        sx.goldChain.visible = !!h.isSmoking;
        if (h.isSmoking) {
          applyStandPose(hm, h.y3d);
          sx.smokePuffs.forEach((puff, pi) => {
            const age = (timeSec * 0.9 + pi * 0.25) % 1;
            puff.position.set(0.46 + Math.sin(timeSec * 3 + pi) * 0.08, 1.05 + age * 1.3, 0.46);
            puff.scale.setScalar(0.6 + age * 1.4);
          });
          hm.body.rotation.z = Math.sin(timeSec * 5.5) * 0.12;
          hm.leftArm.rotation.x = -1.1 + Math.sin(timeSec * 8) * 0.45;
          hm.leftArm.rotation.z = 0.35 + Math.cos(timeSec * 5.5) * 0.2;
          hm.rightArm.rotation.x = -1.2 + Math.cos(timeSec * 4) * 0.25;
          hm.leftLeg.rotation.x = Math.sin(timeSec * 5.5) * 0.28;
          hm.rightLeg.rotation.x = -Math.sin(timeSec * 5.5) * 0.28;
          return;
        } else {
          hm.body.rotation.z = 0;
          hm.leftArm.rotation.z = 0;
        }
      }

      if (h.aiPhase === "working") {
        const st = taskStations[h.roomId];
        if (st && st.type === "server") {
          applyStandPose(hm, h.y3d);
          const pull = Math.sin(timeSec * 5) * 0.25;
          hm.leftArm.rotation.x = -1.35 + pull;
          hm.rightArm.rotation.x = -1.35 + pull;
          hm.leftLeg.rotation.x = 0;
          hm.rightLeg.rotation.x = 0;
        } else if (st && st.type === "plotter") {
          applyStandPose(hm, h.y3d);
          const tug = Math.sin(timeSec * 8) * 0.35;
          hm.leftArm.rotation.x = -1.1 + tug;
          hm.rightArm.rotation.x = -1.1 - tug;
          hm.leftLeg.rotation.x = 0;
          hm.rightLeg.rotation.x = 0;
        } else {
          applySitPose(hm, h.y3d);
          hm.leftArm.rotation.x = -0.95 + Math.sin(timeSec * 18) * 0.22;
          hm.rightArm.rotation.x = -0.95 - Math.sin(timeSec * 18) * 0.22;
        }
      } else {
        applyStandPose(hm, h.y3d);
        if (h.isMoving) {
          const swing = Math.sin(timeSec * 12) * 0.55;
          hm.leftLeg.rotation.x = swing;
          hm.rightLeg.rotation.x = -swing;
          hm.leftArm.rotation.x = -swing * 0.8;
          hm.rightArm.rotation.x = swing * 0.8;
        } else {
          hm.leftLeg.rotation.x = 0;
          hm.rightLeg.rotation.x = 0;
          hm.leftArm.rotation.x = 0;
          hm.rightArm.rotation.x = 0;
        }
      }
    });

    if (activeHero) {
      if (mirekSwagCam && !camState.switching) {
        camState.swagOrbitAngle += dt * 0.55;
        const dist = 3.8;
        const target = new THREE.Vector3(activeHero.x3d, activeHero.y3d + 1.35, activeHero.z3d);
        const camP = new THREE.Vector3(
          activeHero.x3d + Math.sin(camState.swagOrbitAngle) * dist,
          activeHero.y3d + 1.75,
          activeHero.z3d - Math.cos(camState.swagOrbitAngle) * dist
        );
        camState.currentPos.lerp(camP, Math.min(1, dt * 6));
        camState.currentLook.lerp(target, Math.min(1, dt * 8));
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderer.render(scene, camera);
        return;
      }

      if (taskCamActive) {
        const st = taskStations[activeHero.roomId] || { camDx: 1.6, camDy: 1.9, camDz: -1.6, lookDx: 0, lookDy: 1.2, lookDz: 0.9 };
        const desiredPos = new THREE.Vector3(activeHero.x3d + st.camDx, activeHero.y3d + st.camDy, activeHero.z3d + st.camDz);
        const desiredLook = new THREE.Vector3(activeHero.x3d + st.lookDx, activeHero.y3d + st.lookDy, activeHero.z3d + st.lookDz);
        camState.currentPos.lerp(desiredPos, Math.min(1, dt * 7));
        camState.currentLook.lerp(desiredLook, Math.min(1, dt * 9));
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderer.render(scene, camera);
        return;
      }

      const eyeHeight = activeHero.id === "maciek2" ? 1.98 : 1.68;
      const eyePos = new THREE.Vector3(activeHero.x3d, activeHero.y3d + eyeHeight, activeHero.z3d);
      const lookDir = new THREE.Vector3(
        -Math.sin(camState.yaw) * Math.cos(camState.pitch),
        Math.sin(camState.pitch),
        Math.cos(camState.yaw) * Math.cos(camState.pitch)
      );
      const eyeLook = eyePos.clone().add(lookDir);

      if (camState.switching) {
        camState.switchTimer += dt;
        if (camState.switchPhase === "up") {
          const highPos = new THREE.Vector3(camState.currentPos.x, 38, -18);
          camState.currentPos.lerp(highPos, Math.min(1, dt * 8));
          if (camState.switchTimer > 0.22) {
            camState.switchPhase = "pan";
            camState.switchTimer = 0;
          }
        } else if (camState.switchPhase === "pan") {
          const panPos = new THREE.Vector3(eyePos.x, 38, -18);
          camState.currentPos.lerp(panPos, Math.min(1, dt * 9));
          camState.currentLook.lerp(eyePos, Math.min(1, dt * 9));
          if (camState.switchTimer > 0.25) {
            camState.switchPhase = "down";
            camState.switchTimer = 0;
          }
        } else {
          camState.currentPos.lerp(eyePos, Math.min(1, dt * 11));
          camState.currentLook.lerp(eyeLook, Math.min(1, dt * 11));
          if (camState.switchTimer > 0.25) {
            camState.switching = false;
          }
        }
      } else {
        camState.currentPos.copy(eyePos);
        camState.currentLook.copy(eyeLook);
      }

      camera.position.copy(camState.currentPos);
      camera.lookAt(camState.currentLook);
    }

    renderer.render(scene, camera);
  }

  function getCameraYaw() {
    return camState.yaw;
  }

  function buildCollectiblesAndCoffee3D() {
    // Ekspres do kawy w 101 Baza IT (x = -16.4, z = 10.2, floor = 1)
    const y1 = 1 * FLOOR_H;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    counter.position.set(-16.4, y1 + 0.45, 10.2);
    const machine = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.65, 0.55), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    machine.position.set(-16.4, y1 + 1.22, 10.2);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    led.position.set(-16.4, y1 + 1.35, 9.92);
    scene.add(counter, machine, led);
    addCollider(1, -16.4, 10.2, 1.2, 0.9);

    // 4 Znajdźki na korytarzach (USB / Zagubione wnioski)
    const spots = [
      { id: "c_usb1", floor: 1, x: 7.5, z: -1.4, type: "budget", label: "💾 Zgubiony Pendrive (+15 pkt Budżetu)", color: 0x38bdf8 },
      { id: "c_kri2", floor: 2, x: -7.5, z: -1.4, type: "audit", label: "📜 Dokument KRI na korytarzu (+6% Audytu)", color: 0x10b981 },
      { id: "c_usb5", floor: 5, x: 7.5, z: -1.4, type: "budget", label: "💼 Podpisany Wniosek (+20 pkt Budżetu)", color: 0xfbbf24 },
      { id: "c_ton0", floor: 0, x: -14.0, z: -1.4, type: "stress", label: "☕ Paczka kawy z dostawy (-6% Stresu)", color: 0xa855f7 }
    ];
    spots.forEach((s) => {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshBasicMaterial({ color: s.color })
      );
      m.position.set(s.x, s.floor * FLOOR_H + 0.9, s.z);
      scene.add(m);
      collectibles.push({ ...s, mesh: m, collected: false });
    });
  }

  function getNPCs() {
    return npcList;
  }

  function getCollectibles() {
    return collectibles;
  }

  return {
    init,
    update,
    triggerGTASwitch,
    showSpeech3D,
    getTaskStation,
    hitsObjectCollider,
    getNPCs,
    getCollectibles,
    getCameraYaw,
    FLOOR_H
  };
})();
