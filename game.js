// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Silnik 3D FPP
// Separacja postaci (brak stania w sobie!), ścieżki AI przez drzwi (brak przechodzenia przez ściany),
// 3 zróżnicowane wyzwania zadań (Terminal / Sekwencja / Triage), ekspres kawy i znajdźki!
// ============================================================================

(function () {
  const D = window.MZDW_DATA;
  const S = window.MZDW_STORY;
  const CS = S?.CUTSCENES || window.MZDW_CUTSCENES;
  const SFX = window.SFX;
  const MG = window.MiniGames;
  const W3D = window.World3D;

  const FLOOR_H = W3D.FLOOR_H;
  const SHIFT_START_MIN = 7 * 60 + 30;
  const SHIFT_END_MIN = 15 * 60 + 30;
  const GAME_MIN_PER_REAL_SEC = 1.25;
  const TICKET_DURATION_MULT = 1.35;

  const keysPressed = new Set();

  const state = {
    running: false,
    paused: false,
    speed: 1,
    dayIndex: 0,
    gameMinutes: SHIFT_START_MIN,

    serverHealth: 100,
    directorStress: 10,
    auditScore: 85,
    budget: 30,
    paramD: 0,
    paramM: 70,
    paramP: 0,
    paramZ: 50,
    relations: { ID: 50, IJ: 50, IM: 50, I2: 50, IK: 50, II: 50, IE: 50 },
    appliedRelEffects: new Set(),

    serverShieldTimer: 0,
    coffeeCooldown: 0,
    kingaVisionTimer: 0,
    kingaVisionRooms: [],
    crisisActive: false,
    crisisTimer: 72,
    cheesecakeUsed: false,
    upgrades: new Set(),
    selectedHeroId: "maciek",

    tickets: [],
    nextTicketId: 1,
    spawnTimer: 10.0,
    auditTimer: 50,
    kingaWarningTimer: 26,
    kingaTalkCooldown: 0,
    pendingCrisis: null,
    fridayRushDone: false,
    accessToastTimer: 0,
    lastCardFloorNotified: -1,

    elevators: [
      { floor: 5, targetFloor: 5, doorsClosed: false, ridePhase: "idle", rideTimer: 0, ridingHeroId: null, stage: "idle", queue: [] },
      { floor: 1, targetFloor: 1, doorsClosed: false, ridePhase: "idle", rideTimer: 0, ridingHeroId: null, stage: "idle", queue: [] }
    ],
    activeElevatorIdx: 0,
    elevPanelDismissedIdx: -1,

    activeChallenge: null,
    // Tryb fabularny (5 Aktów, tropy, wybory, 4 zakończenia)
    storyMode: !!S,
    storyAct: 1,
    canonStage: 0,
    activeMainQuestId: S && S.QUESTS && S.QUESTS.length ? S.QUESTS[0].id : null,
    trackedQuestId: S && S.QUESTS && S.QUESTS.length ? S.QUESTS[0].id : null,
    completedQuests: new Set(),
    clues: new Set(),
    flags: new Set(),
    decisions: [],
    endingId: null,
    dialogueOpen: false,
    cutsceneOpen: false,
    bookOpen: false,
    bookTab: "story",
    wheelOpen: false,
    wheelFocusedHeroId: null,
    logEntries: [],
    storyToastTimer: 0,
    heroes: [],
    stats: {
      closedTickets: 0,
      failedTickets: 0,
      smokes: 0,
      mealPreps: 0,
      trivialDumped: 0,
      minigamesWon: 0
    }
  };

  // DOM refs
  const sceneContainer = document.getElementById("scene-container");
  const buildingViewport = document.getElementById("building-viewport");
  const crewPanel = document.getElementById("crew-panel");
  const ticketsListEl = document.getElementById("tickets-list");
  const ticketBadgeEl = document.getElementById("ticket-count-badge");
  const eventLogEl = document.getElementById("event-log");
  const kingaBanner = document.getElementById("kinga-banner");
  const kingaBannerText = document.getElementById("kinga-banner-text");
  const crisisBanner = document.getElementById("crisis-banner");
  const btnOpenCrisis = document.getElementById("btn-open-crisis");
  const bookModal = document.getElementById("book-modal");
  const bookTabsEl = document.getElementById("book-tabs");
  const bookActPill = document.getElementById("book-act-pill");
  const bookPageLeft = document.getElementById("book-page-left");
  const bookPageRight = document.getElementById("book-page-right");
  const gtaWheelOverlay = document.getElementById("gta-wheel-overlay");
  const gtaWheelArena = document.getElementById("gta-wheel-arena");
  const gtaWheelCenter = document.getElementById("gta-wheel-center");
  const gwcName = document.getElementById("gwc-name");
  const gwcRole = document.getElementById("gwc-role");
  const gwcMeta = document.getElementById("gwc-meta");
  const gwcEnFill = document.getElementById("gwc-en-fill");
  const ahcRing = document.getElementById("ahc-ring");
  const ahcAvatar = document.getElementById("ahc-avatar");
  const ahcKey = document.getElementById("ahc-key");
  const ahcName = document.getElementById("ahc-name");
  const ahcFloor = document.getElementById("ahc-floor");
  const ahcStatus = document.getElementById("ahc-status");
  const ahcSkillBtn = document.getElementById("ahc-skill-btn");
  let _ahcHeroId = null;
  const interactPrompt = document.getElementById("interact-prompt");
  const interactTitle = document.getElementById("interact-title");
  const interactActions = document.getElementById("interact-actions");
  const elevatorPanel = document.getElementById("elevator-panel");
  const elevDisplay = document.getElementById("elev-display");
  const accessToast = document.getElementById("access-toast");
  const swagOverlay = document.getElementById("swag-overlay");
  const pauseModal = document.getElementById("pause-menu-modal");
  const dialogueModal = document.getElementById("dialogue-modal");
  const dialogueCard = document.getElementById("dialogue-card");
  const dlgAvatar = document.getElementById("dlg-avatar");
  const dlgSpeaker = document.getElementById("dlg-speaker");
  const dlgMood = document.getElementById("dlg-mood");
  const dlgDots = document.getElementById("dlg-dots");
  const dlgUnit = document.getElementById("dlg-unit");
  const dlgStep = document.getElementById("dlg-step");
  const dlgBody = document.getElementById("dlg-body");
  const dlgFxRow = document.getElementById("dlg-fx-row");
  const dlgChoices = document.getElementById("dlg-choices");
  const storyToast = document.getElementById("story-toast");
  const stKicker = document.getElementById("st-kicker");
  const stTitle = document.getElementById("st-title");
  const cluesModal = document.getElementById("clues-modal");
  const cutsceneOverlay = document.getElementById("cutscene-overlay");
  const csTag = document.getElementById("cs-tag");
  const csTitle = document.getElementById("cs-title");
  const csSpeaker = document.getElementById("cs-speaker");
  const csText = document.getElementById("cs-text");
  const csProgressFill = document.getElementById("cs-progress-fill");
  const repairHud = document.getElementById("repair-hud");
  const repairIcon = document.getElementById("repair-icon");
  const repairTaskName = document.getElementById("repair-task-name");
  const repairPct = document.getElementById("repair-pct");
  const repairProgressFill = document.getElementById("repair-progress-fill");
  const repairChallengeArea = document.getElementById("repair-challenge-area");
  const talkPrompt = document.getElementById("talk-prompt");
  const btnTalkHero = document.getElementById("btn-talk-hero");
  const coffeePrompt = document.getElementById("coffee-prompt");
  const btnDrinkCoffee = document.getElementById("btn-drink-coffee");
  const doorPrompt = document.getElementById("door-prompt");
  const btnDoorAction = document.getElementById("btn-door-action");
  const trackerHud = document.getElementById("tracker-hud");
  const trkArrow = document.getElementById("trk-arrow");
  const trkTitle = document.getElementById("trk-title");
  const trkSub = document.getElementById("trk-sub");
  let _activeDlgHero = null;
  let _activeDlgNpc = null;

  function getHeroLockReason(heroId) {
    if (!state.storyMode || !S || !S.QUESTS.some((q) => q.id === "q1_briefing")) return null;
    if (heroId === "daniel" && !state.completedQuests.has("q1_briefing")) {
      return "Czeka w Bazie IT (501) — najpierw odbyj poranną odprawę";
    }
    if (heroId === "mirek" && !state.completedQuests.has("q2_mirek")) {
      return "Na fajce w Palarni — najpierw skończ ploter i ściągnij go";
    }
    if (heroId === "jacek" && !state.completedQuests.has("q3_ups_choice")) {
      return "W Serwerowni (520) — dołączy po ukończeniu Aktu III";
    }
    return null;
  }
  let _modalFrameDirty = false;
  // While paused the browser composites the last presented WebGL frame.
  // A resize invalidates that frame. Live conversations still render normally.
  window.addEventListener("resize", () => { if (state.paused) _modalFrameDirty = true; });

  const roomMap = {};
  D.FLOORS.forEach((f) => {
    f.rooms.forEach((r) => {
      roomMap[r.id] = { ...r, floor: f.level };
    });
  });

  const heroNameById = {};
  D.HEROES.forEach((h) => {
    heroNameById[h.id] = h.name;
  });

  function isFloorAccessible(fl) {
    return D.ACCESSIBLE_FLOORS.includes(fl);
  }

  function showAccessToast(msg, denied = false) {
    accessToast.textContent = msg;
    accessToast.classList.toggle("denied", denied);
    accessToast.classList.remove("hidden");
    state.accessToastTimer = 2.4;
  }

  function getHeroSVG(hero, size = 40) {
    const id = hero.id;
    let hairSvg = `<path d="M12 13 C12 6, 28 6, 28 13 C26 9, 14 9, 12 13 Z" fill="${hero.hair}" />`;
    if (id === "mirek") {
      hairSvg = `<rect x="17" y="20" width="6" height="2" rx="1" fill="#334155" />`;
    } else if (id === "maciek") {
      hairSvg = `<path d="M10 14 C10 3, 30 3, 30 14 C29 8, 24 6, 20 8 C16 6, 11 8, 10 14 Z" fill="${hero.hair}" />`;
    } else if (id === "maciek2") {
      hairSvg = `
        <path d="M11 14 C11 5, 29 5, 29 14 C27 9, 13 9, 11 14 Z" fill="${hero.hair}" />
        <rect x="17" y="21" width="6" height="14" rx="2" fill="${hero.hair}" opacity="0.85" />
      `;
    }
    const bodyW = id === "jacek" ? 24 : 18;
    const bodyX = 20 - bodyW / 2;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <rect x="${bodyX}" y="23" width="${bodyW}" height="15" rx="5" fill="${hero.shirt}" />
        <path d="M16 23 L20 28 L24 23 Z" fill="#e2e8f0" opacity="0.85" />
        <circle cx="20" cy="14" r="8" fill="${hero.skin}" />
        ${hairSvg}
        <circle cx="17" cy="14" r="1.3" fill="#0f172a" />
        <circle cx="23" cy="14" r="1.3" fill="#0f172a" />
        <path d="M17 18 Q20 20 23 18" stroke="#0f172a" stroke-width="1.3" fill="none" stroke-linecap="round" />
        ${id === "daniel" ? '<rect x="14" y="12.5" width="5" height="3.5" fill="none" stroke="#1e293b" stroke-width="1"/><rect x="21" y="12.5" width="5" height="3.5" fill="none" stroke="#1e293b" stroke-width="1"/>' : ''}
      </svg>
    `;
  }

  function enterFullscreen() {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // Wolne stanowiska w 501, ustawione w polu widzenia Maćka 1 na początku odprawy.
  const PROLOGUE_BRIEFING_SPOTS = {
    maciek: [-18.35, 8.45],
    daniel: [-20.1, 6.55],
    mirek: [-21.65, 7.25],
    jacek: [-20.5, 8.5],
    maciek2: [-23.25, 8.15]
  };

  function initHeroes() {
    state._coffeeSavedPos = null;
    const startPools = {
      maciek: ["f5_baza", "f2_zamowienia", "f1_kadry"],
      mirek: ["f0_palarnia", "f1_kadry", "f5_baza"],
      jacek: ["f5_serwerownia", "f5_drogi_prawne", "f2_projekty"],
      daniel: ["f1_dyrektor", "f2_finanse", "f1_audyt"],
      maciek2: ["f1_recepcja_kinga", "f0_kancelaria", "f2_zamowienia"]
    };

    const openingQuest = state.storyMode && S?.QUESTS[0];
    const storyStarts = {
      maciek: "f5_baza",
      daniel: "f5_baza",
      jacek: "f5_serwerownia",
      mirek: "f0_palarnia",
      maciek2: "f1_recepcja_kinga"
    };
    if (openingQuest?.sceneHeroes) {
      for (const id of openingQuest.sceneHeroes) storyStarts[id] = openingQuest.roomId;
    }
    const usedSpots = [];
    state.heroes = D.HEROES.map((def, idx) => {
      const pool = startPools[def.id] || [def.homeRoom];
      const startRoomId = (state.storyMode && storyStarts[def.id]) ? storyStarts[def.id] : pool[Math.floor(Math.random() * pool.length)];
      const room = roomMap[startRoomId] || roomMap[def.homeRoom];
      const smokingStart = def.id === "mirek" && startRoomId === "f0_palarnia";

      let sx = room.outdoor ? 12.5 : (room.id === "f1_recepcja_kinga" ? -0.8 : (room.doorX !== undefined ? room.doorX : room.x));
      let sz = room.outdoor ? 22.8 : (room.id === "f1_recepcja_kinga" ? -7.4 : (room.side === "core" ? 1.8 : room.side === "rear_lobby" ? -7.4 : room.side === "lobby" ? 9.5 : 7.6));

      const briefingSpot = openingQuest?.id === "p01" ? PROLOGUE_BRIEFING_SPOTS[def.id] : null;
      if (briefingSpot) {
        [sx, sz] = briefingSpot;
      } else if (!room.outdoor) {
        const baseZ = sz;
        const stepZ = room.side === "core" ? -0.9 : 0.85;
        for (let tryN = 0; tryN < 9; tryN++) {
          const candX = sx + ((tryN % 3) - 1) * 1.1;
          const candZ = baseZ + Math.floor(tryN / 3) * stepZ;
          const fakeHero = { floor: room.floor, y3d: room.floor * FLOOR_H, activeFlightBase: null, halfFloor: null };
          const clash = usedSpots.some((u) => u.fl === room.floor && Math.hypot(u.x - candX, u.z - candZ) < 1.15);
          if (!clash && W3D.canStandAt(candX, candZ, fakeHero, state)) {
            sx = candX;
            sz = candZ;
            break;
          }
        }
      }
      usedSpots.push({ fl: room.floor, x: sx, z: sz });

      return {
        ...def,
        x3d: sx,
        y3d: room.floor * FLOOR_H,
        z3d: sz,
        rotY: Math.PI,
        floor: room.floor,
        activeFlightBase: null,
        halfFloor: null,
        roomId: room.id,
        targetRoomId: null,
        targetTicketId: null,
        waypoints: [],
        assignedElevIdx: null,
        aiPhase: "idle",
        workingTicketId: null,
        workProgress: 0,
        energy: 100,
        nicotine: smokingStart ? 100 : 75,
        cooldown: 0,
        talkCooldown: 0,
        facePlayerTimer: 0,
        talkAnimTimer: 0,
        buffTimer: 0,
        smokeSpeedMult: 1.0,
        smokeEffectTimer: 0,
        busyTimer: 0,
        busyReason: "",
        mealPrepTimer: 65,
        afk: false,
        afkReason: "",
        isSmoking: smokingStart,
        smokeTimer: smokingStart ? 18 : 0,
        idleTimer: 0,
        isMoving: false,
        isSitting: false,
        seatInfo: null,
        sitBlend: 0,
        pendingSitTimer: 0,
        pendingSitCb: null
      };
    });
    if (state.storyMode) {
      const m = state.heroes.find((h) => h.id === "maciek");
      const d = state.heroes.find((h) => h.id === "daniel");
      if (m && d && m.floor === d.floor) {
        m.rotY = Math.atan2(d.x3d - m.x3d, d.z3d - m.z3d);
        const listeners = openingQuest?.id === "p01" ? state.heroes.filter((h) => h !== m) : [d];
        for (const listener of listeners) {
          const focus = listener === d ? m : d;
          listener.rotY = Math.atan2(focus.x3d - listener.x3d, focus.z3d - listener.z3d);
          if (listener.id === "jacek") {
            const seat = W3D.getSeatForRoom("f5_baza");
            if (seat) Object.assign(listener, { x3d: seat.x, z3d: seat.z, rotY: seat.rotY, isSitting: true, seatInfo: seat });
          }
        }
      }
    }
    W3D.snapHeroMeshesToSpawn(state.heroes);
    renderCrewPanel();
  }

  function renderCrewPanel() {
    _ahcHeroId = null;
    updateCrewCardsUI();
    if (crewPanel) crewPanel.innerHTML = "";
  }

  function getHeroStatusText(h) {
    if (!h) return "Gotowy";
    if (h.busyTimer > 0) return `📦 ${h.busyReason} (${Math.ceil(h.busyTimer)}s)`;
    if (h.afk) return `AFK: ${h.afkReason}`;
    if (h.isSmoking) return "Na fajce (Palarnia)";
    if (h.aiPhase === "riding_elev") return `🛗 ${h.assignedElevIdx === 1 ? "B" : "A"}`;
    if (h.aiPhase === "entering_elev") return `🚶 Wsiada (${h.assignedElevIdx === 1 ? "B" : "A"})`;
    if (h.aiPhase === "exiting_elev") return `🚶 Wysiada (${h.assignedElevIdx === 1 ? "B" : "A"})`;
    if (h.isSitting) return "🪑 Siedzi";
    if (h.aiPhase === "waiting_elev") {
      const el = state.elevators[h.assignedElevIdx || 0];
      const pos = el ? el.queue.findIndex((q) => q.heroId === h.id) + 1 : 1;
      return `🛗 Czeka #${Math.max(1, pos)}`;
    }
    if (h.aiPhase === "working") return `🔧 ${Math.round(h.workProgress * 100)}%`;
    if (h.targetRoomId) return `→ ${roomMap[h.targetRoomId]?.short || "cel"}`;
    if (h.id === state.selectedHeroId) return "● Aktywny";
    return "Gotowy";
  }

  function getHeroFloorLabel(h, markActive = false) {
    if (markActive && h.id === state.selectedHeroId) return "TY";
    const roomNow = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    if (roomNow && roomNow.outdoor) return "DWÓR";
    return h.floor === 0 ? "PARTER" : `P${h.floor}`;
  }

  const BAZA_PHONE_POS = { x: -21.12, z: 9.34, floor: 5 };
  const COFFEE_SPOTS = {
    maciek:  { x: -22.2, z: 7.05 },
    mirek:   { x: -21.4, z: 6.55 },
    jacek:   { x: -20.4, z: 6.55 },
    daniel:  { x: -19.6, z: 7.05 },
    maciek2: { x: -20.9, z: 8.0 }
  };

  function _gatherTeamForCoffee() {
    if (state._coffeeSavedPos) return;
    // The cutscene borrows the actors. Keep routes, seats and elevator queues intact.
    state._coffeeSavedPos = state.heroes.map(hr => ({
      id: hr.id, floor: hr.floor, y3d: hr.y3d, x3d: hr.x3d, z3d: hr.z3d,
      rotY: hr.rotY, roomId: hr.roomId, aiPhase: hr.aiPhase, isMoving: hr.isMoving,
      isSmoking: hr.isSmoking, afk: hr.afk, isSitting: hr.isSitting, interactAnim: hr.interactAnim
    }));
    state.heroes.forEach((hr) => {
      const sp = COFFEE_SPOTS[hr.id] || { x: -21.0, z: 7.2 };
      hr.isSitting = false;
      hr.interactAnim = null;
      hr.isSmoking = false;
      hr.afk = false;
      hr.isMoving = false;
      hr.aiPhase = "idle";
      hr.floor = 5;
      hr.y3d = 5 * FLOOR_H;
      hr.x3d = sp.x;
      hr.z3d = sp.z;
      hr.roomId = "f5_baza";
      hr.partyMode = true;
      hr.rotY = Math.atan2(-20.9 - sp.x, 7.2 - sp.z);
    });
    if (SFX.partyPop) SFX.partyPop();
    setTimeout(() => { if (SFX.laugh) SFX.laugh(); }, 550);
  }

  function _disperseTeamAfterCoffee() {
    state.heroes.forEach((hr) => { hr.partyMode = false; });
    if (!state._coffeeSavedPos) return;
    const saved = state._coffeeSavedPos;
    state._coffeeSavedPos = null;
    saved.forEach((s) => {
      const hr = state.heroes.find((x) => x.id === s.id);
      if (!hr) return;
      Object.assign(hr, s);
      if (hr.id === "jacek" && getHeroLockReason(hr.id) &&
          detectCurrentRoom(hr.x3d, hr.z3d, hr.floor)?.id !== "f5_serwerownia") {
        // A story-locked actor cannot follow waypoints. Restore his quest position.
        const room = roomMap.f5_serwerownia;
        Object.assign(hr, { x3d: room.x, z3d: 1.8, floor: room.floor, y3d: room.floor * FLOOR_H,
          roomId: room.id, aiPhase: "idle", isMoving: false, isSitting: false, waypoints: [] });
      }
    });
    addLog("Po przerwie ekipa wraca do swoich zajęć.", "info", "Baza IT");
  }

  function getQuestsForHero(heroId) {
    if (!state.storyMode || !S) return [];
    const main = getActiveMainQuest();
    const sides = getAvailableSideQuests();
    return [main, ...sides].filter((q) => q && (q.recommended?.length ? q.recommended.includes(heroId) : heroId === "maciek"));
  }

  function renderGTAWheel() {
    if (!gtaWheelArena || !state.heroes.length) return;
    gtaWheelArena.querySelectorAll(".gta-wheel-node").forEach((n) => n.remove());
    const n = state.heroes.length;
    const radius = 158;
    const cx = 220;
    const cy = 220;
    state.heroes.forEach((h, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / n;
      const x = cx + Math.cos(ang) * radius;
      const y = cy + Math.sin(ang) * radius;
      const lockReason = getHeroLockReason(h.id);
      const qCount = lockReason ? 0 : getQuestsForHero(h.id).length;
      const en = Math.max(0, Math.min(100, Math.round(h.energy)));
      const rCol = lockReason ? "#64748b" : (en < 28 ? "#ef4444" : h.color);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gta-wheel-node${state.selectedHeroId === h.id ? " active" : ""}${state.wheelFocusedHeroId === h.id ? " focused" : ""}${lockReason ? " locked" : ""}`;
      btn.dataset.hid = h.id;
      btn.style.left = `${(x / 440) * 100}%`;
      btn.style.top = `${(y / 440) * 100}%`;
      btn.style.setProperty("--node-col", h.color);
      btn.innerHTML = `
        <span class="gwn-key">${h.key}</span>
        ${lockReason ? `<span class="gwn-badge" title="${escapeHtml(lockReason)}">🔒</span>` : (qCount > 0 ? `<span class="gwn-badge" title="Aktywne zadania">${qCount}</span>` : "")}
        <span class="gwn-ring" style="background:conic-gradient(${rCol} ${en}%, rgba(148,163,184,0.18) 0)">
          <span class="gwn-avatar">${getHeroSVG(h, 36)}</span>
        </span>
        <span class="gwn-name">${escapeHtml(h.name)}</span>
        <span class="gwn-floor">${escapeHtml(lockReason ? "🔒 Fabuła" : getHeroFloorLabel(h, false))}</span>
      `;
      btn.addEventListener("mouseenter", () => setWheelFocus(h.id));
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.wheelFocusedHeroId = h.id;
        closeGTAWheel(true);
      });
      gtaWheelArena.appendChild(btn);
    });
    updateWheelCenter();
  }

  function setWheelFocus(heroId) {
    state.wheelFocusedHeroId = heroId;
    if (!gtaWheelArena) return;
    gtaWheelArena.querySelectorAll(".gta-wheel-node").forEach((n) => {
      n.classList.toggle("focused", n.dataset.hid === heroId);
    });
    updateWheelCenter();
  }

  function updateWheelCenter() {
    if (!gtaWheelCenter) return;
    const h = state.heroes.find((x) => x.id === (state.wheelFocusedHeroId || state.selectedHeroId));
    if (!h) return;
    gtaWheelCenter.style.setProperty("--gwc-col", h.color);
    if (gwcName) gwcName.textContent = h.name;
    const lockReason = getHeroLockReason(h.id);
    if (gwcRole) gwcRole.textContent = lockReason ? "🔒 Postać niedostępna" : (h.title || h.role || "Dział IT");
    if (gwcMeta) gwcMeta.textContent = lockReason || `${getHeroFloorLabel(h, false)} • ${getHeroStatusText(h)}`;
    if (gwcEnFill) {
      const en = Math.max(0, Math.min(100, Math.round(h.energy)));
      gwcEnFill.style.width = `${en}%`;
      gwcEnFill.style.background = en < 28 ? "#ef4444" : h.color;
    }
  }

  function openGTAWheel() {
    if (state.storyMode) return;
    if (state.storyMode) return;
    if (!state.running || state.dialogueOpen || state.cutsceneOpen || MG.active || state.bookOpen) return;
    if (!gtaWheelOverlay || state.wheelOpen) return;
    state.wheelOpen = true;
    state.wheelFocusedHeroId = state.selectedHeroId;
    if (SFX.wheelWhoosh) SFX.wheelWhoosh();
    renderGTAWheel();
    gtaWheelOverlay.classList.remove("hidden");
  }

  function closeGTAWheel(applySelection = false) {
    if (!state.wheelOpen) return;
    state.wheelOpen = false;
    if (gtaWheelOverlay) gtaWheelOverlay.classList.add("hidden");
    const targetId = state.wheelFocusedHeroId;
    state.wheelFocusedHeroId = null;
    if (applySelection && targetId && targetId !== state.selectedHeroId) {
      switchActiveHero(targetId);
    }
  }

  function buildQuestCardElement(q, isMain) {
    const tracked = getTrackedQuest();
    const rInfo = roomMap[q.roomId];
    const floorShort = rInfo ? (rInfo.floor === 0 ? "Parter" : `${rInfo.floor}p`) : "";
    const isHere = isActiveHeroAtQuestRoom(q);
    const selfLock = isSelfTalkQuest(q);
    const isTracked = !!(tracked && tracked.id === q.id);
    const canSend = !!q.allowSend;
    const sentHero = canSend ? state.heroes.find((h) => h.targetSideQuestId === q.id) : null;
    const recCandidates = canSend ? (q.recommended || []).filter((id) => id !== q.forbidHeroId && id !== state.selectedHeroId && !getHeroLockReason(id)) : [];
    const recHero = (!sentHero && recCandidates.length) ? state.heroes.find((h) => h.id === recCandidates[0]) : null;
    const altHero = selfLock ? state.heroes.find((x) => x.id !== q.forbidHeroId) : null;
    const altIdx = altHero ? D.HEROES.findIndex((d) => d.id === altHero.id) + 1 : 1;
    const hintText = selfLock
      ? `🔄 Przełącz na [${altIdx}] ${altHero ? altHero.name : "innego"} — nie możesz gadać sam ze sobą`
      : (isHere ? "📍 Jesteś na miejscu — naciśnij [G]" : `🚶 ${q.locationHint || getQuestPlaceLabel(q.roomId)}`);
    const rewPills = _formatRewardPills(q.reward, null).map((p) => `<span class="quest-rew-pill">${escapeHtml(p.text)}</span>`).join("");
    const recArr = Array.isArray(q.recommended) ? q.recommended : [];
    const roleTag = recArr.length === 1
      ? `🎯 Tylko ${heroNameById[recArr[0]] || recArr[0]}`
      : (recArr.length > 1 ? `👥 ${recArr.map((id) => heroNameById[id] || id).join(" / ")}` : "");
    const pillLabel = isMain ? (q.moodTag || "Cel główny") : "Opcjonalne";
    const btnLabel = selfLock
      ? `🔒 Przełącz postać (nie ${q.npcName})`
      : (isHere
        ? (q.actionLabel || "Rozpocznij scenę")
        : `🔒 ${rInfo && rInfo.outdoor ? "Wyjdź na Palarnię" : `Wejdź do ${rInfo ? rInfo.num : "pokoju"} (${floorShort})`}`);
    const card = document.createElement("div");
    card.className = `quest-card ${isMain ? "main" : "side"}${isTracked ? " tracked" : ""}`;
    card.id = `qcard-${q.id}`;
    card.innerHTML = `
      <div class="quest-kicker-row">
        <span class="quest-type-pill">${escapeHtml(pillLabel)}</span>
        ${roleTag ? `<span class="scene-room-pill" style="color:#fde68a;">${escapeHtml(roleTag)}</span>` : ""}
        <button type="button" class="quest-track-btn ${isTracked ? "active" : ""}" data-trackq="${q.id}" title="Śledź to zadanie na mapie 3D">${isTracked ? "🎯 Śledzone" : "📍 Śledź"}</button>
        <span class="scene-room-pill">${rInfo ? `${rInfo.icon} ${rInfo.num} · ${floorShort}` : "Centrala"}</span>
      </div>
      <div class="scene-headline">${escapeHtml(q.headline)}</div>
      <div class="scene-story">${escapeHtml(q.summary)}</div>
      ${rewPills ? `<div class="quest-reward-row">${rewPills}</div>` : ""}
      <div class="quest-loc-hint ${isHere && !selfLock ? "here" : ""}">${escapeHtml(hintText)}</div>
      ${sentHero ? `<div class="quest-sent-row"><span>🚶 ${escapeHtml(sentHero.name)} idzie na miejsce...</span><button type="button" class="quest-cancel-btn" data-cancelq="${sentHero.id}">Odwołaj</button></div>` : ""}
      <div class="scene-footer">
        <button class="quest-primary-btn ${isHere && !selfLock ? "" : "locked-remote"}" data-startq="${q.id}">${escapeHtml(btnLabel)}</button>
        ${recHero ? `<button class="t-assign-btn" data-gotoh="${recHero.id}" data-room="${q.roomId}" data-sideq="${q.id}">Wyślij ${HERO_ACCUSATIVE[recHero.id] || recHero.name}</button>` : ""}
      </div>
    `;
    card.querySelector("[data-trackq]").addEventListener("click", (ev) => {
      ev.stopPropagation();
      setTrackedQuest(q.id);
      if (state.bookOpen) renderBook();
    });
    card.querySelector("[data-startq]").addEventListener("click", () => {
      if (state.bookOpen && isHere && !selfLock) closeBook();
      startStoryQuest(q.id);
    });
    if (state.storyMode && !isHere) card.querySelector(".scene-footer").remove();
    const cancelBtn = card.querySelector("[data-cancelq]");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        const hero = state.heroes.find((h) => h.id === cancelBtn.dataset.cancelq);
        if (hero) {
          hero.targetSideQuestId = null;
          cancelHeroElevatorRequests(hero.id);
          hero.assignedElevIdx = null;
          hero.waypoints = [];
          hero.targetRoomId = null;
          if (hero.aiPhase !== "riding_elev") hero.aiPhase = "idle";
          lastTicketSig = "";
          addLog(`Odwołano ${HERO_ACCUSATIVE[hero.id] || hero.name}.`, "info", "Zespół");
          renderTicketsUI();
          if (state.bookOpen) renderBook();
        }
      });
    }
    const goBtn = card.querySelector("[data-gotoh]");
    if (goBtn) {
      goBtn.addEventListener("click", () => {
        const hero = state.heroes.find((h) => h.id === goBtn.dataset.gotoh);
        if (hero && hero.id !== q.forbidHeroId && !getHeroLockReason(hero.id)) {
          state.heroes.forEach((other) => {
            if (other.id !== hero.id && other.targetSideQuestId === goBtn.dataset.sideq) other.targetSideQuestId = null;
          });
          hero.targetSideQuestId = goBtn.dataset.sideq;
          assignHeroToRoom(hero, goBtn.dataset.room, null);
          lastTicketSig = "";
          addLog(`${hero.name} rusza załatwić błahe zadanie w ${rInfo ? rInfo.short : "celu"}.`, "info", "Wysłano");
          renderTicketsUI();
          if (state.bookOpen) renderBook();
        }
      });
    }
    return card;
  }

  function drawQuestFloor(floor, quests, player) {
    const rooms = Object.values(roomMap).filter(r => r.floor === floor && !r.outdoor && Number.isFinite(r.x1));
    const targets = new Set(quests.map(q => q.roomId));
    const plan = W3D.getFloorPlan(floor).map(b =>
      `<rect x="${b.minX}" y="${b.minZ}" width="${b.maxX-b.minX}" height="${b.maxZ-b.minZ}" fill="#27354c"/>`
    ).join("");
    const blocks = rooms.map(r => {
      const active = targets.has(r.id);
      const label = active ? `<text x="${r.x}" y="${r.z + 0.7}" text-anchor="middle" fill="#111827" font-size="2.1" font-weight="bold">${escapeHtml(r.num)}</text>` : "";
      const door = Number.isFinite(r.doorX) ? `<circle cx="${r.doorX}" cy="${r.doorZ}" r=".47" fill="#fff"/>` : "";
      return `<rect x="${r.x1}" y="${r.z1}" width="${r.x2-r.x1}" height="${r.z2-r.z1}" fill="${active ? "#fbbf24" : "#334155"}" stroke="#101827" stroke-width=".25"/>${label}${door}`;
    });
    const dot = player.floor === floor ? `<circle cx="${player.x3d}" cy="${player.z3d}" r=".78" fill="#22d3ee" stroke="#fff" stroke-width=".2"/>` : "";
    return `<svg class="quest-plan" viewBox="-27 -13 54 26" aria-label="Plan pomieszczeń">${plan}${blocks.join("")}<text x="-3" y="0.5" font-size="1.7" fill="#fff" text-anchor="middle">↕</text>${dot}</svg>`;
  }

  function renderCampaignTasks() {
    const main = getActiveMainQuest();
    const optional = getAvailableSideQuests();
    const heading = (label) => `<div class="book-page-heading">${label}</div>`;
    if (state.bookTab === "map") {
      const player = state.heroes.find(h => h.id === state.selectedHeroId);
      const floorName = floor => floor ? `Piętro ${floor}` : "Parter";
      bookPageLeft.innerHTML = heading("Mapa pięter") + `<div class="book-info-card">Jesteś tutaj · ${floorName(player.floor)}<br>${escapeHtml(detectCurrentRoom(player.x3d, player.z3d, player.floor)?.short || "Korytarz")}</div>`;
      bookPageRight.innerHTML = heading("Wybierz cel na piętrze");
      bookPageLeft.insertAdjacentHTML("beforeend", '<div class="plan-key">🔵 Ty　 🟨 Cel　 ⚪ Wejście　 ↕ Windy</div>');
      const goals = [main, ...optional].filter(Boolean);
      const floors = [...new Set([player.floor, ...goals.map(q => roomMap[q.roomId].floor)])].sort((a,b) => b-a);
      for (const floor of floors) {
        const quests = goals.filter(q => roomMap[q.roomId].floor === floor);
        bookPageLeft.insertAdjacentHTML("beforeend", `<div class="book-info-card"><b>${floorName(floor)}</b>${drawQuestFloor(floor, quests, player)}</div>`);
        for (const q of quests) {
          const btn = document.createElement("button");
          btn.className = "quest-destination";
          btn.innerHTML = `<strong>${escapeHtml(q.locationHint)}</strong><br>${escapeHtml(q.headline)} →`;
          btn.onclick = () => {
            if (state.trackedQuestId !== q.id) setTrackedQuest(q.id);
            closeBook();
          };
          bookPageRight.appendChild(btn);
        }
      }
      return;
    }
    bookPageLeft.innerHTML = heading("Główny cel");
    bookPageRight.innerHTML = heading(`Opcjonalne zgłoszenia · ${optional.length}`);
    if (main) bookPageLeft.appendChild(buildQuestCardElement(main, true));
    else bookPageLeft.append("Brak aktywnego celu.");
    for (const q of optional) bookPageRight.appendChild(buildQuestCardElement(q, false));
    if (!optional.length) bookPageRight.append("Brak otwartych zgłoszeń.");
  }

  function renderBook() {
    if (!bookModal || !bookTabsEl || !bookPageLeft || !bookPageRight) return;
    if (bookActPill) bookActPill.textContent = state.storyMode ? `Akt ${state.storyAct}/${S ? S.ACTS.length : 5}` : `Dzień ${state.dayIndex + 1}`;
    bookTabsEl.innerHTML = "";

    bookPageLeft.scrollTop = bookPageRight.scrollTop = 0;
    if (state.storyMode) {
      for (const [id, label] of [["tasks", "Zadania"], ["map", "Mapa pięter"], ["story", "Kronika"]]) {
        const tab = document.createElement("button");
        tab.className = "book-tab" + (state.bookTab === id ? " active" : "");
        tab.style.setProperty("--tab-col", "#fbbf24");
        tab.textContent = label;
        tab.onclick = () => { state.bookTab = id; SFX.click(); renderBook(); };
        bookTabsEl.appendChild(tab);
      }
      if (state.bookTab !== "story") return renderCampaignTasks();
    }
    if (!state.storyMode) {
      const storyTab = document.createElement("button");
      storyTab.type = "button";
      storyTab.className = `book-tab${state.bookTab === "story" ? " active" : ""}`;
      storyTab.style.setProperty("--tab-col", "#fbbf24");
      storyTab.innerHTML = `📖 Fabuła`;
      storyTab.onclick = () => { state.bookTab = "story"; if (SFX.pageFlip) SFX.pageFlip(); else SFX.click(); renderBook(); };
      bookTabsEl.appendChild(storyTab);
    }

    if (!state.storyMode) state.heroes.forEach((h) => {
      const lockReason = getHeroLockReason(h.id);
      const cnt = lockReason ? 0 : getQuestsForHero(h.id).length;
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = `book-tab${state.bookTab === h.id ? " active" : ""}${lockReason ? " locked" : ""}`;
      tb.style.setProperty("--tab-col", h.color);
      tb.dataset.btab = h.id;
      tb.innerHTML = `<span class="btab-dot"></span><span>${lockReason ? "🔒 " : ""}${escapeHtml(h.name)}</span>${cnt > 0 ? `<span class="btab-count">${cnt}</span>` : ""}`;
      tb.onclick = () => { state.bookTab = h.id; if (SFX.pageFlip) SFX.pageFlip(); else SFX.click(); renderBook(); };
      bookTabsEl.appendChild(tb);
    });

    bookPageLeft.innerHTML = "";
    bookPageRight.innerHTML = "";

    if (state.bookTab === "story" || !state.heroes.some((h) => h.id === state.bookTab)) {
      const totalActs = S ? S.ACTS.length : 5;
      const act = (S && S.ACTS.find((a) => a.num === state.storyAct)) || { num: 1, title: (S && S.TITLE) || "Operacja Czarna Lista", summary: "" };
      const totalClues = S ? Object.keys(S.CLUES).length : 0;
      const segs = Array.from({ length: totalActs }, (_, i) => i + 1).map((n) => `<span class="act-seg ${n < act.num ? "done" : n === act.num ? "active" : ""}"></span>`).join("");
      const clueHtml = state.clues.size
        ? Array.from(state.clues).map((cid) => {
            const cl = S && S.CLUES[cid];
            return cl ? `<span class="clue-chip">${cl.icon} ${escapeHtml(cl.title)}</span>` : "";
          }).join("")
        : `<span style="font-size:11.5px;color:#94a3b8;">Brak zebranych tropów — rozmawiaj ze świadkami i sprawdzaj dowody!</span>`;

      bookPageLeft.innerHTML = `
        <div class="book-page-heading"><span>Akt ${act.num}/${totalActs} • Kampania</span><span>${formatTime(state.gameMinutes)}</span></div>
        <div class="book-info-card">
          <div class="bic-title">Rozdział ${act.num}</div>
          <div style="font-size:18px;font-weight:900;color:#f8fafc;margin-bottom:5px;">${escapeHtml(act.title)}</div>
          <div class="bic-body">${escapeHtml(act.summary)}</div>
          <div class="act-steps" style="margin-top:10px;">${segs}</div>
        </div>
        <div class="book-info-card">
          <div class="bic-title">Zebrane tropy (${state.clues.size}/${totalClues})</div>
          <div class="clue-chip-row">${clueHtml}</div>
        </div>
        <div class="book-info-card">
          <div class="bic-title">Postęp śledztwa</div>
          <div class="bic-body">Ukończone sceny: <b>${state.completedQuests.size}</b> • Decyzje: <b>${state.decisions.length}</b> • Sekret S+: <b>${isSecretEndingUnlocked() ? "ODBLOKOWANY" : "W toku"}</b></div>
        </div>
        <div class="book-action-row">
          <button type="button" class="book-btn-primary" id="book-open-clues">🔍 Pełny notatnik tropów i zakończeń</button>
        </div>
      `;
      const clBtn = bookPageLeft.querySelector("#book-open-clues");
      if (clBtn) clBtn.onclick = () => { closeBook(); openCluesModal(); };

      const head = document.createElement("div");
      head.className = "book-page-heading";
      head.innerHTML = `<span>Kronika zdarzeń</span><span>${state.completedQuests.size} ukończ.</span>`;
      bookPageRight.appendChild(head);

      const main = getActiveMainQuest();
      if (main && !state.storyMode) bookPageRight.appendChild(buildQuestCardElement(main, true));
      const logBox = document.createElement("div");
      logBox.className = "book-info-card";
      const entries = state.logEntries;
      logBox.innerHTML = `
        <div class="story-timeline">
          ${entries.length ? entries.map((e) => `
            <div class="log-entry ${e.type}">
              <span class="log-dot"></span>
              <div class="log-head"><span class="log-time">${escapeHtml(e.time)}</span><span class="log-speaker">${escapeHtml(e.speaker)}</span></div>
              <div class="log-text">${escapeHtml(e.text)}</div>
            </div>
          `).join("") : `<div style="font-size:11.5px;color:#94a3b8;">Brak wpisów.</div>`}
        </div>
      `;
      bookPageRight.appendChild(logBox);
      return;
    }

    const h = state.heroes.find((x) => x.id === state.bookTab);
    const en = Math.max(0, Math.min(100, Math.round(h.energy)));
    const nic = Math.max(0, Math.min(100, Math.round(h.nicotine || 0)));
    const heroRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    const locTxt = heroRoom ? (heroRoom.outdoor ? "Palarnia (Dwór)" : `${heroRoom.short} • P${heroRoom.floor}`) : getHeroFloorLabel(h, false);
    const isSel = state.selectedHeroId === h.id;
    const lockReason = getHeroLockReason(h.id);
    bookPageLeft.innerHTML = `
      <div class="book-hero-header" style="--bh-col:${h.color}">
        <div class="book-hero-portrait">${getHeroSVG(h, 66)}</div>
        <div>
          <div class="book-hero-name">${lockReason ? "🔒 " : ""}${escapeHtml(h.name)}</div>
          <div class="book-hero-role">${escapeHtml(h.title || h.role || "Dział IT")}</div>
          <div class="book-hero-loc">📍 ${escapeHtml(locTxt)} • ${escapeHtml(lockReason ? "Zablokowana fabularnie" : getHeroStatusText(h))}</div>
        </div>
      </div>
      ${lockReason ? `<div class="book-info-card" style="border-color:rgba(251,191,36,0.45);"><div class="bic-title">Kiedy dołączy?</div><div class="bic-body">${escapeHtml(lockReason)}</div></div>` : ""}
      <div class="book-info-card">
        <div class="book-meter-row"><span>Energia / Skupienie</span><strong>${en}%</strong></div>
        <div class="book-bar-bg"><div class="book-bar-fill" style="width:${en}%;background:${en < 28 ? "#ef4444" : h.color}"></div></div>
        ${h.id === "mirek" ? `
          <div class="book-meter-row"><span>🚬 Pasek nikotyny</span><strong>${nic}%</strong></div>
          <div class="book-bar-bg"><div class="book-bar-fill" style="width:${nic}%;background:#a855f7"></div></div>
        ` : ""}
      </div>
      <div class="book-info-card">
        <div class="bic-title">Umiejętność pasywna</div>
        <div class="bic-body"><b>${escapeHtml(h.passiveName || "Specjalizacja")}</b><br>${escapeHtml(h.passiveDesc || "")}</div>
      </div>
      <div class="book-info-card">
        <div class="bic-title">Umiejętność specjalna (PPM)</div>
        <div class="bic-body"><b>⚡ ${escapeHtml(h.activeName)}</b><br>${escapeHtml(h.activeDesc)}</div>
      </div>
      <div class="book-action-row">
        <button type="button" class="book-btn-primary" id="book-switch-hero" ${isSel || lockReason ? "disabled" : ""}>${isSel ? "✓ Aktualna postać" : lockReason ? "🔒 Niedostępna" : `Przełącz na [${h.key}] ${escapeHtml(h.name)}`}</button>
        <button type="button" class="book-btn-skill" id="book-use-skill" ${h.cooldown > 0 || lockReason ? "disabled" : ""}>${lockReason ? "🔒 Zablok." : h.cooldown > 0 ? `Odnowienie ${Math.ceil(h.cooldown)}s` : "⚡ Użyj [PPM]"}</button>
      </div>
    `;
    const swBtn = bookPageLeft.querySelector("#book-switch-hero");
    if (swBtn) swBtn.onclick = () => { closeBook(); switchActiveHero(h.id); };
    const skBtn = bookPageLeft.querySelector("#book-use-skill");
    if (skBtn) skBtn.onclick = () => { triggerHeroSkill(h.id); renderBook(); };

    const qHead = document.createElement("div");
    qHead.className = "book-page-heading";
    const hQuests = getQuestsForHero(h.id);
    qHead.innerHTML = `<span>Zadania dla: ${escapeHtml(h.name)}</span><span>${hQuests.length} akt.</span>`;
    bookPageRight.appendChild(qHead);

    if (hQuests.length === 0) {
      const emp = document.createElement("div");
      emp.className = "book-empty";
      emp.innerHTML = `Aktualnie brak zadań dla roli <b>${escapeHtml(h.name)}</b>.<br>Sprawdź zakładkę <b>📖 Fabuła</b> albo przełącz się na kolegę.`;
      bookPageRight.appendChild(emp);
    } else {
      hQuests.forEach((q) => bookPageRight.appendChild(buildQuestCardElement(q, q.type === "main")));
    }
  }

  function openBook(tabId = null) {
    if (!bookModal || !state.running || state.dialogueOpen || state.cutsceneOpen || MG.active) return;
    closeGTAWheel(false);
    if (state.storyMode) state.bookTab = "tasks";
    else if (tabId) state.bookTab = tabId;
    else if (!state.bookTab) state.bookTab = state.selectedHeroId || "story";
    state.bookOpen = true;
    state.paused = true;
    renderBook();
    bookModal.classList.remove("hidden");
    if (SFX.pageFlip) SFX.pageFlip();
    else SFX.click();
    syncMusicMuffle();
  }

  function closeBook() {
    if (!state.bookOpen || !bookModal) return;
    state.bookOpen = false;
    state.paused = false;
    keysPressed.clear();
    bookModal.classList.add("hidden");
    syncMusicMuffle();
    updateTrackerHUD();
  }

  function toggleBook() {
    if (state.bookOpen) closeBook();
    else openBook(state.selectedHeroId || "story");
  }

  function switchActiveHero(heroId) {
    if (state.storyMode && heroId !== "maciek") {
      showStoryToast("TYLKO MACIEK 1", "W kampanii reszta zespołu działa jako towarzysze");
      return;
    }
    const hero = state.heroes.find((h) => h.id === heroId);
    if (!hero) return;
    const lockReason = getHeroLockReason(heroId);
    if (lockReason) {
      SFX.error();
      showStoryToast(`🔒 ${hero.name.toUpperCase()} NIEDOSTĘPNY`, lockReason);
      addLog(`🔒 ${hero.name}: ${lockReason}.`, "info", "Fabuła");
      return;
    }
    SFX.click();

    if (hero.afk) {
      hero.afk = false;
      hero.nicotine = Math.max(hero.nicotine, 65);
      hero.idleTimer = 0;
      addLog(`${hero.name} przywołany do porządku!`, "info");
    }

    if (state.selectedHeroId !== heroId) {
      state.selectedHeroId = heroId;
      state.activeChallenge = null;
      const hadSideQuest = hero.targetSideQuestId || null;
      if (hadSideQuest) {
        hero.targetSideQuestId = null;
        hero.targetTicketId = null;
        lastTicketSig = "";
        addLog(`Przejąłeś kontrolę nad ${hero.name} — dokończ zadanie ręcznie [G] na miejscu albo wyślij innego kolegę.`, "info", "Przejęcie");
      }
      if (!hero.isSmoking && hero.aiPhase !== "riding_elev") {
        cancelHeroElevatorRequests(hero.id);
        hero.assignedElevIdx = null;
        hero.waypoints = [];
        hero.targetRoomId = null;
        hero.aiPhase = hero.workingTicketId ? "working" : "idle";
      }
      W3D.triggerGTASwitch(hero);
      if (hero.id === "mirek" && hero.isSmoking) {
        SFX.swagBeat();
      }
      updateInteractionUI(hero);
      renderTicketsUI();
      updateTrackerHUD();
      _modalFrameDirty = true;
    }
    updateSelectionUI();
  }

  function updateSelectionUI() {
    document.querySelectorAll(".crew-card").forEach((c) => {
      c.classList.toggle("selected", c.id === `crew-card-${state.selectedHeroId}`);
    });
    const wheelBtn = document.getElementById("ahc-wheel-btn");
    if (wheelBtn) wheelBtn.style.display = state.storyMode ? "none" : "";
  }

  const HERO_ACCUSATIVE = {
    maciek: "Maćka",
    mirek: "Mirka",
    jacek: "Jacka",
    daniel: "Daniela",
    maciek2: "Maćka 2"
  };

  function formatThreadsLabel(n) {
    if (n <= 0) return "Spokój";
    if (n === 1) return "1 wątek";
    if (n >= 2 && n <= 4) return `${n} wątki`;
    return `${n} wątków`;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function parseStoryEntry(rawMsg, type, customSpeaker) {
    let text = String(rawMsg || "").trim();
    // Zdejmij początkowe dekoracyjne emotki/znaki, żeby feed był czytelny i spójny
    text = text.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "").trim();

    let tag = "";
    const tagMatch = text.match(/\s*\(([+-]\d+[^)]{0,24})\)\s*[!.]?$/);
    if (tagMatch) {
      tag = tagMatch[1].trim();
      text = text.slice(0, tagMatch.index).trim();
    }

    let speaker = customSpeaker || "";
    if (!speaker) {
      const colonIdx = text.indexOf(":");
      const prefix = colonIdx > 0 && colonIdx <= 34 ? text.slice(0, colonIdx).trim() : "";
      if (prefix && !/^["„]/.test(prefix) && !/\d{2}:\d{2}/.test(prefix) && !prefix.includes("?")) {
        const cleanPrefix = prefix.replace(/\s*\[[^\]]+\]\s*/g, " ").trim();
        if (cleanPrefix.length >= 2 && cleanPrefix.length <= 28) {
          speaker = cleanPrefix;
          text = text.slice(colonIdx + 1).trim();
        }
      }
    }

    if (!speaker) {
      if (type === "kinga") speaker = "Kinga";
      else if (type === "good") speaker = "Załatwione";
      else if (type === "bad") speaker = "Zwrot akcji";
      else speaker = "Kronika";
    }

    if (text && !/[.!?…"”]$/.test(text)) text += ".";
    return { speaker, text, tag };
  }

  function addLog(msg, type = "info", speaker = null) {
    const timeStr = formatTime(state.gameMinutes);
    const parsed = parseStoryEntry(msg, type, speaker);
    state.logEntries = state.logEntries || [];
    state.logEntries.unshift({ time: timeStr, type, speaker: parsed.speaker, text: parsed.text, tag: parsed.tag || "" });
    if (state.logEntries.length > 36) state.logEntries.length = 36;
    if (!eventLogEl) return;
    const item = document.createElement("div");
    item.className = `log-entry ${type}`;
    item.innerHTML = `
      <span class="log-dot"></span>
      <div class="log-head">
        <span class="log-time">${timeStr}</span>
        <span class="log-speaker">${escapeHtml(parsed.speaker)}</span>
        ${parsed.tag ? `<span class="log-tag">${escapeHtml(parsed.tag)}</span>` : ""}
      </div>
      <div class="log-text">${escapeHtml(parsed.text)}</div>
    `;
    eventLogEl.prepend(item);
    while (eventLogEl.children.length > 36) {
      eventLogEl.removeChild(eventLogEl.lastChild);
    }
  }

  let _chapterRefs = null;
  let _lastChapterSig = "";
  function updateChapterCard() {
    if (!_chapterRefs) {
      _chapterRefs = {
        kicker: document.getElementById("chapter-kicker"),
        clues: document.getElementById("chapter-clues"),
        title: document.getElementById("chapter-title"),
        desc: document.getElementById("chapter-desc"),
        steps: document.getElementById("act-steps")
      };
    }
    if (state.storyMode && S) {
      const act = S.ACTS.find((a) => a.num === state.storyAct) || S.ACTS[0];
      const totalClues = Object.keys(S.CLUES).length;
      const sig = `S|${act.num}|${state.clues.size}`;
      if (sig === _lastChapterSig) return;
      _lastChapterSig = sig;
      if (_chapterRefs.kicker) _chapterRefs.kicker.textContent = `AKT ${act.num}/${S.ACTS.length} • ${formatTime(state.gameMinutes)}`;
      if (_chapterRefs.clues) _chapterRefs.clues.textContent = `🔍 Tropy: ${state.clues.size}/${totalClues}`;
      if (_chapterRefs.title) _chapterRefs.title.textContent = act.title;
      if (_chapterRefs.desc) _chapterRefs.desc.textContent = act.summary;
      if (_chapterRefs.steps) {
        const segs = _chapterRefs.steps.querySelectorAll(".act-seg");
        segs.forEach((seg, idx) => {
          seg.classList.toggle("done", idx + 1 < act.num);
          seg.classList.toggle("active", idx + 1 === act.num);
        });
      }
      return;
    }
    const dayCfg = D.DAYS[state.dayIndex];
    const m = state.gameMinutes;
    const pct = Math.max(0, Math.min(100, ((m - SHIFT_START_MIN) / (SHIFT_END_MIN - SHIFT_START_MIN)) * 100));
    const sig = `${dayCfg.id}|${Math.round(pct)}`;
    if (sig === _lastChapterSig) return;
    _lastChapterSig = sig;
    if (_chapterRefs.kicker) _chapterRefs.kicker.textContent = `ODCINEK ${dayCfg.id}/${D.DAYS.length} • ${dayCfg.name.toUpperCase()}`;
    if (_chapterRefs.title) _chapterRefs.title.textContent = dayCfg.subtitle;
    if (_chapterRefs.desc) _chapterRefs.desc.textContent = dayCfg.desc;
  }

  // ==================== SILNIK FABULARNY (5 AKTÓW, DIALOGI, TROPY) ====================
  function showStoryToast(kicker, title) {
    if (!storyToast) return;
    stKicker.textContent = kicker;
    stTitle.textContent = title;
    storyToast.classList.remove("hidden");
    state.storyToastTimer = 3.8;
  }

  const REL_LABELS = {
    ID: "Daniel", IJ: "Jacek", IM: "Mirek", I2: "Maciek 2", IK: "Kinga", II: "Iwona", IE: "Ewa"
  };

  function clamp0100(v) {
    return Math.max(0, Math.min(100, Number(v) || 0));
  }

  function getStoryParam(key) {
    if (key === "S" || key === "server") return state.serverHealth;
    if (key === "D") return state.paramD;
    if (key === "M") return state.paramM;
    if (key === "P") return state.paramP;
    if (key === "Z") return state.paramZ;
    return 0;
  }

  function addStoryParam(key, delta) {
    const d = Number(delta) || 0;
    if (!d) return;
    if (key === "S" || key === "server") state.serverHealth = clamp0100(state.serverHealth + d);
    else if (key === "D") state.paramD = clamp0100(state.paramD + d);
    else if (key === "M") state.paramM = clamp0100(state.paramM + d);
    else if (key === "P") state.paramP = clamp0100(state.paramP + d);
    else if (key === "Z") state.paramZ = clamp0100(state.paramZ + d);
  }

  function checkChoiceRequirements(ch) {
    const missingClue = ch.requireClue && !state.clues.has(ch.requireClue);
    if (missingClue) {
      return {
        locked: true,
        toneTxt: "🔒 Brak dowodu",
        hintTxt: (S && S.CLUES[ch.requireClue]) ? `Wymaga: ${S.CLUES[ch.requireClue].title}` : `Wymaga dowodu: ${ch.requireClue}`
      };
    }
    if (ch.requireSecret && !isSecretEndingUnlocked()) {
      return {
        locked: true,
        toneTxt: "🔒 Sekret S+",
        hintTxt: "Wymaga: 5/5 tropów, dowód USB, brak blefu i Audyt ≥90%"
      };
    }
    if (ch.requireFlag) {
      const reqFlags = Array.isArray(ch.requireFlag) ? ch.requireFlag : [ch.requireFlag];
      const missingFlag = reqFlags.find((f) => !state.flags.has(f));
      if (missingFlag) {
        return { locked: true, toneTxt: "🔒 Warunek fabularny", hintTxt: `Wymaga flagi: ${missingFlag}` };
      }
    }
    if (ch.requireRel) {
      const entries = ch.requireRel.id
        ? [[ch.requireRel.id, ch.requireRel]]
        : Object.entries(ch.requireRel);
      for (const [rid, cond] of entries) {
        const val = state.relations[rid] ?? 50;
        const min = typeof cond === "number" ? cond : cond.min;
        const max = typeof cond === "object" && cond !== null ? cond.max : undefined;
        if ((typeof min === "number" && val < min) || (typeof max === "number" && val > max)) {
          const who = REL_LABELS[rid] || rid;
          const reqStr = typeof min === "number" ? `≥${min}` : `≤${max}`;
          return { locked: true, toneTxt: "🔒 Relacja", hintTxt: `Wymaga relacji z ${who} ${reqStr} (masz ${Math.round(val)})` };
        }
      }
    }
    if (ch.requireParam) {
      const entries = ch.requireParam.id
        ? [[ch.requireParam.id, ch.requireParam]]
        : Object.entries(ch.requireParam);
      for (const [pid, cond] of entries) {
        const val = getStoryParam(pid);
        const min = typeof cond === "number" ? cond : cond.min;
        const max = typeof cond === "object" && cond !== null ? cond.max : undefined;
        if ((typeof min === "number" && val < min) || (typeof max === "number" && val > max)) {
          const reqStr = typeof min === "number" ? `≥${min}` : `≤${max}`;
          return { locked: true, toneTxt: "🔒 Parametr", hintTxt: `Wymaga ${pid} ${reqStr} (masz ${Math.round(val)})` };
        }
      }
    }
    return { locked: false, toneTxt: ch.tone || "Wybór", hintTxt: ch.effectHint || "" };
  }

  function applyStoryEffects(eff, onceKey = null) {
    if (!eff) return;
    if (eff.stress) state.directorStress = clamp0100(state.directorStress + eff.stress);
    if (eff.server) state.serverHealth = clamp0100(state.serverHealth + eff.server);
    if (eff.audit) state.auditScore = clamp0100(state.auditScore + eff.audit);
    if (eff.budget) state.budget = Math.max(0, state.budget + eff.budget);
    if (eff.energyAll) state.heroes.forEach((h) => { h.energy = Math.min(100, h.energy + eff.energyAll); });
    if (eff.S) addStoryParam("S", eff.S);
    if (eff.D) addStoryParam("D", eff.D);
    if (eff.M) addStoryParam("M", eff.M);
    if (eff.P) addStoryParam("P", eff.P);
    if (eff.Z) addStoryParam("Z", eff.Z);
    if (eff.rel && typeof eff.rel === "object") {
      const relKey = onceKey || `rel:${JSON.stringify(eff.rel)}`;
      if (!state.appliedRelEffects.has(relKey)) {
        state.appliedRelEffects.add(relKey);
        Object.entries(eff.rel).forEach(([rid, delta]) => {
          if (state.relations[rid] !== undefined) {
            state.relations[rid] = clamp0100(state.relations[rid] + (Number(delta) || 0));
          }
        });
      }
    }
  }

  function unlockClue(clueId) {
    if (!S || !clueId || state.clues.has(clueId)) return;
    const clue = S.CLUES[clueId];
    if (!clue) return;
    state.clues.add(clueId);
    SFX.kingaGossip();
    kingaBannerText.textContent = `${clue.icon} ${clue.title}: ${clue.desc}`;
    kingaBanner.classList.remove("hidden");
    showStoryToast("NOWY TROP", `${clue.icon} ${clue.title}`);
    addLog(`${clue.title} — ${clue.desc}`, "kinga", "Nowy trop");
    _lastChapterSig = "";
    updateChapterCard();
  }

  function getActiveMainQuest() {
    if (!state.storyMode || !S || !state.activeMainQuestId) return null;
    return S.QUESTS.find((q) => q.id === state.activeMainQuestId) || null;
  }

  function isSideQuestAvailable(q) {
    if (!q || q.type !== "side") return false;
    if (q.act > state.storyAct || state.completedQuests.has(q.id)) return false;
    if (q.availableAfter && !state.completedQuests.has(q.availableAfter)) return false;
    if (q.expiresAfter && state.completedQuests.has(q.expiresAfter)) return false;
    return true;
  }

  function getAvailableSideQuests() {
    if (!state.storyMode || !S) return [];
    return S.QUESTS.filter(isSideQuestAvailable);
  }

  function isSelfTalkQuest(q) {
    return !!(q && q.forbidHeroId && state.selectedHeroId === q.forbidHeroId);
  }

  function getTrackedQuest() {
    if (!state.storyMode || !S) return null;
    const myQuests = getQuestsForHero(state.selectedHeroId);
    if (myQuests.length === 0) return null;
    if (state.trackedQuestId && !state.completedQuests.has(state.trackedQuestId)) {
      const q = myQuests.find((x) => x.id === state.trackedQuestId);
      if (q) return q;
    }
    return myQuests[0];
  }

  function setTrackedQuest(questId) {
    if (!state.storyMode || !S) return;
    if (state.trackedQuestId === questId) {
      const main = getActiveMainQuest();
      state.trackedQuestId = (main && main.id !== questId) ? main.id : null;
    } else {
      state.trackedQuestId = questId;
    }
    SFX.click();
    syncStoryMarkers();
    lastTicketSig = "";
    renderTicketsUI();
    updateTrackerHUD();
  }

  let _trkTargetAng = 0;
  let _trkCurAng = 0;
  let _trkUseArrow = false;

  function _getQuestSpotSpec(q) {
    if (!q) return null;
    const r = roomMap[q.roomId];
    if (q.id === "q3_phone") return { x: BAZA_PHONE_POS.x, z: BAZA_PHONE_POS.z, floor: 5, dist: 1.55, label: "Telefon · 501" };
    if (q.id === "side_archiwum") return { x: 3.55, z: -7.25, floor: 0, dist: 1.65, label: "Skaner · 004" };
    if (q.id === "side_kancelaria") return { x: -2.95, z: 4.28, floor: 0, dist: 2.35, label: "Ochrona · 001" };
    if (q.id === "q1_canon") {
      if ((state.canonStage || 0) === 0) return { x: -12.0, z: 7.65, floor: 5, dist: 1.85, label: "Piotr · 502" };
      return { x: -13.225, z: 9.75, floor: 5, dist: 1.75, label: "Ploter · 502" };
    }
    if (q.id === "q1_kinga" || q.id === "side_kinga_plotki" || q.id === "p02b" || q.roomId === "f1_recepcja_kinga") return { x: 2.45, z: -8.15, floor: 1, dist: 2.5, label: "Recepcja · 104" };
    if (q.id === "p02c") return { x: -11, z: -1.9, floor: 5, dist: 2.6, label: "Szafa R2 · 520" };
    if (q.id === "p02a") return { x: -13.225, z: 9.5, floor: 5, dist: 2.4, label: "Drukarka · 502" };
    if (q.id === "p01" || q.id === "p04") {
      const dan = state.heroes.find((x) => x.id === "daniel");
      return { x: dan ? dan.x3d : -19.5, z: dan ? dan.z3d : 8.5, floor: 5, dist: 2.8, label: "Baza IT · 501" };
    }
    if (q.id === "p02") return { x: 0.0, z: 7.5, floor: 0, dist: 2.8, label: "Hol · 001" };
    if (q.id === "q1_briefing") {
      const dan = state.heroes.find((x) => x.id === "daniel");
      return { x: dan ? dan.x3d : -17.6, z: dan ? dan.z3d : 7.6, floor: dan ? dan.floor : 5, dist: 2.2, label: "Daniel · 501" };
    }
    if (q.id === "q2_mirek") {
      const mir = state.heroes.find((x) => x.id === "mirek");
      return { x: mir ? mir.x3d : 12.5, z: mir ? mir.z3d : 22.8, floor: mir ? mir.floor : 0, dist: 2.4, label: "Palarnia" };
    }
    if (q.id === "side_kawa_jacek") return { x: -21.0, z: 7.3, floor: 5, dist: 2.25, label: "Przerwa · 501" };
    if (q.roomId === "f5_serwerownia") return { x: -12.2, z: -1.6, floor: 5, dist: 2.2, label: "520 · 5p" };
    if (q.roomId === "f1_dyrektor") return { x: 7.3, z: 8.8, floor: 1, dist: 1.9, label: "Biurko · 105" };
    if (q.roomId === "f1_kadry") return { x: -13.225, z: 8.5, floor: 1, dist: 1.85, label: "Biurko · 106" };
    if (q.roomId === "f1_audyt") return { x: 13.225, z: 8.5, floor: 1, dist: 1.85, label: "Biurko · 107" };
    if (q.roomId === "f2_finanse") return { x: -13.225, z: 8.5, floor: 2, dist: 1.85, label: "Biurko · 201" };
    if (q.roomId === "f2_zamowienia") return { x: 7.275, z: 8.5, floor: 2, dist: 1.85, label: "Biurko · 202" };
    if (q.roomId === "f2_projekty") return { x: 13.225, z: 8.5, floor: 2, dist: 1.85, label: "Biurko · 203" };
    if (q.roomId === "f5_drogi_prawne") return { x: 7.275, z: 8.5, floor: 5, dist: 1.85, label: "Biurko · 503" };
    if (q.roomId === "f0_palarnia") return { x: 12.5, z: 22.8, floor: 0, dist: 2.8, label: "Palarnia" };
    if (!r) return null;
    const floorLbl = r.floor === 0 ? "Parter" : `${r.floor}p`;
    return { x: r.x, z: r.z, floor: r.floor, dist: 2.1, label: `${r.num} · ${floorLbl}` };
  }

  function getQuestTargetCoords(q) {
    const sp = _getQuestSpotSpec(q);
    return sp ? { x: sp.x, z: sp.z, floor: sp.floor } : null;
  }

  function _getCorridorNextWaypoint(h, q, tgt) {
    const curRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    const tgtRoom = roomMap[q.roomId];
    // Poza budynkiem lub w tym samym pokoju -> prosto do celu!
    if ((curRoom && curRoom.id === q.roomId) || (h.floor === 0 && h.z3d > 11.2 && q.roomId === "f0_palarnia")) {
      return { wx: tgt.x, wz: tgt.z, total: Math.hypot(tgt.x - h.x3d, tgt.z - h.z3d) };
    }
    const corrZ = (tgtRoom && tgtRoom.z < -4.0) ? -4.3 : 4.35;
    // Najpierw wyjdź z aktualnego pokoju przez drzwi na korytarz
    if (curRoom && !curRoom.outdoor && curRoom.id !== "f0_recepcja" && curRoom.id !== "f1_recepcja_kinga" && curRoom.doorX !== undefined && curRoom.doorZ !== undefined) {
      const toDoor = Math.hypot(curRoom.doorX - h.x3d, curRoom.doorZ - h.z3d);
      if (toDoor > 1.15) {
        const rest = Math.hypot((tgtRoom && tgtRoom.doorX !== undefined ? tgtRoom.doorX : tgt.x) - curRoom.doorX, corrZ - curRoom.doorZ)
          + Math.hypot(tgt.x - (tgtRoom && tgtRoom.doorX !== undefined ? tgtRoom.doorX : tgt.x), tgt.z - corrZ);
        return { wx: curRoom.doorX, wz: curRoom.doorZ, total: toDoor + rest };
      }
    }
    // Jeśli cel na zewnątrz (Palarnia), najpierw kieruj do wyjścia głównego (0, 12.2)
    if (q.roomId === "f0_palarnia" && h.z3d <= 11.5) {
      const d1 = Math.hypot(0 - h.x3d, 12.2 - h.z3d);
      const d2 = Math.hypot(tgt.x - 0, tgt.z - 12.2);
      return { wx: 0, wz: 12.2, total: d1 + d2 };
    }
    // Jeśli cel to inny zamknięty pokój -> najpierw wzdłuż korytarza do jego drzwi!
    if (tgtRoom && !tgtRoom.outdoor && !tgtRoom.openFront && tgtRoom.doorX !== undefined && tgtRoom.doorZ !== undefined) {
      const dxD = tgtRoom.doorX - h.x3d;
      const dzD = tgtRoom.doorZ - h.z3d;
      const toDoor = Math.hypot(dxD, dzD);
      if (toDoor > 1.25) {
        const inRoom = Math.hypot(tgt.x - tgtRoom.doorX, tgt.z - tgtRoom.doorZ);
        return { wx: tgtRoom.doorX, wz: Math.abs(h.z3d - tgtRoom.doorZ) > 2.2 ? (tgtRoom.z < 0 ? -4.3 : 4.35) : tgtRoom.doorZ, total: toDoor + inRoom };
      }
    }
    return { wx: tgt.x, wz: tgt.z, total: Math.hypot(tgt.x - h.x3d, tgt.z - h.z3d) };
  }

  function _buildQuestMarkerEntry(q, isMain) {
    if (!q) return null;
    if (q.id === "q1_briefing") return { id: q.id, isMain, kind: "hero", heroId: "daniel" };
    if (q.id === "q2_mirek") return { id: q.id, isMain, kind: "hero", heroId: "mirek" };
    if (q.id === "q3_proxmox" || q.id === "q3_ups_choice" || q.id === "side_kawa_jacek") {
      return { id: q.id, isMain, kind: "hero", heroId: "jacek" };
    }
    if (q.id === "q1_canon") {
      if ((state.canonStage || 0) === 0) return { id: q.id, isMain, kind: "npc", roomId: "f5_ploter", npcName: "Geodeta Piotr" };
      return { id: q.id, isMain, kind: "pos", x: -13.225, z: 9.75, floor: 5, yOff: 1.98 };
    }
    if (q.id === "q3_phone") return { id: q.id, isMain, kind: "pos", x: BAZA_PHONE_POS.x, z: BAZA_PHONE_POS.z, floor: 5, yOff: 1.38 };
    if (q.id === "side_archiwum") return { id: q.id, isMain, kind: "pos", x: 3.55, z: -7.25, floor: 0, yOff: 1.48 };
    if (q.id === "side_jacek_pbs") return { id: q.id, isMain, kind: "pos", x: -12.2, z: -1.6, floor: 5, yOff: 2.35 };
    if (q.id === "p01" || q.id === "p04") return { id: q.id, isMain, kind: "hero", heroId: "daniel" };
    if (q.sceneHeroes && !["p02", "p02a"].includes(q.id)) {
      const target = _getQuestSpotSpec(q);
      if (target) return { id: q.id, isMain, kind: "pos", yOff: 2.45, ...target };
    }
    if (q.npcName) return { id: q.id, isMain, kind: "npc", roomId: q.roomId, npcName: q.npcName };
    return null;
  }

  function syncQuestMarkerTargets() {
    if (!state.storyMode || !state.running) {
      state.questMarkerTargets = [];
      return;
    }
    const list = [];
    const main = getActiveMainQuest();
    const me = _buildQuestMarkerEntry(main, true);
    if (me) list.push(me);
    const sides = getAvailableSideQuests();
    for (let i = 0; i < sides.length; i++) {
      const se = _buildQuestMarkerEntry(sides[i], false);
      if (se) list.push(se);
    }
    state.questMarkerTargets = list;
  }

  function updateTrackerHUD() {
    syncQuestMarkerTargets();
    if (!trackerHud) return;
    if (!state.storyMode || !state.running || state.dialogueOpen || state.cutsceneOpen || state.bookOpen || MG.active) {
      trackerHud.classList.add("hidden");
      _trkUseArrow = false;
      return;
    }
    const q = getTrackedQuest();
    const h = state.heroes.find((x) => x.id === state.selectedHeroId);
    const sp = _getQuestSpotSpec(q);
    if (!q || !h || !sp) {
      trackerHud.classList.add("hidden");
      _trkUseArrow = false;
      return;
    }
    const isHere = isActiveHeroAtQuestRoom(q);
    const selfLock = isSelfTalkQuest(q);
    const sentHero = q.allowSend ? state.heroes.find((x) => x.targetSideQuestId === q.id) : null;
    const altHero = selfLock ? state.heroes.find((x) => x.id !== q.forbidHeroId && !getHeroLockReason(x.id)) : null;

    trkTitle.textContent = sp.label;
    trackerHud.classList.remove("hidden");
    trackerHud.classList.toggle("here", isHere && !selfLock && !sentHero);
    trackerHud.classList.toggle("warn", selfLock);
    trackerHud.classList.toggle("below-swag", !!swagOverlay && !swagOverlay.classList.contains("hidden"));

    if (selfLock) {
      _trkUseArrow = false;
      trkArrow.textContent = "↔";
      trkArrow.style.transform = "rotate(0deg)";
      trkSub.textContent = altHero ? `→ [${altHero.key}] ${altHero.name}` : "Zmień postać";
    } else if (sentHero) {
      _trkUseArrow = false;
      trkArrow.textContent = "…";
      trkArrow.style.transform = "rotate(0deg)";
      trkSub.textContent = `${sentHero.name} idzie…`;
    } else if (isHere) {
      _trkUseArrow = false;
      trkArrow.textContent = "✓";
      trkArrow.style.transform = "rotate(0deg)";
      trkSub.textContent = "[G] Na miejscu";
    } else if (h.floor !== sp.floor) {
      _trkUseArrow = false;
      const up = sp.floor > h.floor;
      trkArrow.textContent = up ? "↑" : "↓";
      trkArrow.style.transform = "rotate(0deg)";
      trkSub.textContent = `Winda ${up ? "↑" : "↓"}`;
    } else {
      const step = _getCorridorNextWaypoint(h, q, sp);
      const dx = step.wx - h.x3d;
      const dz = step.wz - h.z3d;
      const dist = Math.round(step.total);
      const yaw = W3D.getCameraYaw ? W3D.getCameraYaw() : 0;
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const rightX = -fwdZ;
      const rightZ = fwdX;
      _trkTargetAng = Math.atan2(dx * rightX + dz * rightZ, dx * fwdX + dz * fwdZ) - Math.PI / 2;
      _trkUseArrow = true;
      trkArrow.textContent = "➤";
      trkSub.textContent = `${dist} m${q.roomId === "f0_palarnia" && h.z3d < 12 ? " • dwór" : ""}`;
    }
  }

  function syncStoryMarkers() {
    if (!state.storyMode) return;
    const tracked = getTrackedQuest();
    // W trybie fabularnym pokazujemy JEDEN elegancki znacznik 3D dokładnie na śledzonym zadaniu (bez podwójnego nakładania!)
    state.kingaVisionRooms = [];
    state.kingaVisionTimer = 0;
    state.tickets = tracked ? [{
      id: `sq_${tracked.id}`,
      templateId: tracked.id,
      title: tracked.headline,
      headline: tracked.headline,
      roomId: tracked.roomId,
      category: tracked.act >= 5 ? "server" : "bureaucracy",
      maxTime: 999,
      timeLeft: 999,
      workTime: 6,
      minigame: tracked.minigame || null,
      best: tracked.recommended || ["maciek"],
      isStoryPlaceholder: true
    }] : [];
  }

  let _dlgChoiceKeys = [];
  let _dlgTypeTimer = null;
  let _dlgTypeFull = "";
  let _dlgTypeDone = true;

  function _stopDlgTypewriter() {
    if (_dlgTypeTimer) { clearInterval(_dlgTypeTimer); _dlgTypeTimer = null; }
    _dlgTypeDone = true;
  }

  function _runDlgTypewriter(text, pitchMul = 1.0) {
    _stopDlgTypewriter();
    _dlgTypeFull = text || "";
    if (!_dlgTypeFull.length) { dlgBody.textContent = ""; return; }
    let i = 0;
    _dlgTypeDone = false;
    dlgBody.textContent = "";
    _dlgTypeTimer = setInterval(() => {
      i += 4;
      if (i >= _dlgTypeFull.length) {
        dlgBody.textContent = _dlgTypeFull;
        _stopDlgTypewriter();
        return;
      }
      dlgBody.textContent = _dlgTypeFull.slice(0, i);
      if (i % 12 === 0 && SFX.voiceBlip) SFX.voiceBlip(pitchMul);
    }, 34);
  }

  function _completeDlgTypewriter() {
    if (_dlgTypeDone) return false;
    _stopDlgTypewriter();
    dlgBody.textContent = _dlgTypeFull;
    return true;
  }

  function _formatRewardPills(eff, clueId = null) {
    const pills = [];
    if (clueId) pills.push({ cls: "clue", text: `🔍 Nowy trop: ${S && S.CLUES[clueId] ? S.CLUES[clueId].title : "Odkryto"}` });
    if (eff) {
      if (eff.budget) pills.push({ cls: eff.budget > 0 ? "" : "neg", text: `${eff.budget > 0 ? "+" : ""}${eff.budget} pkt Budżet` });
      if (eff.stress) pills.push({ cls: eff.stress < 0 ? "" : "neg", text: `${eff.stress > 0 ? "+" : ""}${eff.stress}% Stres` });
      if (eff.audit) pills.push({ cls: eff.audit > 0 ? "" : "neg", text: `${eff.audit > 0 ? "+" : ""}${eff.audit}% Audyt` });
      if (eff.server) pills.push({ cls: eff.server > 0 ? "" : "neg", text: `${eff.server > 0 ? "+" : ""}${eff.server}% Serwer` });
      if (eff.S) pills.push({ cls: eff.S > 0 ? "" : "neg", text: `${eff.S > 0 ? "+" : ""}${eff.S} S` });
      if (eff.D) pills.push({ cls: eff.D > 0 ? "" : "neg", text: `${eff.D > 0 ? "+" : ""}${eff.D} D` });
      if (eff.M) pills.push({ cls: eff.M > 0 ? "" : "neg", text: `${eff.M > 0 ? "+" : ""}${eff.M} M` });
      if (eff.P) pills.push({ cls: eff.P < 0 ? "" : "neg", text: `${eff.P > 0 ? "+" : ""}${eff.P} P` });
      if (eff.Z) pills.push({ cls: eff.Z > 0 ? "" : "neg", text: `${eff.Z > 0 ? "+" : ""}${eff.Z} Z` });
      if (eff.rel && typeof eff.rel === "object") {
        Object.entries(eff.rel).forEach(([rid, delta]) => {
          if (!delta) return;
          pills.push({ cls: delta > 0 ? "" : "neg", text: `${delta > 0 ? "+" : ""}${delta} ${REL_LABELS[rid] || rid}` });
        });
      }
      if (eff.energyAll) pills.push({ cls: "", text: `+${eff.energyAll}% Energia ekipy` });
    }
    return pills;
  }

  function openDialogue(dialogueId, onFinish = null) {
    if (!S || !dialogueModal) { if (onFinish) onFinish({}); return; }
    const dlg = S.DIALOGUES[dialogueId];
    if (!dlg) { if (onFinish) onFinish({}); return; }

    state.paused = true;
    state.dialogueOpen = true;
    syncMusicMuffle();
    _modalFrameDirty = false;
    _activeDlgHero = null;
    _activeDlgNpc = null;
    const _ahDlg = state.heroes.find((x) => x.id === state.selectedHeroId);
    interactPrompt.classList.add("hidden");
    talkPrompt.classList.add("hidden");
    doorPrompt.classList.add("hidden");
    if (trackerHud) trackerHud.classList.add("hidden");
    if (storyToast) storyToast.classList.add("hidden");
    const nfb = document.getElementById("npc-focus-badge");
    if (nfb) nfb.classList.add("hidden");
    dialogueCard.style.borderColor = "";
    if (dlgMood) dlgMood.textContent = dlg.mood || "Rozmowa";
    if (dlgFxRow) { dlgFxRow.classList.add("hidden"); dlgFxRow.innerHTML = ""; }

    const lines = dlg.lines && dlg.lines.length ? dlg.lines : [""];
    const iconMap = { Kinga: "💁‍♀️", Basia: "💼", Wolski: "👔", "Geodeta Piotr": "👷", "Kadrowa Zofia": "🪪", "Księgowa Ewa": "💼", "Prawnik Beata": "⚖️", "Audytor IOD": "🛡️", "Pan Tomek": "📑", Dyrektor: "👔", Ochrona: "👮", "Koord. Ola": "🌐", Kancelaria: "📦", Narrator: "📄" };
    let currentSpeaker = null;

    function clearSpeakingActor() {
      if (_activeDlgHero) {
        _activeDlgHero.talkAnimTimer = 0;
        _activeDlgHero.facePlayerTimer = 0;
        _activeDlgHero = null;
      }
      if (_activeDlgNpc) {
        _activeDlgNpc.talkAnimTimer = 0;
        _activeDlgNpc.talkingToPlayerTimer = 0;
        _activeDlgNpc.facePlayerTimer = 0;
        _activeDlgNpc = null;
      }
    }

    function renderDialogueLine(line) {
      const explicitSpeaker = typeof line !== "string";
      const voice = explicitSpeaker ? line : dlg;
      const speaker = voice.speaker || "Narrator";
      const heroDef = state.heroes.find((h) => h.id === voice.avatarHero);
      const accent = voice.color || heroDef?.color || (explicitSpeaker ? "#38bdf8" : dlg.color || "#38bdf8");
      const speakerKey = explicitSpeaker ? voice.avatarHero || speaker : dlg;
      if (speakerKey !== currentSpeaker) {
        clearSpeakingActor();
        currentSpeaker = speakerKey;
        if (heroDef && heroDef !== _ahDlg && heroDef.floor === _ahDlg?.floor) {
          _activeDlgHero = heroDef;
        } else if (!heroDef && speaker !== "Narrator" && !speaker.includes("Telefon") && _ahDlg) {
          const npcs = W3D.getNPCs().filter((npc) => Math.round(npc.y / FLOOR_H) === _ahDlg.floor);
          const distance = (npc) => Math.hypot(npc.curX - _ahDlg.x3d, npc.curZ - _ahDlg.z3d);
          if (explicitSpeaker) {
            _activeDlgNpc = npcs.find((npc) => npc.name === speaker && distance(npc) < 6) || null;
          } else {
            const tokens = speaker.toLowerCase().split(/[\s.,/]+/).filter((word) => word.length >= 3 && !["pan", "pani", "koord"].includes(word));
            const matches = npcs.filter((npc) => distance(npc) < 12 && tokens.some((word) => npc.name.toLowerCase().includes(word)));
            _activeDlgNpc = (matches.length ? matches : npcs.filter((npc) => distance(npc) < 5))
              .reduce((nearest, npc) => !nearest || distance(npc) < distance(nearest) ? npc : nearest, null);
          }
          if (_activeDlgNpc && W3D.triggerNPCWave) W3D.triggerNPCWave(_activeDlgNpc, _ahDlg.x3d, _ahDlg.z3d);
        }
      }
      dialogueCard.style.setProperty("--dlg-col", accent);
      dlgSpeaker.textContent = speaker;
      dlgUnit.textContent = voice.unit || (heroDef ? "Dział IT" : speaker === "Narrator" ? "" : dlg.unit || "Centrala MZDW");
      dlgAvatar.style.borderColor = heroDef?.color || accent;
      if (heroDef) dlgAvatar.innerHTML = getHeroSVG(heroDef, 68);
      else dlgAvatar.textContent = iconMap[speaker] || (speaker.includes("Telefon") ? "📞" : "💬");
      _runDlgTypewriter(explicitSpeaker ? line.text : line, voice.voicePitch || dlg.voicePitch || 1.0);
    }

    let lineIdx = 0;

    function updateDots(activeIdx, isReply = false) {
      if (!dlgDots) return;
      if (isReply) {
        dlgDots.innerHTML = lines.map(() => `<span class="dlg-dot done"></span>`).join("") + `<span class="dlg-dot active"></span>`;
        return;
      }
      dlgDots.innerHTML = lines.map((_, idx) => `<span class="dlg-dot ${idx < activeIdx ? "done" : idx === activeIdx ? "active" : ""}"></span>`).join("");
    }

    dlgBody.onclick = () => { _completeDlgTypewriter(); };

    function finishDialogue(choice) {
      _stopDlgTypewriter();
      keysPressed.clear();
      dialogueModal.classList.add("hidden");
      state.dialogueOpen = false;
      state.paused = false;
      clearSpeakingActor();
      syncMusicMuffle();
      _dlgChoiceKeys = [];
      _modalFrameDirty = true;
      if (onFinish) onFinish(choice || {});
      updateTrackerHUD();
    }

    function showReplyThenFinish(choice, fxPills) {
      updateDots(lines.length, true);
      dlgStep.textContent = "Reakcja";
      const replies = Array.isArray(choice.reply) ? choice.reply : [choice.reply];
      let replyIndex = 0;
      renderDialogueLine(replies[replyIndex]);
      if (dlgFxRow && fxPills && fxPills.length) {
        dlgFxRow.innerHTML = fxPills.map((p) => `<span class="dlg-fx-pill ${p.cls}">${escapeHtml(p.text)}</span>`).join("");
        dlgFxRow.classList.remove("hidden");
      } else if (dlgFxRow) {
        dlgFxRow.classList.add("hidden");
      }
      dlgChoices.className = "dlg-choices single-next";
      dlgChoices.innerHTML = "";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dlg-next-btn";
      btn.innerHTML = `Dalej → <span class="dlg-key-pill">Enter</span>`;
      const go = () => {
        if (_completeDlgTypewriter()) return;
        SFX.click();
        replyIndex++;
        if (replyIndex < replies.length) renderDialogueLine(replies[replyIndex]);
        else finishDialogue(choice);
      };
      btn.addEventListener("click", go);
      dlgChoices.appendChild(btn);
      _dlgChoiceKeys = [go];
    }

    function showChoices() {
      updateDots(lines.length - 1);
      dlgStep.textContent = `${lines.length}/${lines.length}`;
      renderDialogueLine(lines[lines.length - 1]);
      if (dlgFxRow) { dlgFxRow.classList.add("hidden"); dlgFxRow.innerHTML = ""; }
      dlgChoices.className = "dlg-choices";
      dlgChoices.innerHTML = "";
      _dlgChoiceKeys = [];
      const choices = dlg.choices && dlg.choices.length ? dlg.choices : [{ label: "Dalej", tone: "Kontynuuj" }];
      choices.forEach((ch, idx) => {
        const req = checkChoiceRequirements(ch);
        const isLocked = req.locked;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dlg-choice-btn";
        btn.disabled = isLocked;
        const toneTxt = req.toneTxt;
        const hintTxt = req.hintTxt;
        btn.innerHTML = `
          <div class="dlg-choice-left">
            <div class="dlg-choice-main"><span class="dlg-key">${idx + 1}</span><span>${escapeHtml(ch.label)}</span></div>
            ${hintTxt ? `<div class="dlg-choice-hint">${escapeHtml(hintTxt)}</div>` : ""}
          </div>
          <span class="dlg-tone">${escapeHtml(toneTxt)}</span>
        `;
        const pick = () => {
          if (isLocked) return;
          _stopDlgTypewriter();
          SFX.click();
          const fxPills = _formatRewardPills(ch.effects, ch.clue);
          if (ch.effects) applyStoryEffects(ch.effects, `dlg:${dialogueId}:${idx}`);
          if (ch.clue) unlockClue(ch.clue);
          if (ch.flag) state.flags.add(ch.flag);
          if (ch.label && choices.length > 1) {
            state.decisions.push({ time: formatTime(state.gameMinutes), act: state.storyAct, text: `${dlg.speaker}: ${ch.label.replace(/[„”]/g, "")}` });
            addLog(`Wybrałeś: ${ch.label}`, "info", dlg.speaker);
          }
          if (ch.reply) showReplyThenFinish(ch, fxPills);
          else finishDialogue(ch);
        };
        btn.addEventListener("click", pick);
        _dlgChoiceKeys.push(pick);
        dlgChoices.appendChild(btn);
      });
    }

    function showLine() {
      if (lineIdx < lines.length - 1) {
        updateDots(lineIdx);
        dlgStep.textContent = `${lineIdx + 1}/${lines.length}`;
        renderDialogueLine(lines[lineIdx]);
        if (dlgFxRow) { dlgFxRow.classList.add("hidden"); dlgFxRow.innerHTML = ""; }
        dlgChoices.className = "dlg-choices single-next";
        dlgChoices.innerHTML = "";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dlg-next-btn";
        btn.innerHTML = `${escapeHtml(lines[lineIdx].action || "Dalej")} → <span class="dlg-key-pill">Enter</span>`;
        const next = () => {
          if (_completeDlgTypewriter()) return;
          SFX.click();
          lineIdx++;
          showLine();
        };
        btn.addEventListener("click", next);
        _dlgChoiceKeys = [next];
        dlgChoices.appendChild(btn);
      } else {
        showChoices();
      }
    }

    dialogueModal.classList.remove("hidden");
    showLine();
  }

  function setStoryParam(key, val) {
    const v = clamp0100(val);
    if (key === "S" || key === "server") state.serverHealth = v;
    else if (key === "D") state.paramD = v;
    else if (key === "M") state.paramM = v;
    else if (key === "P") state.paramP = v;
    else if (key === "Z") state.paramZ = v;
  }

  function completeStoryQuest(q, choiceRes = {}) {
    if (!q || state.completedQuests.has(q.id)) return;
    state.completedQuests.add(q.id);
    if (q.id === "p02") W3D.setPrologueVisitors(false);
    // Przeskoki czasu po spotkaniu z Wolskim i po rozmowie w serwerowni.
    if (q.id === "p02" || q.id === "p03") {
      const inServerRoom = q.id === "p02";
      for (const hero of state.heroes) {
        if (hero.id === state.selectedHeroId) continue;
        const server = inServerRoom && ["jacek", "daniel"].includes(hero.id);
        const [x, z] = server ? (hero.id === "jacek" ? [-13.55, -0.5] : [-11, 0.1]) : PROLOGUE_BRIEFING_SPOTS[hero.id];
        const seat = !server && hero.id === "jacek" ? W3D.getSeatForRoom("f5_baza") : null;
        delete hero.departureDelay;
        Object.assign(hero, {
          x3d: x, z3d: z, roomId: server ? "f5_serwerownia" : "f5_baza",
          rotY: seat ? seat.rotY : server ? (hero.id === "jacek" ? Math.PI : -1.9) : (hero.id === "daniel" ? 0.85 : 1.8),
          aiPhase: "idle", isMoving: false, targetRoomId: null, waypoints: [], isSitting: !!seat, seatInfo: seat
        });
      }
      W3D.snapHeroMeshesToSpawn(state.heroes);
    }
    if (q.reward && !q.setParams) applyStoryEffects(q.reward, `quest:${q.id}`);
    if (q.setParams && typeof q.setParams === "object") {
      Object.entries(q.setParams).forEach(([k, v]) => setStoryParam(k, v));
    }
    if (q.conditionalReward && q.conditionalReward.effects) {
      const req = q.conditionalReward.requireCompleted || [];
      if (req.every((id) => state.completedQuests.has(id))) {
        applyStoryEffects(q.conditionalReward.effects, `cond:${q.id}`);
      }
    }
    if (choiceRes && choiceRes.reward) applyStoryEffects(choiceRes.reward, `quest_choice:${q.id}`);
    SFX.success();
    addLog(`Ukończono: „${q.headline}”.`, "good", q.type === "side" ? "Wątek poboczny" : `Akt ${q.act}`);

    if (choiceRes && choiceRes.flag === "GODZINA_ZERO") {
      if (SFX.setMusicMood) SFX.setMusicMood("tense", true);
      addLog("⚠️ Godzina zero! Systemy MZDW zaszyfrowane — rozpoczyna się walka o ocalenie infrastruktury.", "bad", "KRYZYS");
    }

    if (choiceRes && choiceRes.ending) {
      triggerStoryEnding(choiceRes.ending);
      return;
    }

    if (q.id === "side_kawa_jacek") {
      _disperseTeamAfterCoffee();
    }

    if (q.id === "q1_briefing") {
      showStoryToast("ODBLOKOWANO POSTAĆ!", "Daniel [4] jest już dostępny w kole [Tab]");
      addLog("Daniel [4] dołączył do aktywnej ekipy — możesz się na niego przełączać!", "good", "Zespół");
    } else if (q.id === "q2_mirek") {
      showStoryToast("ODBLOKOWANO POSTAĆ!", "Mirek [2] jest już dostępny w kole [Tab]");
      addLog("Mirek [2] wrócił z Palarni i jest już dostępny do gry!", "good", "Zespół");
    } else if (q.id === "q3_ups_choice") {
      showStoryToast("ODBLOKOWANO POSTAĆ!", "Jacek [3] jest już dostępny w kole [Tab]");
      addLog("Jacek [3] wyszedł z Serwerowni i jest już dostępny w pełnym składzie!", "good", "Zespół");
    }

    if (q.id === "q2_mirek") {
      const mirek = state.heroes.find((h) => h.id === "mirek");
      if (mirek) {
        if (state.flags.has("mirek_trusted")) {
          mirek.smokeTimer = Math.min(mirek.smokeTimer, 4);
          mirek.smokeSpeedMult = 1.5;
          mirek.smokeEffectTimer = 40;
          mirek.nicotine = 100;
        } else {
          mirek.isSmoking = false;
          mirek.smokeTimer = 0;
          mirek.nicotine = 100;
          mirek.afk = false;
          if (state.flags.has("mirek_cheesecake")) {
            state.cheesecakeUsed = true;
            mirek.smokeSpeedMult = 1.2;
            mirek.smokeEffectTimer = 35;
          }
          assignHeroToRoom(mirek, "f1_kadry", null);
        }
      }
    }

    if (q.advanceTime && state.gameMinutes < q.advanceTime) {
      state.gameMinutes = q.advanceTime;
    }

    if (q.type === "main") {
      const nextId = (q.next && q.next[0]) || null;
      state.activeMainQuestId = nextId;
      if (!state.trackedQuestId || state.trackedQuestId === q.id) state.trackedQuestId = nextId;
      if (nextId) {
        const nextQ = S.QUESTS.find((x) => x.id === nextId);
        if (nextQ && nextQ.act > state.storyAct) {
          state.storyAct = nextQ.act;
          const actObj = S.ACTS.find((a) => a.num === state.storyAct);
          if (actObj) {
            const actCsId = `cs_act${actObj.num}`;
            const afterCs = () => {
              showStoryToast(`AKT ${actObj.num} / ${S.ACTS.length}`, actObj.title);
              addLog(actObj.summary, "kinga", `Akt ${actObj.num}: ${actObj.title}`);
            };
            if (CS && CS[actCsId]) playCutscene(actCsId, afterCs);
            else afterCs();
          }
        }
      }
    }
    // Automatycznie śledź kolejne zadanie przypisane do aktywnego bohatera (nie prowadź do cudzych!)
    const myNext = getQuestsForHero(state.selectedHeroId);
    if (myNext.length > 0) {
      if (!state.trackedQuestId || state.completedQuests.has(state.trackedQuestId) || !myNext.some((x) => x.id === state.trackedQuestId)) {
        state.trackedQuestId = myNext[0].id;
      }
    } else {
      state.trackedQuestId = null;
    }

    lastTicketSig = "";
    _lastChapterSig = "";
    syncStoryMarkers();
    renderTicketsUI();
    updateCrewCardsUI();
    updateTrackerHUD();
    updateHUD();
    if (q.id === "p01") {
      // Wąskie przejście między biurkiem a oczyszczaczem. Wychodzą pojedynczo.
      for (const id of ["mirek", "maciek2"]) {
        const hero = state.heroes.find(h => h.id === id);
        const first = id === "mirek";
        hero.departureDelay = first ? 0.35 : 1.65;
        hero.aiPhase = "walking";
        hero.targetRoomId = "f5_serwerownia";
        hero.waypoints = [[hero.x3d, 7.55], [-19.35, 7.55], [-17.36, 7.55], [-17.36, 7.29], [-17.2, 7.14], [-17.2, 4.8],
          [-12.2, 4.8], [-12.2, 2.05], [first ? -12.45 : -9.8, 0.05]].map(([x, z]) => ({ x, z }));
      }
      openBook();
    }
    if (choiceRes.flag === "GODZINA_ZERO") {
      playCutscene("cs_zero", () => showStoryToast(S.TITLE, "GODZINA ZERO — SYSTEMY ZASZYFROWANE"));
    }
  }

  // ==================== KINOWE CUT-SCENKI 3D ====================
  let _activeCutscene = null;
  function _easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function _getCutscenePosLook(shot, k) {
    const yOff = (shot.floor || 0) * FLOOR_H;
    if (shot.focusHero && state.heroes) {
      const fh = state.heroes.find((h) => h.id === shot.focusHero);
      if (fh) {
        const dist = (shot.focusDistFrom || 2.3) + ((shot.focusDistTo || 1.95) - (shot.focusDistFrom || 2.3)) * k;
        const ang = (fh.rotY || 0) + (shot.focusAngle || 0.35);
        const fx = fh.x3d + Math.sin(ang) * dist;
        const fz = fh.z3d + Math.cos(ang) * dist;
        return {
          pos: [fx, fh.y3d + 1.56 - k * 0.04, fz],
          look: [fh.x3d, fh.y3d + 1.34 + k * 0.04, fh.z3d],
          floors: [fh.floor]
        };
      }
    }
    return {
      pos: [
        shot.fromPos[0] + (shot.toPos[0] - shot.fromPos[0]) * k,
        shot.fromPos[1] + (shot.toPos[1] - shot.fromPos[1]) * k + yOff,
        shot.fromPos[2] + (shot.toPos[2] - shot.fromPos[2]) * k
      ],
      look: [
        shot.fromLook[0] + (shot.toLook[0] - shot.fromLook[0]) * k,
        shot.fromLook[1] + (shot.toLook[1] - shot.fromLook[1]) * k + yOff,
        shot.fromLook[2] + (shot.toLook[2] - shot.fromLook[2]) * k
      ],
      floors: shot.floors || [shot.floor || 0]
    };
  }

  function _applyCutsceneShot() {
    if (!_activeCutscene) return;
    const cs = _activeCutscene.data;
    const shot = cs.shots[_activeCutscene.shotIdx];
    if (!shot) { stopCutscene(); return; }
    cutsceneOverlay.classList.toggle("blackout", !!shot.blackout);
    if (csTag) csTag.textContent = cs.tag || "CUT-SCENKA";
    if (csTitle) csTitle.textContent = cs.title || "";
    if (csSpeaker) {
      csSpeaker.textContent = shot.speaker || "Narrator";
      csSpeaker.style.color = shot.color || "#fbbf24";
    }
    if (csText) csText.textContent = shot.text || "";
    if (csProgressFill) csProgressFill.style.width = "0%";
    if (W3D.setCutsceneCamera) {
      const cam = _getCutscenePosLook(shot, 0);
      W3D.setCutsceneCamera(cam.pos, cam.look, cam.floors, {
        fov: shot.fov || 48,
        actors: shot.actors || [],
        speaker: shot.speaker || ""
      });
    }
  }

  function playCutscene(cutsceneId, onDone = null) {
    if (!CS || !CS[cutsceneId] || !cutsceneOverlay) {
      if (onDone) onDone();
      return;
    }
    _activeCutscene = { data: CS[cutsceneId], shotIdx: 0, timer: 0, onDone };
    state.cutsceneOpen = true;
    state.paused = true;
    interactPrompt.classList.add("hidden");
    talkPrompt.classList.add("hidden");
    doorPrompt.classList.add("hidden");
    coffeePrompt.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    if (storyToast) storyToast.classList.add("hidden");
    if (trackerHud) trackerHud.classList.add("hidden");
    const nfbCs = document.getElementById("npc-focus-badge");
    if (nfbCs) nfbCs.classList.add("hidden");
    const ctrlHint = document.getElementById("controls-hint");
    if (ctrlHint) ctrlHint.classList.add("hidden");
    const cross = document.getElementById("fpp-crosshair");
    if (cross) cross.classList.add("hidden");
    cutsceneOverlay.classList.remove("hidden");
    _applyCutsceneShot();
  }

  function stopCutscene() {
    if (!_activeCutscene) return;
    const cb = _activeCutscene.onDone;
    _activeCutscene = null;
    state.cutsceneOpen = false;
    state.paused = false;
    if (cutsceneOverlay) cutsceneOverlay.classList.add("hidden");
    const ctrlHint = document.getElementById("controls-hint");
    if (ctrlHint) ctrlHint.classList.remove("hidden");
    const cross = document.getElementById("fpp-crosshair");
    if (cross) cross.classList.remove("hidden");
    if (W3D.clearCutsceneCamera) W3D.clearCutsceneCamera();
    if (cb) cb();
  }

  function advanceCutscene() {
    if (!_activeCutscene) return;
    SFX.click();
    _activeCutscene.shotIdx++;
    _activeCutscene.timer = 0;
    if (_activeCutscene.shotIdx >= _activeCutscene.data.shots.length) {
      stopCutscene();
    } else {
      _applyCutsceneShot();
    }
  }

  function updateCutscene(dt) {
    if (!_activeCutscene) return;
    const shot = _activeCutscene.data.shots[_activeCutscene.shotIdx];
    if (!shot) { stopCutscene(); return; }
    _activeCutscene.timer += dt;
    const dur = Math.max(1.5, shot.duration || 4.5);
    const rawT = Math.min(1, _activeCutscene.timer / dur);
    const k = _easeInOut(rawT);
    const cam = _getCutscenePosLook(shot, k);
    if (W3D.setCutsceneCamera) {
      W3D.setCutsceneCamera(cam.pos, cam.look, cam.floors, {
        fov: shot.fov || 48,
        actors: shot.actors || [],
        speaker: shot.speaker || ""
      });
    }
    if (csProgressFill) csProgressFill.style.width = `${(rawT * 100).toFixed(1)}%`;
    if (rawT >= 1) advanceCutscene();
  }

  const PC_QUEST_IDS = new Set(["q2_kadry", "q2_finanse", "q4_prawne", "q4_audyt", "q4_przetarg", "q5_crisis", "q5_director", "side_ola"]);

  function sitHeroOnChair(h, seat, onReady = null) {
    if (!h || !seat || !W3D.clearPath(h.floor, h.x3d, h.z3d, seat.x, seat.z)) { if (onReady) onReady(); return false; }
    h.aiPhase = "idle";
    h.isMoving = false;
    h.isSitting = true;
    h.seatInfo = seat;
    h.x3d = seat.x;
    h.z3d = seat.z;
    h.rotY = seat.rotY || 0;
    if (h.id === state.selectedHeroId && W3D.setCameraYaw) {
      W3D.setCameraYaw(seat.rotY || 0);
    }
    SFX.click();
    h.pendingSitTimer = 0.52;
    h.pendingSitCb = onReady;
    return true;
  }

  function standHeroUp(h) {
    if (!h || !h.isSitting) return false;
    const s = h.seatInfo;
    h.isSitting = false;
    h.seatInfo = null;
    if (s?.stallId) {
      const stall = WorldInteract.getAll().find(o => o.id === s.stallId);
      if (stall) { stall.occupant = null; stall.open = true; stall.dirtyTimer = 2; }
    }
    h.pendingSitTimer = 0.35;
    h.pendingSitCb = null;
    if (s) {
      const fake = { floor: h.floor, y3d: h.y3d, activeFlightBase: null, halfFloor: null };
      const ry = s.rotY || 0;
      const isFree = (tx, tz) => W3D.clearPath(h.floor, h.x3d, h.z3d, tx, tz) && W3D.canStandAt(tx, tz, fake, state) && (!W3D.hitsObjectCollider || !W3D.hitsObjectCollider(h.floor, tx, tz));
      const candidates = [
        [s.standX, s.standZ],
        [s.x + Math.cos(ry) * 0.72, s.z - Math.sin(ry) * 0.72],
        [s.x - Math.cos(ry) * 0.72, s.z + Math.sin(ry) * 0.72],
        [s.x - Math.sin(ry) * 0.68, s.z - Math.cos(ry) * 0.68],
        [s.x - Math.sin(ry) * 0.92, s.z - Math.cos(ry) * 0.92]
      ];
      // Pełny pierścień awaryjny 360° (0.65m .. 1.15m) — zero możliwości zablokowania w krześle lub stole!
      for (const r of [0.68, 0.92, 1.18]) {
        for (let ai = 0; ai < 12; ai++) {
          const ang = (ai / 12) * Math.PI * 2;
          candidates.push([s.x + Math.sin(ang) * r, s.z + Math.cos(ang) * r]);
        }
      }
      for (let i = 0; i < candidates.length; i++) {
        const [cx, cz] = candidates[i];
        if (cx !== undefined && cz !== undefined && isFree(cx, cz)) {
          h.x3d = cx;
          h.z3d = cz;
          break;
        }
      }
    }
    SFX.click();
    return true;
  }

  function isActiveHeroAtQuestRoom(q) {
    if (!q) return false;
    const h = state.heroes.find((x) => x.id === state.selectedHeroId);
    if (!h) return false;
    const sp = _getQuestSpotSpec(q);
    if (!sp) return false;
    if (h.floor !== sp.floor) return false;
    const d = Math.hypot(h.x3d - sp.x, h.z3d - sp.z);
    if (d >= sp.dist) return false;
    if (W3D.hasLineOfSight && d > 0.45 && !W3D.hasLineOfSight(h.floor, h.x3d, h.z3d, sp.x, sp.z)) return false;
    // Musisz patrzeć w stronę osoby lub obiektu zadania (koniec z podpowiedzią [G], gdy stoisz tyłem!)
    if (W3D.getLookDot) {
      const isObjSpot = q.id === "q3_phone" || q.id === "side_archiwum" || (q.id === "q1_canon" && (state.canonStage || 0) === 1);
      const ty = sp.floor * 3.6 + (isObjSpot ? 0.92 : 1.25);
      const dot = W3D.getLookDot(h, sp.x, ty, sp.z);
      const minDot = d < 0.55 ? 0.52 : 0.74;
      if (dot < minDot) return false;
    }
    return true;
  }

  function getQuestPlaceLabel(roomId) {
    const r = roomMap[roomId];
    if (!r) return "Centrala";
    if (r.outdoor) return "Palarnia (Dwór)";
    if (r.id === "f0_recepcja") return "Hol Główny 001";
    return `Pokój ${r.num} (${r.floor === 0 ? "Parter" : `${r.floor}p`})`;
  }

  function stageDialogueHeroes(q, player) {
    if (!q.sceneHeroes || !player) return () => {};
    const saved = [];
    for (const id of q.sceneHeroes) {
      const hero = state.heroes.find((candidate) => candidate.id === id);
      if (!hero || hero === player) continue;
      if (detectCurrentRoom(hero.x3d, hero.z3d, hero.floor)?.id === q.roomId) continue;
      const spot = { floor: player.floor, y3d: player.floor * FLOOR_H, activeFlightBase: null, halfFloor: null };
      const yaw = W3D.getCameraYaw();
      let position = null;
      for (const distance of [1.7, 2.3, 1.15]) {
        for (const offset of [-0.5, 0.5, 0, -0.95, 0.95, -1.5, 1.5]) {
          const x = player.x3d - Math.sin(yaw + offset) * distance;
          const z = player.z3d - Math.cos(yaw + offset) * distance;
          if (W3D.getRoomAt(x, z, player.floor) === q.roomId &&
              W3D.hasLineOfSight(player.floor, player.x3d, player.z3d, x, z) &&
              canStandAt(x, z, { ...spot, id })) {
            position = { x3d: x, z3d: z, rotY: Math.atan2(player.x3d - x, player.z3d - z) };
            break;
          }
        }
        if (position) break;
      }
      if (!position) continue;
      const staging = { ...spot, ...position, roomId: q.roomId, aiPhase: "idle", isMoving: false, isSitting: false, isSmoking: false, interactAnim: null };
      const before = Object.fromEntries(Object.keys(staging).map((key) => [key, hero[key]]));
      saved.push({ hero, before });
      Object.assign(hero, staging);
    }
    return () => {
      for (const { hero, before } of saved) Object.assign(hero, before);
    };
  }

  function startStoryQuest(questId, skipProximity = false) {
    if (!skipProximity && actionBusy(state.heroes.find(h => h.id === state.selectedHeroId))) return;
    if (!state.storyMode || !S || state.cutsceneOpen) return;
    const q = S.QUESTS.find((x) => x.id === questId);
    if (!q || state.completedQuests.has(q.id)) return;
    if (q.type === "side" && !isSideQuestAvailable(q)) return;

    if (isSelfTalkQuest(q)) {
      SFX.error();
      const alt = state.heroes.find((x) => x.id !== q.forbidHeroId);
      const altTxt = alt ? `np. [${D.HEROES.findIndex((d) => d.id === alt.id) + 1}] ${alt.name}` : "innego bohatera";
      showStoryToast("NIE ROZMAWIAJ SAM ZE SOBĄ", `Przełącz się na ${altTxt}`);
      addLog(`Nie możesz rozmawiać sam ze sobą (${q.npcName}) — przełącz się na ${altTxt}.`, "bad", "Postać");
      return;
    }

    if (Array.isArray(q.recommended) && q.recommended.length > 0 && !q.recommended.includes(state.selectedHeroId)) {
      const allowedNames = q.recommended.map((id) => {
        const idx = D.HEROES.findIndex((d) => d.id === id);
        return idx >= 0 ? `[${idx + 1}] ${D.HEROES[idx].name}` : (heroNameById[id] || id);
      }).join(" / ");
      SFX.error();
      showStoryToast("TO ZADANIE INNEJ ROLI", `Wykonuje: ${allowedNames}`);
      addLog(`To zadanie jest przypisane do: ${allowedNames}.`, "bad", "Rola");
      return;
    }

    if (!skipProximity && !isActiveHeroAtQuestRoom(q)) {
      SFX.error();
      const where = q.locationHint || getQuestPlaceLabel(q.roomId);
      showStoryToast("NAJPIERW TAM PODEJDŹ", where);
      addLog(`Musisz najpierw podejść na miejsce: ${where}.`, "bad", "Lokalizacja");
      return;
    }

    const runMinigame = (mgType, choiceRes = {}) => {
      state.paused = true;
      MG.start(
        mgType,
        {
          id: q.id,
          title: q.headline,
          roomId: q.roomId,
          onStressDelta: (delta) => { state.directorStress = Math.max(0, Math.min(100, state.directorStress + delta)); }
        },
        (res) => {
          state.paused = false;
          state.stats.minigamesWon++;
          if (res && res.energyBoost) state.heroes.forEach((hr) => { hr.energy = 100; });
          if (res && res.perfect) state.budget += 15;
          if (q.outroDialogueId) {
            openDialogue(q.outroDialogueId, (outChoice) => completeStoryQuest(q, { ...choiceRes, ...outChoice }));
          } else {
            completeStoryQuest(q, choiceRes);
          }
        },
        (errMsg) => {
          state.paused = false;
          state.directorStress = Math.min(100, state.directorStress + 6);
          addLog(`Nie wyszło (${errMsg}) — spokojnie, możesz spróbować ponownie!`, "bad", q.npcName || "Scena");
        }
      );
    };

    if (q.id === "side_kawa_jacek") {
      _gatherTeamForCoffee();
      const openCoffeeDlg = () => {
        openDialogue(q.dialogueId, (choiceRes) => {
          completeStoryQuest(q, choiceRes);
        });
      };
      if (CS && CS.cs_coffee_break) {
        playCutscene("cs_coffee_break", openCoffeeDlg);
      } else {
        openCoffeeDlg();
      }
      return;
    }

    // Zadanie z ploterem (q1_canon) jest DWUETAPOWE:
    // Etap 0: rozmowa z Geodetą Piotrem | Etap 1: podejście blisko plotera Canon TX-3100 i mini-gra!
    if (q.id === "q1_canon") {
      if ((state.canonStage || 0) === 0) {
        openDialogue(q.introDialogueId, (choiceRes) => {
          if (choiceRes && choiceRes.startMinigame) {
            state.canonStage = 1;
            showStoryToast("ETAP 2 / 2", "Podejdź blisko plotera i wyciągnij mapę [G]");
            addLog("Geodeta Piotr pokazał zacięcie — teraz podejdź blisko plotera Canon TX-3100 i naciśnij [G].", "info", "Dokumentacja 502");
            lastTicketSig = "";
            syncStoryMarkers();
            renderTicketsUI();
            updateTrackerHUD();
          } else {
            completeStoryQuest(q, choiceRes);
          }
        });
      } else {
        runMinigame(q.minigame, {});
      }
      return;
    }

    const activeH = state.heroes.find((x) => x.id === state.selectedHeroId);
    const launchBody = () => {
      if (q.kind === "dialogue") {
        const restoreHeroes = stageDialogueHeroes(q, activeH);
        openDialogue(q.dialogueId, (choiceRes) => {
          restoreHeroes();
          if (choiceRes && choiceRes.startMinigameType) {
            runMinigame(choiceRes.startMinigameType, choiceRes);
          } else {
            completeStoryQuest(q, choiceRes);
          }
        });
      } else if (q.kind === "minigame") {
        if (q.introDialogueId) {
          openDialogue(q.introDialogueId, (choiceRes) => {
            if (choiceRes && choiceRes.startMinigame) runMinigame(q.minigame, choiceRes);
            else completeStoryQuest(q, choiceRes);
          });
        } else {
          runMinigame(q.minigame, {});
        }
      }
    };

    // Jeśli zadanie odbywa się na komputerze — bohater najpierw siada na krześle przy biurku!
    if (PC_QUEST_IDS.has(q.id) && activeH && !activeH.isSitting && W3D.getSeatForRoom) {
      const seat = W3D.getSeatForRoom(q.roomId);
      if (seat) {
        sitHeroOnChair(activeH, seat, launchBody);
        return;
      }
    }
    launchBody();
  }

  function isSecretEndingUnlocked() {
    return state.clues.size >= 5 && state.flags.has("usb_secured") && !state.flags.has("audit_bluff") && state.auditScore >= 90;
  }

  function triggerStoryEnding(choiceEndingId) {
    const finalId = choiceEndingId || "legends";
    state.endingId = finalId;
    state.gameMinutes = SHIFT_END_MIN;
    const endObj = (S && S.ENDINGS[finalId]) || { badge: "KONIEC HISTORII", title: "15:30 – Koniec dnia!", subtitle: "", grade: "S" };
    if (CS && CS.cs_outro) {
      playCutscene("cs_outro", () => endGame(true, endObj.subtitle, endObj));
    } else {
      endGame(true, endObj.subtitle, endObj);
    }
  }

  function formatTime(totalMin) {
    const m = Math.floor(totalMin);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  }

  function openMirekSmokeNegotiation(thenRoomId = null, thenTicketId = null) {
    const mirek = state.heroes.find((x) => x.id === "mirek");
    if (!mirek || !mirek.isSmoking) return;
    state.paused = true;
    MG.start("smoke_nego", { cheesecakeUsed: state.cheesecakeUsed }, (res) => {
      state.paused = false;
      mirek.isSmoking = false;
      mirek.smokeTimer = 0;
      mirek.nicotine = res.action === "half" ? 65 : 100;
      mirek.smokeSpeedMult = res.speedMult || 1.0;
      mirek.smokeEffectTimer = res.duration || 25;
      if (res.usedCheesecake) state.cheesecakeUsed = true;
      swagOverlay.classList.add("hidden");
      addLog(`Mirek wraca z przerwy na dworze (tempo x${mirek.smokeSpeedMult.toFixed(2)}).`, "good", "Palarnia");
      if (thenRoomId) assignHeroToRoom(mirek, thenRoomId, thenTicketId);
    });
  }

  function cancelHeroElevatorRequests(heroId) {
    state.elevators.forEach((el) => {
      el.queue = el.queue.filter((req) => req.heroId !== heroId);
    });
  }

  function dispatchElevator(heroId, fromFloor, toFloor, preferredEvIdx = null) {
    cancelHeroElevatorRequests(heroId);
    let evIdx = preferredEvIdx;
    if (evIdx === null || evIdx === undefined) {
      const scores = state.elevators.map((el, idx) => {
        const busy = el.ridePhase === "idle" ? 0 : 1;
        const load = el.queue.length + busy;
        const dist = Math.abs(el.floor - fromFloor);
        return { idx, load, dist };
      });
      scores.sort((a, b) => (a.load - b.load) || (a.dist - b.dist));
      evIdx = scores[0].idx;
    }
    const el = state.elevators[evIdx];
    el.queue.push({ heroId, fromFloor, toFloor, isPlayerCall: false });
    return evIdx;
  }

  function buildWaypointsForHero(hero, destRoom, ticketId) {
    const pts = [];
    let cx = hero.x3d, cz = hero.z3d, curFl = hero.floor;
    const elevMeta = W3D.getElevatorsMeta();
    const curRoom = detectCurrentRoom(cx, cz, curFl);

    // 0a. Jeśli cel to Palarnia na dworze i bohater JUŻ jest na froncie na zewnątrz -> idź prosto po dziedzińcu (zero cofania do budynku!)
    if (destRoom.outdoor && curFl === 0 && cz > 10.8) {
      cancelHeroElevatorRequests(hero.id);
      hero.assignedElevIdx = null;
      if (Math.hypot(cx - 12.5, cz - 22.8) < 4.5) {
        return [{ x: cx, z: cz, action: "arrive" }];
      }
      if (cz <= 19.5 && cx < 6.5) pts.push({ x: 0.2, z: 22.8 });
      else if (cz <= 19.5 && cx > 23.0) pts.push({ x: 24.5, z: 22.8 });
      pts.push({ x: 12.5, z: 22.8, action: "arrive" });
      return pts;
    }

    // 0b. Jeśli bohater JUŻ jest w docelowym pokoju -> podejdź prosto do stanowiska (nie wychodź na korytarz!)
    if (!destRoom.outdoor && curFl === destRoom.floor && curRoom && curRoom.id === destRoom.id) {
      cancelHeroElevatorRequests(hero.id);
      hero.assignedElevIdx = null;
      const st = W3D.getTaskStation(destRoom.id);
      const tx = ticketId && st ? st.heroX : cx;
      const tz = ticketId && st ? st.heroZ : cz;
      return [{ x: tx, z: tz, action: "arrive" }];
    }

    // 1. Wyjdź z aktualnej strefy do przedniego korytarza (z=4.8) lub holu wind (-0.2, 1.9)
    if (curFl === 0 && cz > 10.8) {
      if (cx > 4.0) pts.push({ x: 0.2, z: Math.max(22.0, cz) });
      pts.push({ x: 0.2, z: 10.8 });
      pts.push({ x: 0.2, z: 4.8 });
      cx = 0.2; cz = 4.8;
    } else if (curFl === 0 && cz < -3.8) {
      if (cz < -10.8) pts.push({ x: 0.0, z: -10.8 });
      pts.push({ x: 0.0, z: -4.8 });
      pts.push({ x: 0.0, z: -2.0 });
      cx = 0.0; cz = -2.0;
    } else {
      if (curRoom && !curRoom.outdoor) {
        if (curRoom.id === "f1_recepcja_kinga") {
          pts.push({ x: 0.0, z: -4.8 });
          pts.push({ x: -0.2, z: -1.9 });
          cx = -0.2; cz = -1.9;
        } else if (curRoom.id === "f0_recepcja") {
          pts.push({ x: 0.2, z: 4.8 });
          cx = 0.2; cz = 4.8;
        } else {
          pts.push({ x: curRoom.doorX, z: curRoom.doorZ, exitDoor: true });
          pts.push({ x: curRoom.doorX, z: 4.8 });
          cx = curRoom.doorX; cz = 4.8;
        }
      } else if (curFl > 0 && cz < -3.8) {
        pts.push({ x: -0.2, z: -4.8 });
        pts.push({ x: -0.2, z: -1.9 });
        cx = -0.2; cz = -1.9;
      }
    }

    // 2. Kolejkowany przyjazd i przejazd windą A lub B (FIFO — zero teleportacji!)
    if (destRoom.floor !== curFl) {
      const evIdx = dispatchElevator(hero.id, curFl, destRoom.floor);
      hero.assignedElevIdx = evIdx;
      const ez = elevMeta[evIdx].zCenter;
      if (Math.abs(cz - 4.8) < 1.5 || cz > 3.8) pts.push({ x: -0.2, z: 4.8 });
      pts.push({ x: -0.2, z: ez });
      pts.push({ x: -0.65, z: ez, action: "wait_elevator", evIdx, targetFloor: destRoom.floor });
      pts.push({ x: -0.2, z: ez });
      cx = -0.2; cz = ez;
    } else {
      cancelHeroElevatorRequests(hero.id);
      hero.assignedElevIdx = null;
    }

    // 3. Dojście do pokoju docelowego na piętrze docelowym
    if (destRoom.outdoor) {
      pts.push({ x: 0.2, z: 4.8 });
      pts.push({ x: 0.2, z: 10.8 });
      pts.push({ x: 0.2, z: 13.0 });
      pts.push({ x: 0.2, z: 22.8 });
      pts.push({ x: 12.5, z: 22.8, action: "arrive" });
    } else if (destRoom.id === "f0_recepcja") {
      pts.push({ x: 0.2, z: 4.8 });
      pts.push({ x: 0.2, z: 8.5, action: "arrive" });
    } else if (destRoom.id === "f0_kancelaria") {
      pts.push({ x: -0.2, z: -2.0 });
      pts.push({ x: -0.2, z: -4.8 });
      const st = W3D.getTaskStation("f0_kancelaria");
      pts.push({ x: ticketId && st ? st.heroX : 0.0, z: ticketId && st ? st.heroZ : -7.2, action: "arrive" });
    } else if (destRoom.id === "f1_recepcja_kinga") {
      pts.push({ x: -0.2, z: -4.8 });
      const st = W3D.getTaskStation("f1_recepcja_kinga");
      pts.push({ x: ticketId && st ? st.heroX : 0.0, z: ticketId && st ? st.heroZ : -7.6, action: "arrive" });
    } else {
      if (cz < 3.6) pts.push({ x: -0.2, z: 4.8 });
      pts.push({ x: destRoom.doorX, z: 4.8 });
      pts.push({ x: destRoom.doorX, z: destRoom.doorZ });
      const st = W3D.getTaskStation(destRoom.id);
      const tx = ticketId && st ? st.heroX : destRoom.doorX;
      const tz = ticketId && st ? st.heroZ : (destRoom.side === "core" ? 1.8 : 7.8);
      pts.push({ x: tx, z: tz, action: "arrive" });
    }
    return pts;
  }

  function assignHeroToRoom(hero, roomId, ticketId = null) {
    if (ticketId) {
      const t = state.tickets.find((tk) => tk.id === ticketId);
      const tName = t.headline || t.title;
      if (t && !t.best.includes(hero.id)) {
        SFX.error();
        const allowed = t.best.map((id) => heroNameById[id]).join(" lub ");
        addLog(`Tym wątkiem („${tName}”) może zająć się tylko ${allowed}.`, "bad", hero.name);
        return;
      }
    }

    if (hero.id === "mirek" && hero.isSmoking && roomId !== "f0_palarnia") {
      openMirekSmokeNegotiation(roomId, ticketId);
      return;
    }

    if (hero.aiPhase === "riding_elev") {
      addLog(`🛗 ${hero.name} jedzie właśnie windą — poczekaj aż wysiądzie!`, "info");
      return;
    }

    if (hero.afk) {
      hero.afk = false;
      hero.nicotine = Math.max(hero.nicotine, 60);
    }
    hero.isSmoking = false;
    hero.smokeTimer = 0;
    hero.workingTicketId = null;
    hero.workProgress = 0;
    hero.targetRoomId = roomId;
    hero.targetTicketId = ticketId;
    hero.idleTimer = 0;
    if (hero.id === state.selectedHeroId) state.activeChallenge = null;

    hero.waypoints = buildWaypointsForHero(hero, roomMap[roomId], ticketId);
    hero.aiPhase = "walking";
  }

  function triggerHeroSkill(heroId) {
    const hero = state.heroes.find((h) => h.id === heroId);
    if (!hero || actionBusy(hero) || hero.cooldown > 0 || !state.running) return;
    SFX.success();

    const cdMult = state.upgrades.has("up_powershell") ? 0.75 : 1.0;
    hero.cooldown = Math.round(hero.activeCooldown * cdMult);
    showStoryToast(`⚡ ${hero.name.toUpperCase()}`, hero.activeName);

    if (hero.id === "maciek") {
      const eligible = state.tickets.filter((t) => !t.isStoryPlaceholder && t.best.includes("maciek") && roomMap[t.roomId].floor === hero.floor);
      eligible.slice(0, 2).forEach((t) => completeTicket(t.id, hero, 1.0));
      if (eligible.length === 0) {
        const anyMaciek = state.tickets.find((t) => !t.isStoryPlaceholder && t.best.includes("maciek"));
        if (anyMaciek) completeTicket(anyMaciek.id, hero, 1.0);
      }
      addLog("Maciek odpalił swój niezawodny skrypt z pendrive'a — temat zamknięty błyskawicznie.", "good", "Maciek");
    } else if (hero.id === "mirek") {
      const adTickets = state.tickets.filter((t) => !t.isStoryPlaceholder && t.category === "ad");
      adTickets.forEach((t) => completeTicket(t.id, hero, 1.2));
      hero.nicotine = 100;
      const atShelter = hero.floor === 0 && Math.hypot(hero.x3d - 12.5, hero.z3d - 22.8) < 4.5;
      const alreadyOut = hero.floor === 0 && hero.z3d > 10.8;
      if (atShelter) {
        if (!hero.isSmoking) state.stats.smokes++;
        hero.isSmoking = true;
        hero.smokeTimer = 18;
        hero.aiPhase = "idle";
        hero.roomId = "f0_palarnia";
        if (state.selectedHeroId === "mirek") SFX.swagBeat();
        addLog(`Mirek zrobił Szybki Reset w AD (${adTickets.length} tickety) i dalej pali w Palarni!`, "good");
      } else if (hero.aiPhase === "riding_elev") {
        addLog(`Mirek zrobił Szybki Reset w AD zdalnie z windy (${adTickets.length} tickety)!`, "good");
      } else {
        state.stats.smokes++;
        addLog(
          alreadyOut
            ? `Mirek zrobił Szybki Reset w AD (${adTickets.length} tickety) i idzie prosto do Palarni!`
            : `Mirek zrobił Szybki Reset w AD (${adTickets.length} tickety) i leci na dwór zapalić!`,
          "good"
        );
        assignHeroToRoom(hero, "f0_palarnia", null);
      }
    } else if (hero.id === "jacek") {
      state.serverHealth = Math.min(100, state.serverHealth + 25);
      state.serverShieldTimer = 30;
      addLog("Jacek postawił nowy zestaw na klastrze Proxmox — serwerownia odetchnęła z ulgą (+25% stanu).", "good", "Jacek");
    } else if (hero.id === "daniel") {
      state.budget += 45;
      state.directorStress = Math.max(0, state.directorStress - 15);
      SFX.stamp();
      addLog("Daniel przepchnął wniosek o nowy sprzęt i uspokoił Dyrektora (+45 pkt).", "good", "Daniel");
    } else if (hero.id === "maciek2") {
      hero.buffTimer = 22;
      const trivials = state.tickets.filter((t) => !t.isStoryPlaceholder && t.category === "trivial" && roomMap[t.roomId].floor === hero.floor);
      trivials.forEach((t) => completeTicket(t.id, hero, 1.0));
      addLog("Maciek 2 złapał toner pod pachę i pędzi po piętrach dwa razy szybciej!", "good", "Maciek 2");
    }
  }

  // --------------------------------------------------------------------------
  // TICKETY I 3 ZRÓŻNICOWANE WYZWANIA ZADAŃ (TERMINAL / SEKWENCJA / TRIAGE)
  // --------------------------------------------------------------------------
  function spawnTicket(forcedTemplate = null) {
    if (state.tickets.length >= 4) return;
    const dayCfg = D.DAYS[state.dayIndex];
    const pool = D.TICKETS;
    const tpl = forcedTemplate || pool[Math.floor(Math.random() * pool.length)];
    if (state.tickets.some((t) => t.templateId === tpl.id)) return;

    const dur = (tpl.duration * TICKET_DURATION_MULT) / dayCfg.decayMult;
    const ticket = {
      id: state.nextTicketId++,
      templateId: tpl.id,
      title: tpl.title,
      headline: tpl.headline || tpl.title,
      who: tpl.who || "",
      story: tpl.story || "",
      gossip: tpl.gossip || "",
      category: tpl.category,
      roomId: tpl.roomId,
      maxTime: dur,
      timeLeft: dur,
      workTime: tpl.workTime * 1.45,
      minigame: tpl.minigame,
      penalty: tpl.penalty,
      reward: tpl.reward,
      best: tpl.best
    };

    state.tickets.push(ticket);
    if (tpl.category === "server") SFX.alarm();
    else if (tpl.id.includes("telefon") || tpl.id.includes("tel")) SFX.phoneRing();
    else SFX.ticket();

    const rInfo = roomMap[tpl.roomId];
    const whoBase = ticket.who || (rInfo ? rInfo.short : "Nowy wątek");
    const speakerLabel = (rInfo && !whoBase.includes(rInfo.num)) ? `${whoBase} · ${rInfo.num}` : whoBase;
    addLog(ticket.story || ticket.headline, tpl.category === "server" ? "bad" : "info", speakerLabel);
    renderTicketsUI();
  }

  function buildChallengeForTicket(t) {
    if (t.category === "server" || t.category === "ad") {
      const cases = [
        {
          log: "ERR [node-pve02]: Brak kworum klastra / usługa nie odpowiada",
          cmds: [
            { label: "systemctl restart pveproxy", good: true },
            { label: "pvecm expected 1 && zfs mount -a", good: true },
            { label: "rm -rf /etc/pve/* (Pułapka!)", good: false }
          ]
        },
        {
          log: "SEC [ActiveDirectory]: Wykryto blokadę konta lub pętlę VLAN",
          cmds: [
            { label: "Unlock-ADAccount -Identity user", good: true },
            { label: "ip link set eth0 up && dhcpd", good: true },
            { label: "Remove-ADForest -Force (Pułapka!)", good: false }
          ]
        }
      ];
      const sc = cases[Math.floor(Math.random() * cases.length)];
      return { type: "terminal", ticketId: t.id, log: sc.log, cmds: sc.cmds.map((c) => ({ ...c, done: false })) };
    }

    if (t.category === "tech") {
      const isPlotter = t.roomId === "f5_ploter";
      const steps = isPlotter
        ? [
            { key: "KeyQ", keyLabel: "Q", text: "Otwórz pokrywę Canon" },
            { key: "KeyR", keyLabel: "R", text: "Wyciągnij papier A0" },
            { key: "KeyE", keyLabel: "E", text: "Restart Print Spoolera" }
          ]
        : [
            { key: "KeyQ", keyLabel: "Q", text: "Sprawdź logi / kable" },
            { key: "KeyR", keyLabel: "R", text: "Wyczyść pamięć podręczną" },
            { key: "KeyE", keyLabel: "E", text: "Zastosuj poprawkę" }
          ];
      return { type: "sequence", ticketId: t.id, step: 0, steps };
    }

    // bureaucracy / trivial -> Biurowy Triage
    const quizzes = [
      {
        q: "Użytkownik zgłasza: „Otworzyłem Faktura_PILNE.pdf.exe”",
        opts: [
          { label: "🛡️ Kwarantanna ESET + odłącz sieć", good: true },
          { label: "🔄 Wyłącz i włącz monitor", good: false }
        ]
      },
      {
        q: "„Zniknął mój plik z poczty oraz skrót Chrome!”",
        opts: [
          { label: "📂 Sprawdź Pobrane i przywróć skrót", good: true },
          { label: "💣 Sformatuj dysk C:", good: false }
        ]
      },
      {
        q: "Pismo KRI/IOD na biurku ma nieaktualną datę i brak podpisu:",
        opts: [
          { label: "❌ Odeślij do poprawki formalnej", good: true },
          { label: "✅ Przybij pieczątkę w ciemno", good: false }
        ]
      }
    ];
    const q = quizzes[Math.floor(Math.random() * quizzes.length)];
    return { type: "triage", ticketId: t.id, q: q.q, opts: q.opts, answered: false };
  }

  function renderChallengeUI(hero) {
    const ch = state.activeChallenge;
    if (!ch || ch.ticketId !== hero.workingTicketId) return;

    if (ch.type === "terminal") {
      repairIcon.textContent = "💻";
      repairChallengeArea.innerHTML = `
        <div class="ch-term-log">&gt; ${ch.log}</div>
        <div class="ch-btn-row">
          ${ch.cmds.map((c, idx) => `
            <button class="ch-btn ${c.done ? "done" : ""}" data-cidx="${idx}" ${c.done ? "disabled" : ""}>
              $ ${c.label}
            </button>
          `).join("")}
        </div>
      `;
      repairChallengeArea.querySelectorAll(".ch-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = ch.cmds[Number(btn.dataset.cidx)];
          if (!c || c.done) return;
          if (c.good) {
            c.done = true;
            SFX.success();
            hero.workProgress = Math.min(1, hero.workProgress + 0.48);
            addLog(`Wpisano poprawną komendę: ${c.label}.`, "good", "Terminal");
            if (hero.workProgress >= 1) completeTicket(ch.ticketId, hero, 1.0);
            else renderChallengeUI(hero);
          } else {
            SFX.error();
            hero.workProgress = Math.max(0, hero.workProgress - 0.15);
            addLog("Ups, zła komenda w terminalu — trzeba się cofnąć i poprawić.", "bad", "Terminal");
          }
        });
      });
    } else if (ch.type === "sequence") {
      repairIcon.textContent = "🛠️";
      repairChallengeArea.innerHTML = `
        <div class="ch-question">Wykonaj sekwencję (klawisz lub kliknięcie):</div>
        <div class="ch-btn-row">
          ${ch.steps.map((s, idx) => `
            <button class="ch-btn ${idx < ch.step ? "done" : idx === ch.step ? "active-step" : ""}" data-sidx="${idx}" ${idx !== ch.step ? "disabled" : ""}>
              [${s.keyLabel}] ${idx + 1}. ${s.text}
            </button>
          `).join("")}
        </div>
      `;
      repairChallengeArea.querySelectorAll(".ch-btn").forEach((btn) => {
        btn.addEventListener("click", () => advanceSequenceChallenge(hero));
      });
    } else if (ch.type === "triage") {
      repairIcon.textContent = "📋";
      repairChallengeArea.innerHTML = `
        <div class="ch-question">${ch.q}</div>
        <div class="ch-btn-grid">
          ${ch.opts.map((o, idx) => `
            <button class="ch-btn" data-oidx="${idx}" ${ch.answered ? "disabled" : ""}>${o.label}</button>
          `).join("")}
        </div>
      `;
      repairChallengeArea.querySelectorAll(".ch-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const o = ch.opts[Number(btn.dataset.oidx)];
          if (!o || ch.answered) return;
          ch.answered = true;
          if (o.good) {
            SFX.stamp();
            hero.workProgress = Math.min(1, hero.workProgress + 0.55);
            addLog("Świetny ruch — dokumenty i użytkownik ogarnięci po ludzku.", "good", "Biuro");
            if (hero.workProgress >= 1) completeTicket(ch.ticketId, hero, 1.0);
            else renderChallengeUI(hero);
          } else {
            SFX.error();
            hero.workProgress = Math.max(0, hero.workProgress - 0.15);
            addLog("To nie była najlepsza decyzja — sprawa się przeciąga.", "bad", "Biuro");
            renderChallengeUI(hero);
          }
        });
      });
    }
  }

  function advanceSequenceChallenge(hero) {
    const ch = state.activeChallenge;
    if (!ch || ch.type !== "sequence" || ch.ticketId !== hero.workingTicketId) return;
    if (ch.step >= ch.steps.length) return;
    ch.step++;
    SFX.click();
    hero.workProgress = Math.min(1, hero.workProgress + 0.35);
    if (hero.workProgress >= 1) {
      completeTicket(ch.ticketId, hero, 1.0);
    } else {
      renderChallengeUI(hero);
    }
  }

  function startWorking(hero, ticketId) {
    if (actionBusy(hero)) return;
    const t = state.tickets.find((tk) => tk.id === ticketId);
    if (!t || t.isStoryPlaceholder) {
      hero.workingTicketId = null;
      hero.workProgress = 0;
      hero.aiPhase = "idle";
      return;
    }
    if (!t.best.includes(hero.id)) {
      SFX.error();
      const allowed = t.best.map((id) => heroNameById[id]).join(" / ");
      addLog(`⛔ ${hero.name} nie może tego naprawić! Wymagany: ${allowed}.`, "bad");
      hero.aiPhase = "idle";
      return;
    }
    hero.workingTicketId = ticketId;
    hero.workProgress = 0;
    hero.roomId = t.roomId;
    hero.aiPhase = "working";
    const st = W3D.getTaskStation(t.roomId);
    if (st && W3D.clearPath(hero.floor, hero.x3d, hero.z3d, st.heroX, st.heroZ)) {
      hero.x3d = st.heroX;
      hero.z3d = st.heroZ;
      hero.rotY = st.rotY;
    }
    if (hero.id === state.selectedHeroId) {
      state.activeChallenge = buildChallengeForTicket(t);
      renderChallengeUI(hero);
    }
  }

  function completeTicket(ticketId, hero, bonusMult = 1.0) {
    const idx = state.tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return;
    const t = state.tickets[idx];
    if (!t || t.isStoryPlaceholder) {
      state.heroes.forEach((h) => {
        if (h.workingTicketId === ticketId) {
          h.workingTicketId = null;
          h.workProgress = 0;
          h.aiPhase = "idle";
        }
      });
      return;
    }
    state.tickets.splice(idx, 1);

    state.stats.closedTickets++;
    if (t.category === "trivial" && hero && hero.id === "maciek2") state.stats.trivialDumped++;

    const rew = t.reward || { stress: 0, audit: 0, server: 0, budget: 0 };
    let stressDelta = (rew.stress || 0) * bonusMult;
    let auditDelta = (rew.audit || 0) * bonusMult;
    let serverDelta = (rew.server || 0) * bonusMult;
    let budgetDelta = Math.round((rew.budget || 0) * bonusMult * 1.25);

    if (hero && hero.id === "mirek" && t.category === "ad") auditDelta += 10;
    if (hero && hero.id === "daniel" && roomMap[t.roomId].floor === 1) stressDelta -= 6;

    state.directorStress = Math.max(0, Math.min(100, state.directorStress + stressDelta));
    state.auditScore = Math.max(0, Math.min(100, state.auditScore + auditDelta));
    state.serverHealth = Math.max(0, Math.min(100, state.serverHealth + serverDelta));
    state.budget += budgetDelta;

    SFX.success();
    const whoDone = hero ? hero.name : "Ekipa";
    addLog(`${whoDone} zamknął sprawę „${t.headline || t.title}” (+${budgetDelta} pkt).`, "good", "Załatwione");

    state.heroes.forEach((h) => {
      if (h.workingTicketId === ticketId) {
        h.workingTicketId = null;
        h.workProgress = 0;
        h.aiPhase = "idle";
      }
    });
    if (state.activeChallenge && state.activeChallenge.ticketId === ticketId) {
      state.activeChallenge = null;
    }

    repairHud.classList.add("hidden");
    renderTicketsUI();
  }

  function failTicket(ticket) {
    state.stats.failedTickets++;
    const stressMult = (state.upgrades.has("up_kri") ? 0.8 : 1.0) * 1.55;
    const srvMult = (state.upgrades.has("up_mikrotik") ? 0.75 : 1.0) * (state.serverShieldTimer > 0 ? 0.3 : 1.0) * 1.45;

    state.directorStress = Math.min(100, state.directorStress + ticket.penalty.stress * stressMult);
    state.serverHealth = Math.max(0, state.serverHealth - ticket.penalty.server * srvMult);
    state.auditScore = Math.max(0, state.auditScore - ticket.penalty.audit * 1.45);

    SFX.error();
    addLog(`Sprawa „${ticket.headline || ticket.title}” nie doczekała się pomocy — Dyrektor łapie się za głowę (+${Math.round(ticket.penalty.stress * stressMult)}% stresu).`, "bad", "Wpadka");
  }

  function launchMinigameForTicket(t) {
    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    if (!activeHero || !t.best.includes(activeHero.id)) {
      SFX.error();
      const allowed = t.best.map((id) => heroNameById[id]).join(" / ");
      addLog(`Tym zajmie się ${allowed}. Przełącz się (1–5), żeby ruszyć samodzielnie.`, "bad", "Podpowiedź");
      return;
    }
    if (activeHero.busyTimer > 0) {
      SFX.error();
      addLog(`📦 ${activeHero.name} jest zajęty: ${activeHero.busyReason} (${Math.ceil(activeHero.busyTimer)}s)!`, "bad");
      return;
    }
    state.paused = true;
    const mgTicket = {
      ...t,
      onStressDelta: (delta) => {
        state.directorStress = Math.max(0, Math.min(100, state.directorStress + delta));
      }
    };
    MG.start(
      t.minigame,
      mgTicket,
      (res) => {
        state.paused = false;
        state.stats.minigamesWon++;
        if (res && res.energyBoost) {
          activeHero.energy = 100;
          addLog("🍱 Jacek uratował kurczaka z ryżem (+100% Energii)!", "good");
        }
        if (res && res.perfect) {
          state.budget += 15;
          addLog("📋 Komplet 4/4 dokumentów bez błędów (+15 pkt Budżetu bonus)!", "good");
        }
        const msg = typeof res === "string" ? res : (res && res.cause ? `przyczyna znaleziona: ${res.cause}` : "poszło gładko!");
        addLog(`Sprawa „${t.headline || t.title}” ogarnięta ręcznie — ${msg}`, "good", activeHero.name);
        completeTicket(t.id, activeHero, 1.5);
      },
      (errMsg) => {
        state.paused = false;
        state.directorStress = Math.min(100, state.directorStress + 10);
        addLog(`Tym razem nie wyszło: ${errMsg}. Dyrektor marszczy brwi.`, "bad", activeHero.name);
      }
    );
  }

  let lastTicketSig = "";

  function renderTicketsUI() {
    if (state.storyMode && S) {
      const main = getActiveMainQuest();
      const sides = getAvailableSideQuests();
      const tracked = getTrackedQuest();
      const mainHere = main ? isActiveHeroAtQuestRoom(main) : false;
      const sideHereSig = sides.map((sq) => {
        const sender = state.heroes.find((h) => h.targetSideQuestId === sq.id);
        return `${sq.id}:${isActiveHeroAtQuestRoom(sq) ? 1 : 0}:${sender ? sender.id : ""}`;
      }).join(",");
      const sig = `S|${main ? main.id : "end"}|tr:${tracked ? tracked.id : ""}|mh:${mainHere ? 1 : 0}|${sideHereSig}|${state.clues.size}|${state.selectedHeroId}`;
      if (ticketBadgeEl) {
        ticketBadgeEl.textContent = `Akt ${state.storyAct}/${S.ACTS.length}`;
        ticketBadgeEl.classList.toggle("calm", true);
      }
      if (sig === lastTicketSig) return;
      lastTicketSig = sig;
      if (!ticketsListEl) {
        if (state.bookOpen) renderBook();
        return;
      }
      ticketsListEl.innerHTML = "";

      const makeQuestCard = (q, isMain) => {
        const rInfo = roomMap[q.roomId];
        const floorShort = rInfo ? (rInfo.floor === 0 ? "Parter" : `${rInfo.floor}p`) : "";
        const isHere = isActiveHeroAtQuestRoom(q);
        const selfLock = isSelfTalkQuest(q);
        const isTracked = !!(tracked && tracked.id === q.id);
        const canSend = !!q.allowSend;
        const sentHero = canSend ? state.heroes.find((h) => h.targetSideQuestId === q.id) : null;
        const recCandidates = canSend ? (q.recommended || []).filter((id) => id !== q.forbidHeroId && id !== state.selectedHeroId && !getHeroLockReason(id)) : [];
        const recHero = (!sentHero && recCandidates.length) ? state.heroes.find((h) => h.id === recCandidates[0]) : null;
        const altHero = selfLock ? state.heroes.find((x) => x.id !== q.forbidHeroId) : null;
        const altIdx = altHero ? D.HEROES.findIndex((d) => d.id === altHero.id) + 1 : 1;
        const hintText = selfLock
          ? `🔄 Przełącz na [${altIdx}] ${altHero ? altHero.name : "innego"} — nie możesz gadać sam ze sobą`
          : (isHere ? "📍 Jesteś na miejscu — naciśnij [G]" : `🚶 ${q.locationHint || getQuestPlaceLabel(q.roomId)}`);
        const rewPills = _formatRewardPills(q.reward, null).map((p) => `<span class="quest-rew-pill">${escapeHtml(p.text)}</span>`).join("");
        const pillLabel = isMain ? (q.moodTag || "Cel główny") : "Błahe • Opcjonalne";
        const btnLabel = selfLock
          ? `🔒 Przełącz postać (nie ${q.npcName})`
          : (isHere
            ? (q.actionLabel || "Rozpocznij scenę")
            : `🔒 ${rInfo && rInfo.outdoor ? "Wyjdź na Palarnię" : `Wejdź do ${rInfo ? rInfo.num : "pokoju"} (${floorShort})`}`);
        const card = document.createElement("div");
        card.className = `quest-card ${isMain ? "main" : "side"}${isTracked ? " tracked" : ""}`;
        card.id = `qcard-${q.id}`;
        card.innerHTML = `
          <div class="quest-kicker-row">
            <span class="quest-type-pill">${escapeHtml(pillLabel)}</span>
            <button type="button" class="quest-track-btn ${isTracked ? "active" : ""}" data-trackq="${q.id}" title="Śledź to zadanie na mapie 3D">${isTracked ? "🎯 Śledzone" : "📍 Śledź"}</button>
            <span class="scene-room-pill">${rInfo ? `${rInfo.icon} ${rInfo.num} · ${floorShort}` : "Centrala"}</span>
          </div>
          <div class="scene-headline">${escapeHtml(q.headline)}</div>
          <div class="scene-story">${escapeHtml(q.summary)}</div>
          ${rewPills ? `<div class="quest-reward-row">${rewPills}</div>` : ""}
          <div class="quest-loc-hint ${isHere && !selfLock ? "here" : ""}">${escapeHtml(hintText)}</div>
          ${sentHero ? `<div class="quest-sent-row"><span>🚶 ${escapeHtml(sentHero.name)} idzie na miejsce...</span><button type="button" class="quest-cancel-btn" data-cancelq="${sentHero.id}">Odwołaj</button></div>` : ""}
          <div class="scene-footer">
            <button class="quest-primary-btn ${isHere && !selfLock ? "" : "locked-remote"}" data-startq="${q.id}">${escapeHtml(btnLabel)}</button>
            ${recHero ? `<button class="t-assign-btn" data-gotoh="${recHero.id}" data-room="${q.roomId}" data-sideq="${q.id}" title="Wyślij ${HERO_ACCUSATIVE[recHero.id] || recHero.name} — załatwi to błahe zadanie po dojściu">Wyślij ${HERO_ACCUSATIVE[recHero.id] || recHero.name}</button>` : ""}
          </div>
        `;
        card.querySelector("[data-trackq]").addEventListener("click", (ev) => {
          ev.stopPropagation();
          setTrackedQuest(q.id);
        });
        card.querySelector("[data-startq]").addEventListener("click", () => startStoryQuest(q.id));
        const cancelBtn = card.querySelector("[data-cancelq]");
        if (cancelBtn) {
          cancelBtn.addEventListener("click", () => {
            const hero = state.heroes.find((h) => h.id === cancelBtn.dataset.cancelq);
            if (hero) {
              hero.targetSideQuestId = null;
              cancelHeroElevatorRequests(hero.id);
              hero.assignedElevIdx = null;
              hero.waypoints = [];
              hero.targetRoomId = null;
              if (hero.aiPhase !== "riding_elev") hero.aiPhase = "idle";
              lastTicketSig = "";
              addLog(`Odwołano ${HERO_ACCUSATIVE[hero.id] || hero.name}.`, "info", "Zespół");
              renderTicketsUI();
            }
          });
        }
        const goBtn = card.querySelector("[data-gotoh]");
        if (goBtn) {
          goBtn.addEventListener("click", () => {
            const hero = state.heroes.find((h) => h.id === goBtn.dataset.gotoh);
            if (hero && hero.id !== q.forbidHeroId && !getHeroLockReason(hero.id)) {
              state.heroes.forEach((other) => {
                if (other.id !== hero.id && other.targetSideQuestId === goBtn.dataset.sideq) other.targetSideQuestId = null;
              });
              hero.targetSideQuestId = goBtn.dataset.sideq;
              assignHeroToRoom(hero, goBtn.dataset.room, null);
              lastTicketSig = "";
              addLog(`${hero.name} rusza załatwić błahe zadanie w ${rInfo ? rInfo.short : "celu"}.`, "info", "Wysłano");
              renderTicketsUI();
            }
          });
        }
        return card;
      };

      if (main) {
        ticketsListEl.appendChild(makeQuestCard(main, true));
      } else {
        ticketsListEl.innerHTML = `<div class="story-empty"><div class="story-empty-title">Wszystkie cele ukończone</div>Historia dobiegła końca!</div>`;
      }

      if (state.clues.size > 0) {
        const clueRow = document.createElement("div");
        clueRow.className = "clue-chip-row";
        state.clues.forEach((cid) => {
          const cl = S.CLUES[cid];
          if (!cl) return;
          const chip = document.createElement("span");
          chip.className = "clue-chip";
          chip.title = `${cl.desc} (Kliknij, aby otworzyć notatnik)`;
          chip.textContent = `${cl.icon} ${cl.title}`;
          chip.addEventListener("click", openCluesModal);
          clueRow.appendChild(chip);
        });
        ticketsListEl.appendChild(clueRow);
      }

      if (sides.length > 0) {
        const div = document.createElement("div");
        div.className = "quest-side-divider";
        div.textContent = "Opcjonalne (bez pośpiechu)";
        ticketsListEl.appendChild(div);
        sides.forEach((sq) => ticketsListEl.appendChild(makeQuestCard(sq, false)));
      }
      return;
    }

    const count = state.tickets.length;
    if (!ticketsListEl || !ticketBadgeEl) return;
    ticketBadgeEl.textContent = formatThreadsLabel(count);
    ticketBadgeEl.classList.toggle("calm", count === 0);

    const assignedMap = {};
    state.heroes.forEach((h) => {
      if (h.workingTicketId) assignedMap[h.workingTicketId] = { hero: h, mode: "work" };
      else if (h.targetTicketId && h.aiPhase !== "idle") assignedMap[h.targetTicketId] = { hero: h, mode: "walk" };
    });

    const sig = state.tickets.map((t) => {
      const a = assignedMap[t.id];
      return `${t.id}:${a ? `${a.hero.id}-${a.mode}` : "free"}`;
    }).join(",");

    if (sig !== lastTicketSig) {
      lastTicketSig = sig;
      ticketsListEl.innerHTML = "";

      if (count === 0) {
        ticketsListEl.innerHTML = `
          <div class="story-empty">
            <div class="story-empty-title">Chwila spokoju w Centrali</div>
            Na korytarzach cisza. Zajrzyj do Kingi w 104 po plotki albo zaparz kawę ekipie w 501.
          </div>
        `;
        return;
      }

      state.tickets.forEach((t) => {
        const pct = Math.max(0, (t.timeLeft / t.maxTime) * 100);
        const rInfo = roomMap[t.roomId];
        const eligibleHeroes = state.heroes.filter((h) => t.best.includes(h.id));
        const assignInfo = assignedMap[t.id];
        const moodCls = pct < 30 ? "hot" : pct < 60 ? "warm" : "calm";
        const moodTxt = pct < 30 ? "Na już!" : pct < 60 ? "Pora zajrzeć" : "Spokojnie";
        const barColor = pct < 30 ? "#f87171" : pct < 60 ? "#fbbf24" : "#2dd4bf";
        const floorShort = rInfo.floor === 0 ? "Parter" : `${rInfo.floor}p`;

        let footerHtml = "";
        if (assignInfo && assignInfo.mode === "work") {
          footerHtml = `<span class="scene-active-note t-work-note">${escapeHtml(assignInfo.hero.name)} działa na miejscu • ${Math.round(assignInfo.hero.workProgress * 100)}%</span>`;
        } else if (assignInfo && assignInfo.mode === "walk") {
          footerHtml = `<span class="scene-active-note">${escapeHtml(assignInfo.hero.name)} jest już w drodze →</span>`;
        } else {
          footerHtml = eligibleHeroes.map((h) => `
            <button class="t-assign-btn best" data-hid="${h.id}">
              Wyślij ${HERO_ACCUSATIVE[h.id] || h.name}
            </button>
          `).join("");
        }
        if (t.minigame) {
          footerHtml += `<button class="t-minigame-btn" data-mg="1" title="Rozwiąż samodzielnie w mini-grze (premia +50%)">Zrób sam</button>`;
        }

        const card = document.createElement("div");
        card.className = `story-scene-card cat-${t.category}`;
        card.id = `tcard-${t.id}`;
        card.innerHTML = `
          <div class="scene-meta">
            <div class="scene-origin">
              <span class="scene-room-pill">${rInfo.icon} ${rInfo.num} · ${floorShort}</span>
              <span class="scene-who">${escapeHtml(t.who || rInfo.short)}</span>
            </div>
            <span class="scene-mood ${moodCls}">${moodTxt}</span>
          </div>
          <div class="scene-headline">${escapeHtml(t.headline || t.title)}</div>
          ${t.story ? `<div class="scene-story">${escapeHtml(t.story)}</div>` : ""}
          <div class="scene-pace-bar"><div class="scene-pace-fill" style="width:${pct}%; background:${barColor}"></div></div>
          <div class="scene-footer">${footerHtml}</div>
        `;

        card.querySelectorAll(".t-assign-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const hero = state.heroes.find((h) => h.id === btn.dataset.hid);
            if (hero) assignHeroToRoom(hero, t.roomId, t.id);
          });
        });

        const mgBtn = card.querySelector(".t-minigame-btn");
        if (mgBtn) {
          mgBtn.addEventListener("click", () => launchMinigameForTicket(t));
        }

        ticketsListEl.appendChild(card);
      });
    } else {
      state.tickets.forEach((t) => {
        const card = document.getElementById(`tcard-${t.id}`);
        if (!card) return;
        const pct = Math.max(0, (t.timeLeft / t.maxTime) * 100);
        const moodCls = pct < 30 ? "hot" : pct < 60 ? "warm" : "calm";
        const moodTxt = pct < 30 ? "Na już!" : pct < 60 ? "Pora zajrzeć" : "Spokojnie";
        const moodEl = card.querySelector(".scene-mood");
        if (moodEl && moodEl.textContent !== moodTxt) {
          moodEl.textContent = moodTxt;
          moodEl.className = `scene-mood ${moodCls}`;
        }
        const fillEl = card.querySelector(".scene-pace-fill");
        if (fillEl) {
          fillEl.style.width = `${pct}%`;
          fillEl.style.background = pct < 30 ? "#f87171" : pct < 60 ? "#fbbf24" : "#2dd4bf";
        }
        const assignInfo = assignedMap[t.id];
        if (assignInfo && assignInfo.mode === "work") {
          const noteEl = card.querySelector(".t-work-note");
          if (noteEl) noteEl.textContent = `${assignInfo.hero.name} działa na miejscu • ${Math.round(assignInfo.hero.workProgress * 100)}%`;
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // KOLIZJE Z POSTACIAMI, SEPARACJA, OBIEKTY, SCHODY I WINDA
  // --------------------------------------------------------------------------
  function detectCurrentRoom(x, z, floor) {
    const rid = W3D.getRoomAt(x, z, floor);
    return rid ? roomMap[rid] || null : null;
  }

  function hitsCharacterCollider(selfHero, nx, nz) {
    const minDist = 0.56;
    for (const other of state.heroes) {
      if (other.id === selfHero.id) continue;
      if (other.floor !== selfHero.floor) continue;
      if (Math.hypot(other.x3d - nx, other.z3d - nz) < minDist) {
        return true;
      }
    }
    for (const npc of W3D.getNPCs()) {
      const npcFloor = Math.round(npc.y / FLOOR_H);
      if (npcFloor !== selfHero.floor) continue;
      const dx = npc.curX - nx;
      const dz = npc.curZ - nz;
      const d = Math.hypot(dx, dz);
      if (npc.isCorridorWalker) {
        if (d < 0.42) return true;
        continue;
      }
      if (d < 0.48) {
        return true;
      }
    }
    return false;
  }

  // Zależność separacji postaci + płynne omijanie (siedzącego bohatera NIE wolno wypychać z krzesła!)
  function resolveCharacterSeparation() {
    if (state._coffeeSavedPos) return;
    const minSep = 0.88;
    for (let i = 0; i < state.heroes.length; i++) {
      const a = state.heroes[i];
      if (a.aiPhase === "working" || a.aiPhase === "riding_elev" || a.isSitting || a.fallTimer > 0) continue;
      for (let j = i + 1; j < state.heroes.length; j++) {
        const b = state.heroes[j];
        if (b.aiPhase === "working" || b.aiPhase === "riding_elev" || b.isSitting || b.fallTimer > 0) continue;
        if (a.floor !== b.floor) continue;
        const dx = a.x3d - b.x3d;
        const dz = a.z3d - b.z3d;
        const d = Math.hypot(dx, dz);
        if (d < minSep) {
          const nx = d > 0.01 ? dx / d : 1;
          const nz = d > 0.01 ? dz / d : 0;
          // Styczna (reguła prawej ręki) pozwala płynnie się minąć zamiast odpychać czołowo!
          const tx = -nz;
          const tz = nx;
          const push = (minSep - d) * 0.6;
          const pax = (nx * 0.72 + tx * 0.58) * push;
          const paz = (nz * 0.72 + tz * 0.58) * push;
          if (canStandAt(a.x3d + pax, a.z3d + paz, a, true)) {
            a.x3d += pax;
            a.z3d += paz;
          } else if (canStandAt(a.x3d + nx * push, a.z3d + nz * push, a, true)) {
            a.x3d += nx * push;
            a.z3d += nz * push;
          }
          if (canStandAt(b.x3d - pax, b.z3d - paz, b, true)) {
            b.x3d -= pax;
            b.z3d -= paz;
          } else if (canStandAt(b.x3d - nx * push, b.z3d - nz * push, b, true)) {
            b.x3d -= nx * push;
            b.z3d -= nz * push;
          }
          // Dwukierunkowe potrącenie, gdy AI wpada na stojącego gracza lub gracz przepycha AI bohatera
          if (d < 0.78) {
            if (a.id === state.selectedHeroId && !a.isMoving && b.isMoving) {
              if (W3D.triggerPlayerBumped) W3D.triggerPlayerBumped(b.x3d, b.z3d, null);
              b.bumpMax = 0.68; b.bumpBrushTimer = 0.68; b.bumpSideSign = 1;
            } else if (b.id === state.selectedHeroId && !b.isMoving && a.isMoving) {
              if (W3D.triggerPlayerBumped) W3D.triggerPlayerBumped(a.x3d, a.z3d, null);
              a.bumpMax = 0.68; a.bumpBrushTimer = 0.68; a.bumpSideSign = -1;
            } else if (a.id === state.selectedHeroId && a.isMoving) {
              b.shoveMax = 0.80; b.shovedTimer = Math.max(b.shovedTimer || 0, 0.80); b.shoveSideSign = 1;
              b.facePlayerTimer = 1.6;
              if (W3D.triggerPlayerShove) W3D.triggerPlayerShove({ curX: b.x3d, curZ: b.z3d, isCorridorWalker: false }, -nx, -nz);
            } else if (b.id === state.selectedHeroId && b.isMoving) {
              a.shoveMax = 0.80; a.shovedTimer = Math.max(a.shovedTimer || 0, 0.80); a.shoveSideSign = -1;
              a.facePlayerTimer = 1.6;
              if (W3D.triggerPlayerShove) W3D.triggerPlayerShove({ curX: a.x3d, curZ: a.z3d, isCorridorWalker: false }, nx, nz);
            }
          }
        }
      }
      for (const npc of W3D.getNPCs()) {
        if (Math.round(npc.y / FLOOR_H) !== a.floor) continue;
        const dx = a.x3d - npc.curX;
        const dz = a.z3d - npc.curZ;
        const d = Math.hypot(dx, dz);
        const separation = npc.isCorridorWalker ? 0.46 : 0.80;
        if (d < separation) {
          const nx = d > 0.01 ? dx / d : 0;
          const nz = d > 0.01 ? dz / d : -1;
          const push = separation - d;
          if (canStandAt(a.x3d + nx * push, a.z3d + nz * push, a, true)) {
            a.x3d += nx * push;
            a.z3d += nz * push;
          }
        }
      }
    }
  }

  function canStandAt(nx, nz, h, ignoreCharCheck = false) {
    const onMainFloor = h.activeFlightBase === null && h.halfFloor === null && Math.abs(h.y3d - h.floor * FLOOR_H) < 0.7;
    if (!ignoreCharCheck && onMainFloor && hitsCharacterCollider(h, nx, nz)) return false;
    return W3D.canStandAt(nx, nz, h, state);
  }

  function updateStairHeight(h) {
    W3D.updateStairHeight(h);
  }

  function insideCab(h, el, ez) {
    return Math.abs(h.y3d - el.floor * FLOOR_H) < 0.1 &&
      W3D.inCabBounds(h.x3d, h.z3d, ez);
  }

  function startElevatorRide(h, newFloor) {
    if (!isFloorAccessible(newFloor)) {
      SFX.cardBeep(false);
      showAccessToast(`⛔ Piętro ${newFloor}: Obca firma! Brak dostępu.`, true);
      return;
    }
    const el = state.elevators[state.activeElevatorIdx] || state.elevators[0];
    const ez = W3D.getElevatorsMeta()[state.activeElevatorIdx || 0].zCenter;
    if (!insideCab(h, el, ez)) {
      showAccessToast("Wejdź całkowicie do kabiny.", true);
      return;
    }
    if (newFloor === h.floor) return;
    if (el.ridePhase !== "idle") {
      showAccessToast("🛗 Winda właśnie obsługuje kurs — chwilkę!", true);
      return;
    }

    SFX.cardBeep(true);
    cancelHeroElevatorRequests(h.id);
    state.elevPanelDismissedIdx = state.activeElevatorIdx;
    elevatorPanel.classList.add("hidden");
    el.targetFloor = newFloor;
    el.ridingHeroId = h.id;
    el.stage = "deliver";
    el.doorsClosed = true;
    el.ridePhase = "closing";
    el.rideTimer = 1.15;
  }

  function callElevatorToFloor(evIdx, targetFloor) {
    if (!isFloorAccessible(targetFloor)) return;
    const el = state.elevators[evIdx];
    const activeHero = state.heroes.find((x) => x.id === state.selectedHeroId);
    if (!el || !activeHero) return;
    if (el.ridePhase === "idle" && Math.round(el.floor) === targetFloor && el.queue.length === 0) {
      el.doorsClosed = false;
      return;
    }
    if (el.queue.some((q) => q.isPlayerCall && q.fromFloor === targetFloor)) return;
    SFX.click();
    el.queue.push({ heroId: activeHero.id, fromFloor: targetFloor, toFloor: targetFloor, isPlayerCall: true });
    const pos = el.queue.length;
    addLog(`🛗 Przywołano ${evIdx === 0 ? "A" : "B"} na ${targetFloor === 0 ? "Parter" : "P" + targetFloor} (kolejka #${pos}).`, "info");
  }

  function callBestElevatorToFloor(targetFloor) {
    if (!isFloorAccessible(targetFloor)) return -1;
    // Jeśli jakaś winda już stoi wolna dokładnie na tym piętrze — tylko otwórz jej drzwi!
    const hereFree = state.elevators.findIndex((el) => el.ridePhase === "idle" && Math.round(el.floor) === targetFloor);
    if (hereFree !== -1) {
      state.elevators[hereFree].doorsClosed = false;
      SFX.elevatorDing();
      addLog(`🛗 Kabina ${hereFree === 0 ? "A" : "B"} czeka już na tym piętrze — drzwi otwarte.`, "info");
      return hereFree;
    }
    // Jeśli już jest wezwanie na to piętro w którejkolwiek windzie — nie duplikujemy
    const existing = state.elevators.findIndex((el) => el.queue.some((q) => q.isPlayerCall && q.fromFloor === targetFloor) || (el.stage === "pickup" && el.targetFloor === targetFloor));
    if (existing !== -1) return existing;
    const ranked = state.elevators.map((el, idx) => {
      const busyCost = el.ridePhase === "idle" ? 0 : 2.5;
      const qCost = el.queue.length * 4;
      const dist = Math.abs(el.floor - targetFloor);
      return { idx, score: busyCost + qCost + dist };
    }).sort((a, b) => a.score - b.score);
    callElevatorToFloor(ranked[0].idx, targetFloor);
    return ranked[0].idx;
  }

  function getElevatorCallCandidate(h) {
    if (!isFloorAccessible(h.floor)) return null;
    const elevMeta = W3D.getElevatorsMeta();
    // Przywoływanie działa WYŁĄCZNIE przez fizyczny przycisk ścienny między szybami (NIE drzwi windy!)
    if (h.x3d < -1.68 || h.x3d > -0.18 || Math.abs(h.z3d) >= 0.92) return null;
    const pPos = W3D.getElevCallPanelPos ? W3D.getElevCallPanelPos(h.floor) : { x: -1.472, y: h.floor * FLOOR_H + 1.24, z: 0.0 };
    if (W3D.getLookDot && W3D.getLookDot(h, pPos.x, pPos.y, pPos.z) < 0.62) return null;
    const anyHere = state.elevators.findIndex((el) => el.ridePhase === "idle" && Math.round(el.floor) === h.floor && el.queue.length === 0);
    if (anyHere !== -1) return null;
    const waitingIdx = state.elevators.findIndex((el) => el.queue.some((q) => q.isPlayerCall && q.fromFloor === h.floor) || (el.stage === "pickup" && el.targetFloor === h.floor));
    if (waitingIdx !== -1) {
      return { idx: waitingIdx, isWallPanel: true, name: elevMeta[waitingIdx].name, el: state.elevators[waitingIdx], qPos: 0 };
    }
    return { idx: -1, isWallPanel: true, name: "dowolna", el: null, qPos: -1 };
  }

  function actionBusy(h) {
    return h?.interactAnim?.timer > 0 || h?.fallTimer > 0 || h?.pendingSitTimer > 0;
  }

  function getActiveEAction(h) {
    if (state.storyMode && getActiveMainQuest()?.id === "p01" && !h.isSitting &&
        isActiveHeroAtQuestRoom(getActiveMainQuest())) return null;
    if (actionBusy(h)) return null;
    if (h.aiPhase === "working" || h.aiPhase === "entering_elev" || h.aiPhase === "exiting_elev") return null;
    if (h.isSitting) return { type: "stand_up" };
    const elevMeta = W3D.getElevatorsMeta();
    const insideEvIdx = elevMeta.findIndex((ev) => h.x3d >= -4.65 && h.x3d <= -1.75 && Math.abs(h.z3d - ev.zCenter) < 1.55);
    if (insideEvIdx !== -1) {
      if (W3D.getAimedElevatorButton) {
        const aimed = W3D.getAimedElevatorButton(h, insideEvIdx, state.elevators[insideEvIdx]);
        if (aimed) return { type: "elev_cab_btn", evIdx: insideEvIdx, fl: aimed.fl, accessible: aimed.accessible };
      }
      return null;
    }
    const call = getElevatorCallCandidate(h);
    if (call) return { type: "elev_call", call };
    const curRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    const hasFixableTicket = curRoom && state.tickets.some((t) => t.roomId === curRoom.id && t.best.includes(h.id));
    const doorMaxDist = hasFixableTicket ? 1.15 : 1.28;
    const door = W3D.getNearestDoor(h, doorMaxDist);
    if (door) return { type: "door", door };
    const intHit = W3D.getNearestInteractive ? W3D.getNearestInteractive(h, hasFixableTicket ? 1.45 : 2.15) : null;
    const seat = W3D.getNearestSeat ? W3D.getNearestSeat(h, 1.90) : null;
    if (seat && !hasFixableTicket && (!intHit || (seat.dot !== undefined && seat.dot > intHit.dot + 0.02))) {
      return { type: "sit", seat };
    }
    if (intHit && (!hasFixableTicket || intHit.dot > 0.45)) {
      return { type: "interact", item: intHit };
    }
    if (seat && !hasFixableTicket) return { type: "sit", seat };
    if (hasFixableTicket) return { type: "fix" };
    return null;
  }

  function handleDoorOrElevatorCall(h) {
    if (actionBusy(h)) return true;
    const act = getActiveEAction(h);
    if (!act || act.type === "fix") return false;
    if (act.type === "stand_up") {
      standHeroUp(h);
      return true;
    }
    if (act.type === "sit") {
      sitHeroOnChair(h, act.seat, null);
      return true;
    }
    if (act.type === "elev_cab_btn") {
      state.activeElevatorIdx = act.evIdx;
      h.interactAnim = { type: "press_btn", timer: 0.45, maxTimer: 0.45 };
      if (W3D.pressElevatorButton) W3D.pressElevatorButton(act.evIdx, act.fl);
      startElevatorRide(h, act.fl);
      return true;
    }
    if (act.type === "elev_call") {
      h.interactAnim = { type: "press_btn", timer: 0.55, maxTimer: 0.55 };
      if (act.call.isWallPanel && act.call.qPos === -1) callBestElevatorToFloor(h.floor);
      return true;
    }
    if (act.type === "interact" && window.WorldInteract) {
      // Zero wymuszonego kręcenia kamerą / przestawiania gracza — akcja działa swobodnie z wygodnej odległości!
      if (act.item.toiletSeat) {
        const stall = act.item.obj;
        const seat = {x:stall.x, z:stall.z-0.18, rotY:0, standX:stall.x, standZ:stall.z+0.38, stallId:stall.id};
        if (!stall.occupant && sitHeroOnChair(h, seat)) {
          stall.occupant = h.id;
          stall.open = false;
          stall.dirtyTimer = 2;
        }
        return true;
      }
      window.WorldInteract.trigger(act.item.obj, h, {
        binIndex: act.item.binIndex, addLog, SFX, state,
        showSpeech: (hid, txt) => W3D.showSpeech3D(hid, txt)
      });
      return true;
    }
    const res = W3D.toggleDoor(act.door.id, h);
    if (res.locked) {
      h.interactAnim = { type: "door_locked", timer: 0.65, maxTimer: 0.65 };
      SFX.cardBeep(false);
      showAccessToast("🔒 Drzwi zamknięte (brak dostępu)!", true);
    } else if (res.ok) {
      h.interactAnim = { type: res.isOpen ? "door_open" : "door_close", timer: 0.88, maxTimer: 0.88 };
      SFX.click();
    }
    return true;
  }

  function updateElevatorSystem(dt) {
    if (state._coffeeSavedPos) return;
    const elevMeta = W3D.getElevatorsMeta();
    state.elevators.forEach((el, idx) => {
      const ez = elevMeta[idx].zCenter;
      const rider = state.heroes.find((x) => x.id === el.ridingHeroId);
      if (rider?.fallTimer > 0 && (el.ridePhase === "boarding" || el.ridePhase === "alighting")) return;

      if (el.ridePhase === "idle") {
        el.passengerIds = [];
        // Usuń przeterminowane zgłoszenia z przodu kolejki FIFO
        while (el.queue.length > 0) {
          const req = el.queue[0];
          if (req.isPlayerCall) break;
          const h = state.heroes.find((x) => x.id === req.heroId);
          if (!h || (h.aiPhase !== "waiting_elev" && h.aiPhase !== "walking" && h.aiPhase !== "entering_elev")) {
            el.queue.shift();
          } else {
            break;
          }
        }
        if (el.queue.length === 0) return;

        const req = el.queue[0];
        const curFl = Math.round(el.floor);

        if (req.isPlayerCall) {
          if (curFl === req.fromFloor) {
            el.doorsClosed = false;
            el.ridePhase = "opening";
            el.rideTimer = 1.15;
            el.stage = "pickup";
            SFX.elevatorDing();
          } else {
            el.targetFloor = req.fromFloor;
            el.ridingHeroId = null;
            el.stage = "pickup";
            el.doorsClosed = true;
            el.ridePhase = "closing";
            el.rideTimer = 1.1;
          }
          return;
        }

        const hero = state.heroes.find((x) => x.id === req.heroId);
        if (curFl !== req.fromFloor) {
          // Jedź po pierwszego czekającego w kolejce!
          el.targetFloor = req.fromFloor;
          el.ridingHeroId = null;
          el.stage = "pickup";
          el.doorsClosed = true;
          el.ridePhase = "closing";
          el.rideTimer = 1.1;
        } else if (hero && hero.aiPhase === "waiting_elev") {
          // Najpierw otwórz drzwi kabiny i poczekaj aż naprawdę się otworzą zanim AI ruszy!
          el.doorsClosed = false;
          el.ridingHeroId = hero.id;
          el.stage = "pickup";
          el.ridePhase = "opening_pickup";
          el.rideTimer = 1.25;
          SFX.elevatorDing();
        }
        return;
      }

      if (el.ridePhase === "opening_pickup") {
        el.rideTimer -= dt;
        const openAmt = W3D.getElevatorDoorOpenAmt ? W3D.getElevatorDoorOpenAmt(idx) : 1;
        if (el.rideTimer <= 0 || openAmt > 0.72) {
          if (rider && rider.aiPhase === "waiting_elev") {
            rider.aiPhase = "entering_elev";
            el.ridePhase = "boarding";
            el.rideTimer = 5.0; // timeout awaryjny
          } else {
            el.ridePhase = "idle";
            el.ridingHeroId = null;
          }
        }
      } else if (el.ridePhase === "boarding") {
        el.rideTimer -= dt;
        const req = el.queue[0];
        if (!rider || rider.aiPhase !== "entering_elev" || el.rideTimer <= 0) {
          if (rider && rider.aiPhase === "entering_elev") {
            rider.assignedElevIdx = null;
            rider.isMoving = false;
            rider.aiPhase = (rider.waypoints && rider.waypoints.length > 0) ? "walking" : "idle";
          }
          if (req && !req.isPlayerCall && req.heroId === el.ridingHeroId) el.queue.shift();
          el.stage = "idle";
          el.ridePhase = "idle";
          el.ridingHeroId = null;
          return;
        }
        // Płynne fizyczne wejście bohatera AI do kabiny windy (ZERO teleportacji!)
        const arrived = moveTowards3D(rider, -2.95, ez, 1.75, dt);
        if (insideCab(rider, el, ez) && (arrived || rider.x3d <= -2.65)) {
          rider.isMoving = false;
          rider.rotY = Math.PI / 2;
          rider.aiPhase = "riding_elev";
          el.targetFloor = req && !req.isPlayerCall ? req.toFloor : el.floor;
          el.stage = "deliver";
          el.doorsClosed = true;
          el.ridePhase = "closing";
          el.rideTimer = 1.15;
        }
      } else if (el.ridePhase === "closing") {
        const thresholdBlocked = state.heroes.some(h => Math.abs(h.y3d - el.floor * FLOOR_H) < 0.1 &&
          h.x3d > -1.92 && h.x3d < -1.24 && Math.abs(h.z3d - ez) < 0.85);
        if (thresholdBlocked) {
          el.doorsClosed = false;
          el.rideTimer = 1.15;
          return;
        }
        if (rider && !insideCab(rider, el, ez)) {
          el.doorsClosed = false;
          el.stage = el.ridePhase = "idle";
          el.ridingHeroId = null;
          if (rider.aiPhase === "riding_elev") rider.aiPhase = "waiting_elev";
          return;
        }
        el.doorsClosed = true;
        el.passengerIds = state.heroes.filter(h => insideCab(h, el, ez)).map(h => h.id);
        el.rideTimer -= dt;
        if (el.rideTimer <= 0 && W3D.getElevatorDoorOpenAmt(idx) < 0.02) el.ridePhase = "moving";
      } else if (el.ridePhase === "moving") {
        const diff = el.targetFloor - el.floor;
        const absD = Math.abs(diff);
        // Realistyczna, spokojna prędkość windy z miękkim hamowaniem przy końcu!
        const speedFl = Math.max(0.26, Math.min(0.54, absD * 1.15));
        el.floor += Math.sign(diff) * Math.min(absD, dt * speedFl);
        for (const passenger of state.heroes) {
          if ((el.passengerIds || []).includes(passenger.id)) {
            passenger.y3d = el.floor * FLOOR_H;
            passenger.floor = Math.round(el.floor);
          }
        }
        if (Math.abs(el.targetFloor - el.floor) < 0.015) {
          el.floor = el.targetFloor;
          for (const passenger of state.heroes) {
            if ((el.passengerIds || []).includes(passenger.id)) {
              passenger.floor = el.targetFloor;
              passenger.y3d = el.targetFloor * FLOOR_H;
            }
          }
          el.doorsClosed = false;
          el.ridePhase = "opening";
          el.rideTimer = 1.25;
          SFX.elevatorDing();
        }
      } else if (el.ridePhase === "opening") {
        el.rideTimer -= dt;
        if (el.rideTimer <= 0) {
          if (el.stage === "pickup") {
            const req = el.queue[0];
            if (req && req.isPlayerCall) {
              el.queue.shift();
              el.stage = "idle";
              el.ridePhase = "idle";
              el.ridingHeroId = null;
            } else {
              const waitH = req ? state.heroes.find((x) => x.id === req.heroId) : null;
              if (waitH && waitH.aiPhase === "waiting_elev") {
                el.ridingHeroId = waitH.id;
                waitH.aiPhase = "entering_elev";
                el.ridePhase = "boarding";
                el.rideTimer = 5.0;
              } else {
                el.stage = "idle";
                el.ridePhase = "idle";
                el.ridingHeroId = null;
              }
            }
          } else if (el.stage === "deliver") {
            if (rider && rider.aiPhase === "riding_elev") {
              // AI fizycznie wychodzi z otwartej kabiny (ZERO teleportacji!)
              rider.aiPhase = "exiting_elev";
              el.ridePhase = "alighting";
              el.rideTimer = 5.0;
            } else {
              if (el.queue.length > 0 && el.ridingHeroId && el.queue[0].heroId === el.ridingHeroId && !el.queue[0].isPlayerCall) {
                el.queue.shift();
              }
              el.stage = "idle";
              el.ridePhase = "idle";
              el.ridingHeroId = null;
            }
          } else {
            el.stage = "idle";
            el.ridePhase = "idle";
            el.ridingHeroId = null;
          }
        }
      } else if (el.ridePhase === "alighting") {
        el.rideTimer -= dt;
        if (!rider || rider.aiPhase !== "exiting_elev" || el.rideTimer <= 0) {
          if (rider && rider.aiPhase === "exiting_elev") {
            rider.assignedElevIdx = null;
            rider.aiPhase = (rider.waypoints && rider.waypoints.length > 0) ? "walking" : "idle";
          }
          if (el.queue.length > 0 && el.queue[0].heroId === el.ridingHeroId && !el.queue[0].isPlayerCall) el.queue.shift();
          el.stage = "idle";
          el.ridePhase = "idle";
          el.ridingHeroId = null;
          return;
        }
        const out = moveTowards3D(rider, -0.25, ez, 1.75, dt);
        if (out || rider.x3d >= -0.6) {
          rider.assignedElevIdx = null;
          rider.aiPhase = (rider.waypoints && rider.waypoints.length > 0) ? "walking" : "idle";
          if (el.queue.length > 0 && el.queue[0].heroId === rider.id && !el.queue[0].isPlayerCall) {
            el.queue.shift();
          }
          el.stage = "idle";
          el.ridePhase = "idle";
          el.ridingHeroId = null;
        }
      }
    });
  }

  function updateActiveHeroManual(h, dt) {
    let moveFwd = 0;
    let moveRight = 0;
    if (keysPressed.has("KeyW") || keysPressed.has("ArrowUp")) moveFwd += 1;
    if (keysPressed.has("KeyS") || keysPressed.has("ArrowDown")) moveFwd -= 1;
    if (keysPressed.has("KeyD") || keysPressed.has("ArrowRight")) moveRight += 1;
    if (keysPressed.has("KeyA") || keysPressed.has("ArrowLeft")) moveRight -= 1;

    if (moveFwd !== 0 || moveRight !== 0) {
      if (h.isSitting) standHeroUp(h);
      if (h.isSmoking) {
        h.isSmoking = false;
        h.smokeTimer = 0;
        swagOverlay.classList.add("hidden");
      }

      if (h.aiPhase !== "riding_elev") {
        h.aiPhase = "idle";
        h.targetRoomId = null;
        h.workingTicketId = null;
        h.workProgress = 0;
        state.activeChallenge = null;
      }
      h.isMoving = true;

      const yaw = W3D.getCameraYaw();
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      let vx = fwdX * moveFwd + rightX * moveRight;
      let vz = fwdZ * moveFwd + rightZ * moveRight;
      const len = Math.hypot(vx, vz) || 1;
      vx /= len;
      vz /= len;

      const smokeMult = h.smokeEffectTimer > 0 ? h.smokeSpeedMult : 1.0;
      const boxMult = h.busyTimer > 0 ? 0.68 : 1.0;
      const speed = (2.9 + h.stats.speed * 0.015) * (h.buffTimer > 0 ? 1.35 : 1.0) * smokeMult * boxMult;
      const nx = h.x3d + vx * speed * dt;
      const nz = h.z3d + vz * speed * dt;

      if (canStandAt(nx, h.z3d, h)) h.x3d = nx;
      if (canStandAt(h.x3d, nz, h)) h.z3d = nz;
      // Jeśli jedzie windą — trzymaj wysokość podłogi dokładnie z kabiną!
      const ridingEl = state.elevators.find(el => el.ridePhase === "moving" && el.passengerIds.includes(h.id));
      if (ridingEl) {
        h.y3d = ridingEl.floor * FLOOR_H;
        h.floor = Math.round(ridingEl.floor);
      } else {
        updateStairHeight(h);
      }
      h.rotY = Math.atan2(vx, vz);

      const curRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
      h.roomId = curRoom ? curRoom.id : null;
    } else {
      h.isMoving = false;
    }

    // Zbieranie znajdziek na korytarzach!
    W3D.getCollectibles().forEach((c) => {
      if (!c.collected && c.floor === h.floor && Math.hypot(c.x - h.x3d, c.z - h.z3d) < 1.35) {
        c.collected = true;
        SFX.success();
        if (c.type === "budget") state.budget += 15;
        if (c.type === "audit") state.auditScore = Math.min(100, state.auditScore + 6);
        if (c.type === "stress") state.directorStress = Math.max(0, state.directorStress - 6);
        addLog(`✨ ${h.name} zebrał znajdźkę: ${c.label}!`, "good");
      }
    });

    updateInteractionUI(h);
  }

  function drinkCoffee() {
    const h = state.heroes.find((x) => x.id === state.selectedHeroId);
    if (!h || actionBusy(h) || !state.running || state.paused || state.dialogueOpen || MG.active || state.bookOpen || h.floor !== 5 ||
        Math.hypot(h.x3d - W3D.COFFEE_POS.x, h.z3d - W3D.COFFEE_POS.z) >= 1.38) return;
    const machine = WorldInteract.getAll().find(o => o.id === "base501");
    if (!WorldInteract.trigger(machine, h, { state, SFX, addLog }).pickup) return;
    state.coffeeCooldown = 25;
    h.energy = Math.min(100, h.energy + 35);
    h.buffTimer = 20;
    if (W3D.startPointApproach) W3D.startPointApproach(h, W3D.COFFEE_POS.x, 5 * W3D.FLOOR_H + 1.08, W3D.COFFEE_POS.z, 0.78);
    h.interactAnim = { type: "drink_coffee", timer: 2.65, maxTimer: 2.65 };
    SFX.success();
    addLog(`☕ ${h.name} wypił Espresso z ekspresu w Bazie IT (+35% Energii, Szybkość x1.4)!`, "good");
  }

  const dialogueBags = {};
  const dialogueLast = {};
  function pickFresh(key, arr) {
    if (!arr || arr.length === 0) return "...";
    if (arr.length === 1) return arr[0];
    if (!dialogueBags[key] || dialogueBags[key].length === 0) {
      const pool = arr.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      if (dialogueLast[key] && pool[0] === dialogueLast[key]) {
        [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
      }
      dialogueBags[key] = pool;
    }
    const line = dialogueBags[key].shift();
    dialogueLast[key] = line;
    return line;
  }

  function getHeroContextLine(target) {
    const id = target.id;
    const elName = target.assignedElevIdx === 1 ? "Windę B" : "Windę A";

    if (target.afk) {
      if (id === "mirek") {
        return pickFresh("mirek_afk", [
          "Już zamykam Tindera, bez nerwów — miłość poczeka!",
          "Dobra, dobra, kończę swipowanie w prawo!",
          "Ech, akurat wpadł fajny match pod tęczową flagą!",
          "Złapałeś mnie na pauzie społecznej, już wracam!",
          "Spokojnie, profil już zminimalizowany — otwieram AD!",
          "To nie lenistwo, to networking prywatny!",
          "Okej, koniec czatu — prawa pracownika to też obowiązki!",
          "Miał super opis o ekologii i rowerach, szkoda!",
          "No już, już — serce w prawo, myszka do Active Directory!",
          "Znowu szefostwo zagląda na ekran? Klasyka!",
          "Każdy potrzebuje chwili na romantyczny restart!"
        ]);
      }
      return pickFresh(`${id}_afk`, [
        "Już wracam do roboty, bez nerwów!",
        "Tylko chwilę zerknąłem w telefon, już działam!",
        "Dobra, obudzony — daj temat!",
        "Oj, zamyśliłem się na moment, już lecę!"
      ]);
    }

    if (target.busyTimer > 0) {
      const sec = Math.ceil(target.busyTimer);
      return pickFresh(`${id}_busy`, [
        `Zajęty! ${target.busyReason} (${sec}s).`,
        `Ręce pełne — ${target.busyReason} (${sec}s).`,
        `Nie pogadamy teraz, ${target.busyReason} (${sec}s)!`,
        `Kinga mnie wrobiła (${sec}s), zaraz będę wolny!`
      ]);
    }

    if (target.isSmoking) {
      if (id === "mirek") {
        return pickFresh("mirek_smoke", [
          "Na fajce — równość i 35h tydzień pracy!",
          "Kapitalizm ciśnie, przerwa należy się każdemu!",
          "Przerwa na fajkę i prawa pracownika!",
          "Solidarność, miłość i dobra fajka na dworze!",
          "Mój związek zawodowy w 100% popiera tę przerwę.",
          "Na świecie klimat płonie, ja tylko papierosa!",
          "Przerwa dla zdrowia psychicznego i godności pracy!",
          "Zero wstydu, pełna duma i szybki dymek!",
          "Po tej fajce odblokuję konta wszystkim równo!",
          "Korpo-tempo nie ze mną, daj mi 4 sekundy!",
          "Miłość ponad zysk, fajka ponad deadline!",
          "Oddycham powietrzem wolności i nikotyny!",
          "Gdybym był w zarządzie, tu byłaby kanapa i rośliny!",
          "Tęczowa czapka grzeje, fajka odstresowuje!",
          "To przerwa na refleksję nad redystrybucją ticketów!",
          "Nie mów Danielowi, ale w Palarni najlepsze pomysły!",
          "Wolę sojowe cappuccino, ale na mrozie dymek też ratuje!",
          "Protestuję tu przeciwko nadgodzinom bez sernika!",
          "Równe przerwy dla każdego, kto resetuje hasła w AD!",
          "Zaraz gaszę i lecę — demokracja w dziale IT!"
        ]);
      }
      return pickFresh(`${id}_smoke`, [
        "Chwilę odpoczywam na zewnątrz.",
        "Szybki reset przed budynkiem i wracam!",
        "Łapię świeże powietrze, zaraz idę na górę."
      ]);
    }

    if (target.aiPhase === "waiting_elev") {
      const el = state.elevators[target.assignedElevIdx || 0];
      const pos = el ? Math.max(1, el.queue.findIndex((q) => q.heroId === target.id) + 1) : 1;
      const dest = target.targetRoomId && roomMap[target.targetRoomId] ? roomMap[target.targetRoomId].short : "górę";
      const lines = [
        `Czekam na ${elName} (#${pos}), lecę do: ${dest}!`,
        `Stoję w kolejce (#${pos}) do ${elName} -> ${dest}.`,
        `No gdzie ta winda?! (#${pos}) Czekają w ${dest}!`,
        `${elName} gdzieś się wlecze... kierunek ${dest}!`,
        `Jak nie przyjedzie ${elName}, to idę do ${dest} pieszo!`,
        `Wciskam guzik ${elName} (#${pos}) i nic, lecę do ${dest}!`,
        `W kolejce #${pos} — oby ${dest} jeszcze stało!`,
        `Ktoś trzyma ${elName}? Czekam (#${pos}) na kurs do ${dest}!`,
        `Chwila postoju przy windzie (#${pos}) -> cel: ${dest}!`
      ];
      if (id === "mirek") {
        lines.push(
          `Równy dostęp do ${elName} dla wszystkich (#${pos})!`,
          `W kolejce (#${pos}) jak po sojowe latte — cel: ${dest}!`
        );
      }
      return pickFresh(`${id}_wait`, lines);
    }

    if (target.aiPhase === "riding_elev") {
      const dest = target.targetRoomId && roomMap[target.targetRoomId] ? roomMap[target.targetRoomId].short : "piętro";
      return pickFresh(`${id}_ride`, [
        `Jadę windą — kierunek ${dest}!`,
        `Prawie na miejscu, wysiadam i biegnę do ${dest}!`,
        `Winda leci, zaraz ogarniam ${dest}!`,
        `Chwila w windzie i wchodzę do ${dest}.`
      ]);
    }

    if (target.aiPhase === "walking") {
      const dest = target.targetRoomId && roomMap[target.targetRoomId] ? roomMap[target.targetRoomId].short : "zadania";
      if (id === "mirek" && target.targetRoomId === "f0_palarnia") {
        return pickFresh("mirek_to_smoke", [
          "Idę na fajkę — walka z systemem męczy!",
          "Schodzę do Palarni, trzeba zresetować energię!",
          "Pora na manifestacyjny spacer przed budynek!",
          "Nawet aktywista AD potrzebuje dymka na dworze!",
          "Idę na dół pogadać o równości i życiu!",
          "Fajka to moje prawo człowieka, zaraz wracam!"
        ]);
      }
      const walkLines = [
        `Jestem zajęty! Idę do: ${dest}!`,
        `Nie zatrzymuj, biegnę do ${dest}!`,
        `Pilne zgłoszenie w ${dest} — pogadamy później!`,
        `W drodze do ${dest}, oby nic więcej nie padło!`,
        `Szybkim krokiem na ${dest}, gasić pożar!`,
        `Akurat idę ogarniać ${dest}!`,
        `Ledwo żyję, a już lecę do ${dest}!`,
        `Kierunek ${dest} — bez odbioru na minutkę!`,
        `Trzymaj kciuki, wchodzę ratować ${dest}!`,
        `Kolejny sprint w stronę ${dest}!`,
        `Zaraz w ${dest} zrobię porządek!`
      ];
      if (id === "mirek") {
        walkLines.push(
          `Solidarnie ruszam do ${dest}, potem kawa!`,
          `Niosę równość i reset haseł do ${dest}!`
        );
      } else if (id === "jacek") {
        walkLines.push(`Biegnę do ${dest} — kondycja z roweru działa!`);
      } else if (id === "maciek2") {
        walkLines.push(`Już lecę do ${dest}, mam nadzieję że to kabel!`);
      }
      return pickFresh(`${id}_walk`, walkLines);
    }

    if (target.aiPhase === "working") {
      const tk = state.tickets.find((x) => x.id === target.workingTicketId);
      const rm = tk && roomMap[tk.roomId] ? roomMap[tk.roomId].short : "pokoju";
      const pct = Math.round(target.workProgress * 100);
      return pickFresh(`${id}_work`, [
        `Zajęty w ${rm} — ${pct}% gotowe!`,
        `Nie przeszkadzaj, siedzę w ${rm} (${pct}%)!`,
        `Grzebię przy temacie w ${rm}, już ${pct}%!`,
        `Prawie koniec w ${rm} (${pct}%), trzymaj kciuki!`,
        `Logi w ${rm} lecą, stan: ${pct}%!`,
        `Jeszcze chwilka w ${rm} — pasek na ${pct}%!`,
        `Skupienie 100% w ${rm}, robota na ${pct}%!`,
        `Tu naprawdę był bałagan w ${rm}... (${pct}%)!`,
        `Nie dzwońcie teraz, kończę ${rm} (${pct}%)!`
      ]);
    }

    // Stan bezczynny (idle) — ogromna pula unikalnych tekstów!
    const idleLines = {
      maciek: [
        "Chilluję na razie, w razie czego mam USB!",
        "Chwilowy luz — daj znać, jak coś wybuchnie.",
        "Sprawdziłem logi, wszystko żyje... chyba.",
        "Ciekawe, czy Canon znowu zatnie papier A0.",
        "Mam pendrive'a gotowego pod każdą akcję!",
        "Chwila spokoju, aż podejrzanie cicho w MZDW.",
        "Zastanawiam się, czy nie strzelić espresso w 501.",
        "Gdyby nie restarty, byłbym bezrobotny!",
        "MikroTik mruga na zielono — znaczy dobrze.",
        "Zobaczymy, kto zaraz zadzwoni z Rejonu.",
        "Windows 11 znowu coś aktualizuje w tle...",
        "Jak coś padnie, najpierw pytaj o listwę pod biurkiem!",
        "Kable w racku czekają na lepsze czasy.",
        "Gdyby każdy czytał komunikaty błędów, miałbym urlop.",
        "Spokój jak w piątek o 07:31 — zaraz się skończy!",
        "Mój autounattend.xml już się nudzi na pendrivie.",
        "Wczoraj naprawiłem 3 drukarki samą obecnością.",
        "Kto znowu wrzucił ikonę Chrome do kosza?",
        "TeamViewer gotowy, Rejon Ciechanów niech się boi!",
        "Oby dziś nikt nie otwierał Faktura_PILNE.pdf.exe!",
        "Chwila ciszy — idę mentalnie przygotować śrubokręt.",
        "Niby chilluję, a jednym okiem patrzę na Zabbixa!"
      ],
      mirek: [
        "Chilluję — miłość to miłość, zero stresu!",
        "Piję sojowe latte i walczę o 35h pracy!",
        "Smycz w tęczę gotowa, chilluję przed AD!",
        "Towarzyszu, dzielmy tickety sprawiedliwie!",
        "Prawa pracownika: chwila chillu się należy!",
        "Zero pośpiechu, solidarność ponad kapitalizm!",
        "Ciekawe czy w kuchni jest jeszcze mleko owsiane.",
        "Podobno progresywny reset hasła działa 2x szybciej!",
        "Słucham podcastu o równości i prawach lokatorów.",
        "W Active Directory każdy użytkownik jest równy!",
        "Dziś na Tinderze wyjątkowo ciekawe profile...",
        "Zróbmy sobie tęczowy motyw na kontrolerze domeny!",
        "Ekologia ważna — wyłączcie nieużywane monitory!",
        "Gdyby budżet działu szedł na ludzi, a nie kable...",
        "Pracujmy mądrze, nie jak w dziewiętnastowiecznej fabryce!",
        "Mój ideał biura: 4 dni pracy i dobra kawa!",
        "Płaca minimalna dla stażystów? Maciek 2 zasługuje na podwyżkę!",
        "Równość, tolerancja i zero zablokowanych kont w AD!",
        "Segreguję śmieci i grupy w AD z równą pasją!",
        "W sercu lewica, w ręku terminal, w duszy chill!",
        "Po pracy marsz równości albo Netflix pod kocem!",
        "Mamy tu inkluzywny helpdesk — każdy dostanie hasło!",
        "Ciekawostka: wegański sernik smakuje równie dobrze!",
        "Czasem marzę o spółdzielni IT na ul. Kolejowej.",
        "Nie ma złych użytkowników, są tylko źle opłacani!",
        "Tęczowy kubek daje +10 do cierpliwości na telefonie!",
        "Proszę bardzo, równość płac i równość uprawnień NTFS!",
        "Mój chłopak się śmieje, że częściej blokuję konta niż ludzi!"
      ],
      jacek: [
        "Chilluję i planuję trasę rowerową!",
        "Luzik — chyba zaraz wyciągnę ryż z kurczakiem.",
        "Dziś 40 km na szosie przed pracą!",
        "Klaster Proxmox śmiga aż miło popatrzeć.",
        "Winda? Wolę schody, dobrze wchodzi w nogi!",
        "Makro na dziś: białko, węgle i backup PBS.",
        "Zawsze lepiej wrzucić nową VM-kę niż łatać starą.",
        "Baterie w UPS-ie sprawdzone, mogę chwilę odetchnąć.",
        "Podgrzeję zaraz pudełko — trzymaj kciuki za alarm!",
        "Szlaki rowerowe na Mazowszu wyglądają dziś super.",
        "Szkoda, że w biurze nie ma stojaka na szosówkę.",
        "Jak coś w serwerowni zapiszczy, wołaj od razu!",
        "Sprawdziłem dyski ZFS — zero błędów, jest moc!",
        "Moja kolarska łydka ma większe RAM niż Node 1!",
        "W weekend setka na rowerze i regeneracja.",
        "Jutro do pudełek robię indyka z kaszą i brokułem!",
        "Kto znowu postawił kawę obok szafy rackowej?!",
        "W 520 Serwerowni ładnie chłodzi po podjeździe!",
        "Jak padnie node, to zrobię Live Migration w locie!",
        "Zrobiłem dziś 12 pięter schodami jako rozgrzewkę!",
        "Darmowa siłownia w Centrali — klatka po prawej!",
        "Niby chilluję, ale alerty Wazuh mam w głowie!"
      ],
      daniel: [
        "Chilluję, ale mam oko na pisma i Dyrektora.",
        "Na spokojnie, chwilowo bez pożarów.",
        "Jeszcze jeden wniosek i kupimy nowy switch!",
        "Dyrektor na razie spokojny — nie psujcie tego!",
        "Pieczątka rozgrzana, dawajcie dokumenty KRI.",
        "Biurokracja wymaga elegancji i chłodnej głowy.",
        "Trzeba zaplanować zakupy IT na przyszły kwartał.",
        "Gdyby nie moje notatki służbowe, audyt by nas zjadł.",
        "Chwila ciszy w centrali — piękny widok.",
        "Księgowość i Zamówienia dziś wyjątkowo cicho.",
        "Pilnujcie zgodności RODO, ja trzymam tarczę!",
        "Jak będzie kryzys w 105, wysyłajcie mnie pierwszego.",
        "Służbowy uśmiech nr 3 — idealny na rozmowę z IOD!",
        "Kiedyś napiszę książkę o pismach na 'wczoraj'.",
        "Ołówki zatemperowane, budżet pod kontrolą!",
        "Podobno z 105 słychać już czajnik — dobry znak.",
        "Zawsze lepiej podpisać notatkę dwa razy niż raz!",
        "Ktoś musi tu reprezentować powagę urzędu!",
        "Moja teczka z wnioskami waży więcej niż serwer!",
        "Dajcie mi 5 minut i załatwię zgodę na nową kawę!",
        "Kierownicza intuicja mówi: zaraz coś przyjdzie z Prawnego.",
        "Dyplomacja przede wszystkim — nigdy nie mów 'to pan kliknął'!"
      ],
      maciek2: [
        "Chilluję! Skoczyć po tonery albo do Kingi?",
        "Na razie luz, daj mi jakieś bzdurki do zrobienia!",
        "Nauczyłem się już, że to prawie zawsze kabel HDMI.",
        "Wziąłem zapas baterii AA do myszek na wszelki wypadek!",
        "Ciekawe, czy Kinga z 104 ma jakiś nowy cynk.",
        "Kabel wypadł? Myszkę zacięło? Jestem gotowy!",
        "Oby nie było znowu 4 pudeł papieru do noszenia...",
        "Fajna ekipa, choć wszyscy rzucają we mnie tonerami.",
        "Sprawdziłem: przycisk na listwie to 80% zgłoszeń!",
        "Już pamiętam drogę z 501 do 104 bez gubienia się!",
        "Kiedy dostanę własny kubek w Bazie IT?",
        "Jak ktoś zgubi ikonę Chrome, to jestem specjalistą!",
        "Mój rekord: wymiana baterii w myszce w 4 sekundy!",
        "Karteczka na sensorze myszki? Klasyk, też mam oko!",
        "Dobrze, że nie mam jeszcze uprawnień do Delete User!",
        "Wiem już po dźwięku, która drukarka wzywa pomocy!",
        "Chciałbym kiedyś zobaczyć wnętrze 520 bez strachu!",
        "Maciek mówi, że za rok przestanę nosić tonery...",
        "Kinga ma świetne historie o wszystkich wydziałach!",
        "Caps Lock przy wpisywaniu hasła — sprawdzam jako pierwszy!",
        "Szkoda, że za każdą odpiętą myszkę nie ma punktu budżetu!",
        "Jestem gotowy biegać po całym Budynku C!"
      ]
    };
    return pickFresh(`${id}_idle`, idleLines[id] || ["Chilluję chwilkę!"]);
  }

  function getNPCContextLine(npc) {
    const tk = state.tickets.find((x) => x.roomId === npc.roomId);
    const worker = tk ? state.heroes.find((x) => x.aiPhase === "working" && x.workingTicketId === tk.id) : null;
    if (tk) {
      if (worker) {
        return pickFresh(`npc_${npc.name}_wk`, [
          `Dobrze, że ${worker.name} już to ogarnia!`,
          `${worker.name} dzielnie walczy, trzymamy kciuki!`,
          `Super, ${worker.name} siedzi przy temacie!`,
          `Dajmy ${worker.name} spokojnie popracować.`
        ]);
      }
      const urgentMap = {
        "Dyrektor": [
          "Ratujcie! Zaraz mam naradę!",
          "Gdzie jest dział IT?! Goście już idą!",
          "Kierowniku, to nie może czekać!",
          "Ktoś musi to ogarnąć zanim wejdę na spotkanie!"
        ],
        "Geodeta Piotr": [
          "Ploter znowu zaciął mapę A0!",
          "Pomocy, papier wygląda jak harmonijka!",
          "Cała dokumentacja stoi przez ploter!",
          "AutoCAD albo ploter — zawsze coś przed terminem!"
        ],
        "Księgowa Ewa": [
          "Przelewy czekają, naprawcie to!",
          "Wypłaty zaraz się opóźnią, ratujcie!",
          "System stanął przed samą paczką przelewów!",
          "Panie Maćku, nic nie działa a deadline za chwilę!"
        ],
        "Audytor IOD": [
          "Protokół KRI sam się nie podpisze!",
          "Proszę o pilne wyjaśnienie tego incydentu!",
          "Zapisuję opóźnienie w uwagach pokontrolnych!",
          "Zgodność z procedurą jest teraz zagrożona!"
        ]
      };
      return pickFresh(`npc_${npc.name}_tk`, urgentMap[npc.name] || [
        "Czekamy na IT — zgłoszenie jeszcze wisi!",
        "Kiedy ktoś od was zajrzy do tego problemu?",
        "Mamy tu awarię, wyślijcie kogoś proszę!",
        "Zgłoszenie już wysłane, bardzo się spieszy!"
      ]);
    }

    if (npc.name === "Ochrona") {
      if (state.gameMinutes < 10 * 60) {
        return pickFresh("och_am", [
          "Dzień dobry! Spokojny poranek na bramce.",
          "Karty dostępu działają, nikt dziś nie zaspał?",
          "Kawa już wypita? Przed wami długa zmiana!",
          "Rano zawsze tu spokojnie przed naradami.",
          "Kurier jeszcze nie dotarł, dam znać jak będzie."
        ]);
      }
      if (state.gameMinutes < 13 * 60 + 30) {
        return pickFresh("och_mid", [
          "Pilnuję wejścia, wszystko pod kontrolą.",
          "Mirek znowu wybiegał na dwór na fajkę!",
          "Dzisiaj spory ruch przy drzwiach głównych.",
          "Winda A chyba bardziej popularna od B!",
          "Pamiętajcie, na 3., 4. i 6. piętro bez karty ani rusz."
        ]);
      }
      return pickFresh("och_pm", [
        "Już niedługo 15:30, wytrzymajcie!",
        "Zaraz wszyscy będą wybiegać do domu.",
        "Uważajcie na falę zgłoszeń przed fajrantem!",
        "Ostatnia prosta, dobra robota dzisiaj!",
        "Zamykam grafik za chwilę — spokojnego popołudnia!"
      ]);
    }

    if (npc.name === "Dyrektor") {
      if (state.directorStress > 65) {
        return pickFresh("dyr_hi", [
          "Stres rośnie! Ogarnijcie ten bałagan!",
          "Co się dziś dzieje w tej centrali?!",
          "Chcę widzieć wyniki, nie wymówki!",
          "Zaraz dzwonię do Ministerstwa albo po kawę!"
        ]);
      }
      if (state.directorStress > 35) {
        return pickFresh("dyr_mid", [
          "Miejcie oko na zgłoszenia, zaraz narada.",
          "Czy wszystko na pewno zadziała z rzutnikiem?",
          "Dajcie znać Danielowi, żeby przyszedł na chwilę.",
          "Trochę nerwowo dziś, ale wierzę w zespół!"
        ]);
      }
      return pickFresh("dyr_lo", [
        "Świetna robota, dział IT daje radę!",
        "Dziś w końcu wszystko działa jak w zegarku.",
        "Tak trzymać — może nawet przejdzie wniosek o sprzęt!",
        "Pochwalę was na naradzie za taki porządek!"
      ]);
    }

    if (npc.name === "Księgowa Ewa") {
      return state.crisisActive
        ? pickFresh("ewa_cr", [
            "Ojej, kliknęłam w tę fakturę! Pomocy!",
            "Na ekranie wyskoczyły jakieś czerwone czaszki!",
            "Przepraszam, wyglądała jak prawdziwy ZUS!"
          ])
        : pickFresh("ewa_ok", [
            "Przelewy poszły, na razie pełen spokój.",
            "Excel dziś wyjątkowo się nie zawiesił!",
            "Obiecuję, dziś nie klikam dziwnych załączników.",
            "Może przyniosę jutro sernik dla działu IT!",
            "Faktury posegregowane, kawa paruje."
          ]);
    }

    if (npc.name === "Audytor IOD") {
      return state.auditScore < 65
        ? pickFresh("iod_lo", [
            "Zgodność KRI za niska! Będzie kara!",
            "Widzę poważne braki w dokumentacji RODO!",
            "Proszę pilnie poprawić wskaźnik audytowy!"
          ])
        : pickFresh("iod_ok", [
            "W dokumentach na razie wzorowy porządek.",
            "Oby wszystkie polityki haseł były aktualne!",
            "Wazuh czysty — oby tak do końca zmiany.",
            "Lubię takie spokojne audyty bez niespodzianek."
          ]);
    }

    const npcCalm = {
      "Geodeta Piotr": [
        "Mapy A0 drukowane, na razie cisza.",
        "Ploter Canon dziś nawet ładnie mruczy!",
        "AutoCAD wreszcie nie wysypał błędu.",
        "Zostało jeszcze pół rolki papieru na dzisiaj.",
        "Podobno Maciek 2 boi się podejść do plotera...",
        "Mam jeszcze 12 map powiatowych do wypuszczenia.",
        "Dysk Z: działa jak marzenie odpukać!"
      ],
      "Kadrowa Zofia": [
        "Brak nowych pracowników do AD na dziś.",
        "Płatnik chodzi płynnie — cud jakiś!",
        "Wszystkie upoważnienia podpisane i w segregatorze.",
        "W przyszłym tygodniu przyjdzie dwóch stażystów.",
        "Tylko nie kasujcie konta pani Ani znowu!",
        "Urlopy już policzone, można pić herbatę.",
        "Dziękuję, że zawsze tak szybko odblokowujecie hasła."
      ],
      "Pan Tomek": [
        "Przetargi gotowe, oby PDF nie padł!",
        "Podpis kwalifikowany dziś działa od pierwszego razu!",
        "Dziś otwieramy oferty — bez awarii proszę!",
        "Kopiarka cicha, aż miło popracować.",
        "Nie ma nic gorszego niż zawiecha o 14:55!",
        "Załączniki do SIWZ już wrzucone na platformę.",
        "Dzięki za nowe stanowisko — śmiga super!"
      ],
      "Koord. Ola": [
        "Portal unijny dziś działa bez zarzutu!",
        "VPN trzyma połączenie, żadnych rozłączeń.",
        "Tabele rozliczeń w końcu się zgadzają!",
        "Jak coś zerwie sieć, od razu zadzwonię.",
        "Ciekawe, czy Bruksela dziś nie zrobi przerwy tech.",
        "Wniosek o dofinansowanie wysłany na czas!",
        "Fajnie tu na 2. piętrze — zawsze blisko do windy!"
      ],
      "Prawnik Beata": [
        "Na biurku wyjątkowo spokojnie.",
        "Word jeszcze nie zepsuł numeracji paragrafów!",
        "Pisma na dziś ogarnięte, dziękuję za pomoc.",
        "Zawsze gdy mówię że jest cisza, ktoś dzwoni...",
        "Proszę nie mówić nikomu, że mamy dziś luz!",
        "Pieczątki ułożone równiutko, jak na audyt.",
        "Przynajmniej dziś nikt nie wnosi poprawek o 15:20."
      ],
      "Spec. Ewa M.": [
        "Rejestr dróg wojewódzkich w Wydziale Ewidencji aktualny!",
        "Sprawdzamy kilometry DW 634, DW 575 i DW 747.",
        "Proszę nie przestawiać segregatorów w witrynie!",
        "Baza ewidencyjna działa dzisiaj błyskawicznie."
      ],
      "Rzecznik": [
        "Biuro Promocji szykuje komunikat o mostach na DW 747!",
        "Mamy dziś zapytanie z prasy o trasy rowerowe Mazowsza.",
        "Zaraz nagrywamy krótkie info na stronę mzdw.pl!",
        "Wszystko musi wyglądać świetnie na TV konferencyjnym."
      ],
      "Pani Renata": [
        "Wydział Płac liczy godziny — oby Excel wytrzymał!",
        "Listy płac już prawie gotowe przed końcem miesiąca.",
        "Dobrze, że macie szybki reset haseł w AD!",
        "Komputer mruczy cichutko, dzisiaj dobry dzień."
      ],
      "Inż. Marek": [
        "Wydział Geodezji i Nieruchomości działa w terenie i biurze!",
        "Sprawdzamy działki pod przebudowę DW 627 i obwodnic.",
        "Zajrzyj do szafy mapowej A0 obok — świeże wydruki!",
        "Toughbook terenowy wreszcie trzyma baterię cały dzień."
      ],
      "Kier. Katarzyna": [
        "Wydział Realizacji Inwestycji pilnuje harmonogramu budów!",
        "Wykonawca DW 634 przesłał dziś raport z robót.",
        "Finisher na MFP uratował nam dziś 200 stron protokołów.",
        "Oby VPN działał sprawnie, bo zaraz odbiór z Rejonu."
      ],
      "Cykl. Bartek": [
        "Wydział Rozwoju Tras Rowerowych — ponad 1000 km na Mazowszu!",
        "Jacek zawsze zagląda tu pogadać o trasie wzdłuż Wisły.",
        "Mapa EuroVelo drukowana, zero korków na ścieżkach!",
        "Rower przed centralą czeka na powrót po 15:30."
      ],
      "Inż. Sylwia": [
        "Wydział Inżynierii Ruchu — projekty organizacji ruchu w toku.",
        "Analizujemy nowe ronda turbinowe na obwodnicach.",
        "Dzisiaj wyjątkowo mało poprawek w znakach pionowych!",
        "Dzięki za naprawienie mapy w portalu drogowym."
      ],
      "Eko. Natalia": [
        "Wydział Ochrony Środowiska sprawdza ekrany akustyczne i zieleń.",
        "Pamiętajcie o segregacji: papier, plastik, zmieszane!",
        "Fajnie, że podlewacie rośliny w biurach — powietrze lepsze!",
        "Decyzje środowiskowe już zarchiwizowane w szafie RODO."
      ],
      "Most. Grzegorz": [
        "Wydział Remontów Dróg i Mostów kontroluje przeprawy!",
        "Mosty na Iłżance i Krępiance wyglądają znakomicie.",
        "Projekt Interreg PL–UA z mostem w Trembowli idzie zgodnie z planem.",
        "Na Rejonie Ostrołęka i Radom wszystko pod nadzorem."
      ],
      "Insp. Rafał": [
        "Wydział Gwarancji i Jakości sprawdza odbiory nawierzchni.",
        "Testy grubości asfaltu zaliczone śpiewająco!",
        "Lubię, jak i sprzęt IT działa zgodnie z normą ISO 9001.",
        "Zero usterek na DW 616 — oby tak dalej!"
      ],
      "Spec. Dorota": [
        "Wydział Uzgodnień ma dziś stos pism z gmin i powiatów.",
        "Skaner dokumentów z tą zieloną listwą LED robi robotę!",
        "Każde uzgodnienie wymaga pieczątki i numeru w rejestrze.",
        "Dziękuję, że serwerownia dzisiaj się nie przegrzewa!"
      ]
    };
    if (npc.isMeeting && npc.meetingTopic) {
      const mtgLines = [
        ...(npc.lastSpokenLine ? [npc.lastSpokenLine] : []),
        `Cicho proszę — właśnie trwa: ${npc.meetingTopic}!`,
        `Mamy spotkanie (${npc.unit}): ${npc.meetingTopic}.`,
        `Jeśli to pilne z IT, poczekajcie minutkę — kończymy temat „${npc.meetingTopic}”.`,
        `Dyskutujemy teraz o: ${npc.meetingTopic}. Zajrzyjcie po naradzie!`,
        `Cały zespół (${npc.unit}) omawia właśnie „${npc.meetingTopic}”.`
      ];
      return pickFresh(`npc_mtg_${npc.name}`, npcCalm[npc.name] ? [...mtgLines.slice(0, 3), ...npcCalm[npc.name]] : mtgLines);
    }
    if (npcCalm[npc.name]) {
      return pickFresh(`npc_${npc.name}_ok`, npcCalm[npc.name]);
    }
    return pickFresh(`npc_${npc.name}_ok`, [
      `Dzień dobry! (${npc.unit}) — u nas na razie spokojnie.`,
      `Wszystko w ${npc.unit} działa, oby tak do 15:30!`,
      `Pozdrowienia z ${npc.unit} dla całego działu IT!`,
      `Pracujemy nad bieżącymi sprawami, dzięki że czuwacie.`
    ]);
  }

  function getNearbyNPC(h) {
    let best = null;
    let bestScore = 999;
    const checkCandidate = (tx, ty, tz, dist, maxD, minDot, payload) => {
      if (dist >= maxD) return;
      if (W3D.hasLineOfSight && !W3D.hasLineOfSight(h.floor, h.x3d, h.z3d, tx, tz)) return;
      const dot = W3D.getLookDot ? W3D.getLookDot(h, tx, ty, tz) : 1;
      if (dot < minDot) return;
      const score = (1 - dot) * 3.8 + dist * 0.4;
      if (score < bestScore) {
        bestScore = score;
        best = payload;
      }
    };
    for (const other of state.heroes) {
      if (other.id === h.id || other.floor !== h.floor || other.aiPhase === "riding_elev") continue;
      const d = Math.hypot(other.x3d - h.x3d, other.z3d - h.z3d);
      checkCandidate(other.x3d, other.y3d + 1.3, other.z3d, d, 2.65, 0.8, { type: "hero", hero: other });
    }
    if (h.floor === W3D.KINGA_POS.floor) {
      const dk = Math.hypot(W3D.KINGA_POS.x - h.x3d, W3D.KINGA_POS.z - h.z3d);
      checkCandidate(W3D.KINGA_POS.x, h.y3d + 1.2, W3D.KINGA_POS.z, dk, 3.4, 0.78, { type: "kinga" });
    }
    for (const npc of W3D.getNPCs()) {
      if (npc.name === "Kinga") continue;
      if (Math.round(npc.y / FLOOR_H) !== h.floor) continue;
      const dn = Math.hypot(npc.curX - h.x3d, npc.curZ - h.z3d);
      checkCandidate(npc.curX, npc.y + (npc.isSeatedNPC ? 1.08 : 1.3), npc.curZ, dn, 2.65, 0.84, { type: "npc", npc });
    }
    return best;
  }

  function triggerNPCInteraction() {
    const h = state.heroes.find((x) => x.id === state.selectedHeroId);
    if (!h || actionBusy(h) || h.busyTimer > 0) return;
    const near = getNearbyNPC(h);
    if (!near) return;
    h.interactAnim = { type: "talk_wave", timer: 0.85, maxTimer: 0.85 };

    if (state.storyMode && S) {
      const targetName = near.type === "kinga" ? "Kinga" : near.type === "npc" ? near.npc.name : (near.hero ? near.hero.name : "");
      const matchQuest = [getActiveMainQuest(), ...getAvailableSideQuests()].filter(Boolean).find((q) => {
        if (isSelfTalkQuest(q)) return false;
        if (q.id === "q1_canon" && (state.canonStage || 0) >= 1) return false;
        if (q.npcName === targetName) return isActiveHeroAtQuestRoom(q);
        if (q.id === "q3_proxmox" && targetName === "Jacek") return true;
        if (q.id === "q2_mirek" && targetName === "Mirek") return true;
        return false;
      });
      if (matchQuest) {
        if (near.type === "npc" && W3D.triggerNPCWave) W3D.triggerNPCWave(near.npc, h.x3d, h.z3d);
        if (near.type === "kinga") {
          const kingaNpc = W3D.getNPCs().find((n) => n.name === "Kinga");
          if (kingaNpc && W3D.triggerNPCWave) W3D.triggerNPCWave(kingaNpc, h.x3d, h.z3d);
        }
        startStoryQuest(matchQuest.id, true);
        return;
      }
    }

    if (near.type === "kinga") {
      const kingaNpc = W3D.getNPCs().find((n) => n.name === "Kinga");
      if (kingaNpc && W3D.triggerNPCWave) W3D.triggerNPCWave(kingaNpc, h.x3d, h.z3d);
      if (state.kingaTalkCooldown > 0) {
        SFX.click();
        addLog(`💁‍♀️ Kinga: „Na razie cisza na łączach, wpadnij za ${Math.ceil(state.kingaTalkCooldown)}s!”`, "info");
        return;
      }
      state.paused = true;
      MG.start("kinga_chat", {}, (res) => {
        state.paused = false;
        state.dialogueOpen = false;
        keysPressed.clear();
        state.kingaTalkCooldown = 28;
        if (res.hit) {
          SFX.kingaGossip();
          state.kingaVisionTimer = 30;
          const upcoming = [];
          if (state.pendingCrisis) upcoming.push(state.pendingCrisis.roomId);
          state.tickets.forEach((tk) => upcoming.push(tk.roomId));
          const allRoomIds = Object.keys(roomMap).filter((id) => !roomMap[id].outdoor && isFloorAccessible(roomMap[id].floor));
          while (upcoming.length < 3 && allRoomIds.length > 0) {
            const pick = allRoomIds[Math.floor(Math.random() * allRoomIds.length)];
            if (!upcoming.includes(pick)) upcoming.push(pick);
          }
          state.kingaVisionRooms = upcoming;
          state.directorStress = Math.max(0, state.directorStress - 4);
          state.auditScore = Math.min(100, state.auditScore + 5);
          addLog(`💁‍♀️ ZŁOTY CYNK: ${res.message} (Żółte strzałki przez 30s, +5% Audyt!)`, "kinga");
        } else {
          SFX.error();
          h.busyTimer = 12;
          h.busyReason = "Niesie 4 pudła papieru";
          showStoryToast("📦 4 PUDŁA PAPIERU (12s)", "Możesz chodzić dalej — lekkie spowolnienie");
          W3D.showSpeech3D(h.id, "4 pudła papieru na górę? Ehh...");
          addLog(`📦 PUDŁO U KINGI: ${res.message} (${h.name} niesie pudła przez 12s — spowolnienie!)`, "bad");
        }
      });
      return;
    }

    if (near.type === "npc") {
      const npcLine = getNPCContextLine(near.npc);
      SFX.click();
      if (W3D.triggerNPCWave) W3D.triggerNPCWave(near.npc, h.x3d, h.z3d);
      W3D.showNPCSpeech3D(near.npc, npcLine);
      const unitTxt = near.npc.unit ? ` [${near.npc.unit}]` : "";
      addLog(`💬 ${near.npc.name}${unitTxt}: „${npcLine}”`, "info");
      return;
    }

    const target = near.hero;
    const ctxLine = getHeroContextLine(target);
    // Jeśli bohater stoi (lub został właśnie wybudzony z AFK), płynnie odwróć go twarzą do gracza!
    target.facePlayerTimer = 5.5;
    target.talkAnimTimer = 2.8;
    if (target.afk) {
      target.afk = false;
      target.nicotine = Math.max(target.nicotine, 70);
      SFX.success();
      W3D.showSpeech3D(target.id, ctxLine);
      addLog(`👋 ${h.name} obudził ${target.name} z AFK! („${ctxLine}”)`, "good");
      return;
    }

    if (target.talkCooldown > 0) {
      SFX.click();
      W3D.showSpeech3D(target.id, ctxLine);
      addLog(`💬 ${target.name}: „${ctxLine}”`, "info");
      return;
    }

    target.talkCooldown = 20;
    SFX.success();
    W3D.showSpeech3D(target.id, ctxLine);

    if (target.id === "maciek") {
      h.energy = Math.min(100, h.energy + 15);
      addLog(`💬 Maciek: „${ctxLine}” (+15% Energii)`, "good");
    } else if (target.id === "mirek") {
      state.auditScore = Math.min(100, state.auditScore + 5);
      addLog(`💬 Mirek: „${ctxLine}” (+5% Audytu KRI)`, "good");
    } else if (target.id === "jacek") {
      h.energy = Math.min(100, h.energy + 25);
      addLog(`💬 Jacek: „${ctxLine}” (+25% Energii)`, "good");
    } else if (target.id === "daniel") {
      state.directorStress = Math.max(0, state.directorStress - 6);
      addLog(`💬 Daniel: „${ctxLine}” (-6% Stresu)`, "good");
    } else if (target.id === "maciek2") {
      state.budget += 8;
      addLog(`💬 Maciek 2: „${ctxLine}” (+8 pkt Budżetu)`, "good");
    }
  }

  function updateInteractionUI(h) {
    const heldHint = document.getElementById("held-item-hint");
    heldHint.classList.toggle("hidden", !h.heldItem);
    if (h.heldItem) heldHint.textContent = h.heldItem === "cup" ? "[V] Rzuć kubkiem" : "[V] Rzuć papierkiem";
    if (h.id === "mirek" && h.isSmoking) {
      swagOverlay.classList.remove("hidden");
      const exBtn = document.getElementById("btn-exit-swag");
      if (exBtn) {
        exBtn.textContent = (state.storyMode && getActiveMainQuest()?.id === "q2_mirek")
          ? "Przełącz na [1] Maćka, aby porozmawiać"
          : "Wróć do pracy";
      }
    } else swagOverlay.classList.add("hidden");

    // Ekspres kawy w 501 Baza IT (Piętro 5) — ciasny zasięg < 1.8m
    if (h.floor === W3D.COFFEE_POS.floor && Math.hypot(h.x3d - W3D.COFFEE_POS.x, h.z3d - W3D.COFFEE_POS.z) < 1.38 && state.coffeeCooldown <= 0) {
      const machine = WorldInteract.getAll().find(o => o.id === "base501");
      btnDrinkCoffee.disabled = machine.pulse > 0;
      btnDrinkCoffee.textContent = machine.ready ? "[C] Odbierz kawę" : machine.pulse ? "Parzenie…" : "[C] Zaparz kawę";
      coffeePrompt.classList.remove("hidden");
    } else {
      coffeePrompt.classList.add("hidden");
    }

    const elevMeta = W3D.getElevatorsMeta();
    const insideEvIdx = elevMeta.findIndex((ev) => h.x3d >= -4.65 && h.x3d <= -1.75 && Math.abs(h.z3d - ev.zCenter) < 1.55);
    // Zamiast wyskakującego okienka używamy fizycznych przycisków 0..6 na panelu w kabinie windy!
    if (elevatorPanel) elevatorPanel.classList.add("hidden");
    if (insideEvIdx !== -1) state.activeElevatorIdx = insideEvIdx;

    // Jedno źródło prawdy dla [E]: fizyczne przyciski w kabinie, przycisk ścienny, krzesło, drzwi lub obiekt!
    const eAct = getActiveEAction(h);
    if (eAct && eAct.type === "elev_cab_btn") {
      const el = state.elevators[eAct.evIdx];
      const fName = eAct.fl === 0 ? "Parter" : `Piętro ${eAct.fl}`;
      doorPrompt.classList.remove("hidden");
      if (el && el.ridePhase !== "idle") {
        btnDoorAction.textContent = "🛗 Winda w ruchu...";
        btnDoorAction.disabled = true;
      } else if (eAct.fl === Math.round(el ? el.floor : h.floor)) {
        btnDoorAction.textContent = `• ${fName} (obecne)`;
        btnDoorAction.disabled = true;
      } else if (!eAct.accessible) {
        btnDoorAction.textContent = `🔒 ${fName} — brak dostępu`;
        btnDoorAction.disabled = false;
      } else {
        btnDoorAction.textContent = `[E] ${fName}`;
        btnDoorAction.disabled = false;
      }
    } else if (eAct && eAct.type === "stand_up") {
      doorPrompt.classList.remove("hidden");
      btnDoorAction.disabled = false;
      btnDoorAction.textContent = "[E] Wstań z krzesła";
    } else if (eAct && eAct.type === "sit") {
      doorPrompt.classList.remove("hidden");
      btnDoorAction.disabled = false;
      btnDoorAction.textContent = "[E] Usiądź";
    } else if (eAct && eAct.type === "elev_call") {
      const elevCall = eAct.call;
      doorPrompt.classList.remove("hidden");
      if (elevCall.qPos !== -1) {
        btnDoorAction.textContent = `🛗 ${elevCall.name} w drodze (P${Math.round(elevCall.el.floor)})...`;
        btnDoorAction.disabled = true;
      } else if (elevCall.isWallPanel) {
        btnDoorAction.textContent = "[E] Przywołaj windę";
        btnDoorAction.disabled = false;
      } else {
        const qInfo = elevCall.el.queue.length > 0 ? `, kolejka: ${elevCall.el.queue.length}` : "";
        btnDoorAction.textContent = `[E] Przywołaj ${elevCall.name} (P${Math.round(elevCall.el.floor)}${qInfo})`;
        btnDoorAction.disabled = false;
      }
    } else if (eAct && eAct.type === "door") {
      const nearDoor = eAct.door;
      doorPrompt.classList.remove("hidden");
      btnDoorAction.disabled = false;
      btnDoorAction.textContent = nearDoor.locked
        ? "🔒 Drzwi zamknięte"
        : (nearDoor.isOpen ? "[E] Zamknij drzwi" : "[E] Otwórz drzwi");
    } else if (eAct && eAct.type === "interact") {
      doorPrompt.classList.remove("hidden");
      btnDoorAction.disabled = false;
      btnDoorAction.textContent = eAct.item.prompt;
    } else {
      doorPrompt.classList.add("hidden");
    }

    const nearNPC = getNearbyNPC(h);
    if (nearNPC && h.aiPhase !== "working") {
      talkPrompt.classList.remove("hidden");
      btnTalkHero.textContent = nearNPC.type === "kinga"
        ? "[F] Porozmawiaj: Kinga"
        : nearNPC.type === "npc"
          ? `[F] Porozmawiaj: ${nearNPC.npc.name}`
          : `[F] Porozmawiaj: ${nearNPC.hero.name}`;
    } else {
      talkPrompt.classList.add("hidden");
    }

    const getGeneralRoomLabel = (r) => {
      if (!r) return "Biuro";
      if (r.outdoor) return "Palarnia";
      if (r.id === "f0_recepcja") return "Hol główny";
      if (r.id === "f0_kancelaria") return "Kancelaria";
      if (r.id === "f1_recepcja_kinga") return "Recepcja";
      if (r.id === "f1_dyrektor") return "Gabinet Dyrektora";
      if (r.id === "f1_kadry") return "Kadry";
      if (r.id === "f1_audyt") return "Audyt";
      if (r.id === "f2_finanse") return "Finanse";
      if (r.id === "f2_zamowienia") return "Zamówienia";
      if (r.id === "f2_projekty") return "Projekty";
      if (r.id === "f5_baza") return "Biuro IT";
      if (r.id === "f5_serwerownia") return "Serwerownia";
      if (r.id === "f5_ploter") return "Dokumentacja";
      if (r.id === "f5_drogi_prawne") return "Biuro Prawne";
      return "Biuro";
    };

    const curRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    if (state.storyMode && S) {
      const qHere = curRoom ? [getActiveMainQuest(), ...getAvailableSideQuests()].filter(Boolean).find((q) => q.roomId === curRoom.id && isActiveHeroAtQuestRoom(q)) : null;
      if (qHere) {
        const roleMismatch = Array.isArray(qHere.recommended) && qHere.recommended.length > 0 && !qHere.recommended.includes(h.id);
        if (isSelfTalkQuest(qHere) || roleMismatch) {
          // Nie pokazujemy wielkiego banera "Inna rola" przy samym wejściu — subtelny komunikat dopiero przy próbie interakcji!
          interactPrompt.classList.add("hidden");
        } else {
          const isCanonStep0 = qHere.id === "q1_canon" && (state.canonStage || 0) === 0;
          const isCanonStep1 = qHere.id === "q1_canon" && (state.canonStage || 0) === 1;
          const placeLabel = qHere.id === "q3_phone" ? "Telefon na biurku" : (qHere.id === "side_archiwum" ? "Skaner A4" : (isCanonStep0 ? "Geodeta Piotr" : (isCanonStep1 ? "Ploter A0" : getGeneralRoomLabel(curRoom))));
          const btnLabel = isCanonStep0 ? "Porozmawiaj z Piotrem" : (isCanonStep1 ? "Wyciągnij mapę" : (qHere.actionLabel || "Rozpocznij").replace(/\s*\([^)]*\)/g, "").trim());
          if (nearNPC) {
            const nearName = nearNPC.type === "kinga" ? "Kinga" : nearNPC.type === "npc" ? nearNPC.npc.name : nearNPC.hero.name;
            if (nearName === qHere.npcName && !isCanonStep1) talkPrompt.classList.add("hidden");
          }
          interactPrompt.classList.remove("hidden");
          interactTitle.textContent = placeLabel;
          interactActions.innerHTML = `<button class="interact-btn" id="btn-do-story">[G] ${escapeHtml(btnLabel)}</button>`;
          document.getElementById("btn-do-story").onclick = () => startStoryQuest(qHere.id);
        }
      } else {
        interactPrompt.classList.add("hidden");
      }
      repairHud.classList.add("hidden");
      return;
    }
    const roomTicket = curRoom ? state.tickets.find((t) => t.roomId === curRoom.id) : null;

    if (roomTicket) {
      interactPrompt.classList.remove("hidden");
      interactTitle.textContent = `Pokój ${curRoom.num} • ${roomTicket.headline || roomTicket.title}`;
      const canFix = roomTicket.best.includes(h.id);
      if (canFix) {
        if (h.aiPhase === "working" && h.workingTicketId === roomTicket.id) {
          interactActions.innerHTML = `
            <div style="font-size:11px;color:#a7f3d0;">Rusz się WASD, aby wstać • Lub wykonuj wyzwanie na górze!</div>
            ${roomTicket.minigame ? `<button class="interact-btn mg" id="btn-do-mg">[G] Mini-gra (+50%)</button>` : ""}
          `;
          repairHud.classList.remove("hidden");
          repairTaskName.textContent = roomTicket.title;
          repairPct.textContent = `${Math.round(h.workProgress * 100)}%`;
          repairProgressFill.style.width = `${Math.round(h.workProgress * 100)}%`;
          if (!state.activeChallenge || state.activeChallenge.ticketId !== roomTicket.id) {
            state.activeChallenge = buildChallengeForTicket(roomTicket);
            renderChallengeUI(h);
          }
        } else {
          repairHud.classList.add("hidden");
          interactActions.innerHTML = `
            <button class="interact-btn" id="btn-do-fix">${eAct && eAct.type === "interact" ? "Napraw (Kliknij lub podejdź)" : "[E] Napraw (Usiądź / Zacznij)"}</button>
            ${roomTicket.minigame ? `<button class="interact-btn mg" id="btn-do-mg">[G] Mini-gra ⚡ (+50%)</button>` : ""}
          `;
          document.getElementById("btn-do-fix").onclick = () => startWorking(h, roomTicket.id);
        }
        const mgB = document.getElementById("btn-do-mg");
        if (mgB) mgB.onclick = () => launchMinigameForTicket(roomTicket);
      } else {
        repairHud.classList.add("hidden");
        const allowedNames = roomTicket.best.map((id) => heroNameById[id]).join(" / ");
        interactActions.innerHTML = `
          <div class="interact-blocked">⛔ Tylko ${allowedNames} może to naprawić! Przełącz postać (1–5).</div>
        `;
      }
    } else {
      repairHud.classList.add("hidden");
      interactPrompt.classList.add("hidden");
    }
  }

  // --------------------------------------------------------------------------
  // ŚCIEŻKI AI PRZEZ DRZWI Z OMIJANIEM POSTACI (REGUŁA PRAWEJ RĘKI!)
  // --------------------------------------------------------------------------
  function moveTowards3D(h, tx, tz, speed, dt) {
    const dx = tx - h.x3d;
    const dz = tz - h.z3d;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.24) {
      if (!W3D.canStandAt(tx, tz, h, state)) return false;
      h.x3d = tx;
      h.z3d = tz;
      return true;
    }
    const ux = dx / dist;
    const uz = dz / dist;
    // Wektor w prawo (prostopadły) do płynnego wymijania innych postaci i naturalnego łuku!
    const rx = -uz;
    const rz = ux;
    let steerX = 0;
    let steerZ = 0;
    let nearObstacle = false;

    for (const other of state.heroes) {
      if (other.id === h.id || other.floor !== h.floor || other.aiPhase === "riding_elev") continue;
      const ox = other.x3d - h.x3d;
      const oz = other.z3d - h.z3d;
      const od = Math.hypot(ox, oz);
      if (od > 0.01 && od < 1.85) {
        const ahead = (ox * ux + oz * uz) / od;
        if (ahead > -0.15) {
          nearObstacle = true;
          const w = (1.85 - od) / 1.85;
          // Stały wybór strony mijania (brak szarpania lewo↔prawo!)
          if (!h._avoidSide || h._avoidTimer <= 0) {
            const canRight = W3D.canStandAt(h.x3d + rx * 0.65, h.z3d + rz * 0.65, h, state);
            h._avoidSide = canRight ? 1 : -1;
            h._avoidTimer = 0.85;
          }
          steerX += rx * h._avoidSide * w * 1.45 - (ox / od) * w * 0.45;
          steerZ += rz * h._avoidSide * w * 1.45 - (oz / od) * w * 0.45;
        }
      }
    }
    for (const npc of W3D.getNPCs()) {
      if (Math.round(npc.y / FLOOR_H) !== h.floor) continue;
      const ox = npc.curX - h.x3d;
      const oz = npc.curZ - h.z3d;
      const od = Math.hypot(ox, oz);
      if (od > 0.01 && od < 1.35) {
        const ahead = (ox * ux + oz * uz) / od;
        if (ahead > -0.15) {
          nearObstacle = true;
          const w = (1.35 - od) / 1.35;
          const side = (ox * rx + oz * rz) >= 0 ? -1 : 1;
          steerX += rx * side * w * 1.15;
          steerZ += rz * side * w * 1.15;
        }
      }
    }

    // Subtelny naturalny wężyk na prostych odcinkach (zanika blisko drzwi/celu, żeby przejścia były czyste!)
    if (!nearObstacle && dist > 2.2) {
      h._wanderPhase = (h._wanderPhase || (h.id.charCodeAt(0) * 0.7)) + dt * 1.15;
      const weave = Math.sin(h._wanderPhase) * 0.14;
      if (W3D.canStandAt(h.x3d + rx * weave * 2.5, h.z3d + rz * weave * 2.5, h, state)) {
        steerX += rx * weave;
        steerZ += rz * weave;
      }
    }

    let vx = ux + steerX;
    let vz = uz + steerZ;
    const vlen = Math.hypot(vx, vz) || 1;
    vx /= vlen;
    vz /= vlen;

    // Płynne rozpędzanie i łagodne hamowanie przed zakrętem / celem
    const targetSpd = speed * (dist < 1.15 ? (0.45 + 0.55 * (dist / 1.15)) : 1.0);
    h._curSpeed = (h._curSpeed !== undefined ? h._curSpeed : 0) + (targetSpd - (h._curSpeed || 0)) * (1 - Math.exp(-7.5 * dt));
    const step = Math.min(dist, h._curSpeed * dt);
    const nx = h.x3d + vx * step;
    const nz = h.z3d + vz * step;
    if (W3D.canStandAt(nx, nz, h, state)) {
      h.x3d = nx;
      h.z3d = nz;
    } else if (W3D.canStandAt(nx, h.z3d, h, state)) {
      h.x3d = nx;
    } else if (W3D.canStandAt(h.x3d, nz, h, state)) {
      h.z3d = nz;
    } else if (W3D.canStandAt(h.x3d + ux * step, h.z3d + uz * step, h, state)) {
      h.x3d += ux * step;
      h.z3d += uz * step;
    }
    // Płynny obrót w stronę ruchu zamiast natychmiastowego przeskoku kąta!
    const targetYaw = Math.atan2(vx, vz);
    const yawDiff = Math.atan2(Math.sin(targetYaw - (h.rotY || 0)), Math.cos(targetYaw - (h.rotY || 0)));
    h.rotY = (h.rotY || 0) + yawDiff * (1 - Math.exp(-9.0 * dt));
    h.isMoving = true;
    return false;
  }

  function followBriefingRoute(h, dt) {
    h.isMoving = false;
    h.departureDelay -= dt;
    if (h.departureDelay > 0 || h.talkAnimTimer > 0) return;
    const wp = h.waypoints[0];
    if (!wp) {
      delete h.departureDelay;
      h.aiPhase = "idle";
      h.targetRoomId = null;
      h.rotY = Math.PI;
      return;
    }
    const dx = wp.x - h.x3d, dz = wp.z - h.z3d;
    const distance = Math.hypot(dx, dz);
    if (distance < 0.001) { h.waypoints.shift(); return; }
    const step = Math.min(1, dt * 1.65 / distance);
    const x = h.x3d + dx * step, z = h.z3d + dz * step;
    h.rotY = Math.atan2(dx, dz);
    // Poczekaj na otwarcie drzwi lub zwolnienie przejścia bez zmiany kierunku.
    if (!canStandAt(x, z, h)) return;
    h.x3d = x;
    h.z3d = z;
    h.roomId = detectCurrentRoom(x, z, h.floor)?.id || null;
    h.isMoving = true;
  }

  function updateHero(h, dt) {
    if (h.fallTimer > 0 || h.partyMode) { h.isMoving = false; return; }
    const passengerLift = state.elevators.find((el) => el.ridePhase === "moving" && (el.passengerIds || []).includes(h.id));
    if (passengerLift && h.id !== state.selectedHeroId && h.id !== passengerLift.ridingHeroId) {
      h.isMoving = false;
      return;
    }
    if (h.cooldown > 0) h.cooldown = Math.max(0, h.cooldown - dt);
    if (h.talkCooldown > 0) h.talkCooldown = Math.max(0, h.talkCooldown - dt);
    if (h.facePlayerTimer > 0) h.facePlayerTimer = Math.max(0, h.facePlayerTimer - dt);
    if (h.talkAnimTimer > 0) h.talkAnimTimer = Math.max(0, h.talkAnimTimer - dt);
    if (h._avoidTimer > 0) h._avoidTimer = Math.max(0, h._avoidTimer - dt);
    if (h.buffTimer > 0) h.buffTimer = Math.max(0, h.buffTimer - dt);
    if (h.smokeEffectTimer > 0) {
      h.smokeEffectTimer = Math.max(0, h.smokeEffectTimer - dt);
      if (h.smokeEffectTimer <= 0) h.smokeSpeedMult = 1.0;
    }
    if (h.busyTimer > 0) {
      h.busyTimer = Math.max(0, h.busyTimer - dt);
      if (h.id !== state.selectedHeroId) {
        h.isMoving = false;
        return;
      }
    }

    if (getHeroLockReason(h.id)) {
      h.isMoving = false;
      h.aiPhase = "idle";
      h.waypoints = [];
      if (h.id === "mirek") {
        h.isSmoking = true;
        h.smokeTimer = Math.max(h.smokeTimer || 0, 10);
        h.afk = false;
      }
      return;
    }

    if (h.isSmoking) {
      h.smokeTimer -= dt;
      if (h.smokeTimer <= 0) {
        h.isSmoking = false;
        h.nicotine = 100;
      }
    }

    if (h.departureDelay !== undefined) return followBriefingRoute(h, dt);

    if (!state.storyMode && h.id === "jacek") {
      h.mealPrepTimer -= dt;
      if (h.mealPrepTimer <= 0) {
        h.mealPrepTimer = 70;
        h.energy = 100;
        state.stats.mealPreps++;
        state.heroes.forEach((o) => { if (o.floor === h.floor) o.energy = Math.min(100, o.energy + 25); });
        W3D.showSpeech3D("jacek", "Kurczak z ryżem zjedzony!");
        addLog("Jacek wyjął z plecaka domowego kurczaka z ryżem i podzielił się energią z ekipą.", "good", "Jacek");
      }
    }

    if (!state.storyMode && h.id === "mirek" && !h.afk && !h.isSmoking && h.id !== state.selectedHeroId) {
      h.nicotine = Math.max(0, h.nicotine - dt * 1.5);
      if (h.nicotine <= 0) {
        if (Math.random() < 0.65) {
          h.nicotine = 100;
          state.stats.smokes++;
          W3D.showSpeech3D("mirek", "Idę na dwór zapalić!");
          addLog("Mirek wymknął się pod wiatę na dwór. Przełącz się na [2], jeśli chcesz sprawdzić przerwę.", "info", "Mirek");
          assignHeroToRoom(h, "f0_palarnia", null);
        } else {
          h.afk = true;
          h.afkReason = "Tinder przy biurku";
          h.aiPhase = "idle";
          W3D.showSpeech3D("mirek", "O, niezła na Tinderze...");
          addLog("Mirek odpalił Tindera za monitorem — trzeba go zagadnąć [F] albo przełączyć się na [2].", "bad", "Mirek");
        }
      }
    }

    if (h.pendingSitTimer > 0) {
      h.pendingSitTimer -= dt;
      h.isMoving = false;
      if (h.pendingSitTimer <= 0 && h.pendingSitCb) {
        const cb = h.pendingSitCb;
        h.pendingSitCb = null;
        cb();
      }
      return;
    }

    if (h.id === state.selectedHeroId && (h.aiPhase === "idle" || h.aiPhase === "walking")) {
      const manualMove = keysPressed.has("KeyW") || keysPressed.has("KeyS") || keysPressed.has("KeyA") || keysPressed.has("KeyD") ||
        keysPressed.has("ArrowUp") || keysPressed.has("ArrowDown") || keysPressed.has("ArrowLeft") || keysPressed.has("ArrowRight");
      if (h.aiPhase === "idle" || manualMove) {
        if (h.aiPhase === "walking") {
          cancelHeroElevatorRequests(h.id);
          h.assignedElevIdx = null;
          h.waypoints = [];
          h.targetRoomId = null;
          if (h.targetSideQuestId) { h.targetSideQuestId = null; lastTicketSig = ""; }
          h.aiPhase = "idle";
        }
        updateActiveHeroManual(h, dt);
        return;
      }
    }

    if (h.id === state.selectedHeroId && h.aiPhase === "working") {
      if (keysPressed.has("KeyW") || keysPressed.has("KeyS") || keysPressed.has("KeyA") || keysPressed.has("KeyD") ||
          keysPressed.has("ArrowUp") || keysPressed.has("ArrowDown") || keysPressed.has("ArrowLeft") || keysPressed.has("ArrowRight")) {
        updateActiveHeroManual(h, dt);
        return;
      }
      updateInteractionUI(h);
    }

    if (h.id === state.selectedHeroId && h.aiPhase === "waiting_elev") {
      if (keysPressed.has("KeyW") || keysPressed.has("KeyS") || keysPressed.has("KeyA") || keysPressed.has("KeyD") ||
          keysPressed.has("ArrowUp") || keysPressed.has("ArrowDown") || keysPressed.has("ArrowLeft") || keysPressed.has("ArrowRight")) {
        cancelHeroElevatorRequests(h.id);
        h.assignedElevIdx = null;
        h.aiPhase = "idle";
        updateActiveHeroManual(h, dt);
        return;
      }
      updateInteractionUI(h);
      return;
    }

    if (h.id === state.selectedHeroId && h.aiPhase === "riding_elev") {
      // Pozwól graczowi swobodnie chodzić wewnątrz kabiny windy podczas jazdy!
      updateActiveHeroManual(h, dt);
      return;
    }

    const smokeMult = h.smokeEffectTimer > 0 ? h.smokeSpeedMult : 1.0;
    const aiSpeed = (2.55 + h.stats.speed * 0.012) * (h.buffTimer > 0 ? 1.35 : 1.0) * smokeMult;
    h.isMoving = false;

    if (h.aiPhase === "waiting_elev" || h.aiPhase === "entering_elev" || h.aiPhase === "exiting_elev") {
      if (h.aiPhase === "waiting_elev") h.rotY = -Math.PI / 2;
      return;
    }
    if (h.aiPhase === "riding_elev") {
      return;
    }

    if (actionBusy(h)) return;
    if (!state.storyMode && h.aiPhase === "idle" && h.id !== state.selectedHeroId && !h.isSmoking && !h.afk && !h.isSitting && !h.partyMode) {
      h.idleStrollTimer = (h.idleStrollTimer !== undefined ? h.idleStrollTimer : (12 + Math.random() * 18)) - dt;
      if (h.idleStrollTimer <= 0) {
        h.idleStrollTimer = 24 + Math.random() * 26;
        const roamRooms = ["f5_baza", "f5_ploter", "f5_drogi_prawne", "f1_recepcja_kinga", "f1_kadry", "f2_finanse", "f2_zamowienia", "f2_projekty"];
        const pick = roamRooms[Math.floor(Math.random() * roamRooms.length)];
        if (pick !== h.roomId) assignHeroToRoom(h, pick, null);
      }
    }

    // Płynne ścieżki AI po Budynku C (wymijanie postaci, 2 windy z kolejką FIFO!)
    if (h.aiPhase === "walking" && h.waypoints && h.waypoints.length > 0) {
      let wp = h.waypoints[0];
      // Crowds can push an actor behind the leaf even after the route was planned.
      // Rejoin the approach from beyond its tip only when both legs are walkable.
      if (wp.exitDoor && !W3D.clearPath(h.floor, h.x3d, h.z3d, wp.x, wp.z)) {
        const z = wp.z + Math.sign(h.z3d - wp.z) * 1.85;
        for (const offset of [0, -0.1, 0.1, -0.2, 0.2]) {
          const x = wp.x + offset;
          if (W3D.canStandAt(x, z, h, state) && W3D.canStandAt(wp.x, wp.z, { ...h, x3d: x, z3d: z }, state)) {
            wp = { x, z };
            h.waypoints.unshift(wp);
            break;
          }
        }
      }
      const nearElevWait = wp.action === "wait_elevator" && Math.hypot(h.x3d - wp.x, h.z3d - wp.z) < 1.1;
      if (nearElevWait || moveTowards3D(h, wp.x, wp.z, aiSpeed, dt)) {
        h.waypoints.shift();
        if (wp.action === "wait_elevator") {
          h.aiPhase = "waiting_elev";
          h.rotY = -Math.PI / 2;
          return;
        } else if (wp.action === "arrive" || h.waypoints.length === 0) {
          const dest = roomMap[h.targetRoomId];
          h.roomId = h.targetRoomId;
          h.targetRoomId = null;
          if (dest && dest.id === "f0_palarnia" && h.id === "mirek") {
            h.isSmoking = true;
            h.smokeTimer = 18;
            h.aiPhase = "idle";
            if (state.selectedHeroId === "mirek") SFX.swagBeat();
          } else if (h.targetSideQuestId && state.storyMode && S) {
            const sqId = h.targetSideQuestId;
            h.targetSideQuestId = null;
            const sq = S.QUESTS.find((x) => x.id === sqId && x.allowSend && !state.completedQuests.has(x.id));
            if (sq) {
              const dlg = S.DIALOGUES[sq.dialogueId];
              const ch = dlg && dlg.choices && dlg.choices[0];
              if (ch && ch.effects) applyStoryEffects(ch.effects);
              if (ch && ch.flag) state.flags.add(ch.flag);
              addLog(`${h.name} załatwił błahe zadanie „${sq.headline}” na miejscu.`, "good", h.name);
              completeStoryQuest(sq, {});
            }
            h.aiPhase = "idle";
          } else if (h.targetTicketId) {
            const tid = h.targetTicketId;
            h.targetTicketId = null;
            startWorking(h, tid);
          } else {
            const autoT = state.tickets.find((t) => !t.isStoryPlaceholder && t.roomId === h.roomId && t.best.includes(h.id));
            if (autoT) startWorking(h, autoT.id);
            else h.aiPhase = "idle";
          }
        }
      }
    } else if (h.aiPhase === "working") {
      const t = state.tickets.find((tk) => tk.id === h.workingTicketId);
      if (!t || t.isStoryPlaceholder) {
        h.aiPhase = "idle";
        h.workingTicketId = null;
        h.workProgress = 0;
        return;
      }
      const eff = getWorkEfficiency(h, t);
      h.workProgress += (dt * eff) / t.workTime;
      h.energy = Math.max(10, h.energy - dt * 2.8);
      if (h.workProgress >= 1) completeTicket(t.id, h, 1.0);
    } else {
      h._curSpeed = (h._curSpeed || 0) * Math.exp(-10 * dt);
      h.energy = Math.min(100, h.energy + dt * 6);
      // Jeśli inny bohater stoi i rozmawia z graczem — płynnie obraca całe ciało w stronę gracza!
      if (h.id !== state.selectedHeroId && h.facePlayerTimer > 0 && !h.isSmoking && !h.afk) {
        const player = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (player && player.floor === h.floor) {
          const wantYaw = Math.atan2(player.x3d - h.x3d, player.z3d - h.z3d);
          const diff = Math.atan2(Math.sin(wantYaw - (h.rotY || 0)), Math.cos(wantYaw - (h.rotY || 0)));
          h.rotY = (h.rotY || 0) + diff * (1 - Math.exp(-7.5 * dt));
        }
      }
    }
  }

  function getWorkEfficiency(hero, ticket) {
    let mult = 1.0;
    if (hero.id === "maciek" && (ticket.category === "tech" || ticket.category === "trivial")) mult += 0.35;
    if (hero.id === "mirek" && ticket.category === "ad") mult += 0.85;
    if (hero.id === "jacek" && ticket.roomId === "f5_drogi_prawne") mult += 0.35;
    if (hero.id === "daniel" && ticket.category === "bureaucracy") mult += 0.45;
    if (hero.id === "maciek2" && ticket.category === "trivial") mult += 0.5;
    if (ticket.roomId === "f5_serwerownia" && state.upgrades.has("up_esd")) mult += 0.25;
    if (ticket.templateId === "t_dok_ploter" && state.upgrades.has("up_toner")) mult += 0.4;
    return mult;
  }

  // --------------------------------------------------------------------------
  // PĘTLA SYMULACJI + HUD
  // --------------------------------------------------------------------------
  let lastTs = 0;
  let elapsedSec = 0;
  let uiAccum = 0;
  let modalRenderAccum = 0;
  let hudRefs = null;
  function ensureHudRefs() {
    if (hudRefs) return hudRefs;
    hudRefs = {
      dayName: document.getElementById("hud-day-name"),
      clockVal: document.getElementById("hud-clock-val"),
      simMetrics: document.getElementById("hud-sim-metrics"),
      campaignMetrics: document.getElementById("hud-campaign-metrics"),
      btnShop: document.getElementById("btn-shop"),
      serverVal: document.getElementById("hud-server-val"),
      serverBar: document.getElementById("hud-server-bar"),
      stressVal: document.getElementById("hud-stress-val"),
      stressBar: document.getElementById("hud-stress-bar"),
      auditVal: document.getElementById("hud-audit-val"),
      auditBar: document.getElementById("hud-audit-bar"),
      budgetVal: document.getElementById("hud-budget-val"),
      sVal: document.getElementById("hud-s-val"),
      sBar: document.getElementById("hud-s-bar"),
      dVal: document.getElementById("hud-d-val"),
      dBar: document.getElementById("hud-d-bar"),
      mVal: document.getElementById("hud-m-val"),
      mBar: document.getElementById("hud-m-bar"),
      pVal: document.getElementById("hud-p-val"),
      pBar: document.getElementById("hud-p-bar"),
      zVal: document.getElementById("hud-z-val"),
      zBar: document.getElementById("hud-z-bar")
    };
    return hudRefs;
  }

  let _musicSyncAccum = 0;

  function syncMusicMuffle() {
    if (!SFX || !SFX.setMusicMuffled) return;
    const shopEl = document.getElementById("shop-modal");
    const startEl = document.getElementById("start-modal");
    const pauseOpen = pauseModal && !pauseModal.classList.contains("hidden");
    const shopOpen = shopEl && !shopEl.classList.contains("hidden");
    const cluesOpen = cluesModal && !cluesModal.classList.contains("hidden");
    const startOpen = startEl && !startEl.classList.contains("hidden");
    SFX.setMusicMuffled(Boolean(state.bookOpen || state.dialogueOpen || pauseOpen || shopOpen || cluesOpen || startOpen));
  }

  function updateMusicMood() {
    if (!SFX || !SFX.setMusicMood) return;
    if (!state.running) return;
    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    const mirek = state.heroes.find((h) => h.id === "mirek");
    const activeIsMirek = state.selectedHeroId === "mirek" && mirek && mirek.isSmoking;
    const elevMeta = (window.World3D && window.World3D.getElevatorsMeta) ? window.World3D.getElevatorsMeta() : [];
    const elevStates = state.elevators || [];
    const inElevCab = !!(activeHero && elevMeta.some((em, idx) => {
      const es = elevStates[idx];
      const riding = es && es.ridingHeroId === activeHero.id && es.ridePhase !== "idle";
      const inside = activeHero.x3d >= -4.55 && activeHero.x3d <= -1.75 && Math.abs(activeHero.z3d - em.zCenter) <= 1.48 && Math.abs(activeHero.y3d - ((es ? es.floor : 0) * 3.6)) < 1.6;
      return riding || inside;
    }));
    const tenseMGs = ["crisis_ransomware", "proxmox_drag", "director_shield", "tinder_ad", "patchpanel"];
    let mood = "chill";
    if (activeIsMirek) {
      mood = "swag";
    } else if (inElevCab) {
      mood = "elevator";
    } else if (
      state.crisisActive ||
      state.serverHealth < 50 ||
      state.directorStress >= 70 ||
      (MG.active && tenseMGs.includes(MG.currentType))
    ) {
      mood = "tense";
    } else if (
      MG.active ||
      state.directorStress >= 42 ||
      state.storyAct >= 3 ||
      state.tickets.length >= 3
    ) {
      mood = "busy";
    }
    SFX.setMusicMood(mood);
  }

  function toggleMusicUI() {
    if (!SFX || !SFX.toggleMusicMute) return;
    const musicMuted = SFX.toggleMusicMute();
    const bm = document.getElementById("btn-music");
    if (bm) {
      bm.textContent = musicMuted ? "🔇" : "🎵";
      bm.classList.toggle("muted", musicMuted);
      bm.title = musicMuted ? "Włącz muzykę (M)" : "Wycisz muzykę (M)";
    }
    const pm = document.getElementById("btn-pause-music");
    if (pm) pm.textContent = musicMuted ? "🎵 Muzyka: Wyciszona" : "🎵 Muzyka: Włączona";
  }

  function loop(ts) {
    try {
      if (!lastTs) lastTs = ts;
      const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsedSec += rawDt;

      _musicSyncAccum += rawDt;
      if (_musicSyncAccum >= 0.25) {
        _musicSyncAccum = 0;
        syncMusicMuffle();
        updateMusicMood();
      }

      const activePlay = state.running && !state.paused && !MG.active;
      if (_trkUseArrow && trkArrow && activePlay) {
        const diffA = Math.atan2(Math.sin(_trkTargetAng - _trkCurAng), Math.cos(_trkTargetAng - _trkCurAng));
        _trkCurAng += diffA * (1 - Math.exp(-10 * rawDt));
        trkArrow.style.transform = `rotate(${(_trkCurAng * 180 / Math.PI).toFixed(1)}deg)`;
      }
      if (state.cutsceneOpen) {
        updateCutscene(rawDt);
        W3D.update(rawDt, state, elapsedSec);
      } else if (state.dialogueOpen) {
        const ah = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (_activeDlgHero) {
          _activeDlgHero.talkAnimTimer = Math.max(_activeDlgHero.talkAnimTimer || 0, 1.5);
          _activeDlgHero.facePlayerTimer = Math.max(_activeDlgHero.facePlayerTimer || 0, 2.0);
        }
        if (_activeDlgNpc && ah) {
          _activeDlgNpc.talkAnimTimer = Math.max(_activeDlgNpc.talkAnimTimer || 0, 1.5);
          _activeDlgNpc.talkingToPlayerTimer = 1.5;
          _activeDlgNpc.facePlayerTimer = 2.0;
          _activeDlgNpc.facePlayerX = ah.x3d;
          _activeDlgNpc.facePlayerZ = ah.z3d;
        }
        W3D.update(rawDt, state, elapsedSec);
      } else if (activePlay) {
        const dt = rawDt * state.speed;
        updateSimulation(dt);
        uiAccum += rawDt;
        if (uiAccum >= 0.12) {
          uiAccum = 0;
          updateHUD();
          updateCrewCardsUI();
          renderTicketsUI();
          updateTrackerHUD();
        }
        W3D.update(rawDt, state, elapsedSec);
      } else if (_modalFrameDirty) {
        _modalFrameDirty = false;
        modalRenderAccum = 0;
        W3D.update(0.016, state, elapsedSec);
      }
    } catch (err) {
      console.error("LOOP:", err);
    } finally {
      requestAnimationFrame(loop);
    }
  }

  function updateSimulation(dt) {
    if (state.storyToastTimer > 0) {
      state.storyToastTimer -= dt;
      if (state.storyToastTimer <= 0 && storyToast) storyToast.classList.add("hidden");
    }
    if (state.accessToastTimer > 0) {
      state.accessToastTimer -= dt;
      if (state.accessToastTimer <= 0) accessToast.classList.add("hidden");
    }
    if (state.kingaTalkCooldown > 0) state.kingaTalkCooldown = Math.max(0, state.kingaTalkCooldown - dt);
    state.coffeeCooldown = WorldInteract.getAll().find(o => o.id === "base501")?.cooldown || 0;
    if (state.serverShieldTimer > 0) state.serverShieldTimer = Math.max(0, state.serverShieldTimer - dt);

    if (state.storyMode && S) {
      // Spokojny tryb fabularny: ZERO losowego nawalania zadaniami i ZERO przegrywania przez bezczynność!
      const act = S.ACTS.find((a) => a.num === state.storyAct) || S.ACTS[0];
      if (act && typeof act.timeEnd === "number" && state.gameMinutes < act.timeEnd - 4) {
        state.gameMinutes = Math.min(act.timeEnd - 4, state.gameMinutes + dt * 0.16);
      }
      updateElevatorSystem(dt);
      state.heroes.forEach((h) => updateHero(h, dt));
      resolveCharacterSeparation();
      return;
    }

    const dayCfg = D.DAYS[state.dayIndex];

    state.gameMinutes += dt * GAME_MIN_PER_REAL_SEC;
    if (state.gameMinutes >= SHIFT_END_MIN) {
      state.gameMinutes = SHIFT_END_MIN;
      endGame(true, "Przetrwałeś zmianę do 15:30! Ekipa może iść do domu.");
      return;
    }

    if (state.dayIndex === 4 && !state.fridayRushDone && state.gameMinutes >= 15 * 60 + 15) {
      state.fridayRushDone = true;
      addLog("Wybiła 15:15 w piątek i cały budynek nagle przypomniał sobie o awariach przed weekendem!", "bad", "Piątek 15:15");
      spawnTicket();
      spawnTicket();
    }

    if (state.serverShieldTimer > 0) state.serverShieldTimer = Math.max(0, state.serverShieldTimer - dt);

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      if (state.pendingCrisis) {
        spawnTicket(state.pendingCrisis);
        state.pendingCrisis = null;
        kingaBanner.classList.add("hidden");
      } else {
        spawnTicket();
      }
      state.spawnTimer = Math.max(17, (28 - state.dayIndex * 2.2) / dayCfg.spawnRate);
    }

    state.kingaWarningTimer -= dt;
    if (state.kingaWarningTimer <= 0) {
      state.kingaWarningTimer = 62;
      const crisisPool = D.TICKETS.filter((t) => t.category === "server" || t.category === "bureaucracy");
      const nextCrisis = crisisPool[Math.floor(Math.random() * crisisPool.length)];
      state.pendingCrisis = nextCrisis;
      SFX.kingaGossip();
      const msg = nextCrisis.gossip || `Za chwilę coś się wydarzy wokół „${nextCrisis.headline || nextCrisis.title}”.`;
      kingaBannerText.textContent = msg;
      kingaBanner.classList.remove("hidden");
      addLog(msg, "kinga", "Kinga");
    }

    state.auditTimer -= dt * dayCfg.auditFreq;
    if (state.auditTimer <= 0) {
      state.auditTimer = 65;
      if (state.auditScore < 65) {
        state.directorStress = Math.min(100, state.directorStress + 14);
        SFX.alarm();
        addLog("Audyt KRI/IOD nie wyszedł najlepiej — Dyrektor dopytuje, co się dzieje (+14% stresu).", "bad", "Audyt IOD");
      } else {
        state.budget += 10;
        addLog("Audyt KRI/IOD przeszedł wzorowo i bez jednej uwagi (+10 pkt).", "good", "Audyt IOD");
      }
    }

    for (let i = state.tickets.length - 1; i >= 0; i--) {
      const t = state.tickets[i];
      if (!t || t.isStoryPlaceholder) continue;
      t.timeLeft -= dt;
      // Ciągła presja na Stres Dyrektora za nieobsłużone zgłoszenia (zero wygrywania przy bezczynności!)
      const someoneWorking = state.heroes.some((h) => h.aiPhase === "working" && h.workingTicketId === t.id);
      if (!someoneWorking) {
        const urgent = (t.timeLeft / t.maxTime < 0.35) || t.roomId === "f1_dyrektor";
        const stressRate = (0.14 + (urgent ? 0.25 : 0)) * dayCfg.decayMult * (state.upgrades.has("up_kri") ? 0.8 : 1.0);
        state.directorStress = Math.min(100, state.directorStress + stressRate * dt);
        if (t.category === "ad" || t.category === "bureaucracy") {
          state.auditScore = Math.max(0, state.auditScore - 0.08 * dayCfg.auditFreq * dt);
        }
      }
      if (t.timeLeft <= 0) {
        state.tickets.splice(i, 1);
        failTicket(t);
      }
    }

    if (state.serverHealth <= 0) {
      endGame(false, "WYBUCH SERWEROWNI! Proxmox i macierze PowerVault padły na Amen.");
      return;
    }
    if (state.directorStress >= 100) {
      endGame(false, "DYSCYPLINARKA! Stres Dyrektora osiągnął 100%.");
      return;
    }

    updateElevatorSystem(dt);
    state.heroes.forEach((h) => updateHero(h, dt));
    resolveCharacterSeparation();
  }

  function updateCrewCardsUI() {
    const ah = state.heroes.find((h) => h.id === state.selectedHeroId);
    if (ah && ahcRing && ahcAvatar && ahcName && ahcFloor && ahcStatus && ahcKey && ahcSkillBtn) {
      const en = Math.max(0, Math.min(100, Math.round(ah.energy)));
      const rCol = en < 28 ? "#ef4444" : ah.color;
      ahcRing.style.background = `conic-gradient(${rCol} ${en}%, rgba(148,163,184,0.18) 0)`;
      if (_ahcHeroId !== ah.id) {
        _ahcHeroId = ah.id;
        ahcAvatar.innerHTML = getHeroSVG(ah, 42);
      }
      ahcKey.textContent = ah.key;
      ahcName.textContent = ah.name;
      ahcFloor.textContent = getHeroFloorLabel(ah, false);
      ahcStatus.textContent = getHeroStatusText(ah);
      ahcSkillBtn.disabled = ah.cooldown > 0;
      ahcSkillBtn.classList.toggle("cd", ah.cooldown > 0);
      ahcSkillBtn.textContent = ah.cooldown > 0 ? `⏳ ${Math.ceil(ah.cooldown)}s` : `⚡ PPM`;
      ahcSkillBtn.title = `${ah.activeName}: ${ah.activeDesc} (Prawy przycisk myszy)`;
    }
    if (state.wheelOpen) updateWheelCenter();
    state.heroes.forEach((h) => {
      const cstatus = document.getElementById(`cstatus-${h.id}`);
      if (cstatus) cstatus.textContent = getHeroStatusText(h);
      const flPill = document.getElementById(`cfloor-${h.id}`);
      if (flPill) flPill.textContent = getHeroFloorLabel(h, true);
      const ring = document.getElementById(`cring-${h.id}`);
      if (ring) {
        const en = Math.max(0, Math.min(100, Math.round(h.energy)));
        const rCol = en < 28 ? "#ef4444" : h.color;
        ring.style.background = `conic-gradient(${rCol} ${en}%, rgba(148,163,184,0.18) 0)`;
      }
      if (h.id === "mirek") {
        const nicBar = document.getElementById(`cbar-nic-${h.id}`);
        if (nicBar) nicBar.style.width = `${Math.round(h.nicotine)}%`;
      }
      const skBtn = document.getElementById(`cskill-${h.id}`);
      if (skBtn) {
        skBtn.disabled = h.cooldown > 0;
        skBtn.textContent = h.cooldown > 0 ? `${Math.ceil(h.cooldown)}s` : "⚡";
      }
      const card = document.getElementById(`crew-card-${h.id}`);
      if (card) card.classList.toggle("afk", h.afk);
    });
  }

  function updateHUD() {
    const r = ensureHudRefs();
    const dayTxt = state.storyMode ? "KAMPANIA" : D.DAYS[state.dayIndex].name.toUpperCase();
    const clkTxt = formatTime(state.gameMinutes);
    if (r.dayName.textContent !== dayTxt) r.dayName.textContent = dayTxt;
    if (r.clockVal.textContent !== clkTxt) r.clockVal.textContent = clkTxt;

    if (r.simMetrics) r.simMetrics.classList.toggle("hidden", state.storyMode);
    if (r.campaignMetrics) r.campaignMetrics.classList.toggle("hidden", !state.storyMode);
    if (r.btnShop) r.btnShop.classList.toggle("hidden", state.storyMode);

    if (state.storyMode) {
      const s = Math.round(state.serverHealth);
      const d = Math.round(state.paramD);
      const m = Math.round(state.paramM);
      const p = Math.round(state.paramP);
      const z = Math.round(state.paramZ);
      const setBar = (valEl, barEl, val, cls) => {
        if (!valEl || !barEl) return;
        const txt = String(val);
        if (valEl.textContent !== txt) {
          valEl.textContent = txt;
          barEl.style.width = `${val}%`;
          barEl.className = `hud-bar-fill ${cls}`;
        }
      };
      setBar(r.sVal, r.sBar, s, s < 30 ? "red" : s < 60 ? "yellow" : "green");
      setBar(r.dVal, r.dBar, d, d >= 65 ? "green" : "blue");
      setBar(r.mVal, r.mBar, m, m < 40 ? "red" : m < 70 ? "yellow" : "green");
      setBar(r.pVal, r.pBar, p, p > 70 ? "red" : p > 35 ? "yellow" : "green");
      setBar(r.zVal, r.zBar, z, z < 35 ? "red" : z < 55 ? "yellow" : "blue");
      updateChapterCard();
      return;
    }

    const srv = Math.round(state.serverHealth);
    const str = Math.round(state.directorStress);
    const aud = Math.round(state.auditScore);

    const srvTxt = `${srv}%`, strTxt = `${str}%`, audTxt = `${aud}%`, budTxt = `${state.budget} pkt`;
    if (r.serverVal.textContent !== srvTxt) {
      r.serverVal.textContent = srvTxt;
      r.serverBar.style.width = srvTxt;
      r.serverBar.className = `hud-bar-fill ${srv < 30 ? "red" : srv < 60 ? "yellow" : "green"}`;
    }
    if (r.stressVal.textContent !== strTxt) {
      r.stressVal.textContent = strTxt;
      r.stressBar.style.width = strTxt;
      r.stressBar.className = `hud-bar-fill ${str > 75 ? "red" : str > 45 ? "yellow" : "green"}`;
    }
    if (r.auditVal.textContent !== audTxt) {
      r.auditVal.textContent = audTxt;
      r.auditBar.style.width = audTxt;
    }
    if (r.budgetVal.textContent !== budTxt) r.budgetVal.textContent = budTxt;
    updateChapterCard();
  }

  function openPauseMenu() {
    if (!state.running || MG.active || state.dialogueOpen || state.cutsceneOpen) return;
    state.paused = true;
    if (cluesModal) cluesModal.classList.add("hidden");
    document.getElementById("pause-day-info").textContent = state.storyMode
      ? `${(S && S.TITLE) || "Kampania"} • Akt ${state.storyAct}/${S ? S.ACTS.length : 5} • ${formatTime(state.gameMinutes)}`
      : `${D.DAYS[state.dayIndex].name} • ${formatTime(state.gameMinutes)}`;
    pauseModal.classList.remove("hidden");
    syncMusicMuffle();
  }

  function openCluesModal() {
    if (!state.storyMode || !S || !cluesModal || state.dialogueOpen || MG.active || state.cutsceneOpen) return;
    state.paused = true;
    pauseModal.classList.add("hidden");
    const allClues = Object.values(S.CLUES);
    const badge = document.getElementById("clues-count-badge");
    if (badge) badge.textContent = `${state.clues.size} / ${allClues.length}`;
    const listEl = document.getElementById("clues-list");
    if (listEl) {
      listEl.innerHTML = allClues.map((cl) => {
        const found = state.clues.has(cl.id);
        return `
          <div class="clue-row ${found ? "" : "locked"}">
            <div class="clue-row-icon">${found ? cl.icon : "❔"}</div>
            <div>
              <div class="clue-row-title">${escapeHtml(found ? cl.title : "Nieodkryty trop")}</div>
              <div class="clue-row-desc">${escapeHtml(found ? cl.desc : "Prowadź rozmowy i rozwiązuj kolejne sceny fabularne, aby odkryć tę poszlakę.")}</div>
            </div>
          </div>
        `;
      }).join("");
    }
    const decEl = document.getElementById("clues-decisions");
    if (decEl) {
      decEl.innerHTML = state.decisions.length
        ? state.decisions.map((d) => `<div class="clue-dec-item"><strong>${escapeHtml(d.time)} · Akt ${d.act}</strong> — ${escapeHtml(d.text)}</div>`).join("")
        : `<div class="clue-dec-empty">Brak zapisanych decyzji — przed Tobą pierwsze wybory!</div>`;
    }
    const endListEl = document.getElementById("clues-endings");
    if (endListEl && S.ENDINGS) {
      const secOk = isSecretEndingUnlocked();
      endListEl.innerHTML = Object.entries(S.ENDINGS).map(([eid, eObj]) => {
        const isSec = eid === "secret";
        return `
          <div class="clue-row ${isSec && !secOk ? "locked" : ""}">
            <div class="clue-row-icon">${isSec ? (secOk ? "🌟" : "🔒") : "🏆"}</div>
            <div>
              <div class="clue-row-title">${escapeHtml(eObj.title)} (${escapeHtml(eObj.grade)})</div>
              <div class="clue-row-desc">${escapeHtml(eObj.condition || eObj.subtitle)}${isSec ? (secOk ? " — ODBLOKOWANE!" : ` — postęp: ${state.clues.size}/5 tropów, Audyt ${Math.round(state.auditScore)}%`) : ""}</div>
            </div>
          </div>
        `;
      }).join("");
    }
    const tabBtns = document.querySelectorAll("#clues-tabs .clues-tab");
    tabBtns.forEach((tb) => {
      tb.onclick = () => {
        SFX.click();
        tabBtns.forEach((b) => b.classList.toggle("active", b === tb));
        ["clues", "decisions", "endings"].forEach((k) => {
          const pane = document.getElementById(`clues-tab-${k}`);
          if (pane) pane.classList.toggle("hidden", k !== tb.dataset.ctab);
        });
      };
    });
    if (tabBtns[0]) tabBtns[0].click();
    cluesModal.classList.remove("hidden");
    syncMusicMuffle();
  }

  function closeCluesModal() {
    if (!cluesModal) return;
    cluesModal.classList.add("hidden");
    state.paused = false;
    syncMusicMuffle();
  }

  function resumeFromPauseMenu() {
    pauseModal.classList.add("hidden");
    state.paused = false;
    syncMusicMuffle();
    enterFullscreen();
  }

  function exitToMainMenu() {
    if (_activeCutscene) { _activeCutscene = null; if (W3D.clearCutsceneCamera) W3D.clearCutsceneCamera(); }
    _stopDlgTypewriter();
    state.cutsceneOpen = false;
    if (cutsceneOverlay) cutsceneOverlay.classList.add("hidden");
    const ctrlHintExit = document.getElementById("controls-hint");
    if (ctrlHintExit) ctrlHintExit.classList.remove("hidden");
    const crossExit = document.getElementById("fpp-crosshair");
    if (crossExit) crossExit.classList.remove("hidden");
    state.running = false;
    state.paused = false;
    state.dialogueOpen = false;
    pauseModal.classList.add("hidden");
    if (cluesModal) cluesModal.classList.add("hidden");
    if (dialogueModal) dialogueModal.classList.add("hidden");
    _activeDlgHero = null;
    _activeDlgNpc = null;
    _stopDlgTypewriter();
    if (storyToast) storyToast.classList.add("hidden");
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    exitFullscreen();
    document.getElementById("start-modal").classList.remove("hidden");
    if (SFX.setMusicMood) SFX.setMusicMood("menu", true);
    syncMusicMuffle();
  }

  function openShop() {
    if (MG.active || state.dialogueOpen || state.cutsceneOpen) return;
    state.paused = true;
    pauseModal.classList.add("hidden");
    if (cluesModal) cluesModal.classList.add("hidden");
    document.getElementById("shop-budget-val").textContent = `${state.budget} pkt`;
    const grid = document.getElementById("shop-items-grid");
    grid.innerHTML = "";

    D.SHOP_ITEMS.forEach((item) => {
      const bought = state.upgrades.has(item.id);
      const card = document.createElement("div");
      card.className = `shop-item ${bought ? "bought" : ""}`;
      card.innerHTML = `
        <div>
          <div class="shop-item-title">${item.icon} ${item.name}</div>
          <div class="shop-item-desc">${item.desc}</div>
        </div>
        <button class="primary-btn" style="padding:7px 10px; font-size:12px;" ${bought || state.budget < item.cost ? "disabled" : ""}>
          ${bought ? "ZAKUPIONE ✓" : `Kup za ${item.cost} pkt`}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (bought || state.budget < item.cost) return;
        state.budget -= item.cost;
        state.upgrades.add(item.id);
        SFX.stamp();
        if (item.effect === "network_shield") state.serverHealth = Math.min(100, state.serverHealth + 15);
        if (item.effect === "server_speed") state.serverHealth = Math.min(100, state.serverHealth + 20);
        if (item.effect === "coffee_boost") state.heroes.forEach((h) => (h.energy = 100));
        if (item.effect === "audit_boost") state.auditScore = Math.min(100, state.auditScore + 15);
        addLog(`Ekipa ma nowe ulepszenie: ${item.name}.`, "good", "Zakup IT");
        openShop();
      });
      grid.appendChild(card);
    });

    document.getElementById("shop-modal").classList.remove("hidden");
    syncMusicMuffle();
  }

  function closeShop() {
    document.getElementById("shop-modal").classList.add("hidden");
    state.paused = false;
    syncMusicMuffle();
  }

  function startDay(dayIdx, storyEnabled = !!S) {
    state.storyMode = !!(storyEnabled && S);
    state.dayIndex = dayIdx;
    state.running = true;
    state.paused = false;
    state.selectedHeroId = "maciek";
    const firstAct = state.storyMode && S && S.ACTS && S.ACTS[0];
    state.gameMinutes = (firstAct && typeof firstAct.timeStart === "number") ? firstAct.timeStart : SHIFT_START_MIN;
    state.serverHealth = state.storyMode ? 70 : 100;
    state.directorStress = 10;
    state.auditScore = 85;
    state.budget = 30;
    state.paramD = 0;
    state.paramM = 70;
    state.paramP = 0;
    state.paramZ = 50;
    state.relations = { ID: 50, IJ: 50, IM: 50, I2: 50, IK: 50, II: 50, IE: 50 };
    state.appliedRelEffects.clear();
    state.tickets = [];
    lastTicketSig = "";
    state.activeChallenge = null;
    state.storyAct = 1;
    state.canonStage = 0;
    state.activeMainQuestId = state.storyMode && S && S.QUESTS && S.QUESTS.length ? S.QUESTS[0].id : null;
    state.trackedQuestId = state.activeMainQuestId;
    state.questMarkerTargets = [];
    state.completedQuests.clear();
    state.clues.clear();
    state.flags.clear();
    state.decisions = [];
    state.endingId = null;
    state.dialogueOpen = false;
    _stopDlgTypewriter();
    state.cutsceneOpen = false;
    _activeCutscene = null;
    if (W3D.clearCutsceneCamera) W3D.clearCutsceneCamera();
    if (cutsceneOverlay) cutsceneOverlay.classList.add("hidden");
    state.storyToastTimer = 0;
    if (dialogueModal) dialogueModal.classList.add("hidden");
    _activeDlgHero = null;
    _activeDlgNpc = null;
    _stopDlgTypewriter();
    if (storyToast) storyToast.classList.add("hidden");
    if (cluesModal) cluesModal.classList.add("hidden");
    state.upgrades.clear();
    state.spawnTimer = 14.0;
    state.auditTimer = 50;
    state.kingaWarningTimer = 38;
    state.coffeeCooldown = 0;
    for (const device of WorldInteract.getAll()) {
      if (device.kind === "kitchen_coffee" || device.kind === "microwave") {
        device.pulse = device.cooldown = device.animDelay = 0;
        device.ready = device.playerBrew = false;
      }
    }
    state.kingaVisionTimer = 0;
    state.kingaVisionRooms = [];
    state.crisisActive = false;
    state.crisisTimer = Math.max(45, 72 - dayIdx * 8);
    state.cheesecakeUsed = false;
    syncQuestMarkerTargets();
    state.pendingCrisis = null;
    state.fridayRushDone = false;
    state.lastCardFloorNotified = -1;
    state.stats = { closedTickets: 0, failedTickets: 0, smokes: 0, mealPreps: 0, trivialDumped: 0, minigamesWon: 0 };

    state.logEntries = [];
    if (eventLogEl) eventLogEl.innerHTML = "";
    if (bookModal) bookModal.classList.add("hidden");
    state.bookOpen = false;
    closeGTAWheel(false);
    kingaBanner.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    accessToast.classList.add("hidden");
    coffeePrompt.classList.add("hidden");
    document.getElementById("start-modal").classList.add("hidden");
    document.getElementById("end-modal").classList.add("hidden");
    pauseModal.classList.add("hidden");
    if (SFX.musicRunning && SFX.setMusicMood) SFX.setMusicMood("chill", true);
    syncMusicMuffle();

    W3D.getCollectibles().forEach((c) => (c.collected = false));
    const startsWithPrologue = state.storyMode && S?.QUESTS[0]?.id === "p01";
    document.body.classList.toggle("campaign", state.storyMode);
    W3D.setPrologueVisitors(startsWithPrologue);
    initHeroes();
    state.elevators = [
      { floor: 5, targetFloor: 5, doorsClosed: false, ridePhase: "idle", rideTimer: 0, ridingHeroId: null, stage: "idle", queue: [] },
      { floor: 1, targetFloor: 1, doorsClosed: false, ridePhase: "idle", rideTimer: 0, ridingHeroId: null, stage: "idle", queue: [] }
    ];
    state.activeElevatorIdx = 0;
    updateSelectionUI();
    _lastChapterSig = "";
    if (state.storyMode && S) {
      syncStoryMarkers();
      renderTicketsUI();
      updateCrewCardsUI();
      updateTrackerHUD();
      updateHUD();
      const activeH = state.heroes.find((h) => h.id === state.selectedHeroId);
      if (activeH) {
        if (W3D.setCameraYaw) W3D.setCameraYaw(activeH.rotY);
        updateInteractionUI(activeH);
      }
      const act1 = S.ACTS[0];
      const showIntroToast = () => {
        if (startsWithPrologue) {
          const openingQuest = S.QUESTS[0];
          const scene = `${formatTime(state.gameMinutes)} • ${openingQuest.locationHint}`;
          showStoryToast(scene, openingQuest.actionLabel);
          addLog(openingQuest.summary, "info", "Prolog");
        } else {
          showStoryToast(`AKT 1 / ${S.ACTS.length}`, act1.title);
          addLog(act1.summary, "kinga", `Akt 1: ${act1.title}`);
        }
      };
      if (startsWithPrologue) {
        playCutscene("cs_prolog", showIntroToast);
      } else if (CS && CS.cs_intro) {
        playCutscene("cs_intro", showIntroToast);
      } else {
        showIntroToast();
      }
    } else {
      updateCrewCardsUI();
      updateHUD();
      addLog(`${D.DAYS[dayIdx].desc} Ekipa zaczyna dzień na piętrach 0, 1, 2 i 5.`, "info", `Odcinek ${dayIdx + 1}: ${D.DAYS[dayIdx].subtitle}`);
      if (dayIdx === 0) {
        const canonTpl = D.TICKETS.find((t) => t.id === "t_dok_ploter");
        const juniorTpl = D.TICKETS.find((t) => t.id === "t_fin_kabel");
        spawnTicket(canonTpl || null);
        spawnTicket(juniorTpl || null);
      } else {
        spawnTicket();
        spawnTicket();
      }
    }
    enterFullscreen();
  }

  function endGame(victory, reason, storyEnd = null) {
    state.running = false;
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    coffeePrompt.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    if (dialogueModal) dialogueModal.classList.add("hidden");
    _activeDlgHero = null;
    _activeDlgNpc = null;
    _stopDlgTypewriter();
    if (storyToast) storyToast.classList.add("hidden");
    if (cluesModal) cluesModal.classList.add("hidden");
    exitFullscreen();
    if (SFX.setMusicMood) SFX.setMusicMood(victory ? "victory" : "tense", true);
    if (SFX.setMusicMuffled) SFX.setMusicMuffled(!victory);
    const modal = document.getElementById("end-modal");
    if (storyEnd && state.storyMode) {
      document.getElementById("end-badge").textContent = storyEnd.badge;
      document.getElementById("end-title").textContent = storyEnd.title;
      document.getElementById("end-subtitle").textContent = storyEnd.subtitle;
      const gradeEl = document.getElementById("end-grade");
      gradeEl.textContent = storyEnd.grade;
      gradeEl.style.color = "#fbbf24";
      const totalClues = S ? Object.keys(S.CLUES).length : 5;
      const decHtml = state.decisions.slice(-3).map((d) => {
        const cleanTxt = d.text.length > 74 ? `${d.text.slice(0, 73).trim()}…` : d.text;
        return `<div class="end-stat full"><span>${escapeHtml(d.time)} · Akt ${d.act}</span><strong>${escapeHtml(cleanTxt)}</strong></div>`;
      }).join("");
      const secretNote = state.endingId === "secret"
        ? `<div class="end-stat full" style="border-color:#fbbf24;color:#fde68a;"><span>Warunek sekretnego finału</span><strong style="color:#fde68a;">Odblokowano (5/5 tropów, dowód USB, brak blefu, Audyt ≥90%)</strong></div>`
        : "";
      document.getElementById("end-stats").innerHTML = `
        <div class="end-stat"><span>Ukończone zadania:</span><strong>${state.completedQuests.size}</strong></div>
        <div class="end-stat"><span>Zebrane tropy 🔍:</span><strong>${state.clues.size}/${totalClues}</strong></div>
        <div class="end-stat"><span>Audyt KRI/IOD:</span><strong>${Math.round(state.auditScore)}%</strong></div>
        <div class="end-stat"><span>Stres Dyrektora:</span><strong>${Math.round(state.directorStress)}%</strong></div>
        ${secretNote}
        ${decHtml}
      `;
      document.getElementById("btn-next-day").style.display = "none";
      document.getElementById("btn-restart-day").textContent = "Zagraj historię ponownie (inne wybory) 🔄";
      modal.classList.remove("hidden");
      return;
    }
    document.getElementById("end-badge").textContent = victory ? "ZMIANA UKOŃCZONA" : "KRYZYS W CENTRALI";
    document.getElementById("end-title").textContent = victory ? "15:30 – PRZETRWAŁEŚ!" : "KONIEC GRY!";
    document.getElementById("end-subtitle").textContent = reason;

    let grade = "C";
    if (!victory) grade = "F";
    else if (state.directorStress < 30 && state.serverHealth > 75 && state.stats.failedTickets <= 1) grade = "S";
    else if (state.directorStress < 55 && state.serverHealth > 50) grade = "A";
    else if (state.directorStress < 80) grade = "B";

    const gradeEl = document.getElementById("end-grade");
    gradeEl.textContent = grade;
    gradeEl.style.color = victory ? "#fbbf24" : "#ef4444";

    document.getElementById("end-stats").innerHTML = `
      <div class="end-stat"><span>Zamknięte tickety:</span><strong>${state.stats.closedTickets}</strong></div>
      <div class="end-stat"><span>Zawalone tickety:</span><strong>${state.stats.failedTickets}</strong></div>
      <div class="end-stat"><span>Wypalone fajki Mirka:</span><strong>${state.stats.smokes}</strong></div>
      <div class="end-stat"><span>Pudełka zjedzone przez Jacka:</span><strong>${state.stats.mealPreps}</strong></div>
      <div class="end-stat"><span>Głupoty zrzucone na Maćka 2:</span><strong>${state.stats.trivialDumped}</strong></div>
      <div class="end-stat"><span>Wygrane mini-gry ⚡:</span><strong>${state.stats.minigamesWon}</strong></div>
    `;

    document.getElementById("btn-next-day").style.display = victory && state.dayIndex < D.DAYS.length - 1 ? "inline-block" : "none";
    modal.classList.remove("hidden");
  }

  function initApp() {
    W3D.init(sceneContainer, D);
    initHeroes();

    document.getElementById("btn-start-game").addEventListener("click", () => {
      SFX.init();
      if (SFX.startMusic) SFX.startMusic("chill");
      startDay(0, !!S);
      syncMusicMuffle();
    });
    const btnStartSim = document.getElementById("btn-start-sim");
    if (btnStartSim) btnStartSim.addEventListener("click", () => {
      SFX.init();
      if (SFX.startMusic) SFX.startMusic("chill");
      startDay(0, false);
      syncMusicMuffle();
    });
    document.getElementById("btn-next-day").addEventListener("click", () => startDay(Math.min(D.DAYS.length - 1, state.dayIndex + 1), false));
    document.getElementById("btn-restart-day").addEventListener("click", () => startDay(state.dayIndex, state.storyMode));

    document.getElementById("btn-resume-game").addEventListener("click", resumeFromPauseMenu);
    const btnPauseClues = document.getElementById("btn-pause-clues");
    if (btnPauseClues) btnPauseClues.addEventListener("click", openCluesModal);
    const btnChapterClues = document.getElementById("chapter-clues");
    if (btnChapterClues) btnChapterClues.addEventListener("click", openCluesModal);
    const btnCloseClues = document.getElementById("btn-close-clues");
    if (btnCloseClues) btnCloseClues.addEventListener("click", closeCluesModal);
    document.getElementById("btn-pause-shop").addEventListener("click", openShop);
    const btnPauseMusic = document.getElementById("btn-pause-music");
    if (btnPauseMusic) btnPauseMusic.addEventListener("click", toggleMusicUI);
    document.getElementById("btn-pause-mute").addEventListener("click", (e) => {
      const muted = SFX.toggleMute();
      e.target.textContent = muted ? "🔇 Dźwięk: Wyciszony" : "🔊 Dźwięk: Włączony";
      document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
    });
    document.getElementById("btn-exit-to-menu").addEventListener("click", exitToMainMenu);

    const btnCsNext = document.getElementById("btn-cs-next");
    if (btnCsNext) btnCsNext.addEventListener("click", advanceCutscene);
    const btnCsSkip = document.getElementById("btn-cs-skip");
    if (btnCsSkip) btnCsSkip.addEventListener("click", stopCutscene);

    document.getElementById("btn-exit-swag").addEventListener("click", () => {
      if (state.storyMode && getActiveMainQuest()?.id === "q2_mirek") {
        if (state.selectedHeroId === "mirek") {
          switchActiveHero("maciek");
          showStoryToast("PRZEŁĄCZONO NA [1] MAĆKA", "Podejdź do Mirka w Palarni albo kliknij [1]–[5]");
        } else {
          startStoryQuest("q2_mirek", false);
        }
      } else {
        openMirekSmokeNegotiation(null, null);
      }
    });

    if (btnOpenCrisis) {
      btnOpenCrisis.addEventListener("click", () => {
        if (!state.crisisActive) return;
        state.paused = true;
        MG.start("crisis_ransomware", {}, () => {
          state.paused = false;
          state.crisisActive = false;
          state.stats.minigamesWon++;
          state.budget += 40;
          state.directorStress = Math.max(0, state.directorStress - 10);
          state.auditScore = Math.min(100, state.auditScore + 8);
          crisisBanner.classList.add("hidden");
          addLog("Infekcja z Faktura_ZUS_2026.pdf.exe opanowana przez całą ekipę (+40 pkt).", "good", "Zwrot akcji");
        });
      });
    }

    document.getElementById("btn-pause").addEventListener("click", () => {
      if (state.paused) resumeFromPauseMenu();
      else openPauseMenu();
    });
    document.getElementById("btn-speed").addEventListener("click", (e) => {
      state.speed = state.speed === 1 ? 2 : 1;
      e.target.textContent = `${state.speed}x`;
      e.target.classList.toggle("active", state.speed === 2);
    });
    const btnMusic = document.getElementById("btn-music");
    if (btnMusic) btnMusic.addEventListener("click", toggleMusicUI);
    document.getElementById("btn-mute").addEventListener("click", (e) => {
      const muted = SFX.toggleMute();
      e.target.textContent = muted ? "🔇" : "🔊";
      e.target.classList.toggle("active", muted);
      const pm = document.getElementById("btn-pause-mute");
      if (pm) pm.textContent = muted ? "🔇 Dźwięk: Wyciszony" : "🔊 Dźwięk: Włączony";
    });
    document.getElementById("btn-shop").addEventListener("click", openShop);
    document.getElementById("btn-close-shop").addEventListener("click", closeShop);
    const btnBook = document.getElementById("btn-book");
    if (btnBook) btnBook.addEventListener("click", toggleBook);
    const btnCloseBook = document.getElementById("btn-close-book");
    if (btnCloseBook) btnCloseBook.addEventListener("click", closeBook);
    const ahcWheelBtn = document.getElementById("ahc-wheel-btn");
    if (ahcWheelBtn) ahcWheelBtn.addEventListener("click", () => {
      if (state.wheelOpen) closeGTAWheel(false);
      else openGTAWheel();
    });
    if (ahcSkillBtn) ahcSkillBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      triggerHeroSkill(state.selectedHeroId);
      updateCrewCardsUI();
    });
    if (gtaWheelOverlay) {
      gtaWheelOverlay.addEventListener("click", () => closeGTAWheel(false));
      gtaWheelOverlay.addEventListener("mousemove", (ev) => {
        if (!state.wheelOpen || !gtaWheelArena) return;
        const rect = gtaWheelArena.getBoundingClientRect();
        const dx = ev.clientX - (rect.left + rect.width / 2);
        const dy = ev.clientY - (rect.top + rect.height / 2);
        if (Math.hypot(dx, dy) < 52) return;
        let ang = Math.atan2(dy, dx) + Math.PI / 2;
        if (ang < 0) ang += Math.PI * 2;
        const idx = Math.round((ang / (Math.PI * 2)) * state.heroes.length) % state.heroes.length;
        if (state.heroes[idx]) setWheelFocus(state.heroes[idx].id);
      });
    }
    if (buildingViewport) {
      buildingViewport.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        if (!state.running || state.dialogueOpen || state.cutsceneOpen || MG.active || state.bookOpen) return;
        if (state.wheelOpen) { closeGTAWheel(false); return; }
        triggerHeroSkill(state.selectedHeroId);
        updateCrewCardsUI();
      });
    }
    document.getElementById("btn-cancel-minigame").addEventListener("click", () => {
      MG.close();
      state.paused = false;
      state.dialogueOpen = false;
      keysPressed.clear();
    });
    window.addEventListener("blur", () => keysPressed.clear());

    btnTalkHero.addEventListener("click", triggerNPCInteraction);
    btnDrinkCoffee.addEventListener("click", drinkCoffee);
    btnDoorAction.addEventListener("click", () => {
      const h = state.heroes.find((x) => x.id === state.selectedHeroId);
      if (h) handleDoorOrElevatorCall(h);
    });

    elevatorPanel.querySelectorAll(".elev-floor-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (h && !actionBusy(h)) {
          h.interactAnim = { type: "press_btn", timer: 0.45, maxTimer: 0.45 };
          startElevatorRide(h, Number(btn.dataset.floor));
        }
      });
    });

    window.addEventListener("keydown", (e) => {
      if (state.cutsceneOpen) {
        if (e.repeat) return;
        if (e.code === "Escape") { e.preventDefault(); stopCutscene(); }
        else if (e.code === "Enter" || e.code === "Space") { e.preventDefault(); advanceCutscene(); }
        return;
      }
      if (state.dialogueOpen) {
        if (e.repeat) return;
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          if (_dlgChoiceKeys[0]) _dlgChoiceKeys[0]();
        } else if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") {
          const idx = Number(e.key) - 1;
          if (_dlgChoiceKeys[idx]) _dlgChoiceKeys[idx]();
        }
        return;
      }
      if (["KeyE", "KeyC", "KeyF", "KeyG", "KeyR", "KeyV"].includes(e.code) &&
          actionBusy(state.heroes.find(h => h.id === state.selectedHeroId))) return;
      if (e.code === "KeyV" && !e.repeat && state.running && !state.paused && !MG.active && !state.bookOpen) {
        W3D.throwHeldItem(state.heroes.find(h => h.id === state.selectedHeroId));
        return;
      }
      keysPressed.add(e.code);
      if (e.code === "Tab" && state.running && !MG.active && !state.bookOpen) {
        e.preventDefault();
        if (!e.repeat) openGTAWheel();
        return;
      }
      if (e.code === "KeyM" && !e.repeat) {
        toggleMusicUI();
        return;
      }
      if (e.code === "KeyQ" && state.running && !MG.active) {
        const activeHero = state.heroes.find((x) => x.id === state.selectedHeroId);
        const seqNeedsQ = activeHero && activeHero.aiPhase === "working" && state.activeChallenge && state.activeChallenge.type === "sequence" && state.activeChallenge.steps[state.activeChallenge.step]?.key === "KeyQ";
        if (!seqNeedsQ) {
          if (!e.repeat) toggleBook();
          return;
        }
      }
      if (e.key >= "1" && e.key <= "5" && !state.storyMode && state.running && !MG.active && !state.bookOpen) {
        const hero = state.heroes[Number(e.key) - 1];
        if (hero) {
          closeGTAWheel(false);
          switchActiveHero(hero.id);
        }
      } else if (e.code === "KeyC" && !e.repeat && state.running && !MG.active && !state.bookOpen) {
        const activeHero = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (activeHero && activeHero.floor === W3D.COFFEE_POS.floor && Math.hypot(activeHero.x3d - W3D.COFFEE_POS.x, activeHero.z3d - W3D.COFFEE_POS.z) < 1.38) {
          drinkCoffee();
        }
      } else if ((e.code === "KeyQ" || e.code === "KeyR" || e.code === "KeyE") && state.running && !MG.active) {
        const activeHero = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (activeHero && activeHero.aiPhase === "working" && state.activeChallenge && state.activeChallenge.type === "sequence") {
          const curStep = state.activeChallenge.steps[state.activeChallenge.step];
          if (curStep && curStep.key === e.code) {
            advanceSequenceChallenge(activeHero);
            return;
          }
        }
        if (e.code === "KeyE") {
          if (e.repeat) return;
          if (activeHero && activeHero.aiPhase !== "working" && handleDoorOrElevatorCall(activeHero)) {
            return;
          }
          const fixBtn = document.getElementById("btn-do-fix");
          if (fixBtn) fixBtn.click();
        }
      } else if (e.code === "KeyG" && state.running && !MG.active) {
        const storyBtn = document.getElementById("btn-do-story");
        if (storyBtn) { storyBtn.click(); return; }
        const mgBtn = document.getElementById("btn-do-mg");
        if (mgBtn) mgBtn.click();
      } else if (e.code === "KeyF" && state.running && !MG.active) {
        triggerNPCInteraction();
      } else if (e.code === "Escape" && state.running && !MG.active) {
        if (state.wheelOpen) {
          closeGTAWheel(false);
        } else if (state.bookOpen) {
          closeBook();
        } else if (cluesModal && !cluesModal.classList.contains("hidden")) {
          closeCluesModal();
        } else if (!document.getElementById("shop-modal").classList.contains("hidden")) {
          closeShop();
        } else if (pauseModal.classList.contains("hidden")) {
          openPauseMenu();
        } else {
          resumeFromPauseMenu();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      keysPressed.delete(e.code);
      if (e.code === "Tab" && state.wheelOpen) {
        closeGTAWheel(true);
      }
    });

    requestAnimationFrame(loop);
  }

  initApp();
})();
