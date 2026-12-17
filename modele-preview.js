// ============================================================================
// PODGLĄD MODELI 3D — MZDW EDITION (PŁASKI TEREN EKSPOZYCYJNY)
// Niezależny podgląd: nie modyfikuje głównego projektu gry!
// Zawiera: stoły, biurka, fotele ergonomiczne, PC Midi/Mini, laptop, monitory,
//          klawiaturę 3D, myszy (klasyczną + pionową), USB, VoIP, listwę,
//          drukarkę laserową, duże MFP A3, ploter Canon TX-3100 A0 (animowany),
//          skaner, szafę rack 42U, 12 zróżnicowanych pracowników oraz galerię
//          obrazów dróg, mostów i tras rowerowych MZDW (1024×640 Canvas).
// ============================================================================

(function () {
  const container = document.getElementById("viewport");
  const hudZone = document.getElementById("hud-zone");
  const hudInfo = document.getElementById("hud-info");
  const hudStats = document.getElementById("hud-stats");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcbd5e1);
  scene.fog = new THREE.FogExp2(0xcbd5e1, 0.0052);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 200);
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Oświetlenie showroomowe (miękkie cienie + naturalna kolorystyka)
  scene.add(new THREE.AmbientLight(0xf8fafc, 0.52));
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x64748b, 0.42));
  const sun = new THREE.DirectionalLight(0xfffbeb, 0.92);
  sun.position.set(24, 44, 38);
  sun.target.position.set(2, 0, 10);
  scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -52;
  sun.shadow.camera.right = 52;
  sun.shadow.camera.top = 46;
  sun.shadow.camera.bottom = -46;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xbae6fd, 0.35);
  rim.position.set(-22, 16, -18);
  scene.add(rim);

  // --------------------------------------------------------------------------
  // PROCEDURALNE TEKSTURY CANVAS (100% OFFLINE)
  // --------------------------------------------------------------------------
  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    if (repeatX > 1 || repeatY > 1) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, repeatY);
    }
    t.anisotropy = 4;
    return t;
  }

  const TEX = {
    concrete: makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#d4dae2";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4500; i++) {
        const v = 198 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.strokeStyle = "rgba(100,116,139,0.22)";
      ctx.lineWidth = 2;
      for (let g = 0; g <= w; g += 128) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(w, g); ctx.stroke();
      }
    }, 10, 10),

    oak: makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#c89f72";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const tone = Math.sin(y * 0.14) * 12 + (Math.random() - 0.5) * 10;
        const r = Math.min(255, Math.max(0, 198 + tone));
        const g = Math.min(255, Math.max(0, 154 + tone * 0.8));
        const b = Math.min(255, Math.max(0, 106 + tone * 0.6));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(0, y, w, 2);
      }
      for (let i = 0; i < 20; i++) {
        ctx.strokeStyle = "rgba(92,64,36,0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const sy = Math.random() * h;
        ctx.moveTo(0, sy);
        ctx.bezierCurveTo(w * 0.3, sy + (Math.random() - 0.5) * 18, w * 0.7, sy + (Math.random() - 0.5) * 18, w, sy);
        ctx.stroke();
      }
    }),

    walnut: makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#5c3b28";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const t = Math.sin(y * 0.22) * 10 + (Math.random() - 0.5) * 8;
        ctx.fillStyle = `rgb(${94 + t},${60 + t * 0.7},${40 + t * 0.5})`;
        ctx.fillRect(0, y, w, 2);
      }
    }),

    pcMesh: makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = "#181d25";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0b0f16";
      for (let y = 18; y < h - 100; y += 10) {
        for (let x = 20; x < w - 20; x += 10) {
          ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = "#262f3d";
      ctx.fillRect(18, h - 86, w - 36, 70);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(36, h - 54, 18, 6);
      ctx.fillStyle = "#334155";
      ctx.fillRect(80, h - 58, 34, 12);
      ctx.fillRect(128, h - 58, 34, 12);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(178, h - 56, 22, 8);
    }),

    rackFront: makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      for (let u = 0; u < 20; u++) {
        const y = 16 + u * 24;
        ctx.fillStyle = u % 5 === 0 ? "#1e293b" : "#111827";
        ctx.fillRect(14, y, w - 28, 20);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(14, y, w - 28, 20);
        if (u === 2 || u === 7) {
          // MikroTik / Switch z portami RJ45
          for (let p = 0; p < 16; p++) {
            ctx.fillStyle = "#020617";
            ctx.fillRect(26 + p * 12, y + 4, 9, 11);
            ctx.fillStyle = p % 3 === 0 ? "#10b981" : "#f59e0b";
            ctx.fillRect(26 + p * 12, y + 16, 4, 2);
          }
        } else {
          // Dyski NVMe/SAS + diody
          for (let d = 0; d < 6; d++) {
            ctx.fillStyle = "#1f2937";
            ctx.fillRect(24 + d * 30, y + 3, 26, 14);
            ctx.fillStyle = d % 2 === 0 ? "#22c55e" : "#38bdf8";
            ctx.fillRect(26 + d * 30, y + 5, 4, 4);
          }
        }
      }
    }),

    keyboard: makeCanvasTex(512, 192, (ctx, w, h) => {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, w, h);
      const drawKey = (x, y, kw, kh, lbl, fill = "#334155") => {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, kw, kh);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, kw, kh);
        if (lbl) {
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 11px Segoe UI";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(lbl, x + kw / 2, y + kh / 2);
        }
      };
      drawKey(12, 12, 30, 22, "ESC", "#dc2626");
      for (let i = 0; i < 12; i++) drawKey(56 + i * 28, 12, 24, 22, `F${i + 1}`);
      const rows = ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"];
      rows.forEach((r, ri) => {
        const ox = 12 + ri * 14;
        for (let ci = 0; ci < r.length; ci++) drawKey(ox + ci * 29, 44 + ri * 28, 25, 24, r[ci]);
      });
      drawKey(12, 156, 42, 24, "Ctrl");
      drawKey(58, 156, 36, 24, "Win");
      drawKey(98, 156, 36, 24, "Alt");
      drawKey(138, 156, 158, 24, "SPACE");
      drawKey(300, 156, 36, 24, "Alt");
      drawKey(340, 156, 42, 24, "Ctrl");
      // Numpad
      for (let ry = 0; ry < 4; ry++) {
        for (let cx = 0; cx < 3; cx++) drawKey(408 + cx * 30, 44 + ry * 28, 26, 24, `${(ry * 3 + cx + 1) % 10}`);
      }
      drawKey(408, 156, 56, 24, "0");
      drawKey(468, 156, 26, 24, ".");
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(430, 22, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(452, 22, 4, 0, Math.PI * 2); ctx.fill();
    }),

    screenZabbix: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, 34);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 17px Segoe UI"; ctx.fillText("ZABBIX • CENTRALA MZDW (ul. Kolejowa)", 14, 22);
      const cards = [["PROXMOX VE", "ONLINE", "#10b981"], ["MIKROTIK CRS", "OK • 12ms", "#38bdf8"], ["UPS APC", "98% BAT", "#22c55e"], ["WAZUH SIEM", "1 ALERT", "#f59e0b"]];
      cards.forEach(([t, v, c], i) => {
        const x = 14 + i * 124;
        ctx.fillStyle = "#131e33"; ctx.fillRect(x, 48, 114, 62);
        ctx.fillStyle = c; ctx.fillRect(x, 48, 114, 5);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 11px Segoe UI"; ctx.fillText(t, x + 8, 70);
        ctx.fillStyle = "#f8fafc"; ctx.font = "bold 16px Consolas"; ctx.fillText(v, x + 8, 96);
      });
      // Wykres ruchu sieciowego
      ctx.fillStyle = "#131e33"; ctx.fillRect(14, 126, 484, 178);
      ctx.strokeStyle = "rgba(148,163,184,0.2)";
      for (let gy = 150; gy < 300; gy += 30) { ctx.beginPath(); ctx.moveTo(24, gy); ctx.lineTo(486, gy); ctx.stroke(); }
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3; ctx.beginPath();
      for (let px = 0; px <= 460; px += 12) {
        const py = 230 + Math.sin(px * 0.03) * 32 + Math.cos(px * 0.07) * 18;
        if (px === 0) ctx.moveTo(26 + px, py); else ctx.lineTo(26 + px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let px = 0; px <= 460; px += 12) {
        const py = 250 + Math.cos(px * 0.025) * 20;
        if (px === 0) ctx.moveTo(26 + px, py); else ctx.lineTo(26 + px, py);
      }
      ctx.stroke();
    }),

    screenExcel: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, w, 36);
      ctx.fillStyle = "#f8fafc"; ctx.font = "bold 16px Segoe UI"; ctx.fillText("MZDW_Budzet_2026.xlsx — Excel", 14, 23);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 36, w, 26);
      for (let y = 62; y < h; y += 26) {
        ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 0; x < w; x += 96) {
        ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(x, 62); ctx.lineTo(x, h); ctx.stroke();
      }
      const rows = [["DW 747", "Most Iłżanka", "12 400 000", "OK"], ["DW 627", "Trembowla", "8 250 000", "W TOKU"], ["DW 634", "Wołomin", "19 800 000", "OK"], ["ROWERY", "Wisła 1000km", "6 100 000", "PLAN"]];
      rows.forEach((r, ri) => {
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px Consolas";
        r.forEach((val, ci) => ctx.fillText(val, 8 + ci * 96, 80 + ri * 26));
      });
      ctx.fillStyle = "#dcfce7"; ctx.fillRect(288, 62, 96, 26);
      ctx.fillStyle = "#166534"; ctx.font = "bold 13px Consolas"; ctx.fillText("OK", 296, 80);
    }),

    screenAD: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 0, w, 30);
      ctx.fillStyle = "#f8fafc"; ctx.font = "bold 15px Segoe UI"; ctx.fillText("Active Directory Users and Computers — mzdw.local", 12, 20);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(8, 38, 150, 272); ctx.fillRect(166, 38, 338, 272);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px Consolas";
      ["mzdw.local", " ├ Dyrekcja", " ├ Finanse", " ├ IT_Admin", " ├ Kadry", " └ Rejony"].forEach((s, i) => ctx.fillText(s, 16, 62 + i * 24));
      ["Jan Kowalski (LOCKED)", "Ewa Nowak (Active)", "Piotr Zieliński (Active)", "Maciek Admin (DA)", "Mirek AD (DA)"].forEach((s, i) => {
        ctx.fillStyle = i === 0 ? "#fee2e2" : "#f8fafc";
        ctx.fillRect(174, 48 + i * 28, 320, 24);
        ctx.fillStyle = i === 0 ? "#b91c1c" : "#0f172a";
        ctx.fillText(s, 182, 65 + i * 28);
      });
    }),

    blueprintA0: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 4; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = "rgba(30,58,138,0.16)"; ctx.lineWidth = 1;
      for (let x = 20; x < w - 10; x += 24) { ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, h - 12); ctx.stroke(); }
      for (let y = 20; y < h - 10; y += 24) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke(); }
      // Przekrój mostu łukowego na arkuszu A0
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(40, 210); ctx.lineTo(470, 210); ctx.stroke();
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(255, 225, 130, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2;
      for (let vx = 145; vx <= 365; vx += 22) {
        const dx = vx - 255;
        const ay = 225 - Math.sqrt(Math.max(0, 130 * 130 - dx * dx));
        ctx.beginPath(); ctx.moveTo(vx, ay); ctx.lineTo(vx, 210); ctx.stroke();
      }
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 16px Consolas";
      ctx.fillText("MZDW • PROJEKT MOSTU DW 747 (A0)", 26, 40);
      ctx.fillStyle = "#334155"; ctx.font = "12px Consolas";
      ctx.fillText("SKALA 1:100 • ROZPIĘTOŚĆ 64.0m • REJON RADOM", 26, 62);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(340, 245, 152, 55); ctx.strokeStyle = "#0f172a"; ctx.strokeRect(340, 245, 152, 55);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 11px Consolas"; ctx.fillText("MZDW WARSZAWA", 352, 268); ctx.fillText("CANON TX-3100", 352, 286);
    }),

    signLabel: (txt, color = "#38bdf8") => makeCanvasTex(512, 96, (ctx, w, h) => {
      ctx.fillStyle = "rgba(15,23,42,0.92)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, w / 2, h / 2);
    })
  };

  // --------------------------------------------------------------------------
  // 6 DUŻYCH GRAFIK DRÓG, MOSTÓW I TRAS ROWEROWYCH (INSPIRACJA: MZDW.PL)
  // --------------------------------------------------------------------------
  function drawSky(ctx, w, h, topCol, botCol) {
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function drawBadge(ctx, code, color = "#eab308", fg = "#0f172a") {
    ctx.fillStyle = color;
    ctx.fillRect(28, 24, 150, 52);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 24, 150, 52);
    ctx.fillStyle = fg;
    ctx.font = "bold 30px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(code, 103, 50);
    ctx.textAlign = "left";
  }

  function drawCaptionBar(ctx, w, h, title, sub) {
    const g = ctx.createLinearGradient(0, h - 108, 0, h);
    g.addColorStop(0, "rgba(15,23,42,0.0)");
    g.addColorStop(0.35, "rgba(15,23,42,0.82)");
    g.addColorStop(1, "rgba(15,23,42,0.96)");
    ctx.fillStyle = g;
    ctx.fillRect(0, h - 108, w, 108);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 32px Segoe UI, sans-serif";
    ctx.fillText(title, 34, h - 54);
    ctx.fillStyle = "#fde047";
    ctx.font = "600 20px Segoe UI, sans-serif";
    ctx.fillText(sub, 34, h - 22);
  }

  const MZDW_ARTWORKS = [
    {
      title: "DW 747 • Mosty na Iłżance i Krępiance",
      sub: "Inwestycja MZDW — nowe stalowe przeprawy łukowe",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        drawSky(ctx, w, h, "#1d4ed8", "#bae6fd");
        // Chmury
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        [[200, 120, 62], [250, 110, 50], [740, 150, 56], [795, 145, 44]].forEach(([x, y, r]) => {
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        });
        // Zieleń w tle
        ctx.fillStyle = "#166534";
        ctx.fillRect(0, 320, w, 85);
        ctx.fillStyle = "#15803d";
        for (let i = 0; i < 24; i++) {
          ctx.beginPath(); ctx.arc(i * 46, 330 + (i % 3) * 8, 34, 0, Math.PI * 2); ctx.fill();
        }
        // Rzeka z odbiciem nieba i mostu
        const wg = ctx.createLinearGradient(0, 395, 0, h);
        wg.addColorStop(0, "#0284c7"); wg.addColorStop(1, "#0c4a6e");
        ctx.fillStyle = wg; ctx.fillRect(0, 395, w, h - 395);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        for (let r = 0; r < 22; r++) ctx.fillRect(100 + (r * 73) % 820, 410 + r * 9, 90, 3);
        // Odbicie łuku w wodzie
        ctx.strokeStyle = "rgba(241,245,249,0.28)"; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.ellipse(512, 398, 285, 95, 0, 0, Math.PI); ctx.stroke();
        // Filary + pomost + asfalt
        ctx.fillStyle = "#94a3b8"; ctx.fillRect(175, 375, 44, 115); ctx.fillRect(805, 375, 44, 115);
        ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, 360, w, 30);
        ctx.fillStyle = "#334155"; ctx.fillRect(0, 346, w, 16);
        // Biały stalowy łuk mostu + wieszaki
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 16;
        ctx.beginPath(); ctx.ellipse(512, 362, 295, 195, 0, Math.PI, 0); ctx.stroke();
        ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 4;
        for (let sx = 250; sx <= 774; sx += 30) {
          const dx = (sx - 512) / 295;
          const ay = 362 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 195;
          ctx.beginPath(); ctx.moveTo(sx, ay); ctx.lineTo(sx, 355); ctx.stroke();
        }
        // Barierka + latarnie
        ctx.strokeStyle = "#f1f5f9"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 336); ctx.lineTo(w, 336); ctx.stroke();
        for (let lx = 60; lx < w; lx += 130) {
          ctx.fillStyle = "#475569"; ctx.fillRect(lx, 286, 4, 62);
          ctx.fillStyle = "#fef08a"; ctx.fillRect(lx - 4, 284, 12, 6);
        }
        drawBadge(ctx, "DW 747");
        drawCaptionBar(ctx, w, h, "DW 747 • Nowy most łukowy", "MZDW • Iłżanka i Krępianka — połączenie Mazowsza z Lubelskiem");
      })
    },
    {
      title: "DW 627 / Trembowla (Interreg PL–UA)",
      sub: "Budowa DW 627 Kosów Lacki – Sokołów Podl. i most w Trembowli",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        drawSky(ctx, w, h, "#312e81", "#fb923c");
        // Słońce
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(520, 290, 56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(254,240,138,0.22)";
        ctx.beginPath(); ctx.arc(520, 290, 110, 0, Math.PI * 2); ctx.fill();
        // Lasy w cieniu
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, 335, w, 45);
        // Woda
        const wg = ctx.createLinearGradient(0, 380, 0, h);
        wg.addColorStop(0, "#f97316"); wg.addColorStop(0.5, "#1e3a8a"); wg.addColorStop(1, "#0f172a");
        ctx.fillStyle = wg; ctx.fillRect(0, 380, w, h - 380);
        // Refleks słońca
        ctx.fillStyle = "rgba(254,240,138,0.5)";
        for (let i = 0; i < 16; i++) ctx.fillRect(460 - i * 4, 388 + i * 10, 120 + i * 8, 4);
        // Most wantowy / belkowy w perspektywie
        ctx.fillStyle = "#334155"; ctx.fillRect(0, 325, w, 24);
        ctx.fillStyle = "#475569"; ctx.fillRect(240, 349, 32, 130); ctx.fillRect(750, 349, 32, 130);
        // Pylony
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(246, 135, 20, 200); ctx.fillRect(756, 135, 20, 200);
        ctx.strokeStyle = "rgba(248,250,252,0.85)"; ctx.lineWidth = 2.5;
        for (let k = 1; k <= 7; k++) {
          ctx.beginPath(); ctx.moveTo(256, 150); ctx.lineTo(256 - k * 34, 325); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(256, 150); ctx.lineTo(256 + k * 34, 325); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(766, 150); ctx.lineTo(766 - k * 34, 325); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(766, 150); ctx.lineTo(766 + k * 34, 325); ctx.stroke();
        }
        // Światła aut na moście
        ctx.fillStyle = "#fef9c3";
        for (let c = 120; c < 920; c += 190) ctx.fillRect(c, 319, 16, 6);
        drawBadge(ctx, "DW 627");
        drawCaptionBar(ctx, w, h, "DW 627 & Most w Trembowli", "Interreg PL–UA • Kosów Lacki–Sokołów Podl. & M-19 (UA)");
      })
    },
    {
      title: "DW 634 • Zielonka – Kobyłka – Wołomin",
      sub: "Rozbudowa do przekroju 2×2 z oświetleniem LED",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        drawSky(ctx, w, h, "#0284c7", "#e0f2fe");
        ctx.fillStyle = "#15803d"; ctx.fillRect(0, 290, w, h - 290);
        // Perspektywiczna dwujezdniowa droga DW 634
        ctx.fillStyle = "#334155";
        ctx.beginPath(); ctx.moveTo(430, 290); ctx.lineTo(594, 290); ctx.lineTo(960, h); ctx.lineTo(64, h); ctx.closePath(); ctx.fill();
        // Pas zieleni rozdzielający
        ctx.fillStyle = "#16a34a";
        ctx.beginPath(); ctx.moveTo(506, 290); ctx.lineTo(518, 290); ctx.lineTo(540, h); ctx.lineTo(484, h); ctx.closePath(); ctx.fill();
        // Linie przerywane
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 5;
        ctx.setLineDash([28, 22]);
        ctx.beginPath(); ctx.moveTo(468, 290); ctx.lineTo(270, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(556, 290); ctx.lineTo(754, h); ctx.stroke();
        ctx.setLineDash([]);
        // Krawędziowe
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(432, 290); ctx.lineTo(80, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(592, 290); ctx.lineTo(944, h); ctx.stroke();
        // Czerwona ścieżka rowerowa po prawej
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath(); ctx.moveTo(610, 290); ctx.lineTo(640, 290); ctx.lineTo(1024, h - 40); ctx.lineTo(980, h); ctx.closePath(); ctx.fill();
        // Ekrany akustyczne po lewej
        ctx.fillStyle = "#65a30d";
        ctx.beginPath(); ctx.moveTo(400, 240); ctx.lineTo(422, 240); ctx.lineTo(44, 520); ctx.lineTo(0, 480); ctx.closePath(); ctx.fill();
        // Latarnie LED
        for (let i = 0; i < 6; i++) {
          const t = i / 5;
          const lx = 415 - t * 340;
          const ly = 290 + t * 220;
          const lh = 45 + t * 145;
          ctx.fillStyle = "#1e293b"; ctx.fillRect(lx, ly - lh, 5 + t * 5, lh);
          ctx.fillStyle = "#fef08a"; ctx.fillRect(lx + 5, ly - lh, 18 + t * 18, 5);
        }
        drawBadge(ctx, "DW 634");
        drawCaptionBar(ctx, w, h, "DW 634 • Zielonka – Kobyłka – Wołomin", "Modernizacja 2×2, ekrany akustyczne i ciąg rowerowy");
      })
    },
    {
      title: "Obwodnica Sierpca / Mławy — Węzeł",
      sub: "Rondo turbinowe i wiadukt drogowy (widok z lotu ptaka)",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        ctx.fillStyle = "#4d7c0f"; ctx.fillRect(0, 0, w, h);
        // Pola i zieleń
        ctx.fillStyle = "#65a30d"; ctx.fillRect(0, 0, 320, 260); ctx.fillRect(720, 350, 304, 290);
        ctx.fillStyle = "#3f6212"; ctx.fillRect(700, 0, 324, 220); ctx.fillRect(0, 360, 310, 280);
        // Drogi dojazdowe
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 268, w, 104);
        ctx.fillRect(458, 0, 108, h);
        // Rondo turbinowe w centrum
        ctx.beginPath(); ctx.arc(512, 320, 155, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#22c55e";
        ctx.beginPath(); ctx.arc(512, 320, 72, 0, Math.PI * 2); ctx.fill();
        // Wyspa z napisem
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(512, 320, 72, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([20, 16]);
        ctx.beginPath(); ctx.arc(512, 320, 114, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        // Oznakowanie pasów
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(356, 320); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(668, 320); ctx.lineTo(w, 320); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(512, 0); ctx.lineTo(512, 164); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(512, 476); ctx.lineTo(512, h); ctx.stroke();
        // Strzałki kierunkowe
        ctx.fillStyle = "#e2e8f0";
        [[180, 294, 1], [820, 344, -1]].forEach(([ax, ay, dir]) => {
          ctx.beginPath(); ctx.moveTo(ax, ay - 10); ctx.lineTo(ax + dir * 24, ay); ctx.lineTo(ax, ay + 10); ctx.closePath(); ctx.fill();
        });
        drawBadge(ctx, "OBW.");
        drawCaptionBar(ctx, w, h, "Obwodnice Sierpca i Mławy", "Bezpieczne węzły drogowe i ronda turbinowe na Mazowszu");
      })
    },
    {
      title: "Trasy Rowerowe Mazowsza (+1000 km)",
      sub: "Korytarz wiślany i połączenia z EuroVelo",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        drawSky(ctx, w, h, "#0ea5e9", "#fef9c3");
        // Łąka i rzeka Wisła
        ctx.fillStyle = "#22c55e"; ctx.fillRect(0, 290, w, h - 290);
        ctx.fillStyle = "#0284c7";
        ctx.beginPath(); ctx.moveTo(0, 310); ctx.quadraticCurveTo(320, 285, 580, 360); ctx.lineTo(0, 440); ctx.closePath(); ctx.fill();
        // Daleki most w tle
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(100, 308); ctx.quadraticCurveTo(220, 250, 340, 308); ctx.stroke();
        // Czerwona asfaltowa ścieżka rowerowa
        ctx.fillStyle = "#be123c";
        ctx.beginPath(); ctx.moveTo(640, 290); ctx.lineTo(720, 290); ctx.quadraticCurveTo(800, 460, 760, h); ctx.lineTo(310, h); ctx.quadraticCurveTo(500, 450, 640, 290); ctx.fill();
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6; ctx.setLineDash([22, 18]);
        ctx.beginPath(); ctx.moveTo(680, 290); ctx.quadraticCurveTo(640, 460, 535, h); ctx.stroke();
        ctx.setLineDash([]);
        // Piktogram roweru na drodze
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(495, 495, 32, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(605, 495, 32, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(495, 495); ctx.lineTo(545, 495); ctx.lineTo(575, 445); ctx.lineTo(520, 445); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(575, 445); ctx.lineTo(605, 495); ctx.stroke();
        // Drzewa
        [[860, 250], [920, 265], [790, 240]].forEach(([tx, ty]) => {
          ctx.fillStyle = "#78350f"; ctx.fillRect(tx, ty + 35, 14, 48);
          ctx.fillStyle = "#15803d"; ctx.beginPath(); ctx.arc(tx + 7, ty + 20, 42, 0, Math.PI * 2); ctx.fill();
        });
        drawBadge(ctx, "VELO", "#059669", "#ffffff");
        drawCaptionBar(ctx, w, h, "Trasy Rowerowe Mazowsza", "Ponad 1000 km nowych szlaków turystycznych i dojazdowych");
      })
    },
    {
      title: "Mapa Sieci DW • MZDW Warszawa",
      sub: "Schemat połączeń regionalnych i siedzib Rejonów",
      tex: makeCanvasTex(1024, 640, (ctx, w, h) => {
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
        // Stylizowana siatka kartograficzna
        ctx.strokeStyle = "rgba(56,189,248,0.12)"; ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        // Zarys Mazowsza
        ctx.fillStyle = "rgba(30,64,175,0.42)"; ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(310, 120); ctx.lineTo(540, 85); ctx.lineTo(740, 190); ctx.lineTo(790, 345);
        ctx.lineTo(660, 495); ctx.lineTo(430, 520); ctx.lineTo(250, 410); ctx.lineTo(230, 230); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Wisła
        ctx.strokeStyle = "#0ea5e9"; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(270, 200); ctx.quadraticCurveTo(470, 260, 512, 310); ctx.quadraticCurveTo(580, 405, 620, 515); ctx.stroke();
        // Sieć DW (zweryfikowane ciągi MZDW)
        const hubs = {
          "Warszawa": [512, 305], "Ciechanów": [445, 165], "Rembielin": [470, 112],
          "Ostrołęka": [575, 130], "Sokołów Podl.": [685, 275], "Wołomin": [595, 265],
          "Płock": [335, 215], "Gostynin": [300, 262], "Sierpc": [328, 150],
          "Radom": [505, 445], "Iłża": [525, 492], "Lipsko / Wisła": [635, 492]
        };
        const edges = [
          ["Warszawa", "Wołomin", "DW 634", -12, -10],
          ["Płock", "Warszawa", "DW 575", -26, 22],
          ["Ciechanów", "Rembielin", "DW 616", 10, 4],
          ["Ostrołęka", "Sokołów Podl.", "DW 627", 10, -6],
          ["Iłża", "Lipsko / Wisła", "DW 747", -24, -10]
        ];
        edges.forEach(([a, b, lbl, ox, oy]) => {
          const [x1, y1] = hubs[a], [x2, y2] = hubs[b];
          ctx.strokeStyle = "#facc15"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.fillStyle = "#fde047"; ctx.font = "bold 13px Consolas";
          ctx.fillText(lbl, (x1 + x2) / 2 + ox, (y1 + y2) / 2 + oy);
        });
        Object.entries(hubs).forEach(([city, [hx, hy]]) => {
          ctx.fillStyle = city === "Warszawa" ? "#ef4444" : "#f8fafc";
          ctx.beginPath(); ctx.arc(hx, hy, city === "Warszawa" ? 11 : 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px Segoe UI";
          const tx = city === "Lipsko / Wisła" ? hx - 98 : city === "Gostynin" || city === "Płock" || city === "Sierpc" ? hx - 74 : hx + 11;
          const ty = city === "Iłża" ? hy + 18 : hy + 5;
          ctx.fillText(city, tx, ty);
        });
        drawBadge(ctx, "MZDW", "#1d4ed8", "#ffffff");
        drawCaptionBar(ctx, w, h, "Sieć Dróg Wojewódzkich — Mazowsze", "Geoportal MZDW • Rejony Drogowe i główne ciągi DW");
      })
    }
  ];

  // --------------------------------------------------------------------------
  // POMOCNICY SCENY
  // --------------------------------------------------------------------------
  const MAT = {
    oak: new THREE.MeshStandardMaterial({ map: TEX.oak, roughness: 0.58, metalness: 0.05 }),
    walnut: new THREE.MeshStandardMaterial({ map: TEX.walnut, roughness: 0.52, metalness: 0.08 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65 }),
    plasticDark: new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.48, metalness: 0.12 }),
    plasticLight: new THREE.MeshStandardMaterial({ color: 0xe8ecf1, roughness: 0.42, metalness: 0.05 }),
    plasticMid: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.1 }),
    whiteMatte: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68, metalness: 0.02 }),
    meshFabric: new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.85, metalness: 0.05 }),
    leatherBlack: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.38, metalness: 0.08 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.92, metalness: 0.0 })
  };

  function addMesh(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addSign(text, x, y, z, w = 2.6, color = "#38bdf8", ry = 0) {
    const spr = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w * (96 / 512)),
      new THREE.MeshBasicMaterial({ map: TEX.signLabel(text, color) })
    );
    spr.position.set(x, y, z);
    spr.rotation.y = ry;
    scene.add(spr);
    return spr;
  }

  function addPedestal(x, z, w, d, h = 0.82, label = null) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addMesh(g, new THREE.BoxGeometry(w, h, d), MAT.whiteMatte, 0, h / 2, 0);
    addMesh(g, new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), MAT.darkMetal, 0, 0.025, 0);
    addMesh(g, new THREE.BoxGeometry(w + 0.04, 0.03, d + 0.04), MAT.steel, 0, h - 0.015, 0);
    scene.add(g);
    if (label) addSign(label, x, h + 1.15, z - d / 2 + 0.02, Math.max(1.5, w * 0.92), "#38bdf8", 0);
    return h;
  }

  // --------------------------------------------------------------------------
  // PŁASKI TEREN EKSPOZYCYJNY + STREFY + ŚCIANA GALERII MZDW
  // --------------------------------------------------------------------------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(116, 92), new THREE.MeshStandardMaterial({ map: TEX.concrete, roughness: 0.78 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(2, 0, 10);
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(104, 104, 0x64748b, 0x94a3b8);
  grid.position.set(2, 0.006, 10);
  grid.material.opacity = 0.22;
  grid.material.transparent = true;
  scene.add(grid);

  function addZonePad(x, z, w, d, color, title) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), new THREE.MeshStandardMaterial({ color, roughness: 0.86 }));
    pad.position.set(x, 0.01, z);
    pad.receiveShadow = true;
    scene.add(pad);
    addSign(title, x, 3.6, z - d / 2 + 0.3, Math.min(7.2, w * 0.7), "#fbbf24", 0);
  }

  addZonePad(-11.5, -3.5, 16, 10, 0xbec7d4, "1. STOŁY, BIURKA I FOTELE");
  addZonePad(-11.5, 6.5, 16, 8, 0xb8c5d6, "2. PC, MONITORY, KLAWIATURY I MYSZY");
  addZonePad(11.5, 1.5, 17, 18, 0xc3cbd6, "3. DRUKARKI, PLOTER A0 I SZAFA RACK");
  addZonePad(0, 17.5, 29.6, 7.8, 0xb9c3cf, "4. RÓŻNORODNI PRACOWNICY I BOHATEROWIE (22 • V2)");

  // --------------------------------------------------------------------------
  // MODELE 1: STOŁY, BIURKA, KRZESŁA, SZAFA RODO, DONICA
  // --------------------------------------------------------------------------
  function buildErgonomicChair(x, z, ry = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    // Podstawa 5-ramienna + 5 kółek
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const spoke = new THREE.Group();
      spoke.rotation.y = a;
      addMesh(spoke, new THREE.BoxGeometry(0.045, 0.035, 0.32), MAT.chrome, 0, 0.09, 0.16);
      addMesh(spoke, new THREE.CylinderGeometry(0.032, 0.032, 0.025, 10), MAT.rubber, 0, 0.032, 0.31, 0, 0, Math.PI / 2);
      g.add(spoke);
    }
    // Siłownik gazowy
    addMesh(g, new THREE.CylinderGeometry(0.028, 0.036, 0.36, 12), MAT.darkMetal, 0, 0.28, 0);
    // Siedzisko wyprofilowane
    addMesh(g, new THREE.BoxGeometry(0.5, 0.08, 0.48), MAT.meshFabric, 0, 0.48, 0.02);
    addMesh(g, new THREE.BoxGeometry(0.5, 0.05, 0.09), MAT.meshFabric, 0, 0.47, 0.25, 0.35, 0, 0);
    // Podłokietniki T
    [-0.27, 0.27].forEach((ax) => {
      addMesh(g, new THREE.BoxGeometry(0.035, 0.24, 0.045), MAT.darkMetal, ax, 0.6, 0.02);
      addMesh(g, new THREE.BoxGeometry(0.075, 0.032, 0.24), MAT.plasticDark, ax, 0.72, 0.04);
    });
    // Wygięte oparcie siatkowe + zagłówek
    addMesh(g, new THREE.BoxGeometry(0.05, 0.22, 0.05), MAT.chrome, 0, 0.56, -0.22, -0.3, 0, 0);
    addMesh(g, new THREE.BoxGeometry(0.46, 0.56, 0.055), MAT.meshFabric, 0, 0.84, -0.24, -0.09, 0, 0);
    addMesh(g, new THREE.BoxGeometry(0.48, 0.045, 0.065), MAT.darkMetal, 0, 1.12, -0.27);
    addMesh(g, new THREE.BoxGeometry(0.04, 0.14, 0.04), MAT.chrome, 0, 1.18, -0.26);
    addMesh(g, new THREE.BoxGeometry(0.28, 0.12, 0.065), MAT.meshFabric, 0, 1.26, -0.23, 0.12, 0, 0);
    scene.add(g);
    return g;
  }

  function buildOfficeDesk(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    // Blat dębowy + przelotka kablowa
    addMesh(g, new THREE.BoxGeometry(1.65, 0.045, 0.82), MAT.oak, 0, 0.74, 0);
    addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), MAT.darkMetal, 0.58, 0.745, -0.28);
    // Stelaż stalowy w kształcie T + regulowane stopki
    [-0.72, 0.72].forEach((lx) => {
      addMesh(g, new THREE.BoxGeometry(0.06, 0.7, 0.06), MAT.darkMetal, lx, 0.37, 0);
      addMesh(g, new THREE.BoxGeometry(0.07, 0.04, 0.7), MAT.darkMetal, lx, 0.025, 0);
      addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.015, 8), MAT.rubber, lx, 0.008, -0.28);
      addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.015, 8), MAT.rubber, lx, 0.008, 0.28);
    });
    // Blenda maskująca
    addMesh(g, new THREE.BoxGeometry(1.38, 0.36, 0.025), MAT.plasticLight, 0, 0.5, -0.28);
    // Kontenerek 3-szufladowy
    addMesh(g, new THREE.BoxGeometry(0.42, 0.58, 0.56), MAT.plasticLight, -0.45, 0.31, 0.05);
    for (let s = 0; s < 3; s++) {
      addMesh(g, new THREE.BoxGeometry(0.39, 0.165, 0.02), MAT.whiteMatte, -0.45, 0.13 + s * 0.185, 0.34);
      addMesh(g, new THREE.BoxGeometry(0.14, 0.016, 0.025), MAT.chrome, -0.45, 0.14 + s * 0.185, 0.36);
    }
    scene.add(g);
    buildErgonomicChair(x + 0.22, z + 0.72, Math.PI);
  }

  function buildExecutiveLDesk(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    // Główne skrzydło orzech + podkładka skórzana
    addMesh(g, new THREE.BoxGeometry(2.1, 0.055, 0.9), MAT.walnut, 0, 0.75, 0);
    addMesh(g, new THREE.BoxGeometry(0.85, 0.008, 0.45), MAT.leatherBlack, 0, 0.782, 0.12);
    // Boczne skrzydło L
    addMesh(g, new THREE.BoxGeometry(0.75, 0.055, 1.5), MAT.walnut, -0.68, 0.75, -0.85);
    // Panele boczne i frontowy
    addMesh(g, new THREE.BoxGeometry(0.06, 0.72, 0.82), MAT.walnut, 0.98, 0.36, 0);
    addMesh(g, new THREE.BoxGeometry(1.9, 0.62, 0.04), MAT.plasticLight, 0, 0.38, -0.38);
    addMesh(g, new THREE.BoxGeometry(0.68, 0.72, 0.06), MAT.walnut, -0.68, 0.36, -1.56);
    // Lampka biurkowa
    addMesh(g, new THREE.CylinderGeometry(0.09, 0.1, 0.025, 14), MAT.darkMetal, 0.72, 0.79, -0.18);
    addMesh(g, new THREE.BoxGeometry(0.025, 0.36, 0.025), MAT.darkMetal, 0.72, 0.96, -0.2, 0.25, 0, 0);
    addMesh(g, new THREE.ConeGeometry(0.11, 0.14, 14), MAT.darkMetal, 0.64, 1.15, -0.14, 0, 0, 0.45);
    addMesh(g, new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 0.62, 1.09, -0.14, 0, 0, 0, false);
    // Przybornik + tacka na dokumenty
    addMesh(g, new THREE.CylinderGeometry(0.04, 0.036, 0.1, 10), MAT.darkMetal, -0.58, 0.83, -0.18);
    addMesh(g, new THREE.BoxGeometry(0.24, 0.05, 0.32), MAT.plasticDark, -0.82, 0.805, -0.7);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.025, 0.29), MAT.whiteMatte, -0.82, 0.83, -0.7);
    // Tabliczka mosiężna
    addMesh(g, new THREE.BoxGeometry(0.26, 0.07, 0.05), new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.88 }), 0.45, 0.81, -0.34, -0.35, 0, 0);
    scene.add(g);
    buildErgonomicChair(x + 0.15, z + 0.82, Math.PI);
  }

  function buildConferenceTable(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addMesh(g, new THREE.BoxGeometry(3.8, 0.06, 1.45), MAT.whiteMatte, 0, 0.75, 0);
    addMesh(g, new THREE.BoxGeometry(2.4, 0.012, 0.22), MAT.walnut, 0, 0.786, 0);
    [-1.25, 1.25].forEach((lx) => {
      addMesh(g, new THREE.BoxGeometry(0.14, 0.72, 0.85), MAT.darkMetal, lx, 0.36, 0);
      addMesh(g, new THREE.BoxGeometry(0.45, 0.04, 1.05), MAT.darkMetal, lx, 0.02, 0);
    });
    addMesh(g, new THREE.BoxGeometry(2.5, 0.06, 0.08), MAT.steel, 0, 0.52, 0);
    scene.add(g);
    [-1.1, 0, 1.1].forEach((cx) => {
      buildErgonomicChair(x + cx, z - 0.86, 0);
      buildErgonomicChair(x + cx, z + 0.86, Math.PI);
    });
  }

  function buildCabinetAndPlant(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addMesh(g, new THREE.BoxGeometry(1.0, 1.85, 0.46), MAT.plasticLight, 0, 0.925, 0);
    addMesh(g, new THREE.BoxGeometry(0.46, 1.72, 0.03), MAT.whiteMatte, -0.24, 0.94, 0.235);
    addMesh(g, new THREE.BoxGeometry(0.46, 1.72, 0.03), MAT.whiteMatte, 0.24, 0.94, 0.235);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.18, 0.03), MAT.chrome, -0.05, 0.96, 0.26);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.18, 0.03), MAT.chrome, 0.05, 0.96, 0.26);
    scene.add(g);

    // Donica z fikusem
    const p = new THREE.Group();
    p.position.set(x + 1.15, 0, z + 0.1);
    addMesh(p, new THREE.CylinderGeometry(0.24, 0.18, 0.44, 14), MAT.whiteMatte, 0, 0.22, 0);
    addMesh(p, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x3b2a1a, roughness: 0.95 }), 0, 0.43, 0);
    addMesh(p, new THREE.CylinderGeometry(0.03, 0.045, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a21 }), 0, 0.86, 0);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      addMesh(p, new THREE.DodecahedronGeometry(0.22 + (i % 2) * 0.06, 1), leafMat, Math.cos(a) * 0.2, 1.2 + (i % 3) * 0.16, Math.sin(a) * 0.2);
    }
    scene.add(p);
  }

  buildOfficeDesk(-16.2, -3.8);
  buildExecutiveLDesk(-11.2, -3.6);
  buildConferenceTable(-6.8, -3.8);
  buildCabinetAndPlant(-17.8, -6.5);

  // --------------------------------------------------------------------------
  // MODELE 2: KOMPUTERY, MONITORY, KLAWIATURA 3D, MYSZY, USB, VOIP, LISTWA
  // --------------------------------------------------------------------------
  function buildPCTower(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.46, 0.44), MAT.plasticDark, 0, 0.25, 0);
    const meshFront = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.44), new THREE.MeshStandardMaterial({ map: TEX.pcMesh, roughness: 0.5 }));
    meshFront.position.set(0, 0.25, 0.222);
    g.add(meshFront);
    [-0.08, 0.08].forEach((fx) => [-0.16, 0.16].forEach((fz) => addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.02, 8), MAT.rubber, fx, 0.01, fz)));
    scene.add(g);
  }

  function buildMiniPC(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    addMesh(g, new THREE.BoxGeometry(0.18, 0.045, 0.18), MAT.plasticDark, 0, 0.025, 0);
    addMesh(g, new THREE.BoxGeometry(0.015, 0.015, 0.01), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), -0.06, 0.025, 0.092, 0, 0, 0, false);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.008, 0.01), MAT.steel, 0.04, 0.025, 0.092);
    scene.add(g);
  }

  function buildLaptop(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Baza + klawiatura + touchpad + czerwony TrackPoint
    addMesh(g, new THREE.BoxGeometry(0.36, 0.018, 0.25), MAT.plasticDark, 0, 0.01, 0);
    const kb = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: TEX.keyboard }));
    kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.0205, -0.02); g.add(kb);
    addMesh(g, new THREE.BoxGeometry(0.1, 0.003, 0.065), MAT.plasticMid, 0, 0.02, 0.08);
    addMesh(g, new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }), -0.01, 0.023, -0.015, 0, 0, 0, false);
    // Zawias + ekran odchylony
    const lid = new THREE.Group();
    lid.position.set(0, 0.018, -0.12);
    lid.rotation.x = -0.32;
    addMesh(lid, new THREE.BoxGeometry(0.36, 0.24, 0.012), MAT.plasticDark, 0, 0.12, 0);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), new THREE.MeshBasicMaterial({ map: TEX.screenExcel }));
    scr.position.set(0, 0.12, 0.007); lid.add(scr);
    g.add(lid);
    scene.add(g);
  }

  function buildMonitor(x, y, z, w, h, tex, ry = 0, mountArm = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    if (!mountArm) {
      addMesh(g, new THREE.BoxGeometry(0.24, 0.014, 0.2), MAT.darkMetal, 0, 0.008, -0.02);
      addMesh(g, new THREE.BoxGeometry(0.055, 0.28, 0.03), MAT.darkMetal, 0, 0.15, -0.07, -0.16, 0, 0);
    }
    addMesh(g, new THREE.BoxGeometry(w + 0.022, h + 0.024, 0.028), MAT.plasticDark, 0, 0.34, 0);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    scr.position.set(0, 0.34, 0.016); g.add(scr);
    addMesh(g, new THREE.BoxGeometry(0.016, 0.005, 0.005), new THREE.MeshBasicMaterial({ color: 0x22c55e }), w / 2 - 0.03, 0.34 - h / 2 - 0.005, 0.016, 0, 0, 0, false);
    scene.add(g);
  }

  function buildDualMonitorRig(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    addMesh(g, new THREE.BoxGeometry(0.12, 0.03, 0.1), MAT.darkMetal, 0, 0.015, -0.16);
    addMesh(g, new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), MAT.darkMetal, 0, 0.22, -0.16);
    addMesh(g, new THREE.BoxGeometry(0.75, 0.03, 0.035), MAT.darkMetal, 0, 0.36, -0.12);
    scene.add(g);
    buildMonitor(x - 0.29, y, z - 0.03, 0.54, 0.32, TEX.screenZabbix, 0.22, true);
    buildMonitor(x + 0.29, y, z - 0.03, 0.54, 0.32, TEX.screenAD, -0.22, true);
  }

  function buildKeyboard3D(x, y, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    addMesh(g, new THREE.BoxGeometry(0.46, 0.024, 0.17), MAT.plasticDark, 0, 0.014, 0, 0.08, 0, 0);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.155), new THREE.MeshBasicMaterial({ map: TEX.keyboard }));
    face.rotation.x = -Math.PI / 2 + 0.08;
    face.position.set(0, 0.028, 0);
    g.add(face);
    scene.add(g);
  }

  function buildMouseRealistic(x, y, z, scale = 1.0, vertical = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    if (vertical) {
      addMesh(g, new THREE.BoxGeometry(0.075, 0.014, 0.12), MAT.rubber, 0, 0.008, 0);
      const grip = addMesh(g, new THREE.SphereGeometry(0.044, 18, 14), MAT.plasticDark, 0.008, 0.046, 0, 0, 0, -0.45);
      grip.scale.set(0.88, 1.35, 1.35);
      addMesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.016, 12), MAT.chrome, -0.025, 0.068, -0.03, 0, 0, Math.PI / 2);
      addMesh(g, new THREE.BoxGeometry(0.008, 0.006, 0.02), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.02, 0.085, 0.01, 0, 0, 0, false);
    } else {
      // Ergonomiczny korpus kroplowy
      const body = addMesh(g, new THREE.SphereGeometry(0.042, 20, 14), MAT.plasticDark, 0, 0.018, 0);
      body.scale.set(0.95, 0.56, 1.52);
      // Szczelina LPM/PPM
      addMesh(g, new THREE.BoxGeometry(0.003, 0.004, 0.055), MAT.rubber, 0, 0.04, -0.026);
      // Karbowane kółko scrolla
      addMesh(g, new THREE.CylinderGeometry(0.009, 0.009, 0.008, 14), MAT.steel, 0, 0.042, -0.024, 0, 0, Math.PI / 2);
      // Przycisk DPI + dioda
      addMesh(g, new THREE.BoxGeometry(0.008, 0.004, 0.014), MAT.chrome, 0, 0.042, -0.002);
      addMesh(g, new THREE.BoxGeometry(0.006, 0.003, 0.016), new THREE.MeshBasicMaterial({ color: 0xef4444 }), 0, 0.034, 0.035, 0, 0, 0, false);
    }
    scene.add(g);
  }

  function buildITPropsExtras(x, y, z) {
    // Pendrive USB autounattend.xml
    const usb = new THREE.Group(); usb.position.set(x - 0.5, y, z);
    addMesh(usb, new THREE.BoxGeometry(0.04, 0.018, 0.11), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }), 0, 0.01, 0);
    addMesh(usb, new THREE.BoxGeometry(0.028, 0.01, 0.036), MAT.chrome, 0, 0.01, 0.07);
    scene.add(usb);

    // Telefon VoIP
    const ph = new THREE.Group(); ph.position.set(x, y, z);
    addMesh(ph, new THREE.BoxGeometry(0.22, 0.07, 0.2), MAT.plasticDark, 0, 0.035, 0, 0.22, 0, 0);
    addMesh(ph, new THREE.PlaneGeometry(0.11, 0.055), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.03, 0.074, -0.045, -Math.PI / 2 + 0.22, 0, 0, false);
    addMesh(ph, new THREE.BoxGeometry(0.055, 0.04, 0.22), MAT.plasticDark, -0.075, 0.078, 0, 0.22, 0, 0);
    scene.add(ph);

    // Listwa zasilająca z czerwonym przyciskiem!
    const ps = new THREE.Group(); ps.position.set(x + 0.45, y, z);
    addMesh(ps, new THREE.BoxGeometry(0.32, 0.042, 0.085), MAT.whiteMatte, 0, 0.022, 0);
    for (let s = 0; s < 5; s++) {
      addMesh(ps, new THREE.CylinderGeometry(0.02, 0.02, 0.008, 12), MAT.plasticDark, -0.1 + s * 0.05, 0.043, 0);
    }
    addMesh(ps, new THREE.BoxGeometry(0.03, 0.014, 0.024), new THREE.MeshBasicMaterial({ color: 0xef4444 }), -0.135, 0.046, 0, 0, 0, 0.2, false);
    scene.add(ps);
  }

  const pyIT = addPedestal(-16.2, 6.2, 2.2, 1.4, 0.82, "PC Midi-Tower • Mini-PC • Laptop");
  buildPCTower(-16.85, pyIT, 6.2);
  buildMiniPC(-16.35, pyIT, 6.2);
  buildLaptop(-15.75, pyIT, 6.2);

  const pyMon = addPedestal(-11.4, 6.2, 2.6, 1.4, 0.82, "Monitor 27\" • Zestaw Dual-Monitor");
  buildMonitor(-12.2, pyMon, 6.0, 0.62, 0.36, TEX.screenZabbix, 0.15);
  buildDualMonitorRig(-11.0, pyMon, 6.1);

  const pyPer = addPedestal(-6.6, 6.2, 2.6, 1.4, 0.82, "Klawiatura • Myszy (x2.3 skala!) • USB • Listwa");
  buildKeyboard3D(-7.2, pyPer, 6.55, 1.15);
  buildMouseRealistic(-6.6, pyPer, 6.55, 2.3, false);
  buildMouseRealistic(-6.15, pyPer, 6.55, 2.3, true);
  buildITPropsExtras(-6.8, pyPer, 5.95);

  // --------------------------------------------------------------------------
  // MODELE 3: DRUKARKA A4, DUŻE MFP A3, PLOTER CANON TX-3100 (ANIMOWANY), SKANER, RACK 42U
  // --------------------------------------------------------------------------
  let plotterHead = null, plotterPaper = null, rackFan = null;
  const rackLeds = [];

  function buildDesktopPrinter(x, z) {
    const h = addPedestal(x, z, 1.4, 1.2, 0.78, "Drukarka Laserowa A4");
    const g = new THREE.Group(); g.position.set(x, h, z);
    addMesh(g, new THREE.BoxGeometry(0.46, 0.28, 0.42), MAT.plasticLight, 0, 0.14, 0);
    addMesh(g, new THREE.BoxGeometry(0.4, 0.08, 0.03), MAT.darkMetal, 0, 0.06, 0.21);
    addMesh(g, new THREE.BoxGeometry(0.14, 0.015, 0.02), MAT.chrome, 0, 0.06, 0.228);
    addMesh(g, new THREE.BoxGeometry(0.32, 0.04, 0.28), MAT.plasticDark, 0, 0.28, -0.02);
    addMesh(g, new THREE.BoxGeometry(0.24, 0.008, 0.28), MAT.whiteMatte, 0, 0.305, 0.12, 0.12, 0, 0);
    addMesh(g, new THREE.BoxGeometry(0.16, 0.055, 0.05), MAT.darkMetal, 0.14, 0.24, 0.2, -0.55, 0, 0);
    addMesh(g, new THREE.BoxGeometry(0.018, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.19, 0.245, 0.225, 0, 0, 0, false);
    scene.add(g);
  }

  function buildBigMFPPrinter(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    // Szafka dolna + 4 szuflady na papier (A4 / A4 / A3 / Spec.)
    addMesh(g, new THREE.BoxGeometry(0.76, 1.05, 0.72), MAT.plasticLight, 0, 0.525, 0);
    for (let i = 0; i < 4; i++) {
      addMesh(g, new THREE.BoxGeometry(0.68, 0.19, 0.03), MAT.whiteMatte, 0, 0.16 + i * 0.21, 0.365);
      addMesh(g, new THREE.BoxGeometry(0.2, 0.03, 0.035), MAT.plasticMid, 0, 0.19 + i * 0.21, 0.382);
    }
    // Kółka
    [-0.3, 0.3].forEach((cx) => [-0.28, 0.28].forEach((cz) => addMesh(g, new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), MAT.rubber, cx, 0.035, cz, 0, 0, Math.PI / 2)));
    // Komora odbiorcza z wydrukiem
    addMesh(g, new THREE.BoxGeometry(0.62, 0.16, 0.52), MAT.plasticDark, -0.05, 1.12, 0.08);
    addMesh(g, new THREE.BoxGeometry(0.38, 0.015, 0.32), MAT.whiteMatte, -0.08, 1.06, 0.14);
    // Boczna taca bypass
    addMesh(g, new THREE.BoxGeometry(0.36, 0.025, 0.42), MAT.plasticLight, 0.52, 0.92, 0, 0, 0, -0.22);
    // Główny skaner płaski + podajnik ADF
    addMesh(g, new THREE.BoxGeometry(0.78, 0.18, 0.72), MAT.plasticLight, 0, 1.28, 0);
    addMesh(g, new THREE.BoxGeometry(0.72, 0.09, 0.62), MAT.darkMetal, 0, 1.41, -0.02);
    addMesh(g, new THREE.BoxGeometry(0.42, 0.12, 0.46), MAT.plasticLight, -0.15, 1.49, 0);
    // Dotykowy ekran sterowania na przegubie (grupa wspólna — zero Z-fightingu)
    const mfpPanel = new THREE.Group();
    mfpPanel.position.set(0.32, 1.38, 0.39);
    mfpPanel.rotation.set(-0.45, -0.2, 0);
    addMesh(mfpPanel, new THREE.BoxGeometry(0.28, 0.19, 0.03), MAT.darkMetal, 0, 0, 0);
    addMesh(mfpPanel, new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0, 0.017, 0, 0, 0, false);
    g.add(mfpPanel);
    scene.add(g);
    addSign("Duże Urządzenie MFP A3", x, 2.25, z, 2.4, "#38bdf8");
  }

  function buildCanonPlotterA0(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    // Stalowy stojak z kółkami i poprzeczką
    [-1.12, 1.12].forEach((lx) => {
      addMesh(g, new THREE.BoxGeometry(0.06, 0.88, 0.06), MAT.darkMetal, lx, 0.44, -0.18);
      addMesh(g, new THREE.BoxGeometry(0.06, 0.055, 0.72), MAT.darkMetal, lx, 0.06, 0.02);
      [-0.3, 0.34].forEach((wz) => addMesh(g, new THREE.CylinderGeometry(0.042, 0.042, 0.035, 12), MAT.rubber, lx, 0.042, wz, 0, 0, Math.PI / 2));
    });
    addMesh(g, new THREE.BoxGeometry(2.26, 0.05, 0.05), MAT.darkMetal, 0, 0.34, -0.18);
    // Kosz materiałowy na wydruki A0
    addMesh(g, new THREE.BoxGeometry(2.05, 0.03, 0.56), MAT.meshFabric, 0, 0.36, 0.22, -0.22, 0, 0);
    addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 1.45, 12), MAT.whiteMatte, 0, 0.44, 0.28, 0, 0, Math.PI / 2);
    // Główna obudowa Canon TX-3100 + pokrywa przyciemniana + podwójny zasobnik rolki
    addMesh(g, new THREE.BoxGeometry(2.55, 0.34, 0.64), MAT.darkMetal, 0, 1.02, -0.06);
    addMesh(g, new THREE.BoxGeometry(2.38, 0.26, 0.42), MAT.plasticMid, 0, 0.9, -0.35);
    addMesh(g, new THREE.BoxGeometry(2.15, 0.045, 0.48), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32, roughness: 0.15 }), 0, 1.33, -0.08, -0.35, 0, 0);
    // Panel dotykowy po prawej (grupa wspólna — zero Z-fightingu)
    const plotPanel = new THREE.Group();
    plotPanel.position.set(1.06, 1.24, 0.28);
    plotPanel.rotation.set(-0.55, 0, 0);
    addMesh(plotPanel, new THREE.BoxGeometry(0.24, 0.16, 0.03), MAT.plasticDark, 0, 0, 0);
    addMesh(plotPanel, new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0, 0.017, 0, 0, 0, false);
    g.add(plotPanel);
    // Ruchoma głowica drukująca + wyjeżdżający rysunek mostu A0!
    plotterHead = addMesh(g, new THREE.BoxGeometry(0.22, 0.16, 0.22), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 }), 0, 1.22, 0.06);
    plotterPaper = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.0), new THREE.MeshStandardMaterial({ map: TEX.blueprintA0, side: THREE.DoubleSide, roughness: 0.72 }));
    plotterPaper.rotation.x = -Math.PI * 0.32;
    plotterPaper.position.set(-0.08, 0.78, 0.42);
    g.add(plotterPaper);
    scene.add(g);
    addSign("Ploter Wielkoformatowy Canon TX-3100 (A0)", x, 2.35, z, 3.6, "#f59e0b");
  }

  function buildServerRack42U(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    addMesh(g, new THREE.BoxGeometry(0.84, 2.15, 1.02), MAT.plasticDark, 0, 1.075, 0);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.98), new THREE.MeshStandardMaterial({ map: TEX.rackFront, roughness: 0.48 }));
    front.position.set(0, 1.075, 0.512); g.add(front);
    // Przezroczyste drzwi ze stalową ramką
    addMesh(g, new THREE.BoxGeometry(0.8, 2.08, 0.02), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, roughness: 0.1 }), 0, 1.075, 0.54);
    // Diodowe wskaźniki ruchu
    [0x22c55e, 0x38bdf8, 0xf59e0b, 0x22c55e, 0x38bdf8].forEach((col, i) => {
      const led = addMesh(g, new THREE.BoxGeometry(0.08, 0.028, 0.015), new THREE.MeshBasicMaterial({ color: col }), -0.22 + i * 0.11, 1.95 - (i % 2) * 0.3, 0.518, 0, 0, 0, false);
      rackLeds.push(led);
    });
    // Górny wirujący wentylator wyciągowy
    rackFan = new THREE.Group();
    rackFan.position.set(0, 2.16, 0);
    for (let f = 0; f < 4; f++) {
      addMesh(rackFan, new THREE.BoxGeometry(0.32, 0.02, 0.06), MAT.steel, 0, 0, 0, 0, (f * Math.PI) / 4, 0);
    }
    g.add(rackFan);
    scene.add(g);
    addSign("Szafa Rack 42U • Dell / MikroTik / Proxmox", x, 2.9, z, 3.3, "#10b981");
  }

  buildDesktopPrinter(6.0, -3.2);
  buildBigMFPPrinter(10.0, -3.2);
  buildCanonPlotterA0(15.2, -2.5);
  buildServerRack42U(11.5, 5.2);

  // --------------------------------------------------------------------------
  // MODELE 4: 22 PRACOWNIKÓW (V2) — przeniesione do modele-preview-people.js
  // --------------------------------------------------------------------------
  const people = [];

  // --------------------------------------------------------------------------
  // MODELE 5: GALERIA ŚCIAN Z OBRAZAMI DRÓG I MOSTÓW MZDW
  // --------------------------------------------------------------------------
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
  const frameWood = new THREE.MeshStandardMaterial({ color: 0x3b2a1a, roughness: 0.48 });
  const frameAlu = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.72 });

  // Główna ściana galerii (z = -14.5) + dwie skrzydłowe ściany korytarzowe
  addMesh(scene, new THREE.BoxGeometry(38, 5.2, 0.35), wallMat, 0, 2.6, -14.5);
  addMesh(scene, new THREE.BoxGeometry(38.1, 0.14, 0.4), MAT.darkMetal, 0, 0.07, -14.5);
  addSign("5. GALERIA ŚCIENNA — INWESTYCJE, DROGI I MOSTY MZDW", 0, 4.65, -14.28, 10.5, "#f59e0b");

  function mountFramedArtwork(art, x, y, z, w, h, ry = 0, useAlu = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    const fMat = useAlu ? frameAlu : frameWood;
    // Rama + passe-partout + płótno 1024×640 + delikatna tafla szkła
    addMesh(g, new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.08), fMat, 0, 0, 0.04);
    addMesh(g, new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.03), MAT.whiteMatte, 0, 0, 0.085);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: art.tex, roughness: 0.52 }));
    pic.position.set(0, 0, 0.104); g.add(pic);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.08 }));
    glass.position.set(0, 0, 0.112); g.add(glass);
    // Reflektorek galeryjny nad obrazem
    addMesh(g, new THREE.BoxGeometry(0.18, 0.08, 0.26), MAT.darkMetal, 0, h / 2 + 0.34, 0.25, 0.35, 0, 0);
    const spot = new THREE.PointLight(0xfffbeb, 0.38, 6.5);
    spot.position.set(0, h / 2 + 0.15, 0.9);
    g.add(spot);
    scene.add(g);
  }

  MZDW_ARTWORKS.forEach((art, i) => {
    mountFramedArtwork(art, -15.0 + i * 6.0, 2.35, -14.32, 4.6, 2.87, 0, i % 2 === 1);
  });

  // Dwie krótkie ściany boczne pokazujące mniejsze obrazy korytarzowe
  addMesh(scene, new THREE.BoxGeometry(0.35, 4.2, 6.5), wallMat, -19.0, 2.1, -11.4);
  addMesh(scene, new THREE.BoxGeometry(0.4, 0.14, 6.6), MAT.darkMetal, -19.0, 0.07, -11.4);
  mountFramedArtwork(MZDW_ARTWORKS[0], -18.82, 2.25, -11.4, 3.4, 2.12, Math.PI / 2, true);

  addMesh(scene, new THREE.BoxGeometry(0.35, 4.2, 6.5), wallMat, 19.0, 2.1, -11.4);
  addMesh(scene, new THREE.BoxGeometry(0.4, 0.14, 6.6), MAT.darkMetal, 19.0, 0.07, -11.4);
  mountFramedArtwork(MZDW_ARTWORKS[4], 18.82, 2.25, -11.4, 3.4, 2.12, -Math.PI / 2, false);

  // --------------------------------------------------------------------------
  // KAMERA FPS + SKRÓTY TELEPORTACJI + POINTER LOCK
  // --------------------------------------------------------------------------
  const PRESETS = {
    overview: { pos: [2.5, 22.0, 50.5], yaw: 0, pitch: -0.44, zone: "Widok Ogólny • Plac Ekspozycyjny (10 stref)", info: "Kompletny katalog 3D na płaskim terenie. Kliknij dowolną strefę poniżej lub chodź WASD." },
    furniture: { pos: [-11.5, 2.2, 0.6], yaw: 0, pitch: -0.18, zone: "Strefa 1 • Stoły, Biurka i Fotele", info: "Biurko dębowe z kontenerkiem, narożna lada orzechowa, stół konf. 6 os., fotel siatkowy i szafa RODO." },
    it: { pos: [-11.5, 1.55, 8.8], yaw: 0, pitch: -0.24, zone: "Strefa 2 • PC, Monitory, Klawiatura 3D i Myszy", info: "PC Midi/Mini, laptop z TrackPointem, 27\" + Dual-Monitor Zabbix/AD, mysz klasyczna i pionowa, USB i listwa!" },
    printers: { pos: [10.8, 2.0, 1.8], yaw: 0, pitch: -0.14, zone: "Strefa 3 • Drukarka A4, MFP A3 i Ploter Canon A0", info: "Mała drukarka biurkowa, duże MFP A3 z ADF i ekranem dotykowym oraz animowany ploter Canon TX-3100!" },
    rack: { pos: [11.5, 1.6, 8.4], yaw: 0, pitch: -0.06, zone: "Strefa 3 • Szafa Serwerowa Rack 42U", info: "Dell PowerEdge, switch MikroTik z portami RJ45, migające LED-y i wirujący wentylator wyciągowy." },
    people: { pos: [0, 2.0, 22.8], yaw: 0, pitch: -0.08, zone: "Strefa 4 • 12 Różnorodnych Pracowników i Bohaterów", info: "Różne sylwetki, ubrania, fryzury, kaski, kamizelki, okulary, teczki i smycze (w tym tęczowa smycz Mirka!)." },
    gallery: { pos: [0, 2.4, -4.5], yaw: 0, pitch: -0.02, zone: "Strefa 5 • Galeria Dróg i Mostów MZDW", info: "6 dużych obrazów (DW 747, DW 627, DW 634, obwodnice Sierpca/Mławy, trasy rowerowe, mapa DW) + 2 boczne." }
  };

  const extraAnims = [];
  window.MODEL_SHOWROOM = {
    scene,
    MAT,
    TEX,
    makeCanvasTex,
    addMesh,
    addSign,
    addPedestal,
    addZonePad,
    registerPreset: (name, cfg) => { PRESETS[name] = cfg; },
    registerAnim: (fn) => { extraAnims.push(fn); },
    applyPreset
  };

  const cam = { x: 2.5, y: 22.0, z: 50.5, yaw: 0, pitch: -0.44, dragging: false, lastX: 0, lastY: 0 };
  const keys = new Set();

  function applyPreset(name) {
    const p = PRESETS[name];
    if (!p) return;
    cam.x = p.pos[0]; cam.y = p.pos[1]; cam.z = p.pos[2];
    cam.yaw = p.yaw; cam.pitch = p.pitch;
    hudZone.textContent = p.zone;
    hudInfo.textContent = p.info;
    document.querySelectorAll("[data-cam], [data-extra-cam]").forEach((b) => b.classList.toggle("active", (b.dataset.cam || b.dataset.extraCam) === name));
  }

  document.querySelectorAll("[data-cam]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.cam));
  });

  const canvas = renderer.domElement;
  const stopDrag = () => {
    cam.dragging = false;
    document.body.classList.remove("dragging");
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
  };
  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    cam.dragging = true;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    document.body.classList.add("dragging");
    if (canvas.requestPointerLock) {
      try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
    }
  });
  window.addEventListener("mouseup", stopDrag);
  window.addEventListener("blur", stopDrag);
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement !== canvas) {
      cam.dragging = false;
      document.body.classList.remove("dragging");
    }
  });
  window.addEventListener("mousemove", (e) => {
    const locked = document.pointerLockElement === canvas;
    if (!locked && !cam.dragging) return;
    const dx = locked ? (e.movementX || 0) : (e.clientX - cam.lastX);
    const dy = locked ? (e.movementY || 0) : (e.clientY - cam.lastY);
    cam.lastX = e.clientX; cam.lastY = e.clientY;
    if (locked && (Math.abs(dx) > 180 || Math.abs(dy) > 180)) return;
    cam.yaw -= dx * 0.004;
    cam.pitch = Math.max(-1.25, Math.min(1.15, cam.pitch - dy * 0.0036));
  });
  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (e.code === "KeyR") applyPreset("overview");
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --------------------------------------------------------------------------
  // PĘTLA ANIMACJI (60 FPS)
  // --------------------------------------------------------------------------
  let lastTs = 0;
  function animate(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const t = ts * 0.001;

    // Ruch kamery
    const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 13.0 : 6.0;
    let fwd = 0, rgt = 0, up = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) fwd += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) fwd -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) rgt += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) rgt -= 1;
    if (keys.has("KeyE")) up += 1;
    if (keys.has("KeyQ")) up -= 1;

    if (fwd || rgt || up) {
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
      const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      cam.x = Math.max(-46, Math.min(48, cam.x + (fx * fwd + rx * rgt) * speed * dt));
      cam.z = Math.max(-13, Math.min(54, cam.z + (fz * fwd + rz * rgt) * speed * dt));
      cam.y = Math.max(0.85, Math.min(28, cam.y + up * speed * 0.7 * dt));
    }

    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(
      cam.x - Math.sin(cam.yaw) * Math.cos(cam.pitch),
      cam.y + Math.sin(cam.pitch),
      cam.z - Math.cos(cam.yaw) * Math.cos(cam.pitch)
    );
    hudStats.textContent = `Pozycja: X ${cam.x.toFixed(1)} • Y ${cam.y.toFixed(1)} • Z ${cam.z.toFixed(1)}`;

    // Żywe animacje showroomu
    if (plotterHead) plotterHead.position.x = Math.sin(t * 2.2) * 0.92;
    if (plotterPaper) plotterPaper.position.z = 0.42 + Math.abs(Math.sin(t * 1.1)) * 0.14;
    if (rackFan) rackFan.rotation.y += dt * 10;
    rackLeds.forEach((l, i) => { l.visible = Math.sin(t * 7 + i * 1.8) > -0.2; });

    people.forEach((p, idx) => {
      const breath = Math.sin(t * 1.8 + p.phase);
      p.torso.position.y = 0.86 + breath * 0.01;
      p.headG.rotation.y = Math.sin(t * 0.75 + p.phase) * 0.28;
      p.headG.rotation.x = Math.cos(t * 0.9 + p.phase) * 0.06;
      if (p.prop === "toner") {
        p.armL.rotation.x = -0.78; p.armR.rotation.x = -0.78;
      } else if (p.prop === "coffee" || p.prop === "meal") {
        p.armR.rotation.x = -0.65 + breath * 0.05;
        p.armL.rotation.x = Math.sin(t * 1.4 + idx) * 0.05;
      } else if (p.prop === "folder" || p.prop === "map") {
        p.armL.rotation.x = -0.58;
        p.armR.rotation.x = Math.sin(t * 1.3 + idx) * 0.08;
      } else {
        p.armL.rotation.x = breath * 0.04;
        p.armR.rotation.x = -breath * 0.04;
      }
    });

    extraAnims.forEach((fn) => fn(t, dt));

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  applyPreset("overview");
  requestAnimationFrame(animate);
})();
