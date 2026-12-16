// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI - 4 Trudniejsze Mini-gry Modalne
// ============================================================================

window.MiniGames = {
  active: false,
  timerId: null,

  close() {
    this.active = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    const modal = document.getElementById("minigame-modal");
    if (modal) modal.classList.add("hidden");
  },

  start(type, ticket, onWin, onFail) {
    this.close();
    this.active = true;
    const modal = document.getElementById("minigame-modal");
    const body = document.getElementById("minigame-body");
    const titleEl = document.getElementById("minigame-title");
    const subEl = document.getElementById("minigame-sub");

    modal.classList.remove("hidden");

    if (type === "plotter") this._runPlotter(titleEl, subEl, body, ticket, onWin, onFail);
    else if (type === "ad") this._runAD(titleEl, subEl, body, ticket, onWin, onFail);
    else if (type === "patchpanel") this._runPatchPanel(titleEl, subEl, body, ticket, onWin, onFail);
    else if (type === "papers") this._runPapers(titleEl, subEl, body, ticket, onWin, onFail);
  },

  // 1. AWARIA PLOTERA CANON TX-3100 (4 punkty + szybsze ciśnienie)
  _runPlotter(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "🖨️ AWARIA PLOTERA CANON TX-3100";
    subEl.textContent = "Wyciągnij papier w kolejności (1 → 2 → 3 → 4), wyczyść kolejkę i zrestartuj Spooler zanim wybuchnie!";

    let step = 1;
    let pressure = 20;

    const points = [
      { s: 3, label: "📄 Punkt 3: Głowica tnąca" },
      { s: 1, label: "📄 Punkt 1: Podajnik dolny" },
      { s: 4, label: "📄 Punkt 4: Moduł wyjścia A0" },
      { s: 2, label: "📄 Punkt 2: Rolka główna" }
    ];

    body.innerHTML = `
      <div class="mg-plotter">
        <div class="mg-pressure-wrap">
          <div class="mg-pressure-label">Ciśnienie głowicy / Irytacja Geodetów: <span id="mg-p-val">20%</span></div>
          <div class="mg-bar-bg"><div id="mg-p-bar" class="mg-bar-fill danger" style="width:20%"></div></div>
        </div>
        <div class="mg-plotter-diagram">
          <div class="mg-jam-zone">
            ${points.map(p => `<button class="mg-jam-btn" data-step="${p.s}">${p.label}</button>`).join("")}
          </div>
          <div class="mg-spooler-controls">
            <button id="mg-btn-queue" class="mg-action-btn" disabled>🗑️ Wyczyść kolejkę (284 pliki)</button>
            <button id="mg-btn-spooler" class="mg-action-btn" disabled>🔄 Restart usługi Print Spooler</button>
          </div>
        </div>
        <div id="mg-plotter-status" class="mg-status-msg">Krok 1: Kliknij Punkt 1 (Podajnik dolny)!</div>
      </div>
    `;

    const pVal = document.getElementById("mg-p-val");
    const pBar = document.getElementById("mg-p-bar");
    const status = document.getElementById("mg-plotter-status");
    const btnQueue = document.getElementById("mg-btn-queue");
    const btnSpooler = document.getElementById("mg-btn-spooler");

    this.timerId = setInterval(() => {
      if (!this.active) return;
      pressure += 3.1;
      if (pressure >= 100) {
        window.SFX.error();
        this.close();
        onFail("Ploter Canon TX-3100 wypluł rolkę 30 metrów papieru!");
        return;
      }
      pVal.textContent = `${Math.round(pressure)}%`;
      pBar.style.width = `${pressure}%`;
    }, 200);

    body.querySelectorAll(".mg-jam-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = Number(btn.dataset.step);
        if (s === step) {
          window.SFX.click();
          btn.classList.add("done");
          btn.disabled = true;
          step++;
          if (step <= 4) status.textContent = `Dobrze! Teraz kliknij Punkt ${step}!`;
          else {
            status.textContent = "Papier usunięty! Wyczyść kolejkę wydruku.";
            btnQueue.disabled = false;
            btnQueue.classList.add("ready");
          }
        } else {
          window.SFX.error();
          pressure = Math.min(98, pressure + 18);
          status.textContent = `Zła kolejność! (+18% ciśnienia)! Szukaj Punktu ${step}.`;
        }
      });
    });

    btnQueue.addEventListener("click", () => {
      if (step !== 5) return;
      window.SFX.click();
      btnQueue.disabled = true;
      btnQueue.classList.remove("ready");
      btnQueue.classList.add("done");
      step = 6;
      btnSpooler.disabled = false;
      btnSpooler.classList.add("ready");
      status.textContent = "Kolejka pusta! Zrestartuj usługę Print Spooler!";
    });

    btnSpooler.addEventListener("click", () => {
      if (step !== 6) return;
      window.SFX.success();
      this.close();
      onWin("Ploter Canon TX-3100 znów drukuje mapy! Bonus +50%!");
    });
  },

  // 2. SZYBKI PANEL ACTIVE DIRECTORY (3 akcje z 8, pułapki)
  _runAD(titleEl, subEl, body, ticket, onWin, onFail) {
    const scenarios = [
      {
        user: "Janina Kowalska (Wydział Finansów)",
        issue: "Konto zablokowane po 5 błędnych hasłach + brak uprawnień do przelewów.",
        needed: ["unlock", "reset", "group"],
        hint: "Odblokuj konto, zresetuj hasło i dodaj do grupy bezpieczeństwa."
      },
      {
        user: "Marek Nowak (Nowy pracownik – Kadry)",
        issue: "Nowe konto w AD: włącz konto, dodaj do grupy VPN i wymuś zmianę hasła.",
        needed: ["enable", "group", "reset"],
        hint: "Włącz konto, dodaj do grupy i zresetuj hasło."
      },
      {
        user: "Alert Wazuh: konto 'sekretariat_temp'",
        issue: "Włamywacz na koncie! Wyłącz konto, zabierz sesje i zresetuj hasło.",
        needed: ["disable", "revoke", "reset"],
        hint: "Wyłącz konto, unieważnij sesje (Revoke) i zresetuj hasło."
      }
    ];
    const sc = scenarios[Math.floor(Math.random() * scenarios.length)];
    let timeLeft = 9.0;
    const selected = new Set();

    titleEl.textContent = "🔐 PANEL ACTIVE DIRECTORY (TRUDNY)";
    subEl.textContent = "Wybierz dokładnie 3 właściwe akcje w AD w 9 sekund. Uważaj na pułapki!";

    const actions = [
      { id: "unlock", label: "🔓 Unlock Account", cls: "ad-safe" },
      { id: "reset", label: "🔑 Reset Password", cls: "ad-safe" },
      { id: "group", label: "👥 Add to Security Group", cls: "ad-safe" },
      { id: "enable", label: "✅ Enable Account", cls: "ad-safe" },
      { id: "disable", label: "⛔ Disable Account", cls: "ad-warn" },
      { id: "revoke", label: "🛑 Revoke Active Tokens", cls: "ad-warn" },
      { id: "delete", label: "💀 DELETE USER", cls: "ad-danger" },
      { id: "nuke", label: "☢️ DROP AD DOMAIN", cls: "ad-danger" }
    ];

    body.innerHTML = `
      <div class="mg-ad">
        <div class="mg-ad-card">
          <div><strong>Użytkownik:</strong> ${sc.user}</div>
          <div><strong>Zgłoszenie:</strong> ${sc.issue}</div>
          <div class="mg-ad-timer">Pozostały czas: <span id="mg-ad-time">9.0s</span></div>
        </div>
        <div class="mg-ad-grid">
          ${actions.map(a => `<button class="mg-ad-btn ${a.cls}" data-id="${a.id}">${a.label}</button>`).join("")}
        </div>
        <div id="mg-ad-status" class="mg-status-msg">Wskazówka: ${sc.hint} (0/3)</div>
      </div>
    `;

    const timeEl = document.getElementById("mg-ad-time");
    const statusEl = document.getElementById("mg-ad-status");

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail("Czas minął! Kontroler domeny nie doczekał się zmian.");
        return;
      }
      timeEl.textContent = `${timeLeft.toFixed(1)}s`;
    }, 100);

    body.querySelectorAll(".mg-ad-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (id === "delete" || id === "nuke") {
          window.SFX.error();
          this.close();
          onFail("KATASTROFA! Kliknięto destrukcyjną akcję w Active Directory!");
          return;
        }
        if (sc.needed.includes(id)) {
          window.SFX.click();
          selected.add(id);
          btn.classList.add("done");
          btn.disabled = true;
          statusEl.textContent = `Postęp: ${selected.size}/3 akcji`;
          if (selected.size === sc.needed.length) {
            window.SFX.success();
            this.close();
            onWin("Akcje w Active Directory wykonane bezbłędnie! (+50% bonusu)");
          }
        } else {
          window.SFX.error();
          timeLeft = Math.max(0.5, timeLeft - 2.5);
          statusEl.textContent = "Błędna opcja! (-2.5s)";
        }
      });
    });
  },

  // 3. PATCHPANEL / SIEĆ MIKROTIK (4 pary VLAN)
  _runPatchPanel(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "🔌 PATCHPANEL / MIKROTIK (4 VLAN-y)";
    subEl.textContent = "Połącz wszystkie 4 kable VLAN z właściwymi portami w 10 sekund!";

    const sources = [
      { id: "red", label: "VLAN 10 (Finanse)", color: "#ef4444" },
      { id: "blue", label: "VLAN 20 (Rejony VPN)", color: "#3b82f6" },
      { id: "green", label: "VLAN 30 (Geodezja)", color: "#10b981" },
      { id: "amber", label: "VLAN 99 (Mgmt / Zabbix)", color: "#f59e0b" }
    ];
    const targets = [
      { id: "green", label: "Port eth3 [VLAN 30]" },
      { id: "amber", label: "Port eth4 [VLAN 99]" },
      { id: "red", label: "Port eth1 [VLAN 10]" },
      { id: "blue", label: "Port eth2 [VLAN 20]" }
    ];

    let selectedSrc = null;
    const matched = new Set();
    let timeLeft = 10.0;

    body.innerHTML = `
      <div class="mg-patch">
        <div class="mg-ad-timer">Limit czasu: <span id="mg-pp-time">10.0s</span></div>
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
        <div id="mg-pp-status" class="mg-status-msg">Wybierz kabel po lewej stronie.</div>
      </div>
    `;

    const timeEl = document.getElementById("mg-pp-time");
    const statusEl = document.getElementById("mg-pp-status");

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 0.1;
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
        statusEl.textContent = "Kliknij pasujący port po prawej!";
      });
    });

    body.querySelectorAll(".mg-port-btn.dst").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!selectedSrc || matched.has(btn.dataset.id)) return;
        if (btn.dataset.id === selectedSrc) {
          window.SFX.click();
          matched.add(selectedSrc);
          body.querySelector(`.mg-port-btn.src[data-id="${selectedSrc}"]`).classList.add("done");
          btn.classList.add("done");
          selectedSrc = null;
          statusEl.textContent = `Połączono ${matched.size}/4 VLAN-ów!`;
          if (matched.size === 4) {
            window.SFX.success();
            this.close();
            onWin("Wszystkie 4 VLAN-y na MikroTiku działają! (+50% bonusu)");
          }
        } else {
          window.SFX.error();
          timeLeft = Math.max(0.5, timeLeft - 2.5);
          statusEl.textContent = "Zły port! Pętla RSTP (-2.5s)!";
        }
      });
    });
  },

  // 4. BIURKO KIEROWNIKA (2 pisma z rzędu w 12s)
  _runPapers(titleEl, subEl, body, ticket, onWin, onFail) {
    titleEl.textContent = "📜 BIURKO KIEROWNIKA (KRI / IOD)";
    subEl.textContent = "Sprawdź dokładnie 2 pisma z rzędu (Zgodność KRI/RODO + Pieczątka + Ważny termin).";

    const docs = [
      { title: "Wniosek o nadanie uprawnień w AD", dept: "Biuro Prawne", kri: true, stamp: true, dateOk: true, rodo: "Zanonimizowane (OK)", valid: true, reason: "Wszystko kompletne." },
      { title: "Baza PESEL na pendrive bez szyfrowania", dept: "Wydział Transportu", kri: false, stamp: true, dateOk: true, rodo: "BRAK SZYFROWANIA", valid: false, reason: "Brak szyfrowania narusza KRI/RODO!" },
      { title: "Zapotrzebowanie na switch MikroTik", dept: "Dział IT", kri: true, stamp: false, dateOk: true, rodo: "Nie dotyczy (OK)", valid: false, reason: "Brak pieczątki i podpisu!" },
      { title: "Raport kwartalny Wazuh", dept: "Audyt / IOD", kri: true, stamp: true, dateOk: true, rodo: "Zgodne z KSC/KRI", valid: true, reason: "Dokument prawidłowy." },
      { title: "Przetarg na licencje (przeterminowany)", dept: "Zamówienia Publ.", kri: true, stamp: true, dateOk: false, rodo: "Zgodne z KRI", valid: false, reason: "Dokument ma przeterminowaną datę!" }
    ];

    let docIndex = 0;
    const picked = [
      docs[Math.floor(Math.random() * docs.length)],
      docs[Math.floor(Math.random() * docs.length)]
    ];
    let timeLeft = 12.0;

    const renderDoc = () => {
      const doc = picked[docIndex];
      body.innerHTML = `
        <div class="mg-papers">
          <div class="mg-ad-timer">Dokument ${docIndex + 1}/2 • Czas: <span id="mg-doc-time">${timeLeft.toFixed(1)}s</span></div>
          <div class="mg-doc-sheet">
            <div class="mg-doc-header">MZDW CENTRALA – UL. KOLEJOWA</div>
            <div class="mg-doc-title">${doc.title}</div>
            <div class="mg-doc-row"><span>Wydział:</span> <strong>${doc.dept}</strong></div>
            <div class="mg-doc-row"><span>Zgodność KRI/RODO:</span> <strong class="${doc.kri ? 'ok' : 'bad'}">${doc.rodo}</strong></div>
            <div class="mg-doc-row"><span>Pieczątka & Podpis:</span> <strong class="${doc.stamp ? 'ok' : 'bad'}">${doc.stamp ? 'OBECNA [✓]' : 'BRAK [✗]'}</strong></div>
            <div class="mg-doc-row"><span>Termin ważności:</span> <strong class="${doc.dateOk ? 'ok' : 'bad'}">${doc.dateOk ? 'AKTUALNY [✓]' : 'PRZETERMINOWANY [✗]'}</strong></div>
          </div>
          <div class="mg-doc-actions">
            <button id="mg-doc-approve" class="mg-doc-btn approve">✅ ZATWIERDŹ PISMO</button>
            <button id="mg-doc-reject" class="mg-doc-btn reject">❌ ODEŚLIJ DO POPRAWKI</button>
          </div>
        </div>
      `;

      const resolve = (approved) => {
        window.SFX.stamp();
        if (approved === doc.valid) {
          docIndex++;
          if (docIndex >= 2) {
            window.SFX.success();
            this.close();
            onWin("Oba pisma sprawdzone perfekcyjnie! (+50% bonusu)");
          } else {
            window.SFX.click();
            renderDoc();
          }
        } else {
          window.SFX.error();
          this.close();
          onFail(`Błąd formalny przy dokumencie ${docIndex + 1}! ${doc.reason}`);
        }
      };

      document.getElementById("mg-doc-approve").addEventListener("click", () => resolve(true));
      document.getElementById("mg-doc-reject").addEventListener("click", () => resolve(false));
    };

    renderDoc();

    this.timerId = setInterval(() => {
      if (!this.active) return;
      timeLeft -= 0.1;
      const tEl = document.getElementById("mg-doc-time");
      if (tEl) tEl.textContent = `${timeLeft.toFixed(1)}s`;
      if (timeLeft <= 0) {
        window.SFX.error();
        this.close();
        onFail("Termin minął! Biuro Kontroli wpisało uwagę do protokołu.");
      }
    }, 100);
  }
};
