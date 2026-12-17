// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI - 12 Specjalistycznych Mini-Gier + Sztafeta Kryzysowa
// ============================================================================

window.MiniGames = {
  active: false,
  currentType: null,
  timerId: null,
  extraTimers: [],
  cleanupFns: [],

  _trackInterval(id) {
    this.extraTimers.push({ type: "interval", id });
    return id;
  },

  _trackTimeout(id) {
    this.extraTimers.push({ type: "timeout", id });
    return id;
  },

  _onCleanup(fn) {
    this.cleanupFns.push(fn);
  },

  close() {
    this.active = false;
    this.currentType = null;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    while (this.extraTimers.length) {
      const t = this.extraTimers.pop();
      if (t.type === "interval") clearInterval(t.id);
      else clearTimeout(t.id);
    }
    while (this.cleanupFns.length) {
      try {
        this.cleanupFns.pop()();
      } catch (e) {}
    }
    const modal = document.getElementById("minigame-modal");
    if (modal) modal.classList.add("hidden");
    const box = modal ? modal.querySelector(".minigame-box") : null;
    if (box) box.classList.remove("kinga-mode");
  },

  _setTheme(accent, kicker) {
    const box = document.getElementById("minigame-box");
    const kEl = document.getElementById("minigame-kicker");
    if (box) box.style.setProperty("--mg-accent", accent || "#38bdf8");
    if (kEl) kEl.textContent = kicker || "INTERAKCJA • ZADANIE";
  },

  start(type, ticket, onWin, onFail) {
    this.close();
    this.active = true;
    this.currentType = type;
    const modal = document.getElementById("minigame-modal");
    const body = document.getElementById("minigame-body");
    const titleEl = document.getElementById("minigame-title");
    const subEl = document.getElementById("minigame-sub");

    modal.classList.remove("hidden");

    const themes = {
      canon_drag: ["#f59e0b", "SERWIS • PLOTER"],
      plotter: ["#f59e0b", "SERWIS • PLOTER"],
      usb_deploy: ["#3b82f6", "WDROŻENIE • USB"],
      phone_interview: ["#38bdf8", "LINIA ALARMOWA • WYWIAD"],
      patchpanel: ["#06b6d4", "SIEĆ • PATCHPANEL"],
      tinder_ad: ["#a855f7", "ACTIVE DIRECTORY"],
      ad: ["#a855f7", "ACTIVE DIRECTORY"],
      smoke_nego: ["#a855f7", "PALARNIA • ROZMOWA"],
      proxmox_drag: ["#10b981", "SERWEROWNIA • KLASTER"],
      microwave_ups: ["#f59e0b", "ZASILANIE • REFLEKS"],
      papers_3: ["#eab308", "OBIEG DOKUMENTÓW"],
      papers: ["#eab308", "OBIEG DOKUMENTÓW"],
      director_shield: ["#38bdf8", "DYPLOMACJA • NARADA"],
      spot_absurd: ["#fbbf24", "SZYBKA DIAGNOZA"],
      kinga_chat: ["#ec4899", "RECEPCJA • ROZMOWA"],
      crisis_ransomware: ["#ef4444", "ALARM • SZTAFETA EKIPY"]
    };
    const [acc, kick] = themes[type] || ["#f59e0b", "INTERAKCJA • ZADANIE"];
    this._setTheme(acc, kick);

    if (type === "canon_drag" || type === "plotter") {
      this._runCanonDrag(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "usb_deploy") {
      this._runUsbDeploy(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "phone_interview") {
      this._runPhoneInterview(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "patchpanel") {
      this._runPatchPanel(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "tinder_ad" || type === "ad") {
      this._runTinderAD(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "smoke_nego") {
      this._runSmokeNego(titleEl, subEl, body, ticket, onWin);
    } else if (type === "proxmox_drag") {
      this._runProxmoxDrag(titleEl, subEl, body, ticket, onWin);
    } else if (type === "microwave_ups") {
      this._runMicrowaveUPS(titleEl, subEl, body, ticket, onWin);
    } else if (type === "papers_3" || type === "papers") {
      this._runPapers3(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "director_shield") {
      this._runDirectorShield(titleEl, subEl, body, ticket, onWin);
    } else if (type === "spot_absurd") {
      this._runSpotAbsurd(titleEl, subEl, body, ticket, onWin, onFail);
    } else if (type === "kinga_chat") {
      this._runKingaChat(titleEl, subEl, body, ticket, onWin);
    } else if (type === "crisis_ransomware") {
      this._runCrisisRansomware(titleEl, subEl, body, ticket, onWin);
    } else {
      this._runCanonDrag(titleEl, subEl, body, ticket, onWin, onFail);
    }
  },

  // --------------------------------------------------------------------------
  // 1. MACIEK: Ploter Canon TX-3100 „Operacja na otwartym papierze”
  // --------------------------------------------------------------------------
  _runCanonDrag(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "🖨️ Ploter: Operacja na otwartym papierze";
    subEl.textContent = "Przeciągnij POWOLI arkusz A0 (nie przekrocz czerwonej strefy napięcia!), potem wykonaj 4 kroki serwisowe.";

    const extraSteps = [
      "1. Odblokuj czujnik rolki",
      "1. Zwolnij sprzęgło karetki",
      "1. Podnieś docisk głowicy"
    ];
    const step1Label = extraSteps[Math.floor(Math.random() * extraSteps.length)];
    const seqButtons = [
      { id: "mg-sp-0", step: 0, label: step1Label },
      { id: "mg-sp-1", step: 1, label: "2. Stop Spooler" },
      { id: "mg-sp-2", step: 2, label: "3. Wyczyść kolejkę" },
      { id: "mg-sp-3", step: 3, label: "4. Start Spooler" }
    ];
    const shuffledBtns = [...seqButtons].sort(() => Math.random() - 0.5);

    let stage = 1;
    let spoolerStep = 0;

    body.innerHTML = `
      <div class="mg-canon-speed" id="mg-canon-status">Krok 1/2: Chwyć arkusz A0 i przeciągaj powoli w prawo...</div>
      <div class="mg-tension-wrap">
        <div class="mg-tension-meta"><span>Napięcie papieru (limit: 0.44 px/ms)</span><strong id="mg-canon-tension-val">0%</strong></div>
        <div class="mg-tension-bar"><div id="mg-canon-tension-fill"></div></div>
      </div>
      <div class="mg-canon-track" id="mg-canon-track">
        <div class="mg-canon-arrow">➡➡➡ PRZECIĄGNIJ POWOLI WZDŁUŻ STRZAŁKI ➡➡➡</div>
        <div id="mg-canon-paper">📄 ARKUSZ A0<br><small>Chwyć mnie</small></div>
      </div>
      <div class="mg-spooler-controls">
        ${shuffledBtns.map(b => `<button class="mg-action-btn" id="${b.id}" data-step="${b.step}" disabled>${b.label}</button>`).join("")}
      </div>
    `;

    const track = document.getElementById("mg-canon-track");
    const paper = document.getElementById("mg-canon-paper");
    const status = document.getElementById("mg-canon-status");
    const tenFill = document.getElementById("mg-canon-tension-fill");
    const tenVal = document.getElementById("mg-canon-tension-val");
    const spBtns = Array.from(body.querySelectorAll(".mg-action-btn"));

    let dragging = false;
    let startPointerX = 0;
    let paperLeft = 10;
    let lastX = 0;
    let lastT = 0;
    let tensionPct = 0;

    const setTension = (pct) => {
      tensionPct = Math.max(0, Math.min(100, pct));
      if (tenFill) {
        tenFill.style.width = `${Math.round(tensionPct)}%`;
        tenFill.style.backgroundColor = tensionPct >= 82 ? "#ef4444" : tensionPct >= 52 ? "#f59e0b" : "#10b981";
      }
      if (tenVal) tenVal.textContent = `${Math.round(tensionPct)}%`;
    };

    this._trackInterval(setInterval(() => {
      if (!this.active || stage !== 1) return;
      if (tensionPct > 0) setTension(tensionPct - 7);
    }, 60));

    const resetPaper = (msg, err) => {
      dragging = false;
      paperLeft = 10;
      paper.style.left = "10px";
      setTension(0);
      status.textContent = msg;
      status.style.color = err ? "#f87171" : "#94a3b8";
      if (err) window.SFX.error();
    };

    const onDown = (e) => {
      if (stage !== 1) return;
      dragging = true;
      startPointerX = e.clientX - paperLeft;
      lastX = e.clientX;
      lastT = performance.now();
      status.textContent = "Ostrożnie... obserwuj pasek napięcia!";
      status.style.color = "#38bdf8";
    };

    const onMove = (e) => {
      if (!dragging || stage !== 1) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      const dx = Math.abs(e.clientX - lastX);
      const speed = dx / dt;
      const maxSpeed = 0.44;
      setTension(Math.max(tensionPct * 0.72, (speed / maxSpeed) * 100));

      if (speed > maxSpeed) {
        resetPaper("💥 SZARPNĄŁEŚ ZA SZYBKO (>0.44)! Papier A0 rozerwał się — zacznij od nowa!", true);
        return;
      }

      lastX = e.clientX;
      lastT = now;

      const maxLeft = Math.max(120, track.clientWidth - paper.offsetWidth - 12);
      const nextLeft = Math.max(10, Math.min(maxLeft, e.clientX - startPointerX));
      paperLeft = nextLeft;
      paper.style.left = `${paperLeft}px`;

      if (paperLeft >= maxLeft - 6) {
        dragging = false;
        stage = 2;
        setTension(0);
        window.SFX.click();
        paper.innerHTML = "✅ WYJĘTO A0!";
        paper.style.background = "#10b981";
        paper.style.color = "#fff";
        status.textContent = "Krok 2/2: Kliknij przyciski serwisowe w kolejności 1 → 2 → 3 → 4 (są przemieszane)!";
        status.style.color = "#fde68a";
        spBtns.forEach(b => { b.disabled = false; b.classList.add("ready"); });
      }
    };

    const onUp = () => { dragging = false; };

    paper.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    this._onCleanup(() => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    });

    spBtns.forEach((btn) => {
      btn.onclick = () => {
        if (stage !== 2) return;
        const st = Number(btn.dataset.step);
        if (st === spoolerStep) {
          spoolerStep++;
          btn.disabled = true;
          btn.classList.remove("ready");
          btn.classList.add("done");
          window.SFX.click();
          if (spoolerStep >= 4) {
            window.SFX.success();
            this.close();
            onWin && onWin("Ploter wyczyszczony, czujnik odblokowany i Spooler uruchomiony!");
          } else {
            status.textContent = `Dobrze! Teraz wykonaj krok ${spoolerStep + 1}/4.`;
            status.style.color = "#a7f3d0";
          }
        } else {
          window.SFX.error();
          status.textContent = `❌ Zła kolejność! Najpierw potrzebujesz kroku ${spoolerStep + 1}/4 — reset procedury!`;
          status.style.color = "#f87171";
          spoolerStep = 0;
          spBtns.forEach(b => { b.disabled = false; b.classList.remove("done"); b.classList.add("ready"); });
        }
      };
    });
  },

  // --------------------------------------------------------------------------
  // 2. MACIEK: Błyskawiczne wdrożenie z pendrive'a (autounattend.xml)
  // --------------------------------------------------------------------------
  _runUsbDeploy(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "💾 Wdrożenie USB (autounattend.xml)";
    subEl.textContent = "Traf w 'Press F12' w oknie 1.15s, potem dopasuj pakiety do wymogu działu (uwaga na 2 pułapki)!";

    const edicts = [
      { dept: "Standard Biura", rule: "Zaznacz dokładnie 3: Office LTSC, TeamViewer, Adobe Offline.", need: ["office", "tv", "adobe"], extra: null },
      { dept: "Kadry / Płace", rule: "Zaznacz dokładnie 4: Office, TeamViewer, Adobe + Szyfrator Płatnika!", need: ["office", "tv", "adobe", "platnik"], extra: { id: "platnik", label: "🔐 Szyfrator Płatnika ZUS (wymagany dla Kadr)" } },
      { dept: "Geodezja / Drogi", rule: "Zaznacz dokładnie 4: Office, TeamViewer, Adobe + Przeglądarka CAD Lite!", need: ["office", "tv", "adobe", "cad"], extra: { id: "cad", label: "📐 Przeglądarka CAD Lite (wymagana dla Geodezji)" } }
    ];
    const edict = edicts[Math.floor(Math.random() * edicts.length)];

    let phase = "boot";

    const startBoot = () => {
      if (!this.active) return;
      phase = "boot";
      body.innerHTML = `
        <div class="mg-edict-banner"><span>📜</span><span><strong>Wymóg działu (${edict.dept}):</strong> ${edict.rule}</span></div>
        <div class="mg-f12-screen">
          <div style="color:#94a3b8;font-size:12px;">Dell OptiPlex BIOS v2.14 • Pendrive USB w porcie...</div>
          <div id="mg-bios-msg" style="margin-top:12px;color:#38bdf8;font-weight:700;">Inicjalizacja POST... Czekaj na sygnał Boot Menu!</div>
          <div id="mg-f12-slot" style="min-height:52px;"></div>
        </div>
      `;

      this._trackTimeout(setTimeout(() => {
        if (!this.active || phase !== "boot") return;
        phase = "f12window";
        window.SFX.tickPulse(true);
        const slot = document.getElementById("mg-f12-slot");
        const msg = document.getElementById("mg-bios-msg");
        if (!slot || !msg) return;
        msg.textContent = "⚡ KLIKNIJ LUB NACIŚNIJ [F12] (1.15s)!";
        msg.style.color = "#fbbf24";
        slot.innerHTML = `<button id="mg-f12-btn">Press F12 for Boot Menu</button>`;

        const hitF12 = () => {
          if (phase !== "f12window") return;
          phase = "checklist";
          window.SFX.click();
          renderChecklist();
        };

        document.getElementById("mg-f12-btn").onclick = hitF12;

        this._trackTimeout(setTimeout(() => {
          if (!this.active || phase !== "f12window") return;
          phase = "reboot";
          window.SFX.error();
          msg.textContent = "❌ Za późno! Ładuje się pusty Windows — restart za 3 sekundy...";
          msg.style.color = "#f87171";
          slot.innerHTML = "";
          this._trackTimeout(setTimeout(() => {
            if (this.active) startBoot();
          }, 3000));
        }, 1150));
      }, 750));
    };

    const renderChecklist = () => {
      const items = [
        { id: "office", label: "📦 Microsoft Office LTSC 2024 (Word / Excel)", trap: false },
        { id: "tv", label: "🖥️ TeamViewer QuickSupport MZDW", trap: false },
        { id: "adobe", label: "📄 Adobe Acrobat Reader Offline", trap: false },
        { id: "trap1", label: "💀 Sformatuj dysk sieciowy (\\\\SERWER\\Finanse)", trap: true },
        { id: "trap2", label: "☠️ Zainstaluj niepodpisany Crack_PDF.exe", trap: true }
      ];
      if (edict.extra) items.push({ id: edict.extra.id, label: edict.extra.label, trap: false });
      items.sort(() => Math.random() - 0.5);

      body.innerHTML = `
        <div class="mg-edict-banner"><span>📜</span><span><strong>Wymóg działu (${edict.dept}):</strong> ${edict.rule}</span></div>
        <div class="mg-f12-screen" style="text-align:left;">
          <div style="color:#10b981;font-weight:800;margin-bottom:6px;">✅ Boot Menu: autounattend.xml załadowany!</div>
          <div style="color:#cbd5e1;font-size:12px;">Odhacz dokładnie wymagane pakiety (${edict.need.length}) i omiń obie pułapki:</div>
          <div class="mg-check-list">
            ${items.map(it => `
              <label class="mg-check-row ${it.trap ? "trap" : ""}">
                <input type="checkbox" class="mg-usb-chk" data-trap="${it.trap}" value="${it.id}">
                <span>${it.label}</span>
              </label>
            `).join("")}
          </div>
          <div style="margin-top:12px;display:flex;justify-content:flex-end;">
            <button id="mg-usb-go" class="primary-btn">🚀 Uruchom instalację PowerShell</button>
          </div>
          <div id="mg-usb-err" style="color:#f87171;font-size:12px;margin-top:6px;"></div>
        </div>
      `;

      document.getElementById("mg-usb-go").onclick = () => {
        const chks = Array.from(document.querySelectorAll(".mg-usb-chk"));
        const checked = chks.filter(c => c.checked);
        const trapHit = checked.find(c => c.dataset.trap === "true");
        const err = document.getElementById("mg-usb-err");

        if (trapHit) {
          window.SFX.alarm();
          this.close();
          onFail && onFail(`Kliknąłeś pułapkę: ${trapHit.value === "trap2" ? "niepodpisany Crack_PDF.exe" : "Sformatuj dysk sieciowy"}!`);
          return;
        }
        const picked = checked.map(c => c.value).sort().join(",");
        const wanted = [...edict.need].sort().join(",");
        if (picked !== wanted) {
          window.SFX.error();
          err.textContent = `Zły zestaw dla działu ${edict.dept}! Wymagane dokładnie ${edict.need.length} wskazane pakiety.`;
          return;
        }
        window.SFX.success();
        this.close();
        onWin && onWin(`Nowe stanowisko (${edict.dept}) wdrożone z pendrive'a!`);
      };
    };

    const onKey = (e) => {
      if (e.code === "F12" && phase === "f12window") {
        e.preventDefault();
        const btn = document.getElementById("mg-f12-btn");
        if (btn) btn.click();
      }
    };
    window.addEventListener("keydown", onKey);
    this._onCleanup(() => window.removeEventListener("keydown", onKey));

    startBoot();
  },

  // --------------------------------------------------------------------------
  // 3. MACIEK: Głuchy telefon z Rejonu (Gostynin / Wołomin / Ciechanów)
  // --------------------------------------------------------------------------
  _runPhoneInterview(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "Głuchy telefon z Rejonu";
    subEl.textContent = "Zadawaj spokojne pytania, żeby odkryć przyczynę i przywrócić połączenie.";

    const maxTime = 18;
    let timeLeft = maxTime;
    let stage = 0;

    const stages = [
      {
        mood: "Panika",
        prompt: "Panie Maćku, nic nie działa, wszystko zniknęło!",
        options: [
          { icon: "🔌", tag: "Prąd", text: "„Czy na listwie pod biurkiem świeci się czerwony przycisk?”", ok: true, reply: "Tak, listwa świeci! Komputer działa, ale system nie ładuje." },
          { icon: "💻", tag: "Konsola", text: "„Proszę otworzyć cmd i wpisać ipconfig /all”", ok: false, reply: "Gdzie?! Jakie pekonfig?! Nic tu nie rozumiem! (−5s)" },
          { icon: "⚡", tag: "Ryzyko", text: "„Proszę zrestartować bezpieczniki na korytarzu”", ok: false, reply: "Wyłączył światło całej księgowości! (−5s)" }
        ]
      },
      {
        mood: "Szuka dalej",
        prompt: "Listwa świeci, monitor działa. Co jeszcze sprawdzić?",
        options: [
          { icon: "🌐", tag: "Sieć", text: "„Czy obok zegara widać szarą kulę ziemską?”", ok: true, reply: "Tak! Jest kula ziemska i błąd połączenia z centralą!" },
          { icon: "🧻", tag: "Przesąd", text: "„Proszę przetrzeć kabel od monitora suchą szmatką”", ok: false, reply: "Przetarłem, dalej nic! Tracę cierpliwość! (−5s)" },
          { icon: "⌨️", tag: "Hasło", text: "„Czy na pewno ma Pan włączony Caps Lock?”", ok: false, reply: "Co ma Caps Lock do sieci?! (−5s)" }
        ]
      },
      {
        mood: "Diagnoza",
        prompt: "Połączenie zdalne z Rejonem padło. Wybierz naprawę:",
        options: [
          { icon: "🔧", tag: "Naprawa", text: "Zrestartuj tunel VPN dla Rejonu", ok: true, reply: "Tunel podniesiony! Rejon wrócił online." },
          { icon: "🗑️", tag: "Awaria", text: "Wyłącz główny interfejs sieciowy w centrali", ok: false, reply: "Odciąłeś pozostałe rejony! (−5s)" },
          { icon: "📄", tag: "Żart", text: "Wyślij PDF z instrukcją po łacinie", ok: false, reply: "Pracownik rzucił słuchawką o biurko! (−5s)" }
        ]
      }
    ];

    let curOpts = [];
    const render = (feedback = "", isErr = false) => {
      if (!this.active) return;
      const st = stages[stage];
      curOpts = [...st.options].sort(() => Math.random() - 0.5);
      const dots = stages.map((_, i) => `<span class="rpg-dot ${i < stage ? "done" : i === stage ? "active" : ""}"></span>`).join("");
      body.innerHTML = `
        <div class="rpg-mg-timer-row">
          <div class="rpg-mg-timer-meta"><span>Czas rozmowy</span><strong id="mg-ph-t">${timeLeft}s</strong></div>
          <div class="rpg-mg-bar"><div id="mg-ph-bar" class="rpg-mg-bar-fill" style="width:${Math.max(0, (timeLeft / maxTime) * 100)}%"></div></div>
          <div class="rpg-dots">${dots}</div>
        </div>
        <div class="rpg-mg-hero">
          <div class="rpg-mg-portrait"><span>📞</span><div class="rpg-mg-mood">${st.mood}</div></div>
          <div class="rpg-mg-bubble">
            <div class="rpg-mg-label">Pracownik z Rejonu • Krok ${stage + 1}/3</div>
            <div class="rpg-mg-text">„${st.prompt}”</div>
          </div>
        </div>
        ${feedback ? `<div class="rpg-mg-feedback ${isErr ? "err" : "ok"}">${isErr ? "⚠️" : "✅"} ${feedback}</div>` : ""}
        <div class="rpg-mg-list">
          ${curOpts.map((o, idx) => `
            <button type="button" class="rpg-mg-opt mg-ph-opt" data-idx="${idx}">
              <span class="rmo-icon">${o.icon}</span>
              <span class="rmo-text">${o.text}</span>
              <span class="rmo-tag">${o.tag}</span>
              <span class="rmo-key">${idx + 1}</span>
            </button>
          `).join("")}
        </div>
      `;

      body.querySelectorAll(".mg-ph-opt").forEach((btn, idx) => {
        btn.onclick = () => choose(idx);
      });
    };

    const choose = (idx) => {
      if (!this.active || !curOpts[idx]) return;
      const opt = curOpts[idx];
      if (opt.ok) {
        window.SFX.click();
        stage++;
        if (stage >= stages.length) {
          window.SFX.success();
          this.close();
          onWin && onWin("Rejon uratowany — połączenie przywrócone!");
        } else {
          render(opt.reply, false);
        }
      } else {
        window.SFX.error();
        timeLeft = Math.max(1, timeLeft - 5);
        render(opt.reply, true);
      }
    };

    const onKey = (ev) => {
      if (!this.active) return;
      if (ev.key === "1") choose(0);
      else if (ev.key === "2") choose(1);
      else if (ev.key === "3") choose(2);
    };
    window.addEventListener("keydown", onKey);
    this._onCleanup(() => window.removeEventListener("keydown", onKey));

    render();

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 1;
      if (timeLeft > 0 && timeLeft <= 6) window.SFX.tickPulse(timeLeft <= 3);
      const tEl = document.getElementById("mg-ph-t");
      const bEl = document.getElementById("mg-ph-bar");
      if (tEl) tEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (bEl) bEl.style.width = `${Math.max(0, (timeLeft / maxTime) * 100)}%`;
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail && onFail("Rozmówca z Rejonu rozłączył się!");
      }
    }, 1000);
  },

  // --------------------------------------------------------------------------
  // 4. PATCHPANEL / SIEĆ MIKROTIK (klasyczna mini-gra 4 par VLAN)
  // --------------------------------------------------------------------------
  _runPatchPanel(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "🔌 PATCHPANEL / MIKROTIK (Cross-Wire)";
    subEl.textContent = "Połącz 4 VLAN-y w 11 sekund — czytaj wyjątek awaryjnego przełączenia portów!";

    const sources = [
      { id: "red", label: "VLAN 10 (Finanse)", color: "#ef4444" },
      { id: "blue", label: "VLAN 20 (Rejony VPN)", color: "#3b82f6" },
      { id: "green", label: "VLAN 30 (Geodezja)", color: "#10b981" },
      { id: "amber", label: "VLAN 99 (Mgmt / Zabbix)", color: "#f59e0b" }
    ];
    // Losowa zamiana portów (inspiracja: Keep Talking and Nobody Explodes!)
    const swaps = [
      { a: "blue", b: "amber", note: "Awaria eth2: dziś VLAN 20 → Port eth4, a VLAN 99 → Port eth2!" },
      { a: "red", b: "green", note: "Zwarcie eth1: dziś VLAN 10 → Port eth3, a VLAN 30 → Port eth1!" },
      { a: "green", b: "amber", note: "Przepięcie eth3: dziś VLAN 30 → Port eth4, a VLAN 99 → Port eth3!" }
    ];
    const tw = swaps[Math.floor(Math.random() * swaps.length)];
    const expectedPort = { red: "red", blue: "blue", green: "green", amber: "amber" };
    expectedPort[tw.a] = tw.b;
    expectedPort[tw.b] = tw.a;

    const targets = [
      { id: "green", label: "Port eth3 [domyślnie VLAN 30]" },
      { id: "amber", label: "Port eth4 [domyślnie VLAN 99]" },
      { id: "red", label: "Port eth1 [domyślnie VLAN 10]" },
      { id: "blue", label: "Port eth2 [domyślnie VLAN 20]" }
    ].sort(() => Math.random() - 0.5);

    let selectedSrc = null;
    const matched = new Set();
    let timeLeft = 11.0;
    let lastTickSec = 6;

    body.innerHTML = `
      <div class="mg-edict-banner danger"><span>⚡</span><span><strong>Wyjątek krosowy:</strong> ${tw.note}</span></div>
      <div class="mg-patch">
        <div class="mg-ad-timer">Limit czasu: <span id="mg-pp-time">11.0s</span></div>
        <div class="mg-patch-cols">
          <div class="mg-patch-col">
            <div class="mg-col-title">Kable ze ściany</div>
            ${sources.map(s => `<button class="mg-port-btn src" data-id="${s.id}" style="border-left: 6px solid ${s.color}">${s.label}</button>`).join("")}
          </div>
          <div class="mg-patch-col">
            <div class="mg-col-title">Switch MikroTik CRS</div>
            ${targets.map(t => `<button class="mg-port-btn dst" data-id="${t.id}">${t.label}</button>`).join("")}
          </div>
        </div>
        <div id="mg-pp-status" class="mg-status-msg">Wybierz kabel po lewej i zastosuj wyjątek krosowy!</div>
      </div>
    `;

    const timeEl = document.getElementById("mg-pp-time");
    const statusEl = document.getElementById("mg-pp-status");

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 0.1;
      const ceilSec = Math.ceil(timeLeft);
      if (timeLeft <= 5.0 && ceilSec < lastTickSec && ceilSec > 0) {
        lastTickSec = ceilSec;
        window.SFX.tickPulse(timeLeft <= 2.5);
      }
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail("Pętla na switchu zablokowała całe piętro!");
        return;
      }
      timeEl.textContent = `${timeLeft.toFixed(1)}s`;
    }, 100);

    body.querySelectorAll(".mg-port-btn.src").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (matched.has(btn.dataset.id)) return;
        window.SFX.click();
        body.querySelectorAll(".mg-port-btn.src").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedSrc = btn.dataset.id;
        statusEl.textContent = "Kliknij właściwy port po prawej (sprawdź regułę powyżej)!";
      });
    });

    body.querySelectorAll(".mg-port-btn.dst").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!selectedSrc || btn.classList.contains("done")) return;
        if (btn.dataset.id === expectedPort[selectedSrc]) {
          window.SFX.click();
          matched.add(selectedSrc);
          body.querySelector(`.mg-port-btn.src[data-id="${selectedSrc}"]`).classList.add("done");
          btn.classList.add("done");
          selectedSrc = null;
          statusEl.textContent = `Połączono ${matched.size}/4 VLAN-ów!`;
          if (matched.size === 4) {
            window.SFX.success();
            this.close();
            onWin("Wszystkie 4 VLAN-y skrosowane zgodnie z wyjątkiem! (+50% bonusu)");
          }
        } else {
          window.SFX.error();
          timeLeft = Math.max(0.5, timeLeft - 3.0);
          statusEl.textContent = "Zły port (sprawdź zamianę w banerze)! (-3.0s)";
        }
      });
    });
  },

  // --------------------------------------------------------------------------
  // 5. MIREK: Tinder w tle, pożar w Active Directory (Split-Screen)
  // --------------------------------------------------------------------------
  _runTinderAD(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "🔐 Tinder w tle, pożar w Active Directory";
    subEl.textContent = "Wyszukaj konto, wybierz AKTYWNE (nie archiwalny duplikat!), odhacz blokadę i kliknij Apply — odsuwając okna co 1.5s!";

    const maxTime = 20;
    let timeLeft = maxTime;
    let userFound = false;
    let rightAcc = false;
    let unlocked = false;
    let popupId = 0;

    const profiles = [
      { app: "🔥 Tinder", text: "Kasia, 26 (2 km stąd): „Lubię facetów od Active Directory 😍”" },
      { app: "📘 Facebook", text: "Nowy mem na grupie: „Gdy w piątek o 15:25 dzwoni księgowość”" },
      { app: "🔥 Tinder", text: "Masz nowe dopasowanie! Karolina chce napisać wiadomość!" },
      { app: "📘 Facebook", text: "Kolega z Rejonu oznaczył Cię w poście o serwerowni!" }
    ];

    const accRows = [
      { id: "real", email: "j.nowak@mzdw.pl", tag: "Aktywne • Zablokowane", ok: true },
      { id: "decoy", email: "j.nowak_old@mzdw.pl", tag: "Archiwum 2022", ok: false }
    ].sort(() => Math.random() - 0.5);

    body.innerHTML = `
      <div class="mg-pressure-wrap">
        <div class="mg-pressure-label">Czas przed wysyłką przelewów: <span id="mg-ad-t">${maxTime}s</span></div>
        <div class="mg-bar-bg"><div id="mg-ad-bar" class="mg-bar-fill danger" style="width:100%"></div></div>
      </div>
      <div class="mg-split-ad">
        <div class="mg-social-col">
          <div style="font-weight:800;color:#f472b6;margin-bottom:6px;">📱 Rozpraszacze Mirka</div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.4;">
            Co <b>1.5s</b> wyskakują okna Tindera i FB na przycisk <b>Apply</b>!<br><br>
            Uważaj też na archiwalne konto <b>_old</b> — kliknięcie kosztuje <b>−3s</b>.
          </div>
          <div id="mg-social-count" style="margin-top:12px;font-size:11px;color:#fde68a;">Status: Czysto (chwilowo)...</div>
        </div>
        <div class="mg-ad-win" id="mg-ad-win">
          <div style="font-weight:800;color:#38bdf8;margin-bottom:8px;">🪟 Active Directory Users & Computers</div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <input id="mg-ad-search-inp" type="text" value="Janina Nowak (Księgowa)" readonly style="flex:1;background:#1e293b;color:#fff;border:1px solid #475569;border-radius:4px;padding:4px 6px;font-size:12px;">
            <button id="mg-ad-find-btn" class="ch-btn" style="padding:4px 10px;">🔍 Szukaj</button>
          </div>
          <div id="mg-ad-pick-wrap" class="mg-ad-pick-list" style="display:none;">
            ${accRows.map(a => `<button type="button" class="mg-ad-acc-btn" data-ok="${a.ok}"><span><b>${a.email}</b></span><small>${a.tag}</small></button>`).join("")}
          </div>
          <div id="mg-ad-user-box" style="opacity:0.35;pointer-events:none;border-top:1px solid #334155;padding-top:8px;">
            <label class="mg-check-row" style="margin-bottom:10px;">
              <input type="checkbox" id="mg-ad-lock-chk" checked>
              <span>Account is locked out (odhacz!)</span>
            </label>
            <div style="display:flex;gap:8px;justify-content:space-between;">
              <button id="mg-ad-del-btn" class="ch-btn ad-danger" style="background:#7f1d1d;border-color:#ef4444;">🗑️ Delete User</button>
              <button id="mg-ad-apply-btn" class="primary-btn" style="padding:6px 14px;" disabled>✅ Apply</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const adWin = document.getElementById("mg-ad-win");
    const pickWrap = document.getElementById("mg-ad-pick-wrap");
    const userBox = document.getElementById("mg-ad-user-box");
    const findBtn = document.getElementById("mg-ad-find-btn");
    const lockChk = document.getElementById("mg-ad-lock-chk");
    const applyBtn = document.getElementById("mg-ad-apply-btn");
    const delBtn = document.getElementById("mg-ad-del-btn");

    findBtn.onclick = () => {
      userFound = true;
      pickWrap.style.display = "flex";
      findBtn.disabled = true;
      findBtn.textContent = "Wybierz konto";
      window.SFX.click();
    };

    pickWrap.querySelectorAll(".mg-ad-acc-btn").forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.ok === "true") {
          rightAcc = true;
          btn.classList.add("selected");
          pickWrap.querySelectorAll(".mg-ad-acc-btn").forEach(b => b.disabled = true);
          userBox.style.opacity = "1";
          userBox.style.pointerEvents = "auto";
          window.SFX.click();
        } else {
          btn.classList.add("decoy-hit");
          timeLeft = Math.max(1, timeLeft - 3);
          window.SFX.error();
          const sc = document.getElementById("mg-social-count");
          if (sc) sc.textContent = "❌ Archiwalne konto! Wybierz j.nowak@mzdw.pl (−3s)";
        }
      };
    });

    lockChk.onchange = () => {
      unlocked = !lockChk.checked;
      applyBtn.disabled = !(rightAcc && unlocked);
      window.SFX.click();
    };

    delBtn.onclick = () => {
      window.SFX.alarm();
      this.close();
      onFail && onFail("Kliknąłeś DELETE USER na koncie Księgowej!");
    };

    applyBtn.onclick = () => {
      if (!userFound || !rightAcc || !unlocked) return;
      window.SFX.success();
      this.close();
      onWin && onWin("Właściwe konto Księgowej odblokowane mimo Tindera w tle!");
    };

    const spawnPopup = () => {
      if (!this.active || !adWin) return;
      if (adWin.querySelector(".mg-social-popup")) return;
      const prof = profiles[popupId++ % profiles.length];
      const div = document.createElement("div");
      div.className = "mg-social-popup";
      div.innerHTML = `
        <div>
          <div style="font-weight:900;font-size:14px;margin-bottom:6px;">${prof.app}</div>
          <div style="font-size:13px;line-height:1.4;">${prof.text}</div>
        </div>
        <div class="mg-popup-actions">
          <button class="ch-btn mg-pop-dismiss" style="flex:1;text-align:center;">◀️ W lewo / Ukryj</button>
          <button class="ch-btn mg-pop-dismiss" style="flex:1;text-align:center;">✕ Minimalizuj</button>
        </div>
      `;
      div.querySelectorAll(".mg-pop-dismiss").forEach(b => {
        b.onclick = () => {
          window.SFX.click();
          div.remove();
          const sc = document.getElementById("mg-social-count");
          if (sc) sc.textContent = "Odsunięto! Szybko klikaj AD!";
        };
      });
      adWin.appendChild(div);
      const sc = document.getElementById("mg-social-count");
      if (sc) sc.textContent = "⚠️ OKNO ZASŁANIA ACTIVE DIRECTORY!";
      window.SFX.ticket();
    };

    this._trackTimeout(setTimeout(spawnPopup, 900));
    this._trackInterval(setInterval(spawnPopup, 1550));

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 1;
      if (timeLeft > 0 && timeLeft <= 5) window.SFX.tickPulse(timeLeft <= 3);
      const tEl = document.getElementById("mg-ad-t");
      const bEl = document.getElementById("mg-ad-bar");
      if (tEl) tEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (bEl) bEl.style.width = `${Math.max(0, (timeLeft / maxTime) * 100)}%`;
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail && onFail("Księgowa nie zdążyła puścić przelewów!");
      }
    }, 1000);
  },

  // --------------------------------------------------------------------------
  // 6. MIREK: Negocjacje w Palarni (Parter / Dwór)
  // --------------------------------------------------------------------------
  _runSmokeNego(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "🚬 Negocjacje z Mirkiem w Palarni";
    subEl.textContent = "Kontroler domeny świeci na czerwono! Jak ściągasz Mirka do bazy?";

    const cheesecakeUsed = !!(ticket && ticket.cheesecakeUsed);
    let cigLen = 78;

    body.innerHTML = `
      <div class="rpg-mg-hero">
        <div class="rpg-mg-portrait"><span>🚬</span><div class="rpg-mg-mood">Przerwa</div></div>
        <div class="rpg-mg-bubble" style="flex:1;">
          <div class="rpg-mg-label">Długość papierosa • <span id="mg-cig-val">78%</span></div>
          <div class="rpg-mg-bar" style="margin-top:6px;"><div id="mg-cig-bar" class="rpg-mg-bar-fill" style="width:78%;background:linear-gradient(90deg,#f8fafc 70%,#f97316 90%,#ef4444 100%);"></div></div>
          <div id="mg-nego-status" style="font-size:12px;color:#fde68a;margin-top:7px;">Jak ściągasz Mirka z powrotem?</div>
        </div>
      </div>
      <div class="rpg-mg-list" id="mg-nego-btns">
        <button type="button" class="rpg-mg-opt" id="mg-nego-half">
          <span class="rmo-icon">🔥</span>
          <span class="rmo-text">Zgaś w połowie — wraca od razu, ale bez humoru</span>
          <span class="rmo-tag">−30% tempo</span>
          <span class="rmo-key">1</span>
        </button>
        <button type="button" class="rpg-mg-opt" id="mg-nego-wait">
          <span class="rmo-icon">⏱️</span>
          <span class="rmo-text">Poczekaj 4 sekundy, aż spokojnie dopali</span>
          <span class="rmo-tag">+50% tempo</span>
          <span class="rmo-key">2</span>
        </button>
        <button type="button" class="rpg-mg-opt" id="mg-nego-cake" ${cheesecakeUsed ? "disabled" : ""}>
          <span class="rmo-icon">🍰</span>
          <span class="rmo-text">„Księgowa przyniosła domowy sernik!”</span>
          <span class="rmo-tag">${cheesecakeUsed ? "Użyto dziś" : "Raz dziennie"}</span>
          <span class="rmo-key">3</span>
        </button>
      </div>
    `;

    this._trackInterval(setInterval(() => {
      if (!this.active) return;
      cigLen = Math.max(8, cigLen - 4);
      const v = document.getElementById("mg-cig-val");
      const b = document.getElementById("mg-cig-bar");
      if (v) v.textContent = `${cigLen}%`;
      if (b) b.style.width = `${cigLen}%`;
    }, 500));

    document.getElementById("mg-nego-half").onclick = () => {
      window.SFX.click();
      this.close();
      onWin && onWin({ action: "half", speedMult: 0.7, duration: 25 });
    };

    document.getElementById("mg-nego-cake").onclick = () => {
      if (cheesecakeUsed) return;
      window.SFX.success();
      this.close();
      onWin && onWin({ action: "cheesecake", speedMult: 1.4, duration: 25, usedCheesecake: true });
    };

    document.getElementById("mg-nego-wait").onclick = () => {
      const btns = document.getElementById("mg-nego-btns");
      const st = document.getElementById("mg-nego-status");
      if (btns) btns.querySelectorAll("button").forEach(b => b.disabled = true);
      let left = 4;
      if (st) st.textContent = `Mirek dopala spokojnie... (${left}s)`;
      this.timerId = setInterval(() => {
        if (!this.active) return;
        left -= 1;
        if (st) st.textContent = `Mirek dopala spokojnie... (${Math.max(0, left)}s)`;
        if (left <= 0) {
          window.SFX.success();
          this.close();
          onWin && onWin({ action: "wait", speedMult: 1.5, duration: 30 });
        }
      }, 1000);
    };
  },

  // --------------------------------------------------------------------------
  // 7. JACEK: Balansowanie klastra Proxmox VE (Drag & Drop + klik)
  // --------------------------------------------------------------------------
  _runProxmoxDrag(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "🖥️ Balansowanie klastra Proxmox VE";
    subEl.textContent = "Przeciągaj VM-ki (lub kliknij VM → Node), aby żaden serwer nie przekroczył 78% RAM (37 / 48 GB)!";

    const cap = 48;
    const maxPct = 78;
    const vms = [
      { id: "ad", name: "AD DC01", gb: 20, node: 1 },
      { id: "fs", name: "Serwer Plików", gb: 24, node: 1 },
      { id: "waz", name: "Wazuh SIEM", gb: 20, node: 1 },
      { id: "zab", name: "Zabbix", gb: 16, node: 2 },
      { id: "mail", name: "Mail Relay", gb: 8, node: 2 },
      { id: "eset", name: "ESET Protect", gb: 16, node: 3 }
    ];
    let selectedVmId = null;

    const render = () => {
      if (!this.active) return;
      const loads = [1, 2, 3].map(n => vms.filter(v => v.node === n).reduce((a, b) => a + b.gb, 0));
      const allOk = loads.every(gb => Math.round((gb / cap) * 100) <= maxPct);

      body.innerHTML = `
        <div class="mg-proxmox-cols">
          ${[1, 2, 3].map((n, idx) => {
            const gb = loads[idx];
            const pct = Math.round((gb / cap) * 100);
            const hot = pct > maxPct;
            const nodeVms = vms.filter(v => v.node === n);
            return `
              <div class="mg-node-col ${hot ? "overload" : ""}" data-node="${n}">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;">
                  <span>PVE Node ${n}</span>
                  <span style="color:${hot ? "#f87171" : "#34d399"};">${gb}/${cap} GB (${pct}%)</span>
                </div>
                <div class="mg-ram-bar-bg">
                  <div class="mg-ram-bar-fill ${hot ? "hot" : ""}" style="width:${Math.min(100, pct)}%"></div>
                </div>
                ${nodeVms.map(v => `
                  <div class="mg-vm-tile" draggable="true" data-vm="${v.id}" style="${selectedVmId === v.id ? "border-color:#fbbf24;background:#78350f;" : ""}">
                    <span>📦 ${v.name}</span>
                    <span>${v.gb} GB</span>
                  </div>
                `).join("")}
              </div>
            `;
          }).join("")}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;color:${allOk ? "#34d399" : "#fbbf24"};">
            ${allOk ? `✅ Klaster zbalansowany (wszystkie Node ≤ ${maxPct}% / 37 GB)!` : `⚠️ Każdy Node musi mieć ≤ ${maxPct}% RAM (37 GB)!`}
          </span>
          <button id="mg-pbs-btn" class="primary-btn" ${allOk ? "" : "disabled"}>💾 Odpal Backup PBS</button>
        </div>
      `;

      body.querySelectorAll(".mg-vm-tile").forEach(tile => {
        tile.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("text/plain", tile.dataset.vm);
        });
        tile.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedVmId = selectedVmId === tile.dataset.vm ? null : tile.dataset.vm;
          window.SFX.click();
          render();
        });
      });

      body.querySelectorAll(".mg-node-col").forEach(col => {
        col.addEventListener("dragover", (e) => e.preventDefault());
        col.addEventListener("drop", (e) => {
          e.preventDefault();
          const vmId = e.dataTransfer.getData("text/plain");
          const vm = vms.find(x => x.id === vmId);
          if (vm) {
            vm.node = Number(col.dataset.node);
            selectedVmId = null;
            window.SFX.click();
            render();
          }
        });
        col.addEventListener("click", () => {
          if (!selectedVmId) return;
          const vm = vms.find(x => x.id === selectedVmId);
          if (vm) {
            vm.node = Number(col.dataset.node);
            selectedVmId = null;
            window.SFX.click();
            render();
          }
        });
      });

      const pbs = document.getElementById("mg-pbs-btn");
      if (pbs) {
        pbs.onclick = () => {
          if (!allOk) return;
          window.SFX.success();
          this.close();
          onWin && onWin("Live Migration klastra Proxmox i Backup PBS wykonane!");
        };
      }
    };

    render();
  },

  // --------------------------------------------------------------------------
  // 8. JACEK: Mikrofalówka vs Alarm UPS APC (klasa .repair-calib-bar)
  // --------------------------------------------------------------------------
  _runMicrowaveUPS(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "🍱 Mikrofalówka vs Alarm UPS APC";
    subEl.textContent = "Etap 1: Zatrzymaj mikrofalówkę w zielonym polu na 0:01! Etap 2: Odetnij zbędne VM-ki na UPS-ie.";

    let needle = 0;
    let dir = 1;
    let energyBoost = false;

    const startStage1 = () => {
      body.innerHTML = `
        <div class="mg-ad-card">
          <div style="font-weight:800;color:#fbbf24;margin-bottom:8px;">🍲 Kurczak z ryżem grzeje się... Kliknij STOP w zielonym polu (0:01)!</div>
          <div class="repair-calib-bar" style="height:24px;">
            <div class="repair-calib-zone" style="left:66%;width:16%;"></div>
            <div class="repair-calib-needle" id="mg-mw-needle" style="left:0%;"></div>
          </div>
          <div style="margin-top:12px;text-align:center;">
            <button id="mg-mw-stop" class="primary-btn">⏹️ STOP MIKROFALÓWKI (0:01)</button>
          </div>
        </div>
      `;

      this.timerId = setInterval(() => {
        if (!this.active) return;
        needle += dir * 2.2;
        if (needle >= 98) { needle = 98; dir = -1; }
        if (needle <= 0) { needle = 0; dir = 1; }
        const n = document.getElementById("mg-mw-needle");
        if (n) n.style.left = `${needle}%`;
      }, 22);

      document.getElementById("mg-mw-stop").onclick = () => {
        clearInterval(this.timerId);
        this.timerId = null;
        energyBoost = (needle >= 65 && needle <= 83);
        if (energyBoost) window.SFX.success();
        else window.SFX.error();
        startStage2();
      };
    };

    const startStage2 = () => {
      const breakers = [
        { id: "t1", label: "VM Testowa 1", critical: false, on: true },
        { id: "t2", label: "Lab Dev (Stary)", critical: false, on: true },
        { id: "t3", label: "Piaskownica PDF", critical: false, on: true },
        { id: "c1", label: "AD DC01 (KRYTYCZNY)", critical: true, on: true },
        { id: "c2", label: "Proxmox Storage (KRYTYCZNY)", critical: true, on: true },
        { id: "c3", label: "MikroTik Core (KRYTYCZNY)", critical: true, on: true }
      ].sort(() => Math.random() - 0.5);

      const renderUPS = (warn = "") => {
        const solved = breakers.every(b => b.critical ? b.on : !b.on);
        body.innerHTML = `
          <div class="mg-ad-card">
            <div style="font-weight:800;color:${energyBoost ? "#34d399" : "#fbbf24"};margin-bottom:6px;">
              ${energyBoost ? "🍱 Posiłek uratowany (+100% energii)! " : "🍲 Obiad lekko ostygł, ale UPS wyje! "}
              Odłącz 3 maszyny testowe i ZOSTAW 3 serwery krytyczne WŁĄCZONE!
            </div>
            ${warn ? `<div style="color:#f87171;font-size:12px;margin-bottom:6px;">${warn}</div>` : ""}
            <div class="mg-ups-switches">
              ${breakers.map(b => `
                <button class="ch-btn mg-ups-btn ${b.on ? "active-step" : "done"}" data-id="${b.id}">
                  ${b.on ? "🟢 ON" : "🔴 OFF"} • ${b.label}
                </button>
              `).join("")}
            </div>
            <div style="margin-top:12px;text-align:right;">
              <button id="mg-ups-confirm" class="primary-btn" ${solved ? "" : "disabled"}>🔋 Zatwierdź zasilanie UPS APC</button>
            </div>
          </div>
        `;

        body.querySelectorAll(".mg-ups-btn").forEach(btn => {
          btn.onclick = () => {
            const br = breakers.find(x => x.id === btn.dataset.id);
            if (!br) return;
            br.on = !br.on;
            window.SFX.click();
            if (br.critical && !br.on) {
              renderUPS("⚠️ UWAGA: Wyłączyłeś serwer krytyczny! Włącz go z powrotem!");
            } else {
              renderUPS();
            }
          };
        });

        const conf = document.getElementById("mg-ups-confirm");
        if (conf) {
          conf.onclick = () => {
            if (!solved) return;
            window.SFX.success();
            this.close();
            onWin && onWin({ energyBoost });
          };
        }
      };

      renderUPS();
    };

    startStage1();
  },

  // --------------------------------------------------------------------------
  // 9. DANIEL: Biurko Kierownika (styl Papers, Please — 4 dokumenty + Rozkaz dnia)
  // --------------------------------------------------------------------------
  _runPapers3(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "📋 Biurko Kierownika (Papers, Please)";
    subEl.textContent = "Sprawdź stos 4 dokumentów zgodnie z dzisiejszym Rozkazem dnia IOD! Skróty: [1] Zatwierdź, [2] Odesłanie.";

    const edicts = [
      "Rok budżetowy musi być 2026, kwoty bez zerowych literówek, pieczątka Dyrektora i klauzula KRI/RODO obowiązkowe.",
      "Każde pismo powyżej 15 000 PLN wymaga podpisu Głównej Księgowej. Dokumenty z datą 2025 odsyłaj DO POPRAWKI!"
    ];
    const edict = edicts[Math.floor(Math.random() * edicts.length)];
    const badFlags = [true, false, Math.random() < 0.5, Math.random() < 0.5].sort(() => Math.random() - 0.5);

    const docs = [
      {
        title: "Wniosek nr 1/IT: Zakup monitorów Dell",
        rows: [
          { k: "Wnioskodawca", v: "Daniel (Kierownik IT)", bad: false },
          { k: "Podpis i pieczątka Dyrektora", v: badFlags[0] ? "Brak pieczątki!" : "Podpisano + Pieczęć", bad: badFlags[0] },
          { k: "Budżet i rok", v: "14 400 PLN • 2026", bad: false }
        ]
      },
      {
        title: "Pismo od IOD: Kontrola RODO i KRI/KSC",
        rows: [
          { k: "Rejestr incydentów", v: "Aktualny", bad: false },
          { k: "Klauzula RODO / KRI Art. 20", v: badFlags[1] ? "Brak klauzuli KRI/RODO!" : "Załączona prawidłowo", bad: badFlags[1] },
          { k: "Data pisma", v: "2026-12-17", bad: false }
        ]
      },
      {
        title: "Faktura VAT: Licencje Proxmox / ESET",
        rows: [
          { k: "Kontrahent", v: "MZDW Centrala", bad: false },
          { k: "Kwota brutto vs netto", v: badFlags[2] ? "Błąd: 42 000 zamiast 420 000 PLN!" : "Zgodna: 42 000 PLN", bad: badFlags[2] },
          { k: "Podpis Głównej Księgowej", v: "Podpisano (OK)", bad: false }
        ]
      },
      {
        title: "Aneks nr 4: Serwis plotera i materiałów A0",
        rows: [
          { k: "Rok budżetowy / data", v: badFlags[3] ? "2025-11-04 (przedawniony!)" : "2026-12-11 (aktualny)", bad: badFlags[3] },
          { k: "Kwota umowy", v: "9 800 PLN (Zgodna)", bad: false },
          { k: "Pieczątka Dyrektora", v: "Podpisano + Pieczęć", bad: false }
        ]
      }
    ];

    docs.forEach(d => {
      d.valid = !d.rows.some(r => r.bad);
    });

    let idx = 0;
    let mistakes = 0;

    const stampDoc = (approve) => {
      if (!this.active || idx >= docs.length) return;
      const d = docs[idx];
      if ((approve && d.valid) || (!approve && !d.valid)) window.SFX.stamp();
      else { window.SFX.error(); mistakes++; }
      idx++;
      renderDoc();
    };

    const onKey = (ev) => {
      if (!this.active) return;
      if (ev.key === "1") stampDoc(true);
      else if (ev.key === "2") stampDoc(false);
    };
    window.addEventListener("keydown", onKey);
    this._onCleanup(() => window.removeEventListener("keydown", onKey));

    const renderDoc = () => {
      if (idx >= docs.length) {
        this.close();
        if (mistakes >= 2) {
          onFail && onFail("Zbyt wiele błędnych pieczątek na dokumentach!");
        } else {
          window.SFX.success();
          onWin && onWin({ perfect: mistakes === 0 });
        }
        return;
      }

      const d = docs[idx];
      const dots = docs.map((_, i) => `<span class="rpg-dot ${i < idx ? "done" : i === idx ? "active" : ""}"></span>`).join("");
      body.innerHTML = `
        <div class="mg-edict-banner"><span>📜</span><span><strong>Rozkaz dnia IOD:</strong> ${edict}</span></div>
        <div class="rpg-mg-timer-row">
          <div class="rpg-mg-timer-meta"><span>Dokument ${idx + 1}/${docs.length}</span><strong>Błędy: ${mistakes} / 1 dop.</strong></div>
          <div class="rpg-mg-bar"><div class="rpg-mg-bar-fill" style="width:${(idx / docs.length) * 100}%"></div></div>
          <div class="rpg-dots">${dots}</div>
        </div>
        <div class="mg-doc-sheet">
          <div class="mg-doc-header">MAZOWIECKI ZARZĄD DRÓG WOJEWÓDZKICH • OBIEG DOKUMENTÓW</div>
          <div class="mg-doc-title">${d.title}</div>
          ${d.rows.map(r => `
            <div class="mg-doc-row">
              <span>${r.k}:</span>
              <strong style="color:#0f172a;">${r.v}</strong>
            </div>
          `).join("")}
        </div>
        <div class="mg-doc-actions">
          <button class="ch-btn mg-doc-btn approve" id="mg-doc-ok">✅ ZATWIERDZAM <span class="rmo-key" style="margin-left:6px;">1</span></button>
          <button class="ch-btn mg-doc-btn reject" id="mg-doc-bad">❌ DO POPRAWKI <span class="rmo-key" style="margin-left:6px;">2</span></button>
        </div>
      `;

      document.getElementById("mg-doc-ok").onclick = () => stampDoc(true);
      document.getElementById("mg-doc-bad").onclick = () => stampDoc(false);
    };

    renderDoc();
  },

  // --------------------------------------------------------------------------
  // 10. DANIEL: Tarcza przed Dyrektorem (Piętro 5 — Gabinet Dyrektora)
  // --------------------------------------------------------------------------
  _runDirectorShield(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "Tarcza przed Dyrektorem";
    subEl.textContent = "Uspokajaj Dyrektora spokojnymi odpowiedziami — naprawa ładuje się w tle.";

    let charge = 0;
    let pausedFor = 0;
    let qIdx = 0;

    const questions = [
      {
        ask: "Za 2 minuty zarząd! Dlaczego PDF się nie otwiera na rzutniku?!",
        safe: "„To globalna aktualizacja z centrali, już wdrażamy obejście!”",
        neutral: "„Zaraz poproszę kolegów, żeby zerknęli z piętra.”",
        suicide: "„Bo Pan Dyrektor kliknął nie ten kabel przy stole!”"
      },
      {
        ask: "A dlaczego ten komputer myśli tak wolno przy prezentacji?!",
        safe: "„Indeksuje się bezpieczny moduł w tle, zaraz przyspieszy!”",
        neutral: "„Chwilę to potrwa, może kawę w międzyczasie?”",
        suicide: "„Bo ma Pan otwarte 80 zakładek z ogłoszeniami aut!”"
      },
      {
        ask: "Kto w ogóle zatwierdził taki system wydruku i sieć?!",
        safe: "„To standard wojewódzki, już przygotowuję notatkę naprawczą!”",
        neutral: "„Sprawdzimy to spokojnie w poniedziałek rano.”",
        suicide: "„Wszyscy wiedzieli, że to padnie, ale nie było budżetu!”"
      },
      {
        ask: "Czy możemy zaczynać spotkanie, czy wszystko wybuchnie?!",
        safe: "„Proszę zaczynać, czuwamy i kopia zapasowa jest gotowa!”",
        neutral: "„Powinno wytrzymać, chyba że przyjdzie jakiś mail...”",
        suicide: "„Lepiej niech Pan przełoży naradę na przyszły tydzień!”"
      }
    ];

    let curOpts = [];
    const renderQuestion = () => {
      if (!this.active) return;
      const q = questions[qIdx % questions.length];
      curOpts = [
        { text: q.safe, kind: "safe", tag: "Dyplomacja", icon: "🛡️" },
        { text: q.neutral, kind: "neutral", tag: "Unik", icon: "🤷" },
        { text: q.suicide, kind: "suicide", tag: "Ryzyko", icon: "💥" }
      ].sort(() => Math.random() - 0.5);

      const box = document.getElementById("mg-dir-q");
      if (!box) return;
      box.innerHTML = `
        <div class="rpg-mg-hero">
          <div class="rpg-mg-portrait"><span>👔</span><div class="rpg-mg-mood">Niecierpliwy</div></div>
          <div class="rpg-mg-bubble">
            <div class="rpg-mg-label">Dyrektor • Narada Zarządu</div>
            <div class="rpg-mg-text">„${q.ask}”</div>
          </div>
        </div>
        <div class="rpg-mg-list">
          ${curOpts.map((o, idx) => `
            <button type="button" class="rpg-mg-opt mg-dir-opt" data-idx="${idx}">
              <span class="rmo-icon">${o.icon}</span>
              <span class="rmo-text">${o.text}</span>
              <span class="rmo-tag">${o.tag}</span>
              <span class="rmo-key">${idx + 1}</span>
            </button>
          `).join("")}
        </div>
      `;
      box.querySelectorAll(".mg-dir-opt").forEach((btn, idx) => {
        btn.onclick = () => pickDir(idx);
      });
    };

    const pickDir = (idx) => {
      if (!this.active || !curOpts[idx]) return;
      const kind = curOpts[idx].kind;
      const st = document.getElementById("mg-dir-status");
      if (kind === "safe") {
        window.SFX.click();
        if (ticket && ticket.onStressDelta) ticket.onStressDelta(-5);
        if (st) { st.className = "rpg-mg-feedback ok"; st.textContent = "✅ Dyrektor uspokojony (−5% stresu) — naprawa leci w tle!"; }
      } else if (kind === "neutral") {
        window.SFX.error();
        pausedFor = 0.7;
        if (ticket && ticket.onStressDelta) ticket.onStressDelta(6);
        if (st) { st.className = "rpg-mg-feedback err"; st.textContent = "😬 Unik nie przekonał Dyrektora (+6% stresu, krótka pauza)."; }
      } else {
        window.SFX.alarm();
        pausedFor = 2.6;
        if (ticket && ticket.onStressDelta) ticket.onStressDelta(40);
        if (st) { st.className = "rpg-mg-feedback err"; st.textContent = "💥 Stres Dyrektora +40%! Naprawa wstrzymana na 2.6s!"; }
      }
      qIdx++;
      renderQuestion();
    };

    const onKey = (ev) => {
      if (!this.active) return;
      if (ev.key === "1") pickDir(0);
      else if (ev.key === "2") pickDir(1);
      else if (ev.key === "3") pickDir(2);
    };
    window.addEventListener("keydown", onKey);
    this._onCleanup(() => window.removeEventListener("keydown", onKey));

    body.innerHTML = `
      <div class="rpg-mg-timer-row">
        <div class="rpg-mg-timer-meta"><span>Postęp naprawy prezentacji</span><strong id="mg-dir-pct">0%</strong></div>
        <div class="rpg-mg-bar"><div id="mg-dir-bar" class="rpg-mg-bar-fill" style="width:0%"></div></div>
      </div>
      <div id="mg-dir-status" class="rpg-mg-feedback info">💬 Wybieraj dyplomatycznie, aby zyskać czas!</div>
      <div id="mg-dir-q"></div>
    `;

    renderQuestion();

    this.timerId = setInterval(() => {
      if (!this.active) return;
      if (pausedFor > 0) {
        pausedFor = Math.max(0, pausedFor - 0.1);
        return;
      }
      charge = Math.min(100, charge + 1.25);
      const pEl = document.getElementById("mg-dir-pct");
      const bEl = document.getElementById("mg-dir-bar");
      if (pEl) pEl.textContent = `${Math.round(charge)}%`;
      if (bEl) bEl.style.width = `${charge}%`;
      if (charge >= 100) {
        window.SFX.success();
        this.close();
        onWin && onWin("Prezentacja odpalona przed naradą Dyrektora!");
      }
    }, 100);
  },

  // --------------------------------------------------------------------------
  // 11. MACIEK 2: „Znajdź oczywistą bzdurę” (Point & Click — 6 sekund)
  // --------------------------------------------------------------------------
  _runSpotAbsurd(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "🔍 Znajdź oczywistą bzdurę!";
    subEl.textContent = "Masz 5 sekund, żeby kliknąć na prawdziwą absurdalną przyczynę na rysunku biurka (pudło −1.5s)!";

    const causes = [
      { id: "strip", label: "Wyłączony czerwony przełącznik na listwie pod biurkiem!" },
      { id: "sticky", label: "Karteczka samoprzylepna przyklejona na sensorze myszki!" },
      { id: "hdmi", label: "Wypięty kabel HDMI za monitorem!" },
      { id: "caps", label: "Włączony Caps Lock podczas wpisywania hasła!" }
    ];
    const target = causes[Math.floor(Math.random() * causes.length)];
    const maxTime = 5.0;
    let timeLeft = maxTime;
    let lastTickSec = 4;

    const stripOff = target.id === "strip";
    const stickyOn = target.id === "sticky";
    const hdmiLoose = target.id === "hdmi";
    const capsOn = target.id === "caps";

    body.innerHTML = `
      <div class="mg-pressure-wrap">
        <div class="mg-pressure-label">Czas na znalezienie bzdury: <span id="mg-sp-t">5.0s</span></div>
        <div class="mg-bar-bg"><div id="mg-sp-bar" class="mg-bar-fill danger" style="width:100%"></div></div>
      </div>
      <svg id="mg-spot-svg" viewBox="0 0 560 280">
        <rect x="0" y="0" width="560" height="280" fill="#0f172a"/>
        <rect x="30" y="160" width="500" height="18" rx="4" fill="#9a3412" stroke="#c2410c"/>
        <rect x="45" y="178" width="14" height="96" fill="#475569"/>
        <rect x="500" y="178" width="14" height="96" fill="#475569"/>

        <rect x="190" y="42" width="180" height="102" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <rect x="200" y="52" width="160" height="82" fill="${stripOff || hdmiLoose ? "#020617" : "#1d4ed8"}"/>
        <text x="280" y="96" fill="${stripOff || hdmiLoose ? "#ef4444" : "#f8fafc"}" font-size="13" text-anchor="middle" font-weight="bold">
          ${hdmiLoose ? "BRAK SYGNAŁU HDMI" : stripOff ? "CZARNY EKRAN" : capsOn ? "BŁĘDNE HASŁO!" : "WINDOWS OK"}
        </text>
        <rect x="270" y="144" width="20" height="16" fill="#475569"/>
        <rect x="245" y="156" width="70" height="6" fill="#64748b"/>

        <g id="spot-caps" style="cursor:pointer;">
          <rect x="155" y="164" width="175" height="22" rx="4" fill="#334155" stroke="#94a3b8"/>
          <circle cx="312" cy="171" r="6" fill="${capsOn ? "#f59e0b" : "#1e293b"}" stroke="${capsOn ? "#fef08a" : "#475569"}" stroke-width="2"/>
          <text x="312" y="154" fill="${capsOn ? "#fbbf24" : "#64748b"}" font-size="10" text-anchor="middle" font-weight="bold">
            ${capsOn ? "CAPS ON!" : "Caps"}
          </text>
        </g>

        <g id="spot-sticky" style="cursor:pointer;">
          <ellipse cx="408" cy="170" rx="26" ry="12" fill="#475569" stroke="#cbd5e1"/>
          ${stickyOn
            ? `<rect x="394" y="166" width="28" height="18" rx="2" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
               <text x="408" y="152" fill="#fde047" font-size="10" text-anchor="middle" font-weight="bold">KARTECZKA!</text>`
            : `<circle cx="408" cy="170" r="3" fill="#ef4444"/>`}
        </g>

        <g id="spot-hdmi" style="cursor:pointer;">
          <path d="${hdmiLoose ? "M 370 112 Q 420 120 412 152" : "M 370 112 Q 400 130 390 160"}"
                fill="none" stroke="${hdmiLoose ? "#ef4444" : "#38bdf8"}" stroke-width="5" stroke-linecap="round"/>
          <rect x="${hdmiLoose ? 404 : 366}" y="${hdmiLoose ? 148 : 107}" width="16" height="11" rx="2" fill="${hdmiLoose ? "#fbbf24" : "#64748b"}"/>
          ${hdmiLoose ? `<text x="438" y="142" fill="#fbbf24" font-size="10" font-weight="bold">HDMI WYPADŁ!</text>` : ""}
        </g>

        <g id="spot-strip" style="cursor:pointer;">
          <rect x="92" y="242" width="128" height="24" rx="5" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
          <rect x="102" y="247" width="28" height="14" rx="2" fill="${stripOff ? "#3f1d1d" : "#ef4444"}" stroke="#fca5a5"/>
          <text x="116" y="258" fill="#fff" font-size="10" text-anchor="middle" font-weight="bold">${stripOff ? "OFF (0)" : "ON"}</text>
          <circle cx="152" cy="254" r="5" fill="#0f172a" stroke="#475569"/>
          <circle cx="176" cy="254" r="5" fill="#0f172a" stroke="#475569"/>
          <circle cx="200" cy="254" r="5" fill="#0f172a" stroke="#475569"/>
          ${stripOff ? `<text x="155" y="234" fill="#f87171" font-size="11" text-anchor="middle" font-weight="bold">LISTWA WYŁĄCZONA!</text>` : ""}
        </g>
      </svg>
      <div id="mg-spot-msg" style="font-size:12px;color:#cbd5e1;">Kliknij bezpośrednio w uszkodzony/absurdalny element pod lub na biurku!</div>
    `;

    causes.forEach(c => {
      const el = document.getElementById(`spot-${c.id}`);
      if (!el) return;
      el.onclick = () => {
        if (!this.active) return;
        if (c.id === target.id) {
          window.SFX.success();
          this.close();
          onWin && onWin({ cause: target.label });
        } else {
          window.SFX.error();
          timeLeft = Math.max(0.2, timeLeft - 1.5);
          const msg = document.getElementById("mg-spot-msg");
          if (msg) {
            msg.textContent = "❌ To akurat wygląda dobrze! Szukaj prawdziwej bzdury (−1.5s)!";
            msg.style.color = "#f87171";
          }
        }
      };
    });

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 0.1;
      const ceilSec = Math.ceil(timeLeft);
      if (timeLeft <= 3.0 && ceilSec < lastTickSec && ceilSec > 0) {
        lastTickSec = ceilSec;
        window.SFX.tickPulse(timeLeft <= 2.0);
      }
      const tEl = document.getElementById("mg-sp-t");
      const bEl = document.getElementById("mg-sp-bar");
      if (tEl) tEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
      if (bEl) bEl.style.width = `${Math.max(0, (timeLeft / maxTime) * 100)}%`;
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail && onFail(`Nie znalazłeś bzdury na czas! (${target.label})`);
      }
    }, 100);
  },

  // --------------------------------------------------------------------------
  // 12. MACIEK 2: Bajera u Kingi na Recepcji (Parter)
  // --------------------------------------------------------------------------
  _runKingaChat(titleEl, subEl, body, ticket, onWin) {
    const modal = document.getElementById("minigame-modal");
    const box = modal ? modal.querySelector(".minigame-box") : null;
    if (box) box.classList.add("kinga-mode");

    titleEl.textContent = "Kinga • Recepcja";
    subEl.textContent = "Wyczuj nastrój i wybierz najlepszy temat rozmowy.";

    const scenarios = [
      {
        mood: "Czujna",
        cue: "Kinga dyskretnie zerka na wejście i co chwilę poprawia listę gości.",
        good: "control",
        hitMsg: "Pssst! Gość z Kontroli pytał o nasze piętro — zaraz coś może wyskoczyć!",
        missMsg: "Skoro już tu stoisz, wnieś proszę te 4 pudła papieru na górę..."
      },
      {
        mood: "Zmęczona",
        cue: "Kinga obraca w dłoniach pusty kubek i wzdycha patrząc w stronę kuchni.",
        good: "coffee",
        hitMsg: "Słyszałam w kuchni, że u Księgowych i w Dokumentacji zaraz zacznie się akcja!",
        missMsg: "Skoro już tu stoisz, wnieś proszę te 4 pudła papieru na górę..."
      },
      {
        mood: "W dobrym humorze",
        cue: "Kinga cicho nuci pod nosem czołówkę wczorajszego serialu kryminalnego.",
        good: "series",
        hitMsg: "Co za odcinek! A przy okazji — Dyrektor kogoś szukał, a z serwerowni coś piszczało!",
        missMsg: "Skoro już tu stoisz, wnieś proszę te 4 pudła papieru na górę..."
      }
    ];
    const sc = scenarios[Math.floor(Math.random() * scenarios.length)];

    const topics = [
      { id: "coffee", icon: "☕", tone: "Kuchnia", text: "„Znowu jakaś przygoda z ekspresem do kawy?”" },
      { id: "control", icon: "🕵️", tone: "Plotki", text: "„Kto dzisiaj przyszedł w ważnej sprawie?”" },
      { id: "series", icon: "📺", tone: "Na luzie", text: "„Oglądałaś wczoraj nowy odcinek tego serialu?”" }
    ];

    body.innerHTML = `
      <div class="kinga-chat-hero">
        <div class="kinga-portrait">
          <span>💁‍♀️</span>
          <div class="kinga-mood-badge">${sc.mood}</div>
        </div>
        <div class="kinga-cue-bubble">
          <div class="kinga-cue-label">Obserwacja</div>
          <div class="kinga-cue-text">${sc.cue}</div>
        </div>
      </div>
      <div class="kinga-topic-list">
        ${topics.map((t, idx) => `
          <button type="button" class="kinga-topic-btn" data-topic="${t.id}">
            <span class="kt-icon">${t.icon}</span>
            <span class="kt-copy">
              <span class="kt-quote">${t.text}</span>
            </span>
            <span class="kt-tone">${t.tone}</span>
            <span class="kt-key">${idx + 1}</span>
          </button>
        `).join("")}
      </div>
    `;

    const showResult = (hit) => {
      const msg = hit ? sc.hitMsg : sc.missMsg;
      const fx = hit ? "🎯 Złoty Cynk na 30 s • −4% Stresu • +5% Audyt" : "📦 Przerwa: 4 pudła papieru (12 s)";
      body.innerHTML = `
        <div class="kinga-result ${hit ? "hit" : "miss"}">
          <div class="kr-badge">${hit ? "TRAFIONY TEMAT" : "PUDŁO"}</div>
          <div class="kr-quote">„${msg}”</div>
          <div class="kr-fx">${fx}</div>
          <button type="button" class="kinga-done-btn ${hit ? "hit" : "miss"}" id="kinga-done-btn">
            ${hit ? "Super, dzięki! →" : "No dobra, idę..."}
          </button>
        </div>
      `;
      const finish = () => {
        if (!this.active) return;
        this.close();
        onWin && onWin({ hit, message: `Kinga: „${msg}”` });
      };
      document.getElementById("kinga-done-btn").onclick = finish;
      const onKey = (ev) => {
        if (ev.code === "Enter" || ev.code === "Space") { ev.preventDefault(); finish(); }
      };
      document.addEventListener("keydown", onKey, { once: true });
      this._onCleanup(() => document.removeEventListener("keydown", onKey));
    };

    const pickTopic = (topicId) => {
      if (!this.active) return;
      const hit = topicId === sc.good;
      if (hit) window.SFX.kingaGossip();
      else window.SFX.error();
      showResult(hit);
    };

    body.querySelectorAll(".kinga-topic-btn").forEach(btn => {
      btn.onclick = () => pickTopic(btn.dataset.topic);
    });
    const onNumKey = (ev) => {
      if (!this.active) return;
      if (ev.key === "1") { document.removeEventListener("keydown", onNumKey); pickTopic(topics[0].id); }
      else if (ev.key === "2") { document.removeEventListener("keydown", onNumKey); pickTopic(topics[1].id); }
      else if (ev.key === "3") { document.removeEventListener("keydown", onNumKey); pickTopic(topics[2].id); }
    };
    document.addEventListener("keydown", onNumKey);
    this._onCleanup(() => document.removeEventListener("keydown", onNumKey));
  },

  // --------------------------------------------------------------------------
  // 13. EVENT KRYZYSOWY: „Faktura_ZUS_2026.pdf.exe” (3-osobowa sztafeta)
  // --------------------------------------------------------------------------
  _runCrisisRansomware(titleEl, subEl, body, ticket, onWin) {
    titleEl.textContent = "🚨 KRYZYS: Faktura_ZUS_2026.pdf.exe";
    subEl.textContent = "Wazuh + ESET wyją! Wykonaj szybką 3-osobową sztafetę (Maciek → Mirek → Daniel), zanim infekcja zje Serwerownię!";

    let step = 1;

    const renderRelay = () => {
      body.innerHTML = `
        <div class="mg-crisis-relay">
          <div class="mg-relay-step ${step === 1 ? "active" : step > 1 ? "done" : ""}">
            <div>
              <strong>1. MACIEK — Switch MikroTik</strong>
              <div style="font-size:11.5px;color:#cbd5e1;">Zatrzymaj rozprzestrzenianie szyfrowania po piętrach</div>
            </div>
            <button id="cr-step-1" class="crisis-btn" style="width:auto;padding:8px 14px;" ${step !== 1 ? "disabled" : ""}>
              ${step > 1 ? "✅ VLAN 20 ODCIĘTY" : "🔴 ODETNIJ VLAN 20"}
            </button>
          </div>

          <div class="mg-relay-step ${step === 2 ? "active" : step > 2 ? "done" : ""}">
            <div>
              <strong>2. MIREK — Okno Active Directory</strong>
              <div style="font-size:11.5px;color:#cbd5e1;">Konto: Janina Nowak (Księgowa — źródło infekcji)</div>
            </div>
            <button id="cr-step-2" class="primary-btn" ${step !== 2 ? "disabled" : ""}>
              ${step > 2 ? "✅ KONTO WYŁĄCZONE" : "🔒 Disable Account"}
            </button>
          </div>

          <div class="mg-relay-step ${step === 3 ? "active" : ""}">
            <div>
              <strong>3. DANIEL — Raport dla IOD / KSC</strong>
              <div style="font-size:11.5px;color:#cbd5e1;">Zgłoś incydent w terminie, by uniknąć kary Audytu KRI</div>
            </div>
            <button id="cr-step-3" class="primary-btn" ${step !== 3 ? "disabled" : ""}>
              📋 PODBIJ RAPORT IOD
            </button>
          </div>
        </div>
      `;

      const b1 = document.getElementById("cr-step-1");
      const b2 = document.getElementById("cr-step-2");
      const b3 = document.getElementById("cr-step-3");
      if (b1) b1.onclick = () => { if (step === 1) { step = 2; window.SFX.click(); renderRelay(); } };
      if (b2) b2.onclick = () => { if (step === 2) { step = 3; window.SFX.click(); renderRelay(); } };
      if (b3) b3.onclick = () => {
        if (step === 3) {
          window.SFX.stamp();
          this.close();
          onWin && onWin();
        }
      };
    };

    renderRelay();
  }
};
