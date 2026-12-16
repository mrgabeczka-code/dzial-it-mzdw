// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Silnik 3D Budynek C (52m x 24m)
// Układ 1:1 z rzutami: -Z Tył, +Z Wejście Główne, -X Lewo (2 Windy), +X Prawo (Schody)
//   Parter (0): tylko 001 Hol Główny (Ochrona za ladą), Hol Wind + Schody, 004 Hol Tylny, Palarnia (Dwór)
//   Piętro 1: otwarta sala 104 (Kinga, stół w literę L, choinka!), 105 Dyrektor, 106 Kadry, 107 Audyt/IOD
//   Piętro 2: 201 Finanse, 202 Zamówienia, 203 Projekty
//   Piętra 3, 4, 6: ZABLOKOWANE (obce firmy)
//   Piętro 5: 501 Nasz pokój / Baza IT (+ ekspres), 520 Serwerownia, 502 Ploter Canon, 503 Drogi/Prawne
// ============================================================================

window.World3D = (function () {
  const FLOOR_H = 3.6;
  const SLAB_T = 0.14;
  const WALL_H = FLOOR_H - SLAB_T; // 3.46m (ściany nośne łączą się ze stropem bez szpar)
  const WALL_T = 0.22;
  const PLAYER_RADIUS = 0.36;
  const NUM_FLOORS = 7;
  const ACCESSIBLE_FLOORS = [0, 1, 2, 5];

  const COFFEE_POS = { floor: 5, x: -24.2, z: 10.6 };
  const KINGA_POS = { floor: 1, x: 2.45, z: -8.15 };

  let scene, camera, renderer, container;
  let elevators = [];
  let serverLeds = [];
  let ticketBeacons = {};
  let goldArrows = {};
  let roomDoors = {};
  let repairFx = {};
  let roomScreens = {};
  let taskStations = {};
  let serverAnim = { doorPivot: null, blade: null, baseZ: 0, fan: null };
  let plotterAnim = { paper: null, baseZ: 0, carriage: null, baseX: 0 };
  let npcList = [];
  let heroMeshes = {};
  let corridorLamps = [];
  let hangingLamps = [];
  let exteriorTrees = [];
  let xmasBaubles = [];
  let coffeeSteam = [];
  let collectibles = [];
  let xmasStar = null;

  let walkBoxesByFloor = [];
  let doorBridgesByFloor = [];
  let furnColsByFloor = [];
  let outdoorColliders = [];
  let wallRecords = [];
  let roomMetaByFloor = [];
  let dataRef = null;

  const camState = {
    yaw: 0, // 0 patrzy w -Z (wgłąb budynku), -PI/2 w +X (prawo), +PI/2 w -X (lewo)
    pitch: 0,
    swagOrbitAngle: 0.35,
    bobPhase: 0,
    bobAmp: 0,
    fov: 70,
    switching: false,
    switchPhase: "idle",
    switchTimer: 0,
    currentPos: new THREE.Vector3(0, 2, 9.5),
    currentLook: new THREE.Vector3(0, 1.5, 0),
    isDragging: false,
    lastX: 0,
    lastY: 0
  };

  function damp(cur, target, rate, dt) {
    return cur + (target - cur) * (1 - Math.exp(-rate * dt));
  }

  const texCache = {};
  function makeSignTexture(text, bg = "#0f172a", fg = "#f8fafc", border = "#38bdf8", fontPx = 28) {
    const k = `${text}|${bg}|${fg}|${border}|${fontPx}`;
    if (texCache[k]) return texCache[k];
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 120);
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontPx}px Segoe UI, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);
    const tex = new THREE.CanvasTexture(c);
    texCache[k] = tex;
    return tex;
  }

  function makeMonitorTexture(mode = "normal") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (mode === "excel") {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, 256, 160);
      ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, 256, 26);
      ctx.strokeStyle = "#cbd5e1";
      for (let x = 0; x < 256; x += 42) { ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x, 160); ctx.stroke(); }
      for (let y = 26; y < 160; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      ctx.fillStyle = "#22c55e"; ctx.fillRect(44, 50, 38, 18);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(128, 72, 38, 18);
    } else {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, 256, 160);
      ctx.fillStyle = "#1e3a8a"; ctx.fillRect(10, 10, 236, 24);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(18, 48, 100, 12);
      ctx.fillStyle = "#10b981"; ctx.fillRect(18, 70, 160, 10);
      ctx.fillStyle = "#64748b"; ctx.fillRect(18, 90, 190, 10);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeNameSprite(name, color) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 64;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(2, 6, 23, 0.86)";
    ctx.fillRect(16, 10, 224, 44);
    ctx.strokeStyle = color; ctx.lineWidth = 4;
    ctx.strokeRect(16, 10, 224, 44);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Segoe UI, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(name, 128, 32);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    spr.scale.set(2.0, 0.5, 1);
    return spr;
  }

  function makeBubbleSprite(text) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 110;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(12, 10, 488, 86);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 5;
    ctx.strokeRect(12, 10, 488, 86);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 23px Segoe UI, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text.slice(0, 62), 256, 53, 468);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthTest: false,
      depthWrite: false
    }));
    spr.renderOrder = 999;
    spr.scale.set(2.9, 0.62, 1);
    return spr;
  }

  const MAT = {};
  function initMaterials() {
    MAT.wallInt = new THREE.MeshLambertMaterial({ color: 0xcfd6df });      // stonowany jasnoszary (nie przepala się!)
    MAT.wallCore = new THREE.MeshLambertMaterial({ color: 0xbac4d0 });     // trzon
    MAT.wallAtrium = new THREE.MeshLambertMaterial({ color: 0x5c6673 });   // ciemne boki atrium
    MAT.wingExt = new THREE.MeshLambertMaterial({ color: 0xd6d5d2 });      // jasnoszary tynk skrzydeł
    MAT.crownExt = new THREE.MeshLambertMaterial({ color: 0x4b4e54 });     // ciemna korona P6
    MAT.darkTrim = new THREE.MeshLambertMaterial({ color: 0x26292e });
    MAT.baseboard = new THREE.MeshLambertMaterial({ color: 0x334155, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    MAT.floorCorr = new THREE.MeshLambertMaterial({ color: 0x4f5664 });
    MAT.floorOffice = new THREE.MeshLambertMaterial({ color: 0x5e6a7a });
    MAT.floorLobby = new THREE.MeshLambertMaterial({ color: 0x3c4048 });
    MAT.floorCarpet = new THREE.MeshLambertMaterial({ color: 0x22252b, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    MAT.floorCore = new THREE.MeshLambertMaterial({ color: 0x334155 });
    MAT.floorWC = new THREE.MeshLambertMaterial({ color: 0x7a8594 });
    MAT.glass = new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, shininess: 110, depthWrite: false });
    MAT.glassDark = new THREE.MeshPhongMaterial({ color: 0x243447, transparent: true, opacity: 0.56, shininess: 130, depthWrite: false });
    MAT.redLeather = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    MAT.deskBody = new THREE.MeshLambertMaterial({ color: 0xdde2e8 });     // stonowana lada recepcji/ochrony
    MAT.deskTop = new THREE.MeshLambertMaterial({ color: 0x64748b });      // kontrastowy blat
    MAT.whiteMat = new THREE.MeshLambertMaterial({ color: 0xe5e7eb, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    MAT.woodDesk = new THREE.MeshLambertMaterial({ color: 0x854d0e });
    MAT.steel = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  }

  function addBox(x, yBot, z, w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, yBot + h / 2, z);
    scene.add(m);
    return m;
  }

  function addSlab(floor, x1, x2, z1, z2, mat, yOffset = 0) {
    const w = x2 - x1;
    const d = z2 - z1;
    if (w <= 0.01 || d <= 0.01) return;
    const yTop = floor * FLOOR_H + yOffset;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, SLAB_T, d), mat);
    m.position.set((x1 + x2) / 2, yTop - SLAB_T / 2, (z1 + z2) / 2);
    scene.add(m);
  }

  function addSolidWallX(floor, zPos, x1, x2, mat = MAT.wallInt, fullH = false) {
    const len = x2 - x1;
    if (len <= 0.02) return;
    // Zawsze WALL_H (3.46m), bez coplanarności narożników i listew między ścianami X i Z!
    const h = WALL_H;
    addBox((x1 + x2) / 2, floor * FLOOR_H, zPos, len, h, WALL_T, mat);
    addBox((x1 + x2) / 2, floor * FLOOR_H, zPos, len + 0.04, 0.1, WALL_T + 0.044, MAT.baseboard);
    wallRecords.push({ floor, x1, z1: zPos, x2, z2: zPos });
  }

  function addSolidWallZ(floor, xPos, z1, z2, mat = MAT.wallInt, fullH = false) {
    const len = z2 - z1;
    if (len <= 0.02) return;
    const h = WALL_H;
    addBox(xPos, floor * FLOOR_H, (z1 + z2) / 2, WALL_T - 0.006, h, len, mat);
    addBox(xPos, floor * FLOOR_H, (z1 + z2) / 2, WALL_T + 0.048, 0.102, len + 0.04, MAT.baseboard);
    wallRecords.push({ floor, x1: xPos, z1, x2: xPos, z2 });
  }

  function addWindowWallX(floor, zPos, x1, x2, extMat, winCount, glassMat = MAT.glass, isCrown = false) {
    const total = x2 - x1;
    const y = floor * FLOOR_H;
    const sillH = isCrown ? 1.35 : 0.85;
    const winH = isCrown ? 1.25 : 2.05;
    const headH = WALL_H - sillH - winH;

    addBox((x1 + x2) / 2, y, zPos, total, sillH, WALL_T, extMat);
    addBox((x1 + x2) / 2, y + sillH + winH, zPos, total, headH, WALL_T, extMat);

    const winW = isCrown ? Math.min(1.15, (total * 0.48) / winCount) : Math.min(1.28, (total * 0.50) / winCount);
    const pillarW = (total - winW * winCount) / (winCount + 1);
    for (let i = 0; i <= winCount; i++) {
      const px = x1 + pillarW / 2 + i * (pillarW + winW);
      addBox(px, y + sillH, zPos, pillarW + 0.01, winH, WALL_T, extMat);
    }
    for (let i = 0; i < winCount; i++) {
      const wx = x1 + pillarW + winW / 2 + i * (pillarW + winW);
      addBox(wx, y + sillH, zPos, winW, winH, 0.05, glassMat);
      addBox(wx, y + sillH, zPos, winW + 0.06, 0.07, WALL_T + 0.05, MAT.darkTrim);
      addBox(wx, y + sillH + winH - 0.05, zPos, winW + 0.06, 0.06, WALL_T + 0.04, MAT.darkTrim);
      addBox(wx - winW / 2, y + sillH, zPos, 0.06, winH, WALL_T + 0.02, MAT.darkTrim);
      addBox(wx + winW / 2, y + sillH, zPos, 0.06, winH, WALL_T + 0.02, MAT.darkTrim);
    }
    wallRecords.push({ floor, x1, z1: zPos, x2, z2: zPos });
  }

  function addWindowWallZ(floor, xPos, z1, z2, extMat, winCount, glassMat = MAT.glass, isCrown = false) {
    const total = z2 - z1;
    const y = floor * FLOOR_H;
    const sillH = isCrown ? 1.35 : 0.85;
    const winH = isCrown ? 1.25 : 2.05;
    const headH = WALL_H - sillH - winH;

    addBox(xPos, y, (z1 + z2) / 2, WALL_T, sillH, total, extMat);
    addBox(xPos, y + sillH + winH, (z1 + z2) / 2, WALL_T, headH, total, extMat);

    const winW = isCrown ? Math.min(1.15, (total * 0.48) / winCount) : Math.min(1.28, (total * 0.50) / winCount);
    const pillarW = (total - winW * winCount) / (winCount + 1);
    for (let i = 0; i <= winCount; i++) {
      const pz = z1 + pillarW / 2 + i * (pillarW + winW);
      addBox(xPos, y + sillH, pz, WALL_T, winH, pillarW + 0.01, extMat);
    }
    for (let i = 0; i < winCount; i++) {
      const wz = z1 + pillarW + winW / 2 + i * (pillarW + winW);
      addBox(xPos, y + sillH, wz, 0.05, winH, winW, glassMat);
      addBox(xPos, y + sillH, wz, WALL_T + 0.05, 0.07, winW + 0.06, MAT.darkTrim);
      addBox(xPos, y + sillH + winH - 0.05, wz, WALL_T + 0.04, 0.06, winW + 0.06, MAT.darkTrim);
      addBox(xPos, y + sillH, wz - winW / 2, WALL_T + 0.02, winH, 0.06, MAT.darkTrim);
      addBox(xPos, y + sillH, wz + winW / 2, WALL_T + 0.02, winH, 0.06, MAT.darkTrim);
    }
    wallRecords.push({ floor, x1: xPos, z1, x2: xPos, z2 });
  }

  function addDoorWallX(doorId, floor, zPos, x1, x2, doorX, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosZ = true, locked = false, signColor = "#38bdf8") {
    const y = floor * FLOOR_H;
    const leftW = (doorX - openW / 2) - x1;
    const rightW = x2 - (doorX + openW / 2);
    if (leftW > 0.02) addSolidWallX(floor, zPos, x1, doorX - openW / 2, mat);
    if (rightW > 0.02) addSolidWallX(floor, zPos, doorX + openW / 2, x2, mat);
    addBox(doorX, y + doorH, zPos, openW, WALL_H - doorH, WALL_T, mat);

    addBox(doorX - openW / 2 + 0.04, y, zPos, 0.08, doorH, WALL_T + 0.04, MAT.darkTrim);
    addBox(doorX + openW / 2 - 0.04, y, zPos, 0.08, doorH, WALL_T + 0.04, MAT.darkTrim);
    addBox(doorX, y + doorH - 0.04, zPos, openW, 0.08, WALL_T + 0.04, MAT.darkTrim);

    const leafW = openW - 0.14;
    const pivot = new THREE.Group();
    pivot.position.set(doorX - leafW / 2, y, zPos);
    const leafMat = locked ? new THREE.MeshLambertMaterial({ color: 0x450a0a }) : (isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x7c4a1d }));
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.05, 0.06), leafMat);
    leaf.position.set(leafW / 2, (doorH - 0.05) / 2, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.12), MAT.steel);
    handle.position.set(leafW - 0.15, 1.0, 0);
    pivot.add(leaf, handle);
    scene.add(pivot);

    // labelFacesPosZ=true -> korytarz/zewnątrz jest po +Z, wnętrze po -Z -> +PI/2 obraca skrzydło (+X) w stronę -Z (do wewnątrz!)
    const inwardSign = labelFacesPosZ ? 1 : -1;
    roomDoors[doorId] = { floor, x: doorX, y, z: zPos, openW, pivot, rotated: false, isOpen: false, manualOpen: false, aiHold: 0, inwardSign, swingSign: inwardSign, openAngle: 0, locked, label: label || doorId };

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.0, 0.44),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, 26) })
      );
      sign.position.set(doorX, y + 2.75, zPos + (labelFacesPosZ ? 0.13 : -0.13));
      sign.rotation.y = labelFacesPosZ ? 0 : Math.PI;
      scene.add(sign);
    }

    if (!locked) {
      doorBridgesByFloor[floor].push({
        doorId,
        minX: doorX - openW / 2 + 0.25,
        maxX: doorX + openW / 2 - 0.25,
        minZ: zPos - 0.72,
        maxZ: zPos + 0.72
      });
    }
  }

  function addDoorWallZ(doorId, floor, xPos, z1, z2, doorZ, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosX = false, locked = false, signColor = "#38bdf8") {
    const y = floor * FLOOR_H;
    const rearW = (doorZ - openW / 2) - z1;
    const frontW = z2 - (doorZ + openW / 2);
    if (rearW > 0.02) addSolidWallZ(floor, xPos, z1, doorZ - openW / 2, mat);
    if (frontW > 0.02) addSolidWallZ(floor, xPos, doorZ + openW / 2, z2, mat);
    addBox(xPos, y + doorH, doorZ, WALL_T, WALL_H - doorH, openW, mat);

    addBox(xPos, y, doorZ - openW / 2 + 0.04, WALL_T + 0.04, doorH, 0.08, MAT.darkTrim);
    addBox(xPos, y, doorZ + openW / 2 - 0.04, WALL_T + 0.04, doorH, 0.08, MAT.darkTrim);
    addBox(xPos, y + doorH - 0.04, doorZ, WALL_T + 0.04, 0.08, openW, MAT.darkTrim);

    const leafW = openW - 0.14;
    const pivot = new THREE.Group();
    pivot.position.set(xPos, y, doorZ - leafW / 2);
    const leafMat = locked ? new THREE.MeshLambertMaterial({ color: 0x450a0a }) : (isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x7c4a1d }));
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH - 0.05, leafW), leafMat);
    leaf.position.set(0, (doorH - 0.05) / 2, leafW / 2);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.14), MAT.steel);
    handle.position.set(0, 1.0, leafW - 0.15);
    pivot.add(leaf, handle);
    scene.add(pivot);

    // labelFacesPosX=true -> korytarz jest po +X, wnętrze po -X -> -PI/2 obraca skrzydło (+Z) w stronę -X (do wewnątrz!)
    const inwardSign = labelFacesPosX ? -1 : 1;
    roomDoors[doorId] = { floor, x: xPos, y, z: doorZ, openW, pivot, rotated: true, isOpen: false, manualOpen: false, aiHold: 0, inwardSign, swingSign: inwardSign, openAngle: 0, locked, label: label || doorId };

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.0, 0.44),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, 26) })
      );
      sign.position.set(xPos + (labelFacesPosX ? 0.13 : -0.13), y + 2.75, doorZ);
      sign.rotation.y = labelFacesPosX ? Math.PI / 2 : -Math.PI / 2;
      scene.add(sign);
    }

    if (!locked) {
      doorBridgesByFloor[floor].push({
        doorId,
        minX: xPos - 0.72,
        maxX: xPos + 0.72,
        minZ: doorZ - openW / 2 + 0.25,
        maxZ: doorZ + openW / 2 - 0.25
      });
    }
  }

  function addWallOpeningX(floor, zPos, x1, x2, openX1, openX2, mat = MAT.wallCore, openH = 2.95) {
    const y = floor * FLOOR_H;
    if (openX1 - x1 > 0.02) addSolidWallX(floor, zPos, x1, openX1, mat, true);
    if (x2 - openX2 > 0.02) addSolidWallX(floor, zPos, openX2, x2, mat, true);
    if (openH < WALL_H - 0.02) {
      addBox((openX1 + openX2) / 2, y + openH, zPos, openX2 - openX1, WALL_H - openH, WALL_T, mat);
    }
    doorBridgesByFloor[floor].push({
      minX: openX1 + 0.2,
      maxX: openX2 - 0.2,
      minZ: zPos - 0.72,
      maxZ: zPos + 0.72
    });
  }

  function registerWalkBox(floor, x1, x2, z1, z2, roomId = null, roomName = null) {
    walkBoxesByFloor[floor].push({
      minX: x1 + PLAYER_RADIUS,
      maxX: x2 - PLAYER_RADIUS,
      minZ: z1 + PLAYER_RADIUS,
      maxZ: z2 - PLAYER_RADIUS
    });
    if (roomName) roomMetaByFloor[floor].push({ id: roomId, name: roomName, x1, x2, z1, z2 });
  }

  function addFurnCollider(floor, cx, cz, w, d) {
    furnColsByFloor[floor].push({
      minX: cx - w / 2 - PLAYER_RADIUS * 0.45,
      maxX: cx + w / 2 + PLAYER_RADIUS * 0.45,
      minZ: cz - d / 2 - PLAYER_RADIUS * 0.45,
      maxZ: cz + d / 2 + PLAYER_RADIUS * 0.45
    });
  }

  function addOutdoorCollider(cx, cz, w, d) {
    outdoorColliders.push({
      minX: cx - w / 2 - PLAYER_RADIUS * 0.45,
      maxX: cx + w / 2 + PLAYER_RADIUS * 0.45,
      minZ: cz - d / 2 - PLAYER_RADIUS * 0.45,
      maxZ: cz + d / 2 + PLAYER_RADIUS * 0.45
    });
  }

  // Solidne zakrzywione ławki z segmentów (zero artefaktów cienkich pasków Torusa!)
  function addCurvedBenchSolid(floor, centerX, centerZ, radius, startAngle, arcSpan, mat) {
    const segs = 7;
    for (let i = 0; i < segs; i++) {
      const a = startAngle + ((i + 0.5) / segs) * arcSpan;
      const wx = centerX + Math.cos(a) * radius;
      const wz = centerZ - Math.sin(a) * radius;
      const segLen = (arcSpan * radius) / segs + 0.08;

      const g = new THREE.Group();
      g.position.set(wx, 0, wz);
      g.rotation.y = a - Math.PI / 2;

      const seat = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 0.46), mat);
      seat.position.y = 0.44;
      const back = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.34, 0.12), mat);
      back.position.set(0, 0.72, 0.18);
      g.add(seat, back);

      if (i % 3 === 0) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.34), MAT.darkTrim);
        leg.position.y = 0.21;
        g.add(leg);
      }
      scene.add(g);
      addFurnCollider(floor, wx, wz, 0.36, 0.36);
    }
  }

  // Choinka (Sala 104, lewy tylny róg!)
  function buildChristmasTree(floor, x, z) {
    const y = floor * FLOOR_H;
    const grp = new THREE.Group();
    grp.position.set(x, y, z);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.32, 10), new THREE.MeshLambertMaterial({ color: 0x7f1d1d }));
    pot.position.y = 0.16;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.55, 8), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    trunk.position.y = 0.48;
    grp.add(pot, trunk);

    const pineMat = new THREE.MeshLambertMaterial({ color: 0x166534 });
    [[0.78, 1.0, 0.92], [0.64, 0.9, 1.48], [0.48, 0.78, 1.98], [0.3, 0.62, 2.42]].forEach(([r, h, py]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), pineMat);
      cone.position.y = py;
      grp.add(cone);
    });

    const baubleCols = [0xef4444, 0xfacc15, 0x38bdf8, 0xf472b6, 0xf8fafc];
    for (let i = 0; i < 14; i++) {
      const ang = i * 1.45;
      const lvl = i % 3;
      const rr = 0.62 - lvl * 0.16;
      const by = 0.85 + lvl * 0.55 + (i % 2) * 0.12;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), new THREE.MeshBasicMaterial({ color: baubleCols[i % baubleCols.length] }));
      b.position.set(Math.cos(ang) * rr, by, Math.sin(ang) * rr);
      grp.add(b);
      xmasBaubles.push(b);
    }

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    star.position.y = 2.86;
    grp.add(star);
    xmasStar = star;

    scene.add(grp);
    addFurnCollider(floor, x, z, 1.15, 1.15);
  }

  function addDeskAndPC(roomId, floor, x, z, registerScreen = false, facingPosZ = false) {
    const y = floor * FLOOR_H;
    addBox(x, y + 0.72, z, 1.75, 0.08, 0.85, MAT.woodDesk);
    addBox(x - 0.78, y, z, 0.08, 0.72, 0.74, MAT.darkTrim);
    addBox(x + 0.78, y, z, 0.08, 0.72, 0.74, MAT.darkTrim);
    addFurnCollider(floor, x, z, 1.75, 0.85);

    const monZ = z + (facingPosZ ? -0.18 : 0.18);
    addBox(x, y + 0.82, monZ, 0.72, 0.44, 0.06, MAT.darkTrim);
    const normalTex = makeMonitorTexture("normal");
    const workTex = makeMonitorTexture("excel");
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.36), new THREE.MeshBasicMaterial({ map: normalTex }));
    screen.position.set(x, y + 1.04, monZ + (facingPosZ ? 0.036 : -0.036));
    screen.rotation.y = facingPosZ ? 0 : Math.PI;
    scene.add(screen);
    if (registerScreen && roomId) roomScreens[roomId] = { mesh: screen, normalTex, workTex };

    // Krzesło po stronie pracownika
    const chairZ = z + (facingPosZ ? 0.7 : -0.7);
    addBox(x, y, chairZ, 0.48, 0.42, 0.48, MAT.darkTrim);
    addBox(x, y + 0.42, chairZ + (facingPosZ ? 0.2 : -0.2), 0.48, 0.52, 0.08, MAT.darkTrim);
  }

  function addConferenceTable(floor, cx, cz, w = 3.2, d = 1.35) {
    const y = floor * FLOOR_H;
    addBox(cx, y + 0.74, cz, w, 0.08, d, MAT.deskBody);
    addBox(cx - w * 0.34, y, cz, 0.14, 0.74, d * 0.55, MAT.darkTrim);
    addBox(cx + w * 0.34, y, cz, 0.14, 0.74, d * 0.55, MAT.darkTrim);
    addFurnCollider(floor, cx, cz, w, d);
  }

  // --------------------------------------------------------------------------
  // POSTACIE: BOHATEROWIE I NPC-e
  // --------------------------------------------------------------------------
  function createCharacterMesh(heroDef) {
    const group = new THREE.Group();
    const id = heroDef.id;
    const heightScale = id === "maciek2" ? 1.18 : 1.0;
    const widthScale = id === "jacek" ? 1.32 : id === "maciek2" ? 0.92 : 1.0;

    const body = new THREE.Group();
    body.scale.set(widthScale, heightScale, widthScale);

    const legMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const skinMat = new THREE.MeshLambertMaterial({ color: heroDef.skin });
    const shirtMat = new THREE.MeshLambertMaterial({ color: heroDef.shirt });

    function makeLeg(xOff) {
      const hip = new THREE.Group();
      hip.position.set(xOff, 0.78, 0);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.24), legMat);
      thigh.position.set(0, -0.21, 0);
      const knee = new THREE.Group();
      knee.position.set(0, -0.40, 0);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.36, 0.21), legMat);
      shin.position.set(0, -0.18, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.1, 0.32), shoeMat);
      shoe.position.set(0, -0.35, 0.05);
      knee.add(shin, shoe);
      hip.add(thigh, knee);
      return { hip, knee };
    }
    const legL = makeLeg(-0.16);
    const legR = makeLeg(0.16);
    body.add(legL.hip, legR.hip);

    // Górna część ciała obraca się wokół pasa (y = 0.78) — naturalny pochyl przy chodzeniu, pisaniu i noszeniu!
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.78, 0);
    body.add(torsoGroup);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.38), shirtMat);
    torso.position.set(0, 0.42, 0);
    torsoGroup.add(torso);

    if (id === "daniel" || id === "jacek") {
      const belly = new THREE.Mesh(new THREE.SphereGeometry(id === "jacek" ? 0.33 : 0.26, 12, 10), shirtMat);
      belly.scale.set(1.05, 0.95, 0.85);
      belly.position.set(0, 0.25, 0.16);
      torsoGroup.add(belly);
    }

    // Przegubowe ramiona + łokcie + dłonie (obrót z barku, nie ze środka!)
    function makeArm(xOff) {
      const shoulder = new THREE.Group();
      shoulder.position.set(xOff, 0.76, 0);
      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.36, 0.2), shirtMat);
      upperArm.position.set(0, -0.18, 0);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.34, 0);
      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.3, 0.18), shirtMat);
      forearm.position.set(0, -0.15, 0);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), skinMat);
      hand.position.set(0, -0.31, 0.01);
      elbow.add(forearm, hand);
      shoulder.add(upperArm, elbow);
      return { shoulder, elbow };
    }
    const armL = makeArm(-0.46);
    const armR = makeArm(0.46);
    torsoGroup.add(armL.shoulder, armR.shoulder);

    // Przegubowa głowa (obraca się w szyi, kiwa, rozgląda i mruga!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.86, 0);
    torsoGroup.add(headGroup);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), skinMat);
    neck.position.set(0, 0.02, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
    head.position.set(0, 0.24, 0);
    headGroup.add(neck, head);

    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyelids = [];
    [-0.1, 0.1].forEach((ex) => {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), eyeWhiteMat);
      ew.position.set(ex, 0.28, 0.242);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.025), pupilMat);
      ep.position.set(ex, 0.28, 0.246);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.076, 0.03), skinMat);
      lid.position.set(ex, 0.28, 0.248);
      lid.scale.y = 0.04;
      eyelids.push(lid);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      brow.position.set(ex, 0.35, 0.245);
      headGroup.add(ew, ep, lid, brow);
    });
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.05), new THREE.MeshLambertMaterial({ color: 0xe6b89c }));
    nose.position.set(0, 0.21, 0.255);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x7f1d1d }));
    mouth.position.set(0, 0.12, 0.245);
    headGroup.add(nose, mouth);

    if (id === "daniel") {
      const gm = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const glL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), gm); glL.position.set(-0.1, 0.28, 0.255);
      const glR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), gm); glR.position.set(0.1, 0.28, 0.255);
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), gm); br.position.set(0, 0.29, 0.255);
      headGroup.add(glL, glR, br);
    }

    const hairMat = new THREE.MeshLambertMaterial({ color: heroDef.hair });
    let ponyGroup = null;
    if (id === "mirek") {
      const goatee = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.03), new THREE.MeshLambertMaterial({ color: 0x334155 }));
      goatee.position.set(0, 0.05, 0.245);
      headGroup.add(goatee);
    } else if (id === "maciek") {
      const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), hairMat); hTop.position.set(0, 0.54, -0.02);
      const hQ = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22), hairMat); hQ.position.set(0, 0.58, 0.22);
      const hL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.44), hairMat); hL.position.set(-0.26, 0.34, -0.04);
      const hR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.44), hairMat); hR.position.set(0.26, 0.34, -0.04);
      headGroup.add(hTop, hQ, hL, hR);
    } else if (id === "maciek2") {
      const hCap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.54), hairMat); hCap.position.set(0, 0.50, -0.02);
      const hBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.12), hairMat); hBack.position.set(0, 0.28, -0.26);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0x06b6d4 })); tie.position.set(0, 0.10, -0.30);
      ponyGroup = new THREE.Group();
      ponyGroup.position.set(0, 0.10, -0.32);
      const pony = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.12), hairMat); pony.position.set(0, -0.31, 0);
      ponyGroup.add(pony);
      headGroup.add(hCap, hBack, tie, ponyGroup);
    } else {
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.52), hairMat); hair.position.set(0, 0.50, 0);
      headGroup.add(hair);
    }

    // Stos 4 pudeł papieru (pokazuje się, gdy Kinga wręczy pudła: h.busyTimer > 0)
    const carryBoxes = new THREE.Group();
    carryBoxes.position.set(0, 0.28, 0.44);
    const boxMatA = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const boxMatB = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    for (let bi = 0; bi < 4; bi++) {
      const bx = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.38), bi % 2 === 0 ? boxMatA : boxMatB);
      bx.position.set((bi % 2 - 0.5) * 0.03, bi * 0.145, 0);
      carryBoxes.add(bx);
    }
    carryBoxes.visible = false;
    torsoGroup.add(carryBoxes);

    // Smartfon do Tindera (dla Mirka w stanie AFK)
    let phoneProp = null;
    let swagExtras = null;
    if (id === "mirek") {
      phoneProp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.03), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      phoneProp.position.set(0, -0.34, 0.1);
      phoneProp.rotation.x = -Math.PI * 0.35;
      phoneProp.visible = false;
      armL.elbow.add(phoneProp);

      const cigGroup = new THREE.Group();
      cigGroup.position.set(0, -0.33, 0.11);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 6), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      stick.rotation.x = Math.PI / 2;
      const emberMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), emberMat);
      ember.position.set(0, 0, 0.13);
      cigGroup.add(stick, ember);
      cigGroup.visible = false;
      armR.elbow.add(cigGroup);

      const smokeGroup = new THREE.Group();
      const smokePuffs = [];
      for (let i = 0; i < 6; i++) {
        const pMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.07 + i * 0.025, 7, 7), pMat);
        smokeGroup.add(puff);
        smokePuffs.push(puff);
      }
      smokeGroup.visible = false;
      torsoGroup.add(smokeGroup);

      const swagShades = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.06), new THREE.MeshBasicMaterial({ color: 0x020617 }));
      swagShades.position.set(0, 0.28, 0.26);
      const goldChain = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      goldChain.rotation.x = Math.PI / 2.6; goldChain.position.set(0, 0.72, 0.16);
      swagShades.visible = false; goldChain.visible = false;
      headGroup.add(swagShades);
      torsoGroup.add(goldChain);
      swagExtras = { cigGroup, smokeGroup, smokePuffs, emberMat, swagShades, goldChain };
    }

    group.add(body);
    return {
      group, body, torsoGroup, headGroup, eyelids, ponyGroup, carryBoxes, phoneProp,
      leftLeg: legL.hip, rightLeg: legR.hip, leftKnee: legL.knee, rightKnee: legR.knee,
      leftArm: armL.shoulder, rightArm: armR.shoulder, leftElbow: armL.elbow, rightElbow: armR.elbow,
      heightScale, swagExtras,
      walkPhase: Math.random() * Math.PI * 2,
      blinkPhase: Math.random() * 10
    };
  }

  function applySitPose(rig, yBase, dt = 0.016) {
    rig.group.position.y = damp(rig.group.position.y, yBase - 0.31, 10, dt);
    rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, -Math.PI / 2, 10, dt);
    rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, -Math.PI / 2, 10, dt);
    rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, Math.PI / 2, 10, dt);
    rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, Math.PI / 2, 10, dt);
  }

  function applyStandPose(rig, yBase, dt = 0.016) {
    rig.group.position.y = damp(rig.group.position.y, yBase, 12, dt);
    rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, 0, 12, dt);
    rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, 0, 12, dt);
    rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, 0, 12, dt);
    rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, 0, 12, dt);
  }

  function updateBlink(rig, timeSec) {
    const cycle = (timeSec + rig.blinkPhase) % 4.4;
    const closed = cycle > 4.22 && cycle < 4.36 ? 1.0 : 0.04;
    for (let i = 0; i < rig.eyelids.length; i++) {
      rig.eyelids[i].scale.y = closed;
    }
  }

  function spawnRoomNPC(roomId, name, shirt, hair, skin, x, y, z, standX, standZ, opts = {}) {
    const npc = createCharacterMesh({ id: opts.meshId || "npc", shirt, hair, skin });
    npc.group.position.set(x, y, z);
    npc.group.rotation.y = opts.rotY !== undefined ? opts.rotY : 0;
    const lbl = makeNameSprite(name, opts.badgeColor || "#94a3b8");
    lbl.position.set(0, 2.38, 0);
    npc.group.add(lbl);
    scene.add(npc.group);
    npcList.push({
      ...npc, name, roomId,
      isPrimaryWorker: !!opts.isPrimaryWorker,
      isSeatedNPC: opts.seated !== false,
      seatRotY: opts.rotY !== undefined ? opts.rotY : 0,
      seatX: x, seatZ: z, standX, standZ, y, curX: x, curZ: z,
      bubbleSprite: null, bubbleTimer: 0
    });
  }

  // --------------------------------------------------------------------------
  // PARTER (0): TYLKO HOL GŁÓWNY (OCHRONA), HOL WIND/SCHODÓW, HOL TYLNY (004)
  // --------------------------------------------------------------------------
  function buildParterFloor() {
    // 1. Hol Główny (001): x: -4.3..+4.3, z: +3.8..+10.8 — ZAMKNIĘTY szczelnie po bokach (BRAK uciętej ściany!)
    addSlab(0, -4.3, 4.3, 3.8, 10.8, MAT.floorLobby);
    registerWalkBox(0, -4.3, 4.3, 3.8, 10.8, "f0_recepcja", "001 • Hol Główny & Stanowisko Ochrony");

    // JEDEN ciągły chodnik wejściowy od +10.75 do -10.75 (zero Z-fightingu!)
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.012, 21.5), MAT.floorCarpet);
    runner.position.set(-0.2, 0.019, 0);
    scene.add(runner);

    // Biały okrąg + 2 solidne czerwone ławki łukowe na lewo od chodnika
    const circle = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.012, 36), MAT.whiteMat);
    circle.position.set(-2.4, 0.006, 8.75);
    scene.add(circle);
    addCurvedBenchSolid(0, -2.4, 8.75, 1.06, Math.PI * 0.12, Math.PI * 0.62, MAT.redLeather);
    addCurvedBenchSolid(0, -2.4, 8.75, 1.06, Math.PI * 1.12, Math.PI * 0.62, MAT.redLeather);

    // Lada Ochrony w lewym narożniku przed pełną ścianą (x: -4.3..-1.95, z: 3.8..5.5 — ZERO drzwi WC za plecami!)
    addBox(-3.0, 0, 4.95, 2.0, 1.02, 0.62, MAT.deskBody);
    addBox(-3.0, 1.02, 4.95, 2.06, 0.06, 0.68, MAT.deskTop);
    addBox(-3.82, 0, 5.45, 0.56, 1.02, 1.1, MAT.deskBody);
    addBox(-3.82, 1.02, 5.45, 0.62, 0.06, 1.16, MAT.deskTop);
    addFurnCollider(0, -3.0, 4.95, 2.1, 0.7);
    addFurnCollider(0, -3.82, 5.45, 0.62, 1.16);
    // Krzesło i Pan z Ochrony za ladą patrzący na wejście (+Z)!
    addBox(-2.95, 0, 4.28, 0.46, 0.42, 0.46, MAT.darkTrim);
    spawnRoomNPC("f0_recepcja", "Ochrona", "#0f172a", "#334155", "#f5cba7", -2.95, 0, 4.28, -2.95, 4.28, { seated: true, rotY: 0, badgeColor: "#f59e0b" });

    // Niebieski totem informacyjny przy lewej ścianie
    addBox(-4.02, 0, 9.55, 0.16, 1.8, 0.62, new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
    addFurnCollider(0, -4.02, 9.55, 0.25, 0.68);

    // Wiszące kuliste lampy z sufitu Piętra 1 (subtelne kołysanie jak wahadło!)
    [[-1.8, 8.4], [1.6, 8.4], [-0.2, 6.8], [1.8, 6.5]].forEach(([lx, lz], li) => {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 7.07, lz);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1), MAT.darkTrim);
      cord.position.set(0, -1.05, 0);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      bulb.position.set(0, -2.15, 0);
      pivot.add(cord, bulb);
      scene.add(pivot);
      hangingLamps.push({ pivot, phase: li * 1.4 });
    });

    // Frontowa fasada wejściowa (z = +10.8) + ZAMKNIĘTE skrzydła boczne Parteru (x = ±4.3 do pełnego sufitu!)
    addWindowWallX(0, 10.8, -4.3, -1.25, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, 10.8, 1.25, 4.3, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX("f0_exit_front", 0, 10.8, -1.25, 1.25, 0, MAT.darkTrim, true, 2.25, 2.55, "WEJŚCIE GŁÓWNE", true, false);

    // Ściany boczne lobby PEŁNE do z = +3.8 (zero uciętej ściany!) z ZABLOKOWANYMI drzwiami do obcych firm
    addDoorWallZ("f0_lock_w", 0, -4.3, 3.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.3, "🔒 Obca Firma", true, true);
    addDoorWallZ("f0_lock_e", 0, 4.3, 3.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.3, "🔒 Obca Firma", false, true);
    // Dopełnienie nad ścianami bocznymi (poniżej płyty stropowej P1 żeby nie było Z-fightingu)
    addBox(-4.3, WALL_H, 8.3, WALL_T, SLAB_T - 0.005, 5.0, MAT.wallInt);
    addBox(4.3, WALL_H, 8.3, WALL_T, SLAB_T - 0.005, 5.0, MAT.wallInt);

    // Elewacja zewnętrzna skrzydeł Parteru (zamknięta bryła z zewnątrz pod nawisem Pięter 1..5)
    addWindowWallX(0, 10.8, -25.0, -4.3, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, 10.8, 4.3, 25.0, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, -10.8, -25.0, -4.3, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, -10.8, 4.3, 25.0, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallZ(0, -25.0, -10.8, 10.8, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallZ(0, 25.0, -10.8, 10.8, MAT.darkTrim, 7, MAT.glassDark);
    addSlab(0, -25.0, -4.3, -10.8, 10.8, MAT.floorOffice);
    addSlab(0, 4.8, 25.0, -10.8, 10.8, MAT.floorOffice);
    addSlab(0, 4.3, 4.8, 3.8, 10.8, MAT.floorOffice);
    addSlab(0, 4.3, 4.8, -10.8, 1.3, MAT.floorOffice);

    // Centralny Hol Wind (2 windy po LEWEJ) + Klatka Schodowa (po PRAWEJ) na Parterze — szczelnie zamknięte przed WC!
    buildCentralElevatorAndStairsCore(0, true);

    // Tylny Hol / Kancelaria przy drugich drzwiach wejściowych (004: x: -4.3..+4.3, z: -10.8..-3.8)
    addSlab(0, -4.3, 4.3, -10.8, -3.8, MAT.floorLobby);
    registerWalkBox(0, -4.3, 4.3, -10.8, -3.8, "f0_kancelaria", "004 • Hol Tylny / Kancelaria (Drugie Wejście)");
    addSolidWallZ(0, -4.3, -10.8, -3.8, MAT.wallInt, true);
    addSolidWallZ(0, 4.3, -10.8, -3.8, MAT.wallInt, true);
    addWindowWallX(0, -10.8, -4.3, -1.2, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, -10.8, 1.2, 4.3, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX("f0_exit_rear", 0, -10.8, -1.2, 1.2, 0, MAT.darkTrim, true, 2.1, 2.5, "DRUGIE WEJŚCIE", false, false);
    taskStations["f0_kancelaria"] = { type: "stand", heroX: 1.8, heroZ: -7.5, rotY: Math.PI, camDx: -1.4, camDy: 1.72, camDz: 1.3, lookDx: 0, lookDy: 1.25, lookDz: -0.6 };

    // Słupy zewnętrzne pod nawisem skrzydeł
    [-25.4, -17.5, -10.5, -4.7, 4.7, 10.5, 17.5, 25.4].forEach((px) => {
      addBox(px, 0, 11.45, 0.34, WALL_H, 0.34, MAT.wingExt);
      addBox(px, 0, -11.45, 0.34, WALL_H, 0.34, MAT.wingExt);
    });
  }

  // --------------------------------------------------------------------------
  // PIĘTRA 1..6 (3, 4, 6 = OBCE FIRMY / ZABLOKOWANE)
  // --------------------------------------------------------------------------
  function buildUpperFloor(L) {
    const isCrown = L === 6;
    const lockedFloor = !ACCESSIBLE_FLOORS.includes(L);
    const extMat = isCrown ? MAT.crownExt : MAT.wingExt;
    const y = L * FLOOR_H;

    if (L === 1) {
      // Podbitka pod nawisem Piętra 1 (1.5cm POD spodem płyty 3.46m -> ZERO Z-fightingu w pokojach!)
      const sy = FLOOR_H - SLAB_T - 0.015;
      addBox(-15.15, sy, 11.4, 21.7, 0.015, 1.2, extMat);
      addBox(15.15, sy, 11.4, 21.7, 0.015, 1.2, extMat);
      addBox(-15.15, sy, -11.4, 21.7, 0.015, 1.2, extMat);
      addBox(15.15, sy, -11.4, 21.7, 0.015, 1.2, extMat);
      addBox(-25.5, sy, 0.0, 1.0, 0.015, 21.6, extMat);
      addBox(25.5, sy, 0.0, 1.0, 0.015, 21.6, extMat);
    }

    // Okna dzielone DOKŁADNIE per pokój (żadna ścianka działowa x=±16.2, ±10.25 nie przecina okna!)
    const xBays = [[-26.0, -16.2, 3], [-16.2, -10.25, 2], [-10.25, -4.3, 2], [4.3, 10.25, 2], [10.25, 16.2, 2], [16.2, 26.0, 3]];
    xBays.forEach(([x1, x2, wc]) => {
      addWindowWallX(L, 12.0, x1, x2, extMat, wc, MAT.glass, isCrown);
      addWindowWallX(L, -12.0, x1, x2, extMat, wc, MAT.glass, isCrown);
    });
    // Zewnętrzne pasy międzykondygnacyjne (zakrywają krawędź stropu 0.14m na elewacji)
    addBox(-15.15, y + WALL_H, 12.0, 21.7, SLAB_T, WALL_T + 0.02, extMat);
    addBox(15.15, y + WALL_H, 12.0, 21.7, SLAB_T, WALL_T + 0.02, extMat);
    addBox(-15.15, y + WALL_H, -12.0, 21.7, SLAB_T, WALL_T + 0.02, extMat);
    addBox(15.15, y + WALL_H, -12.0, 21.7, SLAB_T, WALL_T + 0.02, extMat);
    addWindowWallZ(L, -26.0, -12.0, 12.0, extMat, 8, MAT.glass, isCrown);
    addWindowWallZ(L, 26.0, -12.0, 12.0, extMat, 8, MAT.glass, isCrown);
    addBox(-26.0, y + WALL_H, 0, WALL_T + 0.02, SLAB_T, 24.0, extMat);
    addBox(26.0, y + WALL_H, 0, WALL_T + 0.02, SLAB_T, 24.0, extMat);

    // Wnęka frontowa i tylna (x: ±4.3, z: 10.8 / -10.8) + ciemny pas stropowy żeby nie było szarych pasków
    addSolidWallZ(L, -4.3, 5.8, 12.0, MAT.wallAtrium, true);
    addSolidWallZ(L, 4.3, 5.8, 12.0, MAT.wallAtrium, true);
    addSolidWallZ(L, -4.3, -12.0, -5.8, MAT.wallAtrium, true);
    addSolidWallZ(L, 4.3, -12.0, -5.8, MAT.wallAtrium, true);
    addBox(0, y + WALL_H, 10.8, 8.6, SLAB_T, WALL_T + 0.04, MAT.darkTrim);
    addBox(0, y + WALL_H, -10.8, 8.6, SLAB_T, WALL_T + 0.04, MAT.darkTrim);

    if (lockedFloor) {
      // Zamknięte piętra 3, 4, 6 — płyty rozdzielone wokół wnęki z=±10.8 (NIC nie wystaje do z=±12!) i bez nachodzenia na schody!
      addSlab(L, -26.0, -4.3, -12.0, -5.8, MAT.floorOffice);
      addSlab(L, 4.3, 26.0, -12.0, -5.8, MAT.floorOffice);
      addSlab(L, -4.3, 4.3, -10.8, -5.8, MAT.floorOffice);
      addSlab(L, -26.0, -4.3, 5.8, 12.0, MAT.floorOffice);
      addSlab(L, 4.3, 26.0, 5.8, 12.0, MAT.floorOffice);
      addSlab(L, -4.3, 4.3, 5.8, 10.8, MAT.floorOffice);
      addSlab(L, -26.0, -4.3, -5.8, 5.8, MAT.floorOffice);
      addSlab(L, 4.8, 26.0, -5.8, 5.8, MAT.floorOffice);
      addSlab(L, -4.3, 4.8, -5.8, -3.8, MAT.floorCorr);
      addSlab(L, -4.3, 4.8, 3.8, 5.8, MAT.floorCorr);
      addWindowWallX(L, 10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, isCrown);
      addWindowWallX(L, -10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, isCrown);
      buildCentralElevatorAndStairsCore(L, true, true);
      if (L === NUM_FLOORS - 1) {
        addSlab(NUM_FLOORS, -26.1, -4.2, -12.1, 12.1, MAT.crownExt);
        addSlab(NUM_FLOORS, 4.2, 26.1, -12.1, 12.1, MAT.crownExt);
        addSlab(NUM_FLOORS, -4.2, 4.2, -10.9, 10.9, MAT.crownExt);
      }
      return;
    }

    // Dostępne piętra MZDW: 1, 2, 5!
    buildRingCorridorAndCentralCore(L);

    // --- PRZÓD CENTRUM (+Z: +5.8..+10.8, x: -4.3..+4.3) ---
    if (L === 1) {
      // Antresola / szklana barierka Piętra 1 + szklana fasada z pionowymi szprosami zgodnymi z oknami wyżej!
      addBox(0, y, 5.8, 8.6, 1.12, 0.08, MAT.glass);
      addBox(0, y + 1.12, 5.8, 8.6, 0.05, 0.1, MAT.steel);
      addBox(0, y, 10.8, 8.6, WALL_H, 0.08, MAT.glassDark);
      addBox(0, y, 10.8, 8.6, 0.1, WALL_T, MAT.darkTrim);
      addBox(-1.43, y, 10.8, 0.12, WALL_H, WALL_T, MAT.darkTrim);
      addBox(1.43, y, 10.8, 0.12, WALL_H, WALL_T, MAT.darkTrim);
      wallRecords.push({ floor: 1, x1: -4.3, z1: 5.8, x2: 4.3, z2: 5.8 });
    } else {
      addSlab(L, -4.3, 4.3, 5.8, 10.8, MAT.floorOffice);
      registerWalkBox(L, -4.3, 4.3, 5.8, 10.8, null, `P${L} • Sala Atrium (Przód)`);
      addWindowWallX(L, 10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, false);
      addDoorWallX(`f${L}_atrium`, L, 5.8, -4.3, 4.3, 0, MAT.wallInt, true, 1.5, 2.25, `P${L} Atrium`, false);
      addConferenceTable(L, 0, 8.3, 3.2, 1.3);
    }

    // --- TYŁ CENTRUM (-Z: -10.8..-5.8, x: -4.3..+4.3) ---
    addSlab(L, -4.3, 4.3, -10.8, -5.8, MAT.floorOffice);
    addWindowWallX(L, -10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, false);

    if (L === 1) {
      // ★ SALA 104: OTWARTA (BEZ ŚCIANY NA z = -5.8!), STÓŁ W LITERĘ L (OD PRAWEJ ŚCIANY DO OKIEN), KINGA I CHOINKA W LEWYM TYLNYM ROGU!
      registerWalkBox(1, -4.3, 4.3, -10.8, -5.8, "f1_recepcja_kinga", "104 • Recepcja MZDW (Kinga — Otwarta Sala)");
      // Brak ściany przy z = -5.8 — pełne otwarte przejście z korytarza!
      doorBridgesByFloor[1].push({ minX: -3.9, maxX: 3.9, minZ: -6.5, maxZ: -5.1 });

      const sign104 = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.5),
        new THREE.MeshBasicMaterial({ map: makeSignTexture("104 • RECEPCJA KINGA", "#0f172a", "#f9a8d4", "#ec4899", 28) })
      );
      sign104.position.set(0, y + 3.05, -5.8);
      scene.add(sign104);

      // Stół w literę L (wg szkicu): frontowe ramię od prawej ściany (x=4.18) w lewo (x=0.35),
      // lewe ramię zawija do okien (-Z: -10.45..-7.00). Kinga siedzi ZA ladą przodem do wyjścia (+Z)!
      // Frontowe ramię (x: 0.35 .. 4.18, z: -7.65 .. -7.00)
      addBox(2.265, y + 0.14, -7.325, 3.83, 0.78, 0.65, MAT.deskBody);
      addBox(2.265, y + 0.92, -7.325, 3.9, 0.06, 0.72, MAT.deskTop);
      addBox(0.55, y, -7.325, 0.38, 0.14, 0.62, MAT.darkTrim);
      addBox(3.85, y, -7.325, 0.62, 0.14, 0.62, MAT.darkTrim);
      addFurnCollider(1, 2.265, -7.325, 3.83, 0.65);

      // Lewe ramię idące do okien (x: 0.35 .. 1.00, z: -10.45 .. -7.00)
      addBox(0.675, y + 0.14, -8.725, 0.65, 0.78, 3.45, MAT.deskBody);
      addBox(0.675, y + 0.92, -8.725, 0.72, 0.06, 3.52, MAT.deskTop);
      addBox(0.675, y, -10.22, 0.62, 0.14, 0.42, MAT.darkTrim);
      addFurnCollider(1, 0.675, -8.725, 0.65, 3.45);

      // Monitor na biurku Kingi (ekran od strony Kingi -Z)
      addBox(2.45, y + 0.98, -7.32, 0.68, 0.42, 0.08, MAT.darkTrim);
      // Krzesło i Kinga siedząca ZA frontową ladą patrząca na wyjście z windy (+Z)!
      addBox(2.45, y, -8.18, 0.5, 0.44, 0.5, MAT.darkTrim);
      addBox(2.45, y + 0.44, -8.38, 0.5, 0.52, 0.08, MAT.darkTrim);
      spawnRoomNPC("f1_recepcja_kinga", "Kinga", "#ec4899", "#fde047", "#fbd3b6", 2.45, y, -8.15, 3.45, -9.15, { seated: true, isPrimaryWorker: false, rotY: 0, badgeColor: "#ec4899" });

      // Choinka w LEWYM TYLNYM ROGU (x = -3.25, z = -9.75)!
      buildChristmasTree(1, -3.25, -9.75);

      taskStations["f1_recepcja_kinga"] = { type: "pc", heroX: 2.2, heroZ: -6.3, rotY: Math.PI, camDx: -1.5, camDy: 1.72, camDz: 1.4, lookDx: 0.25, lookDy: 1.1, lookDz: -1.35 };
      addRoomMarkers("f1_recepcja_kinga", 0, y, -5.2);
    } else {
      registerWalkBox(L, -4.3, 4.3, -10.8, -5.8, null, `P${L} • Sala Konferencyjna (Tył)`);
      addDoorWallX(`f${L}_rear_conf`, L, -5.8, -4.3, 4.3, 0, MAT.wallInt, true, 1.5, 2.25, `P${L} Sala Konf.`, true);
      addConferenceTable(L, 0, -8.3, 3.2, 1.3);
    }

    // --- POKOJE OBWODOWE PRZEDNIE (+Z: +5.8..+12.0) ---
    const frontDefs = getFrontRoomsForFloor(L);
    frontDefs.forEach((r) => {
      addSlab(L, r.x1, r.x2, 5.8, 12.0, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, 5.8, 12.0, r.id, r.name);
      addDoorWallX(r.id, L, 5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.short, false, false, r.signColor || "#38bdf8");
      populateSpecializedRoom(r, L, y);
      if (r.addMarker) addRoomMarkers(r.id, r.doorX, y, 5.2);
    });
    [-16.2, -10.25, 10.25, 16.2].forEach((px) => addSolidWallZ(L, px, 5.8, 12.0, MAT.wallInt));

    // --- POKOJE OBWODOWE TYLNE (-Z: -12.0..-5.8) ---
    const rearDefs = [
      { x1: -26.0, x2: -16.2, doorX: -17.2, id: `f${L}_rw1`, short: `${L}08 Proj.`, name: `P${L} • ${L}08 Biuro Narożne Zach.` },
      { x1: -16.2, x2: -10.25, doorX: -13.2, id: `f${L}_rw2`, short: `${L}09 Sala A`, name: `P${L} • ${L}09 Gabinet` },
      { x1: -10.25, x2: -4.3, doorX: -7.3, id: `f${L}_rw3`, short: `${L}10 Sala B`, name: `P${L} • ${L}10 Gabinet` },
      { x1: 4.3, x2: 10.25, doorX: 7.3, id: `f${L}_re1`, short: `${L}11 Sala C`, name: `P${L} • ${L}11 Gabinet` },
      { x1: 10.25, x2: 16.2, doorX: 13.2, id: `f${L}_re2`, short: `${L}12 Sala D`, name: `P${L} • ${L}12 Gabinet` },
      { x1: 16.2, x2: 26.0, doorX: 17.2, id: `f${L}_re3`, short: `${L}13 Biuro`, name: `P${L} • ${L}13 Biuro Narożne Wsch.` }
    ];
    rearDefs.forEach((r) => {
      addSlab(L, r.x1, r.x2, -12.0, -5.8, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, -12.0, -5.8, r.id, r.name);
      addDoorWallX(r.id, L, -5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.short, true);
      if (r.x2 - r.x1 > 7) addConferenceTable(L, (r.x1 + r.x2) / 2, -9.1, 3.2, 1.35);
      else addDeskAndPC(null, L, (r.x1 + r.x2) / 2, -9.2, false, true);
    });
    [-16.2, -10.25, 10.25, 16.2].forEach((px) => addSolidWallZ(L, px, -12.0, -5.8, MAT.wallInt));

    // --- BOCZNE OPEN SPACE (z: -5.8..+5.8) ---
    addSlab(L, -26.0, -18.2, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, -26.0, -18.2, -5.8, 5.8, null, `P${L} • ${L}14 Open Space Zach.`);
    addDoorWallZ(`f${L}_wmid`, L, -18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}14 Open Space`, true);
    addConferenceTable(L, -22.2, 0, 2.0, 4.2);

    addSlab(L, 18.2, 26.0, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, 18.2, 26.0, -5.8, 5.8, null, `P${L} • ${L}15 Open Space Wsch.`);
    addDoorWallZ(`f${L}_emid`, L, 18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}15 Open Space`, false);
    addConferenceTable(L, 22.2, 0, 2.0, 4.2);
  }

  function getFrontRoomsForFloor(L) {
    if (L === 1) {
      return [
        { x1: -26.0, x2: -16.2, doorX: -17.2, id: "f1_arch", short: "101 Sala", name: "101 • Sala Spotkań", theme: "conf" },
        { x1: -16.2, x2: -10.25, doorX: -13.2, id: "f1_kadry", short: "106 Kadry", name: "106 • Administracja & Kadry", theme: "hr", addMarker: true, signColor: "#a855f7" },
        { x1: -10.25, x2: -4.3, doorX: -7.3, id: "f1_kanc1", short: "103 Biuro", name: "103 • Biuro Kancelarii", theme: "desk" },
        { x1: 4.3, x2: 10.25, doorX: 7.3, id: "f1_dyrektor", short: "105 Dyrektor", name: "105 • Gabinet Dyrektora", theme: "director", addMarker: true, signColor: "#ef4444" },
        { x1: 10.25, x2: 16.2, doorX: 13.2, id: "f1_audyt", short: "107 Audyt/IOD", name: "107 • Audyt Wewnętrzny & IOD", theme: "audit", addMarker: true, signColor: "#f59e0b" },
        { x1: 16.2, x2: 26.0, doorX: 17.2, id: "f1_sekret", short: "108 Narady", name: "108 • Sala Narad Dyrekcji", theme: "conf" }
      ];
    }
    if (L === 2) {
      return [
        { x1: -26.0, x2: -16.2, doorX: -17.2, id: "f2_arch", short: "200 Sala", name: "200 • Sala Finansowa", theme: "conf" },
        { x1: -16.2, x2: -10.25, doorX: -13.2, id: "f2_finanse", short: "201 Finanse", name: "201 • Wydział Finansowo-Księgowy", theme: "finance", addMarker: true, signColor: "#10b981" },
        { x1: -10.25, x2: -4.3, doorX: -7.3, id: "f2_place", short: "204 Płace", name: "204 • Biuro Płac", theme: "desk" },
        { x1: 4.3, x2: 10.25, doorX: 7.3, id: "f2_zamowienia", short: "202 Przetargi", name: "202 • Wydział Zamówień Publicznych", theme: "tenders", addMarker: true, signColor: "#6366f1" },
        { x1: 10.25, x2: 16.2, doorX: 13.2, id: "f2_projekty", short: "203 Projekty", name: "203 • Biuro Finansowania Projektów", theme: "projects", addMarker: true, signColor: "#06b6d4" },
        { x1: 16.2, x2: 26.0, doorX: 17.2, id: "f2_conf2", short: "205 Narady", name: "205 • Sala Przetargowa", theme: "conf" }
      ];
    }
    // Piętro 5: 501 Nasz Pokój (Baza IT + Ekspres!), 502 Ploter Canon, 503 Drogi i Prawne
    return [
      { x1: -26.0, x2: -16.2, doorX: -17.2, id: "f5_baza", short: "501 Baza IT", name: "501 • Pokój Wydziału Informatyki (Baza IT)", theme: "itbase", addMarker: true, signColor: "#3b82f6" },
      { x1: -16.2, x2: -10.25, doorX: -13.2, id: "f5_ploter", short: "502 Ploter/CAD", name: "502 • Dokumentacja & Ploter Canon TX-3100", theme: "plotter", addMarker: true, signColor: "#f59e0b" },
      { x1: -10.25, x2: -4.3, doorX: -7.3, id: "f5_geo", short: "504 Geodezja", name: "504 • Pracownia Geodezji", theme: "desk" },
      { x1: 4.3, x2: 10.25, doorX: 7.3, id: "f5_drogi_prawne", short: "503 Drogi/Prawne", name: "503 • Drogi, Rowery & Biuro Prawne", theme: "roads", addMarker: true, signColor: "#ef4444" },
      { x1: 10.25, x2: 16.2, doorX: 13.2, id: "f5_inw", short: "505 Inwestycje", name: "505 • Realizacja Inwestycji", theme: "desk" },
      { x1: 16.2, x2: 26.0, doorX: 17.2, id: "f5_conf5", short: "506 Narady", name: "506 • Sala Techniczna", theme: "conf" }
    ];
  }

  function populateSpecializedRoom(r, floor, y) {
    const cx = (r.x1 + r.x2) / 2;
    if (r.theme === "conf") {
      addConferenceTable(floor, cx, 9.1, 3.4, 1.35);
    } else if (r.theme === "desk") {
      addDeskAndPC(null, floor, cx, 9.2, false, false);
    } else if (r.theme === "itbase") {
      // 501 Nasz Pokój IT (+ Ekspres do Kawy w lewym przednim rogu x=-24.2, z=10.6!)
      addDeskAndPC(r.id, floor, -20.5, 9.2, true, false);
      addDeskAndPC(null, floor, -23.5, 9.2, false, false);
      taskStations[r.id] = { type: "pc", heroX: -20.5, heroZ: 8.5, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    } else if (r.theme === "plotter") {
      // 502 Ploter Canon TX-3100 (odsunięty pod okno, żeby nikt nie blokował się w ploterze ani papierze!)
      addBox(cx, y + 0.85, 10.6, 2.8, 0.72, 0.95, new THREE.MeshLambertMaterial({ color: 0x334155 }));
      addBox(cx, y, 10.6, 2.4, 0.85, 0.75, MAT.darkTrim);
      const paper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      paper.position.set(cx, y + 1.15, 10.15);
      scene.add(paper);
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.28), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
      carriage.position.set(cx, y + 1.54, 10.42);
      scene.add(carriage);
      plotterAnim = { paper, baseZ: 10.15, carriage, baseX: cx };
      addFurnCollider(floor, cx, 10.6, 2.9, 1.05);
      spawnRoomNPC(r.id, "Geodeta Piotr", "#0284c7", "#451a03", "#fbd3b6", cx - 1.9, y, 8.2, cx - 2.2, 7.6, { isPrimaryWorker: false, seated: false, rotY: 0 });
      taskStations[r.id] = { type: "plotter", heroX: cx, heroZ: 8.45, rotY: 0, camDx: 1.65, camDy: 1.85, camDz: -1.4, lookDx: 0, lookDy: 1.15, lookDz: 1.1 };
    } else if (r.theme === "director") {
      // 105 Gabinet Dyrektora (Piętro 1!)
      addDeskAndPC(r.id, floor, cx, 9.5, true, false);
      spawnRoomNPC(r.id, "Dyrektor", "#1e293b", "#64748b", "#f5cba7", cx, y, 8.8, cx + 1.5, 8.6, { isPrimaryWorker: true, rotY: 0, badgeColor: "#ef4444" });
      taskStations[r.id] = { type: "pc", heroX: cx, heroZ: 8.8, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    } else {
      addDeskAndPC(r.id, floor, cx, 9.2, true, false);
      const npcs = {
        hr: ["Kadrowa Zofia", "#9333ea", "#451a03"],
        audit: ["Audytor IOD", "#334155", "#1e293b"],
        finance: ["Księgowa Ewa", "#be185d", "#451a03"],
        tenders: ["Pan Tomek", "#6366f1", "#1e293b"],
        projects: ["Koord. Ola", "#0891b2", "#92400e"],
        roads: ["Prawnik Beata", "#1e293b", "#fde047"]
      };
      const def = npcs[r.theme];
      if (def) {
        spawnRoomNPC(r.id, def[0], def[1], def[2], "#fbd3b6", cx, y, 8.5, cx + 1.5, 8.4, { isPrimaryWorker: true, rotY: 0 });
      }
      taskStations[r.id] = { type: "pc", heroX: cx, heroZ: 8.5, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    }
  }

  function addRoomMarkers(roomId, mx, y, mz) {
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    beacon.position.set(mx, y + 2.45, mz);
    beacon.visible = false;
    scene.add(beacon);
    ticketBeacons[roomId] = beacon;

    const arr = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.68, 4), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    arr.rotation.x = Math.PI;
    arr.position.set(mx, y + 3.05, mz);
    arr.userData.baseY = y + 3.05;
    arr.visible = false;
    scene.add(arr);
    goldArrows[roomId] = arr;

    const fxGroup = new THREE.Group();
    fxGroup.position.set(mx, y + 1.4, mz);
    fxGroup.visible = false;
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 8), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    fxGroup.add(gear);
    scene.add(fxGroup);
    repairFx[roomId] = { group: fxGroup, gear };
  }

  // Korytarz obwodowy + wyspa centralna dla dostępnych pięter (1, 2, 5)
  function buildRingCorridorAndCentralCore(L) {
    const y = L * FLOOR_H;

    addSlab(L, -16.2, 16.2, 3.8, 5.8, MAT.floorCorr);
    addSlab(L, -16.2, 16.2, -5.8, -3.8, MAT.floorCorr);
    addSlab(L, -18.2, -16.2, -5.8, 5.8, MAT.floorCorr);
    addSlab(L, 16.2, 18.2, -5.8, 5.8, MAT.floorCorr);

    registerWalkBox(L, -18.2, 18.2, 3.8, 5.8, null, `P${L} • Korytarz (Przód)`);
    registerWalkBox(L, -18.2, 18.2, -5.8, -3.8, null, `P${L} • Korytarz (Tył)`);
    registerWalkBox(L, -18.2, -16.2, -5.8, 5.8, null, `P${L} • Korytarz (Zachód)`);
    registerWalkBox(L, 16.2, 18.2, -5.8, 5.8, null, `P${L} • Korytarz (Wschód)`);

    [[-12, 4.8], [0, 4.8], [12, 4.8], [-12, -4.8], [0, -4.8], [12, -4.8], [-17.2, 0], [17.2, 0]].forEach(([lx, lz]) => {
      const lamp = addBox(lx, y + WALL_H - 0.04, lz, 1.5, 0.04, 0.45, new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      corridorLamps.push(lamp);
    });

    addSolidWallZ(L, -16.2, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 16.2, -3.8, 3.8, MAT.wallCore);

    // Lewa duża sala wyspy: na P5 to nasza SERWEROWNIA (520)!
    addSlab(L, -16.2, -8.2, -3.8, 3.8, MAT.floorCore);
    addSolidWallZ(L, -8.2, -3.8, 3.8, MAT.wallCore);
    if (L === 5) {
      registerWalkBox(5, -16.2, -8.2, -3.8, 3.8, "f5_serwerownia", "520 • Serwerownia (Proxmox / MikroTik / UPS)");
      addDoorWallX("f5_serwerownia", 5, 3.8, -16.2, -8.2, -12.2, MAT.wallCore, false, 1.5, 2.25, "520 Serwerownia", true, false, "#38bdf8");
      buildServerRoomProps(5, y, -12.2, 0);
      addRoomMarkers("f5_serwerownia", -12.2, y, 4.4);
    } else {
      registerWalkBox(L, -16.2, -8.2, -3.8, 3.8, null, `P${L} • ${L}20 Sala Archiwum`);
      addDoorWallX(`f${L}_arch_core`, L, 3.8, -16.2, -8.2, -12.2, MAT.wallCore, false, 1.5, 2.25, `${L}20 Archiwum`, true);
    }

    // Bloki WC / Aneks Kuchenny
    addSlab(L, -8.2, -4.8, -3.8, 3.8, MAT.floorWC);
    registerWalkBox(L, -8.2, -4.8, -3.8, 3.8, null, `P${L} • WC & Aneks (Lewy)`);
    addSolidWallZ(L, -4.8, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(`f${L}_wcl`, L, 3.8, -8.2, -4.8, -6.5, MAT.wallCore, false, 1.25, 2.2, "WC / KUCH.", true);

    addSlab(L, 4.8, 8.2, -3.8, 3.8, MAT.floorWC);
    registerWalkBox(L, 4.8, 8.2, -3.8, 3.8, null, `P${L} • WC & Aneks (Prawy)`);
    addSolidWallZ(L, 4.8, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 8.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(`f${L}_wcr`, L, 3.8, 4.8, 8.2, 6.5, MAT.wallCore, false, 1.25, 2.2, "WC / KUCH.", true);

    // Dwie wewnętrzne sale konferencyjne po prawej
    addSlab(L, 8.2, 12.2, -3.8, 3.8, MAT.floorOffice);
    registerWalkBox(L, 8.2, 12.2, -3.8, 3.8, null, `P${L} • ${L}21 Sala Konf. A`);
    addSlab(L, 12.2, 16.2, -3.8, 3.8, MAT.floorOffice);
    registerWalkBox(L, 12.2, 16.2, -3.8, 3.8, null, `P${L} • ${L}22 Sala Konf. B`);
    addSolidWallZ(L, 12.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(`f${L}_ca`, L, 3.8, 8.2, 12.2, 10.2, MAT.wallCore, false, 1.45, 2.25, `${L}21 Sala A`, true);
    addDoorWallX(`f${L}_cb`, L, 3.8, 12.2, 16.2, 14.2, MAT.wallCore, false, 1.45, 2.25, `${L}22 Sala B`, true);
    addConferenceTable(L, 10.2, -0.4, 1.5, 2.6);
    addConferenceTable(L, 14.2, -0.4, 1.5, 2.6);

    addSolidWallX(L, -3.8, -16.2, -1.6, MAT.wallCore);
    addSolidWallX(L, -3.8, 0.8, 16.2, MAT.wallCore);

    buildCentralElevatorAndStairsCore(L, false, false);
  }

  function buildServerRoomProps(floor, y, rx, rz) {
    // Szafy rack Dell PowerEdge + animowane drzwi i serwer blade + migające LED-y Zabbix/Wazuh
    addBox(rx - 1.5, y, rz - 1.8, 1.2, 2.65, 1.15, new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    addFurnCollider(floor, rx - 1.5, rz - 1.8, 1.25, 1.2);
    const doorPivot = new THREE.Group();
    doorPivot.position.set(rx - 2.1, y, rz - 1.2);
    const rDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.55, 0.08), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    rDoor.position.set(0.6, 1.275, 0);
    doorPivot.add(rDoor);
    scene.add(doorPivot);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.8), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
    blade.position.set(rx - 1.5, y + 1.4, rz - 1.65);
    scene.add(blade);
    // Wirujący wentylator chłodzący w otwartej szafie rack
    const fan = new THREE.Group();
    fan.position.set(rx - 1.5, y + 2.05, rz - 1.45);
    const bladeMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    for (let fi = 0; fi < 4; fi++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.03), bladeMat);
      fin.rotation.z = (fi * Math.PI) / 4;
      fan.add(fin);
    }
    scene.add(fan);
    serverAnim = { doorPivot, blade, baseZ: rz - 1.65, fan };

    addBox(rx + 1.2, y, rz - 1.8, 1.2, 2.65, 1.15, new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    addFurnCollider(floor, rx + 1.2, rz - 1.8, 1.25, 1.2);
    const ledCols = [0x10b981, 0x38bdf8, 0xfbbf24, 0x10b981];
    ledCols.forEach((col, li) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.06), new THREE.MeshBasicMaterial({ color: col }));
      led.position.set(rx + 1.2, y + 2.15 - li * 0.28, rz - 1.2);
      led.userData.baseColor = col;
      scene.add(led);
      serverLeds.push(led);
    });

    taskStations["f5_serwerownia"] = { type: "server", heroX: rx - 1.5, heroZ: rz - 0.55, rotY: Math.PI, camDx: 1.55, camDy: 1.75, camDz: 1.45, lookDx: 0, lookDy: 1.25, lookDz: -1.1 };
  }

  function buildCentralElevatorAndStairsCore(L, sealSideWalls = false, isLockedFloor = false) {
    const y = L * FLOOR_H;

    // Hol Wind (x: -1.6..+0.8, z: -3.8..+3.8)
    addSlab(L, -1.6, 0.8, -3.8, 3.8, MAT.floorCorr);
    registerWalkBox(L, -1.6, 0.8, -3.8, 3.8, null, isLockedFloor ? `P${L} • Obca Firma (Brak dostępu)` : `P${L} • Hol Wind (2 Windy po LEWEJ) & Schody`);

    if (sealSideWalls) {
      // Na Parterze i piętrach zablokowanych: szczelne ściany wokół szybów wind (x=-4.8) i klatki (x=4.8) — zero cięcia kabin i zero widoku na WC!
      addSolidWallZ(L, -4.8, -3.8, 3.8, MAT.wallCore, true);
      addSolidWallZ(L, 4.8, -3.8, 3.8, MAT.wallCore, true);
      addSolidWallX(L, 3.8, -4.8, -1.6, MAT.wallCore, true);
      addSolidWallX(L, 3.8, 0.8, 4.8, MAT.wallCore, true);
      addSolidWallX(L, -3.8, -4.8, -1.6, MAT.wallCore, true);
      addSolidWallX(L, -3.8, 0.8, 4.8, MAT.wallCore, true);
      if (isLockedFloor) {
        addSolidWallX(L, 3.8, -1.6, 0.8, MAT.wallCore, true);
        addSolidWallX(L, -3.8, -1.6, 0.8, MAT.wallCore, true);
        const lockSign = new THREE.Mesh(
          new THREE.PlaneGeometry(2.2, 0.56),
          new THREE.MeshBasicMaterial({ map: makeSignTexture(`⛔ P${L} • OBCA FIRMA`, "#450a0a", "#fca5a5", "#ef4444", 28) })
        );
        lockSign.position.set(-0.4, y + 1.9, -3.66);
        scene.add(lockSign);
      } else {
        addWallOpeningX(L, 3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);
        addWallOpeningX(L, -3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);
      }
    } else {
      addSolidWallX(L, 3.8, -4.8, -1.6, MAT.wallCore);
      addSolidWallX(L, 3.8, 0.8, 4.8, MAT.wallCore);
      addWallOpeningX(L, 3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);
      addWallOpeningX(L, -3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);
    }

    // Dwie Windy na LEWEJ ścianie (x = -1.6, szyby x = -4.8..-1.6, drzwi patrzą w +X!)
    addSolidWallX(L, 0.0, -4.8, -1.6, MAT.wallCore, true);
    if (L === 0) addSlab(0, -4.8, -1.6, -3.8, 3.8, MAT.darkTrim, -0.05);

    addSolidWallZ(L, -1.6, -3.8, -2.75, MAT.wallCore, true);
    addSolidWallZ(L, -1.6, -1.05, 1.05, MAT.wallCore, true);
    addSolidWallZ(L, -1.6, 2.75, 3.8, MAT.wallCore, true);

    elevators.forEach((ev) => {
      const ez = ev.zCenter;
      addBox(-1.6, y + 2.35, ez, WALL_T, WALL_H - 2.35, 1.7, MAT.wallCore);
      const dMat = new THREE.MeshLambertMaterial({ color: isLockedFloor ? 0x450a0a : 0x64748b });
      const dL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dL.position.set(-1.6, y + 1.175, ez - 0.425);
      const dR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dR.position.set(-1.6, y + 1.175, ez + 0.425);
      scene.add(dL, dR);
      ev.doorL[L] = { mesh: dL, baseZ: ez - 0.425, locked: isLockedFloor };
      ev.doorR[L] = { mesh: dR, baseZ: ez + 0.425, locked: isLockedFloor };

      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 0.36),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(`WINDA ${ev.id === 0 ? "A" : "B"} • P${L}`, "#0f172a", isLockedFloor ? "#ef4444" : "#38bdf8", isLockedFloor ? "#ef4444" : "#38bdf8", 30) })
      );
      sign.position.set(-1.47, y + 2.75, ez);
      sign.rotation.y = Math.PI / 2;
      scene.add(sign);
      if (!isLockedFloor) {
        const upArr = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 3), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        upArr.position.set(-1.47, y + 2.76, ez + 0.9);
        upArr.rotation.y = Math.PI / 2;
        const dnArr = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 3), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        dnArr.position.set(-1.47, y + 2.72, ez - 0.9);
        dnArr.rotation.z = Math.PI;
        dnArr.rotation.y = Math.PI / 2;
        scene.add(upArr, dnArr);
        if (!ev.arrows) ev.arrows = {};
        ev.arrows[L] = { up: upArr, down: dnArr };
      }
    });

    // Klatka schodowa po PRAWEJ stronie holu (x: +0.8..+4.8, drzwi przy x = +0.8, z = +2.15)
    addDoorWallZ(`stair_d_${L}`, L, 0.8, -3.8, 3.8, 2.15, MAT.wallCore, false, 1.45, 2.25, isLockedFloor ? `🔒 P${L} Obca` : `SCHODY P${L}`, false, isLockedFloor);
    addSlab(L, 0.8, 4.8, 1.3, 3.8, MAT.floorCore);
    if (L === NUM_FLOORS - 1) addSlab(NUM_FLOORS, 0.8, 4.8, -3.8, 3.8, MAT.floorCore);
    if (L < NUM_FLOORS - 1) {
      buildZStairFlight(1.8, y, y + FLOOR_H / 2, 1.3, -1.5, 1.85);
      addBox(2.8, y + FLOOR_H / 2 - SLAB_T, -2.65, 4.0, SLAB_T, 2.3, MAT.floorCore);
      buildZStairFlight(3.8, y + FLOOR_H / 2, y + FLOOR_H, -1.5, 1.3, 1.85);
      addBox(2.8, y, -0.1, 0.16, WALL_H, 2.6, MAT.wallCore);
    }
  }

  function buildZStairFlight(cx, yStart, yEnd, zStart, zEnd, widthX) {
    const steps = 10;
    const stepLen = Math.abs(zEnd - zStart) / steps;
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sz = zStart + (zEnd - zStart) * t;
      const sy = yStart + (yEnd - yStart) * t;
      const m = new THREE.Mesh(new THREE.BoxGeometry(widthX, 0.2, stepLen + 0.04), MAT.floorCorr);
      m.position.set(cx, sy - 0.1, sz);
      scene.add(m);
    }
  }

  function buildElevatorCabs() {
    elevators.forEach((ev) => {
      const grp = new THREE.Group();
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 3.2), MAT.floorCorr);
      cabFloor.position.set(0, -0.07, 0);
      const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 3.2), MAT.darkTrim);
      cabCeil.position.set(0, 2.75, 0);
      const cabLight = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 1.3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      cabLight.position.set(0, 2.68, 0);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.75, 3.2), MAT.wallCore);
      backWall.position.set(-1.45, 1.375, 0);
      const sideA = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.75, 0.1), MAT.wallCore);
      sideA.position.set(0, 1.375, -1.55);
      const sideB = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.75, 0.1), MAT.wallCore);
      sideB.position.set(0, 1.375, 1.55);
      grp.add(cabFloor, cabCeil, cabLight, backWall, sideA, sideB);
      grp.position.set(-3.2, 0, ev.zCenter);
      scene.add(grp);
      ev.cabMesh = grp;
    });
  }

  function buildExteriorYard() {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshLambertMaterial({ color: 0x4d7c0f }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.15;
    scene.add(ground);

    const plazaFront = new THREE.Mesh(new THREE.BoxGeometry(62, 0.14, 18), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    plazaFront.position.set(0, -0.08, 20.0);
    const roadFront = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    roadFront.position.set(0, -0.08, 32.0);
    const plazaRear = new THREE.Mesh(new THREE.BoxGeometry(58, 0.14, 12), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    plazaRear.position.set(0, -0.08, -17.0);
    scene.add(plazaFront, roadFront, plazaRear);

    [-15.5, 15.5].forEach((px) => {
      addBox(px, -0.14, 16.5, 16.0, 0.45, 4.2, new THREE.MeshLambertMaterial({ color: 0x78716c }));
      addBox(px, 0.31, 16.5, 15.2, 0.12, 3.4, new THREE.MeshLambertMaterial({ color: 0x3f6212 }));
      addOutdoorCollider(px, 16.5, 16.0, 4.2);
    });

    // Zadaszenie wejścia + Wiata Palarni na placu frontowym (12.5, 22.8)
    addBox(0, 3.0, 12.1, 4.8, 0.16, 2.6, MAT.darkTrim);
    addBox(12.5, 0, 22.8, 4.4, 0.1, 3.2, new THREE.MeshLambertMaterial({ color: 0x64748b }));
    addBox(12.5, 2.35, 22.8, 4.4, 0.12, 3.2, MAT.darkTrim);
    const pSign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.56),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("🚬 PALARNIA MZDW", "#064e3b", "#a7f3d0", "#10b981", 26) })
    );
    pSign.position.set(12.5, 2.75, 21.15);
    pSign.rotation.y = Math.PI;
    scene.add(pSign);
    [[10.4, 21.3], [14.6, 21.3], [10.4, 24.3], [14.6, 24.3]].forEach(([cx, cz]) => {
      addBox(cx, 0, cz, 0.12, 2.35, 0.12, MAT.darkTrim);
      addOutdoorCollider(cx, cz, 0.25, 0.25);
    });

    [[-21, 21.5], [-8, 23.5], [21, 21.5], [-31, 6], [-31, -8], [31, 6], [31, -8]].forEach(([tx, tz], ti) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.8, 8), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
      trunk.position.set(tx, 1.3, tz);
      const crownPivot = new THREE.Group();
      crownPivot.position.set(tx, 2.7, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 1), new THREE.MeshLambertMaterial({ color: tx < -10 && tz > 15 ? 0x7f1d1d : 0x15803d }));
      crown.position.y = 0.85;
      crownPivot.add(crown);
      scene.add(trunk, crownPivot);
      exteriorTrees.push({ pivot: crownPivot, phase: ti * 1.15 });
      addOutdoorCollider(tx, tz, 0.6, 0.6);
    });
  }

  function buildCollectiblesAndCoffee3D() {
    // Ekspres do kawy w 501 Baza IT (Piętro 5: x = -24.2, z = 10.6)
    const y5 = 5 * FLOOR_H;
    addBox(COFFEE_POS.x, y5, COFFEE_POS.z, 1.1, 0.9, 0.8, new THREE.MeshLambertMaterial({ color: 0x334155 }));
    addBox(COFFEE_POS.x, y5 + 0.9, COFFEE_POS.z, 0.6, 0.65, 0.55, new THREE.MeshLambertMaterial({ color: 0x0f172a }));
    addBox(COFFEE_POS.x, y5 + 1.3, COFFEE_POS.z - 0.28, 0.2, 0.1, 0.05, new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    for (let si = 0; si < 4; si++) {
      const stMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.4 });
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 7), stMat);
      steam.position.set(COFFEE_POS.x, y5 + 1.65, COFFEE_POS.z - 0.1);
      scene.add(steam);
      coffeeSteam.push({ mesh: steam, phase: si * 0.25 });
    }
    addFurnCollider(5, COFFEE_POS.x, COFFEE_POS.z, 1.2, 0.9);

    const spots = [
      { id: "c_usb1", floor: 1, x: 9.0, z: -4.8, type: "budget", label: "💾 Zgubiony Pendrive (+15 pkt Budżetu)", color: 0x38bdf8 },
      { id: "c_kri2", floor: 2, x: -9.0, z: -4.8, type: "audit", label: "📜 Dokument KRI na korytarzu (+6% Audytu)", color: 0x10b981 },
      { id: "c_usb5", floor: 5, x: 9.0, z: 4.8, type: "budget", label: "💼 Podpisany Wniosek (+20 pkt Budżetu)", color: 0xfbbf24 },
      { id: "c_ton0", floor: 0, x: 2.2, z: -8.6, type: "stress", label: "☕ Paczka kawy z dostawy (-6% Stresu)", color: 0xa855f7 }
    ];
    spots.forEach((s) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: s.color }));
      m.position.set(s.x, s.floor * FLOOR_H + 0.9, s.z);
      scene.add(m);
      collectibles.push({ ...s, mesh: m, collected: false });
    });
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

  // --------------------------------------------------------------------------
  // FIZYKA — JEDNO ŹRÓDŁO PRAWDY (EXACT SAME COORDS AS 3D GEOMETRY!)
  // --------------------------------------------------------------------------
  function canStandAt(nx, nz, h, state) {
    const fl = h.floor;
    const af = h.activeFlightBase;
    const hf = h.halfFloor;

    if (fl === 0 && af === null && hf === null) {
      for (const oc of outdoorColliders) {
        if (nx >= oc.minX && nx <= oc.maxX && nz >= oc.minZ && nz <= oc.maxZ) return false;
      }
      if (nz > 11.16 && nz <= 34.0 && nx >= -32.0 && nx <= 32.0) return true;
      if (nz < -11.16 && nz >= -22.0 && nx >= -28.0 && nx <= 28.0) return true;
    }

    // Klatka schodowa po PRAWEJ (x: +0.8..+4.8, z: -3.8..+3.8)
    const inMainLanding = nx >= 1.1 && nx <= 4.5 && nz >= 1.3 && nz <= 3.45;
    const inHalfLanding = nx >= 1.1 && nx <= 4.5 && nz >= -3.45 && nz <= -1.5;
    const inFlight1 = nx >= 1.1 && nx <= 2.55 && nz >= -1.55 && nz <= 1.35;
    const inFlight2 = nx >= 3.05 && nx <= 4.5 && nz >= -1.55 && nz <= 1.35;

    if (inMainLanding && (af === null || Math.abs(h.y3d - fl * FLOOR_H) < 1.2)) return true;
    if (inHalfLanding && (hf !== null || af !== null)) return true;
    if (inFlight1) {
      if (af === null && hf === null && fl < NUM_FLOORS - 1) return true;
      if (hf !== null) return true;
      if (af !== null) {
        const ty = af * FLOOR_H + Math.max(0, Math.min(1, (1.3 - nz) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(h.y3d - ty) < 1.45) return true;
      }
    }
    if (inFlight2) {
      if (af === null && hf === null && fl > 0) return true;
      if (hf !== null) return true;
      if (af !== null) {
        const ty = (af + 0.5) * FLOOR_H + Math.max(0, Math.min(1, (nz + 1.5) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(h.y3d - ty) < 1.45) return true;
      }
    }

    if (af !== null || hf !== null) return false;

    for (const fc of furnColsByFloor[fl]) {
      if (nx >= fc.minX && nx <= fc.maxX && nz >= fc.minZ && nz <= fc.maxZ) return false;
    }

    // Dwie niezależne windy po LEWEJ
    const elevStates = state && state.elevators ? state.elevators : elevators;
    for (let i = 0; i < elevators.length; i++) {
      const es = elevStates[i] || elevators[i];
      if (!es.doorsClosed && Math.round(es.floor) === fl && ACCESSIBLE_FLOORS.includes(fl)) {
        const ez = elevators[i].zCenter;
        if (nx >= -4.35 && nx <= -1.9 && nz >= ez - 1.15 && nz <= ez + 1.15) return true;
        if (nx >= -2.1 && nx <= -1.15 && Math.abs(nz - ez) <= 0.6) return true;
      }
    }

    // Zamknięte drzwi są FIZYCZNIE nieprzekraczalne tylko przy ręcznym sterowaniu WASD (AI i wysłani bohaterowie otwierają sami!)
    const isPlayerHero = !state || !h || (h.id === state.selectedHeroId && h.aiPhase !== "walking");
    if (isPlayerHero) {
      for (const d of doorBridgesByFloor[fl]) {
        if (!d.doorId) continue;
        const rd = roomDoors[d.doorId];
        if (!rd || rd.isOpen) continue;
        const pad = PLAYER_RADIUS + 0.08;
        if (!rd.rotated) {
          if (Math.abs(nx - rd.x) < rd.openW / 2 + 0.18 && Math.abs(nz - rd.z) < pad) {
            if (Math.abs(nz - rd.z) <= Math.abs(h.z3d - rd.z) + 0.001) return false;
          }
        } else {
          if (Math.abs(nz - rd.z) < rd.openW / 2 + 0.18 && Math.abs(nx - rd.x) < pad) {
            if (Math.abs(nx - rd.x) <= Math.abs(h.x3d - rd.x) + 0.001) return false;
          }
        }
      }
    }

    for (const b of walkBoxesByFloor[fl]) {
      if (nx >= b.minX && nx <= b.maxX && nz >= b.minZ && nz <= b.maxZ) return true;
    }
    for (const d of doorBridgesByFloor[fl]) {
      if (nx >= d.minX && nx <= d.maxX && nz >= d.minZ && nz <= d.maxZ) {
        if (!d.doorId || !isPlayerHero) return true;
        const rd = roomDoors[d.doorId];
        if (rd && rd.isOpen) return true;
      }
    }
    return false;
  }

  function updateStairHeight(h) {
    const insideStair = h.x3d >= 0.8 && h.x3d <= 4.8 && h.z3d >= -3.8 && h.z3d <= 3.8;
    if (!insideStair || h.z3d > 1.3) {
      if (h.activeFlightBase !== null) {
        h.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(h.y3d / FLOOR_H)));
        h.activeFlightBase = null;
      }
      h.halfFloor = null;
      h.y3d = h.floor * FLOOR_H;
    } else if (h.z3d < -1.5) {
      if (h.activeFlightBase !== null) {
        h.halfFloor = h.activeFlightBase;
        h.activeFlightBase = null;
      }
      if (h.halfFloor !== null) h.y3d = (h.halfFloor + 0.5) * FLOOR_H;
    } else {
      if (h.x3d <= 2.8) {
        if (h.activeFlightBase === null) {
          h.activeFlightBase = h.halfFloor !== null ? h.halfFloor : h.floor;
          h.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (1.3 - h.z3d) / 2.8));
        h.y3d = h.activeFlightBase * FLOOR_H + t * (FLOOR_H / 2);
      } else {
        if (h.activeFlightBase === null) {
          h.activeFlightBase = h.halfFloor !== null ? h.halfFloor : Math.max(0, h.floor - 1);
          h.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (h.z3d + 1.5) / 2.8));
        h.y3d = (h.activeFlightBase + 0.5) * FLOOR_H + t * (FLOOR_H / 2);
      }
      h.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(h.y3d / FLOOR_H)));
    }
  }

  function getRoomAt(x, z, floor) {
    if (floor === 0 && z > 10.8 && Math.hypot(x - 12.5, z - 22.8) < 5.0) return "f0_palarnia";
    for (const m of roomMetaByFloor[floor]) {
      if (m.id && x >= m.x1 && x <= m.x2 && z >= m.z1 && z <= m.z2) return m.id;
    }
    return null;
  }

  function init(containerEl, data) {
    dataRef = data;
    container = containerEl;
    container.innerHTML = "";

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93c5fd);
    scene.fog = new THREE.FogExp2(0xbfdbfe, 0.002);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 600;
    camera = new THREE.PerspectiveCamera(70, w / h, 0.15, 280);

    renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.72));
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.35));
    const sun = new THREE.DirectionalLight(0xfffbeb, 0.65);
    sun.position.set(32, 55, 36);
    scene.add(sun);

    elevators = [
      { id: 0, name: "Winda A (Bliska)", zCenter: 1.9, floor: 5, targetFloor: 5, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {}, arrows: {} },
      { id: 1, name: "Winda B (Daleka)", zCenter: -1.9, floor: 1, targetFloor: 1, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {}, arrows: {} }
    ];
    serverLeds = [];
    ticketBeacons = {};
    goldArrows = {};
    roomDoors = {};
    repairFx = {};
    roomScreens = {};
    taskStations = {};
    npcList = [];
    corridorLamps = [];
    hangingLamps = [];
    exteriorTrees = [];
    xmasBaubles = [];
    coffeeSteam = [];
    collectibles = [];
    outdoorColliders = [];
    wallRecords = [];
    walkBoxesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    doorBridgesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    furnColsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    roomMetaByFloor = Array.from({ length: NUM_FLOORS }, () => []);

    initMaterials();
    buildExteriorYard();
    buildParterFloor();
    for (let fl = 1; fl < NUM_FLOORS; fl++) buildUpperFloor(fl);
    buildElevatorCabs();
    buildCollectiblesAndCoffee3D();
    buildHeroes3D(data);

    window.addEventListener("resize", () => {
      if (!container || !renderer || !camera) return;
      const cw = container.clientWidth, ch = container.clientHeight;
      if (!cw || !ch) return;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });

    const canvas = renderer.domElement;
    const stopDrag = () => {
      camState.isDragging = false;
      document.body.classList.remove("camera-dragging");
      if (document.pointerLockElement === canvas && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
    };
    canvas.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      camState.isDragging = true;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      document.body.classList.add("camera-dragging");
      if (canvas.requestPointerLock) {
        try {
          const p = canvas.requestPointerLock();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      }
    });
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("blur", stopDrag);
    document.addEventListener("pointerlockchange", () => {
      if (document.pointerLockElement !== canvas) {
        camState.isDragging = false;
        document.body.classList.remove("camera-dragging");
      }
    });
    window.addEventListener("mousemove", (e) => {
      const locked = document.pointerLockElement === canvas;
      if (!locked && !camState.isDragging) return;
      const dx = locked ? (e.movementX || 0) : (e.clientX - camState.lastX);
      const dy = locked ? (e.movementY || 0) : (e.clientY - camState.lastY);
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      if (locked && (Math.abs(dx) > 180 || Math.abs(dy) > 180)) return;
      camState.yaw -= dx * 0.0042;
      camState.pitch = Math.max(-1.15, Math.min(1.15, camState.pitch - dy * 0.0036));
    });
  }

  function triggerGTASwitch(hero) {
    camState.switching = true;
    camState.switchPhase = "up";
    camState.switchTimer = 0;
    camState.yaw = hero.rotY !== undefined ? Math.PI + hero.rotY : 0;
    camState.pitch = 0;
  }

  function showSpeech3D(heroId, text) {
    const hm = heroMeshes[heroId];
    if (!hm) return;
    if (hm.bubbleSprite) hm.group.remove(hm.bubbleSprite);
    const spr = makeBubbleSprite(text);
    spr.position.set(0, 1.32 * hm.heightScale, 0);
    hm.group.add(spr);
    hm.bubbleSprite = spr;
    hm.bubbleTimer = 3.8;
  }

  function showNPCSpeech3D(npcRef, text) {
    if (!npcRef || !npcRef.group) return;
    if (npcRef.bubbleSprite) npcRef.group.remove(npcRef.bubbleSprite);
    const spr = makeBubbleSprite(text);
    spr.position.set(0, 1.32 * (npcRef.heightScale || 1), 0);
    npcRef.group.add(spr);
    npcRef.bubbleSprite = spr;
    npcRef.bubbleTimer = 3.8;
  }

  function update(dt, state, timeSec) {
    if (!renderer || !scene || !camera) return;

    if (xmasStar) {
      xmasStar.rotation.y += dt * 1.4;
      xmasStar.scale.setScalar(1 + Math.sin(timeSec * 3.5) * 0.08);
    }
    xmasBaubles.forEach((b, bi) => {
      b.scale.setScalar(0.9 + Math.sin(timeSec * 3.0 + bi * 1.3) * 0.14);
    });
    hangingLamps.forEach((l) => {
      l.pivot.rotation.z = Math.sin(timeSec * 0.85 + l.phase) * 0.025;
      l.pivot.rotation.x = Math.cos(timeSec * 0.65 + l.phase) * 0.018;
    });
    exteriorTrees.forEach((t) => {
      t.pivot.rotation.z = Math.sin(timeSec * 1.15 + t.phase) * 0.045;
      t.pivot.rotation.x = Math.cos(timeSec * 0.8 + t.phase) * 0.03;
    });
    const y5Steam = 5 * FLOOR_H + 1.55;
    coffeeSteam.forEach((s) => {
      const age = (timeSec * 0.45 + s.phase) % 1;
      s.mesh.position.set(
        COFFEE_POS.x + Math.sin(timeSec * 2.2 + s.phase * 12) * 0.08,
        y5Steam + age * 0.72,
        COFFEE_POS.z - 0.1 + Math.cos(timeSec * 1.8 + s.phase * 9) * 0.05
      );
      s.mesh.scale.setScalar(0.55 + age * 1.6);
      s.mesh.material.opacity = (1 - age) * 0.36;
    });

    const srvAlert = state.crisisActive || state.tickets.some((t) => t.category === "server");
    serverLeds.forEach((led, i) => {
      const blink = Math.sin(timeSec * (srvAlert ? 14 : 4.5) + i * 1.9) > -0.25;
      led.visible = blink;
      led.material.color.setHex(srvAlert ? (i % 2 === 0 ? 0xef4444 : 0xf97316) : (led.userData.baseColor || 0x10b981));
    });

    Object.keys(ticketBeacons).forEach((rid) => {
      const b = ticketBeacons[rid];
      const t = state.tickets.find((tk) => tk.roomId === rid);
      if (t) {
        const urgent = t.timeLeft / t.maxTime < 0.3;
        b.visible = true;
        b.rotation.y += dt * (urgent ? 4.5 : 2.8);
        b.scale.setScalar(1 + Math.sin(timeSec * (urgent ? 9 : 4)) * (urgent ? 0.18 : 0.1));
        b.material.color.setHex(urgent ? 0xef4444 : 0xf59e0b);
      } else b.visible = false;
    });

    Object.keys(goldArrows).forEach((rid) => {
      const arr = goldArrows[rid];
      const show = state.kingaVisionTimer > 0 && state.kingaVisionRooms && state.kingaVisionRooms.includes(rid);
      arr.visible = show;
      if (show) {
        arr.rotation.y += dt * 3.5;
        arr.position.y = arr.userData.baseY + Math.sin(timeSec * 6) * 0.16;
      }
    });

    // Drzwi obrotowe: gracz otwiera/zamyka ręcznie przyciskiem [E]; AI i wysłani bohaterowie otwierają automatycznie!
    Object.keys(roomDoors).forEach((rid) => {
      const d = roomDoors[rid];
      if (d.locked) { d.pivot.rotation.y = 0; return; }
      let aiNear = null, best = 999;
      state.heroes.forEach((h) => {
        if (h.id === state.selectedHeroId && h.aiPhase !== "walking") return;
        if (Math.abs(h.y3d - d.y) < 1.4) {
          const dist = Math.hypot(h.x3d - d.x, h.z3d - d.z);
          if (dist < best) { best = dist; aiNear = h; }
        }
      });
      if (aiNear && best < 2.55) {
        d.swingSign = d.inwardSign;
        d.aiHold = 0.85;
      } else if (d.aiHold > 0) {
        d.aiHold = Math.max(0, d.aiHold - dt);
      }
      d.isOpen = !!d.manualOpen || d.aiHold > 0;
      const target = d.isOpen ? d.inwardSign * Math.PI * 0.48 : 0;
      d.openAngle = damp(d.openAngle, target, d.isOpen ? 10 : 8, dt);
      d.pivot.rotation.y = d.openAngle;
    });

    const lampCol = srvAlert && Math.sin(timeSec * 6) > 0.2 ? 0xfca5a5 : 0xf8fafc;
    corridorLamps.forEach((l) => l.material.color.setHex(lampCol));

    collectibles.forEach((c) => {
      c.mesh.visible = !c.collected;
      if (!c.collected) {
        c.mesh.rotation.y += dt * 2.4;
        c.mesh.position.y = c.floor * FLOOR_H + 0.9 + Math.sin(timeSec * 3.2 + c.x) * 0.14;
      }
    });

    // Dwie niezależne windy (A i B) + strzałki kierunku + sprężyste tłumienie
    const elevStates = state.elevators || elevators;
    elevators.forEach((ev, idx) => {
      const es = elevStates[idx] || ev;
      const moving = es.ridePhase === "moving";
      const movingUp = moving && es.targetFloor > es.floor;
      const movingDn = moving && es.targetFloor < es.floor;
      if (ev.cabMesh) {
        const bounce = es.ridePhase === "opening" ? Math.sin(timeSec * 22) * 0.015 : 0;
        ev.cabMesh.position.y = es.floor * FLOOR_H + bounce;
      }
      const activeFl = Math.round(es.floor);
      Object.keys(ev.doorL).forEach((flKey) => {
        const fl = Number(flKey);
        const dl = ev.doorL[fl], dr = ev.doorR[fl];
        if (!dl || !dr) return;
        const nearHero = !dl.locked && fl === activeFl && state.heroes.some((h) => h.floor === fl && h.x3d > -4.6 && h.x3d < 0.8 && Math.abs(h.z3d - ev.zCenter) < 2.25);
        const openAmt = !es.doorsClosed && nearHero ? 0.8 : 0.0;
        dl.mesh.position.z = damp(dl.mesh.position.z, dl.baseZ - openAmt, 9, dt);
        dr.mesh.position.z = damp(dr.mesh.position.z, dr.baseZ + openAmt, 9, dt);
        if (ev.arrows && ev.arrows[fl]) {
          ev.arrows[fl].up.material.color.setHex(movingUp ? 0x10b981 : 0x1e293b);
          ev.arrows[fl].down.material.color.setHex(movingDn ? 0xf59e0b : 0x1e293b);
        }
      });
    });

    // Animacje Serwerowni (drzwi szafy, serwer blade, wentylator) / Plotera (papier + głowica) / Monitorów
    const srvBusy = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === "f5_serwerownia");
    if (serverAnim.doorPivot && serverAnim.blade) {
      serverAnim.doorPivot.rotation.y = damp(serverAnim.doorPivot.rotation.y, srvBusy ? -Math.PI * 0.52 : 0, 5.5, dt);
      const pullOff = srvBusy ? 0.52 + Math.sin(timeSec * 2.5) * 0.06 : 0;
      serverAnim.blade.position.z = damp(serverAnim.blade.position.z, serverAnim.baseZ + pullOff, 5.5, dt);
    }
    if (serverAnim.fan) {
      serverAnim.fan.rotation.z += dt * (srvBusy ? 18 : 6);
    }
    const pltBusy = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === "f5_ploter");
    if (plotterAnim.paper) {
      plotterAnim.paper.position.z = pltBusy ? plotterAnim.baseZ - Math.abs(Math.sin(timeSec * 2.8)) * 0.3 : plotterAnim.baseZ;
    }
    if (plotterAnim.carriage) {
      plotterAnim.carriage.position.x = plotterAnim.baseX + (pltBusy ? Math.sin(timeSec * 5.2) * 0.95 : 0);
    }
    Object.keys(roomScreens).forEach((rid) => {
      const sc = roomScreens[rid];
      const working = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      sc.mesh.material.map = working ? sc.workTex : sc.normalTex;
    });
    Object.keys(repairFx).forEach((rid) => {
      const fx = repairFx[rid];
      const working = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      fx.group.visible = working;
      if (working) fx.gear.rotation.z += dt * 4;
    });

    // NPC-e: oddychanie, mruganie, pisanie, rozglądanie się i REALISTYCZNY krok przy ustępowaniu miejsca!
    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    npcList.forEach((npc, ni) => {
      const heroTakingSeat = npc.isPrimaryWorker && state.heroes.some((h) => h.aiPhase === "working" && h.roomId === npc.roomId);
      const tx = heroTakingSeat ? npc.standX : npc.seatX;
      const tz = heroTakingSeat ? npc.standZ : npc.seatZ;
      const dx = tx - npc.curX;
      const dz = tz - npc.curZ;
      const dist = Math.hypot(dx, dz);
      npc.curX = damp(npc.curX, tx, 5.5, dt);
      npc.curZ = damp(npc.curZ, tz, 5.5, dt);
      npc.group.position.x = npc.curX;
      npc.group.position.z = npc.curZ;
      npc.group.rotation.y = npc.seatRotY;
      updateBlink(npc, timeSec);

      if (npc.bubbleTimer > 0) {
        npc.bubbleTimer -= dt;
        if (npc.bubbleTimer <= 0 && npc.bubbleSprite) {
          npc.group.remove(npc.bubbleSprite);
          npc.bubbleSprite = null;
        }
      }

      if (dist > 0.08) {
        // NPC faktycznie idzie krokami, ustępując bohaterowi miejsca!
        applyStandPose(npc, npc.y, dt);
        npc.walkPhase += dt * 9.5;
        const p = npc.walkPhase;
        npc.leftLeg.rotation.x = Math.sin(p) * 0.45;
        npc.rightLeg.rotation.x = -Math.sin(p) * 0.45;
        npc.leftKnee.rotation.x = Math.max(0, -Math.sin(p)) * 0.55;
        npc.rightKnee.rotation.x = Math.max(0, Math.sin(p)) * 0.55;
        npc.leftArm.rotation.x = -Math.sin(p) * 0.35;
        npc.rightArm.rotation.x = Math.sin(p) * 0.35;
        npc.leftElbow.rotation.x = -0.35;
        npc.rightElbow.rotation.x = -0.35;
        npc.torsoGroup.rotation.x = 0.06;
        npc.torsoGroup.position.y = 0.78 + Math.abs(Math.sin(p)) * 0.03;
      } else if (!heroTakingSeat && npc.isSeatedNPC) {
        applySitPose(npc, npc.y, dt);
        const breath = Math.sin(timeSec * 1.9 + ni * 1.1);
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.78 + breath * 0.012, 8, dt);
        npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.08, 8, dt);
        npc.torsoGroup.rotation.z = damp(npc.torsoGroup.rotation.z, 0, 8, dt);
        const typeWave = Math.sin(timeSec * 11 + ni * 2.3);
        npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.58 + typeWave * 0.05, 10, dt);
        npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.58 - typeWave * 0.05, 10, dt);
        npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.95 + Math.cos(timeSec * 14 + ni) * 0.14, 12, dt);
        npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.95 - Math.cos(timeSec * 14 + ni) * 0.14, 12, dt);
        // Rozglądanie się w stronę aktywnego bohatera gdy podejdzie blisko!
        let targetHeadY = Math.sin(timeSec * 0.7 + ni * 1.7) * 0.24;
        if (activeHero && activeHero.floor === Math.round(npc.y / FLOOR_H) && Math.hypot(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) < 3.8) {
          const toHero = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - npc.seatRotY;
          const wrap = Math.atan2(Math.sin(toHero), Math.cos(toHero));
          targetHeadY = Math.max(-0.75, Math.min(0.75, wrap));
        }
        npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, targetHeadY, 6, dt);
        npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.08 + breath * 0.03, 6, dt);
      } else {
        applyStandPose(npc, npc.y, dt);
        const breath = Math.sin(timeSec * 1.8 + ni * 0.9);
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.78 + breath * 0.012, 8, dt);
        npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0, 8, dt);
        npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.15, 8, dt);
        npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.15, 8, dt);
        npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.25, 8, dt);
        npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.25, 8, dt);
        npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 1.3 + ni) * 0.28, 6, dt);
      }
    });

    const mirekHero = state.heroes.find((x) => x.id === "mirek");
    const mirekSwagCam = mirekHero && mirekHero.isSmoking && state.selectedHeroId === "mirek";
    const taskCamActive = activeHero && activeHero.aiPhase === "working" && !camState.switching;

    state.heroes.forEach((h, hi) => {
      const hm = heroMeshes[h.id];
      if (!hm) return;
      hm.group.position.x = h.x3d;
      hm.group.position.z = h.z3d;
      hm.group.rotation.y = h.rotY || 0;
      hm.group.visible = camState.switching || h.id !== state.selectedHeroId || (h.id === "mirek" && h.isSmoking) || (h.id === state.selectedHeroId && h.aiPhase === "working");
      updateBlink(hm, timeSec);
      hm.carryBoxes.visible = h.busyTimer > 0;
      if (hm.phoneProp) hm.phoneProp.visible = !!h.afk;

      if (hm.bubbleTimer > 0) {
        hm.bubbleTimer -= dt;
        if (hm.bubbleTimer <= 0 && hm.bubbleSprite) { hm.group.remove(hm.bubbleSprite); hm.bubbleSprite = null; }
      }

      // Specjalna realistyczna animacja palenia i tańca Swag Life Mirka!
      if (h.id === "mirek" && hm.swagExtras) {
        const sx = hm.swagExtras;
        sx.cigGroup.visible = !!h.isSmoking;
        sx.smokeGroup.visible = !!h.isSmoking;
        sx.swagShades.visible = !!h.isSmoking;
        sx.goldChain.visible = !!h.isSmoking;
        if (h.isSmoking) {
          applyStandPose(hm, h.y3d, dt);
          const puffCycle = (timeSec * 0.45) % 1; // 0..0.38 zaciąganie, 0.38..1 wypuszczanie dymu
          const inhaling = puffCycle < 0.38;
          const inhaleAmt = inhaling ? Math.sin((puffCycle / 0.38) * Math.PI) : 0;
          sx.emberMat.color.setHex(inhaleAmt > 0.45 ? 0xfef08a : 0xf97316);
          sx.smokePuffs.forEach((puff, pi) => {
            const age = (timeSec * 0.55 + pi / sx.smokePuffs.length) % 1;
            puff.position.set(
              (inhaleAmt > 0.3 ? 0.08 : 0.34) + Math.sin(timeSec * 2.6 + pi * 1.4) * 0.14,
              0.78 + age * 1.25,
              0.38 + age * 0.25
            );
            puff.scale.setScalar(0.55 + age * 1.9);
            puff.material.opacity = (1 - age) * 0.52;
          });
          const groove = Math.sin(timeSec * 5.2);
          hm.torsoGroup.position.y = 0.78 + Math.abs(groove) * 0.045;
          hm.torsoGroup.rotation.z = groove * 0.1;
          hm.torsoGroup.rotation.x = 0.06;
          hm.torsoGroup.rotation.y = Math.cos(timeSec * 2.6) * 0.15;
          hm.headGroup.rotation.x = -0.05 + inhaleAmt * -0.14 + Math.sin(timeSec * 5.2) * 0.06;
          hm.headGroup.rotation.y = Math.sin(timeSec * 2.6) * 0.22;
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.55 + Math.sin(timeSec * 5.2) * 0.35, 10, dt);
          hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.28 + Math.cos(timeSec * 5.2) * 0.14, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.95, 10, dt);
          // Prawa ręka z papierosem podnosi się płynnie do ust i opada!
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.78 - inhaleAmt * 0.85, 12, dt);
          hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.12 - inhaleAmt * 0.22, 12, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.75 - inhaleAmt * 0.7, 12, dt);
          hm.leftLeg.rotation.x = Math.sin(timeSec * 5.2) * 0.22;
          hm.rightLeg.rotation.x = -Math.sin(timeSec * 5.2) * 0.22;
          hm.leftKnee.rotation.x = Math.max(0, Math.sin(timeSec * 5.2)) * 0.35;
          hm.rightKnee.rotation.x = Math.max(0, -Math.sin(timeSec * 5.2)) * 0.35;
          return;
        }
      }

      // Reset przechyłów po wyjściu z trybu fajki
      if (h.busyTimer > 0) {
        // Noszenie 4 pudeł papieru od Kingi
        applyStandPose(hm, h.y3d, dt);
        const bob = h.isMoving ? Math.abs(Math.sin(timeSec * 10)) * 0.04 : Math.sin(timeSec * 2) * 0.01;
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.78 + bob, 10, dt);
        hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, -0.07, 8, dt);
        hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
        hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, 0, 8, dt);
        hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.72, 10, dt);
        hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.72, 10, dt);
        hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.95, 10, dt);
        hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.95, 10, dt);
        hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.12, 8, dt);
        hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, 0, 8, dt);
      } else if (h.afk) {
        // AFK: przeglądanie Tindera w telefonie!
        applyStandPose(hm, h.y3d, dt);
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.78 + Math.sin(timeSec * 1.8) * 0.01, 8, dt);
        hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.06, 8, dt);
        hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
        hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.78, 10, dt);
        hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.95, 10, dt);
        const swipe = Math.sin(timeSec * 3.8);
        hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.82, 10, dt);
        hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.92 + swipe * 0.14, 12, dt);
        hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.25 + Math.max(0, swipe) * 0.18, 12, dt);
        hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.28, 8, dt);
        hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, 0.1 + swipe * 0.04, 8, dt);
      } else if (h.aiPhase === "working") {
        const st = taskStations[h.roomId];
        if (st && st.type === "server") {
          // Praca w szafie rack: wysuwanie/wsuwanie serwera blade!
          applyStandPose(hm, h.y3d, dt);
          const pull = Math.sin(timeSec * 2.5);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.12 - pull * 0.06, 8, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.78 + Math.sin(timeSec * 2.5) * 0.02, 8, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -1.1 + pull * 0.18, 10, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.1 - pull * 0.12, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.45 + pull * 0.25, 10, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.55 - pull * 0.2, 10, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.05 + Math.sin(timeSec * 1.9) * 0.06, 8, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.6) * 0.15, 8, dt);
        } else if (st && st.type === "plotter") {
          // Delikatne wyciąganie arkusza A0 z plotera Canon!
          applyStandPose(hm, h.y3d, dt);
          const pull = Math.sin(timeSec * 2.8);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.1 - Math.abs(pull) * 0.1, 8, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.92 + pull * 0.14, 10, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.92 + pull * 0.14, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.55 - pull * 0.22, 10, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.55 - pull * 0.22, 10, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.18, 8, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 2.0) * 0.18, 8, dt);
        } else if (st && st.type === "stand") {
          // Stojąca naprawa (np. skaner w 004)
          applyStandPose(hm, h.y3d, dt);
          const f = Math.sin(timeSec * 8);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.1, 8, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.78 + f * 0.08, 10, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.78 - f * 0.08, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.7 + Math.cos(timeSec * 9) * 0.15, 10, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.7 - Math.cos(timeSec * 9) * 0.15, 10, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.15, 8, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.5) * 0.2, 8, dt);
        } else {
          // Realistyczne siedzenie i szybkie pisanie na klawiaturze
          applySitPose(hm, h.y3d, dt);
          const typeL = Math.sin(timeSec * 19 + hi);
          const typeR = Math.cos(timeSec * 21 + hi);
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.78 + Math.sin(timeSec * 2.2) * 0.012, 8, dt);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.12, 8, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.64 + typeL * 0.04, 14, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.64 + typeR * 0.04, 14, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.96 + typeL * 0.18, 16, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.96 + typeR * 0.18, 16, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.12 + Math.sin(timeSec * 3.1) * 0.04, 8, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.7 + hi) * 0.16, 8, dt);
        }
      } else {
        applyStandPose(hm, h.y3d, dt);
        if (h.isMoving) {
          const sprinting = h.buffTimer > 0;
          const freq = sprinting ? 14.5 : 10.2;
          const amp = sprinting ? 0.72 : 0.56;
          hm.walkPhase += dt * freq;
          const p = hm.walkPhase;
          const legSwing = Math.sin(p) * amp;
          hm.leftLeg.rotation.x = legSwing;
          hm.rightLeg.rotation.x = -legSwing;
          // Kolana zginają się wyłącznie do tyłu podczas przenoszenia nogi!
          hm.leftKnee.rotation.x = Math.max(0, -Math.sin(p)) * (sprinting ? 0.95 : 0.72);
          hm.rightKnee.rotation.x = Math.max(0, Math.sin(p)) * (sprinting ? 0.95 : 0.72);
          // Przeciwny wymach ramion + zgięte łokcie
          hm.leftArm.rotation.x = -legSwing * 0.78;
          hm.rightArm.rotation.x = legSwing * 0.78;
          hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.04, 10, dt);
          hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.04, 10, dt);
          hm.leftElbow.rotation.x = -0.32 - Math.max(0, Math.sin(p)) * (sprinting ? 0.65 : 0.35);
          hm.rightElbow.rotation.x = -0.32 - Math.max(0, -Math.sin(p)) * (sprinting ? 0.65 : 0.35);
          // Sprężysty krok, pochylenie tułowia i skręt barków
          hm.torsoGroup.position.y = 0.78 + Math.abs(Math.sin(p)) * (sprinting ? 0.075 : 0.048);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, sprinting ? 0.18 : 0.08, 10, dt);
          hm.torsoGroup.rotation.y = -Math.sin(p) * (sprinting ? 0.12 : 0.07);
          hm.torsoGroup.rotation.z = Math.cos(p) * 0.03;
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(p) * 0.04, 8, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, sprinting ? -0.08 : -0.03, 8, dt);
          if (hm.ponyGroup) {
            hm.ponyGroup.rotation.z = Math.cos(p) * 0.25;
            hm.ponyGroup.rotation.x = 0.18 + Math.abs(Math.sin(p)) * 0.22;
          }
        } else {
          // Realistyczne oddychanie, przenoszenie ciężaru i rozglądanie (zwłaszcza czekając na windę!)
          const breath = Math.sin(timeSec * 1.9 + hi * 1.3);
          const sway = Math.sin(timeSec * 0.7 + hi * 2.1);
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.78 + breath * 0.015, 8, dt);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.015 * breath, 8, dt);
          hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, sway * 0.04, 8, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, sway * 0.02, 8, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.04 + breath * 0.03, 8, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.04 - breath * 0.03, 8, dt);
          hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.06, 8, dt);
          hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.06, 8, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.18, 8, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.18, 8, dt);
          const lookAmp = h.aiPhase === "waiting_elev" ? 0.42 : 0.22;
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 0.9 + hi) * lookAmp, 6, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, h.aiPhase === "waiting_elev" ? -0.12 : breath * 0.025, 6, dt);
          if (hm.ponyGroup) {
            hm.ponyGroup.rotation.z = damp(hm.ponyGroup.rotation.z, sway * 0.08, 6, dt);
            hm.ponyGroup.rotation.x = damp(hm.ponyGroup.rotation.x, 0.04, 6, dt);
          }
        }
      }
    });

    if (activeHero) {
      // Dynamiczny lekki FOV boost podczas sprintu (kawa / Bieg z Tonerem)
      const targetFov = (!mirekSwagCam && !taskCamActive && activeHero.isMoving && activeHero.buffTimer > 0) ? 74 : 70;
      if (Math.abs(camState.fov - targetFov) > 0.05) {
        camState.fov = damp(camState.fov, targetFov, 7, dt);
        camera.fov = camState.fov;
        camera.updateProjectionMatrix();
      }

      if (mirekSwagCam && !camState.switching) {
        camState.swagOrbitAngle += dt * 0.55;
        const dist = 3.6;
        const target = new THREE.Vector3(activeHero.x3d, activeHero.y3d + 1.38, activeHero.z3d);
        const camP = new THREE.Vector3(
          activeHero.x3d + Math.sin(camState.swagOrbitAngle) * dist,
          activeHero.y3d + 1.72 + Math.sin(timeSec * 1.4) * 0.14,
          activeHero.z3d + Math.cos(camState.swagOrbitAngle) * dist
        );
        camState.currentPos.lerp(camP, 1 - Math.exp(-6 * dt));
        camState.currentLook.lerp(target, 1 - Math.exp(-8 * dt));
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderer.render(scene, camera);
        return;
      }

      if (taskCamActive) {
        const st = taskStations[activeHero.roomId] || { camDx: 1.5, camDy: 1.72, camDz: -1.4, lookDx: 0, lookDy: 1.05, lookDz: 0.45 };
        const driftX = Math.sin(timeSec * 0.9) * 0.04;
        const driftY = Math.cos(timeSec * 1.3) * 0.025;
        const desiredPos = new THREE.Vector3(activeHero.x3d + st.camDx + driftX, activeHero.y3d + st.camDy + driftY, activeHero.z3d + st.camDz);
        const desiredLook = new THREE.Vector3(activeHero.x3d + st.lookDx, activeHero.y3d + st.lookDy, activeHero.z3d + st.lookDz);
        camState.currentPos.lerp(desiredPos, 1 - Math.exp(-7 * dt));
        camState.currentLook.lerp(desiredLook, 1 - Math.exp(-9 * dt));
        const hmActive = heroMeshes[activeHero.id];
        if (hmActive) {
          const headCenter = new THREE.Vector3(activeHero.x3d, activeHero.y3d + 1.5, activeHero.z3d);
          if (camState.currentPos.distanceTo(headCenter) < 1.15) hmActive.group.visible = false;
        }
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderer.render(scene, camera);
        return;
      }

      // Realistyczne kołysanie kamery FPP (head-bob przy chodzeniu + subtelny oddech na postoju!)
      const bobTarget = activeHero.isMoving ? (activeHero.buffTimer > 0 ? 1.45 : 1.0) : 0.0;
      camState.bobAmp = damp(camState.bobAmp, bobTarget, 10, dt);
      if (activeHero.isMoving) camState.bobPhase += dt * (activeHero.buffTimer > 0 ? 14.5 : 10.2);
      const bobY = Math.sin(camState.bobPhase * 2) * 0.03 * camState.bobAmp + Math.sin(timeSec * 1.9) * 0.008;
      const rightX = Math.cos(camState.yaw);
      const rightZ = -Math.sin(camState.yaw);
      const bobSide = Math.cos(camState.bobPhase) * 0.016 * camState.bobAmp;

      const eyeH = activeHero.id === "maciek2" ? 1.92 : 1.65;
      const eyePos = new THREE.Vector3(activeHero.x3d + rightX * bobSide, activeHero.y3d + eyeH + bobY, activeHero.z3d + rightZ * bobSide);
      const lookDir = new THREE.Vector3(
        -Math.sin(camState.yaw) * Math.cos(camState.pitch),
        Math.sin(camState.pitch),
        -Math.cos(camState.yaw) * Math.cos(camState.pitch)
      );
      const eyeLook = eyePos.clone().add(lookDir);

      if (camState.switching) {
        camState.switchTimer += dt;
        if (camState.switchPhase === "up") {
          camState.currentPos.lerp(new THREE.Vector3(camState.currentPos.x, 34, 24), Math.min(1, dt * 8));
          if (camState.switchTimer > 0.2) { camState.switchPhase = "pan"; camState.switchTimer = 0; }
        } else if (camState.switchPhase === "pan") {
          camState.currentPos.lerp(new THREE.Vector3(eyePos.x, 34, 24), Math.min(1, dt * 9));
          camState.currentLook.lerp(eyePos, Math.min(1, dt * 9));
          if (camState.switchTimer > 0.22) { camState.switchPhase = "down"; camState.switchTimer = 0; }
        } else {
          camState.currentPos.lerp(eyePos, Math.min(1, dt * 11));
          camState.currentLook.lerp(eyeLook, Math.min(1, dt * 11));
          if (camState.switchTimer > 0.24) camState.switching = false;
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

  function getNearestDoor(h, maxDist = 1.85) {
    const fwdX = -Math.sin(camState.yaw);
    const fwdZ = -Math.cos(camState.yaw);
    let best = null, bestScore = 999;
    Object.keys(roomDoors).forEach((id) => {
      const d = roomDoors[id];
      if (Math.abs(h.y3d - d.y) >= 1.4) return;
      const dx = d.x - h.x3d;
      const dz = d.z - h.z3d;
      const dist = Math.hypot(dx, dz);
      if (dist >= maxDist) return;
      const dot = dist > 0.05 ? (dx * fwdX + dz * fwdZ) / dist : 1;
      if (dot < -0.15) return; // Nie pokazuj drzwi stojących za plecami!
      const score = dist - dot * 0.9;
      if (score < bestScore) {
        bestScore = score;
        best = { id, isOpen: d.isOpen, manualOpen: d.manualOpen, locked: d.locked, dist };
      }
    });
    return best;
  }

  function toggleDoor(doorId) {
    const d = roomDoors[doorId];
    if (!d) return { ok: false, locked: false };
    if (d.locked) return { ok: false, locked: true };
    const willOpen = !d.manualOpen;
    d.swingSign = d.inwardSign;
    d.manualOpen = willOpen;
    d.isOpen = willOpen || d.aiHold > 0;
    return { ok: true, isOpen: d.isOpen, locked: false };
  }

  return {
    init,
    update,
    triggerGTASwitch,
    showSpeech3D,
    showNPCSpeech3D,
    getTaskStation: (rid) => taskStations[rid] || null,
    getNearestDoor,
    toggleDoor,
    canStandAt,
    updateStairHeight,
    getRoomAt,
    hitsObjectCollider: (fl, nx, nz) => furnColsByFloor[fl] ? furnColsByFloor[fl].some((c) => nx >= c.minX && nx <= c.maxX && nz >= c.minZ && nz <= c.maxZ) : false,
    getNPCs: () => npcList,
    getCollectibles: () => collectibles,
    getElevatorsMeta: () => [{ id: 0, name: "Winda A", zCenter: 1.9 }, { id: 1, name: "Winda B", zCenter: -1.9 }],
    getCameraYaw: () => camState.yaw,
    FLOOR_H,
    COFFEE_POS,
    KINGA_POS,
    ACCESSIBLE_FLOORS
  };
})();
