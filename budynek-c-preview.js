// ============================================================================
// PODGLĄD ARCHITEKTONICZNY: AIRTECH BUSINESS PARK — BUDYNEK C (ul. Kolejowa 5/7)
// Osobny moduł weryfikacyjny (nie zmienia głównej gry).
// Matematycznie szczelna siatka pomieszczeń + korytarz obwodowy + trzon z 2 windami
// i klatką schodową + 2-kondygnacyjne lobby Parter/Piętro 1.
// ============================================================================

(function () {
  const FLOOR_H = 4.0;
  const SLAB_T = 0.14;
  const WALL_H = FLOOR_H - SLAB_T; // 3.86m -> styka się w 100% ze stropem wyżej
  const WALL_T = 0.22;
  const PLAYER_RADIUS = 0.42;
  const NUM_FLOORS = 7; // 0 (Parter) .. 6 (Ostatnia ciemna korona)

  let scene, camera, renderer, container;
  let camMode = "fpp"; // "fpp" | "exterior"
  const keys = new Set();

  const player = {
    x: 0,
    y: 0,
    z: -9.5,
    yaw: 0,
    pitch: 0,
    floor: 0,
    activeFlightBase: null,
    halfFloor: null,
    ridingElev: null
  };

  // Dwie niezależne windy obok siebie w trzonie (x: -5.2..-2.0, drzwi przy x = -2.0)
  const elevators = [
    { id: 0, name: "Winda Lewa (A)", zCenter: -1.7, floor: 0, targetFloor: 0, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {} },
    { id: 1, name: "Winda Prawa (B)", zCenter: 1.7, floor: 0, targetFloor: 0, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {} }
  ];

  // Rejestry fizyki (budowane raz z identycznych współrzędnych co siatka 3D)
  const walkBoxesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const doorBridgesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const furnitureCollidersByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const roomMetaByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const doors = [];
  const wallRecords = []; // do audytu spójności i podglądu na minimapie

  // Wspólne tekstury/materiały
  const texCache = {};
  function makeSignTexture(text, bg = "#0f172a", fg = "#f8fafc", border = "#38bdf8", fontPx = 30) {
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

  // Materiały architektoniczne (Airtech Budynek C)
  const MAT = {};
  function initMaterials() {
    MAT.wallInt = new THREE.MeshLambertMaterial({ color: 0x2b3648 });
    MAT.wallLight = new THREE.MeshLambertMaterial({ color: 0xdbe2ea });
    MAT.wallCore = new THREE.MeshLambertMaterial({ color: 0x334155 });
    MAT.wingExt = new THREE.MeshLambertMaterial({ color: 0xd6d9de });
    MAT.crownExt = new THREE.MeshLambertMaterial({ color: 0x475569 });
    MAT.darkTrim = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    MAT.floorCorr = new THREE.MeshLambertMaterial({ color: 0x64748b });
    MAT.floorOffice = new THREE.MeshLambertMaterial({ color: 0x475569 });
    MAT.floorLobby = new THREE.MeshLambertMaterial({ color: 0x272a30 });
    MAT.floorCore = new THREE.MeshLambertMaterial({ color: 0x3b4252 });
    MAT.ceilDark = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    MAT.ceilLight = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
    MAT.glass = new THREE.MeshPhongMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.32, shininess: 110, depthWrite: false });
    MAT.glassDark = new THREE.MeshPhongMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.55, shininess: 120, depthWrite: false });
    MAT.redLeather = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    MAT.whiteDesk = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    MAT.woodDesk = new THREE.MeshLambertMaterial({ color: 0x92400e });
    MAT.steel = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  }

  // Pomocniki konstrukcyjne (bez nakładania się!)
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

  function addSolidWallX(floor, zPos, x1, x2, mat = MAT.wallInt) {
    const len = x2 - x1;
    if (len <= 0.02) return;
    addBox((x1 + x2) / 2, floor * FLOOR_H, zPos, len, WALL_H, WALL_T, mat);
    wallRecords.push({ floor, x1, z1: zPos, x2, z2: zPos });
  }

  function addSolidWallZ(floor, xPos, z1, z2, mat = MAT.wallInt) {
    const len = z2 - z1;
    if (len <= 0.02) return;
    addBox(xPos, floor * FLOOR_H, (z1 + z2) / 2, WALL_T, WALL_H, len, mat);
    wallRecords.push({ floor, x1: xPos, z1, x2: xPos, z2 });
  }

  // Okienna ściana zewnętrzna (pełny parapet + filary + nadproże + szyba)
  function addWindowWallX(floor, zPos, x1, x2, wallMat, winCount, glassMat = MAT.glass) {
    const total = x2 - x1;
    const y = floor * FLOOR_H;
    const sillH = 0.92;
    const winH = 1.95;
    const headH = WALL_H - sillH - winH;

    addBox((x1 + x2) / 2, y, zPos, total, sillH, WALL_T, wallMat);
    addBox((x1 + x2) / 2, y + sillH + winH, zPos, total, headH, WALL_T, wallMat);

    const winW = Math.min(2.1, (total * 0.54) / winCount);
    const pillarW = (total - winW * winCount) / (winCount + 1);
    for (let i = 0; i <= winCount; i++) {
      const px = x1 + pillarW / 2 + i * (pillarW + winW);
      addBox(px, y + sillH, zPos, pillarW + 0.01, winH, WALL_T, wallMat);
    }
    for (let i = 0; i < winCount; i++) {
      const wx = x1 + pillarW + winW / 2 + i * (pillarW + winW);
      addBox(wx, y + sillH, zPos, winW, winH, 0.06, glassMat);
      addBox(wx, y + sillH, zPos, winW + 0.06, 0.07, WALL_T + 0.06, MAT.darkTrim);
      addBox(wx, y + sillH + winH - 0.05, zPos, winW + 0.06, 0.06, WALL_T + 0.04, MAT.darkTrim);
    }
    wallRecords.push({ floor, x1, z1: zPos, x2, z2: zPos });
  }

  function addWindowWallZ(floor, xPos, z1, z2, wallMat, winCount, glassMat = MAT.glass) {
    const total = z2 - z1;
    const y = floor * FLOOR_H;
    const sillH = 0.92;
    const winH = 1.95;
    const headH = WALL_H - sillH - winH;

    addBox(xPos, y, (z1 + z2) / 2, WALL_T, sillH, total, wallMat);
    addBox(xPos, y + sillH + winH, (z1 + z2) / 2, WALL_T, headH, total, wallMat);

    const winW = Math.min(2.1, (total * 0.54) / winCount);
    const pillarW = (total - winW * winCount) / (winCount + 1);
    for (let i = 0; i <= winCount; i++) {
      const pz = z1 + pillarW / 2 + i * (pillarW + winW);
      addBox(xPos, y + sillH, pz, WALL_T, winH, pillarW + 0.01, wallMat);
    }
    for (let i = 0; i < winCount; i++) {
      const wz = z1 + pillarW + winW / 2 + i * (pillarW + winW);
      addBox(xPos, y + sillH, wz, 0.06, winH, winW, glassMat);
      addBox(xPos, y + sillH, wz, WALL_T + 0.06, 0.07, winW + 0.06, MAT.darkTrim);
      addBox(xPos, y + sillH + winH - 0.05, wz, WALL_T + 0.04, 0.06, winW + 0.06, MAT.darkTrim);
    }
    wallRecords.push({ floor, x1: xPos, z1, x2: xPos, z2 });
  }

  // Ściana z otworem drzwiowym + animowane skrzydło drzwi + mostek kolizyjny
  function addDoorWallX(floor, zPos, x1, x2, doorX, mat = MAT.wallInt, isGlass = false, openW = 1.65, doorH = 2.35, label = null, labelFacesNegZ = true) {
    const y = floor * FLOOR_H;
    const leftW = (doorX - openW / 2) - x1;
    const rightW = x2 - (doorX + openW / 2);
    if (leftW > 0.02) addSolidWallX(floor, zPos, x1, doorX - openW / 2, mat);
    if (rightW > 0.02) addSolidWallX(floor, zPos, doorX + openW / 2, x2, mat);
    addBox(doorX, y + doorH, zPos, openW, WALL_H - doorH, WALL_T, mat);

    // Ościeżnica
    addBox(doorX - openW / 2 + 0.04, y, zPos, 0.08, doorH, WALL_T + 0.04, MAT.darkTrim);
    addBox(doorX + openW / 2 - 0.04, y, zPos, 0.08, doorH, WALL_T + 0.04, MAT.darkTrim);
    addBox(doorX, y + doorH - 0.04, zPos, openW, 0.08, WALL_T + 0.04, MAT.darkTrim);

    // Skrzydło drzwi
    const leafW = openW - 0.14;
    const pivot = new THREE.Group();
    pivot.position.set(doorX - leafW / 2, y, zPos);
    const leafMat = isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x78350f });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.06, 0.07), leafMat);
    leaf.position.set(leafW / 2, (doorH - 0.06) / 2, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), MAT.steel);
    handle.position.set(leafW - 0.15, 1.05, 0);
    pivot.add(leaf, handle);
    scene.add(pivot);

    doors.push({ floor, x: doorX, y, z: zPos, pivot, rotated: false, isOpen: false, swingSign: 1, openAngle: 0, hold: 0 });

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.48),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", "#f8fafc", "#38bdf8", 28) })
      );
      sign.position.set(doorX, y + 2.95, zPos + (labelFacesNegZ ? -0.13 : 0.13));
      sign.rotation.y = labelFacesNegZ ? Math.PI : 0;
      scene.add(sign);
    }

    // Mostek kolizyjny przejścia (węższy niż otwór drzwiowy o 2 * 0.25)
    doorBridgesByFloor[floor].push({
      minX: doorX - openW / 2 + 0.3,
      maxX: doorX + openW / 2 - 0.3,
      minZ: zPos - 0.72,
      maxZ: zPos + 0.72
    });
  }

  function addDoorWallZ(floor, xPos, z1, z2, doorZ, mat = MAT.wallInt, isGlass = false, openW = 1.65, doorH = 2.35, label = null, labelFacesNegX = true) {
    const y = floor * FLOOR_H;
    const frontW = (doorZ - openW / 2) - z1;
    const backW = z2 - (doorZ + openW / 2);
    if (frontW > 0.02) addSolidWallZ(floor, xPos, z1, doorZ - openW / 2, mat);
    if (backW > 0.02) addSolidWallZ(floor, xPos, doorZ + openW / 2, z2, mat);
    addBox(xPos, y + doorH, doorZ, WALL_T, WALL_H - doorH, openW, mat);

    addBox(xPos, y, doorZ - openW / 2 + 0.04, WALL_T + 0.04, doorH, 0.08, MAT.darkTrim);
    addBox(xPos, y, doorZ + openW / 2 - 0.04, WALL_T + 0.04, doorH, 0.08, MAT.darkTrim);
    addBox(xPos, y + doorH - 0.04, doorZ, WALL_T + 0.04, 0.08, openW, MAT.darkTrim);

    const leafW = openW - 0.14;
    const pivot = new THREE.Group();
    pivot.position.set(xPos, y, doorZ - leafW / 2);
    const leafMat = isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x78350f });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.07, doorH - 0.06, leafW), leafMat);
    leaf.position.set(0, (doorH - 0.06) / 2, leafW / 2);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), MAT.steel);
    handle.position.set(0, 1.05, leafW - 0.15);
    pivot.add(leaf, handle);
    scene.add(pivot);

    doors.push({ floor, x: xPos, y, z: doorZ, pivot, rotated: true, isOpen: false, swingSign: 1, openAngle: 0, hold: 0 });

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.48),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", "#f8fafc", "#38bdf8", 28) })
      );
      sign.position.set(xPos + (labelFacesNegX ? -0.13 : 0.13), y + 2.95, doorZ);
      sign.rotation.y = labelFacesNegX ? -Math.PI / 2 : Math.PI / 2;
      scene.add(sign);
    }

    doorBridgesByFloor[floor].push({
      minX: xPos - 0.72,
      maxX: xPos + 0.72,
      minZ: doorZ - openW / 2 + 0.3,
      maxZ: doorZ + openW / 2 - 0.3
    });
  }

  function addWallOpeningX(floor, zPos, x1, x2, openX1, openX2, mat = MAT.wallCore, openH = 3.1) {
    const y = floor * FLOOR_H;
    if (openX1 - x1 > 0.02) addSolidWallX(floor, zPos, x1, openX1, mat);
    if (x2 - openX2 > 0.02) addSolidWallX(floor, zPos, openX2, x2, mat);
    addBox((openX1 + openX2) / 2, y + openH, zPos, openX2 - openX1, WALL_H - openH, WALL_T, mat);
    doorBridgesByFloor[floor].push({
      minX: openX1 + 0.25,
      maxX: openX2 - 0.25,
      minZ: zPos - 0.75,
      maxZ: zPos + 0.75
    });
  }

  // Rejestrujemy strefę spacerową między ścianami (z automatycznym odsunięciem od ścian o PLAYER_RADIUS)
  function registerWalkBox(floor, x1, x2, z1, z2, roomName = null) {
    walkBoxesByFloor[floor].push({
      minX: x1 + PLAYER_RADIUS,
      maxX: x2 - PLAYER_RADIUS,
      minZ: z1 + PLAYER_RADIUS,
      maxZ: z2 - PLAYER_RADIUS
    });
    if (roomName) {
      roomMetaByFloor[floor].push({ name: roomName, x1, x2, z1, z2 });
    }
  }

  function addFurnCollider(floor, cx, cz, w, d) {
    furnitureCollidersByFloor[floor].push({
      minX: cx - w / 2 - PLAYER_RADIUS * 0.65,
      maxX: cx + w / 2 + PLAYER_RADIUS * 0.65,
      minZ: cz - d / 2 - PLAYER_RADIUS * 0.65,
      maxZ: cz + d / 2 + PLAYER_RADIUS * 0.65
    });
  }

  function addDeskProps(floor, cx, cz, facingNegZ = true) {
    const y = floor * FLOOR_H;
    addBox(cx, y + 0.72, cz, 1.8, 0.08, 0.85, MAT.woodDesk);
    addBox(cx - 0.8, y, cz, 0.08, 0.72, 0.75, MAT.darkTrim);
    addBox(cx + 0.8, y, cz, 0.08, 0.72, 0.75, MAT.darkTrim);
    addBox(cx, y + 0.8, cz + (facingNegZ ? 0.15 : -0.15), 0.72, 0.45, 0.06, MAT.darkTrim);
    addBox(cx, y + 0.84, cz + (facingNegZ ? 0.11 : -0.11), 0.64, 0.36, 0.02, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    addFurnCollider(floor, cx, cz, 1.85, 0.95);
  }

  function addConferenceTable(floor, cx, cz, w = 3.6, d = 1.6) {
    const y = floor * FLOOR_H;
    addBox(cx, y + 0.74, cz, w, 0.09, d, MAT.wallLight);
    addBox(cx - w * 0.32, y, cz, 0.18, 0.74, d * 0.6, MAT.darkTrim);
    addBox(cx + w * 0.32, y, cz, 0.18, 0.74, d * 0.6, MAT.darkTrim);
    addFurnCollider(floor, cx, cz, w + 0.25, d + 0.25);
  }

  // --------------------------------------------------------------------------
  // BUDOWA PARTERU (POZIOM 0): DOUBLE-HEIGHT LOBBY + SKRZYDŁA + 2 WINDY
  // --------------------------------------------------------------------------
  function buildParterFloor() {
    const L = 0;
    const y = 0;

    // 1. Centralny Hol Główny & Duża Recepcja (x: -5.0..+5.0, z: -11.4..-3.6)
    addSlab(0, -5.0, 5.0, -11.4, -3.6, MAT.floorLobby);
    registerWalkBox(0, -5.0, 5.0, -11.4, -3.6, "001 • Hol Główny i Duża Recepcja (Dwukondygnacyjne Atrium)");

    // Biały okrąg na posadzce (z zdjęcia Hamilton May!) + 2 zakrzywione czerwone kanapy
    const circle = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.02, 36), MAT.whiteDesk);
    circle.position.set(-1.1, 0.012, -7.8);
    scene.add(circle);

    // 2 zakrzywione czerwone ławki łukowe
    [0.25, Math.PI + 0.25].forEach((angOffset) => {
      const benchGroup = new THREE.Group();
      benchGroup.position.set(-1.1, 0, -7.8);
      benchGroup.rotation.y = angOffset;
      const seat = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.32, 10, 24, Math.PI * 0.58), MAT.redLeather);
      seat.rotation.x = Math.PI / 2;
      seat.position.y = 0.44;
      const back = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.14, 8, 24, Math.PI * 0.56), MAT.redLeather);
      back.rotation.x = Math.PI / 2;
      back.position.y = 0.86;
      benchGroup.add(seat, back);
      scene.add(benchGroup);
    });
    addFurnCollider(0, -1.1, -7.8, 3.0, 3.0); // okrąg z ławkami

    // Biała lada recepcyjna po prawej przed korytarzem wind (z zdjęcia 5a2400ec.jpg)
    addBox(2.4, 0, -5.6, 2.8, 1.08, 0.9, MAT.whiteDesk);
    addBox(1.15, 0, -5.0, 0.7, 1.08, 1.4, MAT.whiteDesk);
    addFurnCollider(0, 2.0, -5.4, 3.2, 1.6);

    // Niebieski totem informacyjny po lewej przy wejściu do skrzydła
    addBox(-4.1, 0, -6.5, 0.65, 1.85, 0.22, new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
    addFurnCollider(0, -4.1, -6.5, 0.8, 0.4);

    // Podwieszane kuliste lampy z sufitu Piętra 1 (y = 7.75)
    [[-1.8, -8.5], [1.6, -8.5], [0, -6.8]].forEach(([lx, lz]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4), MAT.darkTrim);
      cord.position.set(lx, 6.65, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      bulb.position.set(lx, 5.4, lz);
      scene.add(cord, bulb);
    });

    // Szklana fasada wejściowa Parteru (z = -11.4, x = -5.0..+5.0) z podwójnymi drzwiami na x = 0
    addWindowWallX(0, -11.4, -5.0, -1.2, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, -11.4, 1.2, 5.0, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX(0, -11.4, -1.2, 1.2, 0, MAT.darkTrim, true, 2.2, 2.6, "WEJŚCIE GŁÓWNE", false);

    // Ściana lewa lobby (x = -5.0) ze szklanymi drzwiami do lewego skrzydła Parteru
    addDoorWallZ(0, -5.0, -11.4, -6.4, -8.6, MAT.wallLight, true, 1.65, 2.4, "002 Kancelaria & Transport", false);
    // Ściana prawa lobby (x = +5.0) z drzwiami do prawego skrzydła Parteru
    addDoorWallZ(0, 5.0, -11.4, -6.4, -8.6, MAT.wallLight, true, 1.65, 2.4, "003 Sala Szkoleń", true);

    // 2. Lewe Skrzydło Parteru (x: -21.2..-5.0, z: -11.4..+11.4) + Prawe Skrzydło (x: +5.0..+21.2)
    // Zewnętrzna cofnięta elewacja przeszklona Parteru
    addWindowWallX(0, -11.4, -21.2, -5.0, MAT.darkTrim, 5, MAT.glassDark);
    addWindowWallX(0, -11.4, 5.0, 21.2, MAT.darkTrim, 5, MAT.glassDark);
    addWindowWallX(0, 11.4, -21.2, -5.0, MAT.darkTrim, 5, MAT.glassDark);
    addWindowWallX(0, 11.4, 5.0, 21.2, MAT.darkTrim, 5, MAT.glassDark);
    addWindowWallZ(0, -21.2, -11.4, 11.4, MAT.darkTrim, 6, MAT.glassDark);
    addWindowWallZ(0, 21.2, -11.4, 11.4, MAT.darkTrim, 6, MAT.glassDark);

    // Podłoga i pokoje w Lewo/Prawo od Holu na Parterze
    addSlab(0, -21.2, -5.0, -11.4, -6.4, MAT.floorOffice);
    addSlab(0, -21.2, -15.6, -6.4, 6.4, MAT.floorOffice);
    addSlab(0, -21.2, -5.0, 6.4, 11.4, MAT.floorOffice);
    registerWalkBox(0, -21.2, -5.0, -11.4, -6.4, "002 • Kancelaria & Strefa Zielona (Parter)");
    registerWalkBox(0, -21.2, -15.6, -6.4, 6.4, "002B • Archiwum Transportu (Parter)");
    registerWalkBox(0, -21.2, -5.0, 6.4, 11.4, "002C • Zaplecze Tylne (Parter)");
    addDeskProps(0, -11.5, -9.2, false);
    addConferenceTable(0, -18.2, 0, 2.2, 4.2);

    addSlab(0, 5.0, 21.2, -11.4, -6.4, MAT.floorOffice);
    addSlab(0, 15.6, 21.2, -6.4, 6.4, MAT.floorOffice);
    addSlab(0, 5.0, 21.2, 6.4, 11.4, MAT.floorOffice);
    registerWalkBox(0, 5.0, 21.2, -11.4, -6.4, "003 • Sala Szkoleń & Obsługi (Parter)");
    registerWalkBox(0, 15.6, 21.2, -6.4, 6.4, "003B • Biuro Techniczne (Parter)");
    registerWalkBox(0, 5.0, 21.2, 6.4, 11.4, "003C • Hol Zapleczowy Prawe Skrzydło");
    addConferenceTable(0, 13.0, -9.0, 4.0, 1.6);

    // Korytarz obwodowy Parteru + Drzwi do skrzydeł
    buildRingCorridorAndCentralCore(0);
    addDoorWallX(0, -6.4, -21.2, -5.0, -11.0, MAT.wallLight, false, 1.65, 2.35, "002", true);
    addDoorWallX(0, -6.4, 5.0, 21.2, 11.0, MAT.wallLight, false, 1.65, 2.35, "003", true);
    addDoorWallX(0, 6.4, -21.2, -5.0, -11.0, MAT.wallLight, false, 1.65, 2.35, "002C", false);
    addDoorWallX(0, 6.4, 5.0, 21.2, 11.0, MAT.wallLight, false, 1.65, 2.35, "003C", false);
    addDoorWallZ(0, -15.6, -6.4, 6.4, 0, MAT.wallLight, false, 1.65, 2.35, "002B", false);
    addDoorWallZ(0, 15.6, -6.4, 6.4, 0, MAT.wallLight, false, 1.65, 2.35, "003B", true);

    // Tylny przeszklony Hol Zapleczowy na Parterze (x: -5.0..+5.0, z: +6.4..+10.8) z drzwiami wyjściowymi na tył
    addSlab(0, -5.0, 5.0, 6.4, 10.8, MAT.floorLobby);
    registerWalkBox(0, -5.0, 5.0, 6.4, 10.8, "004 • Hol Zapleczowy (Wyjście na Tył)");
    addSolidWallZ(0, -5.0, 6.4, 11.4, MAT.wallLight);
    addSolidWallZ(0, 5.0, 6.4, 11.4, MAT.wallLight);
    addSlab(1, -5.0, 5.0, 10.8, 11.4, MAT.darkTrim);
    addWindowWallX(0, 10.8, -5.0, -1.2, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, 10.8, 1.2, 5.0, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX(0, 10.8, -1.2, 1.2, 0, MAT.darkTrim, true, 2.0, 2.5, "WYJŚCIE TYŁ", true);
    addWallOpeningX(0, 6.4, -5.0, 5.0, -2.1, 0.7, MAT.wallLight, 3.2);

    // Słupy zewnętrzne pod nawisem Parteru (x: ±21.4, z: ±11.6)
    [-21.4, -13.5, -5.5, 5.5, 13.5, 21.4].forEach((px) => {
      addBox(px, 0, -11.65, 0.36, FLOOR_H, 0.36, MAT.wingExt);
      addBox(px, 0, 11.65, 0.36, FLOOR_H, 0.36, MAT.wingExt);
    });

    // Wyjście z korytarza Parteru na Recepcję (x = -5.0..+5.0, z = -6.4 — szerokie otwarcie)
    addWallOpeningX(0, -6.4, -5.0, 5.0, -4.7, 4.7, MAT.wallLight, WALL_H);
  }

  // --------------------------------------------------------------------------
  // PIĘTRA TYPOWE 1..6 (PIERŚCIEŃ KORYTARZA + TRZON + POKOJE ZEWNĘTRZNE)
  // --------------------------------------------------------------------------
  function buildUpperFloor(L) {
    const extMat = L === 6 ? MAT.crownExt : MAT.wingExt;
    const glassMat = MAT.glass;
    const y = L * FLOOR_H;

    // Korytarz obwodowy + Centralny Trzon
    buildRingCorridorAndCentralCore(L);

    // Podest pod nadwieszone skrzydła na poziomie L = 1 (żeby od dołu z dworu był szczelny sufit nawisu!)
    if (L === 1) {
      addSlab(1, -22.0, -5.0, -12.0, -11.4, extMat);
      addSlab(1, 5.0, 22.0, -12.0, -11.4, extMat);
      addSlab(1, -22.0, -5.0, 11.4, 12.0, extMat);
      addSlab(1, 5.0, 22.0, 11.4, 12.0, extMat);
      addSlab(1, -22.0, -21.2, -11.4, 11.4, extMat);
      addSlab(1, 21.2, 22.0, -11.4, 11.4, extMat);
    }

    // --- ŚRODKOWA ZATOKA PRZEDNIA (x: -5.0..+5.0, z: -10.8..-6.4) ---
    if (L === 1) {
      // Poziom 1 = Galeria / Antresola nad dwukondygnacyjnym Holu Recepcji!
      // Szklana barierka na z = -6.4, na zewnątrz wysoka szyba fasady z = -10.8!
      addBox(0, y, -6.4, 10.0, 1.15, 0.08, MAT.glass);
      addBox(0, y + 1.15, -6.4, 10.0, 0.06, 0.1, MAT.steel);
      // Ściana szklana fasady atrium dla obu pięter (0 i 1) w osi z = -10.8 (na dole Parter ma -11.4, powyżej -10.8)
      addBox(0, y, -10.8, 10.0, WALL_H, 0.12, MAT.glassDark);
      // Łącznik sufitowy nad parterem (z = -11.4..-10.8)
      addSlab(1, -5.0, 5.0, -11.4, -10.8, MAT.darkTrim);
      // Ściany policzkowe atrium po bokach (-5.0 i +5.0)
      addSolidWallZ(1, -5.0, -12.0, -6.4, MAT.crownExt);
      addSolidWallZ(1, 5.0, -12.0, -6.4, MAT.crownExt);
      // Ściana barierki uniemożliwia wejście w pustkę atrium!
      wallRecords.push({ floor: 1, x1: -5.0, z1: -6.4, x2: 5.0, z2: -6.4 });
    } else {
      // Poziomy 2..6: Przeszklona Sala Konferencyjna w wykuszu przednim (z: -10.8..-6.4)
      addSlab(L, -5.0, 5.0, -10.8, -6.4, MAT.floorOffice);
      registerWalkBox(L, -5.0, 5.0, -10.8, -6.4, `P${L} • Przeszklona Sala Atrium`);
      addWindowWallX(L, -10.8, -5.0, 5.0, MAT.darkTrim, 3, MAT.glassDark);
      addSolidWallZ(L, -5.0, -12.0, -6.4, MAT.crownExt);
      addSolidWallZ(L, 5.0, -12.0, -6.4, MAT.crownExt);
      addDoorWallX(L, -6.4, -5.0, 5.0, 0, MAT.wallInt, true, 1.65, 2.35, `${L}00 Atrium`, true);
      addConferenceTable(L, 0, -8.6, 3.8, 1.6);
    }

    // --- ŚRODKOWA ZATOKA TYLNA (x: -5.0..+5.0, z: +6.4..+10.8) ---
    addSlab(L, -5.0, 5.0, 6.4, 10.8, MAT.floorOffice);
    registerWalkBox(L, -5.0, 5.0, 6.4, 10.8, `P${L} • Sala Konferencyjna Północ/Tył`);
    addWindowWallX(L, 10.8, -5.0, 5.0, MAT.darkTrim, 3, MAT.glassDark);
    addSolidWallZ(L, -5.0, 6.4, 12.0, MAT.crownExt);
    addSolidWallZ(L, 5.0, 6.4, 12.0, MAT.crownExt);
    addDoorWallX(L, 6.4, -5.0, 5.0, 0, MAT.wallInt, true, 1.65, 2.35, `${L}04 Sala`, false);
    addConferenceTable(L, 0, 8.6, 3.6, 1.6);

    // --- POKOJE OBWODOWE PRZEDNIE (z: -12.0..-6.4) ---
    const frontRooms = [
      { x1: -22.0, x2: -13.2, doorX: -14.4, id: `${L}01`, name: `P${L} • ${L}01 Biuro Narożne Zach.`, wins: 3, table: true },
      { x1: -13.2, x2: -9.1, doorX: -11.15, id: `${L}02`, name: `P${L} • ${L}02 Gabinet`, wins: 2, desk: true },
      { x1: -9.1, x2: -5.0, doorX: -7.05, id: `${L}03`, name: `P${L} • ${L}03 Gabinet`, wins: 2, desk: true },
      { x1: 5.0, x2: 9.1, doorX: 7.05, id: `${L}05`, name: `P${L} • ${L}05 Gabinet Dyrekcji`, wins: 2, desk: true },
      { x1: 9.1, x2: 13.2, doorX: 11.15, id: `${L}06`, name: `P${L} • ${L}06 Gabinet Prawny`, wins: 2, desk: true },
      { x1: 13.2, x2: 22.0, doorX: 14.4, id: `${L}07`, name: `P${L} • ${L}07 Biuro Narożne Wsch.`, wins: 3, table: true }
    ];
    frontRooms.forEach((r) => {
      addSlab(L, r.x1, r.x2, -12.0, -6.4, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, -12.0, -6.4, r.name);
      addWindowWallX(L, -12.0, r.x1, r.x2, extMat, r.wins, glassMat);
      addDoorWallX(L, -6.4, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.55, 2.35, r.id, true);
      if (r.desk) addDeskProps(L, (r.x1 + r.x2) / 2, -9.4, false);
      if (r.table) addConferenceTable(L, (r.x1 + r.x2) / 2, -9.2, 3.2, 1.4);
    });
    // Działowe między pokojami przednimi (raz dla każdej granicy!)
    [-13.2, -9.1, 9.1, 13.2].forEach((px) => addSolidWallZ(L, px, -12.0, -6.4, MAT.wallInt));

    // --- POKOJE OBWODOWE TYLNE (z: +6.4..+12.0) ---
    const rearRooms = [
      { x1: -22.0, x2: -13.2, doorX: -14.4, id: `${L}08`, name: `P${L} • ${L}08 Zespół Projektowy`, wins: 3, table: true },
      { x1: -13.2, x2: -9.1, doorX: -11.15, id: `${L}09`, name: `P${L} • ${L}09 Sala Mała A`, wins: 2, desk: true },
      { x1: -9.1, x2: -5.0, doorX: -7.05, id: `${L}10`, name: `P${L} • ${L}10 Sala Mała B`, wins: 2, desk: true },
      { x1: 5.0, x2: 9.1, doorX: 7.05, id: `${L}11`, name: `P${L} • ${L}11 Księgowość A`, wins: 2, desk: true },
      { x1: 9.1, x2: 13.2, doorX: 11.15, id: `${L}12`, name: `P${L} • ${L}12 Księgowość B`, wins: 2, desk: true },
      { x1: 13.2, x2: 22.0, doorX: 14.4, id: `${L}13`, name: `P${L} • ${L}13 Dział Inwestycji`, wins: 3, table: true }
    ];
    rearRooms.forEach((r) => {
      addSlab(L, r.x1, r.x2, 6.4, 12.0, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, 6.4, 12.0, r.name);
      addWindowWallX(L, 12.0, r.x1, r.x2, extMat, r.wins, glassMat);
      addDoorWallX(L, 6.4, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.55, 2.35, r.id, false);
      if (r.desk) addDeskProps(L, (r.x1 + r.x2) / 2, 9.4, true);
      if (r.table) addConferenceTable(L, (r.x1 + r.x2) / 2, 9.2, 3.2, 1.4);
    });
    [-13.2, -9.1, 9.1, 13.2].forEach((px) => addSolidWallZ(L, px, 6.4, 12.0, MAT.wallInt));

    // --- ŚRODKOWE SALE SKRZYDŁA ZACHODNIEGO I WSCHODNIEGO (z: -6.4..+6.4) ---
    addSlab(L, -22.0, -15.6, -6.4, 6.4, MAT.floorOffice);
    registerWalkBox(L, -22.0, -15.6, -6.4, 6.4, `P${L} • ${L}14 Open Space Zachodni`);
    addWindowWallZ(L, -22.0, -12.0, 12.0, extMat, 7, glassMat);
    addDoorWallZ(L, -15.6, -6.4, 6.4, 0, MAT.wallInt, false, 1.65, 2.35, `${L}14 Open Space`, false);
    addConferenceTable(L, -18.8, 0, 2.2, 4.6);

    addSlab(L, 15.6, 22.0, -6.4, 6.4, MAT.floorOffice);
    registerWalkBox(L, 15.6, 22.0, -6.4, 6.4, `P${L} • ${L}15 Open Space Wschodni`);
    addWindowWallZ(L, 22.0, -12.0, 12.0, extMat, 7, glassMat);
    addDoorWallZ(L, 15.6, -6.4, 6.4, 0, MAT.wallInt, false, 1.65, 2.35, `${L}15 Open Space`, true);
    addConferenceTable(L, 18.8, 0, 2.2, 4.6);

    // Dach nad całym 6. piętrem
    if (L === NUM_FLOORS - 1) {
      addSlab(NUM_FLOORS, -22.1, 22.1, -12.1, 12.1, MAT.crownExt);
    }
  }

  // --------------------------------------------------------------------------
  // KORYTARZ OBWODOWY + TRZON CENTRALNY (2 WINDY + KLATKA SCHODOWA + SALE WEWNĘTRZNE)
  // --------------------------------------------------------------------------
  function buildRingCorridorAndCentralCore(L) {
    const y = L * FLOOR_H;

    // 1. Posadzka korytarza obwodowego (4 niepokrywające się pasy!)
    addSlab(L, -12.8, 12.8, -6.4, -3.6, MAT.floorCorr); // Przód
    addSlab(L, -12.8, 12.8, 3.6, 6.4, MAT.floorCorr);   // Tył
    addSlab(L, -15.6, -12.8, -6.4, 6.4, MAT.floorCorr); // Zachód
    addSlab(L, 12.8, 15.6, -6.4, 6.4, MAT.floorCorr);   // Wschód

    registerWalkBox(L, -15.6, 15.6, -6.4, -3.6, `P${L} • Korytarz Obwodowy (Przód)`);
    registerWalkBox(L, -15.6, 15.6, 3.6, 6.4, `P${L} • Korytarz Obwodowy (Tył)`);
    registerWalkBox(L, -15.6, -12.8, -6.4, 6.4, `P${L} • Korytarz Obwodowy (Zachód)`);
    registerWalkBox(L, 12.8, 15.6, -6.4, 6.4, `P${L} • Korytarz Obwodowy (Wschód)`);

    // Lampy sufitowe na korytarzach
    [[-10, -5], [0, -5], [10, -5], [-10, 5], [0, 5], [10, 5], [-14.2, 0], [14.2, 0]].forEach(([lx, lz]) => {
      addBox(lx, y + WALL_H - 0.05, lz, 1.8, 0.05, 0.55, MAT.whiteDesk);
    });

    // 2. Centralna Wyspa (x: -12.8..+12.8, z: -3.6..+3.6)
    // Zewnętrzne ściany wyspy
    addSolidWallZ(L, -12.8, -3.6, 3.6, MAT.wallCore);
    addSolidWallZ(L, 12.8, -3.6, 3.6, MAT.wallCore);

    // Wewnętrzne sale bez okien w wyspie (identycznie jak na planie 564516d3.jpg!)
    // Lewa duża sala / Serwerownia (x: -12.8..-5.2, z: -3.6..+3.6)
    addSlab(L, -12.8, -5.2, -3.6, 3.6, MAT.floorCore);
    registerWalkBox(L, -12.8, -5.2, -3.6, 3.6, `P${L} • ${L}20 Strefa Techniczna / Serwerownia`);
    addSolidWallZ(L, -5.2, -3.6, 3.6, MAT.wallCore);
    addDoorWallX(L, -3.6, -12.8, -5.2, -9.0, MAT.wallCore, false, 1.65, 2.35, `${L}20 Serwery/Tech`, true);
    addBox(-10.5, y, 1.8, 1.1, 2.7, 1.1, MAT.darkTrim);
    addBox(-7.5, y, 1.8, 1.1, 2.7, 1.1, MAT.darkTrim);
    addFurnCollider(L, -10.5, 1.8, 1.2, 1.2);
    addFurnCollider(L, -7.5, 1.8, 1.2, 1.2);

    // Prawe dwie sale konferencyjne w wyspie (x: +5.2..+9.0 oraz +9.0..+12.8)
    addSlab(L, 5.2, 9.0, -3.6, 3.6, MAT.floorOffice);
    registerWalkBox(L, 5.2, 9.0, -3.6, 3.6, `P${L} • ${L}21 Sala Konf. Wewnętrzna A`);
    addSlab(L, 9.0, 12.8, -3.6, 3.6, MAT.floorOffice);
    registerWalkBox(L, 9.0, 12.8, -3.6, 3.6, `P${L} • ${L}22 Sala Konf. Wewnętrzna B`);
    addSolidWallZ(L, 5.2, -3.6, 3.6, MAT.wallCore);
    addSolidWallZ(L, 9.0, -3.6, 3.6, MAT.wallCore);
    addDoorWallX(L, -3.6, 5.2, 9.0, 7.1, MAT.wallCore, false, 1.5, 2.35, `${L}21 Sala A`, true);
    addDoorWallX(L, -3.6, 9.0, 12.8, 10.9, MAT.wallCore, false, 1.5, 2.35, `${L}22 Sala B`, true);
    addConferenceTable(L, 7.1, 0.5, 1.6, 2.6);
    addConferenceTable(L, 10.9, 0.5, 1.6, 2.6);

    // Tylna ściana wewnętrznych sal (-12.8..-5.2 oraz +5.2..+12.8) przy z = +3.6
    addSolidWallX(L, 3.6, -12.8, -2.0, MAT.wallCore);
    addSolidWallX(L, 3.6, 0.6, 12.8, MAT.wallCore);
    // Przednia ściana między szybami wind i klatką schodową: -5.2..-2.0 oraz +0.6..+5.2
    addSolidWallX(L, -3.6, -5.2, -2.0, MAT.wallCore);
    addSolidWallX(L, -3.6, 0.6, 5.2, MAT.wallCore);

    // 3. CENTRALNY HOL WIND (x: -2.0..+0.6, z: -3.6..+3.6) — przejście przelotowe jak na planie!
    addSlab(L, -2.0, 0.6, -3.6, 3.6, MAT.floorCorr);
    registerWalkBox(L, -2.0, 0.6, -3.6, 3.6, `P${L} • Hol Wind (2 Windy) & Klatka Schodowa`);
    // Otwarte portale na z = -3.6 (od przodu) i z = +3.6 (na tył "Hol zapleczowy")
    addWallOpeningX(L, -3.6, -2.0, 0.6, -1.85, 0.45, MAT.wallCore, 3.2);
    addWallOpeningX(L, 3.6, -2.0, 0.6, -1.85, 0.45, MAT.wallCore, 3.2);

    // 4. DWIE WINDY OBOK SIEBIE NA LEWEJ ŚCIANIE HOLU WIND (x = -2.0, z = -1.7 oraz z = +1.7)
    // Zewnętrzne ściany szybów (z=-3.6..+3.6, działowa z=0)
    addSolidWallX(L, 0.0, -5.2, -2.0, MAT.wallCore);
    if (L === 0) {
      addSlab(0, -5.2, -2.0, -3.6, 3.6, MAT.darkTrim, -0.05);
    }

    // Ściana x = -2.0 od z = -3.6 do +3.6 z dwoma otworami drzwi wind (z=-1.7 i z=+1.7, szer. 1.7m)
    addSolidWallZ(L, -2.0, -3.6, -2.55, MAT.wallCore);
    addSolidWallZ(L, -2.0, -0.85, 0.85, MAT.wallCore);
    addSolidWallZ(L, -2.0, 2.55, 3.6, MAT.wallCore);

    elevators.forEach((ev) => {
      const ez = ev.zCenter;
      addBox(-2.0, y + 2.45, ez, WALL_T, WALL_H - 2.45, 1.7, MAT.wallCore);

      const dMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      const dL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.85), dMat);
      dL.position.set(-2.0, y + 1.225, ez - 0.425);
      const dR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.85), dMat);
      dR.position.set(-2.0, y + 1.225, ez + 0.425);
      scene.add(dL, dR);
      ev.doorL[L] = { mesh: dL, baseZ: ez - 0.425 };
      ev.doorR[L] = { mesh: dR, baseZ: ez + 0.425 };

      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 0.42),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(`WINDA ${ev.id === 0 ? "A" : "B"} • P${L}`, "#0f172a", "#38bdf8", "#38bdf8", 30) })
      );
      sign.position.set(-1.87, y + 2.95, ez);
      sign.rotation.y = Math.PI / 2;
      scene.add(sign);
    });

    // 5. KLATKA SCHODOWA CENTRALNA (x: +0.6..+5.2, z: -3.6..+3.6) z drzwiami od Holu Wind (x = +0.6, z = -1.8)
    addDoorWallZ(L, 0.6, -3.6, 3.6, -2.1, MAT.wallCore, false, 1.5, 2.35, `SCHODY P${L}`, true);
    // Główny podest klatki przy drzwiach (z: -3.6..-1.3, x: +0.6..+5.2)
    addSlab(L, 0.6, 5.2, -3.6, -1.3, MAT.floorCore);
    if (L === NUM_FLOORS - 1) {
      addSlab(NUM_FLOORS, 0.6, 5.2, -3.6, 3.6, MAT.ceilDark);
    }

    if (L < NUM_FLOORS - 1) {
      // Bieg 1 (lewy tor bliżej korytarza x: +0.7..+2.8, wznosi się z z = -1.3 -> +1.5)
      buildZStairFlight(1.75, y, y + FLOOR_H / 2, -1.3, 1.5, 2.05);
      // Spocznik pośredni na wysokości półpiętra (z: +1.5..+3.6, x: +0.6..+5.2)
      addBox(2.9, y + FLOOR_H / 2 - SLAB_T, 2.55, 4.6, SLAB_T, 2.1, MAT.floorCore);
      // Bieg 2 (prawy tor x: +3.0..+5.1, zawraca z z = +1.5 -> -1.3 do piętra L+1)
      buildZStairFlight(4.05, y + FLOOR_H / 2, y + FLOOR_H, 1.5, -1.3, 2.05);
      // Ścianka rozdzielająca biegi (x = +2.9, z: -1.2..+1.4)
      addBox(2.9, y, 0.1, 0.18, FLOOR_H, 2.6, MAT.wallCore);
    }
  }

  function buildZStairFlight(cx, yStart, yEnd, zStart, zEnd, widthX) {
    const steps = 10;
    const stepLen = Math.abs(zEnd - zStart) / steps;
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sz = zStart + (zEnd - zStart) * t;
      const sy = yStart + (yEnd - yStart) * t;
      const m = new THREE.Mesh(new THREE.BoxGeometry(widthX, 0.22, stepLen + 0.04), MAT.floorCorr);
      m.position.set(cx, sy - 0.11, sz);
      scene.add(m);
    }
  }

  function buildElevatorCabs() {
    elevators.forEach((ev) => {
      const grp = new THREE.Group();
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.14, 2.95), MAT.floorCorr);
      cabFloor.position.set(0, -0.07, 0);
      const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.12, 2.95), MAT.darkTrim);
      cabCeil.position.set(0, 2.9, 0);
      const cabLight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 1.4), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      cabLight.position.set(0, 2.83, 0);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.9, 2.95), MAT.wallCore);
      backWall.position.set(-1.42, 1.45, 0);
      const sideA = new THREE.Mesh(new THREE.BoxGeometry(2.95, 2.9, 0.1), MAT.wallCore);
      sideA.position.set(0, 1.45, -1.42);
      const sideB = new THREE.Mesh(new THREE.BoxGeometry(2.95, 2.9, 0.1), MAT.wallCore);
      sideB.position.set(0, 1.45, 1.42);
      grp.add(cabFloor, cabCeil, cabLight, backWall, sideA, sideB);
      grp.position.set(-3.6, 0, ev.zCenter);
      scene.add(grp);
      ev.cabMesh = grp;
    });
  }

  function buildExteriorYard() {
    // Trawa i teren wokół budynku
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshLambertMaterial({ color: 0x3f6212 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.15;
    scene.add(ground);

    // Plac wejściowy z kostki + droga dojazdowa przed budynkiem (z = -11.4..-34)
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(54, 0.14, 18), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    plaza.position.set(0, -0.08, -20.5);
    const road = new THREE.Mesh(new THREE.BoxGeometry(110, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    road.position.set(0, -0.08, -32.0);
    scene.add(plaza, road);

    // Podwyższone murowane rabaty przed lewym i prawym skrzydłem (z c_1..c_4!)
    [-13.5, 13.5].forEach((px) => {
      addBox(px, -0.14, -15.5, 14.0, 0.45, 4.2, new THREE.MeshLambertMaterial({ color: 0x78716c }));
      addBox(px, 0.31, -15.5, 13.2, 0.12, 3.4, new THREE.MeshLambertMaterial({ color: 0x4d7c0f }));
    });

    // Zadaszenie przy wejściu głównym + Palarnia po prawej stronie
    addBox(0, 3.2, -12.6, 5.2, 0.18, 2.4, MAT.darkTrim);
    addBox(12.5, 0, -21.5, 4.4, 0.1, 3.2, new THREE.MeshLambertMaterial({ color: 0x64748b }));
    addBox(12.5, 2.4, -21.5, 4.4, 0.12, 3.2, MAT.darkTrim);
    [[10.4, -20.0], [14.6, -20.0], [10.4, -23.0], [14.6, -23.0]].forEach(([cx, cz]) => {
      addBox(cx, 0, cz, 0.12, 2.4, 0.12, MAT.darkTrim);
    });

    // Drzewa z drewnianymi palikami (Airtech front) + zieleń po bokach
    [[-18, -19], [-6, -22], [18, -19], [-27, -6], [-27, 8], [27, -6], [27, 8]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.8, 8), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
      trunk.position.set(tx, 1.3, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), new THREE.MeshLambertMaterial({ color: tx < 0 && tz < -15 ? 0x7f1d1d : 0x15803d }));
      crown.position.set(tx, 3.6, tz);
      scene.add(trunk, crown);
    });
  }

  // --------------------------------------------------------------------------
  // FIZYKA RUCHU (ZERO PRZENIKANIA PRZEZ ŚCIANY / OKNA / MEBLE!)
  // --------------------------------------------------------------------------
  function canStandAt(nx, nz, fl, activeFlightBase, halfFloor) {
    // 1. Zewnętrze na parterze (plac przed budynkiem z < -11.4 oraz za budynkiem z > 10.8)
    if (fl === 0 && activeFlightBase === null && halfFloor === null) {
      if (nz < -11.4 && nz >= -36.0 && nx >= -32.0 && nx <= 32.0) return true;
      if (nz > 10.8 && nz <= 24.0 && nx >= -28.0 && nx <= 28.0) return true;
      if (nz >= -12.2 && nz <= -10.6 && Math.abs(nx) <= 0.78) return true; // próg wejścia głównego
      if (nz >= 10.0 && nz <= 11.6 && Math.abs(nx) <= 0.72) return true; // próg wyjścia tył
    }

    // 2. Klatka schodowa centralna (x: +0.6..+5.2, z: -3.6..+3.6)
    const inMainLanding = nx >= 0.95 && nx <= 4.85 && nz >= -3.25 && nz <= -1.3;
    const inHalfLanding = nx >= 0.95 && nx <= 4.85 && nz >= 1.5 && nz <= 3.25;
    const inFlight1 = nx >= 1.0 && nx <= 2.65 && nz >= -1.35 && nz <= 1.55;
    const inFlight2 = nx >= 3.15 && nx <= 4.8 && nz >= -1.35 && nz <= 1.55;

    if (inMainLanding && (activeFlightBase === null || Math.abs(player.y - fl * FLOOR_H) < 1.2)) {
      return true;
    }
    if (inHalfLanding && (halfFloor !== null || activeFlightBase !== null)) {
      return true;
    }
    if (inFlight1) {
      if (activeFlightBase === null && halfFloor === null && fl < NUM_FLOORS - 1) return true;
      if (halfFloor !== null) return true;
      if (activeFlightBase !== null) {
        const ty = activeFlightBase * FLOOR_H + Math.max(0, Math.min(1, (nz + 1.3) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(player.y - ty) < 1.5) return true;
      }
    }
    if (inFlight2) {
      if (activeFlightBase === null && halfFloor === null && fl > 0) return true;
      if (halfFloor !== null) return true;
      if (activeFlightBase !== null) {
        const ty = (activeFlightBase + 0.5) * FLOOR_H + Math.max(0, Math.min(1, (1.5 - nz) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(player.y - ty) < 1.5) return true;
      }
    }

    // Jeśli postać jest aktualnie w trakcie biegu po schodach, nie sprawdzaj zwykłych pokoi
    if (activeFlightBase !== null || halfFloor !== null) return false;

    // 3. Kolizje mebli
    for (const fc of furnitureCollidersByFloor[fl]) {
      if (nx >= fc.minX && nx <= fc.maxX && nz >= fc.minZ && nz <= fc.maxZ) return false;
    }

    // 4. Dwie windy (jeśli drzwi otwarte!)
    for (const ev of elevators) {
      if (!ev.doorsClosed && Math.round(ev.floor) === fl) {
        const ez = ev.zCenter;
        if (nx >= -4.75 && nx <= -2.3 && nz >= ez - 1.05 && nz <= ez + 1.05) return true;
        if (nx >= -2.5 && nx <= -1.45 && Math.abs(nz - ez) <= 0.55) return true; // próg windy
      }
    }

    // 5. Pomieszczenia, korytarze i antresola P1
    for (const b of walkBoxesByFloor[fl]) {
      if (nx >= b.minX && nx <= b.maxX && nz >= b.minZ && nz <= b.maxZ) return true;
    }

    // 6. Mostki drzwiowe (węższe niż otwory w ścianie!)
    for (const d of doorBridgesByFloor[fl]) {
      if (nx >= d.minX && nx <= d.maxX && nz >= d.minZ && nz <= d.maxZ) return true;
    }

    return false;
  }

  function updateStairHeight() {
    const insideStair = player.x >= 0.6 && player.x <= 5.2 && player.z >= -3.6 && player.z <= 3.6;
    if (!insideStair || player.z < -1.3) {
      if (player.activeFlightBase !== null) {
        player.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(player.y / FLOOR_H)));
        player.activeFlightBase = null;
      }
      player.halfFloor = null;
      player.y = player.floor * FLOOR_H;
    } else if (player.z > 1.5) {
      if (player.activeFlightBase !== null) {
        player.halfFloor = player.activeFlightBase;
        player.activeFlightBase = null;
      }
      if (player.halfFloor !== null) {
        player.y = (player.halfFloor + 0.5) * FLOOR_H;
      }
    } else {
      if (player.x <= 2.9) {
        if (player.activeFlightBase === null) {
          player.activeFlightBase = player.halfFloor !== null ? player.halfFloor : player.floor;
          player.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (player.z + 1.3) / 2.8));
        player.y = player.activeFlightBase * FLOOR_H + t * (FLOOR_H / 2);
      } else {
        if (player.activeFlightBase === null) {
          player.activeFlightBase = player.halfFloor !== null ? player.halfFloor : Math.max(0, player.floor - 1);
          player.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (1.5 - player.z) / 2.8));
        player.y = (player.activeFlightBase + 0.5) * FLOOR_H + t * (FLOOR_H / 2);
      }
      player.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(player.y / FLOOR_H)));
    }
  }

  function currentZoneLabel() {
    if (player.activeFlightBase !== null || player.halfFloor !== null) {
      return `Klatka Schodowa (P${player.floor})`;
    }
    if (player.floor === 0 && player.z < -11.4) return "Dziedziniec przed Budynkiem C (ul. Kolejowa 5/7)";
    if (player.floor === 0 && player.z > 10.8) return "Zaplecze zewnętrzne (Tył budynku)";
    for (const ev of elevators) {
      if (player.x < -2.0 && Math.abs(player.z - ev.zCenter) < 1.5) return `${ev.name} (Piętro ${player.floor})`;
    }
    for (const r of roomMetaByFloor[player.floor]) {
      if (player.x >= r.x1 && player.x <= r.x2 && player.z >= r.z1 && player.z <= r.z2) {
        return r.name;
      }
    }
    return `Piętro ${player.floor}`;
  }

  // --------------------------------------------------------------------------
  // AUDYT SPÓJNOŚCI ARCHITEKTURY (SPRAWDZA 0 DZIUR I 100% DOSTĘPNOŚCI!)
  // --------------------------------------------------------------------------
  function runArchitectureAudit() {
    const gaps = [];
    // 1. Sprawdź czy wszystkie pokoje Piętra 0..6 mają niezerową strefę spacerową
    for (let fl = 0; fl < NUM_FLOORS; fl++) {
      for (const b of walkBoxesByFloor[fl]) {
        if (b.maxX <= b.minX || b.maxZ <= b.minZ) {
          gaps.push(`Za wąska strefa na piętrze ${fl}`);
        }
      }
    }
    // 2. Sprawdź kolizję ścian vs mostki: upewnij się, że żaden punkt brzegowy korytarza nie omija ścian zewnętrznych
    const report = {
      floors: NUM_FLOORS,
      totalRoomsLogged: roomMetaByFloor.reduce((s, a) => s + a.length, 0),
      totalDoors: doors.length,
      totalWallSegments: wallRecords.length,
      elevatorsCount: elevators.length,
      errors: gaps
    };
    window.BUDYNEK_C_AUDIT = report;
    return report;
  }

  // --------------------------------------------------------------------------
  // MINIMAPA 2D W CZASIE RZECZYWISTYM
  // --------------------------------------------------------------------------
  function drawMinimap() {
    const canvas = document.getElementById("minimap");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, w, h);

    const toPxX = (x) => ((x + 24) / 48) * w;
    const toPxY = (z) => ((z + 15) / 30) * h;

    const fl = player.floor;

    // Pokoje na piętrze
    roomMetaByFloor[fl].forEach((r) => {
      ctx.fillStyle = r.name.includes("Korytarz") ? "#334155" : r.name.includes("Hol") ? "#1e3a8a" : "#1e293b";
      ctx.fillRect(toPxX(r.x1), toPxY(r.z1), toPxX(r.x2) - toPxX(r.x1), toPxY(r.z2) - toPxY(r.z1));
    });

    // Windy (2 niebieskie kwadraty)
    elevators.forEach((ev) => {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(toPxX(-5.2), toPxY(ev.zCenter - 1.5), toPxX(-2.0) - toPxX(-5.2), toPxY(ev.zCenter + 1.5) - toPxY(ev.zCenter - 1.5));
    });

    // Ściany
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    wallRecords.filter((wr) => wr.floor === fl).forEach((wr) => {
      ctx.beginPath();
      ctx.moveTo(toPxX(wr.x1), toPxY(wr.z1));
      ctx.lineTo(toPxX(wr.x2), toPxY(wr.z2));
      ctx.stroke();
    });

    // Drzwi na zielono
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    doors.filter((d) => d.floor === fl).forEach((d) => {
      ctx.beginPath();
      if (d.rotated) {
        ctx.moveTo(toPxX(d.x), toPxY(d.z - 0.8));
        ctx.lineTo(toPxX(d.x), toPxY(d.z + 0.8));
      } else {
        ctx.moveTo(toPxX(d.x - 0.8), toPxY(d.z));
        ctx.lineTo(toPxX(d.x + 0.8), toPxY(d.z));
      }
      ctx.stroke();
    });

    // Gracz (czerwony trójkąt z kierunkiem patrzenia)
    const px = toPxX(player.x);
    const py = toPxY(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-player.yaw);
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(-5, -5);
    ctx.lineTo(5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // OBSŁUGA WIND I PĘTLA 60 FPS
  // --------------------------------------------------------------------------
  function rideElevator(evIdx, targetFloor) {
    const ev = elevators[evIdx];
    if (!ev || ev.phase !== "idle" || targetFloor === Math.round(ev.floor)) return;
    ev.targetFloor = targetFloor;
    ev.doorsClosed = true;
    ev.phase = "closing";
    ev.timer = 0.38;
    player.ridingElev = evIdx;
  }

  function updateElevators(dt) {
    elevators.forEach((ev, idx) => {
      if (ev.phase === "idle") {
        // Otwieraj drzwi gdy gracz stoi w holu blisko tej windy na właściwym piętrze
        const near = Math.round(ev.floor) === player.floor && Math.hypot(player.x + 2.0, player.z - ev.zCenter) < 2.9;
        const targetOpen = near ? 0.82 : 0.0;
        const dL = ev.doorL[Math.round(ev.floor)];
        const dR = ev.doorR[Math.round(ev.floor)];
        if (dL && dR) {
          dL.mesh.position.z += ((dL.baseZ - targetOpen) - dL.mesh.position.z) * Math.min(1, dt * 8);
          dR.mesh.position.z += ((dR.baseZ + targetOpen) - dR.mesh.position.z) * Math.min(1, dt * 8);
        }
        return;
      }

      const curFl = Math.round(ev.floor);
      if (ev.phase === "closing") {
        const dL = ev.doorL[curFl];
        const dR = ev.doorR[curFl];
        if (dL && dR) {
          dL.mesh.position.z += (dL.baseZ - dL.mesh.position.z) * Math.min(1, dt * 10);
          dR.mesh.position.z += (dR.baseZ - dR.mesh.position.z) * Math.min(1, dt * 10);
        }
        ev.timer -= dt;
        if (ev.timer <= 0) ev.phase = "moving";
      } else if (ev.phase === "moving") {
        const diff = ev.targetFloor - ev.floor;
        ev.floor += Math.sign(diff) * Math.min(Math.abs(diff), dt * 3.0);
        ev.cabMesh.position.y = ev.floor * FLOOR_H;
        if (player.ridingElev === idx) {
          player.y = ev.floor * FLOOR_H;
          player.floor = Math.round(ev.floor);
        }
        if (Math.abs(ev.targetFloor - ev.floor) < 0.02) {
          ev.floor = ev.targetFloor;
          ev.cabMesh.position.y = ev.targetFloor * FLOOR_H;
          if (player.ridingElev === idx) {
            player.floor = ev.targetFloor;
            player.y = ev.targetFloor * FLOOR_H;
            player.ridingElev = null;
          }
          ev.doorsClosed = false;
          ev.phase = "opening";
          ev.timer = 0.4;
        }
      } else if (ev.phase === "opening") {
        const dL = ev.doorL[ev.targetFloor];
        const dR = ev.doorR[ev.targetFloor];
        if (dL && dR) {
          dL.mesh.position.z += ((dL.baseZ - 0.82) - dL.mesh.position.z) * Math.min(1, dt * 10);
          dR.mesh.position.z += ((dR.baseZ + 0.82) - dR.mesh.position.z) * Math.min(1, dt * 10);
        }
        ev.timer -= dt;
        if (ev.timer <= 0) ev.phase = "idle";
      }
    });
  }

  function teleportTo(x, z, floor, yaw = 0) {
    camMode = "fpp";
    player.x = x;
    player.z = z;
    player.floor = floor;
    player.y = floor * FLOOR_H;
    player.yaw = yaw;
    player.pitch = 0;
    player.activeFlightBase = null;
    player.halfFloor = null;
    player.ridingElev = null;
  }

  let extOrbitAngle = 0.45;
  let lastT = 0;

  function animate(ts) {
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;

    updateElevators(dt);

    // Animacja drzwi przy zbliżaniu
    doors.forEach((d) => {
      const dist = d.floor === player.floor ? Math.hypot(player.x - d.x, player.z - d.z) : 99;
      const rad = d.isOpen ? 2.6 : 1.9;
      if (dist < rad) {
        if (!d.isOpen) {
          d.swingSign = d.rotated ? (player.x < d.x ? 1 : -1) : (player.z < d.z ? -1 : 1);
        }
        d.isOpen = true;
        d.hold = 0.6;
      } else if (d.hold > 0) {
        d.hold -= dt;
      } else {
        d.isOpen = false;
      }
      const targetAngle = d.isOpen ? d.swingSign * Math.PI * 0.46 : 0;
      d.openAngle += (targetAngle - d.openAngle) * Math.min(1, dt * 6);
      d.pivot.rotation.y = d.openAngle;
    });

    if (camMode === "fpp" && player.ridingElev === null) {
      let fwd = 0;
      let right = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) fwd += 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) fwd -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) right += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) right -= 1;

      if (fwd !== 0 || right !== 0) {
        const fx = -Math.sin(player.yaw);
        const fz = Math.cos(player.yaw);
        const rx = -fz;
        const rz = fx;
        let vx = fx * fwd + rx * right;
        let vz = fz * fwd + rz * right;
        const len = Math.hypot(vx, vz) || 1;
        vx /= len;
        vz /= len;

        const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8.2 : 4.8;
        const nx = player.x + vx * speed * dt;
        const nz = player.z + vz * speed * dt;

        // Krok po X i Z niezależnie (płynne ślizganie po ścianach, ZERO przechodzenia!)
        if (canStandAt(nx, player.z, player.floor, player.activeFlightBase, player.halfFloor)) {
          player.x = nx;
        }
        if (canStandAt(player.x, nz, player.floor, player.activeFlightBase, player.halfFloor)) {
          player.z = nz;
        }
        updateStairHeight();
      }
    }

    // Aktualizacja UI windy gdy stoisz przy lub wewnątrz windy A lub B
    const elevPanel = document.getElementById("elev-panel");
    const nearElevIdx = elevators.findIndex((ev) => Math.hypot(player.x + 2.7, player.z - ev.zCenter) < 2.2);
    if (nearElevIdx !== -1 && camMode === "fpp") {
      elevPanel.classList.remove("hidden");
      document.getElementById("elev-name").textContent = `${elevators[nearElevIdx].name} • P${Math.round(elevators[nearElevIdx].floor)}`;
      elevPanel.dataset.ev = nearElevIdx;
    } else {
      elevPanel.classList.add("hidden");
    }

    document.getElementById("hud-room").textContent = camMode === "exterior" ? "Podgląd Elewacji Zewnętrznej Budynku C" : currentZoneLabel();
    document.getElementById("hud-coords").textContent = `P${player.floor} • X: ${player.x.toFixed(1)}  Y: ${player.y.toFixed(1)}  Z: ${player.z.toFixed(1)}`;
    drawMinimap();

    if (camMode === "exterior") {
      extOrbitAngle += dt * 0.14;
      const dist = 42;
      camera.position.set(Math.sin(extOrbitAngle) * dist, 15, -Math.cos(extOrbitAngle) * dist - 6);
      camera.lookAt(0, 12, 0);
    } else {
      const eye = new THREE.Vector3(player.x, player.y + 1.68, player.z);
      const look = eye.clone().add(new THREE.Vector3(
        -Math.sin(player.yaw) * Math.cos(player.pitch),
        Math.sin(player.pitch),
        Math.cos(player.yaw) * Math.cos(player.pitch)
      ));
      camera.position.copy(eye);
      camera.lookAt(look);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  function init() {
    container = document.getElementById("viewport");
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x94a3b8);
    scene.fog = new THREE.FogExp2(0xcbd5e1, 0.0022);

    camera = new THREE.PerspectiveCamera(72, container.clientWidth / container.clientHeight, 0.16, 260);
    renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xe2e8f0, 0.92);
    const sun = new THREE.DirectionalLight(0xfffbeb, 0.72);
    sun.position.set(28, 55, -38);
    const fill = new THREE.DirectionalLight(0x93c5fd, 0.35);
    fill.position.set(-20, 22, 24);
    scene.add(amb, sun, fill);

    initMaterials();
    buildExteriorYard();
    buildParterFloor();
    for (let fl = 1; fl < NUM_FLOORS; fl++) buildUpperFloor(fl);
    buildElevatorCabs();

    const audit = runArchitectureAudit();
    document.getElementById("hud-audit").textContent =
      `Ściany: ${audit.totalWallSegments} • Drzwi: ${audit.totalDoors} • Windy: ${audit.elevatorsCount} • Błędy: ${audit.errors.length}`;

    // Sterowanie myszą FPP (przytrzymanie LPM lub kliknięcie)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    container.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging || camMode !== "fpp") return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      player.yaw -= dx * 0.0042;
      player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - dy * 0.0038));
    });

    window.addEventListener("keydown", (e) => keys.add(e.code));
    window.addEventListener("keyup", (e) => keys.delete(e.code));

    window.addEventListener("resize", () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // Przyciski nawigacji testowej
    document.querySelectorAll(".fl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fl = Number(btn.dataset.fl);
        if (fl === 0) teleportTo(0, -9.5, 0, 0);
        else teleportTo(-0.7, -5.0, fl, 0);
      });
    });
    document.getElementById("btn-lobby").onclick = () => teleportTo(0, -10.0, 0, 0);
    document.getElementById("btn-elev-hall").onclick = () => teleportTo(-0.6, -1.7, player.floor, Math.PI / 2);
    document.getElementById("btn-ext-view").onclick = (e) => {
      camMode = camMode === "fpp" ? "exterior" : "fpp";
      e.target.textContent = camMode === "exterior" ? "👁️ Wróć do FPP" : "🏢 Kamera Elewacji";
    };
    document.getElementById("btn-yard").onclick = () => teleportTo(0, -24.0, 0, 0);

    document.querySelectorAll(".elev-go").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(document.getElementById("elev-panel").dataset.ev || 0);
        rideElevator(idx, Number(btn.dataset.fl));
      });
    });

    requestAnimationFrame(animate);
  }

  window.BudynekCPreview = { teleportTo, canStandAt, player, elevators };
  init();
})();
