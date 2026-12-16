// ============================================================================
// PODGLĄD ARCHITEKTONICZNY v2: AIRTECH BUSINESS PARK — BUDYNEK C (ul. Kolejowa 5/7)
// Osobny moduł weryfikacyjny (główna gra pozostaje nietknięta).
//
// UKŁAD WSPÓŁRZĘDNYCH (1:1 z rzutami pięter — ZERO lustrzanego odbicia!):
//   -Z = Północ / Tył budynku (góra planu, Hol Zapleczowy)
//   +Z = Południe / Przód budynku (dół planu, Wejście Główne, Dziedziniec)
//   -X = Lewo (2 WINDY po lewej w holu wind, POM.10/Serwerownia po lewej, Lewe skrzydło)
//   +X = Prawo (KLATKA SCHODOWA po prawej w holu wind, 2 Sale Konf. po prawej, Prawe skrzydło)
//
// REALNE PROPORCJE Z RZUTÓW (52.0m x 24.0m ≈ 1248 m², aspekt 2.167 vs 2.186 z planu):
//   Parter: ~615 m² połowa rzutu; Piętra: korytarz obwodowy 2.0m; Kondygnacja: 3.6m.
// ============================================================================

(function () {
  const FLOOR_H = 3.6;
  const SLAB_T = 0.14;
  const WALL_H = FLOOR_H - SLAB_T; // 3.46m — styka się szczelnie ze stropem wyżej
  const WALL_T = 0.22;
  const PLAYER_RADIUS = 0.36;
  const NUM_FLOORS = 7; // 0 (Parter) .. 6 (Ciemna korona)

  let scene, camera, renderer, container;
  let camMode = "fpp"; // "fpp" | "exterior"
  const keys = new Set();

  // Gracz startuje przy Wejściu Głównym (+Z) patrząc prosto wgłąb budynku (-Z, yaw = 0)
  const player = {
    x: 0.25,
    y: 0,
    z: 9.7,
    yaw: 0,
    pitch: 0,
    floor: 0,
    activeFlightBase: null,
    halfFloor: null,
    ridingElev: null
  };

  // Dwie windy obok siebie na LEWEJ ścianie Holu Wind (x = -1.6, drzwi otwierają się w stronę +X)
  const elevators = [
    { id: 0, name: "Winda A (Bliska)", zCenter: 1.9, floor: 0, targetFloor: 0, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {} },
    { id: 1, name: "Winda B (Daleka)", zCenter: -1.9, floor: 0, targetFloor: 0, phase: "idle", timer: 0, doorsClosed: false, cabMesh: null, doorL: {}, doorR: {} }
  ];

  const walkBoxesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const doorBridgesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const furnitureCollidersByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const outdoorColliders = [];
  const roomMetaByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const doors = [];
  const wallRecords = [];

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

  const MAT = {};
  function initMaterials() {
    MAT.wallInt = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });      // jasne ściany biurowe
    MAT.wallCore = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });     // ściany trzonu (realistyczny jasny szary)
    MAT.wallAtrium = new THREE.MeshLambertMaterial({ color: 0x64748b });   // ciemnoszare boki atrium jak na c_4
    MAT.wingExt = new THREE.MeshLambertMaterial({ color: 0xd6d5d2 });      // jasnoszary tynk skrzydeł
    MAT.crownExt = new THREE.MeshLambertMaterial({ color: 0x4b4e54 });     // ciemna korona P6
    MAT.darkTrim = new THREE.MeshLambertMaterial({ color: 0x26292e });     // ślusarka okienna / parter
    MAT.floorCorr = new THREE.MeshLambertMaterial({ color: 0x525866 });    // wykładzina korytarza
    MAT.floorOffice = new THREE.MeshLambertMaterial({ color: 0x647080 });  // wykładzina biurowa
    MAT.floorLobby = new THREE.MeshLambertMaterial({ color: 0x3f4248 });   // ciemnoszary gres lobby
    MAT.floorCarpet = new THREE.MeshLambertMaterial({ color: 0x272a30 });  // ciemny chodnik wycieraczkowy
    MAT.floorCore = new THREE.MeshLambertMaterial({ color: 0x475569 });
    MAT.floorWC = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    MAT.ceilLight = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
    MAT.glass = new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, shininess: 110, depthWrite: false });
    MAT.glassDark = new THREE.MeshPhongMaterial({ color: 0x2b3e55, transparent: true, opacity: 0.52, shininess: 130, depthWrite: false });
    MAT.redLeather = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    MAT.whiteDesk = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    MAT.woodDesk = new THREE.MeshLambertMaterial({ color: 0x92400e });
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

  // Realistyczny rytm pionowych okien jak na zdjęciach Airtech Budynek C (c_1..c_4.png)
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

  function addDoorWallX(floor, zPos, x1, x2, doorX, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosZ = true) {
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
    const leafMat = isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x8b5a2b });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.05, 0.06), leafMat);
    leaf.position.set(leafW / 2, (doorH - 0.05) / 2, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.12), MAT.steel);
    handle.position.set(leafW - 0.15, 1.0, 0);
    pivot.add(leaf, handle);
    scene.add(pivot);

    doors.push({ floor, x: doorX, y, z: zPos, pivot, rotated: false, isOpen: false, swingSign: 1, openAngle: 0, hold: 0 });

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.42),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", "#f8fafc", "#38bdf8", 28) })
      );
      sign.position.set(doorX, y + 2.75, zPos + (labelFacesPosZ ? 0.13 : -0.13));
      sign.rotation.y = labelFacesPosZ ? 0 : Math.PI;
      scene.add(sign);
    }

    doorBridgesByFloor[floor].push({
      minX: doorX - openW / 2 + 0.25,
      maxX: doorX + openW / 2 - 0.25,
      minZ: zPos - 0.72,
      maxZ: zPos + 0.72
    });
  }

  function addDoorWallZ(floor, xPos, z1, z2, doorZ, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosX = false) {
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
    const leafMat = isGlass ? MAT.glass : new THREE.MeshLambertMaterial({ color: 0x8b5a2b });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH - 0.05, leafW), leafMat);
    leaf.position.set(0, (doorH - 0.05) / 2, leafW / 2);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.14), MAT.steel);
    handle.position.set(0, 1.0, leafW - 0.15);
    pivot.add(leaf, handle);
    scene.add(pivot);

    doors.push({ floor, x: xPos, y, z: doorZ, pivot, rotated: true, isOpen: false, swingSign: 1, openAngle: 0, hold: 0 });

    if (label) {
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.42),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, "#0f172a", "#f8fafc", "#38bdf8", 28) })
      );
      sign.position.set(xPos + (labelFacesPosX ? 0.13 : -0.13), y + 2.75, doorZ);
      sign.rotation.y = labelFacesPosX ? Math.PI / 2 : -Math.PI / 2;
      scene.add(sign);
    }

    doorBridgesByFloor[floor].push({
      minX: xPos - 0.72,
      maxX: xPos + 0.72,
      minZ: doorZ - openW / 2 + 0.25,
      maxZ: doorZ + openW / 2 - 0.25
    });
  }

  function addWallOpeningX(floor, zPos, x1, x2, openX1, openX2, mat = MAT.wallCore, openH = 2.95) {
    const y = floor * FLOOR_H;
    if (openX1 - x1 > 0.02) addSolidWallX(floor, zPos, x1, openX1, mat);
    if (x2 - openX2 > 0.02) addSolidWallX(floor, zPos, openX2, x2, mat);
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
      minX: cx - w / 2 - PLAYER_RADIUS * 0.5,
      maxX: cx + w / 2 + PLAYER_RADIUS * 0.5,
      minZ: cz - d / 2 - PLAYER_RADIUS * 0.5,
      maxZ: cz + d / 2 + PLAYER_RADIUS * 0.5
    });
  }

  function addOutdoorCollider(cx, cz, w, d) {
    outdoorColliders.push({
      minX: cx - w / 2 - PLAYER_RADIUS * 0.5,
      maxX: cx + w / 2 + PLAYER_RADIUS * 0.5,
      minZ: cz - d / 2 - PLAYER_RADIUS * 0.5,
      maxZ: cz + d / 2 + PLAYER_RADIUS * 0.5
    });
  }

  function addDeskProps(floor, cx, cz, facingPosZ = false) {
    const y = floor * FLOOR_H;
    addBox(cx, y + 0.72, cz, 1.65, 0.07, 0.8, MAT.woodDesk);
    addBox(cx - 0.74, y, cz, 0.07, 0.72, 0.72, MAT.darkTrim);
    addBox(cx + 0.74, y, cz, 0.07, 0.72, 0.72, MAT.darkTrim);
    addBox(cx, y + 0.8, cz + (facingPosZ ? -0.14 : 0.14), 0.65, 0.42, 0.05, MAT.darkTrim);
    addBox(cx, y + 0.83, cz + (facingPosZ ? -0.105 : 0.105), 0.58, 0.34, 0.02, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    addFurnCollider(floor, cx, cz, 1.65, 0.8);
  }

  function addConferenceTable(floor, cx, cz, w = 3.2, d = 1.35) {
    const y = floor * FLOOR_H;
    addBox(cx, y + 0.74, cz, w, 0.08, d, MAT.whiteDesk);
    addBox(cx - w * 0.34, y, cz, 0.14, 0.74, d * 0.55, MAT.darkTrim);
    addBox(cx + w * 0.34, y, cz, 0.14, 0.74, d * 0.55, MAT.darkTrim);
    addFurnCollider(floor, cx, cz, w, d);
  }

  // Małe kolizje segmentowe dla zakrzywionej ławki (NIE blokują całego koła i przejścia!)
  function addCurvedBenchWithArcColliders(floor, centerX, centerZ, radius, startAngle, arcSpan, mat) {
    const grp = new THREE.Group();
    grp.position.set(centerX, 0, centerZ);
    grp.rotation.y = startAngle;

    const seat = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.24, 10, 20, arcSpan), mat);
    seat.rotation.x = Math.PI / 2;
    seat.position.y = 0.44;
    const back = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.2, 0.1, 8, 20, arcSpan * 0.96), mat);
    back.rotation.x = Math.PI / 2;
    back.position.y = 0.82;
    grp.add(seat, back);

    // Nóżki ławki
    [0.12, 0.5, 0.88].forEach((f) => {
      const a = f * arcSpan;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), MAT.darkTrim);
      leg.position.set(Math.cos(a) * radius, 0.22, -Math.sin(a) * radius);
      grp.add(leg);
    });

    scene.add(grp);

    // 4 malutkie pudełka kolizyjne wyłącznie wzdłuż samego łuku siedziska (można chodzić po białym kole między ławkami!)
    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const a = startAngle + (i + 0.5) / segs * arcSpan;
      const wx = centerX + Math.cos(a) * radius;
      const wz = centerZ - Math.sin(a) * radius;
      addFurnCollider(floor, wx, wz, 0.42, 0.42);
    }
  }

  // --------------------------------------------------------------------------
  // PARTER (POZIOM 0): DOUBLE-HEIGHT LOBBY + ŁAWKI PO LEWEJ Z SZEROKIM PRZEJŚCIEM
  // --------------------------------------------------------------------------
  function buildParterFloor() {
    // 1. Centralny Hol Główny & Recepcja (x: -4.3..+4.3, z: +3.8..+10.8 — 8.6m x 7.0m!)
    addSlab(0, -4.3, 4.3, 3.8, 10.8, MAT.floorLobby);
    registerWalkBox(0, -4.3, 4.3, 3.8, 10.8, "001 • Hol Główny i Duża Recepcja (Dwukondygnacyjne Atrium)");

    // Ciemnoszary chodnik wejściowy prosto od Wejścia Głównego (+Z) -> Hol Wind -> Wyjście Tylne (-Z)!
    const runnerFront = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.015, 7.0), MAT.floorCarpet);
    runnerFront.position.set(-0.2, 0.008, 7.3);
    const runnerCore = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.015, 7.6), MAT.floorCarpet);
    runnerCore.position.set(-0.2, 0.008, 0);
    const runnerRear = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.015, 7.0), MAT.floorCarpet);
    runnerRear.position.set(-0.2, 0.008, -7.3);
    scene.add(runnerFront, runnerCore, runnerRear);

    // Biały okrąg + 2 zakrzywione czerwone ławki przesunięte na LEWO od chodnika (jak na 5a2400ec.jpg!)
    // Środek (-2.4, 8.75), promień ławek 1.05m -> ponad 5m czystego przejścia po prawej i duży odstęp od drzwi 002!
    const circle = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.018, 36), MAT.whiteDesk);
    circle.position.set(-2.4, 0.01, 8.75);
    scene.add(circle);
    addCurvedBenchWithArcColliders(0, -2.4, 8.75, 1.06, Math.PI * 0.12, Math.PI * 0.62, MAT.redLeather);
    addCurvedBenchWithArcColliders(0, -2.4, 8.75, 1.06, Math.PI * 1.12, Math.PI * 0.62, MAT.redLeather);

    // Biała lada recepcyjna Narożna po LEWEJ przed wejściem do holu wind (jak na 5a2400ec.jpg!)
    addBox(-2.95, 0, 4.55, 2.0, 1.04, 0.65, MAT.whiteDesk);
    addBox(-3.8, 0, 5.2, 0.55, 1.04, 1.25, MAT.whiteDesk);
    addFurnCollider(0, -3.0, 4.6, 2.1, 0.72);
    addFurnCollider(0, -3.8, 5.2, 0.6, 1.3);

    // Niebieski totem informacyjny po lewej przy wejściu do skrzydła 002
    addBox(-4.02, 0, 9.55, 0.16, 1.8, 0.62, new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
    addFurnCollider(0, -4.02, 9.55, 0.25, 0.68);

    // Wiszące kuliste lampy z sufitu Piętra 1 (y = 7.06 -> lampy na y = 4.9..5.6)
    [[-1.8, 8.4], [1.6, 8.4], [-0.2, 6.8], [1.8, 6.5]].forEach(([lx, lz]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1), MAT.darkTrim);
      cord.position.set(lx, 6.02, lz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      bulb.position.set(lx, 4.92, lz);
      scene.add(cord, bulb);
    });

    // Frontowa przeszklona fasada wejściowa (z = +10.8, x: -4.3..+4.3)
    addWindowWallX(0, 10.8, -4.3, -1.25, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, 10.8, 1.25, 4.3, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX(0, 10.8, -1.25, 1.25, 0, MAT.darkTrim, true, 2.25, 2.55, "WEJŚCIE GŁÓWNE", true);

    // Szklane drzwi po lewej (x = -4.3) do skrzydła 002 (sage na zdjęciu!) i po prawej (x = +4.3) do 003
    addDoorWallZ(0, -4.3, 5.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.35, "002 Kancelaria", true);
    addDoorWallZ(0, 4.3, 5.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.35, "003 Sale Szkol.", false);

    // 2. Cofnięta elewacja zewnętrzna przeszklona Parteru (x: ±25.0, z: ±10.8)
    addWindowWallX(0, 10.8, -25.0, -4.3, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, 10.8, 4.3, 25.0, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, -10.8, -25.0, -4.3, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallX(0, -10.8, 4.3, 25.0, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallZ(0, -25.0, -10.8, 10.8, MAT.darkTrim, 7, MAT.glassDark);
    addWindowWallZ(0, 25.0, -10.8, 10.8, MAT.darkTrim, 7, MAT.glassDark);

    // Skrzydło Lewe (002) i Prawe (003) Parteru
    addSlab(0, -25.0, -4.3, 5.8, 10.8, MAT.floorOffice);
    addSlab(0, -25.0, -18.2, -5.8, 5.8, MAT.floorOffice);
    addSlab(0, -25.0, -4.3, -10.8, -5.8, MAT.floorOffice);
    registerWalkBox(0, -25.0, -4.3, 5.8, 10.8, "002 • Kancelaria & Strefa Zielona (Parter Lewy Przód)");
    registerWalkBox(0, -25.0, -18.2, -5.8, 5.8, "002B • Archiwum Transportu (Parter Lewy Bok)");
    registerWalkBox(0, -25.0, -4.3, -10.8, -5.8, "002C • Biuro Parter Lewy Tył");
    addDeskProps(0, -14.5, 8.6, false);
    addConferenceTable(0, -21.5, 0, 2.0, 4.0);

    addSlab(0, 4.3, 25.0, 5.8, 10.8, MAT.floorOffice);
    addSlab(0, 18.2, 25.0, -5.8, 5.8, MAT.floorOffice);
    addSlab(0, 4.3, 25.0, -10.8, -5.8, MAT.floorOffice);
    registerWalkBox(0, 4.3, 25.0, 5.8, 10.8, "003 • Sala Szkoleń (Parter Prawy Przód)");
    registerWalkBox(0, 18.2, 25.0, -5.8, 5.8, "003B • Biuro Techniczne (Parter Prawy Bok)");
    registerWalkBox(0, 4.3, 25.0, -10.8, -5.8, "003C • Zaplecze (Parter Prawy Tył)");
    addConferenceTable(0, 14.5, 8.4, 3.6, 1.4);

    // Korytarz obwodowy + Centralny trzon z 2 windami PO LEWEJ i schodami PO PRAWEJ!
    buildRingCorridorAndCentralCore(0);
    addDoorWallX(0, 5.8, -25.0, -4.3, -12.0, MAT.wallInt, false, 1.5, 2.25, "002", false);
    addDoorWallX(0, 5.8, 4.3, 25.0, 12.0, MAT.wallInt, false, 1.5, 2.25, "003", false);
    addDoorWallX(0, -5.8, -25.0, -4.3, -12.0, MAT.wallInt, false, 1.5, 2.25, "002C", true);
    addDoorWallX(0, -5.8, 4.3, 25.0, 12.0, MAT.wallInt, false, 1.5, 2.25, "003C", true);
    addDoorWallZ(0, -18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.5, 2.25, "002B", true);
    addDoorWallZ(0, 18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.5, 2.25, "003B", false);

    // Otwarte przejście między Korytarzem Frontowym a Hol Głównym Parteru (x: -4.3..+4.3, z = +5.8)
    addWallOpeningX(0, 5.8, -4.3, 4.3, -4.05, 4.05, MAT.wallInt, WALL_H);

    // Tylny przeszklony Hol Zapleczowy (z: -10.8..-5.8, x: -4.3..+4.3)
    addSlab(0, -4.3, 4.3, -10.8, -5.8, MAT.floorLobby);
    registerWalkBox(0, -4.3, 4.3, -10.8, -5.8, "004 • Hol Zapleczowy (Wyjście na Tył)");
    addSolidWallZ(0, -4.3, -10.8, -5.8, MAT.wallInt);
    addSolidWallZ(0, 4.3, -10.8, -5.8, MAT.wallInt);
    addWindowWallX(0, -10.8, -4.3, -1.2, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, -10.8, 1.2, 4.3, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX(0, -10.8, -1.2, 1.2, 0, MAT.darkTrim, true, 2.1, 2.5, "WYJŚCIE TYŁ", false);
    addWallOpeningX(0, -5.8, -4.3, 4.3, -1.55, 0.75, MAT.wallInt, 3.0);

    // Słupy zewnętrzne pod nadwieszonymi skrzydłami (z c_4.png)
    [-25.4, -17.5, -10.5, -4.7, 4.7, 10.5, 17.5, 25.4].forEach((px) => {
      addBox(px, 0, 11.45, 0.34, FLOOR_H, 0.34, MAT.wingExt);
      addBox(px, 0, -11.45, 0.34, FLOOR_H, 0.34, MAT.wingExt);
    });
  }

  // --------------------------------------------------------------------------
  // PIĘTRA 1..6 (PIERŚCIEŃ KORYTARZA + TRZON + REALISTYCZNY RYTM OKIEN)
  // --------------------------------------------------------------------------
  function buildUpperFloor(L) {
    const isCrown = L === 6;
    const extMat = isCrown ? MAT.crownExt : MAT.wingExt;
    const y = L * FLOOR_H;

    buildRingCorridorAndCentralCore(L);

    // Spód nawisu skrzydeł nad cofniętym Parterem (L = 1)
    if (L === 1) {
      addSlab(1, -26.0, -4.3, 10.8, 12.0, extMat);
      addSlab(1, 4.3, 26.0, 10.8, 12.0, extMat);
      addSlab(1, -26.0, -4.3, -12.0, -10.8, extMat);
      addSlab(1, 4.3, 26.0, -12.0, -10.8, extMat);
      addSlab(1, -26.0, -25.0, -10.8, 10.8, extMat);
      addSlab(1, 25.0, 26.0, -10.8, 10.8, extMat);
    }

    // --- ŚRODKOWA ZATOKA PRZEDNIA (+Z: +5.8..+10.8, x: -4.3..+4.3) ---
    if (L === 1) {
      // Galeria / Antresola Piętra 1 ze szklaną barierką nad dwukondygnacyjnym Holu Recepcji!
      addBox(0, y, 5.8, 8.6, 1.12, 0.08, MAT.glass);
      addBox(0, y + 1.12, 5.8, 8.6, 0.05, 0.1, MAT.steel);
      addBox(0, y, 10.8, 8.6, WALL_H, 0.12, MAT.glassDark);
      addSolidWallZ(1, -4.3, 5.8, 12.0, MAT.wallAtrium);
      addSolidWallZ(1, 4.3, 5.8, 12.0, MAT.wallAtrium);
      wallRecords.push({ floor: 1, x1: -4.3, z1: 5.8, x2: 4.3, z2: 5.8 });
    } else {
      addSlab(L, -4.3, 4.3, 5.8, 10.8, MAT.floorOffice);
      registerWalkBox(L, -4.3, 4.3, 5.8, 10.8, `P${L} • Sala Atrium (Przód)`);
      addWindowWallX(L, 10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, isCrown);
      addSolidWallZ(L, -4.3, 5.8, 12.0, MAT.wallAtrium);
      addSolidWallZ(L, 4.3, 5.8, 12.0, MAT.wallAtrium);
      addDoorWallX(L, 5.8, -4.3, 4.3, 0, MAT.wallInt, true, 1.5, 2.25, `${L}00 Atrium`, false);
      addConferenceTable(L, 0, 8.3, 3.2, 1.3);
    }

    // --- ŚRODKOWA ZATOKA TYLNA (-Z: -10.8..-5.8, x: -4.3..+4.3) ---
    addSlab(L, -4.3, 4.3, -10.8, -5.8, MAT.floorOffice);
    registerWalkBox(L, -4.3, 4.3, -10.8, -5.8, `P${L} • Sala Konferencyjna (Tył)`);
    addWindowWallX(L, -10.8, -4.3, 4.3, MAT.darkTrim, 3, MAT.glassDark, isCrown);
    addSolidWallZ(L, -4.3, -12.0, -5.8, MAT.wallAtrium);
    addSolidWallZ(L, 4.3, -12.0, -5.8, MAT.wallAtrium);
    addDoorWallX(L, -5.8, -4.3, 4.3, 0, MAT.wallInt, true, 1.5, 2.25, `${L}04 Sala`, true);
    addConferenceTable(L, 0, -8.3, 3.2, 1.3);

    // --- POKOJE OBWODOWE PRZEDNIE (+Z: +5.8..+12.0) — 9 okien na każde skrzydło jak w c_4! ---
    const frontRooms = [
      { x1: -26.0, x2: -16.2, doorX: -17.2, id: `${L}01`, name: `P${L} • ${L}01 Biuro Narożne Zach.`, wins: 4, table: true },
      { x1: -16.2, x2: -10.25, doorX: -13.2, id: `${L}02`, name: `P${L} • ${L}02 Biuro/Sala`, wins: 3, desk: true },
      { x1: -10.25, x2: -4.3, doorX: -7.3, id: `${L}03`, name: `P${L} • ${L}03 Gabinet`, wins: 2, desk: true },
      { x1: 4.3, x2: 10.25, doorX: 7.3, id: `${L}05`, name: `P${L} • ${L}05 Gabinet Dyrekcji`, wins: 2, desk: true },
      { x1: 10.25, x2: 16.2, doorX: 13.2, id: `${L}06`, name: `P${L} • ${L}06 Biuro Prawne`, wins: 3, desk: true },
      { x1: 16.2, x2: 26.0, doorX: 17.2, id: `${L}07`, name: `P${L} • ${L}07 Biuro Narożne Wsch.`, wins: 4, table: true }
    ];
    frontRooms.forEach((r) => {
      addSlab(L, r.x1, r.x2, 5.8, 12.0, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, 5.8, 12.0, r.name);
      addWindowWallX(L, 12.0, r.x1, r.x2, extMat, r.wins, MAT.glass, isCrown);
      addDoorWallX(L, 5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.id, false);
      if (r.desk) addDeskProps(L, (r.x1 + r.x2) / 2, 9.2, false);
      if (r.table) addConferenceTable(L, (r.x1 + r.x2) / 2, 9.1, 3.2, 1.35);
    });
    [-16.2, -10.25, 10.25, 16.2].forEach((px) => addSolidWallZ(L, px, 5.8, 12.0, MAT.wallInt));

    // --- POKOJE OBWODOWE TYLNE (-Z: -12.0..-5.8) ---
    const rearRooms = [
      { x1: -26.0, x2: -16.2, doorX: -17.2, id: `${L}08`, name: `P${L} • ${L}08 Dział Projektowy`, wins: 4, table: true },
      { x1: -16.2, x2: -10.25, doorX: -13.2, id: `${L}09`, name: `P${L} • ${L}09 Sala Mała A`, wins: 3, desk: true },
      { x1: -10.25, x2: -4.3, doorX: -7.3, id: `${L}10`, name: `P${L} • ${L}10 Sala Mała B`, wins: 2, desk: true },
      { x1: 4.3, x2: 10.25, doorX: 7.3, id: `${L}11`, name: `P${L} • ${L}11 Księgowość A`, wins: 2, desk: true },
      { x1: 10.25, x2: 16.2, doorX: 13.2, id: `${L}12`, name: `P${L} • ${L}12 Księgowość B`, wins: 3, desk: true },
      { x1: 16.2, x2: 26.0, doorX: 17.2, id: `${L}13`, name: `P${L} • ${L}13 Dział Inwestycji`, wins: 4, table: true }
    ];
    rearRooms.forEach((r) => {
      addSlab(L, r.x1, r.x2, -12.0, -5.8, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, -12.0, -5.8, r.name);
      addWindowWallX(L, -12.0, r.x1, r.x2, extMat, r.wins, MAT.glass, isCrown);
      addDoorWallX(L, -5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.id, true);
      if (r.desk) addDeskProps(L, (r.x1 + r.x2) / 2, -9.2, true);
      if (r.table) addConferenceTable(L, (r.x1 + r.x2) / 2, -9.1, 3.2, 1.35);
    });
    [-16.2, -10.25, 10.25, 16.2].forEach((px) => addSolidWallZ(L, px, -12.0, -5.8, MAT.wallInt));

    // --- BOCZNE OPEN SPACE (z: -5.8..+5.8) — brak powielonych ścian ±5.8! ---
    addSlab(L, -26.0, -18.2, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, -26.0, -18.2, -5.8, 5.8, `P${L} • ${L}14 Open Space Zachodni`);
    addWindowWallZ(L, -26.0, -12.0, 12.0, extMat, 8, MAT.glass, isCrown);
    addDoorWallZ(L, -18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}14 Open Space`, true);
    addConferenceTable(L, -22.2, 0, 2.0, 4.2);

    addSlab(L, 18.2, 26.0, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, 18.2, 26.0, -5.8, 5.8, `P${L} • ${L}15 Open Space Wschodni`);
    addWindowWallZ(L, 26.0, -12.0, 12.0, extMat, 8, MAT.glass, isCrown);
    addDoorWallZ(L, 18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}15 Open Space`, false);
    addConferenceTable(L, 22.2, 0, 2.0, 4.2);

    if (L === NUM_FLOORS - 1) {
      addSlab(NUM_FLOORS, -26.1, 26.1, -12.1, 12.1, MAT.crownExt);
    }
  }

  // --------------------------------------------------------------------------
  // KORYTARZ OBWODOWY (2.0m) + TRZON (2 WINDY PO LEWEJ, SCHODY PO PRAWEJ, WC, SALE)
  // --------------------------------------------------------------------------
  function buildRingCorridorAndCentralCore(L) {
    const y = L * FLOOR_H;

    // 4 niepokrywające się pasy korytarza obwodowego
    addSlab(L, -16.2, 16.2, 3.8, 5.8, MAT.floorCorr);    // Przód (+Z)
    addSlab(L, -16.2, 16.2, -5.8, -3.8, MAT.floorCorr);  // Tył (-Z)
    addSlab(L, -18.2, -16.2, -5.8, 5.8, MAT.floorCorr);  // Lewo (-X)
    addSlab(L, 16.2, 18.2, -5.8, 5.8, MAT.floorCorr);    // Prawo (+X)

    registerWalkBox(L, -18.2, 18.2, 3.8, 5.8, `P${L} • Korytarz Obwodowy (Przód)`);
    registerWalkBox(L, -18.2, 18.2, -5.8, -3.8, `P${L} • Korytarz Obwodowy (Tył)`);
    registerWalkBox(L, -18.2, -16.2, -5.8, 5.8, `P${L} • Korytarz Obwodowy (Zachód / Lewy)`);
    registerWalkBox(L, 16.2, 18.2, -5.8, 5.8, `P${L} • Korytarz Obwodowy (Wschód / Prawy)`);

    [[-12, 4.8], [0, 4.8], [12, 4.8], [-12, -4.8], [0, -4.8], [12, -4.8], [-17.2, 0], [17.2, 0]].forEach(([lx, lz]) => {
      addBox(lx, y + WALL_H - 0.04, lz, 1.5, 0.04, 0.45, MAT.whiteDesk);
    });

    // Zewnętrzne boki wyspy centralnej
    addSolidWallZ(L, -16.2, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 16.2, -3.8, 3.8, MAT.wallCore);

    // 1. Lewa duża sala bez okien (Serwerownia / POM.10): x = -16.2 .. -8.2
    addSlab(L, -16.2, -8.2, -3.8, 3.8, MAT.floorCore);
    registerWalkBox(L, -16.2, -8.2, -3.8, 3.8, `P${L} • ${L}20 Serwerownia / POM.10`);
    addSolidWallZ(L, -8.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(L, 3.8, -16.2, -8.2, -12.2, MAT.wallCore, false, 1.5, 2.25, `${L}20 Serwerownia`, true);
    addBox(-13.8, y, -2.0, 1.0, 2.4, 1.0, MAT.darkTrim);
    addBox(-10.6, y, -2.0, 1.0, 2.4, 1.0, MAT.darkTrim);
    addFurnCollider(L, -13.8, -2.0, 1.1, 1.1);
    addFurnCollider(L, -10.6, -2.0, 1.1, 1.1);

    // 2. Lewy blok WC / Aneks Kuchenny (x = -8.2 .. -4.8) — prosto z rzutu!
    addSlab(L, -8.2, -4.8, -3.8, 3.8, MAT.floorWC);
    registerWalkBox(L, -8.2, -4.8, -3.8, 3.8, `P${L} • WC & Aneks (Lewy)`);
    addSolidWallZ(L, -4.8, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(L, 3.8, -8.2, -4.8, -6.5, MAT.wallCore, false, 1.25, 2.2, "WC / KUCH.", true);

    // 3. Prawy blok WC / Aneks Kuchenny (x = +4.8 .. +8.2) — prosto z rzutu!
    addSlab(L, 4.8, 8.2, -3.8, 3.8, MAT.floorWC);
    registerWalkBox(L, 4.8, 8.2, -3.8, 3.8, `P${L} • WC & Aneks (Prawy)`);
    addSolidWallZ(L, 4.8, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 8.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(L, 3.8, 4.8, 8.2, 6.5, MAT.wallCore, false, 1.25, 2.2, "WC / KUCH.", true);

    // 4. Dwie wewnętrzne sale konferencyjne po prawej (x: +8.2..+12.2 oraz +12.2..+16.2)
    addSlab(L, 8.2, 12.2, -3.8, 3.8, MAT.floorOffice);
    registerWalkBox(L, 8.2, 12.2, -3.8, 3.8, `P${L} • ${L}21 Sala Konf. Wewn. A`);
    addSlab(L, 12.2, 16.2, -3.8, 3.8, MAT.floorOffice);
    registerWalkBox(L, 12.2, 16.2, -3.8, 3.8, `P${L} • ${L}22 Sala Konf. Wewn. B`);
    addSolidWallZ(L, 12.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(L, 3.8, 8.2, 12.2, 10.2, MAT.wallCore, false, 1.45, 2.25, `${L}21 Sala A`, true);
    addDoorWallX(L, 3.8, 12.2, 16.2, 14.2, MAT.wallCore, false, 1.45, 2.25, `${L}22 Sala B`, true);
    addConferenceTable(L, 10.2, -0.4, 1.5, 2.6);
    addConferenceTable(L, 14.2, -0.4, 1.5, 2.6);

    // Tylna ściana wyspy centralnej (-Z = -3.8) oraz przednie ściany szybów/klatki (+Z = +3.8)
    addSolidWallX(L, -3.8, -16.2, -1.6, MAT.wallCore);
    addSolidWallX(L, -3.8, 0.8, 16.2, MAT.wallCore);
    addSolidWallX(L, 3.8, -4.8, -1.6, MAT.wallCore);
    addSolidWallX(L, 3.8, 0.8, 4.8, MAT.wallCore);

    // 5. CENTRALNY HOL WIND (x: -1.6..+0.8, z: -3.8..+3.8) — prosto z Wejścia Głównego!
    addSlab(L, -1.6, 0.8, -3.8, 3.8, MAT.floorCorr);
    registerWalkBox(L, -1.6, 0.8, -3.8, 3.8, `P${L} • Hol Wind (2 Windy po LEWEJ) & Schody (po PRAWEJ)`);
    addWallOpeningX(L, 3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);
    addWallOpeningX(L, -3.8, -1.6, 0.8, -1.45, 0.65, MAT.wallCore, 3.0);

    // 6. DWIE WINDY NA LEWEJ ŚCIANIE HOLU (x = -1.6, szyby x = -4.8..-1.6, drzwi patrzą w +X!)
    addSolidWallX(L, 0.0, -4.8, -1.6, MAT.wallCore);
    if (L === 0) addSlab(0, -4.8, -1.6, -3.8, 3.8, MAT.darkTrim, -0.05);

    addSolidWallZ(L, -1.6, -3.8, -2.75, MAT.wallCore);
    addSolidWallZ(L, -1.6, -1.05, 1.05, MAT.wallCore);
    addSolidWallZ(L, -1.6, 2.75, 3.8, MAT.wallCore);

    elevators.forEach((ev) => {
      const ez = ev.zCenter;
      addBox(-1.6, y + 2.35, ez, WALL_T, WALL_H - 2.35, 1.7, MAT.wallCore);

      const dMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const dL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dL.position.set(-1.6, y + 1.175, ez - 0.425);
      const dR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dR.position.set(-1.6, y + 1.175, ez + 0.425);
      scene.add(dL, dR);
      ev.doorL[L] = { mesh: dL, baseZ: ez - 0.425 };
      ev.doorR[L] = { mesh: dR, baseZ: ez + 0.425 };

      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 0.36),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(`WINDA ${ev.id === 0 ? "A" : "B"} • P${L}`, "#0f172a", "#38bdf8", "#38bdf8", 30) })
      );
      sign.position.set(-1.47, y + 2.75, ez);
      sign.rotation.y = Math.PI / 2;
      scene.add(sign);
    });

    // 7. KLATKA SCHODOWA PO PRAWEJ STRONIE HOLU (x: +0.8..+4.8, drzwi przy x = +0.8, z = +2.15)
    addDoorWallZ(L, 0.8, -3.8, 3.8, 2.15, MAT.wallCore, false, 1.45, 2.25, `SCHODY P${L}`, false);
    addSlab(L, 0.8, 4.8, 1.3, 3.8, MAT.floorCore); // główny podest przy drzwiach (+Z)
    if (L === NUM_FLOORS - 1) {
      addSlab(NUM_FLOORS, 0.8, 4.8, -3.8, 3.8, MAT.floorCore);
    }

    if (L < NUM_FLOORS - 1) {
      // Bieg 1 (lewy tor x: +0.9..+2.7, wznosi się w stronę -Z: z = +1.3 -> -1.5)
      buildZStairFlight(1.8, y, y + FLOOR_H / 2, 1.3, -1.5, 1.85);
      // Spocznik pośredni (z = -3.8..-1.5, x: +0.8..+4.8)
      addBox(2.8, y + FLOOR_H / 2 - SLAB_T, -2.65, 4.0, SLAB_T, 2.3, MAT.floorCore);
      // Bieg 2 (prawy tor x: +2.9..+4.7, zawraca w stronę +Z: z = -1.5 -> +1.3 na piętro L+1)
      buildZStairFlight(3.8, y + FLOOR_H / 2, y + FLOOR_H, -1.5, 1.3, 1.85);
      // Ścianka rozdzielająca biegi (x = +2.8, z: -1.4..+1.2)
      addBox(2.8, y, -0.1, 0.16, FLOOR_H, 2.6, MAT.wallCore);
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

    // Plac z kostki od frontu (+Z) i tyłu (-Z)
    const plazaFront = new THREE.Mesh(new THREE.BoxGeometry(62, 0.14, 18), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    plazaFront.position.set(0, -0.08, 20.0);
    const roadFront = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    roadFront.position.set(0, -0.08, 32.0);
    const plazaRear = new THREE.Mesh(new THREE.BoxGeometry(58, 0.14, 12), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    plazaRear.position.set(0, -0.08, -17.0);
    scene.add(plazaFront, roadFront, plazaRear);

    // Podwyższone murowane rabaty przed skrzydłami (z c_1..c_4!) + kolizje
    [-15.5, 15.5].forEach((px) => {
      addBox(px, -0.14, 16.5, 16.0, 0.45, 4.2, new THREE.MeshLambertMaterial({ color: 0x78716c }));
      addBox(px, 0.31, 16.5, 15.2, 0.12, 3.4, new THREE.MeshLambertMaterial({ color: 0x3f6212 }));
      addOutdoorCollider(px, 16.5, 16.0, 4.2);
    });

    // Zadaszenie wejścia głównego (+Z) + Palarnia po prawej stronie placu
    addBox(0, 3.0, 12.1, 4.8, 0.16, 2.6, MAT.darkTrim);
    addBox(12.5, 0, 23.0, 4.4, 0.1, 3.2, new THREE.MeshLambertMaterial({ color: 0x64748b }));
    addBox(12.5, 2.35, 23.0, 4.4, 0.12, 3.2, MAT.darkTrim);
    [[10.4, 21.5], [14.6, 21.5], [10.4, 24.5], [14.6, 24.5]].forEach(([cx, cz]) => {
      addBox(cx, 0, cz, 0.12, 2.35, 0.12, MAT.darkTrim);
      addOutdoorCollider(cx, cz, 0.25, 0.25);
    });

    // Drzewka przed budynkiem i wzdłuż boków + kolizje pni
    [[-21, 21.5], [-8, 23.5], [21, 21.5], [-31, 6], [-31, -8], [31, 6], [31, -8]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.8, 8), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
      trunk.position.set(tx, 1.3, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 1), new THREE.MeshLambertMaterial({ color: tx < -10 && tz > 15 ? 0x7f1d1d : 0x15803d }));
      crown.position.set(tx, 3.5, tz);
      scene.add(trunk, crown);
      addOutdoorCollider(tx, tz, 0.6, 0.6);
    });
  }

  // --------------------------------------------------------------------------
  // FIZYKA RUCHU (0 PRZENIKANIA PRZEZ ŚCIANY, OKNA, MEBLE I RABATY!)
  // --------------------------------------------------------------------------
  function canStandAt(nx, nz, fl, activeFlightBase, halfFloor) {
    // 1. Zewnętrze Parteru (+Z plac przedni, -Z zaplecze)
    if (fl === 0 && activeFlightBase === null && halfFloor === null) {
      for (const oc of outdoorColliders) {
        if (nx >= oc.minX && nx <= oc.maxX && nz >= oc.minZ && nz <= oc.maxZ) return false;
      }
      if (nz > 10.8 && nz <= 36.0 && nx >= -34.0 && nx <= 34.0) return true;
      if (nz < -10.8 && nz >= -23.0 && nx >= -29.0 && nx <= 29.0) return true;
      if (nz >= 10.0 && nz <= 11.6 && Math.abs(nx) <= 0.85) return true;    // próg wyjścia przód
      if (nz >= -11.6 && nz <= -10.0 && Math.abs(nx) <= 0.8) return true;   // próg wyjścia tył
    }

    // 2. Klatka schodowa po PRAWEJ (x: +0.8..+4.8, z: -3.8..+3.8)
    const inMainLanding = nx >= 1.1 && nx <= 4.5 && nz >= 1.3 && nz <= 3.45;
    const inHalfLanding = nx >= 1.1 && nx <= 4.5 && nz >= -3.45 && nz <= -1.5;
    const inFlight1 = nx >= 1.1 && nx <= 2.55 && nz >= -1.55 && nz <= 1.35;
    const inFlight2 = nx >= 3.05 && nx <= 4.5 && nz >= -1.55 && nz <= 1.35;

    if (inMainLanding && (activeFlightBase === null || Math.abs(player.y - fl * FLOOR_H) < 1.2)) return true;
    if (inHalfLanding && (halfFloor !== null || activeFlightBase !== null)) return true;
    if (inFlight1) {
      if (activeFlightBase === null && halfFloor === null && fl < NUM_FLOORS - 1) return true;
      if (halfFloor !== null) return true;
      if (activeFlightBase !== null) {
        const ty = activeFlightBase * FLOOR_H + Math.max(0, Math.min(1, (1.3 - nz) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(player.y - ty) < 1.45) return true;
      }
    }
    if (inFlight2) {
      if (activeFlightBase === null && halfFloor === null && fl > 0) return true;
      if (halfFloor !== null) return true;
      if (activeFlightBase !== null) {
        const ty = (activeFlightBase + 0.5) * FLOOR_H + Math.max(0, Math.min(1, (nz + 1.5) / 2.8)) * (FLOOR_H / 2);
        if (Math.abs(player.y - ty) < 1.45) return true;
      }
    }

    if (activeFlightBase !== null || halfFloor !== null) return false;

    // 3. Meble i ławki (segmentowe!)
    for (const fc of furnitureCollidersByFloor[fl]) {
      if (nx >= fc.minX && nx <= fc.maxX && nz >= fc.minZ && nz <= fc.maxZ) return false;
    }

    // 4. Dwie windy na LEWEJ ścianie (x: -4.8..-1.6, drzwi przy x = -1.6)
    for (const ev of elevators) {
      if (!ev.doorsClosed && Math.round(ev.floor) === fl) {
        const ez = ev.zCenter;
        if (nx >= -4.35 && nx <= -1.9 && nz >= ez - 1.15 && nz <= ez + 1.15) return true;
        if (nx >= -2.1 && nx <= -1.15 && Math.abs(nz - ez) <= 0.6) return true;
      }
    }

    // 5. Pokoje, korytarze, galeria P1
    for (const b of walkBoxesByFloor[fl]) {
      if (nx >= b.minX && nx <= b.maxX && nz >= b.minZ && nz <= b.maxZ) return true;
    }

    // 6. Mostki drzwiowe
    for (const d of doorBridgesByFloor[fl]) {
      if (nx >= d.minX && nx <= d.maxX && nz >= d.minZ && nz <= d.maxZ) return true;
    }

    return false;
  }

  function updateStairHeight() {
    const insideStair = player.x >= 0.8 && player.x <= 4.8 && player.z >= -3.8 && player.z <= 3.8;
    if (!insideStair || player.z > 1.3) {
      if (player.activeFlightBase !== null) {
        player.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(player.y / FLOOR_H)));
        player.activeFlightBase = null;
      }
      player.halfFloor = null;
      player.y = player.floor * FLOOR_H;
    } else if (player.z < -1.5) {
      if (player.activeFlightBase !== null) {
        player.halfFloor = player.activeFlightBase;
        player.activeFlightBase = null;
      }
      if (player.halfFloor !== null) {
        player.y = (player.halfFloor + 0.5) * FLOOR_H;
      }
    } else {
      if (player.x <= 2.8) {
        if (player.activeFlightBase === null) {
          player.activeFlightBase = player.halfFloor !== null ? player.halfFloor : player.floor;
          player.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (1.3 - player.z) / 2.8));
        player.y = player.activeFlightBase * FLOOR_H + t * (FLOOR_H / 2);
      } else {
        if (player.activeFlightBase === null) {
          player.activeFlightBase = player.halfFloor !== null ? player.halfFloor : Math.max(0, player.floor - 1);
          player.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (player.z + 1.5) / 2.8));
        player.y = (player.activeFlightBase + 0.5) * FLOOR_H + t * (FLOOR_H / 2);
      }
      player.floor = Math.max(0, Math.min(NUM_FLOORS - 1, Math.round(player.y / FLOOR_H)));
    }
  }

  function currentZoneLabel() {
    if (player.activeFlightBase !== null || player.halfFloor !== null) {
      return `Klatka Schodowa (Prawa strona • P${player.floor})`;
    }
    if (player.floor === 0 && player.z > 10.8) return "Dziedziniec przed Budynkiem C (ul. Kolejowa 5/7)";
    if (player.floor === 0 && player.z < -10.8) return "Zaplecze zewnętrzne (Tył budynku)";
    for (const ev of elevators) {
      if (player.x < -1.6 && Math.abs(player.z - ev.zCenter) < 1.6) return `${ev.name} (Piętro ${player.floor})`;
    }
    for (const r of roomMetaByFloor[player.floor]) {
      if (player.x >= r.x1 && player.x <= r.x2 && player.z >= r.z1 && player.z <= r.z2) return r.name;
    }
    return `Piętro ${player.floor}`;
  }

  function runArchitectureAudit() {
    const errors = [];
    for (let fl = 0; fl < NUM_FLOORS; fl++) {
      for (const b of walkBoxesByFloor[fl]) {
        if (b.maxX <= b.minX || b.maxZ <= b.minZ) errors.push(`Za wąska strefa P${fl}`);
      }
    }
    const report = {
      floors: NUM_FLOORS,
      footprint: "52.0m x 24.0m (~1248 m²)",
      totalRoomsLogged: roomMetaByFloor.reduce((s, a) => s + a.length, 0),
      totalDoors: doors.length,
      totalWallSegments: wallRecords.length,
      elevatorsCount: elevators.length,
      errors
    };
    window.BUDYNEK_C_AUDIT = report;
    return report;
  }

  // Minimapa 1:1 z rzutami (Góra = -Z Tył, Dół = +Z Wejście Główne, Lewo = -X 2 Windy!)
  function drawMinimap() {
    const canvas = document.getElementById("minimap");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, w, h);

    const toPxX = (x) => ((x + 28) / 56) * w;
    const toPxY = (z) => ((z + 14) / 28) * h;

    const fl = player.floor;

    roomMetaByFloor[fl].forEach((r) => {
      ctx.fillStyle = r.name.includes("Korytarz") ? "#334155" : r.name.includes("Hol") ? "#1e3a8a" : r.name.includes("WC") ? "#475569" : "#1e293b";
      ctx.fillRect(toPxX(r.x1), toPxY(r.z1), toPxX(r.x2) - toPxX(r.x1), toPxY(r.z2) - toPxY(r.z1));
    });

    // Dwie windy po LEWEJ (niebieskie)
    elevators.forEach((ev) => {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(toPxX(-4.8), toPxY(ev.zCenter - 1.65), toPxX(-1.6) - toPxX(-4.8), toPxY(ev.zCenter + 1.65) - toPxY(ev.zCenter - 1.65));
    });

    // Ściany
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.4;
    wallRecords.filter((wr) => wr.floor === fl).forEach((wr) => {
      ctx.beginPath();
      ctx.moveTo(toPxX(wr.x1), toPxY(wr.z1));
      ctx.lineTo(toPxX(wr.x2), toPxY(wr.z2));
      ctx.stroke();
    });

    // Drzwi (zielone)
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.4;
    doors.filter((d) => d.floor === fl).forEach((d) => {
      ctx.beginPath();
      if (d.rotated) {
        ctx.moveTo(toPxX(d.x), toPxY(d.z - 0.72));
        ctx.lineTo(toPxX(d.x), toPxY(d.z + 0.72));
      } else {
        ctx.moveTo(toPxX(d.x - 0.72), toPxY(d.z));
        ctx.lineTo(toPxX(d.x + 0.72), toPxY(d.z));
      }
      ctx.stroke();
    });

    // Podpis orientacji na minimapie
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.fillText("TYŁ (-Z)", w / 2 - 18, 10);
    ctx.fillText("WEJŚCIE (+Z)", w / 2 - 28, h - 4);

    // Gracz (grot skierowany zgodnie z patrzeniem: yaw=0 -> góra/-Z!)
    const px = toPxX(player.x);
    const py = toPxY(player.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-player.yaw);
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(-4.5, 5);
    ctx.lineTo(4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function rideElevator(evIdx, targetFloor) {
    const ev = elevators[evIdx];
    if (!ev || ev.phase !== "idle" || targetFloor === Math.round(ev.floor)) return;
    ev.targetFloor = targetFloor;
    ev.doorsClosed = true;
    ev.phase = "closing";
    ev.timer = 0.35;
    player.ridingElev = evIdx;
  }

  function updateElevators(dt) {
    elevators.forEach((ev, idx) => {
      if (ev.phase === "idle") {
        // Drzwi otwierają się TYLKO od strony Holu Wind / wewnątrz kabiny (nie zza ściany!)
        const near = Math.round(ev.floor) === player.floor && player.x > -4.6 && player.x < 0.8 && Math.abs(player.z - ev.zCenter) < 2.25;
        const targetOpen = near ? 0.8 : 0.0;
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
          dL.mesh.position.z += ((dL.baseZ - 0.8) - dL.mesh.position.z) * Math.min(1, dt * 10);
          dR.mesh.position.z += ((dR.baseZ + 0.8) - dR.mesh.position.z) * Math.min(1, dt * 10);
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

  let extOrbitAngle = 0.62;
  let lastT = 0;

  function animate(ts) {
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;

    updateElevators(dt);

    doors.forEach((d) => {
      const dist = d.floor === player.floor ? Math.hypot(player.x - d.x, player.z - d.z) : 99;
      const rad = d.isOpen ? 2.4 : 1.85;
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
        // Standardowa konwencja Three.js: yaw=0 patrzy na -Z (w głąb rzutu), D idzie w +X (PRAWO), A w -X (LEWO)!
        const fx = -Math.sin(player.yaw);
        const fz = -Math.cos(player.yaw);
        const rx = Math.cos(player.yaw);
        const rz = -Math.sin(player.yaw);
        let vx = fx * fwd + rx * right;
        let vz = fz * fwd + rz * right;
        const len = Math.hypot(vx, vz) || 1;
        vx /= len;
        vz /= len;

        const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8.2 : 4.6;
        const nx = player.x + vx * speed * dt;
        const nz = player.z + vz * speed * dt;

        if (canStandAt(nx, player.z, player.floor, player.activeFlightBase, player.halfFloor)) player.x = nx;
        if (canStandAt(player.x, nz, player.floor, player.activeFlightBase, player.halfFloor)) player.z = nz;
        updateStairHeight();
      }
    }

    const elevPanel = document.getElementById("elev-panel");
    const nearElevIdx = elevators.findIndex((ev) => player.x > -4.6 && player.x < 0.8 && Math.abs(player.z - ev.zCenter) < 1.9);
    if (nearElevIdx !== -1 && camMode === "fpp") {
      elevPanel.classList.remove("hidden");
      document.getElementById("elev-name").textContent = `${elevators[nearElevIdx].name} • P${Math.round(elevators[nearElevIdx].floor)}`;
      elevPanel.dataset.ev = nearElevIdx;
    } else {
      elevPanel.classList.add("hidden");
    }

    document.getElementById("hud-room").textContent = camMode === "exterior" ? "Podgląd Elewacji Budynku C (52m × 24m)" : currentZoneLabel();
    document.getElementById("hud-coords").textContent = `P${player.floor} • X: ${player.x.toFixed(1)}  Y: ${player.y.toFixed(1)}  Z: ${player.z.toFixed(1)}`;
    drawMinimap();

    if (camMode === "exterior") {
      extOrbitAngle += dt * 0.1;
      const dist = 48;
      camera.position.set(Math.sin(extOrbitAngle) * dist, 14, Math.cos(extOrbitAngle) * dist + 4);
      camera.lookAt(0, 11, 0);
    } else {
      const eye = new THREE.Vector3(player.x, player.y + 1.65, player.z);
      const look = eye.clone().add(new THREE.Vector3(
        -Math.sin(player.yaw) * Math.cos(player.pitch),
        Math.sin(player.pitch),
        -Math.cos(player.yaw) * Math.cos(player.pitch)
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
    scene.background = new THREE.Color(0xcbd5e1);
    scene.fog = new THREE.FogExp2(0xdce3ec, 0.002);

    camera = new THREE.PerspectiveCamera(70, container.clientWidth / container.clientHeight, 0.15, 280);
    renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xf1f5f9, 0.92);
    const sun = new THREE.DirectionalLight(0xfffbeb, 0.72);
    sun.position.set(32, 55, 36);
    const fill = new THREE.DirectionalLight(0xbfdbfe, 0.35);
    fill.position.set(-28, 22, -26);
    scene.add(amb, sun, fill);

    initMaterials();
    buildExteriorYard();
    buildParterFloor();
    for (let fl = 1; fl < NUM_FLOORS; fl++) buildUpperFloor(fl);
    buildElevatorCabs();

    const audit = runArchitectureAudit();
    document.getElementById("hud-audit").textContent =
      `${audit.footprint} • Ściany: ${audit.totalWallSegments} • Drzwi: ${audit.totalDoors} • Windy: ${audit.elevatorsCount} (LEWO) • Błędy: ${audit.errors.length}`;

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

    document.querySelectorAll(".fl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fl = Number(btn.dataset.fl);
        if (fl === 0) teleportTo(0.25, 9.7, 0, 0);
        else teleportTo(-0.2, 4.8, fl, 0);
      });
    });
    document.getElementById("btn-lobby").onclick = () => teleportTo(0.25, 9.7, 0, 0);
    document.getElementById("btn-elev-hall").onclick = () => teleportTo(-0.2, 1.9, player.floor, Math.PI / 2); // patrzy w LEWO na 2 windy!
    document.getElementById("btn-yard").onclick = () => teleportTo(0, 22.0, 0, 0);
    document.getElementById("btn-ext-view").onclick = (e) => {
      camMode = camMode === "fpp" ? "exterior" : "fpp";
      e.target.textContent = camMode === "exterior" ? "👁️ Wróć do FPP" : "🏢 Kamera Elewacji";
    };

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
