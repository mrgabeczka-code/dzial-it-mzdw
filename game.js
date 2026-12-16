// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Silnik 3D FPP
// Separacja postaci (brak stania w sobie!), ścieżki AI przez drzwi (brak przechodzenia przez ściany),
// 3 zróżnicowane wyzwania zadań (Terminal / Sekwencja / Triage), ekspres kawy i znajdźki!
// ============================================================================

(function () {
  const D = window.MZDW_DATA;
  const SFX = window.SFX;
  const MG = window.MiniGames;
  const W3D = window.World3D;

  const FLOOR_H = W3D.FLOOR_H;
  const SHIFT_START_MIN = 7 * 60 + 30;
  const SHIFT_END_MIN = 15 * 60 + 30;
  const GAME_MIN_PER_REAL_SEC = 0.9;
  const TICKET_DURATION_MULT = 2.4;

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
    spawnTimer: 18.0,
    auditTimer: 65,
    kingaWarningTimer: 26,
    kingaTalkCooldown: 0,
    pendingCrisis: null,
    fridayRushDone: false,
    accessToastTimer: 0,
    lastCardFloorNotified: -1,

    elevator: {
      floor: 1,
      targetFloor: 1,
      doorsClosed: false,
      ridePhase: "idle",
      rideTimer: 0,
      ridingHeroId: null
    },

    activeChallenge: null,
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
  const crewPanel = document.getElementById("crew-panel");
  const ticketsListEl = document.getElementById("tickets-list");
  const ticketBadgeEl = document.getElementById("ticket-count-badge");
  const eventLogEl = document.getElementById("event-log");
  const kingaBanner = document.getElementById("kinga-banner");
  const kingaBannerText = document.getElementById("kinga-banner-text");
  const crisisBanner = document.getElementById("crisis-banner");
  const btnOpenCrisis = document.getElementById("btn-open-crisis");
  const interactPrompt = document.getElementById("interact-prompt");
  const interactTitle = document.getElementById("interact-title");
  const interactActions = document.getElementById("interact-actions");
  const elevatorPanel = document.getElementById("elevator-panel");
  const elevDisplay = document.getElementById("elev-display");
  const accessToast = document.getElementById("access-toast");
  const swagOverlay = document.getElementById("swag-overlay");
  const pauseModal = document.getElementById("pause-menu-modal");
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

  function initHeroes() {
    const startPools = {
      maciek: ["f1_baza", "f2_zamowienia", "f1_kadry"],
      mirek: ["f0_palarnia", "f1_kadry", "f1_baza"],
      jacek: ["f1_serwerownia", "f5_drogi_prawne", "f2_projekty"],
      daniel: ["f5_dyrektor_audyt", "f2_finanse", "f1_baza"],
      maciek2: ["f0_recepcja", "f0_kancelaria", "f2_zamowienia"]
    };

    const usedSpots = [];
    state.heroes = D.HEROES.map((def, idx) => {
      const pool = startPools[def.id] || [def.homeRoom];
      const startRoomId = pool[Math.floor(Math.random() * pool.length)];
      const room = roomMap[startRoomId] || roomMap[def.homeRoom];
      const smokingStart = def.id === "mirek" && startRoomId === "f0_palarnia";

      // Bezpieczna pozycja w przedpokoju pokoju (z = 3.5..4.1), z dala od biurek i innych postaci!
      let sx = room.x + (room.outdoor ? 0 : (idx - 2) * 0.9);
      let sz = room.outdoor ? room.z : 3.6;
      if (!room.outdoor) {
        for (let tryN = 0; tryN < 8; tryN++) {
          const candX = room.x + ((tryN % 3) - 1) * 1.15;
          const candZ = 3.4 + Math.floor(tryN / 3) * 0.9;
          const clash = usedSpots.some((u) => u.fl === room.floor && Math.hypot(u.x - candX, u.z - candZ) < 0.9);
          if (!clash && !W3D.hitsObjectCollider(room.floor, candX, candZ)) {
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
        aiPhase: "idle",
        workingTicketId: null,
        workProgress: 0,
        energy: 100,
        nicotine: smokingStart ? 100 : 75,
        cooldown: 0,
        talkCooldown: 0,
        buffTimer: 0,
        smokeSpeedMult: 1.0,
        smokeEffectTimer: 0,
        busyTimer: 0,
        busyReason: "",
        mealPrepTimer: 65,
        afk: false,
        afkReason: "",
        isSmoking: smokingStart,
        smokeTimer: smokingStart ? 16 : 0,
        idleTimer: 0,
        isMoving: false
      };
    });
    renderCrewPanel();
  }

  function renderCrewPanel() {
    crewPanel.innerHTML = "";
    state.heroes.forEach((h) => {
      const card = document.createElement("div");
      card.className = `crew-card ${state.selectedHeroId === h.id ? "selected" : ""} ${h.afk ? "afk" : ""}`;
      card.id = `crew-card-${h.id}`;
      card.innerHTML = `
        <div class="crew-portrait">${getHeroSVG(h, 40)}</div>
        <div class="crew-info">
          <div class="crew-head">
            <span class="crew-name" style="color:${h.color}">${h.name}</span>
            <span class="crew-key">[${h.key}]</span>
          </div>
          <div class="crew-role">${h.title}</div>
          <div class="crew-status" id="cstatus-${h.id}">Gotowy</div>
          <div class="crew-bars">
            <div class="mini-bar-wrap" title="Energia / Skupienie">
              <div class="mini-bar-fill" id="cbar-en-${h.id}" style="width:100%; background:#10b981"></div>
            </div>
            ${h.id === "mirek" ? `
              <div class="mini-bar-wrap" title="Pasek Nikotyny Mirka">
                <div class="mini-bar-fill" id="cbar-nic-${h.id}" style="width:100%; background:#a855f7"></div>
              </div>
            ` : ""}
            <button class="skill-btn" id="cskill-${h.id}" title="${h.activeDesc}">⚡ Umiej.</button>
          </div>
        </div>
      `;
      card.addEventListener("click", () => switchActiveHero(h.id));
      const skillBtn = card.querySelector(`#cskill-${h.id}`);
      skillBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerHeroSkill(h.id);
      });
      crewPanel.appendChild(card);
    });
  }

  function switchActiveHero(heroId) {
    const hero = state.heroes.find((h) => h.id === heroId);
    if (!hero) return;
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
      if (!hero.isSmoking) {
        hero.aiPhase = hero.workingTicketId ? "working" : "idle";
        hero.targetRoomId = null;
      }
      W3D.triggerGTASwitch(hero);
      if (hero.id === "mirek" && hero.isSmoking) {
        SFX.swagBeat();
      }
    }
    updateSelectionUI();
  }

  function updateSelectionUI() {
    document.querySelectorAll(".crew-card").forEach((c) => {
      c.classList.toggle("selected", c.id === `crew-card-${state.selectedHeroId}`);
    });
  }

  function addLog(msg, type = "info") {
    const timeStr = formatTime(state.gameMinutes);
    const item = document.createElement("div");
    item.className = `log-item ${type}`;
    item.innerHTML = `<strong>[${timeStr}]</strong> ${msg}`;
    eventLogEl.prepend(item);
    while (eventLogEl.children.length > 35) {
      eventLogEl.removeChild(eventLogEl.lastChild);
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
      addLog(`🚬 Negocjacje w Palarni: Mirek wraca (prędkość x${mirek.smokeSpeedMult.toFixed(2)})!`, "good");
      if (thenRoomId) assignHeroToRoom(mirek, thenRoomId, thenTicketId);
    });
  }

  function assignHeroToRoom(hero, roomId, ticketId = null) {
    if (ticketId) {
      const t = state.tickets.find((tk) => tk.id === ticketId);
      if (t && !t.best.includes(hero.id)) {
        SFX.error();
        const allowed = t.best.map((id) => heroNameById[id]).join(" / ");
        addLog(`⛔ ${hero.name} nie ma uprawnień do "${t.title}". Wymagany: ${allowed}!`, "bad");
        return;
      }
    }

    if (hero.id === "mirek" && hero.isSmoking && roomId !== "f0_palarnia") {
      openMirekSmokeNegotiation(roomId, ticketId);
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

    if (hero.z3d > 2.2) hero.aiPhase = "to_corridor";
    else if (hero.z3d < -2.2) hero.aiPhase = "to_corridor_from_yard";
    else if (hero.floor !== roomMap[roomId].floor) hero.aiPhase = "to_elev_approach";
    else hero.aiPhase = "to_door";
  }

  function triggerHeroSkill(heroId) {
    const hero = state.heroes.find((h) => h.id === heroId);
    if (!hero || hero.cooldown > 0 || !state.running) return;
    SFX.success();

    const cdMult = state.upgrades.has("up_powershell") ? 0.75 : 1.0;
    hero.cooldown = Math.round(hero.activeCooldown * cdMult);

    if (hero.id === "maciek") {
      const eligible = state.tickets.filter((t) => t.best.includes("maciek") && roomMap[t.roomId].floor === hero.floor);
      eligible.slice(0, 2).forEach((t) => completeTicket(t.id, hero, 1.0));
      if (eligible.length === 0) {
        const anyMaciek = state.tickets.find((t) => t.best.includes("maciek"));
        if (anyMaciek) completeTicket(anyMaciek.id, hero, 1.0);
      }
      addLog("Maciek odpalił Skrypt PowerShell / USB Auto-Deploy!", "good");
    } else if (hero.id === "mirek") {
      const adTickets = state.tickets.filter((t) => t.category === "ad");
      adTickets.forEach((t) => completeTicket(t.id, hero, 1.2));
      addLog(`Mirek zrobił Szybki Reset w AD (${adTickets.length} tickety) i leci na dwór zapalić!`, "good");
      hero.nicotine = 100;
      state.stats.smokes++;
      assignHeroToRoom(hero, "f0_palarnia", null);
    } else if (hero.id === "jacek") {
      state.serverHealth = Math.min(100, state.serverHealth + 25);
      state.serverShieldTimer = 30;
      addLog("Jacek wdrożył klaster Proxmox (+25% Serwerowni, tarcza 30s)!", "good");
    } else if (hero.id === "daniel") {
      state.budget += 45;
      state.directorStress = Math.max(0, state.directorStress - 15);
      SFX.stamp();
      addLog("Daniel załatwił Wniosek o Nowy Sprzęt (+45 pkt Budżetu, -15% Stresu)!", "good");
    } else if (hero.id === "maciek2") {
      hero.buffTimer = 22;
      const trivials = state.tickets.filter((t) => t.category === "trivial" && roomMap[t.roomId].floor === hero.floor);
      trivials.forEach((t) => completeTicket(t.id, hero, 1.0));
      addLog("Maciek 2 odpalił Bieg z Tonerem (+100% prędkości na 22s)!", "good");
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
            addLog(`💻 Wykonano: ${c.label} (+48%)`, "good");
            if (hero.workProgress >= 1) completeTicket(ch.ticketId, hero, 1.0);
            else renderChallengeUI(hero);
          } else {
            SFX.error();
            hero.workProgress = Math.max(0, hero.workProgress - 0.15);
            addLog(`💥 Błędna komenda w terminalu (-15% postępu)!`, "bad");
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
            addLog(`📋 Dobra decyzja biurowa! (+55%)`, "good");
            if (hero.workProgress >= 1) completeTicket(ch.ticketId, hero, 1.0);
            else renderChallengeUI(hero);
          } else {
            SFX.error();
            hero.workProgress = Math.max(0, hero.workProgress - 0.15);
            addLog(`❌ Zła decyzja! (-15%)`, "bad");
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
    const t = state.tickets.find((tk) => tk.id === ticketId);
    if (!t) {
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
    if (st) {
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
    state.tickets.splice(idx, 1);

    state.stats.closedTickets++;
    if (t.category === "trivial" && hero && hero.id === "maciek2") state.stats.trivialDumped++;

    let stressDelta = t.reward.stress * bonusMult;
    let auditDelta = t.reward.audit * bonusMult;
    let serverDelta = t.reward.server * bonusMult;
    let budgetDelta = Math.round(t.reward.budget * bonusMult);

    if (hero && hero.id === "mirek" && t.category === "ad") auditDelta += 10;
    if (hero && hero.id === "daniel" && roomMap[t.roomId].floor === 5) stressDelta -= 6;

    state.directorStress = Math.max(0, Math.min(100, state.directorStress + stressDelta));
    state.auditScore = Math.max(0, Math.min(100, state.auditScore + auditDelta));
    state.serverHealth = Math.max(0, Math.min(100, state.serverHealth + serverDelta));
    state.budget += budgetDelta;

    SFX.success();
    addLog(`✅ ${hero ? hero.name : "Zespół"} zamknął: "${t.title}" (+${budgetDelta} pkt)`, "good");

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
    const stressMult = (state.upgrades.has("up_kri") ? 0.8 : 1.0) * 1.25;
    const srvMult = (state.upgrades.has("up_mikrotik") ? 0.75 : 1.0) * (state.serverShieldTimer > 0 ? 0.3 : 1.0) * 1.2;

    state.directorStress = Math.min(100, state.directorStress + ticket.penalty.stress * stressMult);
    state.serverHealth = Math.max(0, state.serverHealth - ticket.penalty.server * srvMult);
    state.auditScore = Math.max(0, state.auditScore - ticket.penalty.audit * 1.2);

    SFX.error();
    addLog(`❌ ZAWALONO: "${ticket.title}"! (+${Math.round(ticket.penalty.stress * stressMult)}% Stresu)`, "bad");
  }

  function launchMinigameForTicket(t) {
    const activeHero = state.heroes.find((h) => h.id === state.selectedHeroId);
    if (!activeHero || !t.best.includes(activeHero.id)) {
      SFX.error();
      const allowed = t.best.map((id) => heroNameById[id]).join(" / ");
      addLog(`⛔ Przełącz postać (1–5) na ${allowed}, aby uruchomić mini-grę!`, "bad");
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
          addLog("📋 Komplet 3/3 dokumentów bez błędów (+15 pkt Budżetu bonus)!", "good");
        }
        const msg = typeof res === "string" ? res : (res && res.cause ? `Rozwiązano: ${res.cause}` : "Ukończono bezbłędnie!");
        addLog(`⚡ MINI-GRA (${t.title}): ${msg}`, "good");
        completeTicket(t.id, activeHero, 1.5);
      },
      (errMsg) => {
        state.paused = false;
        state.directorStress = Math.min(100, state.directorStress + 10);
        addLog(`⚡ PORAŻKA: ${errMsg}`, "bad");
      }
    );
  }

  let lastTicketSig = "";

  function renderTicketsUI() {
    ticketBadgeEl.textContent = state.tickets.length;
    const sig = state.tickets.map((t) => t.id).join(",");

    if (sig !== lastTicketSig) {
      lastTicketSig = sig;
      ticketsListEl.innerHTML = "";

      state.tickets.forEach((t) => {
        const pct = Math.max(0, (t.timeLeft / t.maxTime) * 100);
        const rInfo = roomMap[t.roomId];
        const eligibleHeroes = state.heroes.filter((h) => t.best.includes(h.id));
        const allowedNames = eligibleHeroes.map((h) => h.name).join(" / ");

        const card = document.createElement("div");
        card.className = `ticket-card cat-${t.category}`;
        card.id = `tcard-${t.id}`;
        card.innerHTML = `
          <div class="ticket-top">
            <div>
              <div class="ticket-title">${t.title}</div>
              <div class="ticket-room">${rInfo.icon} Pokój ${rInfo.num} (${rInfo.floor === 0 ? "Parter" : rInfo.floor + "p"}) • <span class="t-sec">${Math.ceil(t.timeLeft)}s</span></div>
              <div class="ticket-room" style="color:#a7f3d0;">Wymagany: <strong>${allowedNames}</strong></div>
            </div>
          </div>
          <div class="ticket-timer-bar"><div class="ticket-timer-fill" style="width:${pct}%; background:${pct < 30 ? '#ef4444' : '#f59e0b'}"></div></div>
          <div class="ticket-actions">
            ${eligibleHeroes.map(h => `
              <button class="t-assign-btn best" data-hid="${h.id}">
                Wyślij: ${h.name} ★★★
              </button>
            `).join("")}
            ${t.minigame ? `<button class="t-minigame-btn" data-mg="1">⚡ RĘCZNIE (+50%)</button>` : ""}
          </div>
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
        const secEl = card.querySelector(".t-sec");
        const fillEl = card.querySelector(".ticket-timer-fill");
        if (secEl) secEl.textContent = `${Math.ceil(t.timeLeft)}s`;
        if (fillEl) {
          fillEl.style.width = `${pct}%`;
          fillEl.style.background = pct < 30 ? "#ef4444" : "#f59e0b";
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // KOLIZJE Z POSTACIAMI, SEPARACJA, OBIEKTY, SCHODY I WINDA
  // --------------------------------------------------------------------------
  function detectCurrentRoom(x, z, floor) {
    if (floor === 0 && z < -3.5 && Math.hypot(x - 6.5, z + 5.8) < 3.5) {
      return roomMap["f0_palarnia"];
    }
    if (z < 2.2) return null;
    for (const rid of Object.keys(roomMap)) {
      const r = roomMap[rid];
      if (r.outdoor) continue;
      const halfW = (r.width || 11.1) / 2;
      if (r.floor === floor && Math.abs(x - r.x) <= halfW) {
        return r;
      }
    }
    return null;
  }

  function hitsCharacterCollider(selfHero, nx, nz) {
    const minDist = 0.72;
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
      if (Math.hypot(npc.curX - nx, npc.curZ - nz) < 0.65) {
        return true;
      }
    }
    return false;
  }

  // Zależność separacji postaci: gwarantuje, że dwie postacie NIGDY nie stoją w sobie!
  function resolveCharacterSeparation() {
    const minSep = 0.85;
    for (let i = 0; i < state.heroes.length; i++) {
      const a = state.heroes[i];
      if (a.aiPhase === "working") continue;
      // Oddziel od innych bohaterów
      for (let j = i + 1; j < state.heroes.length; j++) {
        const b = state.heroes[j];
        if (b.aiPhase === "working") continue;
        if (a.floor !== b.floor) continue;
        const dx = a.x3d - b.x3d;
        const dz = a.z3d - b.z3d;
        const d = Math.hypot(dx, dz);
        if (d < minSep) {
          const nx = d > 0.01 ? dx / d : 1;
          const nz = d > 0.01 ? dz / d : 0;
          const push = (minSep - d) * 0.55;
          if (canStandAt(a.x3d + nx * push, a.z3d + nz * push, a, true)) {
            a.x3d += nx * push;
            a.z3d += nz * push;
          }
          if (canStandAt(b.x3d - nx * push, b.z3d - nz * push, b, true)) {
            b.x3d -= nx * push;
            b.z3d -= nz * push;
          }
        }
      }
      // Oddziel od NPC-ów (żeby żaden bohater nie stał wewnątrz NPC-a!)
      for (const npc of W3D.getNPCs()) {
        if (Math.round(npc.y / FLOOR_H) !== a.floor) continue;
        const dx = a.x3d - npc.curX;
        const dz = a.z3d - npc.curZ;
        const d = Math.hypot(dx, dz);
        if (d < 0.80) {
          const nx = d > 0.01 ? dx / d : 0;
          const nz = d > 0.01 ? dz / d : -1;
          const push = 0.82 - d;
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

    if (onMainFloor && W3D.hitsObjectCollider(h.floor, nx, nz)) return false;
    if (!ignoreCharCheck && onMainFloor && hitsCharacterCollider(h, nx, nz)) return false;

    if (h.floor === 0 && onMainFloor) {
      if (nz <= -2.0 && nz >= -2.7 && nx >= -7.2 && nx <= -4.8) return true;
      if (nz < -2.7 && nz >= -25.0 && nx >= -24.0 && nx <= 24.0) return true;
    }

    if (isFloorAccessible(h.floor) && nz >= -2.0 && nz <= 1.95 && nx >= -18.0 && nx <= 18.2 && onMainFloor) {
      return true;
    }

    if (isFloorAccessible(h.floor) && Math.abs(nx) < 1.2 && nz >= -4.6 && nz < -2.0 && onMainFloor && !state.elevator.doorsClosed) {
      return true;
    }

    if (isFloorAccessible(h.floor) && nz > 1.95 && nz < 2.55 && onMainFloor) {
      if (h.floor === 0) {
        if (Math.abs(nx + 6) < 0.85 || Math.abs(nx - 12) < 0.85) return true;
      } else {
        if (Math.abs(nx + 12) < 0.85 || Math.abs(nx) < 0.85 || Math.abs(nx - 12) < 0.85) return true;
      }
      return false;
    }

    if (isFloorAccessible(h.floor) && nz >= 2.55 && nz <= 11.1 && onMainFloor) {
      if (h.floor === 0) {
        const inBigRec = nx >= -17.0 && nx <= 5.0;
        const inKanc = nx >= 6.7 && nx <= 17.3;
        return inBigRec || inKanc;
      } else {
        const inLeft = nx >= -17.3 && nx <= -6.7;
        const inMid = nx >= -5.3 && nx <= 5.3;
        const inRight = nx >= 6.7 && nx <= 17.3;
        return inLeft || inMid || inRight;
      }
    }

    if (nx >= 18.2 && nx <= 19.0 && nz >= -1.0 && nz <= 1.0 && onMainFloor) {
      if (!isFloorAccessible(h.floor)) {
        if (state.accessToastTimer <= 0 && h.id === state.selectedHeroId) {
          SFX.cardBeep(false);
          showAccessToast(`⛔ Piętro ${h.floor}: Obca firma! Brak dostępu kartą MZDW.`, true);
        }
        return false;
      }
      if (h.floor > 0 && state.lastCardFloorNotified !== h.floor && h.id === state.selectedHeroId) {
        state.lastCardFloorNotified = h.floor;
        SFX.cardBeep(true);
        showAccessToast(`💳 Karta Dostępu MZDW: Otwarto Piętro ${h.floor}`, false);
      }
      return true;
    }

    if (nx >= 18.7 && nx <= 20.6 && nz >= -2.2 && nz <= 2.9 && (onMainFloor || h.activeFlightBase !== null)) {
      return true;
    }

    if (nx >= 20.55 && nx <= 23.35) {
      if (nz >= 0.45 && nz <= 2.95) {
        if (onMainFloor && h.floor < 6) return true;
        if (h.halfFloor !== null) return true;
        if (h.activeFlightBase !== null && Math.abs(h.y3d - (h.activeFlightBase * FLOOR_H + ((nx - 20.55) / 2.75) * (FLOOR_H / 2))) < 1.5) return true;
      }
      if (nz >= -2.2 && nz <= -0.1) {
        if (onMainFloor && h.floor > 0) return true;
        if (h.halfFloor !== null) return true;
        if (h.activeFlightBase !== null && Math.abs(h.y3d - ((h.activeFlightBase + 0.5) * FLOOR_H + ((23.3 - nx) / 2.75) * (FLOOR_H / 2))) < 1.5) return true;
      }
    }

    if (nx >= 23.25 && nx <= 24.75 && nz >= -2.2 && nz <= 2.9 && (h.halfFloor !== null || h.activeFlightBase !== null)) {
      return true;
    }

    return false;
  }

  function updateStairHeight(h) {
    if (h.x3d < 20.55) {
      if (h.activeFlightBase !== null) {
        h.floor = Math.max(0, Math.min(6, Math.round(h.y3d / FLOOR_H)));
        h.activeFlightBase = null;
      }
      h.halfFloor = null;
      h.y3d = h.floor * FLOOR_H;
      if (state.elevator.ridePhase === "idle" && isFloorAccessible(h.floor)) {
        state.elevator.floor = h.floor;
        state.elevator.targetFloor = h.floor;
      }
    } else if (h.x3d > 23.3) {
      if (h.activeFlightBase !== null) {
        h.halfFloor = h.activeFlightBase;
        h.activeFlightBase = null;
      }
      if (h.halfFloor !== null) {
        h.y3d = (h.halfFloor + 0.5) * FLOOR_H;
      }
    } else {
      if (h.z3d >= 0.45) {
        if (h.activeFlightBase === null) {
          h.activeFlightBase = h.halfFloor !== null ? h.halfFloor : h.floor;
          h.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (h.x3d - 20.55) / 2.75));
        h.y3d = h.activeFlightBase * FLOOR_H + t * (FLOOR_H / 2);
      } else if (h.z3d <= -0.1) {
        if (h.activeFlightBase === null) {
          h.activeFlightBase = h.halfFloor !== null ? h.halfFloor : Math.max(0, h.floor - 1);
          h.halfFloor = null;
        }
        const t = Math.max(0, Math.min(1, (23.3 - h.x3d) / 2.75));
        h.y3d = (h.activeFlightBase + 0.5) * FLOOR_H + t * (FLOOR_H / 2);
      }
      h.floor = Math.max(0, Math.min(6, Math.round(h.y3d / FLOOR_H)));
    }
  }

  function startElevatorRide(h, newFloor) {
    if (!isFloorAccessible(newFloor)) {
      SFX.cardBeep(false);
      showAccessToast(`⛔ Piętro ${newFloor}: Obca firma! Brak dostępu.`, true);
      return;
    }
    if (newFloor === h.floor || state.elevator.ridePhase !== "idle") return;

    SFX.cardBeep(true);
    state.elevator.targetFloor = newFloor;
    state.elevator.ridingHeroId = h.id;
    state.elevator.doorsClosed = true;
    state.elevator.ridePhase = "closing";
    state.elevator.rideTimer = 0.45;
  }

  function updateElevatorSystem(dt) {
    const el = state.elevator;
    if (el.ridePhase === "idle") return;

    const rider = state.heroes.find((x) => x.id === el.ridingHeroId);
    if (el.ridePhase === "closing") {
      el.rideTimer -= dt;
      if (el.rideTimer <= 0) el.ridePhase = "moving";
    } else if (el.ridePhase === "moving") {
      const diff = el.targetFloor - el.floor;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 3.0);
      el.floor += step;
      if (rider) {
        rider.y3d = el.floor * FLOOR_H;
        rider.floor = Math.round(el.floor);
      }
      if (Math.abs(el.targetFloor - el.floor) < 0.02) {
        el.floor = el.targetFloor;
        if (rider) {
          rider.floor = el.targetFloor;
          rider.y3d = el.targetFloor * FLOOR_H;
        }
        el.doorsClosed = false;
        el.ridePhase = "opening";
        el.rideTimer = 0.45;
        SFX.elevatorDing();
      }
    } else if (el.ridePhase === "opening") {
      el.rideTimer -= dt;
      if (el.rideTimer <= 0) {
        el.ridePhase = "idle";
        el.ridingHeroId = null;
      }
    }
  }

  function updateActiveHeroManual(h, dt) {
    if (state.elevator.ridePhase !== "idle" && state.elevator.ridingHeroId === h.id) {
      h.isMoving = false;
      updateInteractionUI(h);
      return;
    }

    let moveFwd = 0;
    let moveRight = 0;
    if (keysPressed.has("KeyW") || keysPressed.has("ArrowUp")) moveFwd += 1;
    if (keysPressed.has("KeyS") || keysPressed.has("ArrowDown")) moveFwd -= 1;
    if (keysPressed.has("KeyD") || keysPressed.has("ArrowRight")) moveRight += 1;
    if (keysPressed.has("KeyA") || keysPressed.has("ArrowLeft")) moveRight -= 1;

    if (h.busyTimer > 0) {
      h.isMoving = false;
      updateInteractionUI(h);
      return;
    }

    if (moveFwd !== 0 || moveRight !== 0) {
      if (h.isSmoking) {
        h.isSmoking = false;
        h.smokeTimer = 0;
        swagOverlay.classList.add("hidden");
      }

      h.aiPhase = "idle";
      h.targetRoomId = null;
      h.workingTicketId = null;
      h.workProgress = 0;
      state.activeChallenge = null;
      h.isMoving = true;

      const yaw = W3D.getCameraYaw();
      const fwdX = -Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = -fwdZ;
      const rightZ = fwdX;

      let vx = fwdX * moveFwd + rightX * moveRight;
      let vz = fwdZ * moveFwd + rightZ * moveRight;
      const len = Math.hypot(vx, vz) || 1;
      vx /= len;
      vz /= len;

      const smokeMult = h.smokeEffectTimer > 0 ? h.smokeSpeedMult : 1.0;
      const speed = (4.8 + h.stats.speed * 0.03) * (h.buffTimer > 0 ? 1.8 : 1.0) * smokeMult;
      const nx = h.x3d + vx * speed * dt;
      const nz = h.z3d + vz * speed * dt;

      if (canStandAt(nx, h.z3d, h)) h.x3d = nx;
      if (canStandAt(h.x3d, nz, h)) h.z3d = nz;
      updateStairHeight(h);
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
    if (!h || state.coffeeCooldown > 0) return;
    state.coffeeCooldown = 25;
    h.energy = Math.min(100, h.energy + 35);
    h.buffTimer = 20;
    SFX.success();
    addLog(`☕ ${h.name} wypił Espresso z ekspresu w Bazie IT (+35% Energii, Szybkość x1.4)!`, "good");
  }

  function getNearbyNPC(h) {
    for (const other of state.heroes) {
      if (other.id === h.id) continue;
      if (other.floor === h.floor && Math.hypot(other.x3d - h.x3d, other.z3d - h.z3d) < 2.6) {
        return { type: "hero", hero: other };
      }
    }
    if (h.floor === 0 && Math.hypot(-6.0 - h.x3d, 6.2 - h.z3d) < 3.5) {
      return { type: "kinga" };
    }
    return null;
  }

  function triggerNPCInteraction() {
    const h = state.heroes.find((x) => x.id === state.selectedHeroId);
    if (!h || h.busyTimer > 0) return;
    const near = getNearbyNPC(h);
    if (!near) return;

    if (near.type === "kinga") {
      if (state.kingaTalkCooldown > 0) {
        SFX.click();
        addLog(`💁‍♀️ Kinga: „Na razie cisza na łączach, wpadnij za ${Math.ceil(state.kingaTalkCooldown)}s!”`, "info");
        return;
      }
      state.paused = true;
      MG.start("kinga_chat", {}, (res) => {
        state.paused = false;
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
          addLog(`💁‍♀️ ZŁOTY CYNK: ${res.message} (Żółte strzałki przez 30s!)`, "kinga");
        } else {
          SFX.error();
          h.busyTimer = 10;
          h.busyReason = "Niesie 4 pudła papieru";
          W3D.showSpeech3D(h.id, "4 pudła papieru na górę? Ehh...");
          addLog(`📦 PUDŁO U KINGI: ${res.message} (${h.name} zajęty przez 10s!)`, "bad");
        }
      });
      return;
    }

    const target = near.hero;
    if (target.afk) {
      target.afk = false;
      target.nicotine = Math.max(target.nicotine, 70);
      SFX.success();
      W3D.showSpeech3D(target.id, "Już wracam, bez nerwów!");
      addLog(`👋 ${h.name} obudził ${target.name} z AFK!`, "good");
      return;
    }

    if (target.talkCooldown > 0) {
      SFX.click();
      W3D.showSpeech3D(target.id, "Daj mi chwilę, robię temat!");
      return;
    }

    target.talkCooldown = 25;
    SFX.success();

    if (target.id === "maciek") {
      h.energy = Math.min(100, h.energy + 15);
      W3D.showSpeech3D("maciek", "Sprawdź logi i zrób restart!");
      addLog(`💬 Maciek doradził ${h.name} (+15% Energii)!`, "good");
    } else if (target.id === "mirek") {
      state.auditScore = Math.min(100, state.auditScore + 5);
      W3D.showSpeech3D("mirek", "Masz tu reset hasła w AD!");
      addLog(`💬 Mirek pomógł w AD (+5% Audytu KRI)!`, "good");
    } else if (target.id === "jacek") {
      h.energy = Math.min(100, h.energy + 25);
      W3D.showSpeech3D("jacek", "Masz fit pudełko z kurczakiem!");
      addLog(`💬 Jacek poczęstował pudełkiem (+25% Energii)!`, "good");
    } else if (target.id === "daniel") {
      state.directorStress = Math.max(0, state.directorStress - 6);
      W3D.showSpeech3D("daniel", "Ogarniam Dyrektora, działaj!");
      addLog(`💬 Daniel uspokoił Dyrektora (-6% Stresu)!`, "good");
    } else if (target.id === "maciek2") {
      state.budget += 8;
      W3D.showSpeech3D("maciek2", "Kinga mówiła o nowym wniosku!");
      addLog(`💬 Maciek 2 przyniósł wniosek od Kingi (+8 pkt Budżetu)!`, "good");
    }
  }

  function updateInteractionUI(h) {
    if (h.id === "mirek" && h.isSmoking) swagOverlay.classList.remove("hidden");
    else swagOverlay.classList.add("hidden");

    // Ekspres kawy w 101 Baza IT (-16.4, 10.2, P1)
    if (h.floor === 1 && Math.hypot(h.x3d + 16.4, h.z3d - 10.2) < 2.3 && state.coffeeCooldown <= 0) {
      coffeePrompt.classList.remove("hidden");
    } else {
      coffeePrompt.classList.add("hidden");
    }

    const inElev = Math.abs(h.x3d) < 1.3 && h.z3d < -2.0 && h.z3d > -4.8;
    if (inElev) {
      elevatorPanel.classList.remove("hidden");
      elevDisplay.textContent = `P${Math.round(state.elevator.floor)}`;
      elevatorPanel.querySelectorAll(".elev-floor-btn").forEach((btn) => {
        btn.classList.toggle("current", Number(btn.dataset.floor) === Math.round(state.elevator.floor));
      });
    } else {
      elevatorPanel.classList.add("hidden");
    }

    const nearNPC = getNearbyNPC(h);
    if (nearNPC && h.aiPhase !== "working") {
      talkPrompt.classList.remove("hidden");
      btnTalkHero.textContent = nearNPC.type === "kinga"
        ? "[F] Pogadaj z Kingą (Cynk)"
        : `[F] Interakcja: ${nearNPC.hero.name}`;
    } else {
      talkPrompt.classList.add("hidden");
    }

    const curRoom = detectCurrentRoom(h.x3d, h.z3d, h.floor);
    const roomTicket = curRoom ? state.tickets.find((t) => t.roomId === curRoom.id) : null;

    if (roomTicket) {
      interactPrompt.classList.remove("hidden");
      interactTitle.textContent = `Pokój ${curRoom.num} • ${roomTicket.title}`;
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
            <button class="interact-btn" id="btn-do-fix">[E] Napraw (Usiądź / Zacznij)</button>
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
  // ŚCIEŻKI AI PRZEZ DRZWI (ZERO PRZECHODZENIA PRZEZ ŚCIANY!)
  // --------------------------------------------------------------------------
  function moveTowards3D(h, tx, tz, speed, dt) {
    const dx = tx - h.x3d;
    const dz = tz - h.z3d;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.22) {
      h.x3d = tx;
      h.z3d = tz;
      return true;
    }
    const step = Math.min(dist, speed * dt);
    h.x3d += (dx / dist) * step;
    h.z3d += (dz / dist) * step;
    h.rotY = Math.atan2(dx, dz);
    h.isMoving = true;
    return false;
  }

  function updateHero(h, dt) {
    if (h.cooldown > 0) h.cooldown = Math.max(0, h.cooldown - dt);
    if (h.talkCooldown > 0) h.talkCooldown = Math.max(0, h.talkCooldown - dt);
    if (h.buffTimer > 0) h.buffTimer = Math.max(0, h.buffTimer - dt);
    if (h.smokeEffectTimer > 0) {
      h.smokeEffectTimer = Math.max(0, h.smokeEffectTimer - dt);
      if (h.smokeEffectTimer <= 0) h.smokeSpeedMult = 1.0;
    }
    if (h.busyTimer > 0) {
      h.busyTimer = Math.max(0, h.busyTimer - dt);
      h.isMoving = false;
      return;
    }

    if (h.isSmoking) {
      h.smokeTimer -= dt;
      if (h.smokeTimer <= 0) {
        h.isSmoking = false;
        h.nicotine = 100;
      }
    }

    if (h.id === "jacek") {
      h.mealPrepTimer -= dt;
      if (h.mealPrepTimer <= 0) {
        h.mealPrepTimer = 70;
        h.energy = 100;
        state.stats.mealPreps++;
        state.heroes.forEach((o) => { if (o.floor === h.floor) o.energy = Math.min(100, o.energy + 25); });
        W3D.showSpeech3D("jacek", "Kurczak z ryżem zjedzony!");
        addLog("🍱 Jacek zjadł domowe pudełko i podbił energię ekipie!", "good");
      }
    }

    if (h.id === "mirek" && !h.afk && !h.isSmoking && h.id !== state.selectedHeroId) {
      h.nicotine = Math.max(0, h.nicotine - dt * 1.5);
      if (h.nicotine <= 0) {
        if (Math.random() < 0.65) {
          h.nicotine = 100;
          state.stats.smokes++;
          W3D.showSpeech3D("mirek", "Idę na dwór zapalić!");
          addLog("🚬 Mirek wyszedł do Palarni na zewnątrz! Przełącz się na [2], aby zobaczyć Swag Life!", "info");
          assignHeroToRoom(h, "f0_palarnia", null);
        } else {
          h.afk = true;
          h.afkReason = "Tinder przy biurku";
          h.aiPhase = "idle";
          W3D.showSpeech3D("mirek", "O, niezła na Tinderze...");
          addLog("📱 Mirek przegląda Tindera (AFK)! Przełącz się na niego [2] lub zagadaj [F]!", "bad");
        }
      }
    }

    if (h.id === state.selectedHeroId && h.aiPhase === "idle") {
      updateActiveHeroManual(h, dt);
      return;
    }

    if (h.id === state.selectedHeroId && h.aiPhase === "working") {
      if (keysPressed.has("KeyW") || keysPressed.has("KeyS") || keysPressed.has("KeyA") || keysPressed.has("KeyD") ||
          keysPressed.has("ArrowUp") || keysPressed.has("ArrowDown") || keysPressed.has("ArrowLeft") || keysPressed.has("ArrowRight")) {
        updateActiveHeroManual(h, dt);
        return;
      }
      updateInteractionUI(h);
    }

    const smokeMult = h.smokeEffectTimer > 0 ? h.smokeSpeedMult : 1.0;
    const aiSpeed = (4.2 + h.stats.speed * 0.025) * (h.buffTimer > 0 ? 1.8 : 1.0) * smokeMult;
    h.isMoving = false;

    // Płynne, bezpieczne ścieżki AI przechodzące WYŁĄCZNIE przez otwory drzwiowe!
    if (h.aiPhase === "to_corridor" && h.targetRoomId) {
      const doorX = h.floor === 0 ? (h.x3d > 5.5 ? 12 : -6) : (h.x3d < -6 ? -12 : h.x3d > 6 ? 12 : 0);
      if (h.z3d > 2.8) {
        moveTowards3D(h, doorX, 2.7, aiSpeed, dt);
      } else if (moveTowards3D(h, doorX, 0.2, aiSpeed, dt)) {
        h.aiPhase = h.floor !== roomMap[h.targetRoomId].floor ? "to_elev_approach" : "to_door";
      }
    } else if (h.aiPhase === "to_corridor_from_yard" && h.targetRoomId) {
      if (h.z3d < -3.0) {
        moveTowards3D(h, -6.0, -2.9, aiSpeed, dt);
      } else if (moveTowards3D(h, -6.0, 0.2, aiSpeed, dt)) {
        h.aiPhase = h.floor !== roomMap[h.targetRoomId].floor ? "to_elev_approach" : "to_door";
      }
    } else if (h.aiPhase === "to_elev_approach") {
      if (moveTowards3D(h, 0, 0.2, aiSpeed, dt)) {
        h.aiPhase = "to_elev";
      }
    } else if (h.aiPhase === "to_elev") {
      if (moveTowards3D(h, 0, -3.5, aiSpeed, dt)) {
        const destFloor = roomMap[h.targetRoomId].floor;
        h.floor = destFloor;
        h.y3d = destFloor * FLOOR_H;
        h.aiPhase = "from_elev";
      }
    } else if (h.aiPhase === "from_elev") {
      if (moveTowards3D(h, 0, 0.2, aiSpeed, dt)) {
        h.aiPhase = "to_door";
      }
    } else if (h.aiPhase === "to_door" && h.targetRoomId) {
      const dest = roomMap[h.targetRoomId];
      if (dest.outdoor) {
        if (moveTowards3D(h, -6.0, 0.2, aiSpeed, dt)) {
          h.aiPhase = "to_yard_exit";
        }
      } else {
        if (moveTowards3D(h, dest.x, 0.2, aiSpeed, dt)) {
          h.aiPhase = "to_room_entry";
        }
      }
    } else if (h.aiPhase === "to_yard_exit") {
      if (moveTowards3D(h, -6.0, -3.5, aiSpeed, dt)) {
        h.aiPhase = "to_room";
      }
    } else if (h.aiPhase === "to_room_entry" && h.targetRoomId) {
      const dest = roomMap[h.targetRoomId];
      if (moveTowards3D(h, dest.x, 3.2, aiSpeed, dt)) {
        h.aiPhase = "to_room";
      }
    } else if (h.aiPhase === "to_room" && h.targetRoomId) {
      const dest = roomMap[h.targetRoomId];
      const st = W3D.getTaskStation(dest.id);
      const tx = h.targetTicketId && st ? st.heroX : dest.x;
      const tz = h.targetTicketId && st ? st.heroZ : (dest.outdoor ? dest.z : 3.8);
      if (moveTowards3D(h, tx, tz, aiSpeed, dt)) {
        h.roomId = dest.id;
        h.targetRoomId = null;
        if (dest.id === "f0_palarnia" && h.id === "mirek") {
          h.isSmoking = true;
          h.smokeTimer = 18;
          h.aiPhase = "idle";
          if (state.selectedHeroId === "mirek") SFX.swagBeat();
        } else if (h.targetTicketId) {
          startWorking(h, h.targetTicketId);
          h.targetTicketId = null;
        } else {
          const autoT = state.tickets.find((t) => t.roomId === h.roomId && t.best.includes(h.id));
          if (autoT) startWorking(h, autoT.id);
          else h.aiPhase = "idle";
        }
      }
    } else if (h.aiPhase === "working") {
      const t = state.tickets.find((tk) => tk.id === h.workingTicketId);
      if (!t) {
        h.aiPhase = "idle";
        h.workingTicketId = null;
        return;
      }
      const eff = getWorkEfficiency(h, t);
      h.workProgress += (dt * eff) / t.workTime;
      h.energy = Math.max(10, h.energy - dt * 2.8);
      if (h.workProgress >= 1) completeTicket(t.id, h, 1.0);
    } else {
      h.energy = Math.min(100, h.energy + dt * 6);
    }
  }

  function getWorkEfficiency(hero, ticket) {
    let mult = 1.0;
    if (hero.id === "maciek" && (ticket.category === "tech" || ticket.category === "trivial")) mult += 0.35;
    if (hero.id === "mirek" && ticket.category === "ad") mult += 0.85;
    if (hero.id === "jacek" && ticket.roomId === "f5_drogi_prawne") mult += 0.35;
    if (hero.id === "daniel" && ticket.category === "bureaucracy") mult += 0.45;
    if (hero.id === "maciek2" && ticket.category === "trivial") mult += 0.5;
    if (ticket.roomId === "f1_serwerownia" && state.upgrades.has("up_esd")) mult += 0.25;
    if (ticket.templateId === "t_dok_ploter" && state.upgrades.has("up_toner")) mult += 0.4;
    return mult;
  }

  // --------------------------------------------------------------------------
  // PĘTLA SYMULACJI + HUD
  // --------------------------------------------------------------------------
  let lastTs = 0;
  let elapsedSec = 0;

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsedSec += rawDt;

    if (state.running && !state.paused && !MG.active) {
      const dt = rawDt * state.speed;
      updateSimulation(dt);
      updateHUD();
      updateCrewCardsUI();
    }

    W3D.update(rawDt, state, elapsedSec);
    requestAnimationFrame(loop);
  }

  function updateSimulation(dt) {
    const dayCfg = D.DAYS[state.dayIndex];

    if (state.kingaTalkCooldown > 0) state.kingaTalkCooldown = Math.max(0, state.kingaTalkCooldown - dt);
    if (state.coffeeCooldown > 0) state.coffeeCooldown = Math.max(0, state.coffeeCooldown - dt);
    if (state.kingaVisionTimer > 0) {
      state.kingaVisionTimer = Math.max(0, state.kingaVisionTimer - dt);
      if (state.kingaVisionTimer <= 0) state.kingaVisionRooms = [];
    }
    if (state.crisisActive) {
      state.serverHealth = Math.max(0, state.serverHealth - dt * 0.48);
    } else {
      state.crisisTimer -= dt;
      if (state.crisisTimer <= 0) {
        state.crisisTimer = Math.max(60, 95 - state.dayIndex * 8);
        state.crisisActive = true;
        crisisBanner.classList.remove("hidden");
        SFX.alarm();
        addLog("🚨 KRYZYS PHISHING! Pani z Księgowości otworzyła Faktura_ZUS_2026.pdf.exe! Kliknij baner Sztafety!", "bad");
      }
    }
    if (state.accessToastTimer > 0) {
      state.accessToastTimer -= dt;
      if (state.accessToastTimer <= 0) accessToast.classList.add("hidden");
    }

    state.gameMinutes += dt * GAME_MIN_PER_REAL_SEC;
    if (state.gameMinutes >= SHIFT_END_MIN) {
      state.gameMinutes = SHIFT_END_MIN;
      endGame(true, "Przetrwałeś zmianę do 15:30! Ekipa może iść do domu.");
      return;
    }

    if (state.dayIndex === 4 && !state.fridayRushDone && state.gameMinutes >= 15 * 60 + 15) {
      state.fridayRushDone = true;
      addLog("🚨 PIĄTEK 15:15! Fala zgłoszeń tuż przed wyjściem do domu!", "bad");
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
      state.spawnTimer = Math.max(18, (28 - state.dayIndex * 2.0) / dayCfg.spawnRate);
    }

    state.kingaWarningTimer -= dt;
    if (state.kingaWarningTimer <= 0) {
      state.kingaWarningTimer = 46;
      const crisisPool = D.TICKETS.filter((t) => t.category === "server" || t.category === "bureaucracy");
      const nextCrisis = crisisPool[Math.floor(Math.random() * crisisPool.length)];
      state.pendingCrisis = nextCrisis;
      SFX.kingaGossip();
      const msg = `Cynk od Kingi: Za chwilę uderzy "${nextCrisis.title}"!`;
      kingaBannerText.textContent = msg;
      kingaBanner.classList.remove("hidden");
      addLog(`💁‍♀️ ${msg}`, "kinga");
    }

    state.auditTimer -= dt * dayCfg.auditFreq;
    if (state.auditTimer <= 0) {
      state.auditTimer = 65;
      if (state.auditScore < 65) {
        state.directorStress = Math.min(100, state.directorStress + 14);
        SFX.alarm();
        addLog("🛡️ KONTROLA KRI/IOD: Niska zgodność! Dyrektor wściekły (+14% stresu)!", "bad");
      } else {
        state.budget += 10;
        addLog("🛡️ KONTROLA KRI/IOD: Audyt zdany wzorowo (+10 pkt Budżetu)!", "good");
      }
    }

    for (let i = state.tickets.length - 1; i >= 0; i--) {
      const t = state.tickets[i];
      t.timeLeft -= dt;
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
    renderTicketsUI();
  }

  function updateCrewCardsUI() {
    state.heroes.forEach((h) => {
      const cstatus = document.getElementById(`cstatus-${h.id}`);
      if (cstatus) {
        if (h.busyTimer > 0) cstatus.textContent = `📦 ${h.busyReason} (${Math.ceil(h.busyTimer)}s)`;
        else if (h.afk) cstatus.textContent = `AFK: ${h.afkReason}`;
        else if (h.isSmoking) cstatus.textContent = `🚬 Swag Life (Dwór)`;
        else if (h.aiPhase === "working") cstatus.textContent = `Naprawia (${Math.round(h.workProgress * 100)}%)`;
        else if (h.targetRoomId) cstatus.textContent = `Idzie → ${roomMap[h.targetRoomId]?.short}`;
        else if (h.id === state.selectedHeroId) cstatus.textContent = `Sterujesz (P${h.floor})`;
        else cstatus.textContent = `Piętro ${h.floor === 0 ? "Parter" : h.floor}`;
      }
      const enBar = document.getElementById(`cbar-en-${h.id}`);
      if (enBar) enBar.style.width = `${Math.round(h.energy)}%`;
      if (h.id === "mirek") {
        const nicBar = document.getElementById(`cbar-nic-${h.id}`);
        if (nicBar) nicBar.style.width = `${Math.round(h.nicotine)}%`;
      }
      const skBtn = document.getElementById(`cskill-${h.id}`);
      if (skBtn) {
        skBtn.disabled = h.cooldown > 0;
        skBtn.textContent = h.cooldown > 0 ? `${Math.ceil(h.cooldown)}s` : "⚡ Umiej.";
      }
      const card = document.getElementById(`crew-card-${h.id}`);
      if (card) card.classList.toggle("afk", h.afk);
    });
  }

  function updateHUD() {
    document.getElementById("hud-day-name").textContent = D.DAYS[state.dayIndex].name.toUpperCase();
    document.getElementById("hud-clock-val").textContent = formatTime(state.gameMinutes);

    const srv = Math.round(state.serverHealth);
    const str = Math.round(state.directorStress);
    const aud = Math.round(state.auditScore);

    document.getElementById("hud-server-val").textContent = `${srv}%`;
    document.getElementById("hud-server-bar").style.width = `${srv}%`;
    document.getElementById("hud-server-bar").className = `hud-bar-fill ${srv < 30 ? "red" : srv < 60 ? "yellow" : "green"}`;

    document.getElementById("hud-stress-val").textContent = `${str}%`;
    document.getElementById("hud-stress-bar").style.width = `${str}%`;
    document.getElementById("hud-stress-bar").className = `hud-bar-fill ${str > 75 ? "red" : str > 45 ? "yellow" : "green"}`;

    document.getElementById("hud-audit-val").textContent = `${aud}%`;
    document.getElementById("hud-audit-bar").style.width = `${aud}%`;

    document.getElementById("hud-budget-val").textContent = `${state.budget} pkt`;
  }

  function openPauseMenu() {
    if (!state.running || MG.active) return;
    state.paused = true;
    document.getElementById("pause-day-info").textContent = `${D.DAYS[state.dayIndex].name} • ${formatTime(state.gameMinutes)}`;
    pauseModal.classList.remove("hidden");
  }

  function resumeFromPauseMenu() {
    pauseModal.classList.add("hidden");
    state.paused = false;
    enterFullscreen();
  }

  function exitToMainMenu() {
    state.running = false;
    state.paused = false;
    pauseModal.classList.add("hidden");
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    exitFullscreen();
    document.getElementById("start-modal").classList.remove("hidden");
  }

  function openShop() {
    state.paused = true;
    pauseModal.classList.add("hidden");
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
        addLog(`🛒 Zakupiono ulepszenie: ${item.name}!`, "good");
        openShop();
      });
      grid.appendChild(card);
    });

    document.getElementById("shop-modal").classList.remove("hidden");
  }

  function closeShop() {
    document.getElementById("shop-modal").classList.add("hidden");
    state.paused = false;
  }

  function startDay(dayIdx) {
    state.dayIndex = dayIdx;
    state.running = true;
    state.paused = false;
    state.gameMinutes = SHIFT_START_MIN;
    state.serverHealth = 100;
    state.directorStress = 10;
    state.auditScore = 85;
    state.budget = 30;
    state.tickets = [];
    lastTicketSig = "";
    state.activeChallenge = null;
    state.upgrades.clear();
    state.spawnTimer = 18.0;
    state.auditTimer = 65;
    state.kingaWarningTimer = 26;
    state.coffeeCooldown = 0;
    state.kingaVisionTimer = 0;
    state.kingaVisionRooms = [];
    state.crisisActive = false;
    state.crisisTimer = Math.max(45, 72 - dayIdx * 8);
    state.cheesecakeUsed = false;
    state.pendingCrisis = null;
    state.fridayRushDone = false;
    state.lastCardFloorNotified = -1;
    state.stats = { closedTickets: 0, failedTickets: 0, smokes: 0, mealPreps: 0, trivialDumped: 0, minigamesWon: 0 };

    eventLogEl.innerHTML = "";
    kingaBanner.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    accessToast.classList.add("hidden");
    coffeePrompt.classList.add("hidden");
    document.getElementById("start-modal").classList.add("hidden");
    document.getElementById("end-modal").classList.add("hidden");
    pauseModal.classList.add("hidden");

    W3D.getCollectibles().forEach((c) => (c.collected = false));
    initHeroes();
    const startFl = state.heroes[0].floor;
    state.elevator = { floor: startFl, targetFloor: startFl, doorsClosed: false, ridePhase: "idle", rideTimer: 0, ridingHeroId: null };
    updateSelectionUI();
    updateHUD();

    addLog(`Rozpoczęto zmianę: ${D.DAYS[dayIdx].name} (Piętra MZDW: Parter, 1, 2, 5).`, "info");
    if (dayIdx === 0) {
      const canonTpl = D.TICKETS.find((t) => t.id === "t_dok_ploter");
      spawnTicket(canonTpl || null);
    } else {
      spawnTicket();
    }
    spawnTicket();
    if (state.tickets.length >= 2) {
      const t2 = state.tickets[1];
      const helper = state.heroes.find((h) => h.id !== state.selectedHeroId && !h.isSmoking && t2.best.includes(h.id));
      if (helper) assignHeroToRoom(helper, t2.roomId, t2.id);
    }
    enterFullscreen();
  }

  function endGame(victory, reason) {
    state.running = false;
    repairHud.classList.add("hidden");
    swagOverlay.classList.add("hidden");
    coffeePrompt.classList.add("hidden");
    crisisBanner.classList.add("hidden");
    exitFullscreen();
    const modal = document.getElementById("end-modal");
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
      startDay(0);
    });
    document.getElementById("btn-next-day").addEventListener("click", () => startDay(Math.min(D.DAYS.length - 1, state.dayIndex + 1)));
    document.getElementById("btn-restart-day").addEventListener("click", () => startDay(state.dayIndex));

    document.getElementById("btn-resume-game").addEventListener("click", resumeFromPauseMenu);
    document.getElementById("btn-pause-shop").addEventListener("click", openShop);
    document.getElementById("btn-pause-mute").addEventListener("click", (e) => {
      const muted = SFX.toggleMute();
      e.target.textContent = muted ? "🔇 Dźwięk: Wyciszony" : "🔊 Dźwięk: Włączony";
      document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
    });
    document.getElementById("btn-exit-to-menu").addEventListener("click", exitToMainMenu);

    document.getElementById("btn-exit-swag").addEventListener("click", () => {
      openMirekSmokeNegotiation(null, null);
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
          addLog("✅ SZTAFETA KRYZYSOWA UKOŃCZONA! Infekcja Faktura_ZUS_2026.pdf.exe zatrzymana (+40 pkt Budżetu)!", "good");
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
    document.getElementById("btn-mute").addEventListener("click", (e) => {
      const muted = SFX.toggleMute();
      e.target.textContent = muted ? "🔇" : "🔊";
      e.target.classList.toggle("active", muted);
    });
    document.getElementById("btn-shop").addEventListener("click", openShop);
    document.getElementById("btn-close-shop").addEventListener("click", closeShop);
    document.getElementById("btn-cancel-minigame").addEventListener("click", () => {
      MG.close();
      state.paused = false;
    });

    btnTalkHero.addEventListener("click", triggerNPCInteraction);
    btnDrinkCoffee.addEventListener("click", drinkCoffee);

    elevatorPanel.querySelectorAll(".elev-floor-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = state.heroes.find((x) => x.id === state.selectedHeroId);
        if (h) startElevatorRide(h, Number(btn.dataset.floor));
      });
    });

    window.addEventListener("keydown", (e) => {
      keysPressed.add(e.code);
      if (e.key >= "1" && e.key <= "5" && state.running && !MG.active) {
        const hero = state.heroes[Number(e.key) - 1];
        if (hero) switchActiveHero(hero.id);
      } else if (e.code === "KeyC" && state.running && !MG.active) {
        drinkCoffee();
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
          const fixBtn = document.getElementById("btn-do-fix");
          if (fixBtn) fixBtn.click();
        }
      } else if (e.code === "KeyG" && state.running && !MG.active) {
        const mgBtn = document.getElementById("btn-do-mg");
        if (mgBtn) mgBtn.click();
      } else if (e.code === "KeyF" && state.running && !MG.active) {
        triggerNPCInteraction();
      } else if (e.code === "Escape" && state.running && !MG.active) {
        if (!document.getElementById("shop-modal").classList.contains("hidden")) {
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
    });

    requestAnimationFrame(loop);
  }

  initApp();
})();
