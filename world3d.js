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
  const PLAYER_RADIUS = 0.38;
  const NUM_FLOORS = 7;
  const ACCESSIBLE_FLOORS = [0, 1, 2, 5];

  const COFFEE_POS = { floor: 5, x: -24.2, z: 10.6 };
  const KINGA_POS = { floor: 1, x: 2.45, z: -8.15 };

  let scene, camera, renderer, container;
  let elevators = [];
  let serverLeds = [];
  let ticketBeacons = {};
  let questDiamonds = [];
  let goldArrows = {};
  let roomDoors = {};
  let repairFx = {};
  let roomScreens = {};
  let taskStations = {};
  let serverAnim = { doorPivot: null, blade: null, baseZ: 0, fan: null };
  let plotterAnim = { paper: null, baseZ: 0, carriage: null, baseX: 0 };
  let npcList = [];
  let prologueVisitors = [];
  let seatRegistry = [];
  let elevCallPanels = {};
  let corridorWalkers = [];
  let meetingGroups = [];
  let lastMumbleTime = -10;
  let subtitleState = { timer: 0, speaker: "", unit: "", text: "", color: "#38bdf8" };
  let cutsceneCam = null;
  let lastActiveState = null;
  let chairGeomCache = null;
  let heroMeshes = {};
  let corridorLamps = [];
  let hangingLamps = [];
  let exteriorTrees = [];
  let xmasBaubles = [];

  let collectibles = [];
  let xmasStar = null;
  let xmasMode = 0;

  let walkBoxesByFloor = [];
  let doorBridgesByFloor = [];
  let furnColsByFloor = [];
  let outdoorColliders = [];
  let wallRecords = [];
  let roomMetaByFloor = [];
  let dataRef = null;
  let archGroup = null;       // Ściany, stropy, sufity, okna, schody, ościeżnice — ZAWSZE widoczne!
  let interiorGroups = [];    // Biurka, krzesła, szafki, NPC-e — ukrywane tylko dla innych pięter!
  let _protectedObjs = new Set();
  const _v1 = new THREE.Vector3();
  const _v2 = new THREE.Vector3();
  const _v3 = new THREE.Vector3();
  const _v4 = new THREE.Vector3();
  const _v5 = new THREE.Vector3();
  const _v6 = new THREE.Vector3();
  let _doorIds = [], _beaconIds = [], _arrowIds = [], _screenIds = [], _fxIds = [];
  let _xmasObjRef = null;
  let _wallsByFloor = [];
  const stallsByFloor = [];
  let _doorsByFloor = [];
  let _frameCount = 0;
  let _eventsBound = false;
  let _domRefs = {};

  function addArch(...objs) {
    const tgt = archGroup || scene;
    for (let i = 0; i < objs.length; i++) if (objs[i]) tgt.add(objs[i]);
    return objs[0];
  }
  function addInt(fl, ...objs) {
    const tgt = (fl >= 0 && fl < NUM_FLOORS && interiorGroups[fl]) ? interiorGroups[fl] : scene;
    for (let i = 0; i < objs.length; i++) if (objs[i]) tgt.add(objs[i]);
    return objs[0];
  }
  function protect(...objs) {
    for (let i = 0; i < objs.length; i++) if (objs[i]) _protectedObjs.add(objs[i]);
  }

  function mergeStaticGroup(group, protectedSet) {
    if (!group) return { before: 0, after: 0 };
    group.updateMatrixWorld(true);
    const buckets = new Map();
    const toRemove = [];
    let before = 0;

    function visit(obj) {
      if (protectedSet.has(obj)) return;
      if (obj.isMesh && !obj.isSprite && !obj.isInstancedMesh && obj.geometry && obj.material && !Array.isArray(obj.material)) {
        before++;
        const mat = obj.material;
        const geo = obj.geometry;
        const isGlassPane = (mat === MAT.glass || mat === MAT.glassDark);
        // Keep walls in separate floor/axis batches for culling.
        const wall = mat === MAT.wallCore || mat === MAT.wallInt || mat === MAT.wallAtrium;
        if ((mat.transparent && !isGlassPane) || (mat.alphaTest && mat.alphaTest > 0)) return;
        const pos = geo.getAttribute && geo.getAttribute("position");
        const nrm = geo.getAttribute && geo.getAttribute("normal");
        if (!pos || !nrm) return;
        const hasUv = !!(geo.getAttribute && geo.getAttribute("uv"));
        const size = geo.parameters;
        const partition = wall && size ? "|" + Math.floor(obj.position.y / FLOOR_H) + "|" + (size.width > size.depth) : "";
        const key = mat.uuid + partition + (hasUv ? "|uv" : "|nu");
        let b = buckets.get(key);
        if (!b) { b = { mat, hasUv, items: [] }; buckets.set(key, b); }
        b.items.push(obj);
      } else if (obj.children && obj.children.length) {
        const ch = obj.children.slice();
        for (let i = 0; i < ch.length; i++) visit(ch[i]);
      }
    }
    visit(group);

    let mergedCount = 0;
    buckets.forEach((b) => {
      if (b.items.length < 2) return;
      const tempGeos = [];
      let totalVerts = 0;
      for (let i = 0; i < b.items.length; i++) {
        const mesh = b.items[i];
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        g.applyMatrix4(mesh.matrixWorld);
        const p = g.getAttribute("position");
        const n = g.getAttribute("normal");
        if (!p || !n) { g.dispose(); continue; }
        totalVerts += p.count;
        tempGeos.push({ g, mesh });
      }
      if (tempGeos.length < 2) {
        tempGeos.forEach((x) => x.g.dispose());
        return;
      }
      const posArr = new Float32Array(totalVerts * 3);
      const nrmArr = new Float32Array(totalVerts * 3);
      const uvArr = b.hasUv ? new Float32Array(totalVerts * 2) : null;
      let vOff = 0;
      for (let i = 0; i < tempGeos.length; i++) {
        const { g, mesh } = tempGeos[i];
        const p = g.getAttribute("position");
        const n = g.getAttribute("normal");
        posArr.set(p.array, vOff * 3);
        nrmArr.set(n.array, vOff * 3);
        if (uvArr) {
          const u = g.getAttribute("uv");
          if (u) uvArr.set(u.array, vOff * 2);
        }
        vOff += p.count;
        g.dispose();
        toRemove.push(mesh);
      }
      const mGeo = new THREE.BufferGeometry();
      mGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      mGeo.setAttribute("normal", new THREE.BufferAttribute(nrmArr, 3));
      if (uvArr) mGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      mGeo.computeBoundingSphere();
      const mMesh = new THREE.Mesh(mGeo, b.mat);
      mMesh.matrixAutoUpdate = false;
      mMesh.updateMatrix();
      group.add(mMesh);
      mergedCount++;
    });

    for (let i = 0; i < toRemove.length; i++) {
      const m = toRemove[i];
      if (m.parent) m.parent.remove(m);
    }
    // r147 propagates force even through matrixWorldAutoUpdate=false.
    // Stop at static branches only after baking their final world transforms.
    group.updateMatrixWorld(true);
    function bake(node) {
      if (protectedSet.has(node)) return true;
      let dynamic = false;
      for (const child of node.children) {
        if (bake(child)) dynamic = true;
      }
      node.matrixAutoUpdate = false;
      if (!dynamic && node !== group) node.matrixWorldAutoUpdate = false;
      return dynamic;
    }
    bake(group);
    return { before, after: before - toRemove.length + mergedCount };
  }

  const camState = {
    yaw: 0, // 0 patrzy w -Z (wgłąb budynku), -PI/2 w +X (prawo), +PI/2 w -X (lewo)
    pitch: 0,
    swagOrbitAngle: 0.35,
    bobPhase: 0,
    bobAmp: 0,
    fov: 70,
    shoveTimer: 0,
    shoveMax: 0.38,
    shoveSide: 1,
    shoveCooldown: 0,
    bumpTimer: 0,
    bumpMax: 0.44,
    bumpCooldown: 0,
    bumpRoll: 0,
    bumpPitch: 0,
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

  function dampAngle(cur, target, rate, dt) {
    const diff = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
    return cur + diff * (1 - Math.exp(-rate * dt));
  }

  function clearPoseOverlay(rig) {
    const o = rig && rig._ov;
    if (!o) return;
    if (rig.torsoGroup) {
      rig.torsoGroup.rotation.x -= o.tx;
      rig.torsoGroup.rotation.y -= o.ty;
      rig.torsoGroup.rotation.z -= o.tz;
      rig.torsoGroup.position.y -= o.py;
    }
    if (rig.leftArm) {
      rig.leftArm.rotation.x -= o.lax;
      rig.leftArm.rotation.z -= o.laz;
    }
    if (rig.rightArm) {
      rig.rightArm.rotation.x -= o.rax;
      rig.rightArm.rotation.z -= o.raz;
    }
    if (rig.leftElbow) rig.leftElbow.rotation.x -= o.lex;
    if (rig.rightElbow) rig.rightElbow.rotation.x -= o.rex;
    if (rig.headGroup) {
      rig.headGroup.rotation.y -= o.hy;
      rig.headGroup.rotation.z -= o.hz;
    }
    rig._ov = null;
  }

  function applyPoseOverlay(rig, o) {
    if (!rig || !o) return;
    const applied = { tx: 0, ty: 0, tz: 0, py: 0, lax: 0, laz: 0, rax: 0, raz: 0, lex: 0, rex: 0, hy: 0, hz: 0 };
    if (rig.torsoGroup) {
      const x0 = rig.torsoGroup.rotation.x;
      const y0 = rig.torsoGroup.rotation.y;
      const z0 = rig.torsoGroup.rotation.z;
      rig.torsoGroup.rotation.x = Math.max(-0.28, Math.min(0.35, x0 + o.tx));
      rig.torsoGroup.rotation.y = y0 + o.ty;
      rig.torsoGroup.rotation.z = Math.max(-0.18, Math.min(0.18, z0 + o.tz));
      rig.torsoGroup.position.y += o.py;
      applied.tx = rig.torsoGroup.rotation.x - x0;
      applied.ty = rig.torsoGroup.rotation.y - y0;
      applied.tz = rig.torsoGroup.rotation.z - z0;
      applied.py = o.py;
    }
    if (rig.leftArm) {
      rig.leftArm.rotation.x += o.lax;
      rig.leftArm.rotation.z += o.laz;
      applied.lax = o.lax; applied.laz = o.laz;
    }
    if (rig.rightArm) {
      rig.rightArm.rotation.x += o.rax;
      rig.rightArm.rotation.z += o.raz;
      applied.rax = o.rax; applied.raz = o.raz;
    }
    if (rig.leftElbow) { rig.leftElbow.rotation.x += o.lex; applied.lex = o.lex; }
    if (rig.rightElbow) { rig.rightElbow.rotation.x += o.rex; applied.rex = o.rex; }
    if (rig.headGroup) {
      rig.headGroup.rotation.y += o.hy;
      rig.headGroup.rotation.z += o.hz;
      applied.hy = o.hy; applied.hz = o.hz;
    }
    rig._ov = applied;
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

  function makeElevatorTransomTexture(label, floorTxt, dir = 0, isLocked = false) {
    const k = `elvT|${label}|${floorTxt}|${dir}|${isLocked ? 1 : 0}`;
    if (texCache[k]) return retainMap(k, texCache[k]);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    // Ciemny panel LED ze stali szczotkowanej
    ctx.fillStyle = isLocked ? "#2a0a0d" : "#0b1220";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = isLocked ? "#ef4444" : "#334155";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 120);
    // Lewy kafelek szybu (A / B)
    ctx.fillStyle = isLocked ? "#7f1d1d" : "#11223d";
    ctx.fillRect(16, 16, 118, 96);
    ctx.strokeStyle = isLocked ? "#f87171" : "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 114, 92);
    ctx.fillStyle = isLocked ? "#fecaca" : "#e0f2fe";
    ctx.font = "bold 68px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 75, 68);
    // Pionowy separator
    ctx.fillStyle = isLocked ? "#7f1d1d" : "#1e293b";
    ctx.fillRect(156, 20, 4, 88);
    // Środek: aktualne piętro kabiny
    ctx.fillStyle = isLocked ? "#f87171" : "#f8fafc";
    ctx.font = floorTxt.length >= 3 ? "bold 56px Segoe UI, sans-serif" : "bold 72px Segoe UI, sans-serif";
    ctx.fillText(floorTxt, 270, 68);
    // Prawy separator
    ctx.fillStyle = isLocked ? "#7f1d1d" : "#1e293b";
    ctx.fillRect(380, 20, 4, 88);
    // Prawa strona: czyste, płaskie, geometryczne strzałki ▲ i ▼ (bez koślawych stożków!)
    const drawTri = (cx, cy, up, active, color) => {
      ctx.beginPath();
      if (up) {
        ctx.moveTo(cx, cy - 17);
        ctx.lineTo(cx + 22, cy + 15);
        ctx.lineTo(cx - 22, cy + 15);
      } else {
        ctx.moveTo(cx, cy + 17);
        ctx.lineTo(cx + 22, cy - 15);
        ctx.lineTo(cx - 22, cy - 15);
      }
      ctx.closePath();
      ctx.fillStyle = active ? color : (isLocked ? "#450a0a" : "#1e293b");
      ctx.fill();
      ctx.strokeStyle = active ? color : (isLocked ? "#7f1d1d" : "#334155");
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    if (isLocked) {
      ctx.fillStyle = "#f87171";
      ctx.font = "bold 46px Segoe UI, sans-serif";
      ctx.fillText("✕", 446, 68);
    } else {
      drawTri(446, 40, true, dir > 0, "#10b981");
      drawTri(446, 88, false, dir < 0, "#f59e0b");
    }
    const tex = new THREE.CanvasTexture(c);
    retainMap(k, tex);
    return tex;
  }

  function registerSeat(cfg) {
    if (!cfg) return null;
    const seat = {
      id: cfg.id || `seat_${seatRegistry.length}`,
      floor: cfg.floor,
      x: cfg.x,
      z: cfg.z,
      y: cfg.floor * FLOOR_H,
      rotY: cfg.rotY || 0,
      standX: cfg.standX !== undefined ? cfg.standX : cfg.x,
      standZ: cfg.standZ !== undefined ? cfg.standZ : cfg.z,
      roomId: cfg.roomId || null,
      chair: cfg.chair || null,
      isDesk: !!cfg.isDesk,
      isConf: !!cfg.isConf,
      label: cfg.label || "Krzesło"
    };
    seatRegistry.push(seat);
    return seat;
  }

  function makeRoundBadgeTexture(text, bg = "#064e3b", fg = "#f8fafc", border = "#34d399", fontPx = 76) {
    const k = `rnd|${text}|${bg}|${fg}|${border}|${fontPx}`;
    if (texCache[k]) return retainMap(k, texCache[k]);
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.arc(64, 64, 59, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontPx}px Segoe UI, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 67);
    const tex = new THREE.CanvasTexture(c);
    retainMap(k, tex);
    return tex;
  }

  function makeSquareBadgeTexture(text, bg = "#0f172a", fg = "#f8fafc", border = "#38bdf8", fontPx = 74) {
    const k = `sq|${text}|${bg}|${fg}|${border}|${fontPx}`;
    if (texCache[k]) return texCache[k];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontPx}px Segoe UI, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 64, 67);
    const tex = new THREE.CanvasTexture(c);
    texCache[k] = tex;
    return tex;
  }

  function makeDoorSignTexture(title, subtitle = "", bg = "#0f172a", fg = "#f8fafc", border = "#38bdf8", compactWide = false) {
    const k = `door|${compactWide ? "W" : "S"}|${title}|${subtitle}|${bg}|${fg}|${border}`;
    if (texCache[k]) return retainMap(k, texCache[k]);
    const c = document.createElement("canvas");
    if (compactWide) {
      c.width = 512;
      c.height = 160;
      const ctx = c.getContext("2d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 160);
      ctx.strokeStyle = border;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 504, 152);
      ctx.fillStyle = fg;
      ctx.font = "bold 30px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, 256, subtitle ? 52 : 80, 476);
      if (subtitle) {
        ctx.strokeStyle = border;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(28, 84); ctx.lineTo(484, 84); ctx.stroke();
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 20px Segoe UI, sans-serif";
        ctx.fillText(subtitle, 256, 120, 474);
      }
      const tex = new THREE.CanvasTexture(c);
      retainMap(k, tex);
      return tex;
    }

    // Ramka naścienna obok drzwi (format 4:3, poziom wzroku)
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = "#16243d";
    ctx.fillRect(8, 8, 496, 108);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 374);
    ctx.strokeStyle = border;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(18, 116); ctx.lineTo(494, 116); ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Nagłówek: numer pokoju w pigułce + nazwa (albo wyśrodkowany tytuł)
    const numMatch = /^(\d{3}[a-z]?)\s+(.+)$/i.exec(title);
    ctx.textBaseline = "middle";
    if (numMatch) {
      const rNum = numMatch[1];
      const rName = numMatch[2];
      ctx.save();
      ctx.fillStyle = border;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(24, 26, 116, 68);
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = border;
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 26, 116, 68);
      ctx.restore();
      ctx.fillStyle = fg;
      ctx.font = "bold 40px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(rNum, 82, 62, 104);
      ctx.font = "bold 36px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(rName, 156, 62, 330);
    } else {
      ctx.fillStyle = fg;
      ctx.font = "bold 38px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, 256, 62, 464);
    }

    // Dolna część: lista osób w pokoju (duża, czytelna czcionka)
    if (subtitle) {
      let lines = [];
      if (subtitle.includes(" • ")) {
        lines = subtitle.split(" • ").map((s) => s.trim()).filter(Boolean);
      } else {
        const words = subtitle.split(" ");
        let cur = "";
        words.forEach((w) => {
          const test = cur ? `${cur} ${w}` : w;
          if (test.length > 22 && cur) { lines.push(cur); cur = w; }
          else cur = test;
        });
        if (cur) lines.push(cur);
      }
      const cnt = lines.length;
      const fontSize = cnt <= 1 ? 36 : cnt === 2 ? 33 : cnt === 3 ? 31 : cnt === 4 ? 29 : 27;
      const step = cnt <= 1 ? 0 : Math.min(54, Math.floor(228 / cnt));
      const startY = 248 - ((cnt - 1) * step) / 2;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 ${fontSize}px Segoe UI, sans-serif`;
      ctx.textAlign = "center";
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, 256, startY + idx * step, 456);
      });
    }
    const tex = new THREE.CanvasTexture(c);
    retainMap(k, tex);
    return tex;
  }

  // Each dynamic sign material holds one reference, including its initial map.
  const signRefs = new WeakMap();
  function retainMap(key, texture) {
    const ref = signRefs.get(texture) || { key, count: 0 };
    ref.count++;
    signRefs.set(texture, ref);
    texCache[key] = texture;
    return texture;
  }

  function replaceSignMap(material, texture) {
    const old = material.map;
    material.map = texture;
    const ref = signRefs.get(old);
    if (ref && --ref.count === 0) {
      delete texCache[ref.key];
      signRefs.delete(old);
      old.dispose();
    }
  }

  function removeBubble(owner) {
    const sprite = owner.bubbleSprite;
    owner.group.remove(sprite);
    sprite.material.map.dispose();
    sprite.material.dispose();
    owner.bubbleSprite = null;
  }

  function refreshDoorSigns() {
    const cleanShort = (nm) => nm.replace(/^(Spec\.|Insp\.|Ref\.|Koord\.|Anal\.|Ekonom\.|Księg\.|Prawn\.|Radca|Przew\.|Kier\.|Prof\.|Arch\.|Cykl\.|Eko\.|Most\.|Lab\.|Red\.|Graf\.|Geod\.|Proj\.|Inż\.|Kand\.|Aud\.|Kontr\.|Gł\. Księg\.)\s*/i, "");
    const staticSub = {
      f0_exit_front: "Centrala MZDW • ul. Kolejowa",
      f0_exit_rear: "Wyjście tylne • Dostawy i Poczta",
      f0_lock_w: "Brak dostępu (Obca firma)",
      f0_lock_e: "Brak dostępu (Obca firma)",
      f5_baza: "Maciek • Mirek • Jacek • Daniel • Maciek 2",
      f5_serwerownia: "Proxmox VE • MikroTik • UPS APC",
      f5_kuchnia: "Kawa • Zlew • Stoliki • Mikrofalówka",
      f2_kuchnia: "Kawa • Zlew • Stoliki • Mikrofalówka"
    };
    Object.keys(roomDoors).forEach((id) => {
      const d = roomDoors[id];
      if (!d.signMesh || !d.baseLabel) return;
      let sub = "";
      if (d.locked) sub = "Brak dostępu (Obca firma)";
      else if (staticSub[id]) sub = staticSub[id];
      else if (id.includes("_wc")) sub = "WC • Kabiny • Umywalki";
      else if (id.startsWith("stair_d_")) sub = "Klatka schodowa • P0 / P1 / P2 / P5";
      else {
        const ppl = npcList.filter((n) => n.roomId === id).map((n) => cleanShort(n.name));
        if (ppl.length > 0) sub = ppl.slice(0, 5).join(" • ");
      }
      const fg = d.locked ? "#fca5a5" : "#f8fafc";
      const br = d.locked ? "#ef4444" : (d.signColor || "#38bdf8");
      replaceSignMap(d.signMesh.material, makeDoorSignTexture(d.baseLabel, sub, "#0f172a", fg, br, !!d.signWide));
    });
  }

  function makeMonitorTexture(mode = "normal") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (Array.isArray(mode)) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = mode === window.MZDW_STORY.PROLOGUE_SCREENS.locked ? "#b91c1c" : "#0369a1";
      ctx.fillRect(0, 0, c.width, 36);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px Segoe UI";
      mode.forEach((line, i) => ctx.fillText(line, 10, 23 + i * 38, 236));
    } else if (mode === "excel") {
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

  function makeNameSprite(name, color, unit = "") {
    const c = document.createElement("canvas");
    c.width = 384; c.height = 84;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    const sub = (unit || "").trim();
    ctx.font = "600 22px Segoe UI, system-ui, sans-serif";
    const nameW = Math.min(280, ctx.measureText(name).width);
    ctx.font = "500 14px Segoe UI, system-ui, sans-serif";
    const subW = sub ? Math.min(300, ctx.measureText(sub).width) : 0;
    const pillW = Math.max(126, Math.max(nameW, subW) + 52);
    const pillH = sub ? 58 : 38;
    const x = (c.width - pillW) / 2;
    const y = (c.height - pillH) / 2;
    const r = sub ? 18 : pillH / 2;
    // Nowoczesna, półprzezroczysta pigułka nad głową z nazwą oraz rolą/działem
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + pillW - r, y);
    ctx.quadraticCurveTo(x + pillW, y, x + pillW, y + r);
    ctx.lineTo(x + pillW, y + pillH - r);
    ctx.quadraticCurveTo(x + pillW, y + pillH, x + pillW - r, y + pillH);
    ctx.lineTo(x + r, y + pillH);
    ctx.quadraticCurveTo(x, y + pillH, x, y + r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Drobna kolorowa kropka roli/działu
    const topY = sub ? y + 19 : y + pillH / 2;
    ctx.beginPath();
    ctx.arc(x + 20, topY, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = color || "#38bdf8";
    ctx.fill();
    // Czytelny podpis z delikatnym cieniem
    ctx.fillStyle = "#f8fafc";
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 3;
    ctx.font = "600 22px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(name, x + 34, topY + 0.5, 286);
    if (sub) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 14px Segoe UI, system-ui, sans-serif";
      ctx.fillText(sub, x + 34, y + 42, 304);
    }
    const mat = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthTest: true,
      depthWrite: false,
      opacity: 0.9
    });
    const spr = new THREE.Sprite(mat);
    const bsW = 1.18, bsH = 0.258;
    spr.scale.set(bsW, bsH, 1);
    spr.userData.baseScale = [bsW, bsH];
    spr.userData.badgeColor = color || "#38bdf8";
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
      depthTest: true,
      depthWrite: false
    }));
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
    MAT.glass = new THREE.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, depthWrite: false });
    MAT.glassDark = new THREE.MeshLambertMaterial({ color: 0x243447, transparent: true, opacity: 0.56, depthWrite: false });
    MAT.redLeather = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    MAT.deskBody = new THREE.MeshLambertMaterial({ color: 0xdde2e8 });     // stonowana lada recepcji/ochrony
    MAT.deskTop = new THREE.MeshLambertMaterial({ color: 0x64748b });      // kontrastowy blat
    MAT.whiteMat = new THREE.MeshLambertMaterial({ color: 0xe5e7eb, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    MAT.woodDesk = new THREE.MeshLambertMaterial({ color: 0x854d0e });
    MAT.steel = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    MAT.doorWood = new THREE.MeshLambertMaterial({ color: 0x7c4a1d });
    MAT.doorLocked = new THREE.MeshLambertMaterial({ color: 0x450a0a });
    MAT.elevDoor = new THREE.MeshLambertMaterial({ color: 0x64748b });
    MAT.elevDoorLocked = new THREE.MeshLambertMaterial({ color: 0x450a0a });
    MAT.lampMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  }

  const architectureBoxes = new Map();
  function boxGeometry(w, h, d) {
    const key = [w, h, d].join(",");
    if (!architectureBoxes.has(key)) architectureBoxes.set(key, new THREE.BoxGeometry(w, h, d));
    return architectureBoxes.get(key);
  }

  function addBox(x, yBot, z, w, h, d, mat) {
    const m = new THREE.Mesh(boxGeometry(w, h, d), mat);
    m.position.set(x, yBot + h / 2, z);
    addArch(m);
    return m;
  }

  function addSlab(floor, x1, x2, z1, z2, mat, yOffset = 0) {
    const w = x2 - x1;
    const d = z2 - z1;
    if (w <= 0.01 || d <= 0.01) return;
    const yTop = floor * FLOOR_H + yOffset;
    const m = new THREE.Mesh(boxGeometry(w, SLAB_T, d), mat);
    m.position.set((x1 + x2) / 2, yTop - SLAB_T / 2, (z1 + z2) / 2);
    addArch(m);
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

  function makeLever(width, rotated) {
    const lever = new THREE.Group();
    lever.position.set(rotated ? 0 : width - 0.15, 1, rotated ? width - 0.15 : 0);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.034, 0.18), MAT.steel);
    shaft.rotation.y = rotated ? Math.PI / 2 : 0;
    lever.add(shaft);
    for (const side of [-0.08, 0.08]) {
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.032, 0.032), MAT.steel);
      grip.rotation.y = shaft.rotation.y;
      grip.position.set(rotated ? side : -0.07, 0, rotated ? -0.07 : side);
      lever.add(grip);
    }
    return lever;
  }

  function leafDistance(d, angle, x, z) {
    const a = angle + (d.rotated ? -Math.PI / 2 : 0);
    return distToSegment2D(x, z, d.pivotX, d.pivotZ,
      d.pivotX + Math.cos(a) * d.leafW, d.pivotZ - Math.sin(a) * d.leafW);
  }

  function swingLimit(d) {
    const key = d.swingSign > 0 ? "positiveLimit" : "negativeLimit";
    if (d[key] !== undefined) return d[key];
    const max = Math.PI * 0.48;
    const walls = (_wallsByFloor[d.floor] || []).filter(w =>
      distToSegment2D(d.pivotX, d.pivotZ, w.x1, w.z1, w.x2, w.z2) < d.leafW + WALL_T);
    for (let angle = 0.01; angle <= max; angle += 0.01) {
      const a = angle * d.swingSign - (d.rotated ? Math.PI / 2 : 0);
      const x = d.pivotX + Math.cos(a) * d.leafW;
      const z = d.pivotZ - Math.sin(a) * d.leafW;
      for (const w of walls) {
        const clearance = WALL_T / 2 + 0.04;
        if (d.rotated ? w.x1 === d.x && w.x2 === d.x : w.z1 === d.z && w.z2 === d.z) continue;
        if (segIntersect2D(d.pivotX, d.pivotZ, x, z, w.x1, w.z1, w.x2, w.z2) ||
            distToSegment2D(x, z, w.x1, w.z1, w.x2, w.z2) < clearance ||
            leafDistance(d, angle * d.swingSign, w.x1, w.z1) < clearance ||
            leafDistance(d, angle * d.swingSign, w.x2, w.z2) < clearance) return d[key] = angle - 0.01;
      }
    }
    return d[key] = max;
  }

  function advanceDoor(d, heroes, dt, selectedHeroId) {
    if (!d.isOpen && !d.openAngle) return;
    const stop = d.swingSign * swingLimit(d);
    const target = d.isOpen ? stop : 0;
    if (target === d.openAngle) return;
    const near = [];
    for (const h of heroes) {
      if (d.isOpen && (h.id !== selectedHeroId || h.aiPhase === "walking")) continue;
      if (Math.abs(h.y3d - d.y) < 1.4) near.push([h.x3d, h.z3d]);
    }
    if (!d.isOpen) for (const n of npcList) {
      if (Math.abs(n.y - d.y) < 1.4 && Math.hypot(n.curX - d.x, n.curZ - d.z) < d.leafW + 1) near.push([n.curX, n.curZ]);
    }
    for (let left = dt; left > 0; left -= 1 / 120) {
      const step = Math.min(left, 1 / 120);
      const error = target - d.openAngle;
      const speed = Math.sign(error) * Math.min(3.6, Math.sqrt(36 * Math.abs(error)));
      const v = d.velocity || 0;
      d.velocity = v + Math.max(-18 * step, Math.min(18 * step, speed - v));
      let next = d.openAngle + d.velocity * step;
      if (error * (target - next) <= 0) { next = target; d.velocity = 0; }
      // A reversal must brake inside both mechanical stops.
      if (next * d.swingSign < 0 || Math.abs(next) > Math.abs(stop)) {
        next = next * d.swingSign < 0 ? 0 : stop;
        d.velocity = 0;
      }
      if (near.some(([x, z]) => {
        const gap = leafDistance(d, next, x, z);
        return gap < PLAYER_RADIUS + 0.045 && gap < leafDistance(d, d.openAngle, x, z);
      })) {
        d.velocity = 0;
        break;
      }
      d.openAngle = next;
    }
    d.pivot.rotation.y = d.openAngle;
  }

  function addDoorWallX(doorId, floor, zPos, x1, x2, doorX, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosZ = true, locked = false, signColor = "#38bdf8", signSide = 0) {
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
    const leafMat = locked ? MAT.doorLocked : (isGlass ? MAT.glass : MAT.doorWood);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH - 0.05, 0.06), leafMat);
    leaf.position.set(leafW / 2, (doorH - 0.05) / 2, 0);
    const handle = makeLever(leafW, false);
    pivot.add(leaf, handle);
    protect(pivot);
    addArch(pivot);

    // labelFacesPosZ=true -> korytarz/zewnątrz jest po +Z, wnętrze po -Z -> +PI/2 obraca skrzydło (+X) w stronę -Z (do wewnątrz!)
    const inwardSign = labelFacesPosZ ? 1 : -1;
    roomDoors[doorId] = { floor, x: doorX, y, z: zPos, openW, leafW, pivotX: doorX - leafW / 2, pivotZ: zPos, pivot, handle, rotated: false, isOpen: false, manualOpen: false, aiHold: 0, inwardSign, swingSign: inwardSign, openAngle: 0, locked, label: label || doorId };

    let signMesh = null;
    let signWide = false;
    if (label) {
      const pw = 0.62, ph = 0.46, gap = 0.20;
      const outDir = labelFacesPosZ ? 1 : -1;
      const side = signSide !== 0 ? signSide : (leftW >= rightW ? -1 : 1);
      const canSide = signSide !== 0 || Math.max(leftW, rightW) >= pw + gap + 0.12;
      if (canSide) {
        const sx = doorX + side * (openW / 2 + gap + pw / 2);
        const sy = y + 1.42;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.026), MAT.darkTrim);
        frame.position.set(sx, sy, zPos + outDir * (WALL_T / 2 + 0.013));
        addArch(frame);
        signMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(pw - 0.036, ph - 0.036),
          new THREE.MeshBasicMaterial({ map: makeDoorSignTexture(label, "", "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, false) })
        );
        signMesh.position.set(sx, sy, zPos + outDir * (WALL_T / 2 + 0.028));
        signMesh.rotation.y = labelFacesPosZ ? 0 : Math.PI;
        protect(signMesh);
        if (!doorId.startsWith("f0_exit") && interiorGroups[floor]) interiorGroups[floor].add(signMesh);
        else addArch(signMesh);
      } else {
        signWide = true;
        signMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(1.55, 0.44),
          new THREE.MeshBasicMaterial({ map: makeDoorSignTexture(label, "", "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, true) })
        );
        signMesh.position.set(doorX, y + doorH + 0.36, zPos + outDir * (WALL_T / 2 + 0.02));
        signMesh.rotation.y = labelFacesPosZ ? 0 : Math.PI;
        protect(signMesh);
        if (!doorId.startsWith("f0_exit") && interiorGroups[floor]) interiorGroups[floor].add(signMesh);
        else addArch(signMesh);
      }
    }
    roomDoors[doorId].signMesh = signMesh;
    roomDoors[doorId].signWide = signWide;
    roomDoors[doorId].baseLabel = label;
    roomDoors[doorId].signColor = signColor;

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

  function addDoorWallZ(doorId, floor, xPos, z1, z2, doorZ, mat = MAT.wallInt, isGlass = false, openW = 1.45, doorH = 2.25, label = null, labelFacesPosX = false, locked = false, signColor = "#38bdf8", signSide = 0) {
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
    const leafMat = locked ? MAT.doorLocked : (isGlass ? MAT.glass : MAT.doorWood);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, doorH - 0.05, leafW), leafMat);
    leaf.position.set(0, (doorH - 0.05) / 2, leafW / 2);
    const handle = makeLever(leafW, true);
    pivot.add(leaf, handle);
    protect(pivot);
    addArch(pivot);

    // labelFacesPosX=true -> korytarz jest po +X, wnętrze po -X -> -PI/2 obraca skrzydło (+Z) w stronę -X (do wewnątrz!)
    const inwardSign = labelFacesPosX ? -1 : 1;
    roomDoors[doorId] = { floor, x: xPos, y, z: doorZ, openW, leafW, pivotX: xPos, pivotZ: doorZ - leafW / 2, pivot, handle, rotated: true, isOpen: false, manualOpen: false, aiHold: 0, inwardSign, swingSign: inwardSign, openAngle: 0, locked, label: label || doorId };

    let signMesh = null;
    let signWide = false;
    if (label) {
      const pw = 0.62, ph = 0.46, gap = 0.20;
      const outDir = labelFacesPosX ? 1 : -1;
      const side = signSide !== 0 ? signSide : (rearW >= frontW ? -1 : 1);
      const canSide = signSide !== 0 || Math.max(rearW, frontW) >= pw + gap + 0.12;
      if (canSide) {
        const sz = doorZ + side * (openW / 2 + gap + pw / 2);
        const sy = y + 1.42;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.026, ph, pw), MAT.darkTrim);
        frame.position.set(xPos + outDir * (WALL_T / 2 + 0.013), sy, sz);
        addArch(frame);
        signMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(pw - 0.036, ph - 0.036),
          new THREE.MeshBasicMaterial({ map: makeDoorSignTexture(label, "", "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, false) })
        );
        signMesh.position.set(xPos + outDir * (WALL_T / 2 + 0.028), sy, sz);
        signMesh.rotation.y = labelFacesPosX ? Math.PI / 2 : -Math.PI / 2;
        protect(signMesh);
        if (!doorId.startsWith("f0_exit") && interiorGroups[floor]) interiorGroups[floor].add(signMesh);
        else addArch(signMesh);
      } else {
        signWide = true;
        signMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(1.55, 0.44),
          new THREE.MeshBasicMaterial({ map: makeDoorSignTexture(label, "", "#0f172a", locked ? "#fca5a5" : "#f8fafc", locked ? "#ef4444" : signColor, true) })
        );
        signMesh.position.set(xPos + outDir * (WALL_T / 2 + 0.02), y + doorH + 0.36, doorZ);
        signMesh.rotation.y = labelFacesPosX ? Math.PI / 2 : -Math.PI / 2;
        protect(signMesh);
        if (!doorId.startsWith("f0_exit") && interiorGroups[floor]) interiorGroups[floor].add(signMesh);
        else addArch(signMesh);
      }
    }
    roomDoors[doorId].signMesh = signMesh;
    roomDoors[doorId].signWide = signWide;
    roomDoors[doorId].baseLabel = label;
    roomDoors[doorId].signColor = signColor;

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
      addInt(floor, g);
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

    protect(grp);
    addInt(floor, grp);
    addFurnCollider(floor, x, z, 1.15, 1.15);
    if (window.WorldInteract) {
      window.WorldInteract.register({
        id: "xmas_tree_104", kind: "xmas_tree", floor, x, z,
        label: "Choinka w Recepcji 104", group: grp, anim: {}, radius: 2.3
      });
    }
  }

  function placeInt(id, kind, floor, x, z, ry, label, built, opts = {}) {
    if (!built || !built.group) return null;
    const y = floor * FLOOR_H + (opts.yOff || 0);
    built.group.position.set(x, y, z);
    built.group.rotation.y = ry || 0;
    if (kind === "artwork" || kind === "xmas_tree") {
      protect(built.group);
    } else if (built.anim && typeof built.anim === "object") {
      Object.keys(built.anim).forEach((ak) => {
        const av = built.anim[ak];
        if (av && av.isObject3D) protect(av);
        else if (Array.isArray(av)) av.forEach((it) => { if (it && it.isObject3D) protect(it); });
      });
    }
    if (kind === "shredder") protect(built.group); // cała niszczarka wibruje przy pracy
    addInt(floor, built.group);
    if (kind === "toilet") {
      for (const side of [-0.62, 0.62]) wallRecords.push({floor, x1:x+side, z1:z-0.74, x2:x+side, z2:z+0.74});
      addFurnCollider(floor, x, z-0.65, 1.24, 0.09);
    } else if (!opts.noCol && kind === "mfp_finisher") {
      // The side output tray makes the footprint asymmetric about the origin.
      const bounds = new THREE.Box3().setFromObject(built.group);
      const center = bounds.getCenter(new THREE.Vector3());
      addFurnCollider(floor, center.x, center.z, bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z);
    } else if (!opts.noCol && built.w && built.d) {
      const cw = Math.abs(Math.cos(ry || 0)) * built.w + Math.abs(Math.sin(ry || 0)) * built.d;
      const cd = Math.abs(Math.sin(ry || 0)) * built.w + Math.abs(Math.cos(ry || 0)) * built.d;
      addFurnCollider(floor, x, z, Math.max(0.25, cw * 0.92), Math.max(0.25, cd * 0.92));
    }
    if (kind === "cafe_chair") {
      registerSeat({
        id: `seat_${id}`,
        floor, x, z, rotY: ry || 0,
        standX: opts.standX !== undefined ? opts.standX : x + Math.cos(ry || 0) * 0.72,
        standZ: opts.standZ !== undefined ? opts.standZ : z - Math.sin(ry || 0) * 0.72,
        roomId: opts.roomId || getRoomAt(x, z, floor),
        isDesk: false, isConf: false, label
      });
      return null;
    }
    if (window.WorldInteract) {
      const registerPart = (partId, partKind, point, anim, size) => {
        built.group.updateWorldMatrix(true, false);
        const pos = built.group.localToWorld(point);
        return window.WorldInteract.register({id:partId, kind:partKind, floor, x:pos.x, y:pos.y, z:pos.z,
          group:built.group, anim, label, radius:1.75, meta:{aimSize:size}});
      };
      if (kind === "sink") {
        for (const [i, stream] of [built.anim.stream1, built.anim.stream2].entries()) {
          registerPart(i ? id+"_2" : id, kind, stream.position.clone(), {stream1:stream}, new THREE.Vector3(0.55,0.44,0.72));
        }
        return;
      }
      if (kind === "urinal") {
        const button = registerPart(id, kind, built.anim.flushBtn.position.clone(), built.anim, new THREE.Vector3(0.24, 0.22, 0.24));
        button.radius = 0.95;
        return button;
      }
      if (kind === "kitchen_sink") {
        const {doorL, doorR, drawer, baseZ} = built.anim;
        registerPart(id+"_left", "sink_cabinet", new THREE.Vector3(-0.45,0.475,0.30), {doorL}, new THREE.Vector3(0.88,0.72,0.16));
        registerPart(id+"_right", "sink_cabinet", new THREE.Vector3(0.45,0.365,0.30), {doorR}, new THREE.Vector3(0.88,0.49,0.16));
        registerPart(id+"_drawer", "sink_cabinet", new THREE.Vector3(0.45,0.72,0.30), {drawer,baseZ}, new THREE.Vector3(0.88,0.21,0.16));
        return registerPart(id, kind, new THREE.Vector3(-0.49,1.08,-0.03), built.anim, new THREE.Vector3(0.64,0.36,0.48));
      }
      const reg = window.WorldInteract.register({
        id, kind, floor, x, z, yOff: opts.yOff || 0, label, group: built.group, anim: built.anim,
        radius: opts.radius || (kind === "artwork" || kind === "clock" ? 2.4 : 1.95), meta: opts.meta || {}
      });
      if (kind === "toilet") {
        reg.open = built.anim.doorPivot.rotation.y !== 0;
        (stallsByFloor[floor] ||= []).push(reg);
      }
      if (kind === "chair") {
        registerSeat({
          id: `seat_${id}`,
          floor, x, z, rotY: ry || 0,
          standX: x + Math.sin(ry || 0) * 0.62,
          standZ: z + Math.cos(ry || 0) * 0.62,
          roomId: opts.roomId || getRoomAt(x, z, floor),
          isDesk: false, isConf: false, label
        });
      }
      return reg;
    }
    return null;
  }

  function populateRichBuildingObjects() {
    const WA = window.WorldAssets;
    if (!WA || !window.WorldInteract) return;
    const arts = WA.initShared().TEX.artworks;

    // --- PARTER (0): Hol Główny (001) & Hol Tylny (004 — bez NPC!) ---
    placeInt("p0_water", "water_cooler", 0, 1.55, 4.2, 0, "Dystrybutor wody 19L", WA.buildWaterCooler());
    placeInt("p0_bins", "bins", 0, 2.65, 4.2, 0, "Kosze do segregacji", WA.buildRecyclingBins());
    placeInt("p0_fire", "fire_ext", 0, 3.55, 3.92, 0, "Gaśnice ABC / CO₂ (ścienne)", WA.buildFireExtinguishers(), { yOff: 1.0, noCol: true });
    placeInt("p0_palm", "plant", 0, 3.55, 9.75, 0, "Palma Areka (Hol)", WA.buildPlant("palm"));
    placeInt("p0_snake", "plant", 0, 3.55, 5.2, 0, "Sansewieria (Hol)", WA.buildPlant("snake"));
    placeInt("p0_coat", "coat_rack", 0, 3.65, 8.2, 0, "Wieszak w Holu", WA.buildCoatRack());
    placeInt("p0_art_lob", "artwork", 0, 4.12, 8.85, -Math.PI / 2, arts[0].title, WA.buildFramedArt(arts[0], 2.2, 1.38), { yOff: 1.85, noCol: true, meta: { short: "DW 747", title: arts[0].title, info: arts[0].info } });

    // 004 Hol Tylny / Kancelaria (wyłącznie wyposażenie pocztowo-magazynowe, brak NPC)
    placeInt("p0_cart", "cart", 0, -2.9, -7.8, 0.25, "Wózek platformowy", WA.buildPlatformCart());
    placeInt("p0_pallet", "pallet", 0, -3.1, -9.6, 0, "Europaleta z dostawą", WA.buildPalletStack());
    placeInt("p0_box004", "banker_box", 0, 3.5, -8.5, -Math.PI / 2, "Pudło Kancelaria 2026", WA.buildBankerBox("KANC. 2026"));
    placeInt("p0_crate004", "euro_crate", 0, 3.45, -9.35, 0, "Euro-box (kable/poczta)", WA.buildEuroCrate());
    placeInt("p0_cred004", "credenza", 0, 3.55, -6.95, -Math.PI / 2, "Komoda pocztowa", WA.buildCredenza());
    placeInt("p0_zeb004", "zebra", 0, 3.55, -6.65, -Math.PI / 2, "Zebra ZD420 (etykiety)", WA.buildZebraPrinter(), { yOff: 0.8, noCol: true });
    placeInt("p0_scn004", "scanner", 0, 3.55, -7.25, -Math.PI / 2, "Skaner A4 Kancelarii", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("p0_art004", "artwork", 0, -4.12, -7.3, Math.PI / 2, arts[2].title, WA.buildFramedArt(arts[2], 2.1, 1.32), { yOff: 1.8, noCol: true, meta: { short: "DW 634", title: arts[2].title, info: arts[2].info } });

    // --- PIĘTRO 1: Kierownictwo, Organizacja, Kontrola ---
    placeInt("p1_monstera", "plant", 1, 3.55, -9.9, 0, "Monstera (Recepcja 104)", WA.buildPlant("monstera"));
    placeInt("p1_chair104", "chair", 1, -2.25, -7.2, 0.5, "Fotel gościa (104)", WA.buildSpinChair());
    placeInt("p1_lap104", "laptop", 1, 0.68, -9.2, Math.PI / 2, "Ultrabook Kingi", WA.buildLaptop("ultrabook"), { yOff: 0.98, noCol: true });
    placeInt("p1_clk104", "clock", 1, 4.16, -8.3, -Math.PI / 2, "Zegar w Recepcji 104", WA.buildWallClock(), { yOff: 2.35, noCol: true });
    placeInt("p1_art104", "artwork", 1, -4.12, -7.8, Math.PI / 2, arts[0].title, WA.buildFramedArt(arts[0], 2.0, 1.25), { yOff: 1.85, noCol: true, meta: { short: "DW 747", title: arts[0].title, info: arts[0].info } });

    // 105 Dyrektor
    placeInt("p1_dyr_rodo", "cabinet_rodo", 1, 5.05, 11.4, Math.PI, "Szafa RODO (Dyrektor)", WA.buildCabinetRODO());
    placeInt("p1_dyr_vit", "vitrine", 1, 9.45, 11.4, Math.PI, "Witryna z segregatorami", WA.buildGlassVitrine());
    placeInt("p1_dyr_cred", "credenza", 1, 9.65, 8.2, -Math.PI / 2, "Komoda gabinetowa", WA.buildCredenza());
    placeInt("p1_dyr_palm", "plant", 1, 4.95, 6.65, 0, "Palma Areka (105)", WA.buildPlant("palm"));
    placeInt("p1_dyr_lap", "laptop", 1, 7.82, 9.5, 0, "Ultrabook Dyrektora", WA.buildLaptop("ultrabook"), { yOff: 0.8, noCol: true });
    placeInt("p1_dyr_ch", "chair", 1, 5.8, 8.0, 0.3, "Fotel gościa (105)", WA.buildSpinChair());
    placeInt("p1_dyr_art", "artwork", 1, 10.08, 8.5, -Math.PI / 2, arts[1].title, WA.buildFramedArt(arts[1], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "DW 627", title: arts[1].title, info: arts[1].info } });

    // 106 Kadry & Administracja (jeden kontenerek wbudowany pod biurkiem!)
    placeInt("p1_hr_lock", "locker_bhp", 1, -15.45, 11.35, Math.PI, "Szafa socjalna BHP", WA.buildLockerBHP());
    placeInt("p1_hr_rodo", "cabinet_rodo", 1, -11.05, 11.35, Math.PI, "Szafa aktowa RODO", WA.buildCabinetRODO());
    placeInt("p1_hr_shr", "shredder", 1, -15.45, 6.65, 0, "Niszczarka P-4 (Kadry)", WA.buildShredder());
    placeInt("p1_hr_cred", "credenza", 1, -10.85, 8.2, -Math.PI / 2, "Komoda (106)", WA.buildCredenza());
    placeInt("p1_hr_prn", "printer_toner", 1, -10.85, 8.2, -Math.PI / 2, "Drukarka A4 (Kadry)", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("p1_hr_zami", "plant", 1, -15.45, 8.8, 0, "Zamiokulkas (106)", WA.buildPlant("zami"));

    // 107 Audyt Wewnętrzny & IOD
    placeInt("p1_aud_rodo", "cabinet_rodo", 1, 11.05, 11.35, Math.PI, "Szafa RODO (Audyt)", WA.buildCabinetRODO());
    placeInt("p1_aud_lat", "lateral_4", 1, 15.35, 11.35, Math.PI, "Szufladowiec IOD", WA.buildLateralFile4());
    placeInt("p1_aud_shr", "shredder", 1, 15.45, 6.65, 0, "Niszczarka RODO (IOD)", WA.buildShredder());
    placeInt("p1_aud_box", "banker_box", 1, 11.05, 6.65, 0, "Pudło AUDYT KRI", WA.buildBankerBox("AUDYT KRI"));
    placeInt("p1_aud_clk", "clock", 1, 10.39, 8.5, Math.PI / 2, "Zegar Audyt", WA.buildWallClock(), { yOff: 2.25, noCol: true });

    // 103 Ewidencja, 108 Sala Narad, 120 Archiwum P1, Korytarze P1
    placeInt("p1_103_vit", "vitrine", 1, -9.4, 11.35, Math.PI, "Witryna Ewidencji", WA.buildGlassVitrine());
    placeInt("p1_103_cred", "credenza", 1, -4.95, 8.2, -Math.PI / 2, "Komoda Ewidencji (103)", WA.buildCredenza());
    placeInt("p1_103_scn", "scanner", 1, -4.95, 8.2, -Math.PI / 2, "Skaner A4 (103)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("p1_103_snk", "plant", 1, -9.45, 6.65, 0, "Sansewieria (103)", WA.buildPlant("snake"));
    placeInt("p1_103_box", "banker_box", 1, -5.05, 11.2, Math.PI, "Pudło EWIDENCJA", WA.buildBankerBox("EWID. 2026"));
    placeInt("p1_108_tv", "tv_conf", 1, 24.8, 9.1, -Math.PI / 2, "TV 65\" Wideokonf.", WA.buildConfTV());
    placeInt("p1_108_wb", "whiteboard", 1, 17.1, 10.8, 0.3, "Tablica magnetyczna", WA.buildWhiteboard());
    placeInt("p1_108_yuc", "plant", 1, 24.9, 6.7, 0, "Dracena / Juka", WA.buildPlant("yucca"));
    placeInt("p1_120_r1", "rack", 1, -14.8, -1.8, 0, "Regał archiwalny A", WA.buildWarehouseRack());
    placeInt("p1_120_r2", "rack", 1, -12.4, -1.8, 0, "Regał archiwalny B", WA.buildWarehouseRack());
    placeInt("p1_120_bx", "banker_box", 1, -9.2, -1.4, 0, "Pudło AKTA 2024", WA.buildBankerBox("AKTA 2024"));
    placeInt("p1_120_cr", "euro_crate", 1, -9.3, 1.2, 0, "Euro-box P1", WA.buildEuroCrate());
    placeInt("p1_120_ct", "cart", 1, -14.2, 1.6, 0, "Wózek archiwum P1", WA.buildPlatformCart());
    placeInt("p1_cor_art1", "artwork", 1, -11.5, -3.93, Math.PI, arts[3].title, WA.buildFramedArt(arts[3], 2.0, 1.25), { yOff: 1.85, noCol: true, meta: { short: "Obwodnice", title: arts[3].title, info: arts[3].info } });
    placeInt("p1_cor_art2", "artwork", 1, 10.5, -3.93, Math.PI, arts[4].title, WA.buildFramedArt(arts[4], 2.0, 1.25), { yOff: 1.85, noCol: true, meta: { short: "Rowery", title: arts[4].title, info: arts[4].info } });
    placeInt("p1_cor_fire", "fire_ext", 1, 2.65, -3.92, Math.PI, "Gaśnice P1 (ścienne)", WA.buildFireExtinguishers(), { yOff: 1.0, noCol: true });
    placeInt("p1_cor_clk", "clock", 1, -1.48, 0.0, Math.PI / 2, "Zegar P1 (Hol Wind)", WA.buildWallClock(), { yOff: 2.35, noCol: true });

    // --- PIĘTRO 2: Finanse, Zamówienia, Projekty ---
    placeInt("p2_fin_rodo", "cabinet_rodo", 2, -11.05, 11.35, Math.PI, "Szafa RODO (Finanse)", WA.buildCabinetRODO());
    placeInt("p2_fin_mfp", "mfp_finisher", 2, -15.1, 6.9, Math.PI / 2, "MFP Ricoh + Finisher", WA.buildMFPFinisher());
    placeInt("p2_fin_shr", "shredder", 2, -15.45, 11.2, Math.PI, "Niszczarka (Finanse)", WA.buildShredder());
    placeInt("p2_fin_ps", "power_strip", 2, -12.6, 9.2, 0, "Listwa zasilająca", WA.buildPowerStrip(), { yOff: 0.8, noCol: true });
    placeInt("p2_fin_snk", "plant", 2, -10.95, 6.7, 0, "Sansewieria (201)", WA.buildPlant("snake"));

    placeInt("p2_zam_vit", "vitrine", 2, 5.05, 11.35, Math.PI, "Witryna SIWZ (202)", WA.buildGlassVitrine());
    placeInt("p2_zam_lat", "lateral_4", 2, 9.45, 11.35, Math.PI, "Szufladowiec przetargowy", WA.buildLateralFile4());
    placeInt("p2_zam_cred", "credenza", 2, 9.6, 8.2, -Math.PI / 2, "Komoda (202)", WA.buildCredenza());
    placeInt("p2_zam_prn", "printer_toner", 2, 9.6, 8.2, -Math.PI / 2, "Drukarka przetargowa", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("p2_zam_box", "banker_box", 2, 5.1, 6.65, 0, "Pudło SIWZ 2026", WA.buildBankerBox("SIWZ 2026"));
    placeInt("p2_zam_lap", "laptop", 2, 7.8, 9.2, 0, "Laptop Zamówień", WA.buildLaptop("thinkpad"), { yOff: 0.8, noCol: true });

    placeInt("p2_prj_cred", "credenza", 2, 15.5, 8.2, -Math.PI / 2, "Komoda (203)", WA.buildCredenza());
    placeInt("p2_prj_scn", "scanner", 2, 15.5, 8.2, -Math.PI / 2, "Skaner A4 (Projekty)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("p2_prj_mon", "plant", 2, 11.0, 11.2, 0, "Monstera (203)", WA.buildPlant("monstera"));
    placeInt("p2_prj_wb", "whiteboard", 2, 15.35, 10.9, -Math.PI / 2, "Tablica UE", WA.buildWhiteboard());
    placeInt("p2_prj_art", "artwork", 2, 10.42, 8.5, Math.PI / 2, arts[5].title, WA.buildFramedArt(arts[5], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "Mapa DW", title: arts[5].title, info: arts[5].info } });

    placeInt("p2_204_rodo", "cabinet_rodo", 2, -9.4, 11.35, Math.PI, "Szafa Płac RODO", WA.buildCabinetRODO());
    placeInt("p2_204_cred", "credenza", 2, -4.95, 8.2, -Math.PI / 2, "Komoda Płac (204)", WA.buildCredenza());
    placeInt("p2_204_prn", "printer_toner", 2, -4.95, 8.2, -Math.PI / 2, "Drukarka Płac (204)", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("p2_204_shr", "shredder", 2, -9.5, 6.65, 0, "Niszczarka Płac (204)", WA.buildShredder());
    placeInt("p2_204_zami", "plant", 2, -5.05, 11.2, 0, "Zamiokulkas (204)", WA.buildPlant("zami"));
    placeInt("p2_205_tv", "tv_conf", 2, 24.8, 9.1, -Math.PI / 2, "TV 65\" Przetargowy", WA.buildConfTV());
    placeInt("p2_205_wb", "whiteboard", 2, 17.1, 10.8, 0.3, "Tablica przetargów", WA.buildWhiteboard());
    placeInt("p2_205_wat", "water_cooler", 2, 24.9, 6.65, 0, "Dystrybutor wody P2", WA.buildWaterCooler());
    placeInt("p2_220_r1", "rack", 2, -14.2, -3.32, 0, "Regał magazynowy A", WA.buildWarehouseRack());
    placeInt("p2_220_r2", "rack", 2, -15.72, -1.15, Math.PI / 2, "Regał magazynowy B", WA.buildWarehouseRack());
    placeInt("p2_220_pal", "pallet", 2, -13.15, -1.65, 0, "Europaleta P2", WA.buildPalletStack());
    placeInt("p2_220_cr", "euro_crate", 2, -12.82, 0.25, -Math.PI / 2, "Euro-box P2", WA.buildEuroCrate());
    placeInt("p2_220_ct", "cart", 2, -15.55, 1.45, Math.PI / 2, "Wózek magazynowy P2", WA.buildPlatformCart());
    placeInt("p2_cor_art1", "artwork", 2, -11.5, -3.93, Math.PI, arts[2].title, WA.buildFramedArt(arts[2], 2.0, 1.25), { yOff: 1.85, noCol: true, meta: { short: "DW 634", title: arts[2].title, info: arts[2].info } });
    placeInt("p2_cor_art2", "artwork", 2, 10.5, -3.93, Math.PI, arts[1].title, WA.buildFramedArt(arts[1], 2.0, 1.25), { yOff: 1.85, noCol: true, meta: { short: "DW 627", title: arts[1].title, info: arts[1].info } });
    placeInt("p2_cor_clk", "clock", 2, -1.48, 0.0, Math.PI / 2, "Zegar P2 (Hol Wind)", WA.buildWallClock(), { yOff: 2.35, noCol: true });
    placeInt("p2_cor_fire", "fire_ext", 2, 2.65, -3.92, Math.PI, "Gaśnice P2 (ścienne)", WA.buildFireExtinguishers(), { yOff: 1.0, noCol: true });

    // --- PIĘTRO 5: Baza IT (501), Serwerownia (520), Ploter (502), Drogi (503), Geodezja (504), Inwestycje (505) ---
    placeInt("p5_it_micro", "microwave", 5, -25.3, 9.85, Math.PI / 2, "Mikrofalówka (Baza IT)", WA.buildMicrowave(), { yOff: 0.84, noCol: true });
    placeInt("p5_it_fridge", "fridge", 5, -25.3, 9.85, Math.PI / 2, "Lodówka IT", WA.buildMiniFridge());
    placeInt("p5_it_water", "water_cooler", 5, -16.9, 10.6, -Math.PI / 2, "Dystrybutor wody (501)", WA.buildWaterCooler());
    placeInt("p5_it_bins", "bins", 5, -18.3, 11.35, Math.PI, "Segregacja (Baza IT)", WA.buildRecyclingBins());
    placeInt("p5_it_lap1", "laptop", 5, -19.95, 9.2, 0, "ThinkPad Maćka", WA.buildLaptop("thinkpad"), { yOff: 0.8, noCol: true });
    placeInt("p5_it_lap2", "laptop", 5, -23.5, 9.2, 0, "Laptop serwisowy SSH", WA.buildLaptop("ssh"), { yOff: 0.8, noCol: true });
    placeInt("p5_it_ps", "power_strip", 5, -20.1, 9.5, 0, "Listwa IT (czerwony!)", WA.buildPowerStrip(), { yOff: 0.8, noCol: true });
    placeInt("p5_it_cred", "credenza", 5, -16.95, 8.2, -Math.PI / 2, "Komoda IT", WA.buildCredenza());
    placeInt("p5_it_ped", "pedestal", 5, -16.95, 9.65, -Math.PI / 2, "Kontenerek z poduszką (501)", WA.buildRollingPedestal("ral9016", true));
    placeInt("p5_it_zeb", "zebra", 5, -16.95, 8.2, -Math.PI / 2, "Zebra ZD420 (IT)", WA.buildZebraPrinter(), { yOff: 0.8, noCol: true });
    placeInt("p5_it_wb", "whiteboard", 5, -25.3, 7.6, Math.PI / 2, "Tablica Sprint IT", WA.buildWhiteboard());
    placeInt("p5_it_pur", "purifier", 5, -18.85, 6.75, 0, "Oczyszczacz powietrza", WA.buildAirPurifier());
    placeInt("p5_it_coat", "coat_rack", 5, -16.65, 7.1, 0, "Wieszak IT", WA.buildCoatRack());
    placeInt("p5_it_clk", "clock", 5, -16.34, 8.2, -Math.PI / 2, "Zegar w Bazie IT", WA.buildWallClock(), { yOff: 2.35, noCol: true });
    placeInt("p5_it_mon", "plant", 5, -19.3, 11.35, 0, "Monstera (Baza IT)", WA.buildPlant("monstera"));
    placeInt("p5_it_art", "artwork", 5, -22.2, 5.96, 0, arts[5].title, WA.buildFramedArt(arts[5], 2.2, 1.38), { yOff: 1.85, noCol: true, meta: { short: "Sieć DW", title: arts[5].title, info: arts[5].info } });

    // 520 Serwerownia
    placeInt("p5_srv_ups", "ups_tower", 5, -9.15, 1.25, -Math.PI / 2, "UPS APC Smart-UPS", WA.buildUPSTower());
    placeInt("p5_srv_fire", "fire_ext", 5, -8.32, 2.35, -Math.PI / 2, "Gaśnice CO₂ Serwerownia", WA.buildFireExtinguishers(), { yOff: 1.0, noCol: true });
    placeInt("p5_srv_crate", "euro_crate", 5, -15.35, 2.2, 0, "Euro-box (Patchcordy)", WA.buildEuroCrate());
    placeInt("p5_srv_rack", "rack", 5, -8.65, -2.4, -Math.PI / 2, "Regał części IT", WA.buildWarehouseRack());

    // 502 Ploter Canon & Dokumentacja
    placeInt("p5_plt_map", "map_a0", 5, -15.2, 7.8, Math.PI / 2, "Szafa mapowa A0 (502)", WA.buildMapCabinetA0());
    placeInt("p5_plt_ped", "pedestal", 5, -15.35, 9.4, Math.PI / 2, "Kontenerek mobilny (502)", WA.buildRollingPedestal("ral9016", true));
    placeInt("p5_plt_cr", "euro_crate", 5, -15.45, 10.6, 0, "Euro-box (rolki/tusze)", WA.buildEuroCrate());
    placeInt("p5_plt_bx", "banker_box", 5, -10.95, 6.75, 0, "Pudło MAPY A0", WA.buildBankerBox("MAPY A0"));
    placeInt("p5_plt_cred", "credenza", 5, -10.85, 8.6, -Math.PI / 2, "Komoda (502)", WA.buildCredenza());
    placeInt("p5_plt_lap", "laptop", 5, -10.85, 8.6, -Math.PI / 2, "Pancerny Laptop GIS", WA.buildLaptop("rugged"), { yOff: 0.8, noCol: true });
    placeInt("p5_plt_art", "artwork", 5, -10.42, 9.6, -Math.PI / 2, arts[0].title, WA.buildFramedArt(arts[0], 1.85, 1.15), { yOff: 1.85, noCol: true, meta: { short: "DW 747", title: arts[0].title, info: arts[0].info } });

    // 503 Drogi, Rowery & Prawne
    placeInt("p5_drg_rodo", "cabinet_rodo", 5, 5.05, 11.35, Math.PI, "Szafa RODO (Prawne)", WA.buildCabinetRODO());
    placeInt("p5_drg_yuc", "plant", 5, 9.45, 11.2, 0, "Dracena (503)", WA.buildPlant("yucca"));
    placeInt("p5_drg_ch", "chair", 5, 8.6, 7.2, 0.2, "Fotel gościa (503)", WA.buildSpinChair());
    placeInt("p5_drg_art", "artwork", 5, 4.46, 8.5, Math.PI / 2, arts[4].title, WA.buildFramedArt(arts[4], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "Rowery", title: arts[4].title, info: arts[4].info } });

    // 504 Geodezja, 505 Inwestycje, 506 Sala Techniczna
    placeInt("p5_504_map", "map_a0", 5, -9.15, 11.15, Math.PI, "Szafa mapowa Geodezji", WA.buildMapCabinetA0());
    placeInt("p5_504_lap", "laptop", 5, -6.7, 9.2, 0, "Toughbook Geodezji", WA.buildLaptop("rugged"), { yOff: 0.8, noCol: true });
    placeInt("p5_505_mfp", "mfp_finisher", 5, 15.1, 6.9, -Math.PI / 2, "MFP z finisherem (505)", WA.buildMFPFinisher());
    placeInt("p5_505_wb", "whiteboard", 5, 11.0, 11.1, Math.PI, "Tablica Inwestycji", WA.buildWhiteboard());
    placeInt("p5_506_tv", "tv_conf", 5, 24.8, 9.1, -Math.PI / 2, "TV 65\" Techniczny", WA.buildConfTV());
    placeInt("p5_506_pur", "purifier", 5, 17.2, 10.6, 0, "Oczyszczacz (506)", WA.buildAirPurifier());
    placeInt("p5_506_plm", "plant", 5, 24.9, 6.7, 0, "Palma Areka (506)", WA.buildPlant("palm"));

    // Galeria ścienna MZDW na korytarzu P5 (zero blokowania korytarza!)
    [[arts[0], -12.5, -3.93, Math.PI, "DW 747"], [arts[1], -6.5, -3.93, Math.PI, "DW 627"], [arts[2], 7.5, -3.93, Math.PI, "DW 634"], [arts[3], 12.5, -3.93, Math.PI, "Obwodnice"], [arts[4], -18.06, 2.5, Math.PI / 2, "Rowery"], [arts[5], 18.06, 2.5, -Math.PI / 2, "Sieć DW"]].forEach(([art, ax, az, ary, sh], idx) => {
      placeInt(`p5_gal_${idx}`, "artwork", 5, ax, az, ary, art.title, WA.buildFramedArt(art, 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: sh, title: art.title, info: art.info } });
    });
    placeInt("p5_cor_fire", "fire_ext", 5, 2.65, -3.92, Math.PI, "Gaśnice P5 (ścienne)", WA.buildFireExtinguishers(), { yOff: 1.0, noCol: true });
    placeInt("p5_cor_clk", "clock", 5, -1.48, 0.0, Math.PI / 2, "Zegar P5 (Hol Wind)", WA.buildWallClock(), { yOff: 2.35, noCol: true });

    populateArchitectDecorations(WA, arts);
  }

  // ============================================================================
  // ARCHITEKT WNĘTRZ: schludne, spójne, niezatłoczone meble w każdym pokoju P1/P2/P5
  // (wszystkie szafy przy pełnych ścianach, szerokie przejścia >= 1.1m, zero dublowania kontenerków!)
  // ============================================================================
  function populateArchitectDecorations(WA, arts) {
    // --- PIĘTRO 1: sale spotkań, pokoje tylne, Open Space, salki rdzenia ---
    // 101 Sala Spotkań (x:-26..-16.2, z:5.8..12, drzwi -17.2,5.8, stół -21.1,9.1)
    placeInt("a1_101_tv", "tv_conf", 1, -25.15, 9.1, Math.PI / 2, "TV 65\" (101)", WA.buildConfTV());
    placeInt("a1_101_wb", "whiteboard", 1, -17.15, 10.6, -Math.PI / 2 + 0.25, "Tablica (101)", WA.buildWhiteboard());
    placeInt("a1_101_plm", "plant", 1, -25.1, 6.7, 0, "Palma Areka (101)", WA.buildPlant("palm"));
    placeInt("a1_101_wat", "water_cooler", 1, -25.1, 11.2, 0.4, "Dystrybutor wody (101)", WA.buildWaterCooler());
    placeInt("a1_101_art", "artwork", 1, -21.5, 5.96, 0, arts[2].title, WA.buildFramedArt(arts[2], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "DW 634", title: arts[2].title, info: arts[2].info } });

    // 107 Audyt: dodaj zieleń w wolnym narożniku + 108 Sala Narad: woda + obraz
    placeInt("a1_107_zam", "plant", 1, 15.45, 8.95, 0, "Zamiokulkas (107)", WA.buildPlant("zami"));
    placeInt("a1_108_wat", "water_cooler", 1, 24.9, 11.2, -0.4, "Dystrybutor wody (108)", WA.buildWaterCooler());
    placeInt("a1_108_art", "artwork", 1, 21.5, 5.96, 0, arts[5].title, WA.buildFramedArt(arts[5], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "Sieć DW", title: arts[5].title, info: arts[5].info } });
    placeInt("a1_120_clk", "clock", 1, -12.2, -3.65, 0, "Zegar (Archiwum 120)", WA.buildWallClock(), { yOff: 2.35, noCol: true });

    // 121 / 122 Salki konferencyjne rdzenia (x:8.2..16.2, z:-3.8..3.8)
    placeInt("a1_121_tv", "tv_conf", 1, 10.2, -3.38, 0, "TV 65\" (121)", WA.buildConfTV());
    placeInt("a1_121_snk", "plant", 1, 11.55, -3.15, 0, "Sansewieria (121)", WA.buildPlant("snake"));
    placeInt("a1_122_wb", "whiteboard", 1, 14.2, -3.35, 0, "Tablica (122)", WA.buildWhiteboard());
    placeInt("a1_122_zam", "plant", 1, 15.55, -3.15, 0, "Zamiokulkas (122)", WA.buildPlant("zami"));

    // 108r / 113r (3-biurkowe biura narożne z=-12..-5.8 — plecami do ściany korytarza z=-5.8, przodem Math.PI w głąb pokoju!)
    placeInt("a1_rw1_rodo", "cabinet_rodo", 1, -24.5, -6.18, Math.PI, "Szafa aktowa (108r)", WA.buildCabinetRODO());
    placeInt("a1_rw1_cred", "credenza", 1, -21.8, -6.18, Math.PI, "Komoda (108r)", WA.buildCredenza());
    placeInt("a1_rw1_prn", "printer_toner", 1, -21.8, -6.18, Math.PI, "Drukarka (108r)", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("a1_rw1_mon", "plant", 1, -25.2, -11.15, 0, "Monstera (108r)", WA.buildPlant("monstera"));
    placeInt("a1_rw1_wb", "whiteboard", 1, -19.4, -6.02, Math.PI, "Tablica (108r)", WA.buildWhiteboard());

    placeInt("a1_re3_vit", "vitrine", 1, 24.5, -6.18, Math.PI, "Witryna (113r)", WA.buildGlassVitrine());
    placeInt("a1_re3_cred", "credenza", 1, 21.8, -6.18, Math.PI, "Komoda (113r)", WA.buildCredenza());
    placeInt("a1_re3_scn", "scanner", 1, 21.8, -6.18, Math.PI, "Skaner (113r)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("a1_re3_yuc", "plant", 1, 19.6, -6.55, 0, "Dracena (113r)", WA.buildPlant("yucca"));
    placeInt("a1_re3_art", "artwork", 1, 25.82, -8.6, -Math.PI / 2, arts[1].title, WA.buildFramedArt(arts[1], 1.85, 1.15), { yOff: 1.85, noCol: true, meta: { short: "DW 627", title: arts[1].title, info: arts[1].info } });

    // Tylne gabinety 109–112 (biurko cx, -9.2, drzwi z=-5.8) — szafa + roślina + niszczarka/pudło po bokach!
    [
      ["a1_rw2", -15.55, -10.95, Math.PI / 2, "cabinet_rodo", "Szafa (109)", "snake", -10.95, -6.65],
      ["a1_rw3", -9.6, -4.95, Math.PI / 2, "vitrine", "Witryna (110)", "zami", -4.95, -6.65],
      ["a1_re1", 4.95, 9.55, Math.PI / 2, "cabinet_rodo", "Szafa (111)", "monstera", 9.55, -6.65],
      ["a1_re2", 10.9, 15.5, Math.PI / 2, "vitrine", "Witryna (112)", "yucca", 15.5, -6.65]
    ].forEach(([pfx, xCab, xPl, ry, cabKind, cabLbl, plantSp, px, pz], idx) => {
      placeInt(`${pfx}_cab`, cabKind, 1, xCab, -8.4, ry, cabLbl, cabKind === "vitrine" ? WA.buildGlassVitrine() : WA.buildCabinetRODO());
      placeInt(`${pfx}_pl`, "plant", 1, px, pz, 0, "Roślina biurowa", WA.buildPlant(plantSp));
      placeInt(`${pfx}_sh`, idx % 2 === 0 ? "shredder" : "banker_box", 1, xCab, -10.8, ry, idx % 2 === 0 ? "Niszczarka P-4" : "Pudło AKTA", idx % 2 === 0 ? WA.buildShredder() : WA.buildBankerBox("AKTA 2026"));
    });

    // Open Space 114 & 115 (strefa socjalna/druku w szerokim przejściu z=0 między wyspami 2×2!)
    placeInt("a1_wmid_mfp", "mfp_finisher", 1, -24.9, 0.0, Math.PI / 2, "MFP Ricoh (114)", WA.buildMFPFinisher());
    placeInt("a1_wmid_wat", "water_cooler", 1, -19.05, -4.85, Math.PI / 4, "Dystrybutor wody (114)", WA.buildWaterCooler());
    placeInt("a1_wmid_bins", "bins", 1, -21.8, -5.25, 0, "Segregacja (114)", WA.buildRecyclingBins());
    placeInt("a1_wmid_plm", "plant", 1, -19.0, 4.9, 0, "Palma Areka (114)", WA.buildPlant("palm"));

    placeInt("a1_emid_mfp", "mfp_finisher", 1, 24.9, 0.0, -Math.PI / 2, "MFP Ricoh (115)", WA.buildMFPFinisher());
    placeInt("a1_emid_wat", "water_cooler", 1, 19.05, -4.85, -Math.PI / 4, "Dystrybutor wody (115)", WA.buildWaterCooler());
    placeInt("a1_emid_bins", "bins", 1, 21.8, -5.25, 0, "Segregacja (115)", WA.buildRecyclingBins());
    placeInt("a1_emid_mon", "plant", 1, 19.0, 4.9, 0, "Monstera (115)", WA.buildPlant("monstera"));

    // --- PIĘTRO 2: sale, atrium, tylne biura, Open Space ---
    placeInt("a2_200_tv", "tv_conf", 2, -25.15, 9.1, Math.PI / 2, "TV 65\" (200)", WA.buildConfTV());
    placeInt("a2_200_wb", "whiteboard", 2, -17.15, 10.6, -Math.PI / 2 + 0.25, "Tablica (200)", WA.buildWhiteboard());
    placeInt("a2_200_mon", "plant", 2, -25.1, 6.7, 0, "Monstera (200)", WA.buildPlant("monstera"));
    placeInt("a2_200_wat", "water_cooler", 2, -25.1, 11.2, 0.4, "Dystrybutor wody (200)", WA.buildWaterCooler());
    placeInt("a2_200_art", "artwork", 2, -21.5, 5.96, 0, arts[3].title, WA.buildFramedArt(arts[3], 1.9, 1.18), { yOff: 1.85, noCol: true, meta: { short: "Obwodnice", title: arts[3].title, info: arts[3].info } });

    placeInt("a2_atr_wb", "whiteboard", 2, 3.5, 6.65, -Math.PI / 2, "Tablica (P2 Atrium)", WA.buildWhiteboard());
    placeInt("a2_atr_plm", "plant", 2, -3.55, 6.65, 0, "Palma Areka (P2 Atrium)", WA.buildPlant("palm"));
    placeInt("a2_atr_clk", "clock", 2, 4.16, 8.3, -Math.PI / 2, "Zegar Atrium P2", WA.buildWallClock(), { yOff: 2.35, noCol: true });
    placeInt("a2_rc_rodo", "cabinet_rodo", 2, -3.72, -6.7, Math.PI / 2, "Szafa Sprawozdań", WA.buildCabinetRODO());
    placeInt("a2_rc_vit", "vitrine", 2, 3.72, -6.7, -Math.PI / 2, "Witryna Księgowa", WA.buildGlassVitrine());
    placeInt("a2_rc_snk", "plant", 2, 3.55, -10.1, 0, "Sansewieria (Sprawozd.)", WA.buildPlant("snake"));
    placeInt("a2_221_tv", "tv_conf", 2, 10.2, -3.38, 0, "TV 65\" (221)", WA.buildConfTV());
    placeInt("a2_221_snk", "plant", 2, 11.55, -3.15, 0, "Sansewieria (221)", WA.buildPlant("snake"));
    placeInt("a2_222_rodo", "cabinet_rodo", 2, 15.65, -2.6, -Math.PI / 2, "Szafa SIWZ (222)", WA.buildCabinetRODO());
    placeInt("a2_222_zam", "plant", 2, 15.55, 2.75, 0, "Zamiokulkas (222)", WA.buildPlant("zami"));
    placeInt("a2_222_art", "artwork", 2, 14.2, -3.62, 0, arts[0].title, WA.buildFramedArt(arts[0], 1.7, 1.06), { yOff: 1.85, noCol: true, meta: { short: "DW 747", title: arts[0].title, info: arts[0].info } });

    placeInt("a2_rw1_rodo", "cabinet_rodo", 2, -24.5, -6.18, Math.PI, "Szafa UE (208r)", WA.buildCabinetRODO());
    placeInt("a2_rw1_cred", "credenza", 2, -21.8, -6.18, Math.PI, "Komoda (208r)", WA.buildCredenza());
    placeInt("a2_rw1_scn", "scanner", 2, -21.8, -6.18, Math.PI, "Skaner UE (208r)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("a2_rw1_snk", "plant", 2, -19.6, -6.55, 0, "Sansewieria (208r)", WA.buildPlant("snake"));
    placeInt("a2_re3_lat", "lateral_4", 2, 24.5, -6.18, Math.PI, "Szufladowiec umów (213r)", WA.buildLateralFile4());
    placeInt("a2_re3_cred", "credenza", 2, 21.8, -6.18, Math.PI, "Komoda (213r)", WA.buildCredenza());
    placeInt("a2_re3_prn", "printer_toner", 2, 21.8, -6.18, Math.PI, "Drukarka (213r)", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("a2_re3_zam", "plant", 2, 19.6, -6.55, 0, "Zamiokulkas (213r)", WA.buildPlant("zami"));

    [
      ["a2_rw2", -15.55, -10.95, Math.PI / 2, "cabinet_rodo", "Szafa (209)", "yucca", -10.95, -6.65],
      ["a2_rw3", -9.6, -4.95, Math.PI / 2, "lateral_4", "Szufladowiec (210)", "snake", -4.95, -6.65],
      ["a2_re1", 4.95, 9.55, Math.PI / 2, "vitrine", "Witryna (211)", "zami", 9.55, -6.65],
      ["a2_re2", 10.9, 15.5, Math.PI / 2, "cabinet_rodo", "Szafa (212)", "monstera", 15.5, -6.65]
    ].forEach(([pfx, xCab, xPl, ry, cabKind, cabLbl, plantSp, px, pz], idx) => {
      const built = cabKind === "vitrine" ? WA.buildGlassVitrine() : cabKind === "lateral_4" ? WA.buildLateralFile4() : WA.buildCabinetRODO();
      placeInt(`${pfx}_cab`, cabKind, 2, xCab, -8.4, ry, cabLbl, built);
      placeInt(`${pfx}_pl`, "plant", 2, px, pz, 0, "Roślina biurowa", WA.buildPlant(plantSp));
      placeInt(`${pfx}_sh`, idx % 2 === 0 ? "banker_box" : "shredder", 2, xCab, -10.8, ry, idx % 2 === 0 ? "Pudło FAKTURY" : "Niszczarka P-4", idx % 2 === 0 ? WA.buildBankerBox("FAKTURY") : WA.buildShredder());
    });

    placeInt("a2_wmid_mfp", "mfp_finisher", 2, -24.9, 0.0, Math.PI / 2, "MFP Ricoh (214)", WA.buildMFPFinisher());
    placeInt("a2_wmid_wat", "water_cooler", 2, -19.05, -4.85, Math.PI / 4, "Dystrybutor wody (214)", WA.buildWaterCooler());
    placeInt("a2_wmid_bins", "bins", 2, -21.8, -5.25, 0, "Segregacja (214)", WA.buildRecyclingBins());
    placeInt("a2_wmid_yuc", "plant", 2, -19.0, 4.9, 0, "Dracena (214)", WA.buildPlant("yucca"));

    placeInt("a2_emid_mfp", "mfp_finisher", 2, 24.9, 0.0, -Math.PI / 2, "MFP Ricoh (215)", WA.buildMFPFinisher());
    placeInt("a2_emid_wat", "water_cooler", 2, 19.05, -4.85, -Math.PI / 4, "Dystrybutor wody (215)", WA.buildWaterCooler());
    placeInt("a2_emid_bins", "bins", 2, 21.8, -5.25, 0, "Segregacja (215)", WA.buildRecyclingBins());
    placeInt("a2_emid_plm", "plant", 2, 19.0, 4.9, 0, "Palma Areka (215)", WA.buildPlant("palm"));

    // --- PIĘTRO 5: Drogi, Geodezja, Inwestycje, Atrium, Biura techniczne, Open Space ---
    placeInt("a5_503_cred", "credenza", 5, 9.6, 8.2, -Math.PI / 2, "Komoda (503)", WA.buildCredenza());
    placeInt("a5_503_scn", "scanner", 5, 9.6, 8.2, -Math.PI / 2, "Skaner prawny (503)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("a5_503_shr", "shredder", 5, 5.05, 6.65, 0, "Niszczarka P-4 (503)", WA.buildShredder());
    placeInt("a5_504_snk", "plant", 5, -4.95, 6.65, 0, "Sansewieria (504)", WA.buildPlant("snake"));
    placeInt("a5_504_box", "banker_box", 5, -9.5, 6.65, 0, "Pudło OPERATY", WA.buildBankerBox("OPERATY"));
    placeInt("a5_505_rodo", "cabinet_rodo", 5, 15.5, 9.6, -Math.PI / 2, "Szafa budów (505)", WA.buildCabinetRODO());
    placeInt("a5_atr_wb", "whiteboard", 5, 3.5, 6.65, -Math.PI / 2, "Tablica DW 634", WA.buildWhiteboard());
    placeInt("a5_atr_plm", "plant", 5, -3.55, 6.65, 0, "Palma Areka (P5 Atrium)", WA.buildPlant("palm"));
    placeInt("a5_atr_clk", "clock", 5, 4.16, 8.3, -Math.PI / 2, "Zegar Atrium P5", WA.buildWallClock(), { yOff: 2.35, noCol: true });
    placeInt("a5_rc_rodo", "cabinet_rodo", 5, -3.72, -6.7, Math.PI / 2, "Szafa Nadzoru", WA.buildCabinetRODO());
    placeInt("a5_rc_vit", "vitrine", 5, 3.72, -6.7, -Math.PI / 2, "Witryna Projektów", WA.buildGlassVitrine());
    placeInt("a5_rc_mon", "plant", 5, 3.55, -10.1, 0, "Monstera (Nadzór)", WA.buildPlant("monstera"));
    placeInt("a5_521_tv", "tv_conf", 5, 10.2, -3.38, 0, "TV 65\" (521)", WA.buildConfTV());
    placeInt("a5_521_zam", "plant", 5, 11.55, -3.15, 0, "Zamiokulkas (521)", WA.buildPlant("zami"));
    placeInt("a5_522_rodo", "cabinet_rodo", 5, 15.65, -2.6, -Math.PI / 2, "Szafa TOR (522)", WA.buildCabinetRODO());
    placeInt("a5_522_mon", "plant", 5, 15.55, 2.75, 0, "Monstera (522)", WA.buildPlant("monstera"));
    placeInt("a5_522_art", "artwork", 5, 14.2, -3.62, 0, arts[4].title, WA.buildFramedArt(arts[4], 1.7, 1.06), { yOff: 1.85, noCol: true, meta: { short: "Rowery", title: arts[4].title, info: arts[4].info } });

    placeInt("a5_rw1_map", "map_a0", 5, -24.3, -6.4, Math.PI, "Szafa mapowa (508r)", WA.buildMapCabinetA0());
    placeInt("a5_rw1_cred", "credenza", 5, -21.5, -6.18, Math.PI, "Komoda (508r)", WA.buildCredenza());
    placeInt("a5_rw1_prn", "printer_toner", 5, -21.5, -6.18, Math.PI, "Drukarka (508r)", WA.buildDesktopPrinterToner(), { yOff: 0.8, noCol: true });
    placeInt("a5_rw1_plm", "plant", 5, -19.5, -6.55, 0, "Palma (508r)", WA.buildPlant("palm"));

    placeInt("a5_re3_rodo", "cabinet_rodo", 5, 24.5, -6.18, Math.PI, "Szafa ISO (513r)", WA.buildCabinetRODO());
    placeInt("a5_re3_cred", "credenza", 5, 21.8, -6.18, Math.PI, "Komoda (513r)", WA.buildCredenza());
    placeInt("a5_re3_scn", "scanner", 5, 21.8, -6.18, Math.PI, "Skaner (513r)", WA.buildFlatbedScanner(), { yOff: 0.8, noCol: true });
    placeInt("a5_re3_yuc", "plant", 5, 19.6, -6.55, 0, "Dracena (513r)", WA.buildPlant("yucca"));

    [
      ["a5_rw2", -15.55, -10.95, Math.PI / 2, "cabinet_rodo", "Szafa (509)", "monstera", -10.95, -6.65],
      ["a5_rw3", -9.6, -4.95, Math.PI / 2, "vitrine", "Witryna (510)", "snake", -4.95, -6.65],
      ["a5_re1", 4.95, 9.55, Math.PI / 2, "cabinet_rodo", "Szafa (511)", "yucca", 9.55, -6.65],
      ["a5_re2", 10.9, 15.5, Math.PI / 2, "vitrine", "Witryna (512)", "zami", 15.5, -6.65]
    ].forEach(([pfx, xCab, xPl, ry, cabKind, cabLbl, plantSp, px, pz], idx) => {
      placeInt(`${pfx}_cab`, cabKind, 5, xCab, -8.4, ry, cabLbl, cabKind === "vitrine" ? WA.buildGlassVitrine() : WA.buildCabinetRODO());
      placeInt(`${pfx}_pl`, "plant", 5, px, pz, 0, "Roślina biurowa", WA.buildPlant(plantSp));
      placeInt(`${pfx}_sh`, idx % 2 === 0 ? "banker_box" : "shredder", 5, xCab, -10.8, ry, idx % 2 === 0 ? "Pudło DOKUMENT." : "Niszczarka P-4", idx % 2 === 0 ? WA.buildBankerBox("DOKUM. 2026") : WA.buildShredder());
    });

    placeInt("a5_wmid_mfp", "mfp_finisher", 5, -24.9, 0.0, Math.PI / 2, "MFP Ricoh (514)", WA.buildMFPFinisher());
    placeInt("a5_wmid_wat", "water_cooler", 5, -19.05, -4.85, Math.PI / 4, "Dystrybutor wody (514)", WA.buildWaterCooler());
    placeInt("a5_wmid_bins", "bins", 5, -21.8, -5.25, 0, "Segregacja (514)", WA.buildRecyclingBins());
    placeInt("a5_wmid_snk", "plant", 5, -19.0, 4.9, 0, "Sansewieria (514)", WA.buildPlant("snake"));
    placeInt("a5_wmid_wb", "whiteboard", 5, -22.2, 5.15, Math.PI, "Tablica tras rowerowych", WA.buildWhiteboard());

    placeInt("a5_emid_mfp", "mfp_finisher", 5, 24.9, 0.0, -Math.PI / 2, "MFP Ricoh (515)", WA.buildMFPFinisher());
    placeInt("a5_emid_wat", "water_cooler", 5, 19.05, -4.85, -Math.PI / 4, "Dystrybutor wody (515)", WA.buildWaterCooler());
    placeInt("a5_emid_bins", "bins", 5, 21.8, -5.25, 0, "Segregacja (515)", WA.buildRecyclingBins());
    placeInt("a5_emid_zam", "plant", 5, 19.0, 4.9, 0, "Zamiokulkas (515)", WA.buildPlant("zami"));
    placeInt("a5_emid_wb", "whiteboard", 5, 22.2, 5.15, Math.PI, "Tablica mostów/ISO", WA.buildWhiteboard());

    // ★ PEŁNE WYPOSAŻENIE TOALET (WC Lewy: P1, P2; WC Prawy: P1, P2, P5) — na P5 zamiast lewego WC jest Kuchnia 523!
    [1, 2].forEach((fl) => {
      // Lewa toaleta (x: -8.2..-4.8, z: -3.8..3.8, drzwi na x=-6.5, z=3.8)
      placeInt(`wc_l_${fl}_s1`, "toilet", fl, -7.24, -2.93, 0, "Kabina WC #1", WA.buildToiletStall(true));
      placeInt(`wc_l_${fl}_s2`, "toilet", fl, -5.76, -2.93, 0, "Kabina WC #2", WA.buildToiletStall(false));
      placeInt(`wc_l_${fl}_sink`, "sink", fl, -7.81, -0.25, Math.PI / 2, "Umywalki i lustro (WC)", WA.buildSinkVanity());
      placeInt(`wc_l_${fl}_dry`, "hand_dryer", fl, -8.08, 1.15, Math.PI / 2, "Suszarka do rąk", WA.buildHandDryer(), { yOff: 1.32, noCol: true });
      placeInt(`wc_l_${fl}_uri`, "urinal", fl, -4.92, -0.55, -Math.PI / 2, "Pisuar ceramiczny", WA.buildUrinal(), { noCol: true });
      placeInt(`wc_l_${fl}_bin`, "bins", fl, -5.22, 0.95, -Math.PI / 2, "Kosz łazienkowy", WA.buildRecyclingBins());
    });
    [1, 2, 5].forEach((fl) => {
      // Prawa toaleta (x: 4.8..8.2, z: -3.8..3.8, drzwi na x=6.5, z=3.8 — odbicie lustrzane!)
      placeInt(`wc_r_${fl}_s1`, "toilet", fl, 5.76, -2.93, 0, "Kabina WC #1", WA.buildToiletStall(false));
      placeInt(`wc_r_${fl}_s2`, "toilet", fl, 7.24, -2.93, 0, "Kabina WC #2", WA.buildToiletStall(true));
      placeInt(`wc_r_${fl}_sink`, "sink", fl, 7.81, -0.25, -Math.PI / 2, "Umywalki i lustro (WC)", WA.buildSinkVanity());
      placeInt(`wc_r_${fl}_dry`, "hand_dryer", fl, 8.08, 1.15, -Math.PI / 2, "Suszarka do rąk", WA.buildHandDryer(), { yOff: 1.32, noCol: true });
      placeInt(`wc_r_${fl}_uri`, "urinal", fl, 4.92, -0.55, Math.PI / 2, "Pisuar ceramiczny", WA.buildUrinal(), { noCol: true });
      placeInt(`wc_r_${fl}_bin`, "bins", fl, 5.22, 0.95, Math.PI / 2, "Kosz łazienkowy", WA.buildRecyclingBins());
    });

    // ★ POKOJE SOCJALNE / ANEKSY KUCHENNE (P5: 523 obok Serwerowni, P2: 223 w podzielonym magazynie!)
    [
      { fl: 5, id: "k5", roomId: "f5_kuchnia", cx: -6.5, westWall: -8.06, eastWall: -4.93, tblX: -7.20, eastObjX: -5.24, binX: -5.18, plantX: -5.32, art: arts[2], chairCol: 0x0f766e },
      { fl: 2, id: "k2", roomId: "f2_kuchnia", cx: -10.2, westWall: -12.06, eastWall: -8.35, tblX: -11.20, eastObjX: -8.66, binX: -8.58, plantX: -8.85, art: arts[3], chairCol: 0xca8a04 }
    ].forEach((k) => {
      placeInt(`${k.id}_sink`, "kitchen_sink", k.fl, k.cx, -3.32, 0, `Blat ze zlewem (${k.fl === 5 ? 523 : 223})`, WA.buildKitchenCounterAndSink(), { radius: 1.32 });
      // Wiszące szafki kuchenne: 3 NIEZALEŻNIE otwierane drzwiczki (lewe kubki, środek talerze, prawa kawa/herbata)!
      const wcabBuilt = WA.buildKitchenWallCabinets();
      if (wcabBuilt && wcabBuilt.group) {
        wcabBuilt.group.position.set(k.cx, k.fl * FLOOR_H + 1.48, -3.48);
        if (wcabBuilt.anim.doorL) protect(wcabBuilt.anim.doorL);
        if (wcabBuilt.anim.doorM) protect(wcabBuilt.anim.doorM);
        if (wcabBuilt.anim.doorR) protect(wcabBuilt.anim.doorR);
        addInt(k.fl, wcabBuilt.group);
        [
          { suf: "l", dx: -0.61, door: wcabBuilt.anim.doorL, ang: -Math.PI * 0.56, lbl: "Lewa szafka (kubki)" },
          { suf: "m", dx: 0.0, door: wcabBuilt.anim.doorM, ang: -Math.PI * 0.45, lbl: "Środkowa szafka (talerze)" },
          { suf: "r", dx: 0.61, door: wcabBuilt.anim.doorR, ang: Math.PI * 0.56, lbl: "Prawa szafka (kawa i herbata)" }
        ].forEach((dc) => {
          window.WorldInteract.register({
            id: `${k.id}_wcab_${dc.suf}`, kind: "kitchen_cab_door", floor: k.fl,
            x: k.cx + dc.dx, y: k.fl * FLOOR_H + 1.84, z: -3.30, yOff: 1.48,
            label: dc.lbl, group: wcabBuilt.group,
            anim: { door: dc.door, openAngle: dc.ang },
            radius: 1.28
          });
        });
      }
      placeInt(`${k.id}_coffee`, "kitchen_coffee", k.fl, k.cx + 0.52, -3.32, 0, "Ekspres do kawy", WA.buildKitchenCoffeeStation(), { yOff: 0.895, noCol: true, radius: 1.32 });
      placeInt(`${k.id}_fridge`, "fridge", k.fl, k.eastObjX, -2.18, -Math.PI / 2, "Lodówka (Socjalny)", WA.buildMiniFridge(), { radius: 1.38 });
      placeInt(`${k.id}_micro`, "microwave", k.fl, k.eastObjX, -2.18, -Math.PI / 2, "Mikrofalówka (Socjalny)", WA.buildMicrowave(), { yOff: 0.84, noCol: true, radius: 1.38 });
      placeInt(`${k.id}_bins`, "bins", k.fl, k.binX, -0.72, -Math.PI / 2, "Segregacja odpadów", WA.buildRecyclingBins(), { radius: 1.38 });
      placeInt(`${k.id}_clk`, "clock", k.fl, k.eastWall, 1.45, -Math.PI / 2, "Zegar kuchenny", WA.buildWallClock(), { yOff: 2.35, noCol: true });
      placeInt(`${k.id}_pl`, "plant", k.fl, k.plantX, 1.92, 0, k.fl === 5 ? "Monstera (Kuchnia)" : "Palma Areka (Kuchnia)", WA.buildPlant(k.fl === 5 ? "monstera" : "palm"));
      placeInt(`${k.id}_art`, "artwork", k.fl, k.westWall, 0.15, Math.PI / 2, k.art.title, WA.buildFramedArt(k.art, 1.7, 1.06), { yOff: 1.85, noCol: true, meta: { short: k.fl === 5 ? "DW 634" : "Obwodnice", title: k.art.title, info: k.art.info } });

      // Dwa małe okrągłe stoliki kawiarniane + po 2 stabilne krzesła (NIEobrotowe, bez kolizji blokującej wstawanie!)
      [-0.95, 1.15].forEach((tz, ti) => {
        placeInt(`${k.id}_tbl${ti}`, "cafe_table", k.fl, k.tblX, tz, 0, `Stolik kawiarniany #${ti + 1}`, WA.buildCafeRoundTable(), { roomId: k.roomId, radius: 1.45 });
        placeInt(`${k.id}_ch${ti}a`, "cafe_chair", k.fl, k.tblX, tz - 0.66, 0, `Krzesło kawiarniane #${ti * 2 + 1}`, WA.buildCafeChair(k.chairCol), { roomId: k.roomId, noCol: true, standX: k.tblX + 0.85, standZ: tz - 0.66 });
        placeInt(`${k.id}_ch${ti}b`, "cafe_chair", k.fl, k.tblX, tz + 0.66, Math.PI, `Krzesło kawiarniane #${ti * 2 + 2}`, WA.buildCafeChair(k.chairCol), { roomId: k.roomId, noCol: true, standX: k.tblX + 0.85, standZ: tz + 0.66 });
      });
    });
  }

  function addDeskAndPC(roomId, floor, x, z, registerScreen = false, facingPosZ = false, opts = {}) {
    const y = floor * FLOOR_H;
    const rotY = opts.rotY !== undefined ? opts.rotY : (facingPosZ ? Math.PI : 0);
    const WA = window.WorldAssets;
    const built = WA && WA.buildOfficeDeskV2
      ? (opts.executive ? WA.buildExecutiveDeskV2() : WA.buildOfficeDeskV2({ ...opts, uniqueScreen: registerScreen }))
      : null;
    if (built) {
      built.group.position.set(x, y, z);
      built.group.rotation.y = rotY;
      addInt(floor, built.group);
      protect(built.chair);
      if (registerScreen && built.screenMesh) protect(built.screenMesh);
      const cw = Math.abs(Math.cos(rotY)) * built.w + Math.abs(Math.sin(rotY)) * built.d;
      const cd = Math.abs(Math.sin(rotY)) * built.w + Math.abs(Math.cos(rotY)) * built.d;
      addFurnCollider(floor, x, z, cw, cd);
      // Rejestrujemy krzesło biurowe jako siadalne stanowisko!
      const chDist = opts.executive ? 0.72 : 0.70;
      const sx = x - Math.sin(rotY) * chDist;
      const sz = z - Math.cos(rotY) * chDist;
      registerSeat({
        id: `desk_seat_${floor}_${Math.round(x * 10)}_${Math.round(z * 10)}`,
        floor, x: sx, z: sz, rotY, chair: built.chair,
        standX: sx + Math.cos(rotY) * 0.68,
        standZ: sz - Math.sin(rotY) * 0.68,
        roomId: roomId || getRoomAt(x, z, floor),
        isDesk: true, isConf: false,
        label: "Fotel przy biurku"
      });
      if (registerScreen && roomId && built.screenMesh) {
        const normalTex = built.screenMesh.material.map;
        const workTex = WA.initShared ? WA.initShared().TEX.screenExcel : makeMonitorTexture("excel");
        roomScreens[roomId] = { mesh: built.screenMesh, normalTex, workTex };
      }
      return;
    }
    // Fallback (nie powinien się uruchomić)
    addBox(x, y + 0.72, z, 1.75, 0.08, 0.85, MAT.woodDesk);
    addFurnCollider(floor, x, z, 1.75, 0.85);
  }

  function spawnDeskWorkstation(roomId, floor, x, z, rotY, worker, opts = {}) {
    addDeskAndPC(null, floor, x, z, false, rotY === Math.PI, { ...opts, rotY });
    const sx = x - Math.sin(rotY) * 0.7;
    const sz = z - Math.cos(rotY) * 0.7;
    const y = floor * FLOOR_H;
    const stX = sx + Math.cos(rotY) * 0.92;
    const stZ = sz - Math.sin(rotY) * 0.92;
    spawnRoomNPC(roomId, worker.name, worker.shirt, worker.hair, worker.skin || "#fbd3b6", sx, y, sz, stX, stZ, {
      ...(worker.opts || {}),
      rotY,
      seated: true,
      badgeColor: worker.badgeColor || "#38bdf8",
      unit: worker.unit || opts.unit || "Centrala MZDW"
    });
  }

  function addConferenceTable(floor, cx, cz, w = 3.2, d = 1.35) {
    const y = floor * FLOOR_H;
    const WA = window.WorldAssets;
    if (WA && WA.buildConferenceTableV2) {
      const built = WA.buildConferenceTableV2(w, d);
      built.group.position.set(cx, y, cz);
      addInt(floor, built.group);
    } else {
      addBox(cx, y + 0.74, cz, w, 0.08, d, MAT.deskBody);
    }
    addFurnCollider(floor, cx, cz, w, d);
  }

  function addConferenceChair(floor, x, z, rotY = 0) {
    const y = floor * FLOOR_H;
    if (!chairGeomCache) {
      chairGeomCache = {
        seat: new THREE.BoxGeometry(0.46, 0.06, 0.44),
        back: new THREE.BoxGeometry(0.44, 0.48, 0.055),
        leg: new THREE.CylinderGeometry(0.016, 0.014, 0.41, 6),
        arm: new THREE.BoxGeometry(0.04, 0.03, 0.28),
        armPost: new THREE.BoxGeometry(0.025, 0.17, 0.025),
        fabric: new THREE.MeshLambertMaterial({ color: 0x334155 }),
        frame: new THREE.MeshLambertMaterial({ color: 0x64748b })
      };
    }
    const c = chairGeomCache;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const seat = new THREE.Mesh(c.seat, c.fabric); seat.position.set(0, 0.42, 0); g.add(seat);
    const back = new THREE.Mesh(c.back, c.fabric); back.position.set(0, 0.69, -0.2); back.rotation.x = -0.07; g.add(back);
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(c.leg, c.frame); leg.position.set(lx, 0.205, lz); g.add(leg);
    });
    [-0.22, 0.22].forEach((ax) => {
      const ap = new THREE.Mesh(c.armPost, c.frame); ap.position.set(ax, 0.52, -0.05); g.add(ap);
      const arm = new THREE.Mesh(c.arm, c.frame); arm.position.set(ax, 0.61, 0.02); g.add(arm);
    });
    addInt(floor, g);
    registerSeat({
      id: `conf_seat_${floor}_${Math.round(x * 10)}_${Math.round(z * 10)}`,
      floor, x, z, rotY,
      standX: x - Math.sin(rotY) * 0.56,
      standZ: z - Math.cos(rotY) * 0.56,
      roomId: getRoomAt(x, z, floor),
      isDesk: false, isConf: true,
      label: "Krzesło konferencyjne"
    });
  }

  function getMeetingSeatList(tx, tz, tw, td, count, mode = "auto") {
    const seats = [];
    if (mode === "atrium_front") {
      // Drzwi od strony -Z (z=5.8) muszą zostać wolne — miejsca po bokach i od strony okna (+Z)
      const offX = tw / 2 + 0.6;
      const offZ = td / 2 + 0.62;
      seats.push([tx - 0.92, tz + offZ], [tx + 0.92, tz + offZ], [tx - offX, tz], [tx + offX, tz]);
    } else if (mode === "atrium_rear") {
      // Drzwi od strony +Z (z=-5.8) wolne — miejsca po bokach i od strony okna (-Z)
      const offX = tw / 2 + 0.6;
      const offZ = td / 2 + 0.62;
      seats.push([tx - 0.92, tz - offZ], [tx + 0.92, tz - offZ], [tx - offX, tz], [tx + offX, tz]);
    } else if (td > tw) {
      // Stół pionowy (oś Z — sale x21/x22 i Open Space x14/x15)
      const offX = tw / 2 + 0.57;
      if (count <= 3) {
        seats.push([tx - offX, tz - 0.62], [tx + offX, tz], [tx - offX, tz + 0.62]);
      } else {
        const dz = td * 0.28;
        seats.push([tx - offX, tz - dz], [tx - offX, tz + dz], [tx + offX, tz - dz], [tx + offX, tz + dz]);
      }
    } else {
      // Stół poziomy (oś X — duże sale konferencyjne i narożne biura)
      const offZ = td / 2 + 0.6;
      const dx = count <= 3 ? 0.85 : Math.min(0.95, tw * 0.28);
      if (count <= 3) {
        seats.push([tx - dx, tz - offZ], [tx + dx, tz - offZ], [tx, tz + offZ]);
      } else {
        seats.push([tx - dx, tz - offZ], [tx + dx, tz - offZ], [tx - dx, tz + offZ], [tx + dx, tz + offZ]);
      }
    }
    return seats.slice(0, count);
  }

  function spawnMeetingGroup(floor, roomId, tableX, tableZ, tableW, tableD, topic, unit, members, lines, mode = "auto") {
    const y = floor * FLOOR_H;
    const seats = getMeetingSeatList(tableX, tableZ, tableW, tableD, members.length, mode);
    const participants = [];
    members.forEach((m, idx) => {
      const [px, pz] = seats[idx];
      const rotY = Math.atan2(tableX - px, tableZ - pz);
      addConferenceChair(floor, px, pz, rotY);
      const opts = { ...(m.opts || {}), seated: true, rotY, unit: m.unit || unit, isMeeting: true, meetingTopic: topic, badgeColor: m.badgeColor || "#38bdf8" };
      const npc = spawnRoomNPC(roomId, m.name, m.shirt, m.hair, m.skin || "#fbd3b6", px, y, pz, px, pz, opts);
      participants.push(npc);
    });
    meetingGroups.push({
      floor, roomId, tableX, tableZ, topic, unit, participants, lines,
      timer: 1.4 + (meetingGroups.length % 5) * 0.85,
      interval: 4.3 + (meetingGroups.length % 4) * 0.55,
      speakerIdx: meetingGroups.length % Math.max(1, participants.length),
      lineIdx: 0
    });
  }

  // --------------------------------------------------------------------------
  // POSTACIE V2: BOHATEROWIE I NPC-e (GŁADKIE MODELE ANATOMICZNE Z WorldAssets!)
  // --------------------------------------------------------------------------
  function createCharacterMesh(heroDef) {
    if (window.WorldAssets && window.WorldAssets.createCharacterV2) {
      return window.WorldAssets.createCharacterV2(heroDef);
    }
    throw new Error("Brak WorldAssets.createCharacterV2 — upewnij się, że world_assets.js jest załadowany!");
  }

  function applyToiletPose(rig, y, dt, time) {
    applySitPose(rig, y, dt);
    const breath = Math.sin(time * 1.65);
    rig.torsoGroup.rotation.x = damp(rig.torsoGroup.rotation.x, 0.18 + breath*0.025, 8, dt);
    rig.headGroup.rotation.x = damp(rig.headGroup.rotation.x, 0.12 + breath*0.02, 8, dt);
    for (const arm of [rig.leftArm, rig.rightArm]) arm.rotation.x = damp(arm.rotation.x, -0.55, 8, dt);
    for (const elbow of [rig.leftElbow, rig.rightElbow]) elbow.rotation.x = damp(elbow.rotation.x, -0.72, 8, dt);
  }

  function applySitPose(rig, yBase, dt = 0.016) {
    // yBase - 0.34: uda leżą równo na poduszce fotela, a cofnięcie body.z = -0.075 sadza plecy głęboko przy oparciu!
    rig.group.position.y = damp(rig.group.position.y, yBase - 0.34, 10, dt);
    if (rig.body) rig.body.position.z = damp(rig.body.position.z, -0.075, 10, dt);
    rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, -Math.PI / 2, 10, dt);
    rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, -Math.PI / 2, 10, dt);
    rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, Math.PI / 2, 10, dt);
    rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, Math.PI / 2, 10, dt);
  }

  function applyStandPose(rig, yBase, dt = 0.016, keepLegs = false) {
    rig.group.position.y = damp(rig.group.position.y, yBase, 12, dt);
    if (rig.body) rig.body.position.z = damp(rig.body.position.z, 0, 12, dt);
    if (!keepLegs) {
      rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, 0, 12, dt);
      rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, 0, 12, dt);
      rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, 0, 12, dt);
      rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, 0, 12, dt);
    }
  }

  function updateBlink(rig, timeSec) {
    const cycle = (timeSec + rig.blinkPhase) % 4.1;
    const blinkAmt = cycle > 3.94 && cycle < 4.07 ? Math.sin(((cycle - 3.94) / 0.13) * Math.PI) : 0;
    const rotX = -0.78 + blinkAmt * 1.15;
    for (let i = 0; i < rig.eyelids.length; i++) {
      rig.eyelids[i].rotation.x = rotX;
    }
  }

  function spawnRoomNPC(roomId, name, shirt, hair, skin, x, y, z, standX, standZ, opts = {}) {
    const npc = createCharacterMesh({
      id: opts.meshId || "npc",
      shirt, hair, skin,
      female: opts.female, skirt: opts.skirt, heels: opts.heels,
      hairStyle: opts.hairStyle, glasses: opts.glasses, roundGlasses: opts.roundGlasses,
      beard: opts.beard, mustache: opts.mustache, vest: opts.vest, vestColor: opts.vestColor,
      tie: opts.tie, shirtInner: opts.shirtInner, scarf: opts.scarf, pearls: opts.pearls,
      policeBadge: opts.policeBadge, eyeCol: opts.eyeCol, lanyard: opts.lanyard,
      w: opts.w, h: opts.h
    });
    npc.group.position.set(x, y, z);
    npc.group.rotation.y = opts.rotY !== undefined ? opts.rotY : 0;
    const isSeated = opts.seated !== false;
    if (isSeated) {
      npc.group.position.y = y - 0.34;
      if (npc.body) npc.body.position.z = -0.075;
      npc.leftLeg.rotation.x = -Math.PI / 2;
      npc.rightLeg.rotation.x = -Math.PI / 2;
      npc.leftKnee.rotation.x = Math.PI / 2;
      npc.rightKnee.rotation.x = Math.PI / 2;
    }
    const badgeCol = opts.badgeColor || "#94a3b8";
    const lbl = makeNameSprite(name, badgeCol, opts.unit || "");
    lbl.position.set(0, 1.98 * (npc.heightScale || 1), 0);
    npc.group.add(lbl);
    protect(npc.group);
    addInt(Math.round(y / FLOOR_H), npc.group);
    const deskModes = ["typing", "mouse", "think_chin", "think_head", "read_doc", "stretch"];
    const startIdx = Math.floor(Math.random() * deskModes.length);
    const seed = Math.random() * 100;
    const entry = {
      ...npc, name, unit: opts.unit || "Centrala MZDW", roomId,
      badgeColor: badgeCol, nameSprite: lbl,
      isPrimaryWorker: !!opts.isPrimaryWorker,
      isSeatedNPC: isSeated,
      female: !!opts.female,
      isMeeting: !!opts.isMeeting,
      meetingTopic: opts.meetingTopic || "",
      lastSpokenLine: "",
      deskMode: deskModes[startIdx],
      deskCycleIdx: startIdx,
      deskModeTimer: 1.2 + Math.random() * 4.2,
      animSeed: seed,
      typeSpeed: 0.72 + Math.random() * 0.72,
      mouseSpeed: 0.65 + Math.random() * 0.8,
      seatRotY: opts.rotY !== undefined ? opts.rotY : 0,
      curRotY: opts.rotY !== undefined ? opts.rotY : 0,
      walkSpeedCur: 0,
      moveArcSide: (seed % 2 > 1 ? 1 : -1),
      seatX: x, seatZ: z, standX, standZ, y, curX: x, curZ: z,
      bubbleSprite: null, bubbleTimer: 0, talkAnimTimer: 0,
      talkingToPlayerTimer: 0, facePlayerTimer: 0, facePlayerX: null, facePlayerZ: null,
      meetingLookX: null, meetingLookZ: null,
      glanceTimer: 0, sawPlayerThisVisit: false
    };
    npcList.push(entry);
    return entry;
  }

  // --------------------------------------------------------------------------
  // PARTER (0): TYLKO HOL GŁÓWNY (OCHRONA), HOL WIND/SCHODÓW, HOL TYLNY (004)
  // --------------------------------------------------------------------------
  function setPrologueVisitors(visible) {
    const screen = roomScreens.f5_baza;
    const data = window.MZDW_STORY?.PROLOGUE_SCREENS;
    if (visible && screen && data && !screen.tickets) {
      screen.mesh.material = screen.mesh.material.clone();
      screen.tickets = makeMonitorTexture(data.tickets);
      screen.locked = makeMonitorTexture(data.locked);
    }
    if (screen) screen.mesh.material.map = visible && screen.tickets ? screen.tickets : screen.normalTex;
    if (visible && !prologueVisitors.length) {
      prologueVisitors = [
        spawnRoomNPC("f0_recepcja", "Wolski", "#1e293b", "#64748b", "#f5cba7", 0, 0, 7.5, 0, 7.5,
          { seated: false, glasses: true, tie: 0x991b1b, unit: "Dyrekcja" }),
        spawnRoomNPC("f5_ploter", "Basia", "#be185d", "#451a03", "#fbd3b6", -13.225, 5 * FLOOR_H, 9.5, -13.225, 9.5,
          { seated: false, female: true, hairStyle: "bun", glasses: true, unit: "Księgowość" })
      ];
    }
    for (const npc of prologueVisitors) {
      const index = npcList.indexOf(npc);
      if (visible && index === -1) npcList.push(npc);
      if (!visible && index !== -1) npcList.splice(index, 1);
      npc.group.visible = visible;
    }
  }

  function buildParterFloor() {
    // 1. Hol Główny (001): x: -4.3..+4.3, z: +3.8..+10.8 — ZAMKNIĘTY szczelnie po bokach (BRAK uciętej ściany!)
    addSlab(0, -4.3, 4.3, 3.8, 10.8, MAT.floorLobby);
    registerWalkBox(0, -4.3, 4.3, 3.8, 10.8, "f0_recepcja", "001 • Hol Główny & Stanowisko Ochrony");

    // JEDEN ciągły chodnik wejściowy od +10.75 do -10.75 (zero Z-fightingu!)
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.012, 21.5), MAT.floorCarpet);
    runner.position.set(-0.2, 0.019, 0);
    addArch(runner);

    // Biały okrąg + 2 solidne czerwone ławki łukowe na lewo od chodnika
    const circle = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.012, 36), MAT.whiteMat);
    circle.position.set(-2.4, 0.006, 8.75);
    addArch(circle);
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
    spawnRoomNPC("f0_recepcja", "Ochrona", "#0f172a", "#334155", "#f5cba7", -2.95, 0, 4.28, -2.95, 4.28, { seated: true, rotY: 0, badgeColor: "#f59e0b", hairStyle: "cap", capCol: 0x0f172a, mustache: true, policeBadge: true, unit: "Biuro Organizacji — Ochrona" });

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
      protect(pivot);
      addInt(0, pivot);
      hangingLamps.push({ pivot, phase: li * 1.4 });
    });

    // Frontowa fasada wejściowa (z = +10.8) + ZAMKNIĘTE skrzydła boczne Parteru (x = ±4.3 do pełnego sufitu!)
    addWindowWallX(0, 10.8, -4.3, -1.25, MAT.darkTrim, 1, MAT.glassDark);
    addWindowWallX(0, 10.8, 1.25, 4.3, MAT.darkTrim, 1, MAT.glassDark);
    addDoorWallX("f0_exit_front", 0, 10.8, -1.25, 1.25, 0, MAT.darkTrim, true, 2.25, 2.55, "WEJŚCIE GŁÓWNE", true, false);

    // Ściany boczne lobby PEŁNE do z = +3.8 (zero uciętej ściany!) z ZABLOKOWANYMI drzwiami do obcych firm
    addDoorWallZ("f0_lock_w", 0, -4.3, 3.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.3, "🔒 Obca Firma", true, true, "#ef4444", -1);
    addDoorWallZ("f0_lock_e", 0, 4.3, 3.8, 10.8, 6.8, MAT.wallInt, true, 1.45, 2.3, "🔒 Obca Firma", false, true, "#ef4444", -1);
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
      if (L === 2) {
        spawnMeetingGroup(2, "f2_atrium", 0, 8.3, 3.2, 1.3, "Budżet roczny i inwestycje", "Wydział Planowania Finansowego", [
          { name: "Anal. Małgorzata", shirt: "#be185d", hair: "#451a03", badgeColor: "#ec4899", opts: { female: true, hairStyle: "bob", glasses: true } },
          { name: "Ekonom. Piotr", shirt: "#1e3a8a", hair: "#1e293b", badgeColor: "#60a5fa", opts: { shirtInner: 0xf8fafc, tie: 0x0ea5e9 } },
          { name: "Spec. Maja", shirt: "#0f766e", hair: "#92400e", badgeColor: "#2dd4bf", opts: { female: true, hairStyle: "long" } },
          { name: "Ref. Sebastian", shirt: "#475569", hair: "#3f2008", badgeColor: "#94a3b8", opts: { glasses: true, mustache: true } }
        ], [
          "Rezerwa na inwestycje drogowe wygląda stabilnie.",
          "Doliczmy aneks z Rejonu Wołomin przed piątkiem.",
          "Tabela kosztów paliwa wymaga jeszcze jednej korekty.",
          "Po spotkaniu wrzucam podsumowanie na dysk wspólny."
        ], "atrium_front");
      } else if (L === 5) {
        spawnMeetingGroup(5, "f5_atrium", 0, 8.3, 3.2, 1.3, "Rada budowy DW 634", "Wydział Realizacji Inwestycji", [
          { name: "Kier. Stanisław", shirt: "#1e293b", hair: "#64748b", badgeColor: "#f59e0b", opts: { shirtInner: 0xf8fafc, tie: 0xb91c1c, glasses: true } },
          { name: "Inż. Paulina W.", shirt: "#0284c7", hair: "#27170a", badgeColor: "#38bdf8", opts: { female: true, hairStyle: "ponytail", glasses: true } },
          { name: "Geod. Leszek", shirt: "#334155", hair: "#451a03", badgeColor: "#eab308", opts: { vest: true, hairStyle: "helmet" } },
          { name: "Spec. Karolina", shirt: "#059669", hair: "#78350f", badgeColor: "#34d399", opts: { female: true, hairStyle: "bob" } }
        ], [
          "Odcinek DW 634 wchodzi już w etap warstwy ścieralnej.",
          "Geodezja potwierdza zgodność rzędnych na kilometrze 14.",
          "Wykonawca obiecał przesłać protokół do godziny 14:00.",
          "Zadbajmy o płynną organizację ruchu na objeździe."
        ], "atrium_front");
      }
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
      addArch(sign104);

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

      // Monitor na biurku Kingi (cienka ramka V2) + ergonomiczny fotel zamiast klocka!
      addBox(2.45, y + 0.98, -7.32, 0.62, 0.38, 0.04, MAT.darkTrim);
      addBox(2.45, y + 0.98, -7.29, 0.1, 0.09, 0.06, MAT.darkTrim);
      addBox(2.45, y + 0.98, -7.56, 0.42, 0.018, 0.14, MAT.darkTrim);
      if (window.WorldAssets && window.WorldAssets.buildErgonomicChairV2) {
        const kChair = window.WorldAssets.buildErgonomicChairV2(false);
        kChair.position.set(2.45, y, -8.15);
        addInt(1, kChair);
      } else {
        addBox(2.45, y, -8.18, 0.5, 0.44, 0.5, MAT.darkTrim);
      }
      spawnRoomNPC("f1_recepcja_kinga", "Kinga", "#ec4899", "#fde047", "#fbd3b6", 2.45, y, -8.15, 3.45, -9.15, { seated: true, isPrimaryWorker: false, rotY: 0, badgeColor: "#ec4899", female: true, skirt: "pleated", hairStyle: "bob", pearls: true, unit: "Biuro Organizacji — Recepcja" });

      // Choinka w LEWYM TYLNYM ROGU (x = -3.25, z = -9.75)!
      buildChristmasTree(1, -3.25, -9.75);

      taskStations["f1_recepcja_kinga"] = { type: "pc", heroX: 2.2, heroZ: -6.3, rotY: Math.PI, camDx: -1.5, camDy: 1.72, camDz: 1.4, lookDx: 0.25, lookDy: 1.1, lookDz: -1.35 };
      addRoomMarkers("f1_recepcja_kinga", 0, y, -5.2);
    } else {
      registerWalkBox(L, -4.3, 4.3, -10.8, -5.8, null, L === 2 ? "P2 • Biuro Sprawozdawczości" : "P5 • Biuro Nadzoru");
      addDoorWallX(`f${L}_rear_conf`, L, -5.8, -4.3, 4.3, 0, MAT.wallInt, true, 1.5, 2.25, L === 2 ? "Biuro Sprawozd." : "Biuro Nadzoru", true);
      if (L === 2) {
        spawnDeskWorkstation("f2_rear_conf", 2, -2.1, -8.8, Math.PI, { name: "Księg. Halina", shirt: "#7e22ce", hair: "#94a3b8", badgeColor: "#c084fc", unit: "Wydział Księgowości", opts: { female: true, hairStyle: "bun", glasses: true } });
        spawnDeskWorkstation("f2_rear_conf", 2, 2.1, -8.8, Math.PI, { name: "Spec. Wojciech", shirt: "#1e3a8a", hair: "#3f2008", badgeColor: "#60a5fa", unit: "Wydział Księgowości", opts: { shirtInner: 0xf8fafc, tie: 0x1d4ed8 } });
      } else if (L === 5) {
        spawnDeskWorkstation("f5_rear_conf", 5, -2.1, -8.8, Math.PI, { name: "Inż. Andrzej", shirt: "#1e293b", hair: "#451a03", badgeColor: "#38bdf8", unit: "Wydział Dokumentacji i Nadzoru", opts: { shirtInner: 0xf8fafc, tie: 0x0284c7, glasses: true } });
        spawnDeskWorkstation("f5_rear_conf", 5, 2.1, -8.8, Math.PI, { name: "Spec. Anita", shirt: "#9d174d", hair: "#27170a", badgeColor: "#f472b6", unit: "Wydział Dokumentacji i Nadzoru", opts: { female: true, hairStyle: "long", scarf: 0xfde047 } });
      }
    }

    // --- POKOJE OBWODOWE PRZEDNIE (+Z: +5.8..+12.0) ---
    const frontDefs = getFrontRoomsForFloor(L);
    frontDefs.forEach((r) => {
      addSlab(L, r.x1, r.x2, 5.8, 12.0, MAT.floorOffice);
      registerWalkBox(L, r.x1, r.x2, 5.8, 12.0, r.id, r.name);
      const sidePref = r.doorX === -17.2 ? 1 : (r.doorX === 17.2 ? -1 : 0);
      addDoorWallX(r.id, L, 5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.short, false, false, r.signColor || "#38bdf8", sidePref);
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
      const sidePref = r.doorX === -17.2 ? 1 : (r.doorX === 17.2 ? -1 : 0);
      addDoorWallX(r.id, L, -5.8, r.x1, r.x2, r.doorX, MAT.wallInt, false, 1.45, 2.25, r.short, true, false, "#38bdf8", sidePref);
      const cx = (r.x1 + r.x2) / 2;
      if (r.x2 - r.x1 > 7) {
        // Duże tylne pokoje narożne -> 3 wygodnie rozstawione stanowiska biurkowe zamiast kolejnej sali konferencyjnej!
        populateRearDeskOffice(L, r.id, cx);
      } else {
        addDeskAndPC(null, L, cx, -9.2, false, true);
        populateRearDeskNPC(r.id, cx, y);
      }
    });
    [-16.2, -10.25, 10.25, 16.2].forEach((px) => addSolidWallZ(L, px, -12.0, -5.8, MAT.wallInt));

    // --- BOCZNE OPEN SPACE (z: -5.8..+5.8) -> 4-stanowiskowe wyspy biurkowe (2×2)! ---
    addSlab(L, -26.0, -18.2, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, -26.0, -18.2, -5.8, 5.8, null, `P${L} • ${L}14 Open Space Zach.`);
    addDoorWallZ(`f${L}_wmid`, L, -18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}14 Open Space`, true);

    addSlab(L, 18.2, 26.0, -5.8, 5.8, MAT.floorOffice);
    registerWalkBox(L, 18.2, 26.0, -5.8, 5.8, null, `P${L} • ${L}15 Open Space Wsch.`);
    addDoorWallZ(`f${L}_emid`, L, 18.2, -5.8, 5.8, 0, MAT.wallInt, false, 1.55, 2.25, `${L}15 Open Space`, false);

    if (L === 1) {
      [
        [-23.8, -2.5, Math.PI / 2, { name: "Ref. Patrycja", shirt: "#0f766e", hair: "#451a03", badgeColor: "#2dd4bf", unit: "Biuro Organizacji", opts: { female: true, hairStyle: "bob" } }],
        [-23.8, 2.5, Math.PI / 2, { name: "Spec. Damian", shirt: "#1e3a8a", hair: "#1e293b", badgeColor: "#60a5fa", unit: "Biuro Organizacji", opts: { glasses: true } }],
        [-20.4, -2.5, -Math.PI / 2, { name: "Koord. Edyta", shirt: "#9333ea", hair: "#92400e", badgeColor: "#c084fc", unit: "Biuro Organizacji", opts: { female: true, hairStyle: "ponytail" } }],
        [-20.4, 2.5, -Math.PI / 2, { name: "Insp. Roman", shirt: "#475569", hair: "#64748b", badgeColor: "#94a3b8", unit: "Biuro Organizacji", opts: { mustache: true } }]
      ].forEach(([dx, dz, ry, w]) => spawnDeskWorkstation("f1_wmid", 1, dx, dz, ry, w));
      [
        [20.4, -2.5, Math.PI / 2, { name: "Insp. Witold", shirt: "#334155", hair: "#64748b", badgeColor: "#eab308", unit: "Wydział Administracji", opts: { vest: true, glasses: true } }],
        [20.4, 2.5, Math.PI / 2, { name: "Spec. Danuta", shirt: "#be185d", hair: "#451a03", badgeColor: "#f472b6", unit: "Wydział Administracji", opts: { female: true, hairStyle: "bun" } }],
        [23.8, -2.5, -Math.PI / 2, { name: "Ref. Robert", shirt: "#0284c7", hair: "#1e293b", badgeColor: "#38bdf8", unit: "Wydział Administracji", opts: {} }],
        [23.8, 2.5, -Math.PI / 2, { name: "Spec. Magda", shirt: "#15803d", hair: "#27170a", badgeColor: "#4ade80", unit: "Wydział Administracji", opts: { female: true, hairStyle: "long" } }]
      ].forEach(([dx, dz, ry, w]) => spawnDeskWorkstation("f1_emid", 1, dx, dz, ry, w));
    } else if (L === 2) {
      [
        [-23.8, -2.5, Math.PI / 2, { name: "Ekonom. Barbara", shirt: "#7e22ce", hair: "#94a3b8", badgeColor: "#c084fc", unit: "Wydział Planowania Finansowego", opts: { female: true, hairStyle: "bob", glasses: true } }],
        [-23.8, 2.5, Math.PI / 2, { name: "Spec. Krystian", shirt: "#0f766e", hair: "#27170a", badgeColor: "#2dd4bf", unit: "Wydział Planowania Finansowego", opts: { beard: true } }],
        [-20.4, -2.5, -Math.PI / 2, { name: "Ref. Olga", shirt: "#0284c7", hair: "#92400e", badgeColor: "#38bdf8", unit: "Wydział Planowania Finansowego", opts: { female: true, hairStyle: "ponytail" } }],
        [-20.4, 2.5, -Math.PI / 2, { name: "Anal. Przemek", shirt: "#1e293b", hair: "#451a03", badgeColor: "#94a3b8", unit: "Wydział Planowania Finansowego", opts: { shirtInner: 0xf8fafc, tie: 0x0ea5e9 } }]
      ].forEach(([dx, dz, ry, w]) => spawnDeskWorkstation("f2_wmid", 2, dx, dz, ry, w));
      [
        [20.4, -2.5, Math.PI / 2, { name: "Spec. Elżbieta", shirt: "#4338ca", hair: "#451a03", badgeColor: "#818cf8", unit: "Wydział Zamówień Publicznych", opts: { female: true, hairStyle: "bun", glasses: true } }],
        [20.4, 2.5, Math.PI / 2, { name: "Insp. Dariusz", shirt: "#334155", hair: "#1e293b", badgeColor: "#60a5fa", unit: "Wydział Zamówień Publicznych", opts: { shirtInner: 0xf8fafc, tie: 0x334155 } }],
        [23.8, -2.5, -Math.PI / 2, { name: "Ref. Milena", shirt: "#be185d", hair: "#27170a", badgeColor: "#f472b6", unit: "Wydział Zamówień Publicznych", opts: { female: true, hairStyle: "long" } }],
        [23.8, 2.5, -Math.PI / 2, { name: "Spec. Igor", shirt: "#0f766e", hair: "#3f2008", badgeColor: "#2dd4bf", unit: "Wydział Zamówień Publicznych", opts: { glasses: true } }]
      ].forEach(([dx, dz, ry, w]) => spawnDeskWorkstation("f2_emid", 2, dx, dz, ry, w));
    } else if (L === 5) {
      // Pracownicy rzeczywistych wydziałów MZDW (mzdw.pl) przy nowoczesnych biurkach V2 w Open Space P5 (+1 wolne stanowisko w każdej sali!)
      spawnDeskWorkstation("f5_wmid", 5, -23.8, -2.5, Math.PI / 2, { name: "Cykl. Bartek", shirt: "#059669", hair: "#78350f", badgeColor: "#10b981", unit: "Wydział Rozwoju Tras Rowerowych", opts: { hairStyle: "curly" } });
      spawnDeskWorkstation("f5_wmid", 5, -23.8, 2.5, Math.PI / 2, { name: "Inż. Sylwia", shirt: "#0284c7", hair: "#451a03", badgeColor: "#38bdf8", unit: "Wydział Inżynierii Ruchu", opts: { female: true, hairStyle: "bob", glasses: true } });
      spawnDeskWorkstation("f5_wmid", 5, -20.4, -2.5, -Math.PI / 2, { name: "Eko. Natalia", shirt: "#15803d", hair: "#27170a", badgeColor: "#22c55e", unit: "Wydział Ochrony Środowiska", opts: { female: true, hairStyle: "long", scarf: 0xfde047 } });
      addDeskAndPC(null, 5, -20.4, 2.5, false, false, { rotY: -Math.PI / 2 });

      spawnDeskWorkstation("f5_emid", 5, 20.4, -2.5, Math.PI / 2, { name: "Most. Grzegorz", shirt: "#334155", hair: "#64748b", badgeColor: "#eab308", unit: "Wydział Remontów Dróg i Mostów", opts: { hairStyle: "helmet", vest: true, beard: true } });
      spawnDeskWorkstation("f5_emid", 5, 20.4, 2.5, Math.PI / 2, { name: "Insp. Rafał", shirt: "#1e3a8a", hair: "#1e293b", badgeColor: "#60a5fa", unit: "Wydział Gwarancji i Jakości", opts: { shirtInner: 0xf8fafc, tie: 0x0ea5e9 } });
      spawnDeskWorkstation("f5_emid", 5, 23.8, -2.5, -Math.PI / 2, { name: "Spec. Dorota", shirt: "#7e22ce", hair: "#9a3412", badgeColor: "#c084fc", unit: "Wydział Uzgodnień", opts: { female: true, hairStyle: "bun", glasses: true } });
      addDeskAndPC(null, 5, 23.8, 2.5, false, false, { rotY: -Math.PI / 2 });
    }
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

  function populateRearDeskNPC(roomId, cx, y) {
    const map = {
      f1_rw2: ["Ref. Monika", "#64748b", "#451a03", { female: true, hairStyle: "bob", glasses: true, unit: "Biuro Organizacji — Kancelaria Ogólna" }],
      f1_rw3: ["Spec. Paweł", "#334155", "#1e293b", { shirtInner: 0xf8fafc, tie: 0x0f766e, unit: "Wydział Bezpieczeństwa i Zarz. Kryzysowego" }],
      f1_re1: ["Radca Iwona", "#7e22ce", "#92400e", { female: true, skirt: "pencil", hairStyle: "bun", glasses: true, unit: "Zespół Radców Prawnych" }],
      f1_re2: ["Insp. Artur", "#1e3a8a", "#3f2008", { mustache: true, glasses: true, unit: "Biuro Kontroli — Zespół ds. Petycji" }],
      f2_rw2: ["Księg. Marzena", "#be185d", "#94a3b8", { female: true, hairStyle: "bun", glasses: true, unit: "Wydział Księgowości" }],
      f2_rw3: ["Anal. Tomasz", "#0369a1", "#1e293b", { shirtInner: 0xf8fafc, tie: 0x1d4ed8, unit: "Wydział Analiz i Sprawozdawczości" }],
      f2_re1: ["Spec. Justyna", "#4f46e5", "#27170a", { female: true, hairStyle: "long", unit: "Wydział Zamówień Publicznych" }],
      f2_re2: ["Koord. Adam", "#0891b2", "#451a03", { beard: true, glasses: true, unit: "Biuro Finansowania Projektów" }],
      f5_rw2: ["Proj. Lena", "#0284c7", "#92400e", { female: true, hairStyle: "ponytail", glasses: true, unit: "Wydział Dokumentacji i Przygotowania Inwestycji" }],
      f5_rw3: ["Geod. Marcin K.", "#15803d", "#3f2008", { vest: true, hairStyle: "curly", unit: "Wydział Geodezji i Nieruchomości" }],
      f5_re1: ["Inż. Teresa W.", "#334155", "#64748b", { female: true, hairStyle: "bob", glasses: true, unit: "Wydział Utrzymania Dróg" }],
      f5_re2: ["Spec. Łukasz D.", "#0f766e", "#1e293b", { shirtInner: 0xf8fafc, tie: 0x059669, unit: "Wydział Uzgodnień" }]
    };
    const d = map[roomId];
    if (!d) return;
    // Biurko tylne ma facingPosZ=true → krzesło stoi na z=-8.5, monitor na z=-9.38 (patrzymy w -Z → rotY = Math.PI!)
    spawnRoomNPC(roomId, d[0], d[1], d[2], "#fbd3b6", cx, y, -8.5, cx + 1.35, -8.4, { ...d[3], rotY: Math.PI, seated: true, badgeColor: "#38bdf8" });
  }

  function populateRearDeskOffice(L, roomId, cx) {
    const configs = {
      f1_rw1: [
        { name: "Koord. Helena", shirt: "#0f766e", hair: "#64748b", unit: "Biuro Organizacji", opts: { female: true, hairStyle: "bun", glasses: true } },
        { name: "Spec. Marcin", shirt: "#1e3a8a", hair: "#1e293b", unit: "Biuro Organizacji", opts: { glasses: true } },
        { name: "Ref. Klaudia", shirt: "#be185d", hair: "#451a03", unit: "Biuro Organizacji", opts: { female: true, hairStyle: "long" } }
      ],
      f1_re3: [
        { name: "Insp. Teresa", shirt: "#334155", hair: "#94a3b8", unit: "Biuro Kontroli", opts: { female: true, hairStyle: "bob", glasses: true } },
        { name: "Kontr. Łukasz", shirt: "#1e293b", hair: "#3f2008", unit: "Biuro Kontroli", opts: { shirtInner: 0xf8fafc, tie: 0x0f172a } },
        { name: "Spec. Alicja", shirt: "#7e22ce", hair: "#27170a", unit: "Biuro Kontroli", opts: { female: true, hairStyle: "ponytail" } }
      ],
      f2_rw1: [
        { name: "Koord. Agnieszka", shirt: "#0891b2", hair: "#451a03", unit: "Biuro Finansowania Projektów", opts: { female: true, hairStyle: "bob", glasses: true } },
        { name: "Spec. Radosław", shirt: "#1e3a8a", hair: "#1e293b", unit: "Biuro Finansowania Projektów", opts: { beard: true } },
        { name: "Anal. Izabela", shirt: "#0f766e", hair: "#92400e", unit: "Biuro Finansowania Projektów", opts: { female: true, hairStyle: "long" } }
      ],
      f2_re3: [
        { name: "Radca Stefan", shirt: "#1e293b", hair: "#64748b", unit: "Wydział Zamówień Publicznych", opts: { shirtInner: 0xf8fafc, tie: 0x991b1b, glasses: true } },
        { name: "Spec. Weronika", shirt: "#6366f1", hair: "#27170a", unit: "Wydział Zamówień Publicznych", opts: { female: true, hairStyle: "ponytail" } },
        { name: "Ref. Mateusz", shirt: "#0369a1", hair: "#451a03", unit: "Wydział Zamówień Publicznych", opts: {} }
      ],
      f5_rw1: [
        { name: "Arch. Emilia", shirt: "#059669", hair: "#451a03", unit: "Wydział Rozwoju Tras Rowerowych", opts: { female: true, hairStyle: "long", glasses: true } },
        { name: "Cykl. Błażej", shirt: "#0284c7", hair: "#1e293b", unit: "Wydział Rozwoju Tras Rowerowych", opts: { beard: true, hairStyle: "curly" } },
        { name: "Spec. Malwina", shirt: "#15803d", hair: "#92400e", unit: "Wydział Rozwoju Tras Rowerowych", opts: { female: true, hairStyle: "bob" } }
      ],
      f5_re3: [
        { name: "Insp. Ireneusz", shirt: "#334155", hair: "#64748b", unit: "Wydział Gwarancji i Jakości", opts: { vest: true, mustache: true } },
        { name: "Lab. Hanna", shirt: "#0f766e", hair: "#451a03", unit: "Wydział Gwarancji i Jakości", opts: { female: true, hairStyle: "ponytail", glasses: true } },
        { name: "Inż. Filip K.", shirt: "#1e3a8a", hair: "#1e293b", unit: "Wydział Gwarancji i Jakości", opts: { shirtInner: 0xf8fafc, tie: 0x0284c7 } }
      ]
    };
    const list = configs[roomId];
    if (!list) return;
    // 3 równo rozmieszczone biurka pod oknami z wygodnymi przejściami (odstęp 3.0m)
    [-3.0, 0.0, 3.0].forEach((dx, i) => {
      if (list[i]) spawnDeskWorkstation(roomId, L, cx + dx, -9.2, Math.PI, list[i]);
    });
  }

  function populateSpecializedRoom(r, floor, y) {
    const cx = (r.x1 + r.x2) / 2;
    if (r.theme === "conf") {
      addConferenceTable(floor, cx, 9.1, 3.4, 1.35);
      if (r.id === "f1_arch") {
        spawnMeetingGroup(floor, r.id, cx, 9.1, 3.4, 1.35, "Narada organizacyjna Centrali", "Biuro Organizacji", [
          { name: "Kier. Anna", shirt: "#0f766e", hair: "#451a03", badgeColor: "#2dd4bf", opts: { female: true, skirt: "pencil", hairStyle: "bob", glasses: true } },
          { name: "Spec. Michał", shirt: "#1e3a8a", hair: "#1e293b", badgeColor: "#60a5fa", opts: { shirtInner: 0xf8fafc, tie: 0x0ea5e9 } },
          { name: "Ref. Paulina", shirt: "#be185d", hair: "#92400e", badgeColor: "#f472b6", opts: { female: true, hairStyle: "long" } },
          { name: "Spec. Jakub", shirt: "#475569", hair: "#3f2008", badgeColor: "#94a3b8", opts: { glasses: true } }
        ], [
          "Grafik szkoleń BHP na ten miesiąc mamy już gotowy.",
          "Pamiętajcie o elektronicznym obiegu wniosków w EZD.",
          "Nowe karty dostępu na 3. i 4. piętro już wydane.",
          "Aktualizujemy książkę telefoniczną na stronie mzdw.pl."
        ]);
      } else if (r.id === "f1_sekret") {
        spawnMeetingGroup(floor, r.id, cx, 9.1, 3.4, 1.35, "Briefing prasowy i komunikacja", "Biuro Promocji i Komunikacji", [
          { name: "Rzecznik", shirt: "#0f766e", hair: "#27170a", badgeColor: "#fbbf24", opts: { female: true, hairStyle: "long", scarf: 0xfbbf24 } },
          { name: "Red. Kamila", shirt: "#9d174d", hair: "#451a03", badgeColor: "#f472b6", opts: { female: true, hairStyle: "bob", glasses: true } },
          { name: "Graf. Dawid", shirt: "#0284c7", hair: "#1e293b", badgeColor: "#38bdf8", opts: { beard: true } },
          { name: "Spec. Wiktoria", shirt: "#4f46e5", hair: "#92400e", badgeColor: "#a5b4fc", opts: { female: true, hairStyle: "ponytail" } }
        ], [
          "Dziennikarze pytają o postępy mostu na DW 747.",
          "Infografika o trasach rowerowych leci dziś na stronę.",
          "O 12:00 publikujemy komunikat o organizacji ruchu.",
          "Wrzućmy świeże zdjęcia z obwodnicy do prezentacji!"
        ]);
      } else if (r.id === "f2_arch") {
        spawnMeetingGroup(floor, r.id, cx, 9.1, 3.4, 1.35, "Zamykanie kwartału finansowego", "Wydział Finansowo-Księgowy", [
          { name: "Gł. Księg. Ewelina", shirt: "#7e22ce", hair: "#64748b", badgeColor: "#c084fc", opts: { female: true, hairStyle: "bun", glasses: true } },
          { name: "Anal. Mariusz", shirt: "#1e3a8a", hair: "#1e293b", badgeColor: "#60a5fa", opts: { shirtInner: 0xf8fafc, tie: 0x0ea5e9 } },
          { name: "Księg. Lucyna", shirt: "#be185d", hair: "#451a03", badgeColor: "#f472b6", opts: { female: true, hairStyle: "bob" } },
          { name: "Spec. Dominik", shirt: "#334155", hair: "#3f2008", badgeColor: "#94a3b8", opts: { glasses: true } }
        ], [
          "Sprawozdanie Rb-28S prawie zamknięte bez odchyleń.",
          "Dobrze, że serwer księgowy dziś nie przerywa.",
          "Brakuje tylko jednej faktury korygującej z Radomia.",
          "Po naradzie wysyłamy bilans do podpisu Dyrektora."
        ]);
      } else if (r.id === "f2_conf2") {
        spawnMeetingGroup(floor, r.id, cx, 9.1, 3.4, 1.35, "Otwarcie ofert przetargowych", "Wydział Zamówień Publicznych", [
          { name: "Przew. Grażyna", shirt: "#4338ca", hair: "#94a3b8", badgeColor: "#818cf8", opts: { female: true, hairStyle: "bun", glasses: true } },
          { name: "Spec. Konrad", shirt: "#1e293b", hair: "#1e293b", badgeColor: "#60a5fa", opts: { shirtInner: 0xf8fafc, tie: 0x38bdf8 } },
          { name: "Prawn. Marta", shirt: "#0f766e", hair: "#451a03", badgeColor: "#2dd4bf", opts: { female: true, hairStyle: "ponytail" } },
          { name: "Ref. Szymon", shirt: "#475569", hair: "#3f2008", badgeColor: "#94a3b8", opts: { beard: true } }
        ], [
          "Otwieramy cztery oferty na przebudowę przepustu.",
          "Kwoty mieszczą się w budżecie zamawiającego.",
          "Sprawdźmy kompletność załączników i podpisu PDF.",
          "Protokół z otwarcia publikujemy na platformie e-Zamówienia."
        ]);
      } else if (r.id === "f5_conf5") {
        spawnMeetingGroup(floor, r.id, cx, 9.1, 3.4, 1.35, "Narada mostowa DW 747 / Trembowla", "Wydział Mostów i Inwestycji", [
          { name: "Prof. Janusz", shirt: "#1e293b", hair: "#94a3b8", badgeColor: "#f59e0b", opts: { glasses: true, mustache: true, shirtInner: 0xf8fafc, tie: 0xb91c1c } },
          { name: "Inż. Dagmara", shirt: "#0284c7", hair: "#451a03", badgeColor: "#38bdf8", opts: { female: true, hairStyle: "long", glasses: true } },
          { name: "Most. Henryk", shirt: "#334155", hair: "#64748b", badgeColor: "#eab308", opts: { vest: true, beard: true } },
          { name: "Spec. Klara", shirt: "#059669", hair: "#27170a", badgeColor: "#34d399", opts: { female: true, hairStyle: "bob" } }
        ], [
          "Nośność przęseł mostu łukowego potwierdzona badaniami.",
          "Projekt Interreg PL–UA w Trembowli ma zielone światło.",
          "Na ekranie TV widać już aktualne rysunki wykonawcze.",
          "Po spotkaniu wrzucam rewizję BIM na macierz."
        ]);
      }
    } else if (r.theme === "desk") {
      addDeskAndPC(null, floor, cx, 9.2, false, false, r.id === "f5_geo" ? { phoneSide: "right" } : {});
      const extraUnitNPC = {
        f1_kanc1: ["Spec. Ewa M.", "#64748b", "#451a03", { female: true, hairStyle: "bob", glasses: true, unit: "Wydział Ewidencji" }],
        f2_place: ["Pani Renata", "#9d174d", "#94a3b8", { female: true, skirt: "pencil", hairStyle: "bun", glasses: true, unit: "Wydział Płac" }],
        f5_geo: ["Inż. Marek", "#1e3a8a", "#451a03", { hairStyle: "helmet", helmetCol: 0xfacc15, vest: true, vestColor: 0xf97316, mustache: true, unit: "Wydział Geodezji i Nieruchomości" }],
        f5_inw: ["Kier. Katarzyna", "#065f46", "#3f2008", { female: true, skirt: "pencil", hairStyle: "ponytail", glasses: true, unit: "Wydział Realizacji Inwestycji" }]
      };
      const ed = extraUnitNPC[r.id];
      if (ed) spawnRoomNPC(r.id, ed[0], ed[1], ed[2], "#fbd3b6", cx, y, 8.5, cx + 1.4, 8.4, { ...ed[3], rotY: 0, seated: true, badgeColor: "#38bdf8" });
    } else if (r.theme === "itbase") {
      // 501 Nasz Pokój IT (+ Ekspres do Kawy w lewym przednim rogu x=-24.2, z=10.6!)
      addDeskAndPC(r.id, floor, -20.5, 9.2, true, false, { dualMonitor: true, phoneSide: "right" });
      addDeskAndPC(null, floor, -23.5, 9.2, false, false, { noMonitor: true, noPeripherals: true });
      taskStations[r.id] = { type: "pc", heroX: -20.5, heroZ: 8.5, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    } else if (r.theme === "plotter") {
      // 502 Ploter Canon TX-3100 V2 (przodem do pokoju: rotY = Math.PI, realna rolka A0, panel LCD, kartridże C/M/Y/K i kosz!)
      const WA = window.WorldAssets;
      if (WA && WA.buildCanonPlotterA0) {
        const plt = WA.buildCanonPlotterA0();
        plt.group.position.set(cx, y, 10.6);
        plt.group.rotation.y = Math.PI;
        protect(plt.group);
        addInt(floor, plt.group);
        plotterAnim = { paper: plt.paper, baseZ: plt.baseZ, carriage: plt.carriage, baseX: plt.baseX, local: true };
        addFurnCollider(floor, cx, 10.6, plt.w, plt.d);
      } else {
        addBox(cx, y + 0.85, 10.6, 2.8, 0.72, 0.95, new THREE.MeshLambertMaterial({ color: 0x334155 }));
        addFurnCollider(floor, cx, 10.6, 2.9, 1.05);
      }
      // Geodeta Piotr stoi z boku w otwartej przestrzeni (zero nachodzenia na szafę mapową A0!)
      spawnRoomNPC(r.id, "Geodeta Piotr", "#0284c7", "#451a03", "#fbd3b6", -12.0, y, 7.65, -11.9, 7.4, { isPrimaryWorker: false, seated: false, rotY: -0.45, hairStyle: "helmet", vest: true, beard: true, unit: "Wydział Dokumentacji i Przygotowania Inwestycji" });
      taskStations[r.id] = { type: "plotter", heroX: cx, heroZ: 8.45, rotY: 0, camDx: 1.65, camDy: 1.85, camDz: -1.4, lookDx: 0, lookDy: 1.15, lookDz: 1.1 };
    } else if (r.theme === "director") {
      // 105 Gabinet Dyrektora (Piętro 1!) — orzechowe biurko gabinetowe V2
      addDeskAndPC(r.id, floor, cx, 9.5, true, false, { executive: true });
      spawnRoomNPC(r.id, "Dyrektor", "#1e293b", "#64748b", "#f5cba7", cx, y, 8.8, cx + 1.5, 8.6, { isPrimaryWorker: true, rotY: 0, badgeColor: "#ef4444", shirtInner: 0xf8fafc, tie: 0x991b1b, glasses: true, unit: "Kierownictwo MZDW — Dyrektor" });
      taskStations[r.id] = { type: "pc", heroX: cx, heroZ: 8.8, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    } else {
      addDeskAndPC(r.id, floor, cx, 9.2, true, false, r.theme === "tenders" ? { phoneSide: "right" } : {});
      const npcs = {
        hr: ["Kadrowa Zofia", "#9333ea", "#451a03", { female: true, skirt: "pencil", hairStyle: "bob", unit: "Biuro Organizacji — Kadry i Administracja" }],
        audit: ["Audytor IOD", "#334155", "#1e293b", { glasses: true, shirtInner: 0xf8fafc, tie: 0x0f172a, unit: "Biuro Kontroli / Audyt Wewnętrzny & IOD" }],
        finance: ["Księgowa Ewa", "#be185d", "#94a3b8", { female: true, skirt: "pleated", hairStyle: "bun", glasses: true, roundGlasses: true, unit: "Wydział Planowania Finansowego i Analiz" }],
        tenders: ["Pan Tomek", "#6366f1", "#1e293b", { shirtInner: 0xf8fafc, tie: 0x1e3a8a, glasses: true, unit: "Wydział Zamówień Publicznych" }],
        projects: ["Koord. Ola", "#0891b2", "#92400e", { female: true, hairStyle: "long", scarf: 0x38bdf8, unit: "Biuro Finansowania Projektów" }],
        roads: ["Prawnik Beata", "#1e293b", "#fde047", { female: true, skirt: "pencil", heels: true, hairStyle: "bun", glasses: true, unit: "Wydział Utrzymania Dróg i Mostów & Prawne" }]
      };
      const def = npcs[r.theme];
      if (def) {
        spawnRoomNPC(r.id, def[0], def[1], def[2], "#fbd3b6", cx, y, 8.5, cx + 1.5, 8.4, { isPrimaryWorker: true, rotY: 0, ...def[3] });
      }
      taskStations[r.id] = { type: "pc", heroX: cx, heroZ: 8.5, rotY: 0, camDx: 1.5, camDy: 1.72, camDz: -1.45, lookDx: -0.1, lookDy: 1.05, lookDz: 0.45 };
    }
  }

  function buildQuestDiamond(mainColor = 0xfbbf24, innerColor = 0xfef9c3) {
    const grp = new THREE.Group();
    const crystalMat = new THREE.MeshPhongMaterial({
      color: mainColor,
      emissive: mainColor,
      emissiveIntensity: 0.42,
      specular: 0xffffff,
      shininess: 160,
      flatShading: true
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), crystalMat);
    crystal.scale.set(0.76, 1.44, 0.76);
    const coreMat = new THREE.MeshBasicMaterial({
      color: innerColor,
      transparent: true,
      opacity: 0.88
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), coreMat);
    core.scale.set(0.74, 1.38, 0.74);
    const ringMat = new THREE.MeshBasicMaterial({
      color: mainColor,
      transparent: true,
      opacity: 0.86
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.011, 8, 24), ringMat);
    ring.rotation.x = Math.PI * 0.42;
    const haloMat = new THREE.MeshBasicMaterial({
      color: mainColor,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    const halo = new THREE.Mesh(new THREE.OctahedronGeometry(0.118, 0), haloMat);
    halo.scale.set(0.78, 1.48, 0.78);
    grp.add(crystal, core, ring, halo);
    grp.userData = { crystal, crystalMat, core, coreMat, ring, ringMat, halo, haloMat, baseColor: mainColor, innerColor };
    return grp;
  }

  function _tintQuestDiamond(d, mainColor, innerColor) {
    const ud = d && d.userData;
    if (!ud || !ud.crystalMat) return;
    if (ud.curColor === mainColor) return;
    ud.curColor = mainColor;
    ud.crystalMat.color.setHex(mainColor);
    ud.crystalMat.emissive.setHex(mainColor);
    ud.haloMat.color.setHex(mainColor);
    if (innerColor !== undefined) {
      ud.coreMat.color.setHex(innerColor);
      ud.ringMat.color.setHex(mainColor);
    }
  }

  function addRoomMarkers(roomId, mx, y, mz) {
    const beacon = buildQuestDiamond(0xf59e0b, 0xfef08a);
    beacon.position.set(mx, y + 1.88, mz);
    beacon.userData.baseY = y + 1.88;
    beacon.visible = false;
    protect(beacon);
    addInt(Math.round(y / FLOOR_H), beacon);
    ticketBeacons[roomId] = beacon;

    const arr = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 4), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    arr.rotation.x = Math.PI;
    arr.position.set(mx, y + 2.24, mz);
    arr.userData.baseY = y + 2.24;
    arr.visible = false;
    protect(arr);
    addInt(Math.round(y / FLOOR_H), arr);
    goldArrows[roomId] = arr;

    const fxGroup = new THREE.Group();
    fxGroup.position.set(mx, y + 1.4, mz);
    fxGroup.visible = false;
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 8), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    fxGroup.add(gear);
    protect(fxGroup);
    addInt(Math.round(y / FLOOR_H), fxGroup);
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
      const lamp = addBox(lx, y + WALL_H - 0.04, lz, 1.5, 0.04, 0.45, MAT.lampMat);
      corridorLamps.push(lamp);
    });

    addSolidWallZ(L, -16.2, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 16.2, -3.8, 3.8, MAT.wallCore);

    // Lewa duża sala wyspy: na P5 Serwerownia (520), na P2 pół Magazyn (220) + pół Kuchnia Socjalna (223)!
    if (L === 2) {
      addSlab(2, -16.2, -12.2, -3.8, 3.8, MAT.floorCore);
      addSlab(2, -12.2, -8.2, -3.8, 3.8, MAT.floorOffice);
    } else {
      addSlab(L, -16.2, -8.2, -3.8, 3.8, MAT.floorCore);
    }
    addSolidWallZ(L, -8.2, -3.8, 3.8, MAT.wallCore);
    if (L === 5) {
      registerWalkBox(5, -16.2, -8.2, -3.8, 3.8, "f5_serwerownia", "520 • Serwerownia (Proxmox / MikroTik / UPS)");
      addDoorWallX("f5_serwerownia", 5, 3.8, -16.2, -8.2, -12.2, MAT.wallCore, false, 1.5, 2.25, "520 Serwerownia", true, false, "#38bdf8");
      buildServerRoomProps(5, y, -12.2, 0);
      addRoomMarkers("f5_serwerownia", -12.2, y, 4.4);
    } else if (L === 2) {
      // Podział dawnego magazynu 220 na pół: zachód = 220 Magazyn, wschód = 223 Pokój Socjalny / Kuchnia!
      addSolidWallZ(2, -12.2, -3.8, 3.8, MAT.wallCore);
      registerWalkBox(2, -16.2, -12.2, -3.8, 3.8, "f2_arch_core", "P2 • 220 Magazyn");
      registerWalkBox(2, -12.2, -8.2, -3.8, 3.8, "f2_kuchnia", "P2 • 223 Socjalny / Kuchnia");
      addDoorWallX("f2_arch_core", 2, 3.8, -16.2, -12.2, -14.2, MAT.wallCore, false, 1.35, 2.22, "220 Magazyn", true);
      addDoorWallX("f2_kuchnia", 2, 3.8, -12.2, -8.2, -10.2, MAT.wallCore, false, 1.25, 2.22, "223 Kuchnia", true, false, "#10b981");
      spawnRoomNPC("f2_arch_core", "Magazynier Zbyszek", "#334155", "#64748b", "#fbd3b6", -14.2, y, 0.9, -14.2, 0.9, { seated: false, rotY: 0, vest: true, hairStyle: "cap", capCol: 0x1e3a8a, beard: true, unit: "Wydział Gospodarczy — Magazyn", badgeColor: "#eab308" });
    } else {
      registerWalkBox(L, -16.2, -8.2, -3.8, 3.8, null, `P${L} • ${L}20 Sala Archiwum`);
      addDoorWallX(`f${L}_arch_core`, L, 3.8, -16.2, -8.2, -12.2, MAT.wallCore, false, 1.5, 2.25, `${L}20 Archiwum`, true);
      if (L === 1) {
        spawnRoomNPC(`f${L}_arch_core`, "Archiwista Jan", "#475569", "#94a3b8", "#f5cba7", -11.2, y, 0.7, -11.2, 0.7, { seated: false, rotY: Math.PI, glasses: true, mustache: true, unit: "Biuro Organizacji — Archiwum Zakładowe", badgeColor: "#f59e0b" });
      }
    }

    // Bloki WC / Pokój Socjalny z Aneksem Kuchennym (na P5 zamiast lewego WC jest 523 Kuchnia!)
    if (L === 5) {
      addSlab(5, -8.2, -4.8, -3.8, 3.8, MAT.floorOffice);
      registerWalkBox(5, -8.2, -4.8, -3.8, 3.8, "f5_kuchnia", "P5 • 523 Socjalny / Kuchnia");
      addSolidWallZ(5, -4.8, -3.8, 3.8, MAT.wallCore);
      addDoorWallX("f5_kuchnia", 5, 3.8, -8.2, -4.8, -6.5, MAT.wallCore, false, 1.25, 2.22, "523 Kuchnia", true, false, "#10b981");
    } else {
      addSlab(L, -8.2, -4.8, -3.8, 3.8, MAT.floorWC);
      registerWalkBox(L, -8.2, -4.8, -3.8, 3.8, null, `P${L} • WC & Aneks (Lewy)`);
      addSolidWallZ(L, -4.8, -3.8, 3.8, MAT.wallCore);
      addDoorWallX(`f${L}_wcl`, L, 3.8, -8.2, -4.8, -6.5, MAT.wallCore, false, 1.25, 2.2, "WC / Toaleta", true);
    }

    addSlab(L, 4.8, 8.2, -3.8, 3.8, MAT.floorWC);
    registerWalkBox(L, 4.8, 8.2, -3.8, 3.8, null, `P${L} • WC & Aneks (Prawy)`);
    addSolidWallZ(L, 4.8, -3.8, 3.8, MAT.wallCore);
    addSolidWallZ(L, 8.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(`f${L}_wcr`, L, 3.8, 4.8, 8.2, 6.5, MAT.wallCore, false, 1.25, 2.2, "WC / Toaleta", true);

    // Prawa część wyspy: na P1 dwie salki konf. (121, 122), na P2 i P5 jedna salka (A) + biuro z 2 biurkami (B)
    addSlab(L, 8.2, 12.2, -3.8, 3.8, MAT.floorOffice);
    registerWalkBox(L, 8.2, 12.2, -3.8, 3.8, null, `P${L} • ${L}21 Sala Konf. A`);
    addSlab(L, 12.2, 16.2, -3.8, 3.8, MAT.floorOffice);
    const cbLabel = L === 1 ? "122 Sala B" : (L === 2 ? "222 Biuro SIWZ" : "522 Biuro Ruchu");
    const cbName = L === 1 ? "P1 • 122 Sala Konf. B" : (L === 2 ? "P2 • 222 Biuro SIWZ" : "P5 • 522 Biuro Ruchu");
    registerWalkBox(L, 12.2, 16.2, -3.8, 3.8, null, cbName);
    addSolidWallZ(L, 12.2, -3.8, 3.8, MAT.wallCore);
    addDoorWallX(`f${L}_ca`, L, 3.8, 8.2, 12.2, 10.2, MAT.wallCore, false, 1.45, 2.25, `${L}21 Sala A`, true);
    addDoorWallX(`f${L}_cb`, L, 3.8, 12.2, 16.2, 14.2, MAT.wallCore, false, 1.45, 2.25, cbLabel, true);
    addConferenceTable(L, 10.2, -0.4, 1.5, 2.6);
    if (L === 1) {
      addConferenceTable(1, 14.2, -0.4, 1.5, 2.6);
      spawnMeetingGroup(1, "f1_ca", 10.2, -0.4, 1.5, 2.6, "Rozmowa rekrutacyjna", "Wydział Kadr i Szkoleń", [
        { name: "Spec. Jolanta", shirt: "#9333ea", hair: "#451a03", opts: { female: true, hairStyle: "bob", glasses: true } },
        { name: "Kand. Filip", shirt: "#0369a1", hair: "#1e293b", opts: { shirtInner: 0xf8fafc, tie: 0x0284c7 } },
        { name: "Kier. Bogdan", shirt: "#334155", hair: "#64748b", opts: { mustache: true } }
      ], ["Czy zna pan procedury zamówień publicznych?", "Chętnie pokażemy nasz system obiegu dokumentów.", "Doświadczenie w drogownictwie będzie dużym atutem."]);
      spawnMeetingGroup(1, "f1_cb", 14.2, -0.4, 1.5, 2.6, "Omówienie wniosków RODO", "Inspektor Ochrony Danych", [
        { name: "Ref. Urszula", shirt: "#0f766e", hair: "#92400e", opts: { female: true, hairStyle: "bun", glasses: true } },
        { name: "Spec. Arkadiusz", shirt: "#1e3a8a", hair: "#3f2008", opts: {} },
        { name: "Prawn. Agata", shirt: "#be185d", hair: "#27170a", opts: { female: true, hairStyle: "long" } }
      ], ["Upoważnienia do przetwarzania wymagają podpisu.", "Weryfikujemy klauzulę informacyjną na formularzu.", "Zapiszmy wynik przeglądu w rejestrze czynności."]);
    } else if (L === 2) {
      spawnMeetingGroup(2, "f2_ca", 10.2, -0.4, 1.5, 2.6, "Korekta faktur VAT", "Wydział Księgowości", [
        { name: "Księg. Celina", shirt: "#be185d", hair: "#64748b", opts: { female: true, hairStyle: "bun", glasses: true } },
        { name: "Spec. Norbert", shirt: "#1e3a8a", hair: "#1e293b", opts: { glasses: true } },
        { name: "Ref. Ilona", shirt: "#0891b2", hair: "#451a03", opts: { female: true, hairStyle: "bob" } }
      ], ["Brakuje numeru umowy na jednej fakturze korygującej.", "KSeF dziś odpowiada sprawnie i bez opóźnień.", "Po sprawdzeniu VAT puszczamy dalej do akceptacji."]);
      spawnDeskWorkstation("f2_cb", 2, 14.2, -2.1, Math.PI, { name: "Spec. Joanna", shirt: "#4338ca", hair: "#451a03", unit: "Wydział Zamówień Publicznych", opts: { female: true, hairStyle: "ponytail" } });
      spawnDeskWorkstation("f2_cb", 2, 14.2, 0.7, Math.PI, { name: "Prawn. Hubert", shirt: "#1e293b", hair: "#3f2008", unit: "Wydział Zamówień Publicznych", opts: { shirtInner: 0xf8fafc, tie: 0x6366f1 } });
    } else if (L === 5) {
      spawnMeetingGroup(5, "f5_ca", 10.2, -0.4, 1.5, 2.6, "Konsultacje środowiskowe", "Wydział Ochrony Środowiska", [
        { name: "Eko. Gabriela", shirt: "#15803d", hair: "#451a03", opts: { female: true, hairStyle: "long", glasses: true } },
        { name: "Spec. Adrian", shirt: "#0f766e", hair: "#1e293b", opts: { beard: true } },
        { name: "Ref. Róża", shirt: "#059669", hair: "#92400e", opts: { female: true, hairStyle: "bob" } }
      ], ["Raport oddziaływania na środowisko bez zastrzeżeń.", "Przejścia dla płazów uwzględnione w projekcie.", "Decyzja z RDOŚ powinna dotrzeć do końca tygodnia."]);
      spawnDeskWorkstation("f5_cb", 5, 14.2, -2.1, Math.PI, { name: "Inż. Dominik W.", shirt: "#0284c7", hair: "#1e293b", unit: "Wydział Inżynierii Ruchu", opts: { glasses: true } });
      spawnDeskWorkstation("f5_cb", 5, 14.2, 0.7, Math.PI, { name: "Spec. Lidia", shirt: "#7e22ce", hair: "#451a03", unit: "Wydział Inżynierii Ruchu", opts: { female: true, hairStyle: "ponytail" } });
    }

    addSolidWallX(L, -3.8, -16.2, -1.6, MAT.wallCore);
    addSolidWallX(L, -3.8, 0.8, 16.2, MAT.wallCore);

    buildCentralElevatorAndStairsCore(L, false, false);
  }

  function buildServerRoomProps(floor, y, rx, rz) {
    // Nowe realistyczne szafy rack 42U (Dell PowerEdge / MikroTik / PowerVault / APC LCD) + klimatyzator precyzyjny + korytko kablowe!
    const WA = window.WorldAssets;
    if (WA && WA.buildServerRack42U) {
      const rack1 = WA.buildServerRack42U("compute", "RACK-01 • PROXMOX VE");
      rack1.group.position.set(rx - 1.5, y, rz - 1.9);
      protect(rack1.doorPivot);
      protect(rack1.blade);
      protect(rack1.fan);
      rack1.leds.forEach((l) => { protect(l); serverLeds.push(l); });
      addInt(floor, rack1.group);
      addFurnCollider(floor, rx - 1.5, rz - 1.9, 1.02, 1.12);

      const rack2 = WA.buildServerRack42U("storage", "RACK-02 • STORAGE & MIKROTIK");
      rack2.group.position.set(rx + 1.2, y, rz - 1.9);
      protect(rack2.doorPivot);
      protect(rack2.fan);
      rack2.leds.forEach((l) => { protect(l); serverLeds.push(l); });
      addInt(floor, rack2.group);
      addFurnCollider(floor, rx + 1.2, rz - 1.9, 1.02, 1.12);

      serverAnim = {
        doorPivot: rack1.doorPivot,
        blade: rack1.blade,
        baseZ: rack1.blade.position.z,
        fan: rack1.fan
      };

      // Klimatyzator precyzyjny serwerowni (19.5°C) przy lewej tylnej ścianie
      if (WA.buildServerCRACUnit) {
        const crac = WA.buildServerCRACUnit();
        crac.group.position.set(rx - 3.25, y, rz - 2.05);
        addInt(floor, crac.group);
        addFurnCollider(floor, rx - 3.25, rz - 2.05, 0.85, 0.65);
      }

      // Drabinka / korytko kablowe sufitowe łączące obie szafy + wiązki UTP (niebieskie i żółte)
      const trayMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const tray = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.36), trayMat);
      tray.position.set(rx - 0.15, y + 2.55, rz - 2.08);
      addInt(floor, tray);
      const bndBlue = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.05, 0.08), new THREE.MeshLambertMaterial({ color: 0x2563eb }));
      bndBlue.position.set(rx - 0.15, y + 2.6, rz - 2.02);
      addInt(floor, bndBlue);
      const bndYel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.045, 0.065), new THREE.MeshLambertMaterial({ color: 0xeab308 }));
      bndYel.position.set(rx - 0.15, y + 2.6, rz - 2.16);
      addInt(floor, bndYel);
    }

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
        addArch(lockSign);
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
    if (L === 0) addSlab(0, -4.8, -1.6, -3.8, 3.8, MAT.darkTrim, -0.22);

    addSolidWallZ(L, -1.6, -3.8, -2.75, MAT.wallCore, true);
    addSolidWallZ(L, -1.6, -1.05, 1.05, MAT.wallCore, true);
    addSolidWallZ(L, -1.6, 2.75, 3.8, MAT.wallCore, true);

    elevators.forEach((ev) => {
      const ez = ev.zCenter;
      addBox(-1.6, y + 2.35, ez, WALL_T, WALL_H - 2.35, 1.7, MAT.wallCore);
      const dMat = isLockedFloor ? MAT.elevDoorLocked : MAT.elevDoor;
      const dL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dL.position.set(-1.6, y + 1.175, ez - 0.425);
      const dR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.85), dMat);
      dR.position.set(-1.6, y + 1.175, ez + 0.425);
      protect(dL, dR);
      addArch(dL, dR);
      ev.doorL[L] = { mesh: dL, baseZ: ez - 0.425, locked: isLockedFloor };
      ev.doorR[L] = { mesh: dR, baseZ: ez + 0.425, locked: isLockedFloor };

      // Płaski, idealnie wyrównany panel LED nad drzwiami windy (A/B | piętro kabiny | ▲▼) — ZERO koślawych stożków 3D!
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 1.38), MAT.darkTrim);
      housing.position.set(-1.485, y + 2.55, ez);
      const romanFloor = ["0", "I", "II", "III", "IV", "V", "VI"][ev.floor] || String(ev.floor);
      const signMat = new THREE.MeshBasicMaterial({ map: makeElevatorTransomTexture(ev.id === 0 ? "A" : "B", romanFloor, 0, isLockedFloor) });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 0.30), signMat);
      sign.position.set(-1.456, y + 2.55, ez);
      sign.rotation.y = Math.PI / 2;
      protect(sign);
      addArch(housing, sign);
      if (!ev.transoms) ev.transoms = {};
      ev.transoms[L] = { mesh: sign, mat: signMat, locked: isLockedFloor, lastKey: "" };
    });

    // Fizyczny panel przywołania windy na ścianie między szybami A i B (x = -1.475, z = 0.0, pod zegarem!)
    {
      const panelGroup = new THREE.Group();
      panelGroup.position.set(-1.472, y + 1.24, 0.0);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.44, 0.22), new THREE.MeshLambertMaterial({ color: 0x334155 }));
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.40, 0.18), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
      panelGroup.add(plate, bezel);
      const upMat = new THREE.MeshBasicMaterial({ color: isLockedFloor ? 0x7f1d1d : 0x334155 });
      const dnMat = new THREE.MeshBasicMaterial({ color: isLockedFloor ? 0x7f1d1d : 0x334155 });
      const ringMat = new THREE.MeshBasicMaterial({ color: isLockedFloor ? 0xef4444 : 0x475569 });
      let upBtn = null, dnBtn = null, upRim = null, dnRim = null;
      if (isLockedFloor) {
        const lockBadge = new THREE.Mesh(
          new THREE.PlaneGeometry(0.12, 0.12),
          new THREE.MeshBasicMaterial({ map: makeSquareBadgeTexture("🔒", "#450a0a", "#fca5a5", "#ef4444", 66) })
        );
        lockBadge.position.set(0.026, 0.0, 0.0);
        lockBadge.rotation.y = Math.PI / 2;
        panelGroup.add(lockBadge);
      } else {
        if (L < 5) {
          upRim = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.095), ringMat.clone());
          upRim.position.set(0.024, L === 0 ? 0.0 : 0.085, 0.0);
          upBtn = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.078), new THREE.MeshBasicMaterial({ map: makeSquareBadgeTexture("▲", "#0f172a", "#e2e8f0", "#38bdf8", 74) }));
          upBtn.position.set(0.032, L === 0 ? 0.0 : 0.085, 0.0);
          upBtn.rotation.y = Math.PI / 2;
          panelGroup.add(upRim, upBtn);
        }
        if (L > 0) {
          dnRim = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.095), ringMat.clone());
          dnRim.position.set(0.024, L === 5 ? 0.0 : -0.085, 0.0);
          dnBtn = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.078), new THREE.MeshBasicMaterial({ map: makeSquareBadgeTexture("▼", "#0f172a", "#e2e8f0", "#f59e0b", 74) }));
          dnBtn.position.set(0.032, L === 5 ? 0.0 : -0.085, 0.0);
          dnBtn.rotation.y = Math.PI / 2;
          panelGroup.add(dnRim, dnBtn);
        }
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.08), upMat);
        led.position.set(0.026, 0.165, 0.0);
        panelGroup.add(led);
        elevCallPanels[L] = { group: panelGroup, upRim, dnRim, led, upMat, dnMat, floor: L };
      }
      protect(panelGroup);
      addArch(panelGroup);
    }

    // Klatka schodowa po PRAWEJ stronie holu (x: +0.8..+4.8, drzwi przy x = +0.8, z = +2.15)
    addDoorWallZ(`stair_d_${L}`, L, 0.8, -3.8, 3.8, 2.15, MAT.wallCore, false, 1.45, 2.25, isLockedFloor ? `🔒 ${["0","I","II","III","IV","V","VI"][L]}` : `${["0","I","II","III","IV","V","VI"][L]}`, false, isLockedFloor);
    // Wyraźna tabliczka rzymska nad drzwiami klatki schodowej (ZERO kolizji z tabliczką obok!)
    const romanTxt = ["0", "I", "II", "III", "IV", "V", "VI"][L] || String(L);
    const romanFont = romanTxt.length >= 3 ? 52 : (romanTxt.length === 2 ? 64 : 78);
    const rPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.46),
      new THREE.MeshBasicMaterial({ map: makeSquareBadgeTexture(romanTxt, "#0f172a", isLockedFloor ? "#f87171" : "#fbbf24", isLockedFloor ? "#ef4444" : "#f59e0b", romanFont) })
    );
    rPlaque.position.set(0.665, y + 2.56, 2.15);
    rPlaque.rotation.y = -Math.PI / 2;
    addArch(rPlaque);
    // Druga tabliczka rzymska wewnątrz klatki schodowej
    const rPlaqueIn = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.44),
      new THREE.MeshBasicMaterial({ map: makeSquareBadgeTexture(romanTxt, "#0f172a", isLockedFloor ? "#f87171" : "#fbbf24", isLockedFloor ? "#ef4444" : "#f59e0b", romanFont) })
    );
    rPlaqueIn.position.set(0.935, y + 2.56, 2.15);
    rPlaqueIn.rotation.y = Math.PI / 2;
    addArch(rPlaqueIn);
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
      addArch(m);
    }
  }

  function buildElevatorCabs() {
    const mirrorFrameMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const mirrorGlassMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.72 });
    const mirrorSheenMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.24 });
    const panelMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const btnOnMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const btnLockMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    elevators.forEach((ev) => {
      const grp = new THREE.Group();
      // Podłoga kabiny podniesiona lekko (+0.02), żeby wyeliminować miganie (Z-fighting) na parterze!
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 3.2), MAT.floorCorr);
      cabFloor.position.set(0, -0.05, 0);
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

      // Lustro na tylnej ścianie kabiny windy
      const mFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.48, 1.72), mirrorFrameMat);
      mFrame.position.set(-1.38, 1.48, 0);
      const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.36), mirrorGlassMat);
      mGlass.position.set(-1.355, 1.48, 0);
      mGlass.rotation.y = Math.PI / 2;
      const mSheen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.36), mirrorSheenMat);
      mSheen.position.set(-1.352, 1.48, -0.35);
      mSheen.rotation.y = Math.PI / 2;
      // Poręcz stalowa pod lustrem
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 10), mirrorFrameMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(-1.26, 0.88, 0);

      // Pionowy panel fizycznych przycisków pięter (0..6) na ścianie bocznej — w pełni klikalny celownikiem!
      const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.40, 1.24, 0.05), panelMat);
      pBox.position.set(0.92, 1.28, 1.48);
      const romanInit = ["0", "I", "II", "III", "IV", "V", "VI"][ev.floor] || String(ev.floor);
      const pScreenMat = new THREE.MeshBasicMaterial({ map: makeElevatorTransomTexture(ev.id === 0 ? "A" : "B", romanInit, 0, false) });
      const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.14), pScreenMat);
      pScreen.position.set(0.92, 1.74, 1.452);
      pScreen.rotation.y = Math.PI;
      grp.add(cabFloor, cabCeil, cabLight, backWall, sideA, sideB, mFrame, mGlass, mSheen, rail, pBox, pScreen);
      ev.pScreenMat = pScreenMat;
      ev.pScreenLastKey = "";
      ev.cabButtons = [];

      const accessible = [0, 1, 2, 5];
      const bezelMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      for (let fl = 0; fl <= 6; fl++) {
        const isOpen = accessible.includes(fl);
        const col = fl % 2 === 0 ? -0.088 : 0.088;
        const rowY = 0.85 + Math.floor(fl / 2) * 0.185;
        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.055, 0.02, 24), bezelMat);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(0.92 + col, rowY, 1.456);
        const btnMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.026, 24), isOpen ? btnOnMat : btnLockMat);
        btnMesh.rotation.x = Math.PI / 2;
        btnMesh.position.set(0.92 + col, rowY, 1.448);
        const lblMat = new THREE.MeshBasicMaterial({
          map: makeRoundBadgeTexture(String(fl), isOpen ? "#064e3b" : "#7f1d1d", "#f8fafc", isOpen ? "#34d399" : "#f87171", 72),
          transparent: true,
          alphaTest: 0.35
        });
        const lbl = new THREE.Mesh(new THREE.CircleGeometry(0.047, 24), lblMat);
        lbl.position.set(0.92 + col, rowY, 1.433);
        lbl.rotation.y = Math.PI;
        grp.add(bezel, btnMesh, lbl);
        ev.cabButtons.push({
          fl, accessible: isOpen, mesh: btnMesh, lbl, lblMat, bezel,
          localX: 0.92 + col, localY: rowY, localZ: 1.433, baseBtnZ: 1.448,
          pressTimer: 0, lastTexKey: ""
        });
      }

      ev.innerDoors = [];
      for (const side of [-1, 1]) {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.70, 0.75), panelMat);
        jamb.position.set(1.35, 1.35, side * 1.225);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.35, 0.85), MAT.elevDoor);
        leaf.position.set(1.43, 1.175, side * 0.425);
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.35, 0.015), MAT.darkTrim);
        seam.position.z = -side * 0.417;
        leaf.add(seam);
        grp.add(jamb, leaf);
        ev.innerDoors.push({side, leaf});
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 1.7), panelMat);
      header.position.set(1.38, 2.525, 0);
      grp.add(header);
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
    addBox(12.5, -0.08, 22.8, 4.4, 0.09, 3.2, new THREE.MeshLambertMaterial({ color: 0x64748b }));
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

    const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.22, 2.8, 8);
    const crownGeometry = new THREE.DodecahedronGeometry(1.7, 1);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
    const leafMaterial = new THREE.MeshLambertMaterial({ color: 0x15803d });
    const redLeafMaterial = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });
    [[-21, 21.5], [-8, 23.5], [21, 21.5], [-31, 6], [-31, -8], [31, 6], [31, -8]].forEach(([tx, tz], ti) => {
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.set(tx, 1.3, tz);
      const crownPivot = new THREE.Group();
      crownPivot.position.set(tx, 2.7, tz);
      const crown = new THREE.Mesh(crownGeometry, tx < -10 && tz > 15 ? redLeafMaterial : leafMaterial);
      crown.position.y = 0.85;
      crownPivot.add(crown);
      scene.add(trunk, crownPivot);
      exteriorTrees.push({ pivot: crownPivot, phase: ti * 1.15 });
      addOutdoorCollider(tx, tz, 0.6, 0.6);
    });
  }

  function _corridorConnectPath(fl, fx, fz, tx, tz) {
    // Wyznacza w 100% bezkolizyjną ścieżkę między dowolnymi punktami korytarza obwodowego (P1/P2/P5) lub holu (P0)
    if (fl === 0) return [[tx, tz]];
    const pts = [];
    const curRowZ = fz >= 0 ? 4.8 : -4.8;
    const dstRowZ = tz >= 0 ? 4.8 : -4.8;
    const connectors = [-17.2, 0.18, 17.2];
    if (Math.abs(fz - curRowZ) > 0.35 && Math.abs(fx) > 0.9 && Math.abs(fx) < 16.5) {
      pts.push([fx, curRowZ]);
    }
    if (Math.abs(curRowZ - dstRowZ) > 1.0) {
      let bestC = connectors[0], bestCost = 1e9;
      for (let i = 0; i < connectors.length; i++) {
        const cx = connectors[i];
        const cost = Math.abs(cx - fx) + Math.abs(cx - tx);
        if (cost < bestCost) { bestCost = cost; bestC = cx; }
      }
      pts.push([bestC, curRowZ], [bestC, dstRowZ]);
    }
    if (Math.abs(tx - fx) > 0.4 || Math.abs(tz - dstRowZ) > 0.35) {
      pts.push([tx, dstRowZ]);
    }
    return pts;
  }

  function _getFloorActivities(fl) {
    if (fl === 5) {
      return {
        coffee: [{ door: [-6.5, 4.8], inDoor: [-6.5, 2.75], preSpot: [-6.15, -2.1], spot: [-5.98, -2.52], yaw: Math.PI, interactId: "k5_coffee", roomId: "f5_kuchnia", sipStand: [-6.18, 0.35, -Math.PI / 2], sipChair: { approach: [-6.35, 0.49], x: -7.20, z: 0.49, yaw: 0, seatId: "seat_k5_ch1a" } }],
        toilet: [{ door: [6.5, 4.8], inDoor: [6.5, 2.75], mid: [6.5, 0.45], stall: [5.76, -1.55], stallYaw: Math.PI, sink: [7.06, 0.17], sinkYaw: Math.PI / 2, interactId: "wc_r_5_sink", roomId: "f5_wcr" }],
        chats: [
          { a: [2.45, 4.78], b: [3.60, 4.78] },
          { a: [-4.25, 4.78], b: [-3.10, 4.78] },
          { a: [-3.20, -4.82], b: [-2.05, -4.82] }
        ],
        glances: [
          { x: -6.5, z: -4.85, yaw: Math.PI },
          { x: 7.5, z: -4.85, yaw: Math.PI },
          { x: 0.18, z: 4.65, yaw: -Math.PI / 2 }
        ]
      };
    }
    if (fl === 2) {
      return {
        coffee: [{ door: [-10.2, 4.8], inDoor: [-10.2, 2.75], preSpot: [-9.85, -2.1], spot: [-9.68, -2.52], yaw: Math.PI, interactId: "k2_coffee", roomId: "f2_kuchnia", sipStand: [-10.05, 0.35, -Math.PI / 2], sipChair: { approach: [-10.25, 0.49], x: -11.20, z: 0.49, yaw: 0, seatId: "seat_k2_ch1a" } }],
        toilet: [
          { door: [-6.5, 4.8], inDoor: [-6.5, 2.75], mid: [-6.5, 0.45], stall: [-5.76, -1.55], stallYaw: Math.PI, sink: [-7.06, 0.17], sinkYaw: -Math.PI / 2, interactId: "wc_l_2_sink", roomId: "f2_wcl" },
          { door: [6.5, 4.8], inDoor: [6.5, 2.75], mid: [6.5, 0.45], stall: [5.76, -1.55], stallYaw: Math.PI, sink: [7.06, 0.17], sinkYaw: Math.PI / 2, interactId: "wc_r_2_sink", roomId: "f2_wcr" }
        ],
        chats: [
          { a: [2.45, 4.78], b: [3.60, 4.78] },
          { a: [-13.20, 4.78], b: [-12.05, 4.78] },
          { a: [-3.20, -4.82], b: [-2.05, -4.82] }
        ],
        glances: [
          { x: -11.5, z: -4.85, yaw: Math.PI },
          { x: 10.5, z: -4.85, yaw: Math.PI },
          { x: 0.18, z: 4.65, yaw: -Math.PI / 2 }
        ]
      };
    }
    if (fl === 1) {
      return {
        coffee: [],
        toilet: [
          { door: [-6.5, 4.8], inDoor: [-6.5, 2.75], mid: [-6.5, 0.45], stall: [-5.76, -1.55], stallYaw: Math.PI, sink: [-7.06, 0.17], sinkYaw: -Math.PI / 2, interactId: "wc_l_1_sink", roomId: "f1_wcl" },
          { door: [6.5, 4.8], inDoor: [6.5, 2.75], mid: [6.5, 0.45], stall: [5.76, -1.55], stallYaw: Math.PI, sink: [7.06, 0.17], sinkYaw: Math.PI / 2, interactId: "wc_r_1_sink", roomId: "f1_wcr" }
        ],
        chats: [
          { a: [2.45, 4.78], b: [3.60, 4.78] },
          { a: [-10.00, 4.78], b: [-8.85, 4.78] },
          { a: [-3.20, -4.82], b: [-2.05, -4.82] }
        ],
        glances: [
          { x: -10.5, z: -4.85, yaw: Math.PI },
          { x: 10.5, z: -4.85, yaw: Math.PI },
          { x: 0.18, z: 4.65, yaw: -Math.PI / 2 }
        ]
      };
    }
    // Parter (0)
    return {
      coffee: [{ door: [1.55, 5.0], inDoor: [1.55, 5.0], preSpot: [1.55, 5.0], spot: [1.55, 4.92], yaw: Math.PI, interactId: "p0_water", roomId: "f0_recepcja", sipStand: [0.95, 6.1, -Math.PI / 2], sipChair: null }],
      toilet: [],
      chats: [{ a: [0.95, 6.45], b: [0.95, 7.50] }],
      glances: [{ x: 0.18, z: 4.65, yaw: -Math.PI / 2 }]
    };
  }

  function _pulseInteractObj(id, dur = 2.6) {
    if (!window.WorldInteract || !window.WorldInteract.getAll) return;
    const obj = window.WorldInteract.getAll().find((o) => o.id === id);
    if (!obj) return;
    if (obj.kind === "kitchen_coffee" && (obj.ready || obj.playerBrew || obj.cooldown > 0)) return;
    obj.pulse = Math.max(obj.pulse || 0, dur);
    obj.pulseDur = Math.max(obj.pulseDur || dur, dur);
    obj.dirtyTimer = Math.max(obj.dirtyTimer || 0, dur + 0.5);
  }

  function _assignWalkerGoal(npc, fl, forcedType = null) {
    if (npc.usedStall) {
      const stall = npc.usedStall;
      if (stall.occupant === npc.name && npc.curZ < stall.z + 1.08) {
        stall.open = true;
        stall.dirtyTimer = 2;
        npc.isSeatedNow = false;
        npc.subPhase = "exit_stall";
        npc.navQueue = [[stall.x, Math.min(npc.curZ, stall.z + 0.4)], npc.actData.stall];
        npc.stuckTimer = 0;
        return;
      }
      if (npc.usedStall.occupant === npc.name) {
        npc.usedStall.occupant = null;
        npc.usedStall.open = true;
      }
      npc.usedStall.dirtyTimer = 2;
      npc.usedStall = null;
    }
    const acts = _getFloorActivities(fl);
    const sameFlWalkers = corridorWalkers.filter((w) => w !== npc && w.walkerFloor === fl);
    const exitPts = [];
    if (npc.inRoomData) {
      const rd = npc.inRoomData;
      if (getRoomAt(npc.curX, npc.curZ, fl) === npc.actData?.roomId) {
        if (rd.exitMid && !canWalkerMove(fl, npc.curX, npc.curZ, ...rd.inDoor, npc)) exitPts.push(rd.exitMid);
        exitPts.push(rd.inDoor, rd.door);
      }
      npc.inRoomData = null;
    }
    const startPt = exitPts.length ? exitPts[exitPts.length - 1] : [npc.curX, npc.curZ];

    // Wybierz celową aktywność z listy (kawa, WC, rozmowa, rzut oka na tablicę/zegar)
    const pool = [];
    if (acts.coffee.length) pool.push("coffee", "coffee");
    if (acts.toilet.length) pool.push("toilet", "toilet");
    if (acts.chats.length) pool.push("chat", "chat");
    if (acts.glances.length) pool.push("glance");
    if (!pool.length) pool.push("glance");
    let kind = forcedType && pool.includes(forcedType) ? forcedType : pool[Math.floor(Math.random() * pool.length)];
    // Nie dubluj jedynego ekspresu / WC jeśli ktoś inny właśnie tam jest (chyba że forced)
    const available = kind === "toilet" ? (stallsByFloor[fl] || []).filter(stall =>
      !stall.occupant && !sameFlWalkers.some(w => w.usedStall === stall) &&
      acts.toilet.some(room => Math.abs(room.mid[0] - stall.x) < 1)
    ) : [];
    if (kind === "toilet" && !available.length) kind = "glance";
    if (!forcedType && kind === "coffee" && sameFlWalkers.some((w) => w.activity === "coffee" && w.subPhase !== "return_hall")) {
      kind = acts.chats.length ? "chat" : "glance";
    }
    if (npc.cupProp) npc.cupProp.visible = false;
    npc.isSeatedNow = false;
    if (npc.chatPartner) {
      const oldP = npc.chatPartner;
      npc.chatPartner = null;
      if (oldP.chatPartner === npc) {
        oldP.chatPartner = null;
        oldP._chatSynced = false;
        if (oldP.activity === "chat") oldP.actionTimer = Math.min(oldP.actionTimer || 0, 0.05);
      }
    }
    npc._chatSynced = false;
    npc.chatWaitTimer = 0;
    npc.stuckTimer = 0;
    npc.actionTimer = 0;

    if (kind === "coffee" && acts.coffee.length) {
      const c = acts.coffee[Math.floor(Math.random() * acts.coffee.length)];
      npc.activity = "coffee";
      npc.subPhase = "to_brew";
      npc.actData = c;
      npc.inRoomData = fl === 0 ? null : { inDoor: c.inDoor, door: c.door, exitMid: c.preSpot };
      npc.navQueue = [...exitPts, ..._corridorConnectPath(fl, startPt[0], startPt[1], c.door[0], c.door[1]), c.door, c.inDoor, c.preSpot, c.spot].filter(Boolean);
      return;
    }
    if (kind === "toilet" && acts.toilet.length) {
      const stall = available[Math.floor(Math.random() * available.length)];
      const room = acts.toilet.find(room => Math.abs(room.mid[0] - stall.x) < 1);
      const t = {...room, stall:[stall.x, stall.z + 1.48]};
      npc.usedStall = stall;
      npc.activity = "toilet";
      npc.subPhase = "to_stall";
      npc.actData = t;
      npc.inRoomData = { inDoor: t.inDoor, door: t.door, exitMid: t.mid };
      npc.navQueue = [...exitPts, ..._corridorConnectPath(fl, startPt[0], startPt[1], t.door[0], t.door[1]), t.door, t.inDoor, t.mid, t.stall];
      return;
    }
    if (kind === "chat" && acts.chats.length) {
      const freePartner = sameFlWalkers.find((w) => !w.chatPartner && !w.inRoomData && w.subPhase !== "to_brew" && w.subPhase !== "to_stall" && (w.activity === "glance" || w.activity === "idle") && w.talkingToPlayerTimer <= 0);
      const ch = acts.chats[Math.floor(Math.random() * acts.chats.length)];
      if (freePartner) {
        npc.activity = "chat";
        npc.subPhase = "to_chat";
        npc.chatPartner = freePartner;
        npc._chatSynced = false;
        npc.chatWaitTimer = 8.0;
        npc.chatRole = "speak";
        npc.chatSpot = ch.a;
        npc.chatLookPt = ch.b;
        npc.chatSwitchT = 2.6;
        npc.navQueue = [...exitPts, ..._corridorConnectPath(fl, startPt[0], startPt[1], ch.a[0], ch.a[1]), ch.a];

        freePartner.activity = "chat";
        freePartner.subPhase = "to_chat";
        freePartner.chatPartner = npc;
        freePartner._chatSynced = false;
        freePartner.chatWaitTimer = 8.0;
        freePartner.chatRole = "listen";
        freePartner.chatSpot = ch.b;
        freePartner.chatLookPt = ch.a;
        freePartner.chatSwitchT = 2.6;
        freePartner.actionTimer = 0;
        freePartner.isSeatedNow = false;
        if (freePartner.cupProp) freePartner.cupProp.visible = false;
        freePartner.navQueue = [..._corridorConnectPath(fl, freePartner.curX, freePartner.curZ, ch.b[0], ch.b[1]), ch.b];
        return;
      }
      // Brak wolnego partnera -> podejdź obejrzeć obraz / zegar lub napij się kawy!
      kind = "glance";
    }
    const g = acts.glances[Math.floor(Math.random() * acts.glances.length)] || { x: -0.45, z: 4.8, yaw: 0 };
    npc.activity = "glance";
    npc.subPhase = "to_glance";
    npc.actData = g;
    npc.navQueue = [...exitPts, ..._corridorConnectPath(fl, startPt[0], startPt[1], g.x, g.z), [g.x, g.z]];
  }

  function spawnCorridorWalkers() {
    const people = [
      ["Pani Magda", "#0284c7", "#451a03", { female: true, skirt: "pencil", hairStyle: "bun", glasses: true, unit: "Wydział Organizacji" }],
      ["Inż. Paweł", "#15803d", "#3f2008", { hairStyle: "short", vest: true, vestColor: 0xeab308, unit: "Wydział Utrzymania Dróg" }],
      ["Spec. Kasia", "#be185d", "#fde047", { female: true, hairStyle: "ponytail", scarf: 0x38bdf8, unit: "Wydział Planowania Finansowego" }],
      ["Ref. Michał", "#475569", "#1e293b", { glasses: true, shirtInner: 0xf8fafc, tie: 0x1d4ed8, unit: "Wydział Zamówień Publicznych" }],
      ["Anal. Ania", "#7c3aed", "#92400e", { female: true, hairStyle: "bob", glasses: true, unit: "Biuro Finansowania Projektów" }],
      ["Inż. Tomek", "#0f766e", "#64748b", { mustache: true, unit: "Wydział Realizacji Inwestycji" }],
      ["Spec. Julia", "#e11d48", "#451a03", { female: true, hairStyle: "long", unit: "Biuro Kontroli i Audytu" }],
      ["Kurier Darek", "#ea580c", "#334155", { hairStyle: "cap", capCol: 0x1e293b, unit: "Poczta / Kancelaria" }]
    ];
    // Startowe rozstawienie celowe: na P5 i P2 od razu ktoś parzy/pije kawę, ktoś myje ręce w WC, a dwie osoby gadają na korytarzu!
    const spawnSpecs = {
      5: [
        { x: -14, z: -4.8, yaw: Math.PI / 2, init: "glance" },
        { x: 10, z: 4.8, yaw: -Math.PI / 2, init: "glance" },
        { x: -5.98, z: -2.52, yaw: Math.PI, init: "coffee_sip" },     // Pije kawę / przy ekspresie w Kuchni 523!
        { x: 7.06, z: 0.17, yaw: Math.PI / 2, init: "wash_hands" },   // Myje ręce dokładnie nad umywalką w WC P5!
        { x: 2.45, z: 4.78, yaw: Math.PI / 2, init: "chat_a" },       // Rozmowa przy windach #1
        { x: 3.50, z: 4.78, yaw: -Math.PI / 2, init: "chat_b" },      // Rozmowa przy windach #2
        { x: -11.5, z: 4.8, yaw: Math.PI / 2, init: "to_coffee" },    // Idzie po kawę korytarzem!
        { x: -3.2, z: -4.85, yaw: Math.PI / 2, init: "glance" }       // Rzuca okiem na galerię MZDW
      ],
      2: [
        { x: -9.68, z: -2.52, yaw: Math.PI, init: "coffee_sip" },     // Przy ekspresie w Kuchni 223!
        { x: -7.06, z: 0.17, yaw: -Math.PI / 2, init: "wash_hands" }, // Myje ręce dokładnie nad umywalką w WC P2!
        { x: 2.45, z: 4.78, yaw: Math.PI / 2, init: "chat_a" },
        { x: 3.60, z: 4.78, yaw: -Math.PI / 2, init: "chat_b" },
        { x: -15.5, z: 4.8, yaw: Math.PI / 2, init: "to_toilet" }
      ],
      1: [
        { x: -7.06, z: 0.17, yaw: -Math.PI / 2, init: "wash_hands" },
        { x: 2.45, z: 4.78, yaw: Math.PI / 2, init: "chat_a" },
        { x: 3.60, z: 4.78, yaw: -Math.PI / 2, init: "chat_b" },
        { x: -9.5, z: 4.8, yaw: Math.PI / 2, init: "glance" }
      ],
      0: [
        { x: 0.95, z: 6.45, yaw: 0, init: "chat_a" },
        { x: 0.95, z: 7.50, yaw: Math.PI, init: "chat_b" },
        { x: 1.55, z: 4.92, yaw: Math.PI, init: "coffee_sip" }
      ]
    };
    let pIdx = 0;
    [0, 1, 2, 5].forEach((fl) => {
      const y = fl * FLOOR_H;
      const acts = _getFloorActivities(fl);
      const list = spawnSpecs[fl] || [];
      let chatA = null;
      list.forEach((sp, ri) => {
        const pd = people[pIdx % people.length];
        pIdx++;
        const npc = spawnRoomNPC(
          null, pd[0], pd[1], pd[2], "#fbd3b6", sp.x, y, sp.z, sp.x, sp.z,
          { ...pd[3], seated: false, rotY: sp.yaw, isPrimaryWorker: false, isMeeting: false, badgeColor: "#38bdf8" }
        );
        npc.isCorridorWalker = true;
        npc.walkerFloor = fl;
        npc.corridorSpeed = 1.05 + (pIdx % 4) * 0.1;
        npc.navQueue = [];
        npc.inRoomData = null;
        npc.activity = "glance";
        npc.subPhase = "doing";
        npc.actionTimer = 2.0;
        npc.isSeatedNow = false;
        npc.chatPartner = null;
        npc.chatRole = "listen";
        npc.chatSwitchT = 2.5;
        npc.faceYawTarget = sp.yaw;

        if (sp.init === "coffee_sip" && acts.coffee.length) {
          const c = acts.coffee[0];
          npc.activity = "coffee";
          npc.actData = c;
          npc.inRoomData = fl === 0 ? null : { inDoor: c.inDoor, door: c.door, exitMid: c.preSpot };
          if (c.sipChair) {
            npc.curX = c.sipChair.x; npc.curZ = c.sipChair.z; npc.seatX = c.sipChair.x; npc.seatZ = c.sipChair.z;
            npc.curRotY = c.sipChair.yaw; npc.faceYawTarget = c.sipChair.yaw;
            npc.isSeatedNow = true;
            npc.subPhase = "sip";
            npc.actionTimer = 9.0 + ri;
            if (npc.cupProp) npc.cupProp.visible = true;
          } else {
            npc.subPhase = "brew";
            npc.actionTimer = 4.0;
            _pulseInteractObj(c.interactId, 4.0);
          }
        } else if (sp.init === "wash_hands" && acts.toilet.length) {
          const t = acts.toilet[0];
          npc.activity = "toilet";
          npc.subPhase = "wash";
          npc.actData = t;
          npc.inRoomData = { inDoor: t.inDoor, door: t.door, exitMid: t.mid };
          npc.faceYawTarget = t.sinkYaw;
          npc.actionTimer = 6.5;
          _pulseInteractObj(t.interactId, 6.5);
        } else if (sp.init === "chat_a") {
          chatA = npc;
          npc.activity = "chat";
          npc.subPhase = "chatting";
          npc.chatRole = "speak";
          npc.actionTimer = 11.0;
        } else if (sp.init === "chat_b" && chatA) {
          npc.activity = "chat";
          npc.subPhase = "chatting";
          npc.chatRole = "listen";
          npc.actionTimer = 11.0;
          npc.chatPartner = chatA;
          npc.chatLookPt = [chatA.curX, chatA.curZ];
          chatA.chatPartner = npc;
          chatA.chatLookPt = [npc.curX, npc.curZ];
          chatA = null;
        } else if (sp.init === "to_coffee") {
          _assignWalkerGoal(npc, fl, "coffee");
        } else if (sp.init === "to_toilet") {
          _assignWalkerGoal(npc, fl, "toilet");
        } else {
          npc.activity = "glance";
          npc.subPhase = "doing";
          npc.faceYawTarget = sp.yaw;
          npc.actionTimer = 3.5 + ri;
        }
        corridorWalkers.push(npc);
      });
    });
  }

  function buildCollectiblesAndCoffee3D() {
    // Ekspres do kawy w 501 Baza IT (Piętro 5: x = -24.2, z = 10.6)
    const y5 = 5 * FLOOR_H;
    addBox(COFFEE_POS.x, y5, COFFEE_POS.z, 1.1, 0.9, 0.8, new THREE.MeshLambertMaterial({ color: 0x334155 }));
    placeInt("base501", "kitchen_coffee", 5, COFFEE_POS.x, COFFEE_POS.z - 0.16,
      Math.PI, "Ekspres IT", window.WorldAssets.buildKitchenCoffeeStation(), { yOff: 0.9, noCol: true });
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
      protect(m);
      addInt(s.floor, m);
      collectibles.push({ ...s, mesh: m, collected: false });
    });
  }

  function snapHeroMeshesToSpawn(heroes) {
    for (const hero of heroes) {
      const mesh = heroMeshes[hero.id];
      if (!mesh) continue;
      mesh.group.position.set(hero.x3d, hero.y3d, hero.z3d);
      mesh.group.rotation.y = hero.rotY;
    }
  }

  function buildHeroes3D(data) {
    heroMeshes = {};
    data.HEROES.forEach((h) => {
      const rig = createCharacterMesh(h);
      const labelSprite = makeNameSprite(h.name, h.color, h.role || "Dział IT — MZDW");
      labelSprite.position.set(0, 2.04 * rig.heightScale, 0);
      rig.group.add(labelSprite);
      scene.add(rig.group);
      if (rig.swagExtras && rig.swagExtras.smokeGroup) {
        scene.add(rig.swagExtras.smokeGroup);
      }
      heroMeshes[h.id] = { ...rig, labelSprite, bubbleSprite: null, bubbleTimer: 0 };
    });
  }

  // --------------------------------------------------------------------------
  // FIZYKA — JEDNO ŹRÓDŁO PRAWDY (EXACT SAME COORDS AS 3D GEOMETRY!)
  // --------------------------------------------------------------------------
  // Minimum distance between two segments occurs at a crossing or an endpoint.
  // Allow escape from an initial overlap only along a non-deepening path.
  function blockedSweep(x, z, nx, nz, a, b, c, d, radius) {
    if (Math.max(x, nx) < Math.min(a, c) - radius || Math.min(x, nx) > Math.max(a, c) + radius ||
        Math.max(z, nz) < Math.min(b, d) - radius || Math.min(z, nz) > Math.max(b, d) + radius) return false;
    const old = distToSegment2D(x, z, a, b, c, d);
    const limit = Math.min(old, radius) - 1e-8;
    return segIntersect2D(x, z, nx, nz, a, b, c, d, true) ||
      distToSegment2D(nx, nz, a, b, c, d) < limit ||
      distToSegment2D(a, b, x, z, nx, nz) < limit ||
      distToSegment2D(c, d, x, z, nx, nz) < limit;
  }

  function clearPath(fl, x, z, nx, nz) {
    if (![x, z, nx, nz].every(Number.isFinite)) return false;
    for (const w of _wallsByFloor[fl] || []) {
      if (blockedSweep(x, z, nx, nz, w.x1, w.z1, w.x2, w.z2, PLAYER_RADIUS)) return false;
    }
    for (const stall of stallsByFloor[fl] || []) {
      const door = stall.anim.doorPivot, x0 = stall.x + door.position.x, z0 = stall.z + door.position.z;
      if (blockedSweep(x,z,nx,nz,x0,z0,x0+0.72*Math.cos(door.rotation.y),z0-0.72*Math.sin(door.rotation.y),0.29)) return false;
    }
    for (const rd of _doorsByFloor[fl] || []) {
      const a = rd.openAngle - (rd.rotated ? Math.PI / 2 : 0);
      if (blockedSweep(x, z, nx, nz, rd.pivotX, rd.pivotZ,
          rd.pivotX + Math.cos(a) * rd.leafW, rd.pivotZ - Math.sin(a) * rd.leafW, PLAYER_RADIUS + 0.04)) return false;
    }
    return true;
  }

  function canStandAt(nx, nz, h, state) {
    // Spawn probes have no origin. Sample walkable volumes as well as sweeping walls.
    if (Number.isFinite(h.x3d) && Number.isFinite(h.z3d)) {
      if (!clearPath(h.floor, h.x3d, h.z3d, nx, nz)) return false;
      const steps = Math.ceil(Math.hypot(nx - h.x3d, nz - h.z3d) / 0.12);
      for (let i = 1; i < steps; i++) {
        if (!standPoint(h.x3d + (nx - h.x3d) * i / steps, h.z3d + (nz - h.z3d) * i / steps, h, state)) return false;
      }
    }
    return standPoint(nx, nz, h, state);
  }

  function inCabBounds(x, z, centerZ) {
    return x >= -4.35 && x <= -1.92 && Math.abs(z - centerZ) <= 1.22;
  }

  function standPoint(nx, nz, h, state) {
    const fl = h.floor;
    for (const stall of stallsByFloor[fl] || []) {
      if (Math.abs(nx - stall.x) >= 0.62 || Math.abs(nz - stall.z) >= 0.74) continue;
      if (h.isCorridorWalker && h.usedStall !== stall) return false;
      if (!h.isCorridorWalker && stall.occupant && stall.occupant !== h.id) return false;
    }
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

    // Dwie niezależne windy po LEWEJ (pełny ruch wewnątrz kabiny podczas jazdy, ZERO wyjścia przez zamknięte drzwi!)
    const elevStates = state && state.elevators ? state.elevators : elevators;
    for (let i = 0; i < elevators.length; i++) {
      const es = elevStates[i] || elevators[i];
      const ez = elevators[i].zCenter;
      const inCab = inCabBounds(nx, nz, ez);
      if (h.isCorridorWalker && nx >= -4.55 && nx < -0.42 && Math.abs(nz - ez) < 1.9) {
        if (!(h.x3d < -0.42 && nx > h.x3d)) return false;
      }
      const aboard = es.passengerIds?.includes(h.id) && es.ridePhase === "moving";
      if (aboard || (inCabBounds(h.x3d, h.z3d, ez) && es.floor === fl)) {
        if (es.doorsClosed || inCab) return inCab;
      }
      if (!es.doorsClosed && es.floor === fl && ACCESSIBLE_FLOORS.includes(fl) && elevators[i].doorOpenAmt > 0.62) {
        if (inCab) return true;
        const opening = Math.min(0.62, elevators[i].doorOpenAmt * 0.8 - PLAYER_RADIUS);
        if (nx >= -2.1 && nx <= -1.15 && Math.abs(nz - ez) <= opening) return true;
      }
    }

    if (nx > -4.55 && nx < -1.24 && Math.abs(nz) < 3.8) return false;
    for (const b of walkBoxesByFloor[fl]) {
      if (nx >= b.minX && nx <= b.maxX && nz >= b.minZ && nz <= b.maxZ) return true;
    }
    for (const d of doorBridgesByFloor[fl]) {
      if (nx >= d.minX && nx <= d.maxX && nz >= d.minZ && nz <= d.maxZ) {
        if (!d.doorId) return true;
        const rd = roomDoors[d.doorId];
        if (rd && !rd.locked) return true;
      }
    }
    return false;
  }

  function distToSegment2D(px, pz, ax, az, bx, bz) {
    const abx = bx - ax, abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq)) : 0;
    return Math.hypot(px - (ax + t * abx), pz - (az + t * abz));
  }

  function segIntersect2D(ax, az, bx, bz, cx, cz, dx, dz, solid = false) {
    const rX = bx - ax, rZ = bz - az;
    const sX = dx - cx, sZ = dz - cz;
    const denom = rX * sZ - rZ * sX;
    if (Math.abs(denom) < 1e-6) return false;
    const qpx = cx - ax, qpz = cz - az;
    const t = (qpx * sZ - qpz * sX) / denom;
    const u = (qpx * rZ - qpz * rX) / denom;
    if (solid) return t > 0 && t <= 1 && u >= 0 && u <= 1;
    return t > 0.03 && t < 0.94 && u >= 0.0 && u <= 1.0;
  }

  function hasLineOfSight(floor, x1, z1, x2, z2, ignore = null) {
    const flWalls = _wallsByFloor[floor];
    if (flWalls) {
      for (let i = 0; i < flWalls.length; i++) {
        const w = flWalls[i];
        if (segIntersect2D(x1, z1, x2, z2, w.x1, w.z1, w.x2, w.z2)) return false;
      }
    }
    const flDoors = _doorsByFloor[floor];
    if (flDoors) {
      for (let i = 0; i < flDoors.length; i++) {
        const rd = flDoors[i];
        if (rd === ignore) continue;
        const a = rd.openAngle - (rd.rotated ? Math.PI / 2 : 0);
        if (segIntersect2D(x1, z1, x2, z2, rd.pivotX, rd.pivotZ,
          rd.pivotX + rd.leafW * Math.cos(a), rd.pivotZ - rd.leafW * Math.sin(a))) return false;
      }
    }
    return true;
  }

  function getLookDot(h, tx, ty, tz) {
    const cp = Math.cos(camState.pitch || 0);
    const fx = -Math.sin(camState.yaw) * cp;
    const fy = Math.sin(camState.pitch || 0);
    const fz = -Math.cos(camState.yaw) * cp;
    const ox = camera ? camera.position.x : h.x3d;
    const oy = camera ? camera.position.y : (h.y3d + 1.62);
    const oz = camera ? camera.position.z : h.z3d;
    const vx = tx - ox, vy = ty - oy, vz = tz - oz;
    const len = Math.hypot(vx, vy, vz) || 1;
    return (vx * fx + vy * fy + vz * fz) / len;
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


  // ============================================================================
  // SYSTEM ANIMACJI PIERWSZOOSOBOWYCH (FPP RĘCE + REKWIZYTY)
  // depthTest: false, renderOrder: 50 -> ręce nigdy nie wchodzą w drzwi ani ściany!
  // Kiedy brak aktywnej animacji: fppRig.visible = false (0 dodatkowych draw calli!).
  // ============================================================================
  let fppScene = null;
  let fppRig = null;
  let fppL = null, fppR = null, fppSleeveL = null, fppSleeveR = null;
  const _fppAnchorL = new THREE.Vector3(-0.34, -0.44, 0.22);
  const _fppAnchorR = new THREE.Vector3(0.34, -0.44, 0.22);
  const _fppCuff = new THREE.Vector3();
  const _fppDir = new THREE.Vector3();
  const _fppZAxis = new THREE.Vector3(0, 0, 1);
  let fppProps = {};
  let fppSleeveMat = null, fppSkinMat = null, fppLastHeroId = null;

  function _fppMesh(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.frustumCulled = false;
    parent.add(m);
    return m;
  }

  function _fppMat(opts) {
    return new THREE.MeshLambertMaterial(opts);
  }

  function _fppBasic(opts) {
    return new THREE.MeshBasicMaterial(opts);
  }

  function buildFPPRig() {
    fppRig = new THREE.Group();
    fppRig.visible = false;
    fppRig.renderOrder = 50;

    fppSleeveMat = _fppMat({ color: 0x3b82f6 });
    fppSkinMat = _fppMat({ color: 0xfbd3b6 });
    const cuffMat = _fppMat({ color: 0xf1f5f9 });
    const darkMat = _fppMat({ color: 0x1e293b });
    const whiteMat = _fppMat({ color: 0xf8fafc });
    const yellowMat = _fppMat({ color: 0xfacc15 });
    const blueMat = _fppMat({ color: 0x0ea5e9 });
    const greenMat = _fppMat({ color: 0x10b981 });
    const redMat = _fppMat({ color: 0xdc2626 });
    const brassMat = _fppMat({ color: 0xd4af37 });
    const coffeeMat = _fppBasic({ color: 0x3f2008 });
    const waterMat = _fppBasic({ color: 0x38bdf8, transparent: true, opacity: 0.78 });

    function makeArm(side) {
      const arm = new THREE.Group();
      // Mankiet przy nadgarstku (sam rękaw biegnie jako ciągły segment aż ZA kamerę do barku — nigdy nie widać uciętego końca!)
      _fppMesh(arm, new THREE.CylinderGeometry(0.039, 0.041, 0.036, 12), cuffMat, 0, -0.01, 0.008, Math.PI / 2, 0, 0);
      // Zegarek na lewym nadgarstku (widoczny przy check_watch!)
      if (side === -1) {
        _fppMesh(arm, new THREE.BoxGeometry(0.056, 0.016, 0.028), darkMat, 0, 0.024, -0.012);
        _fppMesh(arm, new THREE.BoxGeometry(0.032, 0.004, 0.022), _fppBasic({ color: 0xf8fafc }), 0, 0.033, -0.012);
      }
      // Dłoń + palce + kciuk
      const hand = new THREE.Group();
      hand.position.set(0, -0.005, -0.058);
      _fppMesh(hand, new THREE.BoxGeometry(0.07, 0.026, 0.078), fppSkinMat, 0, 0, 0);
      _fppMesh(hand, new THREE.BoxGeometry(0.066, 0.021, 0.05), fppSkinMat, 0, -0.012, -0.055, 0.36, 0, 0);
      _fppMesh(hand, new THREE.BoxGeometry(0.02, 0.02, 0.046), fppSkinMat, -side * 0.04, 0.002, -0.014, 0, -side * 0.45, 0);
      arm.add(hand);
      return arm;
    }

    function makeSleeve() {
      // Ciągły rękaw łączący nadgarstek z barkiem ZA soczewką kamery (w lokalnej przestrzeni fppRig!)
      const g = new THREE.Group();
      const cylGeo = new THREE.CylinderGeometry(0.039, 0.072, 1.0, 14, 1, true);
      cylGeo.rotateX(Math.PI / 2); // +Y -> +Z: węższy koniec (0.039) na +0.5 (nadgarstek), szerszy (0.072) na -0.5 (bark za kamerą)
      const mesh = new THREE.Mesh(cylGeo, fppSleeveMat);
      mesh.renderOrder = 50;
      mesh.frustumCulled = false;
      g.add(mesh);
      // Gładki kołnierzyk wsuwany pod mankiet (żeby nie było szczeliny przy skręcie dłoni)
      const cuffJoin = new THREE.Mesh(new THREE.SphereGeometry(0.0395, 12, 8), fppSleeveMat);
      cuffJoin.position.z = 0.495;
      cuffJoin.scale.set(1, 1, 0.42);
      cuffJoin.renderOrder = 50;
      cuffJoin.frustumCulled = false;
      g.add(cuffJoin);
      g.visible = false;
      return g;
    }

    fppL = makeArm(-1);
    fppR = makeArm(1);
    fppSleeveL = makeSleeve();
    fppSleeveR = makeSleeve();
    fppRig.add(fppL, fppR, fppSleeveL, fppSleeveR);

    // 1. Kartridż toneru (wymiana tonera w drukarce)
    const toner = new THREE.Group();
    _fppMesh(toner, new THREE.CylinderGeometry(0.038, 0.038, 0.28, 10), darkMat, 0, 0, 0, 0, 0, Math.PI / 2);
    _fppMesh(toner, new THREE.BoxGeometry(0.04, 0.018, 0.06), yellowMat, 0.12, 0.022, -0.028);
    _fppMesh(toner, new THREE.CylinderGeometry(0.016, 0.016, 0.29, 8), cuffMat, 0, -0.028, 0.01, 0, 0, Math.PI / 2);
    toner.visible = false;
    fppRig.add(toner);

    // 2. Ryza papieru A4 POLSPEED (dokładanie papieru do MFP / plotera)
    const paperReam = new THREE.Group();
    const reamTex = window.WorldAssets && window.WorldAssets.initShared ? window.WorldAssets.initShared().TEX.paperReam : null;
    const reamMat = reamTex ? _fppMat({ map: reamTex }) : blueMat;
    _fppMesh(paperReam, new THREE.BoxGeometry(0.21, 0.062, 0.26), whiteMat, 0, 0, 0);
    _fppMesh(paperReam, new THREE.BoxGeometry(0.214, 0.046, 0.14), reamMat, 0, 0.002, 0.05);
    paperReam.visible = false;
    fppRig.add(paperReam);

    // 3. Pojedynczy arkusz A4 / etykieta (skaner, niszczarka, zebra)
    const sheet = new THREE.Group();
    _fppMesh(sheet, new THREE.BoxGeometry(0.18, 0.004, 0.24), whiteMat, 0, 0, 0);
    _fppMesh(sheet, new THREE.BoxGeometry(0.12, 0.005, 0.014), blueMat, -0.01, 0.003, -0.07);
    _fppMesh(sheet, new THREE.BoxGeometry(0.14, 0.005, 0.008), darkMat, 0, 0.003, -0.03);
    _fppMesh(sheet, new THREE.BoxGeometry(0.13, 0.005, 0.008), darkMat, -0.005, 0.003, 0.0);
    sheet.visible = false;
    fppRig.add(sheet);

    // 4. Pudełko z obiadem (mikrofalówka)
    const mealBox = new THREE.Group();
    _fppMesh(mealBox, new THREE.BoxGeometry(0.16, 0.058, 0.12), greenMat, 0, 0, 0);
    _fppMesh(mealBox, new THREE.BoxGeometry(0.164, 0.012, 0.124), cuffMat, 0, 0.031, 0);
    mealBox.visible = false;
    fppRig.add(mealBox);

    // 5. Kubek wody (dystrybutor 19L)
    const waterCup = new THREE.Group();
    _fppMesh(waterCup, new THREE.CylinderGeometry(0.036, 0.025, 0.088, 10), whiteMat, 0, 0, 0);
    _fppMesh(waterCup, new THREE.CircleGeometry(0.032, 10), waterMat, 0, 0.038, 0, -Math.PI / 2, 0, 0);
    waterCup.visible = false;
    fppRig.add(waterCup);

    // 6. Kubek kawy IT (ekspres w Bazie 501)
    const coffeeMug = new THREE.Group();
    _fppMesh(coffeeMug, new THREE.CylinderGeometry(0.04, 0.036, 0.095, 16, 1, true), whiteMat, 0, 0, 0);
    _fppMesh(coffeeMug, new THREE.BoxGeometry(0.06, 0.03, 0.006), blueMat, 0, 0.0, -0.038);
    _fppMesh(coffeeMug, new THREE.TorusGeometry(0.022, 0.006, 6, 10), whiteMat, 0.044, 0, 0);
    _fppMesh(coffeeMug, new THREE.CircleGeometry(0.036, 16), whiteMat, 0, -0.046, 0, -Math.PI / 2);
    coffeeMug.userData.fillIndex = coffeeMug.children.length;
    _fppMesh(coffeeMug, new THREE.CircleGeometry(0.035, 10), coffeeMat, 0, 0.042, 0, -Math.PI / 2, 0, 0);
    const pour = _fppMesh(coffeeMug, new THREE.CylinderGeometry(0.004, 0.003, 0.045, 8), coffeeMat, 0, 0.03, 0.052);
    pour.rotation.x = -0.75;
    pour.visible = false;
    coffeeMug.visible = false;
    fppRig.add(coffeeMug);

    // 7. Konewka (podlewanie roślin)
    const wateringCan = new THREE.Group();
    _fppMesh(wateringCan, new THREE.CylinderGeometry(0.048, 0.055, 0.12, 10), greenMat, 0, 0, 0);
    _fppMesh(wateringCan, new THREE.CylinderGeometry(0.01, 0.018, 0.12, 8), greenMat, 0, 0.03, -0.085, -0.85, 0, 0);
    _fppMesh(wateringCan, new THREE.CylinderGeometry(0.018, 0.012, 0.025, 8), waterMat, 0, 0.075, -0.125, -0.85, 0, 0);
    wateringCan.visible = false;
    fppRig.add(wateringCan);

    // 8. Zgnieciona kulka papieru (kosz)
    const paperBall = new THREE.Group();
    _fppMesh(paperBall, new THREE.OctahedronGeometry(0.034, 1), whiteMat, 0, 0, 0);
    paperBall.visible = false;
    fppRig.add(paperBall);

    // 9. Gąbka magnetyczna (tablica suchościeralna)
    const eraser = new THREE.Group();
    _fppMesh(eraser, new THREE.BoxGeometry(0.095, 0.032, 0.048), blueMat, 0, 0, 0);
    _fppMesh(eraser, new THREE.BoxGeometry(0.095, 0.012, 0.048), darkMat, 0, -0.02, 0);
    eraser.visible = false;
    fppRig.add(eraser);

    // 10. Podręczna gaśnica ABC (kontrola BHP)
    const miniExt = new THREE.Group();
    _fppMesh(miniExt, new THREE.CylinderGeometry(0.045, 0.045, 0.2, 10), redMat, 0, 0, 0);
    _fppMesh(miniExt, new THREE.SphereGeometry(0.045, 8, 6), redMat, 0, 0.1, 0);
    _fppMesh(miniExt, new THREE.CylinderGeometry(0.014, 0.016, 0.035, 8), brassMat, 0, 0.14, 0);
    _fppMesh(miniExt, new THREE.CircleGeometry(0.012, 8), _fppBasic({ color: 0x22c55e }), 0, 0.14, 0.022);
    miniExt.visible = false;
    fppRig.add(miniExt);

    fppProps = { toner, paperReam, sheet, mealBox, waterCup, coffeeMug, wateringCan, paperBall, eraser, miniExt };
    fppScene = new THREE.Scene();
    fppScene.add(new THREE.AmbientLight(0xf1f5f9, 0.78));
    const fppKey = new THREE.DirectionalLight(0xfffbeb, 0.65);
    fppKey.position.set(1.5, 2.8, 2.2);
    fppScene.add(fppKey);
    fppScene.add(fppRig);
  }

  function _hideFppProps() {
    for (const k in fppProps) fppProps[k].visible = false;
  }

  function _setArmPose(arm, x, y, z, rx, ry, rz) {
    arm.visible = true;
    arm.position.set(x, y, z);
    arm.rotation.set(rx, ry, rz);
    const isL = arm === fppL;
    const sleeve = isL ? fppSleeveL : fppSleeveR;
    if (sleeve) {
      const anchor = isL ? _fppAnchorL : _fppAnchorR;
      // Dokładna pozycja mankietu w lokalnej przestrzeni fppRig (działa przy każdym obrocie kamery!)
      _fppCuff.set(0, -0.01, 0.018).applyEuler(arm.rotation).add(arm.position);
      _fppDir.subVectors(_fppCuff, anchor);
      const len = Math.max(0.2, _fppDir.length());
      _fppDir.multiplyScalar(1 / len);
      sleeve.visible = true;
      sleeve.position.set((anchor.x + _fppCuff.x) * 0.5, (anchor.y + _fppCuff.y) * 0.5, (anchor.z + _fppCuff.z) * 0.5);
      sleeve.scale.set(1, 1, len);
      sleeve.quaternion.setFromUnitVectors(_fppZAxis, _fppDir);
    }
  }

  function updateFPPView(activeHero, timeSec, mirekSwagCam, taskCamActive) {
    if (!fppRig) return;
    const ia = activeHero && activeHero.interactAnim;
    const isShoving = !!(camState.shoveTimer > 0 && (!ia || ia.timer <= 0));
    const show = !!(((ia && ia.timer > 0) || activeHero?.heldItem || isShoving) && !mirekSwagCam && !taskCamActive && !camState.switching);
    fppRig.visible = show;
    if (!show) return;

    if (fppLastHeroId !== activeHero.id) {
      fppLastHeroId = activeHero.id;
      fppSleeveMat.color.set(activeHero.shirt || "#3b82f6");
      fppSkinMat.color.set(activeHero.skin || "#fbd3b6");
    }

    _hideFppProps();
    fppL.visible = false;
    fppR.visible = false;
    if (fppSleeveL) fppSleeveL.visible = false;
    if (fppSleeveR) fppSleeveR.visible = false;

    if (activeHero.heldItem && (!ia || ia.timer <= 0)) {
      const cup = activeHero.heldItem === "cup";
      const prop = cup ? fppProps.coffeeMug : fppProps.paperBall;
      if (cup) {
        prop.children[prop.userData.fillIndex].visible = false;
        prop.children[prop.userData.fillIndex + 1].visible = false;
      }
      prop.visible = true;
      prop.position.set(0.13,-0.21,-0.39);
      prop.rotation.set(0,0,0);
      _setArmPose(fppR,0.17,-0.23,-0.35,0.18,-0.12,0);
      return;
    }
    if (isShoving) {
      const sp = Math.max(0, Math.min(1, 1 - camState.shoveTimer / Math.max(0.1, camState.shoveMax || 0.52)));
      // Szybkie wysunięcie ręki, krótkie pchnięcie w bok i miękki powrót
      const reach = sp < 0.32 ? Math.sin((sp / 0.32) * Math.PI * 0.5) : Math.cos(((sp - 0.32) / 0.68) * Math.PI * 0.5);
      const sweep = Math.sin(Math.min(1, Math.max(0, (sp - 0.14) / 0.72)) * Math.PI);
      const s = camState.shoveSide >= 0 ? 1 : -1;
      const mainArm = s >= 0 ? fppR : fppL;
      const offArm = s >= 0 ? fppL : fppR;
      _setArmPose(
        mainArm,
        s * (0.20 - reach * 0.08 + sweep * 0.14),
        -0.34 + reach * 0.19 - Math.max(0, sp - 0.6) * 0.08,
        -0.24 - reach * 0.30,
        0.22 + reach * 0.32,
        -s * (0.10 + sweep * 0.18),
        -s * (0.12 + sweep * 0.18)
      );
      _setArmPose(
        offArm,
        -s * (0.25 + reach * 0.03),
        -0.35 + reach * 0.07,
        -0.26 - reach * 0.07,
        0.10,
        s * 0.08,
        s * 0.10
      );
      return;
    }

    const p = Math.max(0, Math.min(1, 1 - ia.timer / Math.max(0.1, ia.maxTimer)));
    const env = Math.sin(p * Math.PI);
    const wave = Math.sin(p * Math.PI * 2);
    const t = ia.type;

    if (t === "door_open" || t === "door_pull") {
      // Prawa ręka sięga do klamki, przekręca ją w dół i ciągnie do siebie
      const pull = Math.sin(p * Math.PI);
      const twist = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) * 0.45 : 0;
      _setArmPose(fppR, 0.08 - pull * 0.03, -0.2 + env * 0.19, -0.36 - Math.sin(Math.min(1, p * 2) * Math.PI * 0.5) * 0.22 + Math.max(0, p - 0.38) * 0.26, 0.12 - twist * 0.22, 0.04, -twist);
    } else if (t === "door_close") {
      // Prawa ręka pcha drzwi płynnie do przodu aż się domkną
      const push = Math.sin(Math.min(1, p * 1.1) * Math.PI);
      _setArmPose(fppR, 0.08, -0.2 + env * 0.19, -0.28 - push * 0.34, 0.18, 0.04, -0.08);
    } else if (t === "door_locked") {
      // Szarpnięcie zablokowanej klamki (3 szybkie wstrząsy)
      const shk = Math.sin(p * Math.PI * 6) * 0.04;
      _setArmPose(fppR, 0.07 + shk, -0.16 + env * 0.17, -0.52, 0.08, 0.04, -0.32 + shk * 6);
    } else if (t === "double_open") {
      // Obie ręce chwytają uchwyty szafy/komody i otwierają na boki
      const out = Math.max(0, Math.min(1, (p - 0.2) * 1.4));
      _setArmPose(fppL, -0.1 - out * 0.22, -0.16 + env * 0.14, -0.46 + out * 0.16, 0.12, -out * 0.35, 0.15);
      _setArmPose(fppR, 0.1 + out * 0.22, -0.16 + env * 0.14, -0.46 + out * 0.16, 0.12, out * 0.35, -0.15);
    } else if (t === "double_close") {
      const inn = Math.max(0, Math.min(1, (p - 0.15) * 1.4));
      _setArmPose(fppL, -0.32 + inn * 0.2, -0.16 + env * 0.14, -0.3 - inn * 0.18, 0.16, -0.35 + inn * 0.35, 0.1);
      _setArmPose(fppR, 0.32 - inn * 0.2, -0.16 + env * 0.14, -0.3 - inn * 0.18, 0.16, 0.35 - inn * 0.35, -0.1);
    } else if (t === "slide_open" || t === "slide_close") {
      const dir = t === "slide_open" ? -1 : 1;
      const slide = (p - 0.5) * 0.28 * dir;
      _setArmPose(fppR, 0.16 + slide, -0.24 + env * 0.16, -0.44, 0.08, -slide * 0.5, 0.0);
    } else if (t === "drawer_open" || t === "drawer_pull") {
      const pull = Math.sin(p * Math.PI);
      _setArmPose(fppL, -0.14, -0.2 + env * 0.15, -0.5 + pull * 0.24, -0.12, 0, 0.08);
      _setArmPose(fppR, 0.14, -0.2 + env * 0.15, -0.5 + pull * 0.24, -0.12, 0, -0.08);
    } else if (t === "drawer_close") {
      const push = Math.sin(p * Math.PI);
      _setArmPose(fppL, -0.14, -0.2 + env * 0.14, -0.28 - push * 0.24, 0.05, 0, 0.08);
      _setArmPose(fppR, 0.14, -0.2 + env * 0.14, -0.28 - push * 0.24, 0.05, 0, -0.08);
    } else if (t === "rack_slide_open" || t === "rack_slide_close") {
      const dir = t === "rack_slide_open" ? 1 : -1;
      const pull = Math.sin(p * Math.PI);
      const hy = -0.16 + env * 0.14;
      const hz = t === "rack_slide_open" ? (-0.54 + pull * 0.24) : (-0.3 - pull * 0.24);
      _setArmPose(fppL, -0.175, hy, hz, 0.08 * dir, 0.12, 0.14);
      _setArmPose(fppR, 0.175, hy, hz, 0.08 * dir, -0.12, -0.14);
    } else if (t === "box_lift" || t === "box_put") {
      const h = t === "box_lift" ? env * 0.18 : (1 - env * 0.1) * 0.1;
      _setArmPose(fppL, -0.18, -0.22 + h, -0.48, 0.06, 0.12, 0.12);
      _setArmPose(fppR, 0.18, -0.22 + h, -0.48, 0.06, -0.12, -0.12);
    } else if (t === "box_lid_open" || t === "box_lid_close") {
      const dir = t === "box_lid_open" ? 1 : -1;
      _setArmPose(fppL, -0.18, -0.18 + env * 0.16 * dir, -0.46 + wave * 0.05, 0.25 * dir, 0.08, 0.15);
      _setArmPose(fppR, 0.18, -0.18 + env * 0.16 * dir, -0.46 + wave * 0.05, 0.25 * dir, -0.08, -0.15);
    } else if (t === "push_cart") {
      const push = Math.sin(p * Math.PI);
      _setArmPose(fppL, -0.2, -0.3 + env * 0.1, -0.34 - push * 0.2, 0.04, 0, 0.08);
      _setArmPose(fppR, 0.2, -0.3 + env * 0.1, -0.34 - push * 0.2, 0.04, 0, -0.08);
    } else if (t === "swap_toner") {
      // Potrząśnięcie czarnym tonerem i wsunięcie do drukarki!
      const shk = p < 0.5 ? Math.sin(p * Math.PI * 10) * 0.04 : 0;
      const ins = p >= 0.5 ? (p - 0.5) * 0.34 : 0;
      const py = -0.14 + env * 0.12 + shk * 0.5;
      const pz = -0.42 - ins;
      _setArmPose(fppL, -0.175, py, pz + 0.05, 0.08, 0.15, 0.12);
      _setArmPose(fppR, 0.175, py, pz + 0.05, 0.08, -0.15, -0.12);
      fppProps.toner.visible = true;
      fppProps.toner.position.set(0, py + 0.01, pz - 0.06);
      fppProps.toner.rotation.set(0, 0, shk * 3.5);
    } else if (t === "swap_paper") {
      // Włożenie ryzy papieru POLSPEED A4 obiema rękami do szuflady!
      const push = p > 0.3 ? Math.sin(((p - 0.3) / 0.7) * Math.PI) * 0.18 : 0;
      const py = -0.18 + env * 0.14;
      const pz = -0.42 - push;
      _setArmPose(fppL, -0.15, py, pz + 0.04, 0.15, 0.1, 0.1);
      _setArmPose(fppR, 0.15, py, pz + 0.04, 0.15, -0.1, -0.1);
      fppProps.paperReam.visible = true;
      fppProps.paperReam.position.set(0, py + 0.015, pz - 0.1);
      fppProps.paperReam.rotation.set(0.18, 0, 0);
    } else if (t === "swap_label" || t === "scan_doc" || t === "shred") {
      // Arkusz A4 / etykieta -> położenie na skanerze lub wsunięcie do niszczarki!
      const dip = t === "shred" ? p * 0.18 : Math.sin(p * Math.PI) * 0.08;
      const py = -0.2 + env * 0.12 - dip;
      const pz = -0.4 - (t === "scan_doc" ? env * 0.12 : 0.02);
      _setArmPose(fppR, 0.14, py, pz + 0.04, t === "shred" ? -0.4 : 0.12, -0.08, -0.1);
      if (t === "scan_doc") _setArmPose(fppL, -0.2, -0.14 + Math.sin(p * Math.PI) * 0.18, -0.46, 0.32, 0.12, 0.12);
      fppProps.sheet.visible = true;
      fppProps.sheet.position.set(0.02, py + 0.01, pz - 0.11);
      fppProps.sheet.rotation.set(t === "shred" ? 1.25 : 0.08, 0, 0);
    } else if (t === "laptop_open" || t === "laptop_close") {
      const lift = t === "laptop_open" ? Math.sin(p * Math.PI * 0.85) * 0.2 : (1 - p) * 0.18;
      _setArmPose(fppR, 0.14, -0.28 + lift, -0.46, 0.28 - lift * 1.2, -0.05, -0.06);
      if (p > 0.55) _setArmPose(fppL, -0.12, -0.3 + Math.sin(p * 26) * 0.02, -0.44, 0.05, 0.06, 0.08);
    } else if (t === "press_btn" || t === "urinal_flush") {
      const push = Math.sin(p * Math.PI);
      _setArmPose(fppR, 0.16, -0.24 + env * 0.17, -0.3 - push * 0.22, 0.2, 0.04, -0.06);
    } else if (t === "microwave_heat") {
      // Otwórz drzwiczki (L), włóż zielone pudełko (R), naciśnij START!
      fppProps.mealBox.scale.setScalar(1);
      const openL = p < 0.7 ? env : 0;
      _setArmPose(fppL, -0.22 - openL * 0.12, -0.22 + openL * 0.1, -0.44 + openL * 0.1, 0.1, -0.25, 0.15);
      _setArmPose(fppR, 0.14, -0.26 + env * 0.12, -0.36 - Math.sin(Math.min(1, p * 1.3) * Math.PI) * 0.16, 0.12, -0.08, -0.08);
      if (p < 0.65) {
        fppProps.mealBox.visible = true;
        fppProps.mealBox.position.set(0.05, -0.24 + env * 0.12, -0.48 - p * 0.14);
        fppProps.mealBox.rotation.set(0.08, 0.1, 0);
      }
    } else if (t === "water_pour") {
      // Podlewanie rośliny konewką z przechyłem
      const tilt = env * 0.68;
      const sway = Math.sin(p * Math.PI * 3) * 0.05;
      _setArmPose(fppR, 0.18 + sway, -0.2 + env * 0.14, -0.38, -0.15 - tilt * 0.5, 0.0, -0.1);
      fppProps.wateringCan.visible = true;
      fppProps.wateringCan.position.set(0.11 + sway, -0.18 + env * 0.14, -0.5);
      fppProps.wateringCan.rotation.set(-tilt, 0, 0);
    } else if (t === "drink") {
      // Kubek zimnej wody -> podnosi do ust!
      const sip = Math.sin(p * Math.PI);
      _setArmPose(fppR, 0.16 - sip * 0.08, -0.28 + sip * 0.22, -0.34 + sip * 0.06, 0.25 + sip * 0.55, -0.12, -0.1);
      fppProps.waterCup.visible = true;
      fppProps.waterCup.position.set(0.13 - sip * 0.08, -0.245 + sip * 0.24, -0.415 + sip * 0.06);
      fppProps.waterCup.rotation.set(sip * 0.58, 0, 0);
    } else if (t === "drink_coffee") {
      // Gorący kubek Espresso IT -> do ust z lekkim przechyłem!
      const sip = Math.min(1, p / 0.27, Math.max(0, (0.72 - p) / 0.18));
      const drained = Math.max(0, Math.min(1, (p - 0.27) / 0.29));
      const mug = fppProps.coffeeMug;
      const fill = mug.children[mug.userData.fillIndex];
      mug.children[mug.userData.fillIndex + 1].visible = drained > 0 && drained < 1;
      fill.visible = drained < 1;
      fill.position.y = 0.042 - 0.082 * drained;
      mug.visible = true;
      mug.position.set(0.13 - sip * 0.115, -0.21 + sip * 0.115, -0.39 + sip * 0.165);
      mug.rotation.set(sip * 0.98, 0.08, 0);
      _setArmPose(fppR, mug.position.x + 0.044, mug.position.y - 0.035, mug.position.z + 0.04, 0.2 + sip * 0.8, -0.25, -0.08);
    } else if (t === "microwave_take") {
      const reach = Math.max(0, 1 - p / 0.18);
      const bite = p < 0.18 || p > 0.70 ? 0 : Math.pow(Math.sin((p - 0.18) / 0.52 * Math.PI * 2), 2);
      _setArmPose(fppR, 0.13-bite*0.08, -0.24+bite*0.15, -0.34-reach*0.18+bite*0.12, 0.15+bite*0.55, -0.08, 0);
      if (p < 0.70) {
        fppProps.mealBox.visible = true;
        fppProps.mealBox.position.set(0.08-bite*0.07,-0.22+bite*0.14,-0.40-reach*0.18+bite*0.16);
        fppProps.mealBox.scale.setScalar(1 - Math.max(0,p-0.18)*0.9);
      } else {
        fppProps.paperBall.visible = true;
        fppProps.paperBall.position.copy(fppR.position);
      }
    } else if (t === "wash_hands" || t === "dry_hands") {
      // Obie dłonie pocierają się nad umywalką / pod strumieniem suszarki!
      const rub = Math.sin(p * Math.PI * (t === "dry_hands" ? 10 : 8)) * 0.045;
      _setArmPose(fppL, -0.085 + rub * 0.4, -0.18 + env * 0.14 + rub * 0.3, -0.44 - rub * 0.6, 0.08, -0.35, 0.25);
      _setArmPose(fppR, 0.085 - rub * 0.4, -0.18 + env * 0.14 - rub * 0.3, -0.44 + rub * 0.6, 0.08, 0.35, -0.25);
    } else if (t === "throw_item") {
      const windup = p < 0.45 ? Math.sin(Math.PI * p / 0.45) : 0;
      const reach = p < 0.22 ? 0 : p < 0.48 ? 1 - Math.cos((p - 0.22) / 0.26 * Math.PI / 2)
        : Math.cos((p - 0.48) / 0.52 * Math.PI / 2);
      _setArmPose(fppR, 0.17 + windup * 0.09 - reach * 0.12, -0.23 + windup * 0.10 + reach * 0.14 - p ** 4 * 0.24,
        -0.35 + windup * 0.08 - reach * 0.22, 0.18 + 0.42 * reach, -0.12, -0.16 * windup);
      if (activeHero.heldItem) {
        const prop = activeHero.heldItem === "paper" ? fppProps.paperBall : fppProps.coffeeMug;
        prop.visible = true;
        prop.position.copy(fppR.position);
        prop.position.x -= 0.04;
        prop.position.z -= 0.04;
        prop.rotation.x = 0.25 * windup - 0.28 * reach;
      }
    } else if (t === "toss_trash") {
      // Rzut kulką papieru do kosza!
      const flick = Math.sin(p * Math.PI);
      _setArmPose(fppR, 0.18, -0.28 + flick * 0.18, -0.32 - flick * 0.18, 0.45 * flick, -0.05, -0.08);
      if (p < 0.38) {
        fppProps.paperBall.visible = true;
        fppProps.paperBall.position.set(0.14, -0.24 + flick * 0.2, -0.42);
        fppProps.paperBall.rotation.set(p * 12, p * 9, 0);
      }
    } else if (t === "wipe_board") {
      // Ścieranie tablicy szerokimi ruchami w lewo i prawo!
      const sx = Math.sin(p * Math.PI * 5) * 0.18;
      const sy = Math.cos(p * Math.PI * 3) * 0.05;
      _setArmPose(fppR, 0.1 + sx, -0.14 + sy, -0.46, 0.25, 0, -sx * 0.8);
      fppProps.eraser.visible = true;
      fppProps.eraser.position.set(0.08 + sx, -0.11 + sy, -0.54);
      fppProps.eraser.rotation.set(0.25, 0, -sx * 0.6);
    } else if (t === "fire_check") {
      // Uniesienie i sprawdzenie manometru podręcznej gaśnicy ABC
      const tilt = Math.sin(p * Math.PI * 2) * 0.16;
      const py = -0.26 + env * 0.16;
      _setArmPose(fppL, -0.13, py, -0.42, 0.12, 0.15, 0.15);
      _setArmPose(fppR, 0.13, py, -0.42, 0.12, -0.15, -0.15);
      fppProps.miniExt.visible = true;
      fppProps.miniExt.position.set(0, py - 0.02, -0.48);
      fppProps.miniExt.rotation.set(0.1, 0, tilt);
    } else if (t === "spin_flick") {
      // Szybki ruch nadgarstkiem w bok (zakręcenie wieszakiem / fotelem)
      const sw = Math.sin(p * Math.PI) * 0.26;
      _setArmPose(fppR, 0.26 - sw, -0.24 + env * 0.12, -0.42, 0.05, 0.45 - p * 0.9, -0.15);
    } else if (t === "check_watch") {
      // Lewa ręka z zegarkiem wędruje przed oczy
      const lift = Math.sin(p * Math.PI);
      _setArmPose(fppL, -0.18 + lift * 0.12, -0.3 + lift * 0.19, -0.36, -0.25 + lift * 0.1, -0.65 * lift, -0.42 * lift);
    } else if (t === "talk_wave") {
      // Przyjazne machnięcie dłonią na powitanie kolegi / Kingi!
      const wv = Math.sin(p * Math.PI * 5) * 0.28;
      _setArmPose(fppR, 0.22, -0.22 + env * 0.22, -0.38, 0.65, -0.18, wv);
    } else {
      // look_art / domyślny spokojny gest (gładzenie brody / kiwnięcie)
      _setArmPose(fppR, 0.16, -0.3 + env * 0.16, -0.34, 0.35, -0.22, 0.1);
    }
  }


  // Fizyczne podejście gracza i płynne wycelowanie kamery w uchwyt / klamkę / urządzenie (zero łapania powietrza!)
  let fppApproach = { active: false, heroId: null, timer: 0, targetX: 0, targetZ: 0, targetYaw: 0, targetPitch: 0, hasPos: false };

  function _wrapAngleDiff(target, cur) {
    let d = target - cur;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function startPointApproach(hero, tx, ty, tz, standDist = 0.72, forceSideX = null, forceSideZ = null) {
    if (!hero || !camera) return;
    let dx = hero.x3d - tx;
    let dz = hero.z3d - tz;
    let dist = Math.hypot(dx, dz) || 1;
    let ux = dx / dist, uz = dz / dist;
    if (forceSideX !== null && forceSideZ !== null) {
      ux = forceSideX; uz = forceSideZ;
    }

    // Wylicz bezpieczny punkt stania w zasięgu ramienia (nie wchodzimy w ściany ani biurka!)
    let hasPos = false;
    let destX = hero.x3d, destZ = hero.z3d;
    const hitCol = (px, pz) => furnColsByFloor[hero.floor] ? furnColsByFloor[hero.floor].some((c) => px >= c.minX && px <= c.maxX && pz >= c.minZ && pz <= c.maxZ) : false;
    if (forceSideX !== null || dist > standDist + 0.06) {
      for (const sd of [standDist, standDist + 0.12, standDist + 0.24, standDist + 0.36, standDist + 0.48]) {
        const cx = tx + ux * sd;
        const cz = tz + uz * sd;
        if (canStandAt(cx, cz, hero, lastActiveState) && !hitCol(cx, cz)) {
          destX = cx; destZ = cz; hasPos = true; break;
        }
      }
    }

    const eyeH = hero.id === "maciek2" ? 1.88 : 1.62;
    const aimX = tx - (hasPos ? destX : hero.x3d);
    const aimZ = tz - (hasPos ? destZ : hero.z3d);
    const aimH = Math.max(0.18, Math.hypot(aimX, aimZ));
    const targetYaw = Math.atan2(-aimX, -aimZ);
    const rawPitch = Math.atan2(ty - (hero.y3d + eyeH), aimH);
    const targetPitch = Math.max(-0.62, Math.min(0.45, rawPitch));

    fppApproach = {
      active: true,
      heroId: hero.id,
      timer: 0.42,
      targetX: destX,
      targetZ: destZ,
      targetYaw,
      targetPitch,
      hasPos
    };
  }

  function startInteractApproach(hero, obj) {
    if (!hero || !obj) return;
    // Bierne podglądanie obrazów / zegara / choinki nie wymaga podchodzenia nosem w ścianę
    if (obj.kind === "artwork" || obj.kind === "clock" || obj.kind === "xmas_tree") return;
    const hMap = {
      cabinet_rodo: 1.06, credenza: 0.68, vitrine: 1.08, locker_bhp: 1.02,
      lateral_4: 0.68, map_a0: 0.62, pedestal: 0.48, rack: 1.06,
      banker_box: 0.42, euro_crate: 0.42, pallet: 0.65, cart: 0.82,
      printer_toner: 0.22, mfp_finisher: 0.95, zebra: 0.16, scanner: 0.16,
      shredder: 0.62, ups_tower: 0.58, laptop: 0.14, power_strip: 0.08,
      plant: 0.86, water_cooler: 0.96, microwave: 0.22, fridge: 0.72,
      bins: 0.72, whiteboard: 1.42, tv_conf: 1.38, fire_ext: 0.16,
      purifier: 0.72, coat_rack: 1.22, chair: 0.65, toilet: 1.02,
      sink: 0.94, hand_dryer: 0.05, urinal: 1.12,
      kitchen_sink: 1.0, kitchen_coffee: 0.22, kitchen_cab_door: 0.36
    };
    const dMap = {
      whiteboard: 0.88, tv_conf: 0.95, toilet: 0.95, rack: 0.76,
      pallet: 0.88, cart: 0.85, credenza: 0.76, map_a0: 0.85,
      cabinet_rodo: 0.76, sink: 0.78, fridge: 0.78, fire_ext: 0.66,
      mfp_finisher: 0.82, lateral_4: 0.76, locker_bhp: 0.74, vitrine: 0.76,
      kitchen_sink: 0.78, kitchen_coffee: 0.70, kitchen_cab_door: 0.86
    };
    const baseY = obj.floor * FLOOR_H + (obj.yOff || 0);
    let tx = obj.x, tz = obj.z;
    let ty = baseY + (hMap[obj.kind] !== undefined ? hMap[obj.kind] : 0.9);
    let fSx = null, fSz = null;
    if (obj.group) {
      const ry = obj.group.rotation.y || 0;
      fSx = Math.sin(ry);
      fSz = Math.cos(ry);
      // Użyj rzeczywistej pozycji animowanego elementu — dla zlewu kuchennego ZAWSZE kran (nie prawa szuflada!)
      const focusPart = obj.kind === "kitchen_sink"
        ? (obj.stateIdx === 2 ? (obj.anim && obj.anim.drawer) : (obj.anim && obj.anim.faucetHandle))
        : obj.kind === "kitchen_cab_door"
          ? null
          : (obj.anim && (obj.anim.slideBox || obj.anim.drawer || obj.anim.toner || obj.anim.tray || obj.anim.lid));
      if (focusPart && focusPart.getWorldPosition) {
        obj.group.updateMatrixWorld(true);
        focusPart.getWorldPosition(_v4);
        tx = _v4.x; ty = _v4.y; tz = _v4.z;
      }
    }
    const sd = dMap[obj.kind] !== undefined ? dMap[obj.kind] : 0.74;
    startPointApproach(hero, tx, ty, tz, sd, fSx, fSz);
  }

  function init(containerEl, data) {
    dataRef = data;
    container = containerEl;
    container.innerHTML = "";

    stallsByFloor.length = 0;
    architectureBoxes.clear();
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93c5fd);
    scene.fog = new THREE.FogExp2(0xbfdbfe, 0.002);

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 600;
    camera = new THREE.PerspectiveCamera(70, w / h, 0.1, 165);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
    container.appendChild(renderer.domElement);
    buildFPPRig();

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
    questDiamonds = [];
    goldArrows = {};
    roomDoors = {};
    repairFx = {};
    roomScreens = {};
    taskStations = {};
    npcList = [];
    prologueVisitors = [];
    seatRegistry = [];
    elevCallPanels = {};
    corridorWalkers = [];
    meetingGroups = [];
    lastMumbleTime = -10;
    subtitleState = { timer: 0, speaker: "", unit: "", text: "", color: "#38bdf8" };
    const dsInit = document.getElementById("dialogue-subtitle");
    if (dsInit) dsInit.classList.add("hidden");
    corridorLamps = [];
    hangingLamps = [];
    exteriorTrees = [];
    xmasBaubles = [];

    collectibles = [];
    outdoorColliders = [];
    wallRecords = [];
    walkBoxesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    doorBridgesByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    furnColsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    roomMetaByFloor = Array.from({ length: NUM_FLOORS }, () => []);

    _protectedObjs = new Set();
    archGroup = new THREE.Group();
    archGroup.name = "arch_all_floors";
    scene.add(archGroup);
    interiorGroups = Array.from({ length: NUM_FLOORS }, (_, i) => {
      const g = new THREE.Group(); g.name = `interior_${i}`; scene.add(g); return g;
    });

    if (window.WorldInteract) window.WorldInteract.reset();
    if (window.WorldAssets) window.WorldAssets.initShared();
    initMaterials();
    buildExteriorYard();
    buildParterFloor();
    for (let fl = 1; fl < NUM_FLOORS; fl++) buildUpperFloor(fl);
    buildElevatorCabs();
    spawnCorridorWalkers();
    buildCollectiblesAndCoffee3D();
    populateRichBuildingObjects();
    buildHeroes3D(data);
    refreshDoorSigns();

    _wallsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    for (let wi = 0; wi < wallRecords.length; wi++) {
      const wr = wallRecords[wi];
      if (_wallsByFloor[wr.floor]) _wallsByFloor[wr.floor].push(wr);
    }
    _doorIds = Object.keys(roomDoors);
    _doorsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
    for (let di = 0; di < _doorIds.length; di++) {
      const rd = roomDoors[_doorIds[di]];
      if (_doorsByFloor[rd.floor]) _doorsByFloor[rd.floor].push(rd);
    }
    _beaconIds = Object.keys(ticketBeacons);
    for (let qi = 0; qi < 10; qi++) {
      const qd = buildQuestDiamond(0xfbbf24, 0xfef9c3);
      qd.visible = false;
      protect(qd);
      scene.add(qd);
      questDiamonds.push(qd);
    }
    _arrowIds = Object.keys(goldArrows);
    _screenIds = Object.keys(roomScreens);
    _fxIds = Object.keys(repairFx);
    _xmasObjRef = window.WorldInteract ? window.WorldInteract.getAll().find((x) => x.id === "xmas_tree_104") : null;
    _domRefs = {
      ds: document.getElementById("dialogue-subtitle"),
      fb: document.getElementById("npc-focus-badge"),
      nfbName: document.getElementById("nfb-name"),
      nfbUnit: document.getElementById("nfb-unit"),
      nfbDot: document.getElementById("nfb-dot")
    };

    // Scalenie statycznej architektury (ściany/stropy/sufity/okna ZAWSZE widoczne!) + statycznych biurek per piętro
    let totB = 0, totA = 0;
    const ra = mergeStaticGroup(archGroup, _protectedObjs);
    totB += ra.before; totA += ra.after;
    for (let fl = 0; fl < NUM_FLOORS; fl++) {
      const ri = mergeStaticGroup(interiorGroups[fl], _protectedObjs);
      totB += ri.before; totA += ri.after;
    }
    if (typeof console !== "undefined" && console.info) {
      console.info(`[Opt] Architektura scalona: ${ra.before} -> ${ra.after}; łącznie: ${totB} -> ${totA} draw calli`);
    }
    scene.updateMatrixWorld(true);
    scene.matrixAutoUpdate = false;
    try { renderer.compile(scene, camera); } catch (_) {}

    if (!_eventsBound) {
      _eventsBound = true;
      window.addEventListener("resize", () => {
      if (!container || !renderer || !camera) return;
      const cw = container.clientWidth, ch = container.clientHeight;
      if (!cw || !ch) return;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      });
    }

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
    camState.prevFloor = lastActiveState && lastActiveState.heroes
      ? ((lastActiveState.heroes.find((h) => h.id === lastActiveState.selectedHeroId) || hero).floor)
      : hero.floor;
    camState.switching = true;
    camState.switchPhase = "up";
    camState.switchTimer = 0;
    camState.yaw = hero.rotY !== undefined ? Math.PI + hero.rotY : 0;
    camState.pitch = 0;
  }

  function showDialogueSubtitle(speaker, unit, text, color = "#38bdf8", duration = 4.2) {
    subtitleState = { timer: duration, speaker, unit: unit || "", text: text || "", color };
    const el = document.getElementById("dialogue-subtitle");
    if (!el) return;
    const sp = document.getElementById("ds-speaker");
    const un = document.getElementById("ds-unit");
    const tx = document.getElementById("ds-text");
    const dtEl = document.getElementById("ds-dot");
    if (sp) sp.textContent = speaker;
    if (un) un.textContent = unit ? `• ${unit}` : "";
    if (tx) tx.textContent = text;
    if (dtEl) { dtEl.style.background = color; dtEl.style.color = color; }
    el.classList.remove("hidden");
  }

  function showSpeech3D(heroId, text) {
    const heroDef = dataRef && dataRef.HEROES ? dataRef.HEROES.find((x) => x.id === heroId) : null;
    const name = heroDef ? heroDef.name : heroId;
    const color = heroDef ? heroDef.color : "#38bdf8";
    const role = heroDef ? (heroDef.role || "Dział IT — MZDW") : "Dział IT — MZDW";
    if (lastActiveState && lastActiveState.heroes) {
      const sel = lastActiveState.heroes.find((x) => x.id === lastActiveState.selectedHeroId);
      const sp = lastActiveState.heroes.find((x) => x.id === heroId);
      if (sel && sp && sp.id !== sel.id && (sp.floor !== sel.floor || Math.hypot(sp.x3d - sel.x3d, sp.z3d - sel.z3d) > 14)) {
        return;
      }
    }
    showDialogueSubtitle(name, role, text, color, 4.0);
  }

  function showNPCSpeech3D(npcRef, text) {
    if (!npcRef) return;
    showDialogueSubtitle(npcRef.name || "Pracownik", npcRef.unit || "Centrala MZDW", text, npcRef.badgeColor || "#38bdf8", 4.4);
  }

  // Kadry dialogowe nie zmieniają kierunku patrzenia ani pozycji gracza w FPP.
  function frameDialogue(state, player) {
    const focus = state.dialogueFocus;
    if (focus === "screen501" && player.floor === 5 && roomScreens.f5_baza) {
      const center = roomScreens.f5_baza.mesh.getWorldPosition(new THREE.Vector3());
      camera.position.copy(center).add(new THREE.Vector3(0.11, 0.06, -0.69));
      camera.lookAt(center.x, center.y - 0.075, center.z);
      return;
    }
    const hero = state.heroes.find(h => h.id === focus && h.floor === player.floor);
    const npc = !hero && npcList.find(n => n.name === focus && Math.abs(n.y - player.y3d) < 1.4);
    if (!hero && !npc) return;
    const x = hero ? hero.x3d : npc.curX, z = hero ? hero.z3d : npc.curZ;
    const seated = hero ? hero.isSitting : npc.isSeatedNPC || npc.isSeatedNow;
    const rig = hero ? heroMeshes[hero.id] : npc;
    const y = player.y3d + 1.62 * (rig.heightScale || 1) - (seated ? 0.34 : 0);
    const yaw = hero && hero !== player ? Math.atan2(player.x3d - x, player.z3d - z)
      : hero ? hero.rotY : npc.group.rotation.y;
    const others = state.heroes.filter(h => h !== hero && h !== player && h.floor === player.floor);
    const nearby = npcList.filter(n => n !== npc && Math.abs(n.y - player.y3d) < 1.4 && Math.hypot(n.curX-x, n.curZ-z) < 2);
    for (const distance of [1.32, 1, 0.75]) {
      for (const offset of [0.26, -0.32, 0.7, -0.7, 1.12, -1.12]) {
        const cx = x + Math.sin(yaw + offset) * distance;
        const cz = z + Math.cos(yaw + offset) * distance;
        if (!hasLineOfSight(player.floor, x, z, cx, cz)) continue;
        if (others.some(h => distToSegment2D(h.x3d, h.z3d, x, z, cx, cz) < 0.42)) continue;
        if (nearby.some(n => distToSegment2D(n.curX, n.curZ, x, z, cx, cz) < 0.38)) continue;
        camera.position.set(cx, y + 0.06, cz);
        camera.lookAt(x, y - 0.145 * distance, z);
        return;
      }
    }
  }

  function renderWorld() {
    for (const n of npcList) n.group.matrixWorldAutoUpdate = n.group.visible;
    for (const id in heroMeshes) {
      const group = heroMeshes[id].group;
      group.matrixWorldAutoUpdate = group.visible;
    }
    renderer.render(scene, camera);
  }

  const flyingPaper = [];
  function releasePaper(h, target) {
    const mesh = fppProps.paperBall.clone();
    const yaw = h.id === lastActiveState.selectedHeroId ? camState.yaw + Math.PI : h.rotY;
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    const origin = new THREE.Vector3(h.x3d + dx*0.40,h.y3d+1.35,h.z3d+dz*0.40);
    if (h.id === lastActiveState.selectedHeroId) origin.copy(camera.localToWorld(new THREE.Vector3(0.14,-0.08,-0.42)));
    const end = target || new THREE.Vector3(h.x3d+dx*3.8,h.y3d+0.035,h.z3d+dz*3.8);
    mesh.visible = true;
    mesh.position.copy(origin);
    scene.add(mesh);
    flyingPaper.push({mesh,origin,end,age:0,duration:target ? 0.44 : 0.95,linger:target ? 0 : 1.8});
  }
  function updatePaper(dt) {
    for (let i=flyingPaper.length-1;i>=0;i--) {
      const paper=flyingPaper[i];
      paper.age+=dt;
      const t=Math.min(1,paper.age/paper.duration);
      paper.mesh.position.lerpVectors(paper.origin,paper.end,t);
      paper.mesh.position.y+=4*t*(1-t)*(paper.linger ? 0.75 : 0.28);
      paper.mesh.rotation.x=t*8;
      if (paper.age >= paper.duration+paper.linger) {
        scene.remove(paper.mesh);
        flyingPaper.splice(i,1);
      }
    }
  }

  const tossedCups = [];
  function throwHeldItem(h) {
    if (!h?.heldItem || h.interactAnim?.timer > 0 || h.fallTimer > 0 || camState.switching) return;
    h.interactAnim = {type:"throw_item", timer:0.46, maxTimer:0.46, dir:camera.getWorldDirection(new THREE.Vector3())};
  }

  function releaseHeldItem(h, dir) {
    const paper = h.heldItem === "paper";
    const mesh = (paper ? fppProps.paperBall : fppProps.coffeeMug).clone();
    if (!paper) {
      mesh.children[mesh.userData.fillIndex].visible = false;
      mesh.children[mesh.userData.fillIndex + 1].visible = false;
    }
    mesh.visible = true;
    mesh.position.set(h.x3d, h.y3d + (h.isSitting ? 1.24 : 1.62), h.z3d).addScaledVector(dir, 0.43);
    mesh.position.y -= 0.12;
    scene.add(mesh);
    tossedCups.push({mesh, paper, owner:h.id, floor:h.floor, floorY:h.y3d, vx:dir.x*11, vz:dir.z*11, vy:dir.y*11+0.95, age:0});
    h.heldItem = null;
  }

  function animateFall(actor, rig, y, dt) {
    actor.fallTimer = Math.max(0, actor.fallTimer - dt);
    const elapsed = 2.1 - actor.fallTimer;
    const drop = Math.min(1, elapsed / 0.44);
    const rise = Math.min(1, actor.fallTimer / 0.78);
    const lean = drop * drop * rise * rise * (3 - 2 * rise);
    const bend = Math.sin(Math.PI * lean) + 0.18 * lean;
    const side = actor.fallSide;
    // Pivot around the feet along the impact direction, then brace and rise.
    rig.group.rotation.set(0, actor.fallYaw, 0);
    rig.group.rotateOnWorldAxis(actor.fallAxis, lean * 1.48);
    rig.group.position.y = y + 0.105 * lean - 0.07 * bend;
    rig.torsoGroup.rotation.x = 0.32 * bend;
    rig.headGroup.rotation.z = -side * 0.18 * lean;
    rig.leftArm.rotation.z = 0.85 * bend + 0.24 * lean;
    rig.rightArm.rotation.z = -0.85 * bend - 0.24 * lean;
    rig.leftLeg.rotation.x = -0.65 * bend;
    rig.rightLeg.rotation.x = -0.36 * bend;
    rig.leftKnee.rotation.x = 1.08 * bend;
    rig.rightKnee.rotation.x = 0.72 * bend;
    if (!actor.fallTimer) actor.fallAxis = null;
  }

  function updateTossedCups(dt, state) {
    for (let i = tossedCups.length - 1; i >= 0; i--) {
      const cup = tossedCups[i], mesh = cup.mesh;
      if (cup.broken || cup.landed) {
        cup.age += dt;
        if (cup.age > 1.8) {
          scene.remove(mesh);
          if (cup.broken) mesh.children.forEach(piece => piece.geometry.dispose());
          tossedCups.splice(i, 1);
        }
        continue;
      }
      const x = mesh.position.x, z = mesh.position.z;
      cup.vy -= 9.81 * dt;
      mesh.position.x += cup.vx * dt;
      mesh.position.z += cup.vz * dt;
      mesh.position.y += cup.vy * dt;
      mesh.rotation.x += 8 * dt;
      if (!clearPath(cup.floor,x,z,mesh.position.x,mesh.position.z)) {
        mesh.position.x=x; mesh.position.z=z;
        cup.vx=cup.vz=0;
      } else if (!cup.hit) {
        let victim, nearest = Infinity;
        const consider = (actor, ax, ay, az) => {
          if (mesh.position.y < ay + 0.06 || mesh.position.y > ay + 1.92) return;
          const distance = Math.hypot(ax-x, az-z);
          if (distance >= nearest || distToSegment2D(ax,az,x,z,mesh.position.x,mesh.position.z) > 0.34) return;
          if (!hasLineOfSight(cup.floor, x, z, ax, az)) return;
          victim = actor;
          nearest = distance;
        };
        for (const h of state.heroes) if (h.id !== cup.owner) consider(h,h.x3d,h.y3d,h.z3d);
        for (const n of npcList) consider(n,n.curX,n.y,n.curZ);
        if (victim) {
          const yaw = victim.rotY ?? victim.group?.rotation.y ?? 0;
          victim.fallYaw = victim.fallTimer > 0 ? victim.fallYaw : yaw;
          victim.fallAxis = new THREE.Vector3(cup.vz, 0, -cup.vx);
          if (victim.fallAxis.lengthSq() < 0.01) victim.fallAxis.set(1, 0, 0);
          victim.fallAxis.normalize();
          victim.fallSide = cup.vx * Math.cos(yaw) - cup.vz * Math.sin(yaw) > 0 ? -1 : 1;
          victim.fallTimer = 2.1;
          cup.hit = true;
          cup.vx*=0.12; cup.vz*=0.12; cup.vy=-1;
        }
      }
      if (mesh.position.y > cup.floorY + 0.03) continue;
      if (cup.paper) {
        mesh.position.y = cup.floorY + 0.035;
        cup.landed = true;
        continue;
      }
      const ceramic = mesh.children[0].material;
      mesh.clear();
      mesh.rotation.set(0, 0, 0);
      mesh.position.y = cup.floorY + 0.015;
      for (let j = 0; j < 7; j++) {
        const angle = j * 2.4, radius = 0.035 + j * 0.018;
        const chip = new THREE.Mesh(new THREE.TetrahedronGeometry(0.029), ceramic);
        chip.scale.set(1, 0.45, 0.7);
        chip.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
        chip.rotation.y = angle;
        mesh.add(chip);
      }
      cup.broken = true;
    }
  }

  function update(dt, state, timeSec) {
    if (!renderer || !scene || !camera) return;
    updatePaper(dt);
    updateTossedCups(dt, state);
    _frameCount++;
    lastActiveState = state;
    if (subtitleState.timer > 0) {
      subtitleState.timer -= dt;
      if (subtitleState.timer <= 0 && _domRefs.ds) _domRefs.ds.classList.add("hidden");
    }

    // Culling WYŁĄCZNIE ciężkiego wyposażenia/NPC-ów na innych kondygnacjach!
    // archGroup (wszystkie ściany, podłogi, sufity, okna, schody) ZAWSZE visible = true!
    const _ah = state.heroes.find((h) => h.id === state.selectedHeroId);
    const _af = _ah ? _ah.floor : 5;
    const _sw = !!camState.switching;
    const _pf = camState.prevFloor !== undefined ? camState.prevFloor : _af;
    const _outdoors = !!_ah && _ah.floor === 0 && (_ah.z3d > 11.2 || _ah.z3d < -11.2);
    for (let fl = 0; fl < NUM_FLOORS; fl++) {
      if (interiorGroups[fl]) {
        if (cutsceneCam) {
          interiorGroups[fl].visible = cutsceneCam.floors.includes(fl);
        } else if (_sw) {
          interiorGroups[fl].visible = fl === _af || fl === _pf;
        } else {
          interiorGroups[fl].visible = fl === _af || (_outdoors && fl === 1);
        }
        interiorGroups[fl].matrixWorldAutoUpdate = interiorGroups[fl].visible;
      }
    }
    // Wewnętrzne drzwi ukryte na niewidocznych kondygnacjach (drzwi wejściowe f0_exit zawsze widoczne!)
    for (let di = 0; di < _doorIds.length; di++) {
      const did = _doorIds[di];
      const rd = roomDoors[did];
      if (!rd || !rd.pivot) continue;
      if (did.startsWith("f0_exit")) {
        rd.pivot.visible = true;
      } else {
        rd.pivot.visible = !!(interiorGroups[rd.floor] && interiorGroups[rd.floor].visible);
      }
    }

    // Ścieżka dla cut-scenki 3D: kadry "Bliski Zachód" + żywe animacje uczestników!
    if (cutsceneCam) {
      if (_domRefs.fb) _domRefs.fb.classList.add("hidden");
      if (_domRefs.nfb) _domRefs.nfb.classList.add("hidden");
      if (fppRig) fppRig.visible = false;
      const csActors = Array.isArray(cutsceneCam.actors) ? cutsceneCam.actors : [];
      const _findActorCfg = (idOrName) => {
        if (!idOrName) return null;
        const low = String(idOrName).toLowerCase();
        return csActors.find((a) => {
          const aid = String(a.id || "").toLowerCase();
          return aid === low || low.includes(aid) || aid.includes(low);
        }) || null;
      };
      const csFov = cutsceneCam.fov || 42;
      if (Math.abs(camera.fov - csFov) > 0.1) {
        camera.fov = csFov;
        camera.updateProjectionMatrix();
      }
      for (let ni = 0; ni < npcList.length; ni++) {
        const npc = npcList[ni];
        const nf = npc.walkerFloor ?? Math.round(npc.y / FLOOR_H);
        npc.group.visible = cutsceneCam.floors.includes(nf);
        if (!npc.group.visible) continue;
        updateBlink(npc, timeSec);
        const cfg = _findActorCfg(npc.name);
        const spkLow = String(cutsceneCam.speaker || "").toLowerCase();
        const isSpeaker = spkLow && npc.name && (npc.name.toLowerCase().includes(spkLow) || spkLow.includes(npc.name.toLowerCase()));
        const act = cfg ? cfg.action : (isSpeaker ? "brief" : null);
        const sd = npc.animSeed || (ni * 1.73);
        const br = Math.sin(timeSec * 1.8 + sd);
        if (npc.isSeatedNPC || npc.isSeatedNow) {
          applySitPose(npc, npc.y, dt);
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.9 + br * 0.009, 8, dt);
          if (act === "type_glance") {
            const tp = Math.sin(timeSec * 11 + sd);
            const gl = Math.sin(timeSec * 1.35 + sd);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.08, 8, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.72 + tp * 0.03, 12, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.72 - tp * 0.03, 12, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.16 + tp * 0.09, 12, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.16 - tp * 0.09, 12, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, gl * 0.32, 6, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, gl > 0.2 ? -0.04 : 0.1, 6, dt);
          } else if (act === "argue" || act === "brief") {
            const g1 = Math.sin(timeSec * 6.5 + sd);
            const g2 = Math.cos(timeSec * 4.4 + sd);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.04 + g2 * 0.04, 8, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.88 + g1 * 0.22, 10, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.22 + g2 * 0.14, 10, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.05 + g1 * 0.18, 10, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.68 - g1 * 0.14, 10, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.12 - g2 * 0.14, 10, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 1.9 + sd) * 0.24, 7, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, Math.sin(timeSec * 3.8 + sd) * 0.07, 7, dt);
          } else if (act === "phone") {
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.05, 8, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -1.45, 10, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.18, 10, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.68, 10, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.65, 8, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.15, 8, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, -0.12 + Math.sin(timeSec * 2.2 + sd) * 0.14, 7, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, Math.sin(timeSec * 4.2 + sd) * 0.06, 7, dt);
          } else if (act === "read_doc") {
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.12, 8, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.82, 8, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.82, 8, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.25, 8, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.25, 8, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.16 + Math.sin(timeSec * 1.4 + sd) * 0.06, 6, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 1.1 + sd) * 0.2, 6, dt);
          } else {
            const tp = Math.sin(timeSec * 9.5 + sd);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.12, 8, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.72 + tp * 0.025, 10, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.72 - tp * 0.025, 10, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.16, 10, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.16, 10, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 0.9 + sd) * 0.16, 6, dt);
          }
        } else {
          applyStandPose(npc, npc.y, dt);
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.9 + br * 0.01, 8, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 1.2 + sd) * 0.18, 6, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.25 + Math.sin(timeSec * 2.1 + sd) * 0.1, 8, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.55, 8, dt);
        }
      }
      state.heroes.forEach((h, hi) => {
        const hm = heroMeshes[h.id];
        if (!hm) return;
        const outdoorHero = h.floor === 0 && h.z3d > 11.2;
        hm.group.visible = outdoorHero || cutsceneCam.floors.includes(h.floor);
        if (hm.group.visible) {
          hm.group.position.set(h.x3d, h.y3d, h.z3d);
          hm.group.rotation.y = h.rotY || 0;
          updateBlink(hm, timeSec);
          const cfg = _findActorCfg(h.id);
          const act = cfg ? cfg.action : null;
          if (h.partyMode) {
            applyStandPose(hm, h.y3d, dt);
            const b = Math.sin(timeSec * 8.5 + hi * 1.35);
            const w = Math.sin(timeSec * 11.0 + hi * 2.1);
            hm.torsoGroup.position.y = 0.9 + Math.abs(b) * 0.09;
            hm.torsoGroup.rotation.x = -0.08 + Math.sin(timeSec * 12 + hi) * 0.08;
            hm.torsoGroup.rotation.y = Math.sin(timeSec * 3.8 + hi) * 0.25;
            hm.headGroup.rotation.x = -0.22 + Math.sin(timeSec * 14 + hi) * 0.14;
            if (h.id === "mirek" && hm.fingerProp) {
              hm.fingerProp.visible = true;
              hm.rightArm.rotation.x = -1.65;
              hm.rightArm.rotation.z = -0.22;
              hm.rightElbow.rotation.x = -0.45 + w * 0.12;
              hm.leftArm.rotation.x = -0.6 + w * 0.35;
              hm.leftElbow.rotation.x = -0.9;
            } else {
              if (hm.fingerProp) hm.fingerProp.visible = false;
              hm.rightArm.rotation.x = -2.2 + w * 0.35;
              hm.leftArm.rotation.x = -2.2 - w * 0.35;
              hm.rightElbow.rotation.x = -0.5 + b * 0.25;
              hm.leftElbow.rotation.x = -0.5 - b * 0.25;
            }
          } else if (act === "smoke") {
            applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const cyc = (timeSec * 0.55 + hi) % 3.6;
            const puff = cyc < 1.25 ? Math.sin((cyc / 1.25) * Math.PI) : 0;
            const br = Math.sin(timeSec * 1.9 + hi);
            hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + br * 0.01, 8, dt);
            hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, Math.sin(timeSec * 0.7) * 0.09, 6, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.45 - puff * 1.05, 10, dt);
            hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.14 + puff * 0.16, 10, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.82 - puff * 0.85, 10, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.16, 8, dt);
            hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.18, 8, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.65, 8, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, puff > 0.3 ? -0.1 : 0.04, 6, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 0.95) * 0.2, 6, dt);
          } else if (act === "brief" || act === "argue") {
            if (h.isSitting) applySitPose(hm, h.y3d, dt); else applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const g1 = Math.sin(timeSec * 6.2 + hi);
            const g2 = Math.cos(timeSec * 4.1 + hi);
            hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + Math.sin(timeSec * 2 + hi) * 0.01, 8, dt);
            hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, g2 * 0.08, 8, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.88 + g1 * 0.24, 10, dt);
            hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.2 + g2 * 0.14, 10, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.95 + g1 * 0.18, 10, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.62 - g1 * 0.16, 10, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.05 - g2 * 0.15, 10, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.7 + hi) * 0.22, 6, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, Math.sin(timeSec * 3.5 + hi) * 0.06, 6, dt);
          } else if (act === "check_server") {
            applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const pull = Math.sin(timeSec * 2.8);
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.12 - pull * 0.05, 8, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -1.05 + pull * 0.18, 10, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.05 - pull * 0.12, 10, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.5 + pull * 0.22, 10, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.55 - pull * 0.2, 10, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.6) * 0.2, 7, dt);
          } else if (act === "drink_coffee") {
            if (h.isSitting) applySitPose(hm, h.y3d, dt); else applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const sip = Math.max(0, Math.sin(timeSec * 1.5 + hi));
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.85 - sip * 0.5, 9, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.1 - sip * 0.55, 9, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.45, 8, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.95, 8, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, -0.05 - sip * 0.15, 7, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 0.9 + hi) * 0.18, 6, dt);
          } else if (act === "check_watch") {
            applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const lift = Math.max(0, Math.sin(timeSec * 1.8 + hi));
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.45 - lift * 0.72, 9, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.9 - lift * 0.75, 9, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, lift * 0.22, 7, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, -lift * 0.18, 7, dt);
          } else if (h.isSitting) {
            hm.group.position.y = h.y3d - 0.34;
            hm.leftLeg.rotation.x = -Math.PI / 2;
            hm.rightLeg.rotation.x = -Math.PI / 2;
            hm.leftKnee.rotation.x = Math.PI / 2;
            hm.rightKnee.rotation.x = Math.PI / 2;
            const isDesk = h.seatInfo && h.seatInfo.isDesk;
            const tp = Math.sin(timeSec * 7 + hi);
            hm.torsoGroup.position.y = 0.9 + Math.sin(timeSec * 1.8 + hi) * 0.008;
            hm.torsoGroup.rotation.x = isDesk ? 0.12 : -0.02;
            hm.torsoGroup.rotation.y = 0;
            hm.leftArm.rotation.x = isDesk ? (-0.72 + tp * 0.03) : -0.42;
            hm.rightArm.rotation.x = isDesk ? (-0.72 - tp * 0.03) : -0.42;
            hm.leftElbow.rotation.x = isDesk ? -1.16 : -1.08;
            hm.rightElbow.rotation.x = isDesk ? -1.16 : -1.08;
            hm.headGroup.rotation.x = isDesk ? 0.08 : Math.sin(timeSec * 2.1 + hi) * 0.05;
            hm.headGroup.rotation.y = Math.sin(timeSec * 1.1 + hi) * 0.16;
          } else {
            applyStandPose(hm, h.y3d, dt);
            if (hm.fingerProp) hm.fingerProp.visible = false;
            const br = Math.sin(timeSec * 1.7 + hi);
            hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + br * 0.01, 8, dt);
            hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, Math.sin(timeSec * 0.65 + hi) * 0.06, 6, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.22 + Math.sin(timeSec * 2.2 + hi) * 0.08, 8, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.48, 8, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.18, 8, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.42, 8, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.25 + hi) * 0.18, 6, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, Math.sin(timeSec * 2.4 + hi) * 0.05, 6, dt);
          }
        }
      });
      const elevStatesCs = state.elevators || elevators;
      const romanCs = ["0", "I", "II", "III", "IV", "V", "VI"];
      elevators.forEach((ev, idx) => {
        const es = elevStatesCs[idx] || ev;
        const moving = es.ridePhase === "moving";
        const dir = moving ? (es.targetFloor > es.floor ? 1 : (es.targetFloor < es.floor ? -1 : 0)) : 0;
        const curFlIdx = Math.max(0, Math.min(6, Math.round(es.floor)));
        const curFlTxt = romanCs[curFlIdx] || String(curFlIdx);
        if (ev.cabMesh) ev.cabMesh.position.y = es.floor * FLOOR_H;
        for (let fl = 0; fl < NUM_FLOORS; fl++) {
          const tr = ev.transoms && ev.transoms[fl];
          if (tr) {
            const key = `${ev.id}|${curFlTxt}|${dir}|${tr.locked ? 1 : 0}`;
            if (tr.lastKey !== key) {
              tr.lastKey = key;
              replaceSignMap(tr.mat, makeElevatorTransomTexture(ev.id === 0 ? "A" : "B", curFlTxt, dir, tr.locked));
            }
          }
        }
      });
      camera.position.set(cutsceneCam.pos[0], cutsceneCam.pos[1], cutsceneCam.pos[2]);
      camera.lookAt(cutsceneCam.look[0], cutsceneCam.look[1], cutsceneCam.look[2]);
      renderWorld();
      return;
    }

    xmasMode = _xmasObjRef ? _xmasObjRef.stateIdx : 0;
    if (xmasStar && interiorGroups[1] && interiorGroups[1].visible) {
      xmasStar.rotation.y += dt * (xmasMode === 1 ? 4.2 : 1.4);
      xmasStar.scale.setScalar(1 + Math.sin(timeSec * (xmasMode === 1 ? 8 : 3.5)) * (xmasMode === 2 ? 0.16 : 0.08));
      xmasStar.material.color.setHex(xmasMode === 2 ? 0xfbbf24 : 0xfde047);
    }
    if (interiorGroups[1] && interiorGroups[1].visible) xmasBaubles.forEach((b, bi) => {
      const spd = xmasMode === 1 ? 9.5 : 3.0;
      b.scale.setScalar(0.9 + Math.sin(timeSec * spd + bi * 1.3) * (xmasMode === 1 ? 0.24 : 0.14));
      if (xmasMode === 2) b.material.color.setHex(bi % 2 === 0 ? 0xfde047 : 0xfbbf24);
    });
    if (window.WorldInteract) window.WorldInteract.update(dt, timeSec, state, _af);
    if (interiorGroups[0] && interiorGroups[0].visible) hangingLamps.forEach((l) => {
      l.pivot.rotation.z = Math.sin(timeSec * 0.85 + l.phase) * 0.025;
      l.pivot.rotation.x = Math.cos(timeSec * 0.65 + l.phase) * 0.018;
    });
    if (_outdoors || _af === 0 || (_sw && _pf === 0)) exteriorTrees.forEach((t) => {
      t.pivot.rotation.z = Math.sin(timeSec * 1.15 + t.phase) * 0.045;
      t.pivot.rotation.x = Math.cos(timeSec * 0.8 + t.phase) * 0.03;
    });
    const srvAlert = state.crisisActive || state.tickets.some((t) => t.category === "server");
    if (interiorGroups[5] && interiorGroups[5].visible) serverLeds.forEach((led, i) => {
      const blink = Math.sin(timeSec * (srvAlert ? 14 : 4.5) + i * 1.9) > -0.25;
      led.visible = blink;
      led.material.color.setHex(srvAlert ? (i % 2 === 0 ? 0xef4444 : 0xf97316) : (led.userData.baseColor || 0x10b981));
    });

    _beaconIds.forEach((rid) => {
      const b = ticketBeacons[rid];
      if (b) b.visible = false;
    });

    _arrowIds.forEach((rid) => {
      const arr = goldArrows[rid];
      const beaconVisible = !!(ticketBeacons[rid] && ticketBeacons[rid].visible);
      const show = !beaconVisible && state.kingaVisionTimer > 0 && state.kingaVisionRooms && state.kingaVisionRooms.includes(rid);
      arr.visible = show;
      if (show) {
        arr.rotation.y += dt * 3.0;
        arr.position.y = arr.userData.baseY + Math.sin(timeSec * 4.5) * 0.09;
      }
    });

    // Drzwi obrotowe: gracz otwiera/zamyka ręcznie przyciskiem [E]; AI i wysłani bohaterowie otwierają automatycznie!
    _doorIds.forEach((rid) => {
      const d = roomDoors[rid];
      d.press = Math.max(0, (d.press || 0) - dt);
      const lever = Math.sin(Math.PI * d.press / 0.34) * (d.locked ? 0.14 : 0.48);
      d.handle.rotation[d.rotated ? "x" : "z"] = d.rotated ? -lever : lever;
      if (d.locked) { d.openAngle = d.pivot.rotation.y = 0; return; }
      const approaching = (x, z, tx, tz) =>
        Math.hypot(x - d.x, z - d.z) < 2.25 &&
        distToSegment2D(d.x, d.z, x, z, tx, tz) < d.openW / 2;
      const aiNear = state.heroes.some((h) => {
        const wp = h.waypoints?.[0];
        return h.aiPhase === "walking" && wp && Math.abs(h.y3d - d.y) < 1.4 &&
          approaching(h.x3d, h.z3d, wp.x, wp.z);
      }) || corridorWalkers.some((w) => {
        const wp = w?.navQueue?.[0];
        return wp && !(w.talkingToPlayerTimer > 0) && Math.abs(w.y - d.y) < 1.4 &&
          approaching(w.curX, w.curZ, wp[0], wp[1]);
      });
      if (d.closedBy) {
        const h = state.heroes.find((h) => h.id === d.closedBy);
        if (!h || Math.abs(h.y3d - d.y) >= 1.4 || Math.hypot(h.x3d - d.x, h.z3d - d.z) >= 2.25) d.closedBy = null;
      }
      if (aiNear && !d.closedBy) {
        d.aiHold = 0.85;
      } else if (d.aiHold > 0) {
        d.aiHold = Math.max(0, d.aiHold - dt);
      }
      const motionDt = Math.max(0, dt - (d.actionDelay || 0));
      if (d.actionDelay > 0) {
        d.actionDelay = Math.max(0, d.actionDelay - dt);
        if (d.actionDelay <= 0 && d.pendingManual !== undefined) {
          d.manualOpen = d.pendingManual;
          d.pendingManual = undefined;
        }
      }
      d.isOpen = !!d.manualOpen || d.aiHold > 0;
      advanceDoor(d, state.heroes, motionDt, state.selectedHeroId);
    });

    const lampCol = srvAlert && Math.sin(timeSec * 6) > 0.2 ? 0xfca5a5 : 0xf8fafc;
    if (MAT.lampMat) MAT.lampMat.color.setHex(lampCol);

    collectibles.forEach((c) => {
      c.mesh.visible = !c.collected;
      if (!c.collected) {
        c.mesh.rotation.y += dt * 2.4;
        c.mesh.position.y = c.floor * FLOOR_H + 0.9 + Math.sin(timeSec * 3.2 + c.x) * 0.14;
      }
    });

    // Dwie niezależne windy (A i B) + płaskie wyświetlacze LED + panel przywołania na ścianie
    const elevStates = state.elevators || elevators;
    const romanArr = ["0", "I", "II", "III", "IV", "V", "VI"];
    elevators.forEach((ev, idx) => {
      const es = elevStates[idx] || ev;
      const moving = es.ridePhase === "moving";
      const dir = moving ? (es.targetFloor > es.floor ? 1 : (es.targetFloor < es.floor ? -1 : 0)) : 0;
      const curFlIdx = Math.max(0, Math.min(6, Math.round(es.floor)));
      const curFlTxt = romanArr[curFlIdx] || String(curFlIdx);
      if (ev.cabMesh) {
        ev.cabMesh.position.y = es.floor * FLOOR_H;
      }
      for (let fl = 0; fl < NUM_FLOORS; fl++) {
        const dl = ev.doorL[fl], dr = ev.doorR[fl];
        if (dl && dr) {
          const nearHero = !dl.locked && fl === curFlIdx && state.heroes.some((h) => h.floor === fl && h.x3d > -4.6 && h.x3d < 0.8 && Math.abs(h.z3d - ev.zCenter) < 2.25);
          const aiWaitPhase = es.ridePhase === "opening_pickup" || es.ridePhase === "opening" || es.ridePhase === "boarding" || es.ridePhase === "alighting";
          const openAmt = (!es.doorsClosed && (nearHero || (fl === curFlIdx && !dl.locked && aiWaitPhase))) ? 0.8 : 0.0;
          dl.mesh.position.z = damp(dl.mesh.position.z, dl.baseZ - openAmt, 4.6, dt);
          dr.mesh.position.z = damp(dr.mesh.position.z, dr.baseZ + openAmt, 4.6, dt);
        }
        const tr = ev.transoms && ev.transoms[fl];
        if (tr) {
          const key = `${ev.id}|${curFlTxt}|${dir}|${tr.locked ? 1 : 0}`;
          if (tr.lastKey !== key) {
            tr.lastKey = key;
            replaceSignMap(tr.mat, makeElevatorTransomTexture(ev.id === 0 ? "A" : "B", curFlTxt, dir, tr.locked));
          }
        }
      }
      ev.doorOpenAmt = ev.doorL[curFlIdx] ? Math.abs(ev.doorL[curFlIdx].mesh.position.z - ev.doorL[curFlIdx].baseZ) / 0.8 : 0;
      // Aktualizacja ekranu i fizycznych przycisków wewnątrz kabiny windy (hover + cel jazdy + animacja wciśnięcia!)
      for (const {side, leaf} of ev.innerDoors) {
        leaf.position.z = side * (0.425 + 0.8 * ev.doorOpenAmt);
      }
      if (ev.pScreenMat) {
        const sk = `${ev.id}|${curFlTxt}|${dir}`;
        if (ev.pScreenLastKey !== sk) {
          ev.pScreenLastKey = sk;
          replaceSignMap(ev.pScreenMat, makeElevatorTransomTexture(ev.id === 0 ? "A" : "B", curFlTxt, dir, false));
        }
      }
      if (ev.cabButtons && ev.cabButtons.length) {
        const _ahCab = state.heroes.find((x) => x.id === state.selectedHeroId);
        const aimedBtn = (_ahCab && _ahCab.x3d >= -4.55 && _ahCab.x3d <= -1.75 && Math.abs(_ahCab.z3d - ev.zCenter) < 1.55)
          ? getAimedElevatorButton(_ahCab, idx, es)
          : null;
        for (let bi = 0; bi < ev.cabButtons.length; bi++) {
          const cb = ev.cabButtons[bi];
          if (cb.pressTimer > 0) cb.pressTimer = Math.max(0, cb.pressTimer - dt);
          const pushIn = cb.pressTimer > 0 ? Math.sin((cb.pressTimer / 0.28) * Math.PI) * 0.014 : 0;
          cb.mesh.position.z = cb.baseBtnZ + pushIn;
          cb.lbl.position.z = cb.localZ + pushIn;
          const isHover = !!(aimedBtn && aimedBtn.fl === cb.fl);
          const isCur = cb.fl === curFlIdx;
          const isTgt = es.ridePhase !== "idle" && cb.fl === Math.round(es.targetFloor);
          const bg = !cb.accessible ? (isHover ? "#991b1b" : "#7f1d1d") : (isTgt ? "#059669" : (isCur ? "#0c4a6e" : (isHover ? "#1e3a2f" : "#064e3b")));
          const bd = isHover ? "#facc15" : (isTgt ? "#6ee7b7" : (isCur ? "#38bdf8" : (cb.accessible ? "#34d399" : "#f87171")));
          const fg = isHover ? "#fef08a" : "#f8fafc";
          const tk = `${cb.fl}|${bg}|${bd}|${fg}`;
          if (cb.lastTexKey !== tk) {
            cb.lastTexKey = tk;
            replaceSignMap(cb.lblMat, makeRoundBadgeTexture(String(cb.fl), bg, fg, bd, 72));
          }
        }
      }
    });
    // Podświetlenie fizycznego panelu przywołania windy na każdym otwartym piętrze
    Object.keys(elevCallPanels).forEach((fk) => {
      const fl = Number(fk);
      const cp = elevCallPanels[fl];
      if (!cp) return;
      const hasCall = elevStates.some((es) => (es.queue || []).some((q) => q.fromFloor === fl && q.isPlayerCall));
      const col = hasCall ? 0x10b981 : 0x475569;
      if (cp.led) cp.led.material.color.setHex(col);
      if (cp.upRim) cp.upRim.material.color.setHex(hasCall ? 0x10b981 : 0x475569);
      if (cp.dnRim) cp.dnRim.material.color.setHex(hasCall ? 0xf59e0b : 0x475569);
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
    const pltBusy = state.heroes.find((h) => h.aiPhase === "working" && h.roomId === "f5_ploter");
    if (plotterAnim.paper) {
      const pDir = plotterAnim.local ? 1 : -1;
      plotterAnim.paper.position.z = pltBusy ? plotterAnim.baseZ + pDir * Math.floor(Math.min(1, pltBusy.workProgress || 0) * 24) / 24 * 0.22 : plotterAnim.baseZ;
    }
    if (plotterAnim.carriage) {
      plotterAnim.carriage.position.x = plotterAnim.baseX + (pltBusy ? Math.sin(timeSec * 5.2) * 0.92 : 0);
    }
    _screenIds.forEach((rid) => {
      const sc = roomScreens[rid];
      const working = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      if (state.storyMode && sc.tickets && (state.activeMainQuestId === "p04" || state.flags.has("GODZINA_ZERO"))) {
        sc.mesh.material.map = sc.locked;
      } else if (state.storyMode && sc.tickets && ["p01", "p02"].includes(state.activeMainQuestId)) {
        sc.mesh.material.map = sc.tickets;
      } else sc.mesh.material.map = working ? sc.workTex : sc.normalTex;
    });
    _fxIds.forEach((rid) => {
      const fx = repairFx[rid];
      const working = state.heroes.some((h) => h.aiPhase === "working" && h.roomId === rid);
      fx.group.visible = working;
      if (working) fx.gear.rotation.z += dt * 4;
    });

    // Żywe spotkania: brak dymków przez ściany — w tle słychać ciche "mimimi", dymek dopiero po rozmowie [F]!
    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    const activeFloor = activeHero ? activeHero.floor : 5;
    meetingGroups.forEach((mg) => {
      if (activeHero && activeFloor !== mg.floor) return;
      const tblDist = activeHero ? Math.hypot(activeHero.x3d - mg.tableX, activeHero.z3d - mg.tableZ) : 99;
      if (tblDist > 13.5) return;
      mg.timer -= dt;
      if (mg.timer <= 0 && mg.participants.length > 0) {
        mg.timer = mg.interval;
        const speaker = mg.participants[mg.speakerIdx % mg.participants.length];
        const line = mg.lines[mg.lineIdx % mg.lines.length];
        mg.speakerIdx = (mg.speakerIdx + 1) % mg.participants.length;
        mg.lineIdx = (mg.lineIdx + 1) % mg.lines.length;
        if (speaker && speaker.talkingToPlayerTimer <= 0) {
          speaker.talkAnimTimer = 2.6;
          speaker.lastSpokenLine = line;
          speaker.meetingLookX = mg.tableX;
          speaker.meetingLookZ = mg.tableZ;
          // Dźwięk "mimimi mimimi" skalowany odległością (bez dymku nad głową dopóki gracz sam nie zagada!)
          if (!state.dialogueOpen && tblDist < 9.5 && timeSec - lastMumbleTime > 1.85 && window.SFX && window.SFX.mumble) {
            lastMumbleTime = timeSec;
            const vol = Math.max(0.012, (1 - tblDist / 9.5) * 0.068);
            const pitch = (speaker.female ? 1.28 : 0.84) + (Math.random() - 0.5) * 0.08;
            window.SFX.mumble(vol, pitch);
          }
          const listener = mg.participants[mg.speakerIdx % mg.participants.length];
          if (listener && listener !== speaker && listener.talkAnimTimer <= 0) {
            listener.meetingLookX = speaker.curX;
            listener.meetingLookZ = speaker.curZ;
          }
        }
      }
    });

    // NPC-e: floor culling (60 FPS!), zanikanie etykiet z dystansem, cykl pracy przy biurku (klawiatura -> mysz -> myślenie) i reakcja na gracza!
    const camFwdX = -Math.sin(camState.yaw) * Math.cos(camState.pitch);
    const camFwdY = Math.sin(camState.pitch);
    const camFwdZ = -Math.cos(camState.yaw) * Math.cos(camState.pitch);
    const camPx = camera.position.x, camPy = camera.position.y, camPz = camera.position.z;
    const activeRoomId = activeHero ? getRoomAt(activeHero.x3d, activeHero.z3d, activeFloor) : null;
    const deskModesCycle = ["typing", "typing", "mouse", "mouse", "read_doc", "think_chin", "think_head", "stretch"];
    let focusTarget = null, focusScore = 0;

    npcList.forEach((npc, ni) => {
      if (npc.bubbleTimer > 0) {
        npc.bubbleTimer -= dt;
        if (npc.bubbleTimer <= 0 && npc.bubbleSprite) {
          removeBubble(npc);
        }
      }
      if (npc.talkAnimTimer > 0) npc.talkAnimTimer = Math.max(0, npc.talkAnimTimer - dt);
      if (npc.talkingToPlayerTimer > 0) npc.talkingToPlayerTimer = Math.max(0, npc.talkingToPlayerTimer - dt);
      if (npc.facePlayerTimer > 0) npc.facePlayerTimer = Math.max(0, npc.facePlayerTimer - dt);
      if (npc.shovedTimer > 0) npc.shovedTimer = Math.max(0, npc.shovedTimer - dt);
      if (npc.bumpBrushTimer > 0) npc.bumpBrushTimer = Math.max(0, npc.bumpBrushTimer - dt);
      if (npc.shoveQuipCooldown > 0) npc.shoveQuipCooldown = Math.max(0, npc.shoveQuipCooldown - dt);
      npc.passTiltTarget = 0;

      const npcFloor = npc.walkerFloor ?? Math.round(npc.y / FLOOR_H);
      const visibleFloor = npcFloor === activeFloor || (camState.switching && npcFloor === (camState.prevFloor ?? activeFloor)) || (activeFloor === 0 && npc.roomId === "f1_recepcja_kinga");
      if (camState.switching && npc.group) { npc.group.visible = visibleFloor; return; }
      npc.group.visible = visibleFloor;
      if (npc.fallTimer > 0) {
        clearPoseOverlay(npc);
        animateFall(npc, npc, npc.y, dt);
        return;
      }
      if (!visibleFloor) { clearPoseOverlay(npc); return; }
      clearPoseOverlay(npc);

      // Subtelna etykieta AA/AAA — widoczna tylko z bliska i wyraźniejsza po najechaniu celownikiem
      let playerDist = 99, lookDot = -1, npcFrontDot = -1;
      if (activeHero) {
        const vx = npc.curX - camPx;
        const vy = (npc.y + 1.18) - camPy;
        const vz = npc.curZ - camPz;
        playerDist = Math.hypot(npc.curX - activeHero.x3d, npc.curZ - activeHero.z3d);
        const len3 = Math.hypot(vx, vy, vz) || 1;
        lookDot = (vx * camFwdX + vy * camFwdY + vz * camFwdZ) / len3;
        const nFx = Math.sin(npc.seatRotY), nFz = Math.cos(npc.seatRotY);
        const toPx = activeHero.x3d - npc.curX, toPz = activeHero.z3d - npc.curZ;
        const toPLen = Math.hypot(toPx, toPz) || 1;
        npcFrontDot = (toPx * nFx + toPz * nFz) / toPLen;
      }
      if (npc.nameSprite) {
        const maxD = 7.2;
        let losOk = npc._losCache !== undefined ? npc._losCache : true;
        if (activeHero && npcFloor === activeFloor && playerDist < maxD && ((ni & 3) === (_frameCount & 3) || npc._losCache === undefined)) {
          losOk = hasLineOfSight(activeFloor, activeHero.x3d, activeHero.z3d, npc.curX, npc.curZ);
          npc._losCache = losOk;
        }
        const canSee = activeHero && npcFloor === activeFloor && playerDist < maxD && losOk;
        const isAimed = canSee && playerDist < 5.5 && lookDot > 0.945;
        if (isAimed && lookDot > focusScore) {
          focusScore = lookDot;
          focusTarget = { name: npc.name, unit: npc.unit, color: npc.badgeColor || "#38bdf8" };
        }
        const rawOp = !canSee ? 0 : (playerDist < 3.6 ? 0.94 : ((maxD - playerDist) / (maxD - 3.6)) * 0.78);
        const targetOp = isAimed ? 1.0 : rawOp;
        npc.nameSprite.visible = !state.dialogueOpen && targetOp > 0.04;
        if (npc.nameSprite.visible) {
          npc.nameSprite.material.opacity = damp(npc.nameSprite.material.opacity, targetOp, 10, dt);
          const sMul = isAimed ? 1.08 : 1.0;
          const bs = npc.nameSprite.userData.baseScale || [1.06, 0.21];
          npc.nameSprite.scale.set(bs[0] * sMul, bs[1] * sMul, 1);
        }
      }

      // ★ KAŻDY siedzący NPC (biurko, sala konf., stolik w kuchni!) natychmiast wstaje i ustępuje miejsca gdy gracz siada!
      const sittingHeroHere = state.heroes.find((h) => h.isSitting && h.seatInfo && Math.hypot(h.seatInfo.x - npc.curX, h.seatInfo.z - npc.curZ) < 0.82 && Math.abs(h.y3d - npc.y) < 1.5);
      const heroTakingSeat = state.heroes.some((h) =>
        Math.abs(h.y3d - npc.y) < 1.5 && (
          (npc.isPrimaryWorker && h.aiPhase === "working" && h.roomId === npc.roomId) ||
          (h.isSitting && h.seatInfo && Math.hypot(h.seatInfo.x - npc.seatX, h.seatInfo.z - npc.seatZ) < 0.82)
        )
      );
      if (npc.isCorridorWalker && npc.isSeatedNow && sittingHeroHere) {
        npc.isSeatedNow = false;
        npc.sipUsedChair = false;
        if (npc.actData && npc.actData.sipStand) {
          npc.navQueue = [npc.actData.sipStand.slice(0, 2)];
          npc.subPhase = "to_sip";
        }
      }
      // Gdy gracz siedzi dokładnie w miejscu tego NPC, nie renderuj jego głowy/okularów w kamerze gracza podczas wstawania!
      if (sittingHeroHere && Math.hypot(sittingHeroHere.x3d - npc.curX, sittingHeroHere.z3d - npc.curZ) < 0.62) {
        npc.group.visible = false;
      }
      // 1) Dedykowani spacerowicze z celowym AI (kawa w pokoju socjalnym, WC + mycie rąk, rozmowy w korytarzu, podgląd tablicy/obrazu!)
      let goalX = heroTakingSeat ? (npc.standX !== npc.seatX || npc.standZ !== npc.seatZ ? npc.standX : (npc.seatX + Math.cos(npc.seatRotY || 0) * 0.92)) : npc.seatX;
      let goalZ = heroTakingSeat ? (npc.standX !== npc.seatX || npc.standZ !== npc.seatZ ? npc.standZ : (npc.seatZ - Math.sin(npc.seatRotY || 0) * 0.92)) : npc.seatZ;
      let walkerPose = null;
      if (npc.isCorridorWalker) {
        const flW = npc.walkerFloor;
        if (npc.talkingToPlayerTimer > 0) {
          goalX = npc.curX;
          goalZ = npc.curZ;
        } else if (npc.navQueue && npc.navQueue.length > 0) {
          const wp = npc.navQueue[0];
          goalX = wp[0];
          goalZ = wp[1];
          // Ruch prawostronny w szerokich korytarzach (tylko poza drzwiami i pokojami!)
          const inCorr = Math.abs(npc.curZ) > 4.1 && Math.abs(wp[1]) > 4.1;
          if (inCorr) {
            const segDx = goalX - npc.curX;
            const segDz = goalZ - npc.curZ;
            if (Math.abs(segDx) > Math.abs(segDz) + 0.5 && (Math.abs(wp[1] - 4.8) < 0.3 || Math.abs(wp[1] + 4.8) < 0.3)) {
              goalZ += Math.max(-1, Math.min(1, segDx / 1.2)) * 0.27;
            } else if (Math.abs(segDz) > Math.abs(segDx) + 0.5 && Math.abs(wp[0] - 0.18) < 0.3) {
              goalX += segDz > 0 ? -0.24 : 0.24;
            }
          }
          const atStall = npc.subPhase === "enter_stall" || npc.subPhase === "exit_stall";
          const atChair = npc.navQueue.length === 1 && npc.subPhase === "to_sip" && npc.sipUsedChair;
          const arrDist = atStall ? 0.10 : atChair ? 0.14 : 0.34;
          if (Math.hypot(wp[0] - npc.curX, wp[1] - npc.curZ) < arrDist) {
            npc.navQueue.shift();
            // Dotarł do punktu pośredniego — przełącz fazę akcji!
            if (npc.navQueue.length === 0) {
              if (npc.activity === "coffee") {
                if (npc.subPhase === "to_brew" && npc.actData) {
                  npc.subPhase = "brew";
                  npc.actionTimer = 3.2;
                  npc.faceYawTarget = npc.actData.yaw;
                  _pulseInteractObj(npc.actData.interactId, 3.2);
                } else if (npc.subPhase === "to_sip" && npc.actData) {
                  const sc = npc.actData.sipChair;
                  const seatTakenNow = sc && (
                    state.heroes.some((h) => h.isSitting && h.seatInfo && h.seatInfo.id === sc.seatId) ||
                    corridorWalkers.some((w) => w !== npc && w.isSeatedNow && w.walkerFloor === flW && Math.hypot(w.curX - sc.x, w.curZ - sc.z) < 0.5)
                  );
                  if (npc.sipUsedChair && sc && !seatTakenNow && clearPath(flW, npc.curX, npc.curZ, sc.x, sc.z)) {
                    npc.subPhase = "sip";
                    npc.actionTimer = 6.5 + Math.random() * 4.5;
                    if (npc.cupProp) npc.cupProp.visible = true;
                    // Dokładne wyśrodkowanie na krześle — zero siadania 34cm obok!
                    npc.isSeatedNow = true;
                    npc.curX = sc.x;
                    npc.curZ = sc.z;
                    npc.curRotY = sc.yaw;
                    npc.faceYawTarget = sc.yaw;
                  } else if (npc.sipUsedChair && seatTakenNow && npc.actData.sipStand) {
                    // Ktoś zajął krzesło po drodze — przejdź płynnie na miejsce stojące!
                    npc.sipUsedChair = false;
                    npc.isSeatedNow = false;
                    npc.navQueue = [[npc.actData.sipStand[0], npc.actData.sipStand[1]]];
                  } else {
                    npc.subPhase = "sip";
                    npc.actionTimer = 6.5 + Math.random() * 4.5;
                    if (npc.cupProp) npc.cupProp.visible = true;
                    if (npc.actData.sipStand) npc.faceYawTarget = npc.actData.sipStand[2];
                  }
                } else if (npc.subPhase === "return_hall") {
                  _assignWalkerGoal(npc, flW);
                }
              } else if (npc.activity === "toilet") {
                if (npc.subPhase === "to_stall" && npc.actData) {
                  const stall = npc.usedStall;
                  if (!stall || stall.occupant || state.heroes.some(h => h.floor === flW && Math.abs(h.x3d-stall.x)<0.48 && Math.abs(h.z3d-stall.z)<0.85)) {
                    _assignWalkerGoal(npc, flW, "glance");
                    return;
                  }
                  stall.occupant = npc.name;
                  stall.open = true;
                  stall.dirtyTimer = 2;
                  npc.usedStall = stall;
                  npc.subPhase = "enter_stall";
                  npc.navQueue = [[stall.x, stall.z + 1.12], [stall.x, stall.z-0.18]];
                } else if (npc.subPhase === "enter_stall") {
                  npc.curX = npc.usedStall.x;
                  npc.curZ = npc.usedStall.z - 0.18;
                  npc.usedStall.open = false;
                  npc.usedStall.dirtyTimer = 2;
                  npc.isSeatedNow = true;
                  npc.subPhase = "stall";
                  npc.actionTimer = 3.5 + Math.random() * 2.5;
                  npc.faceYawTarget = 0;
                } else if (npc.subPhase === "exit_stall") {
                  npc.usedStall.occupant = null;
                  npc.usedStall = null;
                  npc.subPhase = "to_wash";
                  npc.navQueue = [npc.actData.mid, npc.actData.sink];
                } else if (npc.subPhase === "to_wash" && npc.actData) {
                  npc.subPhase = "wash";
                  npc.actionTimer = 3.8;
                  npc.faceYawTarget = npc.actData.sinkYaw;
                  _pulseInteractObj(npc.actData.interactId, 3.8);
                } else if (npc.subPhase === "return_hall") {
                  _assignWalkerGoal(npc, flW);
                }
              } else if (npc.activity === "chat") {
                npc.subPhase = "chatting";
                npc.actionTimer = 8.0 + Math.random() * 4.5;
                if (npc.chatLookPt) npc.faceYawTarget = Math.atan2(npc.chatLookPt[0] - npc.curX, npc.chatLookPt[1] - npc.curZ);
              } else {
                npc.subPhase = "doing";
                npc.actionTimer = 3.5 + Math.random() * 3.0;
                npc.faceYawTarget = npc.actData ? npc.actData.yaw : npc.curRotY;
              }
            }
          }
        } else {
          // Na miejscu — wykonuj konkretną animowaną czynność!
          goalX = npc.curX;
          goalZ = npc.curZ;
          npc.actionTimer -= dt;
          if (npc.activity === "coffee" && npc.actData) {
            if (npc.subPhase === "brew") {
              walkerPose = "coffee_brew";
              npc.faceYawTarget = npc.actData.yaw;
              if (npc.cupProp) npc.cupProp.visible = npc.actionTimer < 0.7;
              if (npc.actionTimer <= 0) {
                if (npc.cupProp) npc.cupProp.visible = true;
                const sc = npc.actData.sipChair;
                const seatTaken = sc && (
                  state.heroes.some((h) => h.isSitting && h.seatInfo && h.seatInfo.id === sc.seatId) ||
                  corridorWalkers.some((w) => w !== npc && w.isSeatedNow && w.walkerFloor === flW && Math.hypot(w.curX - sc.x, w.curZ - sc.z) < 0.5)
                );
                npc.subPhase = "to_sip";
                if (sc && !seatTaken) {
                  npc.sipUsedChair = true;
                  npc.navQueue = [npc.actData.preSpot, sc.approach, [sc.x, sc.z]];
                } else if (npc.actData.sipStand) {
                  npc.sipUsedChair = false;
                  npc.navQueue = [npc.actData.preSpot, [npc.actData.sipStand[0], npc.actData.sipStand[1]]];
                } else {
                  npc.subPhase = "sip";
                  npc.actionTimer = 5.0;
                }
              }
            } else if (npc.subPhase === "sip") {
              walkerPose = "coffee_drink";
              if (npc.cupProp) npc.cupProp.visible = true;
              if (npc.isSeatedNow && npc.actData.sipChair) {
                goalX = npc.actData.sipChair.x;
                goalZ = npc.actData.sipChair.z;
                npc.faceYawTarget = npc.actData.sipChair.yaw;
              }
              if (npc.actionTimer <= 0) {
                if (npc.cupProp) npc.cupProp.visible = false;
                const wasChair = npc.isSeatedNow && npc.actData.sipChair;
                npc.isSeatedNow = false;
                npc.sipUsedChair = false;
                npc.subPhase = "return_hall";
                npc.navQueue = wasChair
                  ? [npc.actData.sipChair.approach, npc.actData.inDoor, npc.actData.door]
                  : (flW === 0 ? [[0.95, 6.2]] : [npc.actData.inDoor, npc.actData.door]);
                npc.inRoomData = null;
              }
            }
          } else if (npc.activity === "toilet" && npc.actData) {
            if (npc.subPhase === "stall") {
              walkerPose = "toilet_wait";
              npc.faceYawTarget = 0;
              if (npc.actionTimer <= 0) {
                npc.isSeatedNow = false;
                npc.usedStall.open = true;
                npc.usedStall.dirtyTimer = 2;
                npc.subPhase = "exit_stall";
                npc.navQueue = [npc.actData.stall];
              }
            } else if (npc.subPhase === "wash") {
              walkerPose = "wash_hands";
              npc.faceYawTarget = npc.actData.sinkYaw;
              if (npc.actionTimer <= 0) {
                npc.subPhase = "return_hall";
                npc.navQueue = [npc.actData.mid, npc.actData.inDoor, npc.actData.door];
                npc.inRoomData = null;
              }
            }
          } else if (npc.activity === "chat") {
            const p = npc.chatPartner;
            const validPair = !!(p && p.activity === "chat" && p.chatPartner === npc && p.walkerFloor === npcFloor);
            if (!validPair) {
              _assignWalkerGoal(npc, flW);
            } else if (p.subPhase === "chatting") {
              const pd = Math.hypot(p.curX - npc.curX, p.curZ - npc.curZ);
              const losOk = pd <= 2.35 && hasLineOfSight(npcFloor, npc.curX, npc.curZ, p.curX, p.curZ);
              if (!losOk) {
                _assignWalkerGoal(npc, flW);
              } else {
                // Synchronizuj długość rozmowy i naprzemienne mówienie/słuchanie dla obu partnerów!
                if (!npc._chatSynced || !p._chatSynced) {
                  const dur = 8.5 + Math.random() * 3.0;
                  npc.actionTimer = dur;
                  p.actionTimer = dur;
                  npc.chatRole = "speak";
                  p.chatRole = "listen";
                  npc.chatSwitchT = 2.6;
                  p.chatSwitchT = 2.6;
                  npc._chatSynced = true;
                  p._chatSynced = true;
                }
                npc.faceYawTarget = Math.atan2(p.curX - npc.curX, p.curZ - npc.curZ);
                npc.chatSwitchT -= dt;
                if (npc.chatSwitchT <= 0) {
                  npc.chatRole = npc.chatRole === "speak" ? "listen" : "speak";
                  npc.chatSwitchT = 2.4 + Math.random() * 1.4;
                }
                walkerPose = npc.chatRole === "speak" ? "chat_speak" : "chat_listen";
                if (npc.chatRole === "speak" && !state.dialogueOpen && activeHero && activeFloor === npcFloor && playerDist < 6.8 && timeSec - lastMumbleTime > 2.2 && window.SFX && window.SFX.mumble) {
                  lastMumbleTime = timeSec;
                  const vol = Math.max(0.015, Math.min(0.055, (1 - playerDist / 7.2) * 0.065));
                  window.SFX.mumble(vol, npc.female ? 1.24 : 0.9);
                }
                if (npc.actionTimer <= 0) {
                  _assignWalkerGoal(npc, flW);
                }
              }
            } else {
              // Partner jeszcze idzie — spokojne czekanie (ZERO gadania / przytakiwania do powietrza!)
              walkerPose = null;
              npc.faceYawTarget = Math.atan2(p.curX - npc.curX, p.curZ - npc.curZ);
              npc.chatWaitTimer = (npc.chatWaitTimer !== undefined ? npc.chatWaitTimer : 8.0) - dt;
              if (npc.chatWaitTimer <= 0) {
                _assignWalkerGoal(npc, flW);
              }
            }
          } else {
            walkerPose = "look_board";
            if (npc.actionTimer <= 0) _assignWalkerGoal(npc, flW);
          }
        }
        // Ustępowanie miejsca idącemu graczowi — NIE popychamy ludzi, którzy stoją i rozmawiają lub korzystają ze stanowiska!
        const npcStationaryAct = npc.subPhase === "chatting" || npc.subPhase === "brew" || npc.subPhase === "sip" ||
          npc.subPhase === "stall" || npc.subPhase === "wash" || npc.subPhase === "glance" || npc.talkingToPlayerTimer > 0;
        if (!npc.isSeatedNow && !npcStationaryAct && activeHero && activeHero.isMoving && activeFloor === npcFloor) {
          const pdx = npc.curX - activeHero.x3d;
          const pdz = npc.curZ - activeHero.z3d;
          const pd = Math.hypot(pdx, pdz);
          if (pd > 0.01 && pd < 1.12) {
            const ux = pdx / pd, uz = pdz / pd;
            const sidePush = (1.12 - pd) * 1.15 * dt;
            pushCorridorWalker(npc, (ux - uz * 0.8) * sidePush, (uz + ux * 0.8) * sidePush);
            if (pd < 1.02) npc.passTiltTarget = -Math.sign(ux * Math.cos(npc.curRotY || 0) - uz * Math.sin(npc.curRotY || 0)) || 1;
          }
        }
      }
      const tx = goalX;
      const tz = goalZ;
      const dx = tx - npc.curX;
      const dz = tz - npc.curZ;
      const dist = Math.hypot(dx, dz);

      // Płynny, naturalny ruch NPC-a z omijaniem innych pracowników i twardą ochroną ścian (zero przechodzenia przez ściany!)
      const startX = npc.curX, startZ = npc.curZ;
      const isNpcWalking = dist > 0.08;
      if (isNpcWalking) {
        const ux = dx / dist, uz = dz / dist;
        const maxSpd = npc.isCorridorWalker ? (npc.corridorSpeed || 1.25) : 1.38;
        let avoidX = 0, avoidZ = 0, speedScale = 1.0;
        if (npc.isCorridorWalker && !npc.isSeatedNow) {
          // Stały kierunek „w prawo” z perspektywy ruchu — dwaj idący naprzeciwko siebie mijają się bez zderzenia!
          const rX = -uz, rZ = ux;
          for (let wi = 0; wi < corridorWalkers.length; wi++) {
            const ot = corridorWalkers[wi];
            if (!ot || ot === npc || ot.isSeatedNow || ot.walkerFloor !== npcFloor) continue;
            if (npc.activity === "chat" && ot === npc.chatPartner) continue;
            const odx = npc.curX - ot.curX;
            const odz = npc.curZ - ot.curZ;
            const od = Math.hypot(odx, odz);
            if (od > 0.01 && od < 1.35) {
              const fwdDot = ((-odx) * ux + (-odz) * uz) / od;
              const w = (1.35 - od) / 1.35;
              const ox = odx / od, oz = odz / od;
              avoidX += ox * w * 0.48;
              avoidZ += oz * w * 0.48;
              if (fwdDot > 0.18) {
                avoidX += rX * w * (0.40 + fwdDot * 0.35);
                avoidZ += rZ * w * (0.40 + fwdDot * 0.35);
                if (od < 1.08) {
                  npc.passTiltTarget = 1;
                  speedScale = Math.min(speedScale, fwdDot > 0.72 ? 0.52 : 0.76);
                }
              }
            }
          }
          for (let hi = 0; hi < state.heroes.length; hi++) {
            const hh = state.heroes[hi];
            if (!hh || hh.floor !== npcFloor || hh.isSitting || hh.aiPhase === "riding_elev") continue;
            const hdx = npc.curX - hh.x3d;
            const hdz = npc.curZ - hh.z3d;
            const hd = Math.hypot(hdx, hdz);
            if (hd > 0.01 && hd < 1.22) {
              const fwdDot = ((-hdx) * ux + (-hdz) * uz) / hd;
              const w = (1.22 - hd) / 1.22;
              avoidX += (hdx / hd) * w * 0.42;
              avoidZ += (hdz / hd) * w * 0.42;
              if (fwdDot > 0.15) {
                avoidX += rX * w * 0.38;
                avoidZ += rZ * w * 0.38;
                if (hd < 1.0) {
                  npc.passTiltTarget = 1;
                  if (hh.id !== state.selectedHeroId || hh.isMoving) speedScale = Math.min(speedScale, 0.62);
                }
              }
            }
          }
          const aLen = Math.hypot(avoidX, avoidZ);
          if (aLen > 0.48) { avoidX = (avoidX / aLen) * 0.48; avoidZ = (avoidZ / aLen) * 0.48; }
        }
        const targetSpd = Math.min(maxSpd * speedScale, dist * 2.6 + 0.28);
        npc.walkSpeedCur = damp(npc.walkSpeedCur || 0, targetSpd, 6.0, dt);
        const arcMag = npc.isCorridorWalker ? 0.0 : 0.18;
        const arc = Math.sin(Math.min(1, dist / 1.45) * Math.PI) * arcMag * (npc.moveArcSide || 1);
        const mx = ux - uz * arc + avoidX;
        const mz = uz + ux * arc + avoidZ;
        const mLen = Math.hypot(mx, mz) || 1;
        const step = Math.min(dist, npc.walkSpeedCur * dt);
        const nextX = npc.curX + (mx / mLen) * step;
        const nextZ = npc.curZ + (mz / mLen) * step;
        if (npc.isCorridorWalker && !npc.isSeatedNow) {
          if (canWalkerMove(npcFloor, npc.curX, npc.curZ, nextX, nextZ, npc)) {
            npc.curX = nextX; npc.curZ = nextZ;
          } else if (canWalkerMove(npcFloor, npc.curX, npc.curZ, npc.curX + ux * step, npc.curZ + uz * step, npc)) {
            npc.curX += ux * step; npc.curZ += uz * step;
          } else if (canWalkerMove(npcFloor, npc.curX, npc.curZ, nextX, npc.curZ, npc)) {
            npc.curX = nextX;
          } else if (canWalkerMove(npcFloor, npc.curX, npc.curZ, npc.curX, nextZ, npc)) {
            npc.curZ = nextZ;
          } else {
            npc.walkSpeedCur = damp(npc.walkSpeedCur || 0, 0, 12, dt);
          }
          // Anty-utknięcie: jeśli przez > 3.2s brak postępu, przeskocz waypoint lub wylosuj nowy cel!
          const waypoint = npc.navQueue?.[0];
          if (waypoint !== npc.progressWaypoint) {
            npc.progressWaypoint = waypoint;
            npc.bestGoalDist = Infinity;
            npc.stuckTimer = 0;
          }
          const remaining = waypoint ? Math.hypot(npc.curX - waypoint[0], npc.curZ - waypoint[1]) : 0;
          if (waypoint && remaining > npc.bestGoalDist - 0.08) {
            npc.stuckTimer = (npc.stuckTimer || 0) + dt;
            if (npc.stuckTimer > 3.2) {
              npc.stuckTimer = 0;
              // Try a reachable corner around the obstruction before abandoning this route.
              let detour;
              for (const width of [0.55, 1, 1.5]) {
                for (const side of [1, -1]) {
                  const x = npc.curX - uz * side * width, z = npc.curZ + ux * side * width;
                  if (canWalkerMove(npcFloor, npc.curX, npc.curZ, x, z, npc) &&
                      canWalkerMove(npcFloor, x, z, ...waypoint, npc)) {
                    detour = [x, z];
                    break;
                  }
                }
                if (detour) break;
              }
              if (detour) npc.navQueue.unshift(detour);
              else if (npc.navQueue && npc.navQueue.length > 1 && canWalkerMove(npcFloor, npc.curX, npc.curZ, npc.navQueue[1][0], npc.navQueue[1][1], npc)) npc.navQueue.shift();
              else _assignWalkerGoal(npc, npc.walkerFloor);
            }
          } else {
            npc.bestGoalDist = remaining;
            npc.stuckTimer = 0;
          }
        } else if (clearPath(npcFloor, npc.curX, npc.curZ, nextX, nextZ)) {
          npc.curX = nextX;
          npc.curZ = nextZ;
        }
        const moveYaw = Math.atan2(mx, mz);
        npc.curRotY = dampAngle(npc.curRotY !== undefined ? npc.curRotY : npc.seatRotY, moveYaw, 7.2, dt);
      } else {
        npc.walkSpeedCur = damp(npc.walkSpeedCur || 0, 0, 9, dt);
        if (npc.isCorridorWalker && !npc.isSeatedNow) {
          const dxT = damp(npc.curX, tx, 8, dt);
          const dzT = damp(npc.curZ, tz, 8, dt);
          if (canWalkerMove(npcFloor, npc.curX, npc.curZ, dxT, dzT, npc)) {
            npc.curX = dxT; npc.curZ = dzT;
          }
        } else if (clearPath(npcFloor, npc.curX, npc.curZ, tx, tz)) {
          npc.curX = damp(npc.curX, tx, 8, dt);
          npc.curZ = damp(npc.curZ, tz, 8, dt);
        }
        const seatedRightNow = (npc.isSeatedNPC && !heroTakingSeat) || !!npc.isSeatedNow;
        const isStandingNow = !seatedRightNow;
        const seatYawFixed = npc.isSeatedNow ? (npc.faceYawTarget !== undefined ? npc.faceYawTarget : npc.seatRotY) : npc.seatRotY;
        let desiredRot = seatedRightNow ? seatYawFixed : ((npc.isCorridorWalker && npc.faceYawTarget !== undefined) ? npc.faceYawTarget : npc.seatRotY);
        const shouldFacePlayer = isStandingNow && activeHero && activeFloor === npcFloor &&
          (npc.facePlayerTimer > 0 || npc.talkingToPlayerTimer > 0);
        if (shouldFacePlayer) {
          desiredRot = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ);
        }
        npc.curRotY = dampAngle(npc.curRotY !== undefined ? npc.curRotY : npc.seatRotY, desiredRot, seatedRightNow ? 14 : (shouldFacePlayer ? 6.8 : 4.2), dt);
      }
      npc.group.position.x = npc.curX;
      npc.group.position.z = npc.curZ;
      npc.group.rotation.y = npc.curRotY;
      if (playerDist < 9.0) updateBlink(npc, timeSec);

      // ★ Jednorazowa pauza 1s przy pierwszym spojrzeniu po wejściu do pokoju; potem NPC dalej pracuje na naszych oczach!
      if (npc.glanceTimer > 0) npc.glanceTimer = Math.max(0, npc.glanceTimer - dt);
      const hasActiveRoom = !!activeRoomId;
      const inSameRoom = hasActiveRoom ? (activeRoomId === npc.roomId) : (playerDist < 4.4);
      const leftRoom = !activeHero || activeFloor !== npcFloor || (hasActiveRoom && activeRoomId !== npc.roomId && playerDist > 4.0) || (!hasActiveRoom && playerDist > 5.8);
      if (leftRoom) {
        npc.sawPlayerThisVisit = false;
        npc.glanceTimer = 0;
      }
      const lookingNow = !heroTakingSeat && activeHero && activeFloor === npcFloor &&
        ((playerDist < (hasActiveRoom && inSameRoom ? 5.5 : 4.4) && lookDot > 0.88 && (inSameRoom || npcFrontDot > 0.05)) || (playerDist < 2.8 && inSameRoom));
      if (!npc.sawPlayerThisVisit && lookingNow && npc.talkAnimTimer <= 0) {
        npc.sawPlayerThisVisit = true;
        npc.glanceTimer = 2.6;
      }
      const playerNoticed = npc.glanceTimer > 0;
      const trackPlayer = activeHero && activeFloor === npcFloor && (inSameRoom || playerDist < 4.2);

      if (isNpcWalking && Math.hypot(npc.curX - startX, npc.curZ - startZ) > dt * 0.08) {
        // Realistyczny krok bez podskakiwania (miednica opada przy kontakcie, kolana z opóźnieniem fazy, miękkie przejścia damp!)
        applyStandPose(npc, npc.y, dt, true);
        const spdRatio = Math.max(0.45, Math.min(1.25, (npc.walkSpeedCur || 1.2) / 1.55));
        npc.walkPhase += dt * 5.6 * spdRatio;
        const p = npc.walkPhase;
        const sA = Math.sin(p);
        const amp = 0.42 * Math.min(1.0, spdRatio);
        npc.leftLeg.rotation.x = damp(npc.leftLeg.rotation.x, sA * amp, 14, dt);
        npc.rightLeg.rotation.x = damp(npc.rightLeg.rotation.x, -sA * amp, 14, dt);
        npc.leftKnee.rotation.x = damp(npc.leftKnee.rotation.x, Math.max(0, -Math.sin(p + 0.42)) * 0.62 * spdRatio, 14, dt);
        npc.rightKnee.rotation.x = damp(npc.rightKnee.rotation.x, Math.max(0, Math.sin(p + 0.42)) * 0.62 * spdRatio, 14, dt);
        npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -sA * amp * 0.68, 12, dt);
        npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, sA * amp * 0.68, 12, dt);
        npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.05, 10, dt);
        npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.05, 10, dt);
        npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.24 - Math.max(0, sA) * 0.2, 12, dt);
        npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.24 - Math.max(0, -sA) * 0.2, 12, dt);
        npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.05, 10, dt);
        npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, -sA * 0.06, 10, dt);
        npc.torsoGroup.rotation.z = damp(npc.torsoGroup.rotation.z, Math.cos(p) * 0.02, 10, dt);
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.886 - Math.cos(p * 2) * 0.013 * spdRatio, 14, dt);
        npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, sA * 0.04, 8, dt);
      } else if (walkerPose && npc.talkingToPlayerTimer <= 0) {
        // ★ Precyzyjne animacje aktywności przechodniów (kawa, mycie rąk, rozmowa, oglądanie tablicy!)
        const sd = npc.animSeed || (ni * 2.13);
        const breath = Math.sin(timeSec * 1.65 + sd);
        if (npc.isSeatedNow) applySitPose(npc, npc.y, dt);
        else applyStandPose(npc, npc.y, dt);
        if (walkerPose === "coffee_brew") {
          // Zasięg ręką do panelu ekspresu i sprawdzanie filiżanki
          const tap = Math.max(0, Math.sin(timeSec * 3.8 + sd)) * 0.08;
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.895 + breath * 0.008, 8, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.08, 8, dt);
          npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, 0, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -1.04 - tap, 10, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.10, 10, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.58, 10, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.22, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.08, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.78, 8, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.16, 6, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, 0.04, 6, dt);
        } else if (walkerPose === "coffee_drink") {
          // Picie gorącej kawy z widocznego kubka (siedząc przy okrągłym stoliku lub stojąc!)
          const sipRaw = Math.sin(timeSec * 1.15 + sd);
          const sip = Math.max(0, sipRaw);
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.895 + breath * 0.008, 8, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, npc.isSeatedNow ? 0.05 : 0.02, 8, dt);
          npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, 0, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.92 - sip * 0.44, 9, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.14 + sip * 0.14, 9, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.16 - sip * 0.56, 9, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, npc.isSeatedNow ? -0.58 : -0.18, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, npc.isSeatedNow ? 0.14 : 0.08, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, npc.isSeatedNow ? -1.08 : -0.55, 8, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, -0.04 - sip * 0.16, 7, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 0.55 + sd) * 0.18, 5, dt);
        } else if (walkerPose === "wash_hands") {
          // Pochylenie nad umywalką i energiczne pocieranie dłoni pod bieżącą wodą!
          const rub = Math.sin(timeSec * 10.5 + sd) * 0.14;
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.875 + breath * 0.008, 10, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.24, 10, dt);
          npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, 0, 8, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.84 + rub * 0.45, 14, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.84 - rub * 0.45, 14, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, -0.22 + rub * 0.35, 14, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, 0.22 + rub * 0.35, 14, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.96 - rub * 0.4, 14, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.96 + rub * 0.4, 14, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.30, 8, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, 0, 8, dt);
        } else if (walkerPose === "chat_speak") {
          // Żywa rozmowa na korytarzu — gesty obiema dłońmi!
          const g1 = Math.sin(timeSec * 7.8 + sd);
          const g2 = Math.cos(timeSec * 5.2 + sd);
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.895 + breath * 0.01, 8, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.04, 8, dt);
          npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, g2 * 0.06, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.86 + g1 * 0.16, 10, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.18 + g2 * 0.12, 10, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.98 + g1 * 0.18, 10, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.58 - g1 * 0.10, 10, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.14, 10, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.04 - g2 * 0.12, 10, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, Math.sin(timeSec * 4.5 + sd) * 0.06, 8, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 2.1 + sd) * 0.08, 8, dt);
        } else if (walkerPose === "chat_listen") {
          // Słuchanie — zrelaksowana postawa i naturalne przytakiwanie głową!
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.895 + breath * 0.01, 8, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.02, 8, dt);
          npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, 0, 8, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.45, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.45, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, -0.12, 8, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, 0.12, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.18, 8, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.18, 8, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, Math.max(0, Math.sin(timeSec * 2.3 + sd)) * 0.12, 8, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 1.1 + sd) * 0.06, 8, dt);
        } else if (walkerPose === "look_board") {
          // Oglądanie obrazu MZDW / sprawdzanie zegara na ścianie
          npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.895 + breath * 0.01, 8, dt);
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, -0.02, 8, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.98, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.28, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.85, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.10, 8, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.06, 8, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.35, 8, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, -0.18 + Math.sin(timeSec * 0.9 + sd) * 0.04, 6, dt);
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.sin(timeSec * 0.8 + sd) * 0.18, 5, dt);
        } else {
          applyToiletPose(npc, npc.y, dt, timeSec);

        }
      } else if (npc.talkAnimTimer > 0 || npc.talkingToPlayerTimer > 0) {
        // Animacja rozmowy / gestykulacji — siedzący NPC (biurko, konferencja, krzesło w kuchni!) ZOSTAJĄ na krześle!
        const seatedTalk = (npc.isSeatedNPC && !heroTakingSeat) || !!npc.isSeatedNow;
        const baseSeatYaw = npc.isSeatedNow ? (npc.faceYawTarget !== undefined ? npc.faceYawTarget : npc.seatRotY) : npc.seatRotY;
        if (seatedTalk) applySitPose(npc, npc.y, dt);
        else applyStandPose(npc, npc.y, dt);
        const wv = Math.sin(timeSec * (npc.talkingToPlayerTimer > 0 ? 9.5 : 7.0));
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.9 + Math.sin(timeSec * 2.6) * 0.01, 8, dt);
        npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, npc.isMeeting ? 0.1 : 0.02, 8, dt);
        npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, npc.talkingToPlayerTimer > 0 && seatedTalk ? 0 : Math.sin(timeSec * 1.4) * 0.04, 8, dt);
        if (npc.talkingToPlayerTimer > 0) {
          // Zaczepka [F] — jeśli trzyma kubek z kawą, prawa dłoń trzyma go spokojnie, a gestykuluje lewa!
          const holdsCup = !!(npc.cupProp && npc.cupProp.visible);
          if (holdsCup) {
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.78, 10, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.14, 10, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.08, 10, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.82 + wv * 0.1, 10, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.18 - wv * 0.14, 10, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.95 + Math.cos(timeSec * 6.5) * 0.08, 10, dt);
          } else {
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.96 + wv * 0.11, 10, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.22 + wv * 0.16, 10, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.95 + Math.cos(timeSec * 6.5) * 0.08, 10, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.32, 10, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.07, 10, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.05, 10, dt);
          }
          if (activeHero) {
            const baseYaw = seatedTalk ? baseSeatYaw : npc.curRotY;
            const toH = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - baseYaw;
            const wrap = Math.atan2(Math.sin(toH), Math.cos(toH));
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.max(-0.88, Math.min(0.88, wrap)), 10, dt);
            if (seatedTalk) {
              npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, Math.max(-0.32, Math.min(0.32, wrap * 0.45)), 8, dt);
            }
          }
        } else {
          // Spokojna dyskusja nad stołem konferencyjnym (dłonie ponad blatem!)
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.78 + wv * 0.14, 10, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.14 + wv * 0.1, 10, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.06 + Math.cos(timeSec * 6) * 0.12, 10, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.66 - wv * 0.06, 10, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.14, 10, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.18, 10, dt);
          if (npc.meetingLookX !== null) {
            const toT = Math.atan2(npc.meetingLookX - npc.curX, npc.meetingLookZ - npc.curZ) - npc.seatRotY;
            const wrap = Math.atan2(Math.sin(toT), Math.cos(toT));
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, Math.max(-0.6, Math.min(0.6, wrap)) + Math.sin(timeSec * 2.4) * 0.12, 8, dt);
          }
        }
        npc.headGroup.rotation.x = Math.sin(timeSec * 7.0) * 0.07;
      } else if (!heroTakingSeat && npc.isSeatedNPC) {
        if (playerDist > 22 && npc._poseInit) return;
        npc._poseInit = true;
        applySitPose(npc, npc.y, dt);
        const sd = npc.animSeed || (ni * 3.17);
        const breath = Math.sin(timeSec * (1.55 + (sd % 0.7)) + sd);
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.9 + breath * 0.012, 8, dt);
        npc.torsoGroup.rotation.z = damp(npc.torsoGroup.rotation.z, 0, 8, dt);
        let trackYaw = null;
        if (trackPlayer) {
          const toH = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - npc.seatRotY;
          const wrapH = Math.atan2(Math.sin(toH), Math.cos(toH));
          if (Math.abs(wrapH) < 1.35) trackYaw = Math.max(-0.82, Math.min(0.82, wrapH));
        }
        if (npc.isMeeting) {
          // Uczestnik spotkania: zdesynchronizowany oddech, dłonie ponad blatem i śledzenie wzrokiem!
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.11 + Math.sin(timeSec * 0.6 + sd) * 0.03, 8, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.66 + breath * 0.025, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.66 - breath * 0.025, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.14, 8, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.14, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.16, 8, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.16, 8, dt);
          let targetHeadY = Math.sin(timeSec * (0.62 + (sd % 0.4)) + sd) * 0.34;
          if (trackYaw !== null && playerDist < 3.6) {
            targetHeadY = trackYaw;
          } else if (npc.meetingLookX !== null) {
            const toS = Math.atan2(npc.meetingLookX - npc.curX, npc.meetingLookZ - npc.curZ) - npc.seatRotY;
            const wrap = Math.atan2(Math.sin(toS), Math.cos(toS));
            targetHeadY = Math.max(-0.65, Math.min(0.65, wrap));
          }
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, targetHeadY, 5, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.05 + Math.sin(timeSec * 1.3 + sd) * 0.05, 5, dt);
        } else if (playerNoticed) {
          // ★ Wyraźna pauza 2.6s po wejściu i spojrzeniu: prostuje się i patrzy na gracza!
          npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, -0.02, 8, dt);
          npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.34, 8, dt);
          npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.34, 8, dt);
          npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.08, 8, dt);
          npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.08, 8, dt);
          npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.18, 8, dt);
          npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.18, 8, dt);
          const lookY = trackYaw !== null ? trackYaw : 0;
          npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, lookY, 9, dt);
          npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, -0.02 + breath * 0.02, 8, dt);
        } else {
          // ★ Zdesynchronizowany, losowany cykl pracy przy biurku (6 stanów, indywidualne tempo + śledzenie gracza wzrokiem!)
          npc.deskModeTimer -= dt;
          if (npc.deskModeTimer <= 0) {
            const prevMode = npc.deskMode;
            let nxt = prevMode;
            for (let tries = 0; tries < 5 && nxt === prevMode; tries++) {
              nxt = deskModesCycle[Math.floor(Math.random() * deskModesCycle.length)];
            }
            npc.deskMode = nxt;
            npc.deskModeTimer = nxt === "typing" ? (2.8 + Math.random() * 4.0)
              : nxt === "mouse" ? (2.0 + Math.random() * 2.8)
              : nxt === "read_doc" ? (2.4 + Math.random() * 2.6)
              : nxt === "stretch" ? (1.9 + Math.random() * 1.4)
              : (2.0 + Math.random() * 2.4);
          }
          const tSpd = npc.typeSpeed || 1.0;
          const mSpd = npc.mouseSpeed || 1.0;
          // Subtelne śledzenie gracza wzrokiem (nawet podczas pracy, z okazjonalnym zerkaniem na monitor!)
          const eyeGlance = trackYaw !== null && Math.sin(timeSec * 0.7 + sd) > -0.45 ? trackYaw : null;
          if (npc.deskMode === "typing") {
            const kL = Math.sin(timeSec * 12.5 * tSpd + sd * 1.7);
            const kR = Math.cos(timeSec * 14.5 * tSpd + sd * 2.3);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.16, 8, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.72 + kL * 0.032, 12, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.18 + kL * 0.025, 12, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.16 + kL * 0.1, 14, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.72 + kR * 0.032, 12, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.18 + kR * 0.025, 12, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.16 + kR * 0.1, 14, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : Math.sin(timeSec * 0.95 + sd) * 0.16, 6, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.1 + breath * 0.025, 6, dt);
          } else if (npc.deskMode === "mouse") {
            const mx = Math.sin(timeSec * 2.5 * mSpd + sd);
            const mz = Math.cos(timeSec * 1.8 * mSpd + sd * 0.7);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.15, 8, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.76 + mz * 0.035, 10, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, -0.28 + mx * 0.055, 10, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.08 + mz * 0.06, 10, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.60, 8, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.12, 8, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.24, 8, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : (-0.06 + mx * 0.08), 6, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.06 + breath * 0.02, 6, dt);
          } else if (npc.deskMode === "read_doc") {
            // Pochylenie i uważne czytanie dokumentu/monitora od lewej do prawej
            const scan = Math.sin(timeSec * 1.35 + sd);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.19, 6, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.62, 8, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.12, 8, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.24, 8, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.62, 8, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.12, 8, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.24, 8, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : scan * 0.24, 5, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.14 + Math.cos(timeSec * 1.1 + sd) * 0.03, 5, dt);
          } else if (npc.deskMode === "stretch") {
            // Odchylenie w fotelu i rozluźnienie ramion / karku
            const tilt = Math.sin(timeSec * 1.6 + sd);
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, -0.1, 6, dt);
            npc.torsoGroup.rotation.z = damp(npc.torsoGroup.rotation.z, tilt * 0.04, 6, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.25, 6, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, -0.18, 6, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.95, 6, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.25, 6, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, 0.18, 6, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.95, 6, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : tilt * 0.28, 5, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, -0.06, 5, dt);
          } else if (npc.deskMode === "think_chin") {
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.03, 6, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -1.08, 8, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.34, 8, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.88, 8, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.58, 6, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.12, 6, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.24, 6, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : Math.sin(timeSec * 0.72 + sd) * 0.16, 5, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, 0.04 + Math.sin(timeSec * 1.2 + sd) * 0.05, 5, dt);
          } else {
            npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, -0.05, 6, dt);
            npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -1.92, 7, dt);
            npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.32, 7, dt);
            npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -1.78, 7, dt);
            npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -1.92, 7, dt);
            npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.32, 7, dt);
            npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -1.78, 7, dt);
            npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, eyeGlance !== null ? eyeGlance : Math.sin(timeSec * 0.85 + sd) * 0.14, 5, dt);
            npc.headGroup.rotation.x = damp(npc.headGroup.rotation.x, -0.08 + breath * 0.04, 5, dt);
          }
        }
      } else {
        if (npc.isSeatedNow) applySitPose(npc, npc.y, dt);
        else applyStandPose(npc, npc.y, dt);
        const breath = Math.sin(timeSec * 1.65 + ni * 0.9);
        const sway = Math.sin(timeSec * 0.65 + ni * 1.7);
        npc.torsoGroup.position.y = damp(npc.torsoGroup.position.y, 0.9 + breath * 0.01, 8, dt);
        npc.torsoGroup.rotation.x = damp(npc.torsoGroup.rotation.x, 0.01 * breath, 8, dt);
        npc.torsoGroup.rotation.z = damp(npc.torsoGroup.rotation.z, sway * 0.018, 6, dt);
        npc.torsoGroup.rotation.y = damp(npc.torsoGroup.rotation.y, sway * 0.03, 6, dt);
        npc.leftArm.rotation.x = damp(npc.leftArm.rotation.x, -0.06 + breath * 0.02, 8, dt);
        npc.rightArm.rotation.x = damp(npc.rightArm.rotation.x, -0.06 - breath * 0.02, 8, dt);
        npc.leftArm.rotation.z = damp(npc.leftArm.rotation.z, 0.06, 8, dt);
        npc.rightArm.rotation.z = damp(npc.rightArm.rotation.z, -0.06, 10, dt);
        npc.leftElbow.rotation.x = damp(npc.leftElbow.rotation.x, -0.2, 8, dt);
        npc.rightElbow.rotation.x = damp(npc.rightElbow.rotation.x, -0.2, 8, dt);
        let headLookY = Math.sin(timeSec * 0.9 + ni) * 0.24;
        if (trackPlayer && activeHero && playerDist < 4.5) {
          const toH = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - npc.curRotY;
          const wrapH = Math.atan2(Math.sin(toH), Math.cos(toH));
          if (Math.abs(wrapH) < 1.5) headLookY = Math.max(-0.78, Math.min(0.78, wrapH));
        }
        npc.headGroup.rotation.y = damp(npc.headGroup.rotation.y, headLookY, 6, dt);
      }

      // ★ Post-pose overlay bez kumulacji (odejmowany na początku kolejnej klatki + twardy clamp tułowia!)
      npc.passTilt = damp(npc.passTilt || 0, npc.passTiltTarget || 0, 7.5, dt);
      const ov = { tx: 0, ty: 0, tz: 0, py: 0, lax: 0, laz: 0, rax: 0, raz: 0, lex: 0, rex: 0, hy: 0, hz: 0 };
      let hasOv = false;
      if (Math.abs(npc.passTilt) > 0.02 && !npc.isSeatedNow && !npc.isSeatedNPC) {
        ov.ty += npc.passTilt * 0.14;
        ov.tz += npc.passTilt * 0.03;
        ov.laz -= 0.03 * Math.abs(npc.passTilt);
        ov.raz += 0.03 * Math.abs(npc.passTilt);
        hasOv = true;
      }
      if (npc.shovedTimer > 0 && !npc.isSeatedNow) {
        const maxT = npc.shoveMax || 0.85;
        const p = Math.max(0, Math.min(1, 1 - npc.shovedTimer / maxT));
        const env = p < 0.22 ? Math.sin((p / 0.22) * Math.PI * 0.5) : Math.pow(Math.cos(((p - 0.22) / 0.78) * Math.PI * 0.5), 1.35);
        const sgn = npc.shoveSideSign || 1;
        ov.tz += sgn * 0.13 * env;
        ov.tx -= 0.06 * env;
        ov.ty -= sgn * 0.14 * env;
        ov.py -= 0.012 * env;
        ov.lax -= 0.20 * env;
        ov.rax -= 0.20 * env;
        ov.laz += 0.22 * env;
        ov.raz -= 0.22 * env;
        ov.lex -= 0.22 * env;
        ov.rex -= 0.22 * env;
        ov.hz -= sgn * 0.04 * env;
        hasOv = true;
        npc.leftLeg.rotation.z = damp(npc.leftLeg.rotation.z || 0, sgn > 0 ? 0.06 * env : 0.02 * env, 14, dt);
        npc.rightLeg.rotation.z = damp(npc.rightLeg.rotation.z || 0, sgn > 0 ? -0.02 * env : -0.06 * env, 14, dt);
        if (activeHero && activeFloor === npcFloor) {
          const toP = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - npc.curRotY;
          const wrapP = Math.atan2(Math.sin(toP), Math.cos(toP));
          ov.hy = Math.max(-0.55, Math.min(0.55, wrapP)) * env * 0.65;
        }
      } else if (npc.bumpBrushTimer > 0 && !npc.isSeatedNow) {
        const maxB = npc.bumpMax || 0.72;
        const p = Math.max(0, Math.min(1, 1 - npc.bumpBrushTimer / maxB));
        const env = Math.sin(p * Math.PI);
        const sgn = npc.bumpSideSign || 1;
        ov.ty += sgn * 0.16 * env;
        ov.tz += sgn * 0.05 * env;
        ov.tx -= 0.025 * env;
        if (sgn >= 0) {
          ov.rax -= 0.42 * env;
          ov.raz -= 0.10 * env;
          ov.rex -= 0.52 * env;
        } else {
          ov.lax -= 0.42 * env;
          ov.laz += 0.10 * env;
          ov.lex -= 0.52 * env;
        }
        if (activeHero && activeFloor === npcFloor) {
          const toP = Math.atan2(activeHero.x3d - npc.curX, activeHero.z3d - npc.curZ) - npc.curRotY;
          const wrapP = Math.atan2(Math.sin(toP), Math.cos(toP));
          ov.hy = Math.max(-0.45, Math.min(0.45, wrapP)) * env * 0.55;
        }
        hasOv = true;
      } else {
        if (npc.leftLeg) npc.leftLeg.rotation.z = damp(npc.leftLeg.rotation.z || 0, 0, 10, dt);
        if (npc.rightLeg) npc.rightLeg.rotation.z = damp(npc.rightLeg.rotation.z || 0, 0, 10, dt);
        if (npc.headGroup) npc.headGroup.rotation.z = damp(npc.headGroup.rotation.z || 0, 0, 10, dt);
      }
      if (hasOv) applyPoseOverlay(npc, ov);
    });

    // ★ Twarda separacja fizyczna pracowników:
    //   - stojący / rozmawiający NIGDY się nie popychają bez ruchu nóg!
    //   - gdy jeden stoi a drugi idzie, omija TYLKO idący!
    //   - każdy ruch przechodzi przez canWalkerMove (twarda ochrona przed ścianami!)
    {
      const _isStationaryWalker = (w) =>
        w.subPhase === "chatting" || w.subPhase === "brew" || w.subPhase === "sip" ||
        w.subPhase === "stall" || w.subPhase === "wash" || w.subPhase === "glance" ||
        w.talkingToPlayerTimer > 0 || (w.walkSpeedCur || 0) < 0.14;
      const activeWalkers = [];
      for (let wi = 0; wi < corridorWalkers.length; wi++) {
        const w = corridorWalkers[wi];
        if (!w || w.fallTimer > 0 || w.isSeatedNow || w.walkerFloor !== activeFloor) continue;
        // Auto-uwolnienie jeśli jakikolwiek spacerowicz znalazł się za blisko ściany (< 0.30m)
        const flW = _wallsByFloor[activeFloor];
        if (flW) {
          for (let wi2 = 0; wi2 < flW.length; wi2++) {
            const seg = flW[wi2];
            const dW = distToSegment2D(w.curX, w.curZ, seg.x1, seg.z1, seg.x2, seg.z2);
            if (dW < 0.30) {
              const abx = seg.x2 - seg.x1, abz = seg.z2 - seg.z1;
              const lSq = abx * abx + abz * abz || 1;
              const t = Math.max(0, Math.min(1, ((w.curX - seg.x1) * abx + (w.curZ - seg.z1) * abz) / lSq));
              const cx = seg.x1 + t * abx, cz = seg.z1 + t * abz;
              const ox = w.curX - cx, oz = w.curZ - cz;
              const od = Math.hypot(ox, oz) || 1;
              const push = 0.36 - dW;
              pushCorridorWalker(w, (ox / od) * push, (oz / od) * push);
            }
          }
        }
        activeWalkers.push(w);
      }
      const minWW = 0.54;
      for (let i = 0; i < activeWalkers.length; i++) {
        const a = activeWalkers[i];
        const aStat = _isStationaryWalker(a);
        for (let j = i + 1; j < activeWalkers.length; j++) {
          const b = activeWalkers[j];
          const bStat = _isStationaryWalker(b);
          const dx = a.curX - b.curX;
          const dz = a.curZ - b.curZ;
          const d = Math.hypot(dx, dz);
          const isChatPair = a.activity === "chat" && a.chatPartner === b;
          // Dwaj stojący / rozmawiający ludzie NIE popychają się i nie dostają przechyłu mijania!
          if (aStat && bStat) {
            if (d < (isChatPair ? 0.62 : 0.60)) {
              const nx = d > 0.005 ? dx / d : (i % 2 === 0 ? 1 : -1);
              const nz = d > 0.005 ? dz / d : 0;
              const ov = ((isChatPair ? 0.64 : 0.62) - d) * 0.45;
              pushCorridorWalker(a, nx * ov, nz * ov);
              pushCorridorWalker(b, -nx * ov, -nz * ov);
            }
            continue;
          }
          if (d < 1.10) {
            if (!aStat) a.passTiltTarget = 1;
            if (!bStat) b.passTiltTarget = 1;
          }
          if (d < minWW) {
            const nx = d > 0.005 ? dx / d : (i % 2 === 0 ? 1 : -1);
            const nz = d > 0.005 ? dz / d : (i % 2 === 0 ? 0 : 1);
            const ov = (minWW - d);
            const sx = nx - nz * 0.65, sz = nz + nx * 0.65;
            if (!aStat && bStat) {
              pushCorridorWalker(a, sx * ov * 0.78, sz * ov * 0.78);
            } else if (aStat && !bStat) {
              pushCorridorWalker(b, -sx * ov * 0.78, -sz * ov * 0.78);
            } else {
              const ax0 = a.curX, az0 = a.curZ;
              const bx0 = b.curX, bz0 = b.curZ;
              pushCorridorWalker(a, sx * ov * 0.48, sz * ov * 0.48);
              pushCorridorWalker(b, -sx * ov * 0.48, -sz * ov * 0.48);
              const aMoved = Math.hypot(a.curX - ax0, a.curZ - az0);
              const bMoved = Math.hypot(b.curX - bx0, b.curZ - bz0);
              if (aMoved < 0.01 && bMoved < ov * 0.7) pushCorridorWalker(b, -nx * ov * 0.55, -nz * ov * 0.55);
              else if (bMoved < 0.01 && aMoved < ov * 0.7) pushCorridorWalker(a, nx * ov * 0.55, nz * ov * 0.55);
            }
          }
        }
        for (let ni = 0; ni < npcList.length; ni++) {
          const s = npcList[ni];
          if (!s || s.isCorridorWalker || Math.round(s.y / FLOOR_H) !== activeFloor) continue;
          const dx = a.curX - s.curX;
          const dz = a.curZ - s.curZ;
          const d = Math.hypot(dx, dz);
          if (d < 0.70) {
            const nx = d > 0.005 ? dx / d : 0;
            const nz = d > 0.005 ? dz / d : 1;
            pushCorridorWalker(a, nx * (0.72 - d), nz * (0.72 - d));
          }
        }
        for (let hi = 0; hi < state.heroes.length; hi++) {
          const h = state.heroes[hi];
          if (!h || h.floor !== activeFloor || h.isSitting || h.aiPhase === "riding_elev") continue;
          const dx = a.curX - h.x3d;
          const dz = a.curZ - h.z3d;
          const d = Math.hypot(dx, dz);
          if (d < 0.78) {
            const nx = d > 0.005 ? dx / d : 0;
            const nz = d > 0.005 ? dz / d : 1;
            const push = Math.min(1, 8 * dt) * (0.78 - d);
            // Stojącego i rozmawiającego NPC-a odsuwa dopiero idący gracz/bohater
            if (!aStat || h.isMoving) {
              pushCorridorWalker(a, (nx - nz * 0.8) * push, (nz + nx * 0.8) * push);
            }
            if (h.id === state.selectedHeroId) {
              if (h.isMoving) {
                triggerPlayerShove(a, nx, nz);
              } else if (!aStat && (a.walkSpeedCur || 0) > 0.22) {
                triggerPlayerBumped(a.curX, a.curZ, a);
              }
            }
          }
        }
        a.group.position.x = a.curX;
        a.group.position.z = a.curZ;
      }
    }

    const mirekHero = state.heroes.find((x) => x.id === "mirek");
    const mirekSwagCam = mirekHero && mirekHero.isSmoking && state.selectedHeroId === "mirek";
    const taskCamActive = activeHero && activeHero.aiPhase === "working" && !camState.switching;

    state.heroes.forEach((h, hi) => {
      const hm = heroMeshes[h.id];
      if (!hm) return;
      clearPoseOverlay(hm);
      hm.group.position.x = h.x3d;
      hm.group.position.z = h.z3d;
      if (h.isSitting && h.seatInfo?.chair && activeHero && h !== activeHero) {
        const facing = h.facePlayerTimer > 0 && activeHero.floor === h.floor;
        const yaw = facing ? Math.atan2(activeHero.x3d - h.x3d, activeHero.z3d - h.z3d) : h.seatInfo.rotY;
        h.rotY = dampAngle(h.rotY, yaw, 6, dt);
      }
      hm.group.rotation.y = h.rotY || 0;
      if (state.dialogueOpen && state.dialogueFocus === h.id && h !== activeHero && !h.isSitting) {
        const yaw = Math.atan2(activeHero.x3d - h.x3d, activeHero.z3d - h.z3d);
        h.rotY = hm.group.rotation.y = dampAngle(h.rotY, yaw, 7, dt);
      }
      hm.group.visible = (state.dialogueOpen && state.dialogueFocus === h.id) || camState.switching || h.id !== state.selectedHeroId || (h.id === "mirek" && h.isSmoking) || (h.id === state.selectedHeroId && h.aiPhase === "working");
      updateBlink(hm, timeSec);
      if (h.fallTimer > 0) {
        animateFall(h, hm, h.y3d, dt);
        return;
      }
      hm.carryBoxes.visible = h.busyTimer > 0;
      if (hm.phoneProp) hm.phoneProp.visible = !!h.afk;

      if (hm.bubbleTimer > 0) {
        hm.bubbleTimer -= dt;
        if (hm.bubbleTimer <= 0 && hm.bubbleSprite) { removeBubble(hm); }
      }
      if (hm.labelSprite && h.id !== state.selectedHeroId) {
        const hDist = activeHero ? Math.hypot(h.x3d - activeHero.x3d, h.z3d - activeHero.z3d) : 0;
        const sameFl = !activeHero || h.floor === activeHero.floor;
        const losH = sameFl && activeHero && hDist < 7.2 ? hasLineOfSight(activeFloor, activeHero.x3d, activeHero.z3d, h.x3d, h.z3d) : false;
        const hOp = !losH || hDist > 7.2 ? 0 : (hDist < 3.6 ? 0.94 : ((7.2 - hDist) / 3.6) * 0.78);
        hm.labelSprite.visible = !state.dialogueOpen && hOp > 0.04;
        if (hm.labelSprite.visible) hm.labelSprite.material.opacity = damp(hm.labelSprite.material.opacity, hOp, 10, dt);
      }

      // Realistyczna, swobodna animacja palenia Mirka (bez tańca — naturalne zaciągnięcie, wydech, strząsanie popiołu i luźne ruchy!)
      if (h.id === "mirek" && hm.swagExtras) {
        const sx = hm.swagExtras;
        sx.cigGroup.visible = !!h.isSmoking;
        sx.smokeGroup.visible = !!h.isSmoking && (camState.switching || activeFloor === h.floor);
        sx.swagShades.visible = !!h.isSmoking;
        sx.goldChain.visible = !!h.isSmoking;
        if (h.isSmoking && !(h.interactAnim?.timer > 0)) {
          applyStandPose(hm, h.y3d, dt, true);
          // 10.5s naturalny cykl palenia:
          // 0.0–3.2 luz (fajka niżej, rozglądanie) | 3.2–5.2 podniesienie do ust + zaciągnięcie | 5.4–6.8 opuszczenie + spokojny wydech | 7.3–8.1 strząśnięcie popiołu | 8.1–10.5 luźny postój
          const cyc = timeSec % 10.5;
          let inhaleAmt = 0;
          if (cyc >= 3.0 && cyc < 3.7) {
            const t = (cyc - 3.0) / 0.7;
            inhaleAmt = t * t * (3 - 2 * t);
          } else if (cyc >= 3.7 && cyc < 4.7) {
            inhaleAmt = 1.0;
          } else if (cyc >= 4.7 && cyc < 5.45) {
            const t = 1 - (cyc - 4.7) / 0.75;
            inhaleAmt = t * t * (3 - 2 * t);
          }
          const puffing = cyc >= 3.65 && cyc < 4.75;
          const exhaling = cyc >= 5.5 && cyc < 6.95;
          const ashFlick = cyc >= 7.35 && cyc < 8.05 ? Math.sin(((cyc - 7.35) / 0.7) * Math.PI * 4) * 0.14 : 0;

          // Subtelny żar (bez wielkiej żółtej kulki)
          const hot = puffing ? 0.55 + Math.sin(timeSec * 8) * 0.2 : inhaleAmt * 0.2;
          sx.emberMat.color.setHex(hot > 0.45 ? 0xfb923c : 0xea580c);
          sx.emberGlowMat.opacity = 0.08 + hot * 0.34;
          sx.emberGlow.scale.setScalar(0.65 + hot * 0.5);

          // Swobodne, codzienne ruchy ciała (przenoszenie ciężaru z nogi na nogę, oddychanie, rozglądanie się po dziedzińcu)
          const weightShift = Math.sin(timeSec * 0.55);
          const breath = Math.sin(timeSec * 1.45);
          const glance = Math.sin(timeSec * 0.42 + 0.6) * 0.36;
          const nodChill = cyc > 8.2 && cyc < 9.6 ? Math.sin(((cyc - 8.2) / 1.4) * Math.PI) * 0.08 : 0;

          const ty = 0.896 + breath * 0.008 - Math.abs(weightShift) * 0.006;
          const trx = 0.015 + breath * 0.012 + (inhaleAmt * 0.025) + (exhaling ? -0.02 : 0);
          const tryaw = weightShift * 0.065;
          const trz = weightShift * 0.032;
          const hrx = -0.01 + nodChill - (exhaling ? 0.06 : 0) + (inhaleAmt * 0.02);
          const hry = glance * (1 - inhaleAmt * 0.72);
          const hrz = -weightShift * 0.025;

          // Lewa ręka naturalnie z boku / lekko zgięta (okazjonalnie drapie się lub kładzie na biodrze)
          const checkStretch = cyc > 0.9 && cyc < 2.3 ? Math.sin(((cyc - 0.9) / 1.4) * Math.PI) : 0;
          const lAx = -0.08 + breath * 0.02 - checkStretch * 0.22;
          const lAz = -0.06 - weightShift * 0.025 - checkStretch * 0.14;
          const lEx = -0.26 - checkStretch * 0.58;

          // Prawa ręka z papierosem: dokładny solver FK prosto do ust podczas zaciągania, swobodna pozycja na wysokości klatki w przerwach!
          const rAx = -0.50 + (-1.92 - (-0.50)) * inhaleAmt + ashFlick;
          const rAy = -0.22 + (-0.785 - (-0.22)) * inhaleAmt;
          const rAz = -0.08 + (-0.175 - (-0.08)) * inhaleAmt;
          const rEx = -0.92 + (-1.484 - (-0.92)) * inhaleAmt - Math.abs(ashFlick) * 0.45;

          // Nogi uziemione, delikatne ugięcie nogi odciążonej
          const lLx = 0.015 * weightShift;
          const rLx = -0.015 * weightShift;
          const lKx = 0.03 + Math.max(0, weightShift) * 0.06;
          const rKx = 0.03 + Math.max(0, -weightShift) * 0.06;

          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, ty, 8, dt);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, trx, 7, dt);
          hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, tryaw, 7, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, trz, 7, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, hrx, 7, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, hry, 5, dt);
          hm.headGroup.rotation.z = damp(hm.headGroup.rotation.z, hrz, 6, dt);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, lAx, 8, dt);
          hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, lAz, 8, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, lEx, 8, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, rAx, 9, dt);
          hm.rightArm.rotation.y = damp(hm.rightArm.rotation.y, rAy, 9, dt);
          hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, rAz, 9, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, rEx, 9, dt);
          hm.leftLeg.rotation.x = damp(hm.leftLeg.rotation.x, lLx, 8, dt);
          hm.rightLeg.rotation.x = damp(hm.rightLeg.rotation.x, rLx, 8, dt);
          hm.leftKnee.rotation.x = damp(hm.leftKnee.rotation.x, lKx, 8, dt);
          hm.rightKnee.rotation.x = damp(hm.rightKnee.rotation.x, rKx, 8, dt);

          // Aktualizacja macierzy i POZIOME celowanie papierosa (filtr przy ustach/palcach, żar skierowany naturalnie w przód, nigdy do góry jak różdżka!)
          hm.group.updateMatrixWorld(true);
          const bodyYaw = hm.group.rotation.y + hm.torsoGroup.rotation.y;
          const headYaw = bodyYaw + hm.headGroup.rotation.y;
          const headFwdX = Math.sin(headYaw);
          const headFwdZ = Math.cos(headYaw);
          const sideX = Math.cos(bodyYaw);
          const sideZ = -Math.sin(bodyYaw);
          sx.cigGroup.getWorldPosition(_v6);
          const aimX = _v6.x + (headFwdX * 0.92 + sideX * 0.25) * 0.5;
          const aimY = _v6.y + (inhaleAmt > 0.3 ? -0.04 : 0.03);
          const aimZ = _v6.z + (headFwdZ * 0.92 + sideZ * 0.25) * 0.5;
          sx.cigGroup.lookAt(aimX, aimY, aimZ);

          // Pobierz dokładną pozycję żaru i ust PO ustawieniu kąta papierosa!
          hm.group.updateMatrixWorld(true);
          sx.emberTip.getWorldPosition(_v4);
          sx.mouthAnchor.getWorldPosition(_v5);

          // Delikatne smużki dymu z końcówki papierosa
          sx.cigSmokePuffs.forEach((pf, pi) => {
            if (!pf.init) {
              pf.init = true;
              pf.age = pi / sx.cigSmokePuffs.length;
              pf.x = _v4.x; pf.y = _v4.y; pf.z = _v4.z;
            }
            pf.age += dt * 0.58;
            if (pf.age >= 1.0) {
              pf.age = 0;
              pf.x = _v4.x; pf.y = _v4.y; pf.z = _v4.z;
            }
            const a = pf.age;
            const driftX = Math.sin(timeSec * 1.4 + pi * 1.7) * 0.06 * a + 0.06 * a;
            const driftZ = Math.cos(timeSec * 1.1 + pi * 1.3) * 0.04 * a;
            pf.mesh.position.set(pf.x + driftX, pf.y + a * 0.52, pf.z + driftZ);
            pf.mesh.scale.setScalar(0.32 + a * 1.45);
            pf.mesh.material.opacity = (1 - a) * (0.1 + hot * 0.09);
          });

          // Miękki, półprzezroczysty wydech dymu z ust (nie ciężkie szare kule!)
          sx.exhaleTimer -= dt;
          if (exhaling && sx.exhaleTimer <= 0) {
            sx.exhaleTimer = 0.1;
            const slot = sx.mouthSmokePuffs.find((m) => m.age >= 1.0) || sx.mouthSmokePuffs[0];
            if (slot) {
              slot.age = 0;
              slot.x = _v5.x + headFwdX * 0.03;
              slot.y = _v5.y;
              slot.z = _v5.z + headFwdZ * 0.03;
              slot.vx = headFwdX * (0.5 + Math.random() * 0.18) + (Math.random() - 0.5) * 0.12;
              slot.vy = 0.14 + Math.random() * 0.12;
              slot.vz = headFwdZ * (0.5 + Math.random() * 0.18) + (Math.random() - 0.5) * 0.12;
            }
          }
          sx.mouthSmokePuffs.forEach((pf) => {
            if (pf.age < 1.0) {
              pf.age += dt * 0.68;
              const a = Math.min(1, pf.age);
              const drag = 1 - a * 0.58;
              pf.x += pf.vx * dt * drag;
              pf.y += (pf.vy + a * 0.28) * dt;
              pf.z += pf.vz * dt * drag;
              pf.mesh.position.set(pf.x + Math.sin(timeSec * 1.9 + pf.seed) * 0.03 * a, pf.y, pf.z);
              pf.mesh.scale.setScalar(0.45 + a * 2.1);
              pf.mesh.material.opacity = Math.sin((1 - a) * Math.PI * 0.5) * (a < 0.2 ? a / 0.2 : 1) * 0.24;
            } else {
              pf.mesh.material.opacity = 0;
            }
          });
          return;
        } else {
          hm.rightArm.rotation.y = damp(hm.rightArm.rotation.y, 0, 10, dt);
          if (sx.cigSmokePuffs[0] && sx.cigSmokePuffs[0].init) {
            sx.cigSmokePuffs.forEach((pf) => { pf.init = false; pf.mesh.material.opacity = 0; });
            sx.mouthSmokePuffs.forEach((pf) => { pf.age = 1.5; pf.mesh.material.opacity = 0; });
          }
        }
      }

      // Reset przechyłów po wyjściu z trybu fajki
      if (h.interactAnim && h.interactAnim.timer > 0) {
        h.interactAnim.timer = Math.max(0, h.interactAnim.timer - dt);
        const ia = h.interactAnim;
        const p = 1 - ia.timer / Math.max(0.1, ia.maxTimer);
        if (ia.type === "throw_item" && p >= 0.45 && h.heldItem) releaseHeldItem(h, ia.dir);
        if (ia.type === "toss_trash" && p >= 0.38 && !ia.tossed) {
          releasePaper(h, ia.binTarget);
          ia.tossed = true;
        }
        if (ia.timer <= 0 && (ia.type === "drink_coffee" || ia.type === "microwave_take")) {
          h.heldItem = ia.type === "drink_coffee" ? "cup" : "paper";
        }
        const sw = Math.sin(p * Math.PI);
        applyStandPose(hm, h.y3d, dt);
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 - (ia.type === "drawer_pull" || ia.type === "box_lift" ? sw * 0.08 : 0), 12, dt);
        hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, ia.type === "look_art" ? -0.06 * sw : (ia.type === "drawer_pull" || ia.type === "box_lift" || ia.type === "swap_toner" ? 0.16 * sw : 0.06 * sw), 12, dt);
        if (ia.type === "throw_item") {
          const pull = p < 0.45 ? Math.sin(p * Math.PI / 0.45) : 0;
          hm.torsoGroup.rotation.y = 0.38 * pull - 0.26 * sw;
          hm.rightArm.rotation.x = 0.65 * pull - 1.55 * sw;
          hm.rightElbow.rotation.x = -1.35 * pull - 0.14 * sw;
          hm.leftArm.rotation.x = -0.55 * pull + 0.25 * sw;
        } else if (ia.type === "door_pull" || ia.type === "press_btn" || ia.type === "shred" || ia.type === "scan_doc" || ia.type === "spin_chair") {
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.15 * sw, 14, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.45 * sw, 14, dt);
        } else if (ia.type === "slide_hand") {
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.05 * sw, 14, dt);
          hm.rightArm.rotation.z = Math.sin(p * Math.PI * 2) * 0.35;
        } else if (ia.type === "drink" || ia.type === "water_pour") {
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.35 * sw, 12, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.05 * sw, 12, dt);
        } else if (ia.type === "swap_toner" || ia.type === "box_lift" || ia.type === "drawer_pull" || ia.type === "push_cart") {
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -1.12 * sw, 12, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.12 * sw, 12, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.65 * sw, 12, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.65 * sw, 12, dt);
        } else if (ia.type === "look_art") {
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, -0.22 * sw, 10, dt);
        }
        if (ia.timer <= 0) h.interactAnim = null;
      } else if (h.busyTimer > 0) {
        // Noszenie 4 pudeł papieru od Kingi
        applyStandPose(hm, h.y3d, dt);
        const bob = h.isMoving ? Math.abs(Math.sin(timeSec * 10)) * 0.04 : Math.sin(timeSec * 2) * 0.01;
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + bob, 10, dt);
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
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + Math.sin(timeSec * 1.8) * 0.01, 8, dt);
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
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + Math.sin(timeSec * 2.5) * 0.02, 8, dt);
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
          // Realistyczne siedzenie i cykl pracy NAD klawiaturą/myszką/chwilą namysłu (zero rąk w blacie!)
          applySitPose(hm, h.y3d, dt);
          const phase = Math.floor((timeSec + hi * 1.9) / 3.4) % 3;
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + Math.sin(timeSec * 2.2) * 0.012, 8, dt);
          if (phase === 0) {
            const typeL = Math.sin(timeSec * 16 + hi);
            const typeR = Math.cos(timeSec * 18 + hi);
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.16, 8, dt);
            hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.72 + typeL * 0.03, 14, dt);
            hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.18, 12, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.72 + typeR * 0.03, 14, dt);
            hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.18, 12, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.16 + typeL * 0.11, 16, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.16 + typeR * 0.11, 16, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.1 + Math.sin(timeSec * 2.6) * 0.03, 8, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 1.5 + hi) * 0.14, 8, dt);
          } else if (phase === 1) {
            const mv = Math.sin(timeSec * 3.0 + hi);
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.15, 8, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.76 + Math.cos(timeSec * 2.2) * 0.03, 10, dt);
            hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, -0.28 + mv * 0.05, 10, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.08, 10, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.60, 8, dt);
            hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.12, 8, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.24, 8, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.07, 8, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, -0.06 + mv * 0.06, 8, dt);
          } else {
            // Chwila namysłu: dłoń przy brodzie!
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.03, 6, dt);
            hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -1.08, 8, dt);
            hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.34, 8, dt);
            hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.88, 8, dt);
            hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.58, 6, dt);
            hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.12, 6, dt);
            hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.24, 6, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, 0.04, 6, dt);
            hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 0.9 + hi) * 0.14, 6, dt);
          }
        }
      } else if (h.isSitting && h.seatInfo?.stallId) {
        applyToiletPose(hm, h.y3d, dt, timeSec);
      } else if (h.isSitting) {
        // Realistyczna animacja siedzenia na dowolnym krześle / fotelu przy biurku
        applySitPose(hm, h.y3d, dt);
        const isDesk = h.seatInfo?.isDesk && !h.facePlayerTimer;
        const br = Math.sin(timeSec * 1.5 + hi);
        hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + br * 0.008, 8, dt);
        hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, isDesk ? 0.12 : -0.02, 8, dt);
        hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, 0, 8, dt);
        hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, 0, 8, dt);
        if (isDesk) {
          const tp = Math.sin(timeSec * 8 + hi);
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.72 + tp * 0.025, 10, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.72 - tp * 0.025, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.16, 10, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.16, 10, dt);
        } else {
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.42, 8, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.42, 8, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -1.08, 8, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -1.08, 8, dt);
        }
        hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, isDesk ? 0.08 : 0.0, 6, dt);
        hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, Math.sin(timeSec * 0.7 + hi) * 0.12, 6, dt);
      } else {
        if (h.isMoving) {
          applyStandPose(hm, h.y3d, dt, true);
          const sprinting = h.buffTimer > 0;
          const spd = h._curSpeed !== undefined ? h._curSpeed : (sprinting ? 4.2 : 3.0);
          const spdNorm = Math.max(0.45, Math.min(1.45, spd / 3.0));
          const freq = (sprinting ? 8.0 : 6.0) * Math.min(1.22, spdNorm);
          const amp = (sprinting ? 0.56 : 0.44) * Math.min(1.12, spdNorm);
          hm.walkPhase += dt * freq;
          const p = hm.walkPhase;
          const sA = Math.sin(p);
          const legSwing = sA * amp;
          // Miękkie dampowanie nóg i rąk — brak szarpnięć przy ruszaniu i zatrzymywaniu!
          hm.leftLeg.rotation.x = damp(hm.leftLeg.rotation.x, legSwing, 16, dt);
          hm.rightLeg.rotation.x = damp(hm.rightLeg.rotation.x, -legSwing, 16, dt);
          // Kolana zginają się z naturalnym opóźnieniem fazy podczas przenoszenia stopy nad ziemią
          hm.leftKnee.rotation.x = damp(hm.leftKnee.rotation.x, Math.max(0, -Math.sin(p + 0.42)) * (sprinting ? 0.86 : 0.66), 16, dt);
          hm.rightKnee.rotation.x = damp(hm.rightKnee.rotation.x, Math.max(0, Math.sin(p + 0.42)) * (sprinting ? 0.86 : 0.66), 16, dt);
          // Naturalny przeciwstawny wymach ramion
          hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -legSwing * 0.72, 13, dt);
          hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, legSwing * 0.72, 13, dt);
          hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.05, 10, dt);
          hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.05, 10, dt);
          hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.24 - Math.max(0, sA) * (sprinting ? 0.5 : 0.24), 13, dt);
          hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.24 - Math.max(0, -sA) * (sprinting ? 0.5 : 0.24), 13, dt);
          // Uziemiona biomechanika miednicy: opada na kontakcie stopy (cos 2p = +1), unosi do ~0.90 w przejściu — ZERO skakania!
          hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.886 - Math.cos(p * 2) * (sprinting ? 0.018 : 0.012), 14, dt);
          hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, sprinting ? 0.14 : 0.055, 10, dt);
          hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, -sA * (sprinting ? 0.095 : 0.062), 10, dt);
          hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, Math.cos(p) * 0.022, 10, dt);
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, sA * 0.035, 8, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, sprinting ? -0.06 : -0.02, 8, dt);
          hm.headGroup.rotation.z = damp(hm.headGroup.rotation.z, 0, 8, dt);
          if (hm.ponyGroup) {
            hm.ponyGroup.rotation.z = damp(hm.ponyGroup.rotation.z, Math.cos(p) * 0.18, 10, dt);
            hm.ponyGroup.rotation.x = damp(hm.ponyGroup.rotation.x, 0.12 + Math.max(0, -Math.cos(p * 2)) * 0.1, 10, dt);
          }
        } else {
          applyStandPose(hm, h.y3d, dt);
          // Realistyczne oddychanie, przenoszenie ciężaru i reakcja na rozmowę z graczem [F]
          const breath = Math.sin(timeSec * 1.7 + hi * 1.3);
          const sway = Math.sin(timeSec * 0.65 + hi * 2.1);
          const chatting = h.talkAnimTimer > 0 && h.id !== state.selectedHeroId;
          if (h.partyMode) {
            const b = Math.sin(timeSec * 8.5 + hi * 1.35);
            const w = Math.sin(timeSec * 11.0 + hi * 2.1);
            hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + Math.abs(b) * 0.09, 14, dt);
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, -0.08 + Math.sin(timeSec * 12 + hi) * 0.08, 12, dt);
            hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, Math.sin(timeSec * 3.8 + hi) * 0.25, 10, dt);
            hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, -0.22 + Math.sin(timeSec * 14 + hi) * 0.14, 12, dt);
            if (h.id === "mirek" && hm.fingerProp) {
              hm.fingerProp.visible = true;
              hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -1.65, 14, dt);
              hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.22, 14, dt);
              hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.45 + w * 0.12, 14, dt);
              hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.6 + w * 0.35, 12, dt);
              hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.9, 12, dt);
            } else {
              if (hm.fingerProp) hm.fingerProp.visible = false;
              hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -2.2 + w * 0.35, 12, dt);
              hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -2.2 - w * 0.35, 12, dt);
              hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.5 + b * 0.25, 12, dt);
              hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.5 - b * 0.25, 12, dt);
            }
          } else {
            if (hm.fingerProp) hm.fingerProp.visible = false;
            hm.torsoGroup.position.y = damp(hm.torsoGroup.position.y, 0.9 + breath * 0.011, 8, dt);
            hm.torsoGroup.rotation.x = damp(hm.torsoGroup.rotation.x, 0.012 * breath, 8, dt);
            hm.torsoGroup.rotation.y = damp(hm.torsoGroup.rotation.y, chatting ? 0 : sway * 0.035, 8, dt);
            hm.torsoGroup.rotation.z = damp(hm.torsoGroup.rotation.z, sway * 0.016, 8, dt);
            if (chatting) {
              const wv = Math.sin(timeSec * 8.5 + hi);
              hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.78 + wv * 0.1, 10, dt);
              hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.18 + wv * 0.12, 10, dt);
              hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.88 + Math.cos(timeSec * 6) * 0.08, 10, dt);
              hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.22, 8, dt);
              hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.08, 8, dt);
              hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.55, 8, dt);
            } else {
              hm.leftArm.rotation.x = damp(hm.leftArm.rotation.x, -0.04 + breath * 0.025, 8, dt);
              hm.rightArm.rotation.x = damp(hm.rightArm.rotation.x, -0.04 - breath * 0.025, 8, dt);
              hm.leftArm.rotation.z = damp(hm.leftArm.rotation.z, 0.06, 8, dt);
              hm.rightArm.rotation.z = damp(hm.rightArm.rotation.z, -0.06, 8, dt);
              hm.leftElbow.rotation.x = damp(hm.leftElbow.rotation.x, -0.18, 8, dt);
              hm.rightElbow.rotation.x = damp(hm.rightElbow.rotation.x, -0.18, 8, dt);
            }
          }
          let lookY = Math.sin(timeSec * 0.85 + hi) * (h.aiPhase === "waiting_elev" ? 0.42 : 0.2);
          if (h.facePlayerTimer > 0 && activeHero && h.id !== state.selectedHeroId) {
            const toP = Math.atan2(activeHero.x3d - h.x3d, activeHero.z3d - h.z3d) - (h.rotY || 0);
            const wrapP = Math.atan2(Math.sin(toP), Math.cos(toP));
            lookY = Math.max(-0.7, Math.min(0.7, wrapP));
          }
          hm.headGroup.rotation.y = damp(hm.headGroup.rotation.y, lookY, 7, dt);
          hm.headGroup.rotation.x = damp(hm.headGroup.rotation.x, h.aiPhase === "waiting_elev" ? -0.12 : breath * 0.02, 6, dt);
          hm.headGroup.rotation.z = damp(hm.headGroup.rotation.z, 0, 6, dt);
          if (hm.ponyGroup) {
            hm.ponyGroup.rotation.z = damp(hm.ponyGroup.rotation.z, sway * 0.08, 6, dt);
            hm.ponyGroup.rotation.x = damp(hm.ponyGroup.rotation.x, 0.04, 6, dt);
          }
        }
      }
      if (h.shovedTimer > 0) h.shovedTimer = Math.max(0, h.shovedTimer - dt);
      if (h.bumpBrushTimer > 0) h.bumpBrushTimer = Math.max(0, h.bumpBrushTimer - dt);
      if (h.shovedTimer > 0 && !h.isSitting) {
        const sp = Math.max(0, Math.min(1, 1 - h.shovedTimer / (h.shoveMax || 0.8)));
        const env = sp < 0.22 ? Math.sin((sp / 0.22) * Math.PI * 0.5) : Math.cos(((sp - 0.22) / 0.78) * Math.PI * 0.5);
        const sgn = h.shoveSideSign || 1;
        applyPoseOverlay(hm, {
          tx: -0.05 * env, ty: -sgn * 0.12 * env, tz: sgn * 0.12 * env, py: -0.01 * env,
          lax: -0.14 * env, laz: 0.18 * env, rax: -0.14 * env, raz: -0.18 * env,
          lex: -0.14 * env, rex: -0.14 * env, hy: 0, hz: -sgn * 0.03 * env
        });
      } else if (h.bumpBrushTimer > 0 && !h.isSitting) {
        const bp = Math.sin(Math.max(0, Math.min(1, 1 - h.bumpBrushTimer / (h.bumpMax || 0.68))) * Math.PI);
        const sgn = h.bumpSideSign || 1;
        applyPoseOverlay(hm, {
          tx: -0.025 * bp, ty: sgn * 0.14 * bp, tz: sgn * 0.05 * bp, py: 0,
          lax: sgn < 0 ? -0.35 * bp : 0, laz: sgn < 0 ? 0.08 * bp : 0,
          rax: sgn >= 0 ? -0.35 * bp : 0, raz: sgn >= 0 ? -0.08 * bp : 0,
          lex: sgn < 0 ? -0.4 * bp : 0, rex: sgn >= 0 ? -0.4 * bp : 0,
          hy: 0, hz: 0
        });
      }
    });

    // ★ Zgrabne kręcące się diamenciki nad głowami osób z aktywnym zadaniem (złoty = główne, turkusowy = poboczne)!
    const qTargets = (state.storyMode && !state.dialogueOpen && Array.isArray(state.questMarkerTargets)) ? state.questMarkerTargets : [];
    const usedDiamondKeys = new Set();
    let qdIdx = 0;
    for (let qi = 0; qi < qTargets.length && qdIdx < questDiamonds.length; qi++) {
      const qt = qTargets[qi];
      let dx = 0, dy = 0, dz = 0, show = false, key = "";
      if (qt.kind === "hero") {
        if (qt.heroId === state.selectedHeroId) continue;
        const hr = state.heroes.find((x) => x.id === qt.heroId);
        const hm = heroMeshes[qt.heroId];
        if (!hr || !hm || !hm.group.visible) continue;
        if (hr.floor !== activeFloor && !camState.switching) continue;
        key = `hero:${qt.heroId}`;
        if (usedDiamondKeys.has(key)) continue;
        dx = hr.x3d;
        dz = hr.z3d;
        dy = hm.group.position.y + 2.42 * (hm.heightScale || 1);
        show = true;
      } else if (qt.kind === "npc") {
        const tokens = (qt.npcName || "").toLowerCase().split(/[\s.,/]+/).filter((w) => w.length >= 3 && w !== "pan" && w !== "pani" && w !== "spec" && w !== "kier" && w !== "koord");
        const npc = npcList.find((n) => {
          if (qt.roomId && n.roomId !== qt.roomId) return false;
          const nm = (n.name || "").toLowerCase();
          return tokens.length ? tokens.some((tk) => nm.includes(tk)) : nm.includes((qt.npcName || "").toLowerCase());
        }) || npcList.find((n) => {
          const nm = (n.name || "").toLowerCase();
          return tokens.length > 0 && tokens.some((tk) => nm.includes(tk));
        });
        if (!npc || !npc.group.visible) continue;
        key = `npc:${npc.name}:${npc.roomId || ""}`;
        if (usedDiamondKeys.has(key)) continue;
        dx = npc.curX;
        dz = npc.curZ;
        dy = npc.group.position.y + 2.42 * (npc.heightScale || 1);
        show = true;
      } else if (qt.kind === "pos") {
        if (qt.floor !== activeFloor) continue;
        key = `pos:${qt.id}`;
        if (usedDiamondKeys.has(key)) continue;
        dx = qt.x;
        dz = qt.z;
        dy = qt.floor * FLOOR_H + (qt.yOff || 1.6);
        show = true;
      }
      if (!show) continue;
      usedDiamondKeys.add(key);
      const qd = questDiamonds[qdIdx++];
      qd.visible = true;
      const isMain = qt.isMain !== false;
      _tintQuestDiamond(qd, isMain ? 0xf59e0b : 0x06b6d4, isMain ? 0xfef3c7 : 0xcffafe);
      const bob = Math.sin(timeSec * 3.1 + qdIdx * 0.9) * 0.048;
      qd.position.set(dx, dy + bob, dz);
      qd.userData.crystal.rotation.y = timeSec * (isMain ? 2.1 : 1.7) + qdIdx;
      qd.userData.core.rotation.y = -timeSec * 1.4;
      qd.userData.halo.rotation.y = qd.userData.crystal.rotation.y;
      qd.userData.ring.rotation.z = timeSec * 1.5 + qdIdx;
      qd.userData.ring.rotation.x = Math.PI * 0.4 + Math.sin(timeSec * 1.7 + qdIdx) * 0.14;
      const pulse = 1 + Math.sin(timeSec * 3.6 + qdIdx) * (isMain ? 0.07 : 0.05);
      qd.scale.setScalar(pulse);
    }
    for (let qi = qdIdx; qi < questDiamonds.length; qi++) {
      questDiamonds[qi].visible = false;
    }

    // Dolny tooltip pod celownikiem ukryty — pełny opis (imię + rola/dział) wyświetla się wyłącznie nad głową!
    const fbEl = _domRefs.fb;
    if (fbEl) fbEl.classList.add("hidden");

    if (activeHero) {
      // Dynamiczny lekki FOV boost podczas sprintu (kawa / Bieg z Tonerem)
      const targetFov = (!mirekSwagCam && !taskCamActive && activeHero.isMoving && activeHero.buffTimer > 0) ? 74 : 70;
      if (Math.abs(camState.fov - targetFov) > 0.05) {
        camState.fov = damp(camState.fov, targetFov, 7, dt);
        camera.fov = camState.fov;
        camera.updateProjectionMatrix();
      }

      if (mirekSwagCam && !camState.switching) {
        camState.swagOrbitAngle += dt * 0.14;
        const dist = 2.45;
        const lookY = activeHero.y3d + 1.32;
        const camY = activeHero.y3d + 1.52;
        const target = _v1.set(activeHero.x3d, lookY, activeHero.z3d);
        const camP = _v2.set(
          activeHero.x3d + Math.sin(camState.swagOrbitAngle) * dist,
          camY,
          activeHero.z3d + Math.cos(camState.swagOrbitAngle) * dist
        );
        camState.currentPos.lerp(camP, 1 - Math.exp(-3.5 * dt));
        camState.currentLook.lerp(target, 1 - Math.exp(-5.0 * dt));
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderWorld();
        return;
      }

      if (taskCamActive) {
        const st = taskStations[activeHero.roomId] || { camDx: 1.5, camDy: 1.72, camDz: -1.4, lookDx: 0, lookDy: 1.05, lookDz: 0.45 };
        const driftX = Math.sin(timeSec * 0.9) * 0.04;
        const driftY = Math.cos(timeSec * 1.3) * 0.025;
        const desiredPos = _v1.set(activeHero.x3d + st.camDx + driftX, activeHero.y3d + st.camDy + driftY, activeHero.z3d + st.camDz);
        const desiredLook = _v2.set(activeHero.x3d + st.lookDx, activeHero.y3d + st.lookDy, activeHero.z3d + st.lookDz);
        camState.currentPos.lerp(desiredPos, 1 - Math.exp(-7 * dt));
        camState.currentLook.lerp(desiredLook, 1 - Math.exp(-9 * dt));
        const hmActive = heroMeshes[activeHero.id];
        if (hmActive) {
          const headCenter = _v3.set(activeHero.x3d, activeHero.y3d + 1.5, activeHero.z3d);
          if (camState.currentPos.distanceTo(headCenter) < 1.15) hmActive.group.visible = false;
        }
        camera.position.copy(camState.currentPos);
        camera.lookAt(camState.currentLook);
        renderWorld();
        return;
      }

      if (fppApproach.active) {
        if (state.dialogueOpen || state.cutsceneOpen || fppApproach.heroId !== activeHero.id || activeHero.isMoving || fppApproach.timer <= 0 || camState.switching || taskCamActive || mirekSwagCam) {
          fppApproach.active = false;
        } else {
          fppApproach.timer -= dt;
          if (fppApproach.hasPos) {
            const nx = damp(activeHero.x3d, fppApproach.targetX, 13, dt);
            const nz = damp(activeHero.z3d, fppApproach.targetZ, 13, dt);
            if (canStandAt(nx, nz, activeHero, state)) {
              activeHero.x3d = nx;
              activeHero.z3d = nz;
            }
          }
          camState.yaw += _wrapAngleDiff(fppApproach.targetYaw, camState.yaw) * (1 - Math.exp(-14 * dt));
          camState.pitch = damp(camState.pitch, fppApproach.targetPitch, 14, dt);
        }
      }

      // Naturalny, uziemiony krok kamery FPP (subtelne kołysanie zamiast podskakiwania!)
      const bobTarget = activeHero.isMoving ? (activeHero.buffTimer > 0 ? 1.25 : 1.0) : 0.0;
      camState.bobAmp = damp(camState.bobAmp, bobTarget, 6.8, dt);
      if (activeHero.isMoving) camState.bobPhase += dt * (activeHero.buffTimer > 0 ? 7.6 : 5.6);
      const bobY = Math.sin(camState.bobPhase * 2) * 0.012 * camState.bobAmp + Math.sin(timeSec * 1.45) * 0.004;
      // Subtelny ruch kamery FPP podczas wykonywania interakcji z obiektem [E] oraz kadrowanie postaci w dialogu
      const dlgPitchTarget = state.dialogueOpen ? -0.22 : 0;
      camState.dlgPitch = damp(camState.dlgPitch || 0, dlgPitchTarget, 8.5, dt);
      let iPitch = camState.dlgPitch, iDip = 0;
      if (activeHero.interactAnim && activeHero.interactAnim.timer > 0) {
        const ip = 1 - activeHero.interactAnim.timer / Math.max(0.1, activeHero.interactAnim.maxTimer);
        const iSw = Math.sin(ip * Math.PI);
        const _it = activeHero.interactAnim.type;
        if (_it === "look_art") iPitch = 0.14 * iSw;
        else if (_it === "check_watch") { iDip = -0.05 * iSw; iPitch = -0.12 * iSw; }
        else if (_it === "door_locked") { iDip = -0.02 * iSw; iPitch = Math.sin(ip * Math.PI * 6) * 0.015; }
        else if (_it === "drink" || _it === "drink_coffee") { iPitch = 0.06 * iSw; }
        else if (_it === "drawer_open" || _it === "drawer_close" || _it === "drawer_pull" || _it === "box_lift" || _it === "box_put" || _it === "box_lid_open" || _it === "box_lid_close" || _it === "swap_paper" || _it === "swap_toner" || _it === "wash_hands") {
          iDip = -0.1 * iSw; iPitch = -0.08 * iSw;
        } else if (_it === "water_pour" || _it === "toss_trash") {
          iDip = -0.07 * iSw; iPitch = -0.06 * iSw;
        } else {
          iDip = -0.03 * iSw; iPitch = -0.03 * iSw;
        }
      }
      const rightX = Math.cos(camState.yaw);
      const rightZ = -Math.sin(camState.yaw);
      const bobSide = Math.cos(camState.bobPhase) * 0.011 * camState.bobAmp;

      const baseEyeH = activeHero.id === "maciek2" ? 1.88 : 1.62;
      activeHero.sitBlend = damp(activeHero.sitBlend || 0, activeHero.isSitting ? 1 : 0, 8.5, dt);
      const sitEyeH = activeHero.id === "maciek2" ? 1.28 : 1.18;
      const eyeH = baseEyeH + (sitEyeH - baseEyeH) * activeHero.sitBlend;
      // Siedząc, oczy są lekko przed oparciem/zagłówkiem fotela (+0.12m w przód siedziska — ZERO krzesła przed twarzą!)
      const sYaw = (activeHero.isSitting && activeHero.seatInfo) ? (activeHero.seatInfo.rotY || 0) : (activeHero.rotY || 0);
      const sitFwd = 0.12 * activeHero.sitBlend;
      const eyePos = _v1.set(
        activeHero.x3d + Math.sin(sYaw) * sitFwd + rightX * bobSide,
        activeHero.y3d + eyeH + bobY + iDip,
        activeHero.z3d + Math.cos(sYaw) * sitFwd + rightZ * bobSide
      );
      if (camState.shoveTimer > 0) camState.shoveTimer = Math.max(0, camState.shoveTimer - dt);
      if (camState.shoveCooldown > 0) camState.shoveCooldown = Math.max(0, camState.shoveCooldown - dt);
      if (camState.bumpTimer > 0) camState.bumpTimer = Math.max(0, camState.bumpTimer - dt);
      if (camState.bumpCooldown > 0) camState.bumpCooldown = Math.max(0, camState.bumpCooldown - dt);

      let bumpPitchOff = 0, bumpRollOff = 0;
      if (camState.bumpTimer > 0) {
        const bpNorm = Math.max(0, Math.min(1, 1 - camState.bumpTimer / Math.max(0.1, camState.bumpMax || 0.56)));
        const impulse = Math.sin(bpNorm * Math.PI * 2.15) * Math.exp(-bpNorm * 2.9);
        bumpPitchOff = (camState.bumpPitch || -0.055) * impulse;
        bumpRollOff = (camState.bumpRoll || 0.068) * impulse;
        eyePos.y -= Math.abs(impulse) * 0.032;
      }
      if (camState.shoveTimer > 0) {
        const spNorm = Math.max(0, Math.min(1, 1 - camState.shoveTimer / Math.max(0.1, camState.shoveMax || 0.52)));
        const spEnv = Math.sin(spNorm * Math.PI);
        bumpRollOff += -0.034 * (camState.shoveSide || 1) * spEnv;
        bumpPitchOff += -0.022 * spEnv;
        eyePos.y -= 0.018 * spEnv;
      }

      const lookDir = _v2.set(
        -Math.sin(camState.yaw) * Math.cos(camState.pitch + iPitch + bumpPitchOff),
        Math.sin(camState.pitch + iPitch + bumpPitchOff),
        -Math.cos(camState.yaw) * Math.cos(camState.pitch + iPitch + bumpPitchOff)
      );
      const eyeLook = _v3.copy(eyePos).add(lookDir);

      if (camState.switching) {
        if (_domRefs.fb) _domRefs.fb.classList.add("hidden");
        camState.switchTimer += dt;
        // Klasyczny wysoki łuk GTA 5 (up -> pan -> down), ZOPTYMALIZOWANY (tylko 2 piętra + bez logiki NPC!)
        const skyY = Math.max(activeHero.y3d, (camState.prevFloor ?? activeHero.floor) * FLOOR_H) + 18.0;
        const skyZ = Math.max(camState.currentPos.z, eyePos.z) + 14.0;
        if (camState.switchPhase === "up") {
          camState.currentPos.lerp(_v4.set(camState.currentPos.x, skyY, skyZ), Math.min(1, dt * 8.5));
          camState.currentLook.lerp(_v4.set(camState.currentPos.x, (camState.prevFloor ?? activeHero.floor) * FLOOR_H + 1.0, camState.currentLook.z), Math.min(1, dt * 8));
          if (camState.switchTimer > 0.22) { camState.switchPhase = "pan"; camState.switchTimer = 0; }
        } else if (camState.switchPhase === "pan") {
          camState.currentPos.lerp(_v4.set(eyePos.x, skyY, skyZ), Math.min(1, dt * 9.5));
          camState.currentLook.lerp(eyePos, Math.min(1, dt * 9.5));
          if (camState.switchTimer > 0.24) { camState.switchPhase = "down"; camState.switchTimer = 0; }
        } else {
          camState.currentPos.lerp(eyePos, Math.min(1, dt * 12));
          camState.currentLook.lerp(eyeLook, Math.min(1, dt * 12));
          if (camState.switchTimer > 0.24) camState.switching = false;
        }
      } else {
        camState.currentPos.copy(eyePos);
        camState.currentLook.copy(eyeLook);
      }
      camera.position.copy(camState.currentPos);
      camera.lookAt(camState.currentLook);
      if (Math.abs(bumpRollOff) > 0.0005) camera.rotateZ(bumpRollOff);
    }

    for (const seat of seatRegistry) {
      if (!seat.chair || seat.floor !== activeFloor) continue;
      const occupant = state.heroes.find(h => h.isSitting && h.seatInfo === seat);
      seat.chair.rotation.y = occupant ? occupant.rotY - seat.rotY : 0;
    }
    updateFPPView(activeHero, timeSec, mirekSwagCam, taskCamActive);
    if (state.dialogueOpen && activeHero) {
      if (fppRig) fppRig.visible = false;
      frameDialogue(state, activeHero);
    }
    const viewFov = state.dialogueOpen ? 46 : camState.fov;
    if (camera.fov !== viewFov) {
      camera.fov = viewFov;
      camera.updateProjectionMatrix();
    }
    renderer.autoClear = false;
    renderer.clear();
    renderWorld();
    if (fppRig && fppRig.visible && fppScene) {
      fppRig.position.copy(camera.position);
      fppRig.quaternion.copy(camera.quaternion);
      renderer.clearDepth();
      renderer.render(fppScene, camera);
    }
    renderer.autoClear = true;
  }

  function getNearestDoor(h, maxDist = 1.28) {
    const cp = Math.cos(camState.pitch || 0);
    const fwdX = -Math.sin(camState.yaw) * cp;
    const fwdY = Math.sin(camState.pitch || 0);
    const fwdZ = -Math.cos(camState.yaw) * cp;
    const ox = camera ? camera.position.x : h.x3d;
    const oy = camera ? camera.position.y : (h.y3d + 1.62);
    const oz = camera ? camera.position.z : h.z3d;
    let best = null, bestScore = 999;
    _doorIds.forEach((id) => {
      const d = roomDoors[id];
      if (Math.abs(h.floor - d.floor) > 1) return;
      if (Math.abs(h.y3d - d.y) >= 1.4) return;
      if (Math.hypot(ox - d.x, oz - d.z) > maxDist + d.openW + 0.7) return;
      const leafW = d.leafW || (d.openW - 0.14) || 1.2;
      const ang = d.openAngle || 0;
      const hx = d.pivotX;
      const hz = d.pivotZ;
      // Rzeczywisty wektor styczny i normalny aktualnie obróconego skrzydła drzwi!
      const tx = d.rotated ? Math.sin(ang) : Math.cos(ang);
      const tz = d.rotated ? Math.cos(ang) : -Math.sin(ang);
      const nx = d.rotated ? Math.cos(ang) : Math.sin(ang);
      const nz = d.rotated ? -Math.sin(ang) : Math.cos(ang);

      // Bryła w lokalnych osiach skrzydła obejmuje też krawędź widzianą od strony klamki.
      const ray = new THREE.Ray(
        new THREE.Vector3((ox-hx)*tx + (oz-hz)*tz, oy-d.y, (ox-hx)*nx + (oz-hz)*nz),
        new THREE.Vector3(fwdX*tx + fwdZ*tz, fwdY, fwdX*nx + fwdZ*nz)
      );
      const box = new THREE.Box3(new THREE.Vector3(-0.04, 0.04, -0.11), new THREE.Vector3(leafW+0.07, 2.18, 0.11));
      const hit = ray.intersectBox(box, new THREE.Vector3());
      if (!hit) return;
      const t = ray.origin.distanceTo(hit);
      if (t > maxDist + 0.65) return;
      const hitX = ox + fwdX * t;
      const hitZ = oz + fwdZ * t;
      const distToHit = Math.hypot(hitX - h.x3d, hitZ - h.z3d);
      if (distToHit > maxDist + 0.35) return;
      if (!hasLineOfSight(d.floor, ox, oz, hitX, hitZ, d)) return;

      if (t < bestScore) {
        bestScore = t;
        best = { id, isOpen: d.pendingManual ?? d.isOpen, locked: d.locked, dist: distToHit };
      }
    });
    return best;
  }

  function toggleDoor(doorId, hero = null) {
    const d = roomDoors[doorId];
    if (!d) return { ok: false, locked: false };
    d.press = 0.34;
    if (d.locked) return { ok: false, locked: true };
    const curTarget = d.pendingManual ?? d.isOpen;
    const willOpen = !curTarget;
    // Najpierw naciśnięcie klamki. W ruchu od razu rozpocznij hamowanie.
    d.closedBy = willOpen ? null : hero?.id;
    if (!willOpen) d.aiHold = 0;
    d.pendingManual = willOpen;
    d.actionDelay = d.openAngle ? 0.001 : 0.16;
    return { ok: true, isOpen: willOpen, locked: false };
  }

  function getAimedElevatorButton(h, evIdx, elevState) {
    const ev = elevators[evIdx];
    if (!ev || !ev.cabButtons || !h) return null;
    const cp = Math.cos(camState.pitch || 0);
    const fwdX = -Math.sin(camState.yaw) * cp;
    const fwdY = Math.sin(camState.pitch || 0);
    const fwdZ = -Math.cos(camState.yaw) * cp;
    if (fwdZ <= 0.12) return null; // Panel znajduje się na ścianie +Z kabiny
    const ox = camera ? camera.position.x : h.x3d;
    const oy = camera ? camera.position.y : (h.y3d + 1.62);
    const oz = camera ? camera.position.z : h.z3d;
    const cabY = (elevState ? elevState.floor : ev.floor) * FLOOR_H;
    const panelZ = ev.zCenter + 1.432;
    const t = (panelZ - oz) / fwdZ;
    if (t < 0.08 || t > 2.8) return null;
    const hx = ox + fwdX * t;
    const hy = oy + fwdY * t;
    let best = null, bestD = 0.088;
    for (let i = 0; i < ev.cabButtons.length; i++) {
      const cb = ev.cabButtons[i];
      const bx = -3.2 + cb.localX;
      const by = cabY + cb.localY;
      const d = Math.hypot(hx - bx, hy - by);
      if (d < bestD) { bestD = d; best = cb; }
    }
    return best ? { fl: best.fl, accessible: best.accessible, dist: t } : null;
  }

  function pressElevatorButton(evIdx, fl) {
    const ev = elevators[evIdx];
    if (!ev || !ev.cabButtons) return;
    const b = ev.cabButtons.find((x) => x.fl === fl);
    if (b) b.pressTimer = 0.28;
  }

  const SHOVE_QUIPS = [
    "Ej, ostrożnie!",
    "No co się pchasz?!",
    "Sorki, ciasno tu!",
    "Przepraszam, przechodzę!",
    "Halo, patrz jak idziesz!",
    "Spokojnie, zaraz puszczę!"
  ];

  function triggerPlayerShove(npc, pushX, pushZ) {
    if (!npc) return;
    const h = lastActiveState && lastActiveState.heroes ? lastActiveState.heroes.find((x) => x.id === lastActiveState.selectedHeroId) : null;
    if (h && !h.isMoving) return;
    const rightX = Math.cos(camState.yaw);
    const rightZ = -Math.sin(camState.yaw);
    const sideDot = (npc.curX - (h ? h.x3d : npc.curX)) * rightX + (npc.curZ - (h ? h.z3d : npc.curZ)) * rightZ;
    const wasIdle = !(npc.shovedTimer > 0.15);
    npc.shoveMax = 0.85;
    npc.shovedTimer = Math.max(npc.shovedTimer || 0, 0.85);
    npc.shoveSideSign = sideDot >= 0 ? 1 : -1;
    npc.facePlayerTimer = 1.85;
    if (wasIdle && npc.isCorridorWalker && !(npc.shoveQuipCooldown > 0)) {
      npc.shoveQuipCooldown = 4.2 + Math.random() * 2.5;
      if (Math.random() < 0.65) {
        showNPCSpeech3D(npc, SHOVE_QUIPS[Math.floor(Math.random() * SHOVE_QUIPS.length)], 1.6);
      }
      if (window.SFX && window.SFX.mumble) {
        window.SFX.mumble(0.055, npc.female ? 1.28 : 0.92);
      }
    }
    if (camState.shoveCooldown <= 0) {
      camState.shoveMax = 0.52;
      camState.shoveTimer = 0.52;
      camState.shoveCooldown = 0.60;
      camState.shoveSide = sideDot >= 0 ? 1 : -1;
    }
  }

  function triggerPlayerBumped(srcX, srcZ, npc = null) {
    const h = lastActiveState && lastActiveState.heroes ? lastActiveState.heroes.find((x) => x.id === lastActiveState.selectedHeroId) : null;
    if (!h || h.isMoving || h.isSitting) return;
    if (camState.bumpCooldown > 0) return;
    const dx = h.x3d - srcX;
    const dz = h.z3d - srcZ;
    const d = Math.hypot(dx, dz) || 1;
    const rightX = Math.cos(camState.yaw);
    const rightZ = -Math.sin(camState.yaw);
    const sideDot = (srcX - h.x3d) * rightX + (srcZ - h.z3d) * rightZ;
    camState.bumpMax = 0.56;
    camState.bumpTimer = 0.56;
    camState.bumpCooldown = 0.85;
    camState.bumpRoll = (sideDot >= 0 ? -1 : 1) * 0.072;
    camState.bumpPitch = -0.058;
    const nx = h.x3d + (dx / d) * 0.19;
    const nz = h.z3d + (dz / d) * 0.19;
    if (canStandAt(nx, nz, h, lastActiveState)) {
      h.x3d = nx; h.z3d = nz;
    }
    if (npc) {
      npc.bumpMax = 0.72;
      npc.bumpBrushTimer = 0.72;
      npc.bumpSideSign = sideDot >= 0 ? 1 : -1;
      npc.facePlayerTimer = 1.5;
      if (!(npc.shoveQuipCooldown > 0)) {
        npc.shoveQuipCooldown = 4.5 + Math.random() * 2.5;
        if (Math.random() < 0.55) {
          showNPCSpeech3D(npc, "Przepraszam, śpieszę się!", 1.45);
        }
        if (window.SFX && window.SFX.mumble) {
          window.SFX.mumble(0.045, npc.female ? 1.25 : 0.9);
        }
      }
    }
  }

  function canWalkerMove(fl, fromX, fromZ, toX, toZ, walker) {
    const fake = { floor: fl, x3d: fromX, z3d: fromZ, y3d: fl * FLOOR_H, activeFlightBase: null, halfFloor: null, isCorridorWalker: true };
    fake.usedStall = walker?.usedStall;
    return canStandAt(toX, toZ, fake, lastActiveState);
  }

  function pushCorridorWalker(npc, dx, dz) {
    if (!npc || !npc.isCorridorWalker || npc.isSeatedNow || npc.fallTimer > 0) return;
    const fl = npc.walkerFloor ?? Math.round(npc.y / FLOOR_H);
    const nx = npc.curX + dx;
    const nz = npc.curZ + dz;
    // Bezpieczne granice korytarza + twarda kontrola _wallsByFloor: NIGDY nie wpychaj w ścianę!
    if (canWalkerMove(fl, npc.curX, npc.curZ, nx, nz, npc)) {
      npc.curX = nx;
      npc.curZ = nz;
    } else if (canWalkerMove(fl, npc.curX, npc.curZ, nx, npc.curZ, npc)) {
      npc.curX = nx;
    } else if (canWalkerMove(fl, npc.curX, npc.curZ, npc.curX, nz, npc)) {
      npc.curZ = nz;
    }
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
    startInteractApproach,
    startPointApproach,
    clearPath, canStandAt, inCabBounds,
    updateStairHeight,
    getRoomAt,
    hitsObjectCollider: (fl, nx, nz) => furnColsByFloor[fl] ? furnColsByFloor[fl].some((c) => nx >= c.minX && nx <= c.maxX && nz >= c.minZ && nz <= c.maxZ) : false,
    throwHeldItem,
    getNPCs: () => npcList,
    setPrologueVisitors,
    snapHeroMeshesToSpawn,
    getCollectibles: () => collectibles,
    getElevatorsMeta: () => [{ id: 0, name: "A", zCenter: 1.9 }, { id: 1, name: "B", zCenter: -1.9 }],
    getElevCallPanelPos: (fl) => ({ x: -1.472, y: fl * FLOOR_H + 1.24, z: 0.0 }),
    getElevatorDoorOpenAmt: (idx) => (elevators[idx] ? (elevators[idx].doorOpenAmt || 0) : 0),
    getAimedElevatorButton,
    pressElevatorButton,
    pushCorridorWalker,
    triggerPlayerShove,
    triggerPlayerBumped,
    getNearestSeat: (h, maxDist = 1.90) => {
      if (!h) return null;
      const cp = Math.cos(camState.pitch || 0);
      const fwdX = -Math.sin(camState.yaw) * cp;
      const fwdY = Math.sin(camState.pitch || 0);
      const fwdZ = -Math.cos(camState.yaw) * cp;
      const ox = camera ? camera.position.x : h.x3d;
      const oy = camera ? camera.position.y : (h.y3d + 1.62);
      const oz = camera ? camera.position.z : h.z3d;
      let best = null, bestDot = -1, bestScore = 999;
      for (let i = 0; i < seatRegistry.length; i++) {
        const s = seatRegistry[i];
        if (s.floor !== h.floor) continue;
        const d = Math.hypot(s.x - h.x3d, s.z - h.z3d);
        if (d > maxDist) continue;
        if (lastActiveState && lastActiveState.heroes && lastActiveState.heroes.some((oh) => oh.id !== h.id && oh.isSitting && oh.seatInfo && oh.seatInfo.id === s.id)) continue;
        if (corridorWalkers.some((w) => w.isSeatedNow && w.walkerFloor === h.floor && Math.hypot(w.curX - s.x, w.curZ - s.z) < 0.45)) continue;
        if (d > 0.5 && !hasLineOfSight(h.floor, h.x3d, h.z3d, s.x, s.z)) continue;
        // Prawdziwy wektor 3D (oko -> środek siedziska/oparcia y+0.52), dzięki czemu patrzenie w dół na krzesło NIE psuje dot!
        const vx = s.x - ox, vy = (s.y + 0.52) - oy, vz = s.z - oz;
        const len3 = Math.hypot(vx, vy, vz) || 1;
        const dot = (vx * fwdX + vy * fwdY + vz * fwdZ) / len3;
        if (d > 0.5 && dot < 0.72) continue;
        const sc = (1 - dot) * 3.0 + d * 0.45;
        if (sc < bestScore) { bestScore = sc; best = s; bestDot = dot; }
      }
      return best ? { ...best, dot: bestDot } : null;
    },
    getSeatForRoom: (roomId) => seatRegistry.find((s) => s.roomId === roomId && s.isDesk) || null,
    getFloorPlan: floor => (walkBoxesByFloor[floor] || []).map(b => ({ ...b })),
    getSeatsCount: () => seatRegistry.length,
    getCorridorWalkersCount: () => corridorWalkers.length,
    getCameraYaw: () => camState.yaw,
    setCameraYaw: (rotY) => { camState.yaw = Math.PI + rotY; camState.pitch = -0.04; },
    setCutsceneCamera: (pos, look, floors = [0], opts = {}) => {
      cutsceneCam = {
        pos,
        look,
        floors,
        fov: opts.fov || 42,
        actors: opts.actors || [],
        speaker: opts.speaker || ""
      };
    },
    clearCutsceneCamera: () => {
      cutsceneCam = null;
      if (camera && Math.abs(camera.fov - (camState.fov || 70)) > 0.1) {
        camera.fov = camState.fov || 70;
        camera.updateProjectionMatrix();
      }
    },
    hasLineOfSight,
    getLookDot,
    getNearestInteractive: (h, maxDist = 2.05) => window.WorldInteract ? window.WorldInteract.getNearest(h, camState.yaw, maxDist, camState.pitch, camera ? camera.position : null, (fx, fz, tx, tz) => hasLineOfSight(h.floor, fx, fz, tx, tz)) : null,
    triggerNPCWave: (npc, px = null, pz = null) => {
      if (!npc) return;
      npc.talkAnimTimer = 3.2;
      npc.talkingToPlayerTimer = 3.2;
      npc.facePlayerTimer = 5.5;
      npc.glanceTimer = 1.0;
      npc.sawPlayerThisVisit = true;
      if (px !== null && pz !== null) {
        npc.facePlayerX = px;
        npc.facePlayerZ = pz;
      }
    },
    getMeetingGroups: () => meetingGroups,
    FLOOR_H,
    COFFEE_POS,
    KINGA_POS,
    ACCESSIBLE_FLOORS
  };
})();
