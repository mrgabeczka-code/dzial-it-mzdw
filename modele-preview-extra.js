// ============================================================================
// PODGLĄD MODELI 3D — ROZSZERZONY KATALOG BIUROWY I MAGAZYNOWY (STREFY 6–10)
// Dodaje: kontenerki na kółkach, duże szafy (RODO, witryna, BHP, szufladowiec,
//         szafa mapowa A0), małe szafki/komody, 4+ laptopy (ThinkPad, Ultrabook,
//         Toughbook, 2-w-1, serwisowy), drukarki (Ricoh z finisherem, EcoTank,
//         Zebra ZD420, paragonowa, skaner z ruchomą listwą LED, niszczarka P-4),
//         regały magazynowe i pudła, 7 gatunków realistycznych roślin, ozdoby
//         oraz strefę socjalną/BHP (dystrybutor wody, ekspres, kosze, flipchart,
//         TV konferencyjny, gaśnice ABC/CO2, oczyszczacz powietrza, lounge).
// ============================================================================

(function () {
  const S = window.MODEL_SHOWROOM;
  if (!S) {
    console.error("Brak window.MODEL_SHOWROOM — wczytaj najpierw modele-preview.js");
    return;
  }

  const { scene, MAT, makeCanvasTex, addMesh, addSign, addPedestal, addZonePad, registerPreset, registerAnim } = S;

  // --------------------------------------------------------------------------
  // DODATKOWE MATERIAŁY RAL I TEKSTURY PROCEDURALNE (100% OFFLINE)
  // --------------------------------------------------------------------------
  const EMAT = {
    ral7035: new THREE.MeshStandardMaterial({ color: 0xd0d5d8, roughness: 0.48, metalness: 0.35 }),
    ral7016: new THREE.MeshStandardMaterial({ color: 0x383e46, roughness: 0.46, metalness: 0.42 }),
    ral9016: new THREE.MeshStandardMaterial({ color: 0xf1f3f4, roughness: 0.42, metalness: 0.25 }),
    rackBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.44, metalness: 0.55 }),
    rackOrange: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42, metalness: 0.45 }),
    galvanized: new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.36, metalness: 0.78 }),
    mdf: new THREE.MeshStandardMaterial({ color: 0xc29b6e, roughness: 0.85, metalness: 0.02 }),
    cardboard: new THREE.MeshStandardMaterial({ color: 0xb98d5e, roughness: 0.88, metalness: 0.02 }),
    palletWood: new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.9, metalness: 0.0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.82, metalness: 0.02 }),
    concretePot: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, metalness: 0.04 }),
    ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.26, metalness: 0.05 }),
    ceramicSage: new THREE.MeshStandardMaterial({ color: 0x6b8e78, roughness: 0.35, metalness: 0.05 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.96, metalness: 0.0 }),
    pebbles: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85, metalness: 0.0 }),
    fireRed: new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.32, metalness: 0.55 }),
    euroBlue: new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.46, metalness: 0.1 }),
    euroGray: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.1 }),
    silverAlu: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.24, metalness: 0.85 }),
    yellowRugged: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.48, metalness: 0.12 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.86 }),
    cushionGray: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88, metalness: 0.02 }),
    accentTeal: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78, metalness: 0.04 }),
    accentMustard: new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.8, metalness: 0.04 })
  };

  const ETEX = {
    cartonLabel: (title, sub, fragile = false) => makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#b98d5e";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(80,50,20,0.08)" : "rgba(240,210,170,0.08)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 2);
      }
      // Taśma pakowa
      ctx.fillStyle = "rgba(217,178,130,0.68)";
      ctx.fillRect(0, h / 2 - 16, w, 32);
      // Biała etykieta kurierska
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(28, 30, 146, 86);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(28, 30, 146, 86);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 17px Consolas"; ctx.fillText(title, 38, 56);
      ctx.fillStyle = "#475569"; ctx.font = "12px Consolas"; ctx.fillText(sub, 38, 76);
      // Kod kreskowy
      for (let bx = 38; bx < 160; bx += 5) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(bx, 86, bx % 10 === 0 ? 3 : 1.5, 22);
      }
      // Ikony ↑↑
      ctx.fillStyle = "#1e293b"; ctx.font = "bold 28px Segoe UI";
      ctx.fillText(fragile ? "▲▲ ⚠" : "▲▲", 174, 226);
    }),

    bankerBox: (txt) => makeCanvasTex(256, 192, (ctx, w, h) => {
      ctx.fillStyle = "#e8e3d9"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#b5aba0"; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
      // Otwór na dłoń
      ctx.fillStyle = "#292524";
      ctx.fillRect(w / 2 - 36, 46, 72, 22);
      // Etykieta
      ctx.fillStyle = "#1d4ed8"; ctx.fillRect(36, 90, w - 72, 24);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText("ARCHIWUM MZDW", w / 2, 107);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(36, 114, w - 72, 52);
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2; ctx.strokeRect(36, 114, w - 72, 52);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 18px Consolas";
      ctx.fillText(txt, w / 2, 146);
    }),

    paperReam: makeCanvasTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = "#eff6ff"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = "#fbbf24"; ctx.fillRect(0, 46, w, 8);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px Segoe UI"; ctx.fillText("POLSPEED A4", 18, 32);
      ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 20px Consolas"; ctx.fillText("5 × 500 • 80g/m²", 18, 96);
      ctx.fillStyle = "#475569"; ctx.font = "13px Segoe UI"; ctx.fillText("MZDW • Biuro Obsługi", 18, 128);
    }),

    slatWall: makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#1f242c"; ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        const shade = Math.sin(x * 0.13) * 14;
        ctx.fillStyle = `rgb(${168 + shade},${122 + shade * 0.7},${76 + shade * 0.5})`;
        ctx.fillRect(x, 0, 10, h);
        ctx.fillStyle = `rgba(60,35,15,0.18)`;
        ctx.fillRect(x + 2, 0, 2, h);
      }
    }, 3, 1),

    monsteraLeaf: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h * 0.52);
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.moveTo(0, -108);
      ctx.bezierCurveTo(96, -86, 114, 18, 0, 110);
      ctx.bezierCurveTo(-114, 18, -96, -86, 0, -108);
      ctx.fill();
      // Rozjaśnione nerwy liścia
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -98); ctx.lineTo(0, 96); ctx.stroke();
      ctx.lineWidth = 2.5;
      [-70, -36, 0, 36, 70].forEach((ly) => {
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(66, ly - 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(-66, ly - 16); ctx.stroke();
      });
      // Charakterystyczne wycięcia (fenestracje) Monstery
      ctx.globalCompositeOperation = "destination-out";
      [[-52, -46, 0.25], [52, -42, -0.25], [-60, 10, 0.1], [60, 14, -0.1], [-38, 56, -0.2], [40, 56, 0.2]].forEach(([cx, cy, ang]) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.fillRect(-38, -7, 76, 14);
        ctx.restore();
      });
      ctx.restore();
    }),

    snakeLeaf: makeCanvasTex(128, 384, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#eab308"); g.addColorStop(0.14, "#15803d");
      g.addColorStop(0.5, "#166534"); g.addColorStop(0.86, "#15803d"); g.addColorStop(1, "#eab308");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let y = 14; y < h; y += 26) {
        ctx.fillStyle = "rgba(187,247,208,0.22)";
        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.quadraticCurveTo(w / 2, y + (Math.random() > 0.5 ? 10 : -8), w - 18, y + 3);
        ctx.lineTo(w - 18, y + 11);
        ctx.quadraticCurveTo(w / 2, y + 12, 18, y + 8);
        ctx.closePath(); ctx.fill();
      }
    }),

    clockFace: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const r1 = i % 5 === 0 ? 94 : 104;
        ctx.strokeStyle = i % 5 === 0 ? "#0f172a" : "#64748b";
        ctx.lineWidth = i % 5 === 0 ? 5 : 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1);
        ctx.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110);
        ctx.stroke();
      }
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 20px Segoe UI"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ["12", "3", "6", "9"].forEach((n, idx) => {
        const a = idx * Math.PI / 2;
        ctx.fillText(n, 128 + Math.sin(a) * 76, 128 - Math.cos(a) * 76);
      });
      ctx.fillStyle = "#475569"; ctx.font = "bold 11px Segoe UI"; ctx.fillText("MZDW WARSZAWA", 128, 168);
    }),

    whiteboard: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(148,163,184,0.22)"; ctx.lineWidth = 1;
      for (let x = 32; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 32; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.fillStyle = "#1d4ed8"; ctx.font = "bold 24px Comic Sans MS, Segoe UI"; ctx.fillText("SPRINT IT — GRUDZIEŃ", 24, 42);
      ctx.fillStyle = "#0f172a"; ctx.font = "18px Segoe UI";
      ["1. Migracja Proxmox VE (Jacek)  [OK]", "2. Reset haseł AD (Mirek)  [W TOKU]", "3. Canon TX-3100 rolka A0 (Maciek)", "4. Inwentaryzacja tonerów (Maciek 2)", "5. Audyt KRI / IOD — piątek 10:00!"].forEach((s, i) => ctx.fillText(s, 24, 92 + i * 36));
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 4;
      ctx.strokeRect(18, 224, 412, 42);
      ctx.fillStyle = "#dc2626"; ctx.font = "bold 15px Segoe UI"; ctx.fillText("PRIORYTET!", 416, 288);
    }),

    tvCall: makeCanvasTex(512, 288, (ctx, w, h) => {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
      const tiles = [
        ["Dyrektor", "#1e3a8a", 12, 12],
        ["Daniel (IT)", "#065f46", 262, 12],
        ["Rejon Ciechanów", "#7c2d12", 12, 134],
        ["Rejon Radom", "#581c87", 262, 134]
      ];
      tiles.forEach(([name, bg, x, y]) => {
        ctx.fillStyle = bg; ctx.fillRect(x, y, 238, 112);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.beginPath(); ctx.arc(x + 119, y + 48, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f8fafc"; ctx.font = "bold 14px Segoe UI"; ctx.fillText(name, x + 10, y + 98);
      });
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 254, w, 34);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(228, 260, 56, 22);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 12px Consolas"; ctx.fillText("WIDEOKONFERENCJA MZDW • LIVE", 14, 275);
    }),

    binLabel: (title, sub, color) => makeCanvasTex(192, 128, (ctx, w, h) => {
      ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 4; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = color === "#eab308" ? "#0f172a" : "#ffffff";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "bold 26px Segoe UI"; ctx.fillText(title, w / 2, 48);
      ctx.font = "bold 13px Segoe UI"; ctx.fillText(sub, w / 2, 86);
    }),

    gisScreen: makeCanvasTex(512, 340, (ctx, w, h) => {
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, 32);
      ctx.fillStyle = "#facc15"; ctx.font = "bold 15px Consolas"; ctx.fillText("GIS TEREN • DW 747 / INSPEKCJA MOSTU", 12, 21);
      ctx.fillStyle = "#365314"; ctx.fillRect(10, 42, 360, 286);
      ctx.strokeStyle = "#0ea5e9"; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(40, 320); ctx.quadraticCurveTo(180, 210, 340, 60); ctx.stroke();
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(10, 140); ctx.lineTo(370, 230); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(190, 185, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a"; ctx.fillRect(380, 42, 122, 286);
      ctx.fillStyle = "#22c55e"; ctx.font = "bold 12px Consolas";
      ["GPS: OK", "51.142°N", "21.651°E", "BAT: 92%", "IP65 ON", "LTE: -71"].forEach((s, i) => ctx.fillText(s, 390, 74 + i * 32));
    }),

    sshScreen: makeCanvasTex(512, 320, (ctx, w, h) => {
      ctx.fillStyle = "#020617"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, 28);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 13px Consolas"; ctx.fillText("PuTTY • COM3 115200 — MikroTik CRS326", 10, 18);
      ctx.fillStyle = "#4ade80"; ctx.font = "13px Consolas";
      [
        "[admin@MZDW-SW1] > /interface vlan print",
        "0 R VLAN10_BIURO   mtu=1500  bridge=br0",
        "1 R VLAN20_FINANSE mtu=1500  bridge=br0",
        "2 R VLAN30_MGMT    mtu=1500  bridge=br0",
        "[admin@MZDW-SW1] > /ping 10.10.0.1 count=2",
        "  SEQ HOST       SIZE TTL TIME  STATUS",
        "   0  10.10.0.1    56  64 0ms   ok",
        "   1  10.10.0.1    56  64 0ms   ok",
        "[admin@MZDW-SW1] > _"
      ].forEach((s, i) => ctx.fillText(s, 12, 56 + i * 26));
    }),

    certificate: (title, line) => makeCanvasTex(256, 320, (ctx, w, h) => {
      ctx.fillStyle = "#fefce8"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#b45309"; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2; ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.textAlign = "center";
      ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 24px Georgia, serif"; ctx.fillText("CERTYFIKAT", w / 2, 72);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 19px Segoe UI"; ctx.fillText(title, w / 2, 134);
      ctx.fillStyle = "#475569"; ctx.font = "14px Segoe UI"; ctx.fillText(line, w / 2, 174);
      ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(w / 2, 248, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 11px Segoe UI"; ctx.fillText("MZDW", w / 2, 252);
    }),

    labelStrip: makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([6, 4]); ctx.strokeRect(6, 10, w - 12, h - 20); ctx.setLineDash([]);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 18px Consolas"; ctx.fillText("IT-MZDW-0482", 20, 38);
      ctx.fillStyle = "#475569"; ctx.font = "12px Segoe UI"; ctx.fillText("Srodek trwaly: HP EliteBook", 20, 56);
      for (let x = 20; x < 230; x += 6) ctx.fillRect(x, 68, x % 12 === 0 ? 3.5 : 1.5, 36);
    }),

    fireSign: makeCanvasTex(192, 192, (ctx, w, h) => {
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(72, 62, 48, 92);
      ctx.fillRect(88, 42, 16, 22);
      ctx.fillRect(62, 48, 26, 10);
      ctx.font = "bold 20px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText("GAŚNICA", w / 2, 174);
    })
  };

  function addCasterWheel(parent, x, z, radius = 0.028) {
    addMesh(parent, new THREE.BoxGeometry(0.028, 0.036, 0.044), MAT.darkMetal, x, radius + 0.022, z);
    addMesh(parent, new THREE.CylinderGeometry(radius, radius, 0.024, 12), MAT.rubber, x, radius, z, 0, 0, Math.PI / 2);
  }

  // --------------------------------------------------------------------------
  // STREFA 6: KONTENERKI NA KÓŁKACH, DUŻE SZAFY I MAŁE SZAFKI (KOMODY)
  // --------------------------------------------------------------------------
  addZonePad(-27.0, 2.0, 12.2, 19.6, 0xbec7d4, "6. KONTENERKI NA KÓŁKACH, SZAFY I KOMODY");

  // --- Kontenerek na kółkach (4 warianty) ---
  function buildRollingPedestal(x, z, opts = {}) {
    const w = opts.w || 0.42, d = opts.d || 0.52, h = opts.h || 0.58;
    const bodyMat = opts.bodyMat || EMAT.ral9016;
    const frontMat = opts.frontMat || bodyMat;
    const g = new THREE.Group(); g.position.set(x, 0.02, z);
    // 4 kółka obrotowe
    [-w / 2 + 0.055, w / 2 - 0.055].forEach((cx) => [-d / 2 + 0.07, d / 2 - 0.07].forEach((cz) => addCasterWheel(g, cx, cz, 0.026)));
    // Korpus nad kółkami
    const baseY = 0.055;
    addMesh(g, new THREE.BoxGeometry(w, h - baseY, d), bodyMat, 0, baseY + (h - baseY) / 2, 0);
    // Szuflady
    const drawers = opts.fileBottom ? [
      { y: baseY + 0.02, dh: (h - baseY) * 0.54, open: opts.openIdx === 1 },
      { y: baseY + (h - baseY) * 0.59, dh: (h - baseY) * 0.36, open: opts.openIdx === 0 }
    ] : [0, 1, 2].map((i) => ({
      y: baseY + 0.02 + i * ((h - baseY - 0.05) / 3),
      dh: (h - baseY - 0.09) / 3,
      open: opts.openIdx === i
    }));
    drawers.forEach((dr, i) => {
      const pull = dr.open ? 0.19 : 0;
      if (dr.open) {
        addMesh(g, new THREE.BoxGeometry(w - 0.05, dr.dh - 0.02, d - 0.08), MAT.darkMetal, 0, dr.y + dr.dh / 2, 0.02 + pull / 2);
        if (opts.fileBottom && i === 0) {
          [0xfacc15, 0x38bdf8, 0x4ade80, 0xf87171].forEach((col, fi) => {
            addMesh(g, new THREE.BoxGeometry(w - 0.08, dr.dh - 0.04, 0.012), new THREE.MeshStandardMaterial({ color: col }), 0, dr.y + dr.dh / 2 + 0.01, pull - 0.04 + fi * 0.045);
          });
        } else {
          // Przegroda piórnikowa + długopisy
          addMesh(g, new THREE.BoxGeometry(0.06, 0.012, 0.16), new THREE.MeshStandardMaterial({ color: 0x2563eb }), -0.06, dr.y + dr.dh / 2, pull + 0.16);
          addMesh(g, new THREE.BoxGeometry(0.05, 0.012, 0.05), new THREE.MeshStandardMaterial({ color: 0xfacc15 }), 0.08, dr.y + dr.dh / 2, pull + 0.17);
        }
      }
      addMesh(g, new THREE.BoxGeometry(w - 0.016, dr.dh, 0.022), frontMat, 0, dr.y + dr.dh / 2, d / 2 + 0.01 + pull);
      addMesh(g, new THREE.BoxGeometry(w * 0.36, 0.016, 0.026), MAT.chrome, 0, dr.y + dr.dh * 0.62, d / 2 + 0.028 + pull);
    });
    // Zamek centralny
    addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.01, 10), MAT.chrome, w / 2 - 0.045, h - 0.06, d / 2 + 0.018, Math.PI / 2, 0, 0);
    // Opcjonalna poduszka siedziskowa ("caddy")
    if (opts.cushion) {
      addMesh(g, new THREE.BoxGeometry(w + 0.01, 0.055, d + 0.01), EMAT.cushionGray, 0, h + 0.028, 0);
    }
    scene.add(g);
    if (opts.label) addSign(opts.label, x, 1.48, z, 1.9, "#38bdf8");
    return g;
  }

  buildRollingPedestal(-30.6, 6.2, { bodyMat: EMAT.ral9016, openIdx: 2, label: "Kontenerek RAL 9016" });
  buildRollingPedestal(-28.2, 6.2, { bodyMat: MAT.oak, frontMat: EMAT.ral9016, cushion: true, label: "Caddy z poduszką" });
  buildRollingPedestal(-25.8, 6.2, { bodyMat: EMAT.ral7016, fileBottom: true, openIdx: 1, label: "Aktowy na teczki" });

  // Mini-rama biurka z wsuniętym kontenerkiem (pokaz dopasowania wysokości!)
  const demoDesk = new THREE.Group(); demoDesk.position.set(-23.2, 0.02, 6.2);
  addMesh(demoDesk, new THREE.BoxGeometry(1.35, 0.04, 0.72), MAT.oak, 0, 0.74, 0);
  [-0.6, 0.6].forEach((lx) => {
    addMesh(demoDesk, new THREE.BoxGeometry(0.05, 0.72, 0.05), MAT.darkMetal, lx, 0.36, 0);
    addMesh(demoDesk, new THREE.BoxGeometry(0.06, 0.03, 0.66), MAT.darkMetal, lx, 0.015, 0);
  });
  scene.add(demoDesk);
  buildRollingPedestal(-22.88, 6.22, { bodyMat: EMAT.ral7035, w: 0.4, d: 0.48, h: 0.6 });
  addSign("Kontenerek pod biurkiem (74cm)", -23.2, 1.48, 6.2, 2.15, "#fbbf24");

  // --- Duże szafy (rząd tylny z = -5.6) ---
  function addRowBinders(parent, xStart, xEnd, yBase, zPos) {
    const colors = [0x1d4ed8, 0xdc2626, 0x16a34a, 0xeab308, 0x0f172a, 0x64748b, 0x7c3aed];
    let bx = xStart, idx = 0;
    while (bx + 0.07 <= xEnd) {
      const bw = 0.062 + ((idx * 7) % 3) * 0.008;
      addMesh(parent, new THREE.BoxGeometry(bw, 0.31, 0.28), new THREE.MeshStandardMaterial({ color: colors[idx % colors.length], roughness: 0.65 }), bx + bw / 2, yBase + 0.155, zPos);
      // Biała etykieta + otwór na palec
      addMesh(parent, new THREE.BoxGeometry(bw * 0.7, 0.12, 0.006), MAT.whiteMatte, bx + bw / 2, yBase + 0.21, zPos + 0.143);
      addMesh(parent, new THREE.CylinderGeometry(0.012, 0.012, 0.008, 8), MAT.chrome, bx + bw / 2, yBase + 0.07, zPos + 0.143, Math.PI / 2, 0, 0);
      bx += bw + 0.008; idx++;
    }
  }

  // 1) Stalowa szafa aktowa RODO RAL 7035 (100×199×45)
  {
    const g = new THREE.Group(); g.position.set(-31.2, 0.02, -5.6);
    addMesh(g, new THREE.BoxGeometry(1.0, 1.99, 0.45), EMAT.ral7035, 0, 0.995, 0);
    addMesh(g, new THREE.BoxGeometry(1.02, 0.08, 0.44), EMAT.ral7016, 0, 0.04, 0);
    addMesh(g, new THREE.BoxGeometry(0.47, 1.84, 0.025), EMAT.ral7035, -0.242, 1.01, 0.23);
    addMesh(g, new THREE.BoxGeometry(0.47, 1.84, 0.025), EMAT.ral7035, 0.242, 1.01, 0.23);
    addMesh(g, new THREE.BoxGeometry(0.01, 1.84, 0.03), MAT.darkMetal, 0, 1.01, 0.235);
    addMesh(g, new THREE.BoxGeometry(0.03, 0.14, 0.04), MAT.darkMetal, 0.055, 1.02, 0.258);
    addMesh(g, new THREE.BoxGeometry(0.14, 0.09, 0.01), MAT.whiteMatte, -0.26, 1.62, 0.248);
    scene.add(g);
    addSign("Szafa RODO RAL 7035", -31.2, 2.45, -5.6, 1.9, "#38bdf8");
  }

  // 2) Szklana witryna biurowa z segregatorami
  {
    const g = new THREE.Group(); g.position.set(-29.2, 0.02, -5.6);
    // Tylna płyta + boki + góra/dół + 4 półki
    addMesh(g, new THREE.BoxGeometry(1.0, 1.99, 0.03), MAT.whiteMatte, 0, 0.995, -0.21);
    [-0.485, 0.485].forEach((sx) => addMesh(g, new THREE.BoxGeometry(0.03, 1.99, 0.45), MAT.whiteMatte, sx, 0.995, 0));
    addMesh(g, new THREE.BoxGeometry(1.0, 0.04, 0.45), MAT.whiteMatte, 0, 1.97, 0);
    addMesh(g, new THREE.BoxGeometry(1.0, 0.08, 0.45), EMAT.ral7016, 0, 0.04, 0);
    for (let s = 0; s < 5; s++) {
      const sy = 0.08 + s * 0.375;
      addMesh(g, new THREE.BoxGeometry(0.94, 0.025, 0.4), MAT.whiteMatte, 0, sy, 0);
      addRowBinders(g, -0.45, s === 2 ? 0.16 : 0.45, sy + 0.013, 0.02);
    }
    // Przezroczyste przesuwne drzwi szklane z ramką aluminiową
    addMesh(g, new THREE.BoxGeometry(0.47, 1.85, 0.015), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, roughness: 0.08 }), -0.23, 1.01, 0.215);
    addMesh(g, new THREE.BoxGeometry(0.47, 1.85, 0.015), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, roughness: 0.08 }), 0.23, 1.01, 0.232);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.18, 0.022), MAT.chrome, -0.42, 1.01, 0.228);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.18, 0.022), MAT.chrome, 0.42, 1.01, 0.245);
    scene.add(g);
    addSign("Witryna z segregatorami", -29.2, 2.45, -5.6, 1.9, "#38bdf8");
  }

  // 3) 4-drzwiowa szafa pracownicza BHP z wywietrznikami
  {
    const g = new THREE.Group(); g.position.set(-27.2, 0.02, -5.6);
    addMesh(g, new THREE.BoxGeometry(0.84, 1.9, 0.48), EMAT.ral7035, 0, 0.95, 0);
    [-0.2, 0.2].forEach((cx, ci) => [0.51, 1.41].forEach((cy, ri) => {
      addMesh(g, new THREE.BoxGeometry(0.38, 0.86, 0.022), EMAT.ral7035, cx, cy, 0.246);
      // Ramka numerka + zamek + żaluzje wentylacyjne
      addMesh(g, new THREE.BoxGeometry(0.09, 0.045, 0.01), MAT.whiteMatte, cx, cy + 0.34, 0.26);
      addMesh(g, new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), MAT.chrome, cx + 0.14, cy, 0.262, Math.PI / 2, 0, 0);
      for (let v = 0; v < 4; v++) addMesh(g, new THREE.BoxGeometry(0.22, 0.012, 0.008), EMAT.ral7016, cx, cy - 0.32 + v * 0.028, 0.26);
      if (ci === 0 && ri === 1) addMesh(g, new THREE.BoxGeometry(0.08, 0.03, 0.006), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }), cx, cy + 0.34, 0.264, 0, 0, 0, false);
    }));
    scene.add(g);
    addSign("Szafa socjalna BHP", -27.2, 2.45, -5.6, 1.85, "#38bdf8");
  }

  // 4) Szeroka szafa szufladowa boczna RAL 7016 (4 szuflady)
  {
    const g = new THREE.Group(); g.position.set(-25.1, 0.02, -5.6);
    addMesh(g, new THREE.BoxGeometry(1.0, 1.32, 0.48), EMAT.ral7016, 0, 0.66, 0);
    for (let i = 0; i < 4; i++) {
      const pull = i === 2 ? 0.22 : 0;
      const dy = 0.18 + i * 0.31;
      if (i === 2) {
        addMesh(g, new THREE.BoxGeometry(0.92, 0.24, 0.42), MAT.darkMetal, 0, dy, 0.04 + pull / 2);
        addMesh(g, new THREE.BoxGeometry(0.84, 0.22, 0.02), new THREE.MeshStandardMaterial({ color: 0xfacc15 }), 0, dy + 0.02, 0.15);
        addMesh(g, new THREE.BoxGeometry(0.84, 0.22, 0.02), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }), 0, dy + 0.02, 0.23);
      }
      addMesh(g, new THREE.BoxGeometry(0.96, 0.28, 0.025), EMAT.ral7016, 0, dy, 0.246 + pull);
      addMesh(g, new THREE.BoxGeometry(0.32, 0.022, 0.032), MAT.chrome, 0, dy + 0.04, 0.272 + pull);
    }
    scene.add(g);
    addSign("Szufladowiec 4× aktowy", -25.1, 1.9, -5.6, 1.9, "#38bdf8");
  }

  // 5) Metalowa szafa mapowa A0 (10 płaskich szuflad)
  {
    const g = new THREE.Group(); g.position.set(-22.7, 0.02, -5.6);
    addMesh(g, new THREE.BoxGeometry(1.36, 0.92, 0.95), EMAT.ral7035, 0, 0.46, 0);
    addMesh(g, new THREE.BoxGeometry(1.38, 0.08, 0.92), EMAT.ral7016, 0, 0.04, 0);
    for (let i = 0; i < 8; i++) {
      const pull = i === 6 ? 0.3 : 0;
      const dy = 0.13 + i * 0.098;
      if (i === 6) {
        addMesh(g, new THREE.BoxGeometry(1.26, 0.055, 0.88), MAT.darkMetal, 0, dy, 0.04 + pull / 2);
        addMesh(g, new THREE.PlaneGeometry(1.18, 0.78), new THREE.MeshStandardMaterial({ map: S.TEX.blueprintA0, side: THREE.DoubleSide }), 0, dy + 0.032, 0.18 + pull / 2, -Math.PI / 2, 0, 0);
      }
      addMesh(g, new THREE.BoxGeometry(1.32, 0.084, 0.022), EMAT.ral7035, 0, dy, 0.48 + pull);
      [-0.42, 0.42].forEach((hx) => addMesh(g, new THREE.BoxGeometry(0.16, 0.018, 0.028), MAT.chrome, hx, dy, 0.505 + pull));
      addMesh(g, new THREE.BoxGeometry(0.1, 0.036, 0.01), MAT.whiteMatte, 0, dy, 0.496 + pull);
    }
    scene.add(g);
    addSign("Szafa mapowa A0 (8 szuflad)", -22.7, 1.5, -5.6, 2.25, "#fbbf24");
  }

  // --- Małe szafki / komody (rząd środkowy z = 0.0) ---
  // 1) Komoda gabinetowa dąb/biel (160×44×82)
  {
    const g = new THREE.Group(); g.position.set(-30.5, 0.02, 0.2);
    addMesh(g, new THREE.BoxGeometry(1.6, 0.038, 0.44), MAT.oak, 0, 0.805, 0);
    addMesh(g, new THREE.BoxGeometry(1.56, 0.68, 0.42), EMAT.ral9016, 0, 0.45, 0);
    [-0.68, 0.68].forEach((lx) => [-0.14, 0.14].forEach((lz) => addMesh(g, new THREE.CylinderGeometry(0.02, 0.016, 0.12, 8), MAT.darkMetal, lx, 0.06, lz)));
    // 2 drzwiczki + 3 szuflady po środku
    addMesh(g, new THREE.BoxGeometry(0.49, 0.64, 0.024), MAT.whiteMatte, -0.52, 0.45, 0.22);
    addMesh(g, new THREE.BoxGeometry(0.49, 0.64, 0.024), MAT.whiteMatte, 0.52, 0.45, 0.22);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.14, 0.025), MAT.darkMetal, -0.32, 0.52, 0.242);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.14, 0.025), MAT.darkMetal, 0.32, 0.52, 0.242);
    for (let s = 0; s < 3; s++) {
      addMesh(g, new THREE.BoxGeometry(0.51, 0.195, 0.024), MAT.whiteMatte, 0, 0.24 + s * 0.21, 0.22);
      addMesh(g, new THREE.BoxGeometry(0.14, 0.016, 0.025), MAT.darkMetal, 0, 0.24 + s * 0.21, 0.242);
    }
    // Dekoracyjny wazon na blacie komody
    addMesh(g, new THREE.CylinderGeometry(0.06, 0.09, 0.24, 14), EMAT.ceramicSage, -0.45, 0.94, 0);
    scene.add(g);
    addSign("Komoda biurowa (160cm)", -30.5, 1.65, 0.2, 2.0, "#38bdf8");
  }

  // 2) Niski kredens z drzwiami przesuwnymi loft
  {
    const g = new THREE.Group(); g.position.set(-27.2, 0.02, 0.2);
    addMesh(g, new THREE.BoxGeometry(1.22, 0.56, 0.42), EMAT.ral7016, 0, 0.44, 0);
    addMesh(g, new THREE.BoxGeometry(1.24, 0.036, 0.44), MAT.walnut, 0, 0.74, 0);
    [-0.55, 0.55].forEach((lx) => addMesh(g, new THREE.BoxGeometry(0.04, 0.16, 0.38), MAT.darkMetal, lx, 0.08, 0));
    addMesh(g, new THREE.BoxGeometry(0.59, 0.5, 0.022), MAT.walnut, -0.29, 0.44, 0.214);
    addMesh(g, new THREE.BoxGeometry(0.59, 0.5, 0.022), EMAT.ral7016, 0.29, 0.44, 0.228);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.12, 0.02), EMAT.brass, -0.05, 0.44, 0.236);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.12, 0.02), EMAT.brass, 0.05, 0.44, 0.25);
    scene.add(g);
    addSign("Kredens przesuwny", -27.2, 1.55, 0.2, 1.85, "#38bdf8");
  }

  // 3) Mała szafka przybiurkowa z otwartą półką
  {
    const g = new THREE.Group(); g.position.set(-24.8, 0.02, 0.2);
    addMesh(g, new THREE.BoxGeometry(0.56, 0.62, 0.42), EMAT.ral9016, 0, 0.31, 0);
    addMesh(g, new THREE.BoxGeometry(0.52, 0.24, 0.38), MAT.darkMetal, 0, 0.46, 0.03);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.08, 0.29), new THREE.MeshStandardMaterial({ map: ETEX.paperReam }), -0.1, 0.38, 0.04);
    addMesh(g, new THREE.BoxGeometry(0.52, 0.28, 0.024), MAT.oak, 0, 0.17, 0.215);
    addMesh(g, new THREE.BoxGeometry(0.12, 0.016, 0.024), MAT.darkMetal, 0, 0.24, 0.235);
    scene.add(g);
    addSign("Szafka boczna", -24.8, 1.45, 0.2, 1.5, "#38bdf8");
  }

  // 4) Niska szafka RTV / konsola biurowa
  {
    const g = new THREE.Group(); g.position.set(-22.5, 0.02, 0.2);
    addMesh(g, new THREE.BoxGeometry(1.5, 0.42, 0.42), MAT.oak, 0, 0.33, 0);
    [-0.66, 0.66].forEach((lx) => addMesh(g, new THREE.BoxGeometry(0.04, 0.12, 0.36), MAT.darkMetal, lx, 0.06, 0));
    addMesh(g, new THREE.BoxGeometry(0.46, 0.34, 0.022), EMAT.ral7016, -0.49, 0.33, 0.215);
    addMesh(g, new THREE.BoxGeometry(0.46, 0.34, 0.022), EMAT.ral7016, 0.49, 0.33, 0.215);
    addMesh(g, new THREE.BoxGeometry(0.44, 0.16, 0.36), MAT.darkMetal, 0, 0.27, 0.04);
    // Soundbar / głośnik konferencyjny na blacie
    addMesh(g, new THREE.BoxGeometry(0.68, 0.07, 0.09), MAT.plasticDark, 0, 0.575, 0);
    scene.add(g);
    addSign("Konsola RTV / Audio", -22.5, 1.45, 0.2, 1.8, "#38bdf8");
  }

  // --------------------------------------------------------------------------
  // STREFA 7: RÓŻNE LAPTOPY, DRUKARKI, SKANER, NISZCZARKA I UPS TOWER
  // --------------------------------------------------------------------------
  addZonePad(30.5, 2.0, 18.0, 19.6, 0xc3cbd6, "7. LAPTOPY, DRUKARKI, SKANER, NISZCZARKA");

  // 1) Kolorowe MFP produkcyjne (Ricoh IM C4500 style) + wieża Finisher/Stapler!
  {
    const g = new THREE.Group(); g.position.set(24.5, 0.02, -4.0);
    // Baza z 4 szufladami (ciemny dół)
    addMesh(g, new THREE.BoxGeometry(0.59, 0.72, 0.69), EMAT.ral7016, 0, 0.36, 0);
    for (let i = 0; i < 4; i++) {
      addMesh(g, new THREE.BoxGeometry(0.53, 0.145, 0.025), EMAT.ral7016, 0, 0.11 + i * 0.165, 0.352);
      addMesh(g, new THREE.BoxGeometry(0.18, 0.02, 0.028), MAT.chrome, 0, 0.12 + i * 0.165, 0.368);
    }
    // Górny jasny korpus + wnęka odbiorcza
    addMesh(g, new THREE.BoxGeometry(0.59, 0.22, 0.69), EMAT.ral9016, 0, 0.83, 0);
    addMesh(g, new THREE.BoxGeometry(0.56, 0.14, 0.56), MAT.plasticDark, -0.02, 0.96, 0.02);
    // Skaner + ADF
    addMesh(g, new THREE.BoxGeometry(0.61, 0.14, 0.69), EMAT.ral9016, 0, 1.1, 0);
    addMesh(g, new THREE.BoxGeometry(0.56, 0.09, 0.58), EMAT.ral7016, 0, 1.21, -0.02);
    // Bezramkowy ekran 10.1" w lokalnej grupie (zero Z-fightingu)
    const pan = new THREE.Group(); pan.position.set(0.24, 1.17, 0.38); pan.rotation.set(-0.48, -0.18, 0);
    addMesh(pan, new THREE.BoxGeometry(0.26, 0.17, 0.022), MAT.plasticDark, 0, 0, 0);
    addMesh(pan, new THREE.PlaneGeometry(0.23, 0.14), new THREE.MeshBasicMaterial({ map: S.TEX.screenZabbix }), 0, 0, 0.014, 0, 0, 0, false);
    g.add(pan);
    // Boczna wieża Finisher / Stapler!
    addMesh(g, new THREE.BoxGeometry(0.52, 1.05, 0.62), EMAT.ral7016, 0.56, 0.525, 0);
    addMesh(g, new THREE.BoxGeometry(0.46, 0.78, 0.025), EMAT.ral9016, 0.56, 0.48, 0.315);
    addMesh(g, new THREE.BoxGeometry(0.36, 0.025, 0.34), EMAT.ral9016, 0.96, 0.88, 0, 0, 0, -0.15); // proof tray
    addMesh(g, new THREE.BoxGeometry(0.4, 0.025, 0.42), EMAT.ral7016, 0.98, 0.62, 0, 0, 0, -0.12); // shift tray
    addMesh(g, new THREE.BoxGeometry(0.32, 0.06, 0.28), MAT.whiteMatte, 0.96, 0.66, 0); // stos zszytych wydruków!
    // Przezroczysta klapka ochronna
    addMesh(g, new THREE.BoxGeometry(0.02, 0.28, 0.44), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.32, roughness: 0.1 }), 0.84, 0.76, 0);
    scene.add(g);
    addSign("Kolor MFP + Finisher / Stapler", 24.8, 2.05, -4.0, 2.9, "#fbbf24");
  }

  // 2) Kompaktowa drukarka atramentowa EcoTank z tylnym podajnikiem
  {
    const h = addPedestal(28.0, -4.0, 1.4, 1.2, 0.78, "Atramentówka EcoTank A4");
    const g = new THREE.Group(); g.position.set(28.0, h, -4.0);
    addMesh(g, new THREE.BoxGeometry(0.39, 0.19, 0.35), MAT.plasticDark, 0, 0.095, 0);
    // Przezroczyste zbiorniczki CMYK z przodu po prawej
    [0x06b6d4, 0xec4899, 0xeab308, 0x0f172a].forEach((c, i) => {
      addMesh(g, new THREE.BoxGeometry(0.024, 0.09, 0.02), new THREE.MeshBasicMaterial({ color: c }), 0.1 + i * 0.027, 0.075, 0.178, 0, 0, 0, false);
    });
    // Tylna podniesiona taca z kartkami A4
    addMesh(g, new THREE.BoxGeometry(0.24, 0.22, 0.015), MAT.plasticMid, 0, 0.25, -0.17, -0.35, 0, 0);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.24, 0.012), MAT.whiteMatte, 0, 0.27, -0.155, -0.35, 0, 0);
    // Przednia tacka wyjściowa
    addMesh(g, new THREE.BoxGeometry(0.24, 0.015, 0.2), MAT.plasticDark, -0.02, 0.04, 0.22);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.006, 0.18), MAT.whiteMatte, -0.02, 0.052, 0.22);
    scene.add(g);
  }

  // 3) Termiczna drukarka etykiet Zebra ZD420 (skala 1.6x + 1.0x obok!)
  function buildZebraPrinter(x, y, z, scale = 1.0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(scale);
    addMesh(g, new THREE.BoxGeometry(0.202, 0.11, 0.267), EMAT.ral7016, 0, 0.055, 0);
    addMesh(g, new THREE.BoxGeometry(0.202, 0.088, 0.245), MAT.plasticDark, 0, 0.145, -0.01);
    // 5 zielonych/amber diod stanu + 3 przyciski
    [0x22c55e, 0x22c55e, 0xf59e0b, 0x38bdf8, 0x22c55e].forEach((c, i) => {
      addMesh(g, new THREE.BoxGeometry(0.012, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: c }), -0.055 + i * 0.026, 0.192, 0.08, 0, 0, 0, false);
    });
    // Wysunięta wstęga etykiet kodów kreskowych
    addMesh(g, new THREE.PlaneGeometry(0.11, 0.16), new THREE.MeshStandardMaterial({ map: ETEX.labelStrip, side: THREE.DoubleSide }), 0, 0.095, 0.18, -Math.PI * 0.34, 0, 0);
    scene.add(g);
  }
  {
    const h = addPedestal(30.8, -4.0, 1.5, 1.2, 0.78, "Zebra ZD420 (1.0x & 1.8x)");
    buildZebraPrinter(30.42, h, -4.0, 1.0);
    buildZebraPrinter(31.02, h, -4.0, 1.8);
  }

  // 4) Skaner płaski A4 z uchyloną pokrywą i ANIMOWANĄ listwą LED + drukarka paragonowa
  let scannerBar = null;
  {
    const h = addPedestal(33.5, -4.0, 1.8, 1.2, 0.78, "Skaner A4 (LED) & Termiczna");
    const sc = new THREE.Group(); sc.position.set(33.25, h, -4.0);
    addMesh(sc, new THREE.BoxGeometry(0.32, 0.06, 0.44), EMAT.ral9016, 0, 0.03, 0);
    // Szklany stół
    addMesh(sc, new THREE.PlaneGeometry(0.24, 0.34), new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.08 }), 0, 0.062, 0, -Math.PI / 2, 0, 0);
    // Animowana zielono-niebieska listwa skanująca
    scannerBar = addMesh(sc, new THREE.BoxGeometry(0.23, 0.008, 0.025), new THREE.MeshBasicMaterial({ color: 0x22d3ee }), 0, 0.056, 0, 0, 0, 0, false);
    // Pokrywa uchylona
    const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.21); lid.rotation.x = -0.68;
    addMesh(lid, new THREE.BoxGeometry(0.32, 0.022, 0.44), EMAT.ral9016, 0, 0.011, 0.21);
    addMesh(lid, new THREE.BoxGeometry(0.23, 0.006, 0.32), MAT.whiteMatte, 0, -0.002, 0.21);
    sc.add(lid);
    scene.add(sc);

    // Mała drukarka paragonowa/biletowa
    const rp = new THREE.Group(); rp.position.set(33.95, h, -4.0);
    addMesh(rp, new THREE.BoxGeometry(0.16, 0.14, 0.2), MAT.plasticDark, 0, 0.07, 0);
    addMesh(rp, new THREE.PlaneGeometry(0.08, 0.16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide }), 0, 0.18, 0.04, -0.35, 0, 0);
    scene.add(rp);
  }

  // 5) Niszczarka dokumentów P-4 na kółkach
  {
    const g = new THREE.Group(); g.position.set(36.3, 0.02, -4.0);
    [-0.14, 0.14].forEach((cx) => [-0.11, 0.11].forEach((cz) => addCasterWheel(g, cx, cz, 0.022)));
    addMesh(g, new THREE.BoxGeometry(0.38, 0.56, 0.28), MAT.plasticDark, 0, 0.33, 0);
    addMesh(g, new THREE.BoxGeometry(0.4, 0.11, 0.3), EMAT.ral7016, 0, 0.65, 0);
    // Szczelina podajnika + kartka wchodząca do niszczarki
    addMesh(g, new THREE.BoxGeometry(0.25, 0.012, 0.025), MAT.rubber, 0, 0.708, 0.02);
    addMesh(g, new THREE.BoxGeometry(0.21, 0.14, 0.006), MAT.whiteMatte, 0, 0.77, 0.01, -0.18, 0, 0);
    // Okienko z ścinkami
    addMesh(g, new THREE.BoxGeometry(0.12, 0.28, 0.015), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.7 }), 0, 0.3, 0.142);
    addMesh(g, new THREE.BoxGeometry(0.018, 0.018, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.13, 0.68, 0.148, 0, 0, 0, false);
    scene.add(g);
    addSign("Niszczarka P-4", 36.3, 1.55, -4.0, 1.6, "#ef4444");
  }

  // --- Postument A & B: 6 modeli laptopów ---
  function buildDetailedLaptop(x, y, z, style = "thinkpad") {
    const g = new THREE.Group(); g.position.set(x, y, z);
    if (style === "closed") {
      addMesh(g, new THREE.BoxGeometry(0.36, 0.024, 0.25), EMAT.ral7016, 0, 0.012, 0);
      addMesh(g, new THREE.BoxGeometry(0.355, 0.008, 0.246), MAT.plasticDark, 0, 0.026, 0);
      addMesh(g, new THREE.BoxGeometry(0.08, 0.004, 0.02), MAT.chrome, 0.11, 0.032, 0.08);
      // Porty po prawej (RJ45, HDMI, USB-C)
      addMesh(g, new THREE.BoxGeometry(0.008, 0.01, 0.022), MAT.steel, 0.182, 0.012, -0.05);
      addMesh(g, new THREE.BoxGeometry(0.008, 0.008, 0.016), MAT.steel, 0.182, 0.012, 0.0);
      scene.add(g); return;
    }
    if (style === "ultrabook") {
      addMesh(g, new THREE.BoxGeometry(0.34, 0.013, 0.23), EMAT.silverAlu, 0, 0.007, 0);
      addMesh(g, new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: S.TEX.keyboard }), 0, 0.0148, -0.025, -Math.PI / 2, 0, 0);
      addMesh(g, new THREE.BoxGeometry(0.11, 0.002, 0.072), MAT.steel, 0, 0.014, 0.068);
      const lid = new THREE.Group(); lid.position.set(0, 0.013, -0.115); lid.rotation.x = -0.34;
      addMesh(lid, new THREE.BoxGeometry(0.34, 0.22, 0.008), EMAT.silverAlu, 0, 0.11, 0);
      addMesh(lid, new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ map: S.TEX.screenExcel }), 0, 0.11, 0.006);
      g.add(lid); scene.add(g); return;
    }
    if (style === "rugged") {
      // Panasonic Toughbook CF-33 style (czarny/żółty, uchwyt, 3:2, klapki IP65)
      addMesh(g, new THREE.BoxGeometry(0.36, 0.044, 0.3), MAT.plasticDark, 0, 0.022, 0);
      [[-0.175, -0.14], [0.175, -0.14], [-0.175, 0.14], [0.175, 0.14]].forEach(([bx, bz]) => {
        addMesh(g, new THREE.BoxGeometry(0.045, 0.052, 0.045), EMAT.yellowRugged, bx, 0.026, bz);
      });
      // Uchwyt transportowy
      addMesh(g, new THREE.BoxGeometry(0.16, 0.016, 0.022), MAT.darkMetal, 0, 0.022, 0.175);
      addMesh(g, new THREE.BoxGeometry(0.018, 0.016, 0.03), EMAT.yellowRugged, -0.07, 0.022, 0.16);
      addMesh(g, new THREE.BoxGeometry(0.018, 0.016, 0.03), EMAT.yellowRugged, 0.07, 0.022, 0.16);
      addMesh(g, new THREE.PlaneGeometry(0.3, 0.115), new THREE.MeshBasicMaterial({ map: S.TEX.keyboard }), 0, 0.046, -0.02, -Math.PI / 2, 0, 0);
      const lid = new THREE.Group(); lid.position.set(0, 0.044, -0.13); lid.rotation.x = -0.25;
      addMesh(lid, new THREE.BoxGeometry(0.36, 0.27, 0.026), MAT.plasticDark, 0, 0.135, 0);
      addMesh(lid, new THREE.BoxGeometry(0.38, 0.035, 0.03), EMAT.yellowRugged, 0, 0.265, 0);
      addMesh(lid, new THREE.PlaneGeometry(0.31, 0.21), new THREE.MeshBasicMaterial({ map: ETEX.gisScreen }), 0, 0.135, 0.015);
      g.add(lid); scene.add(g); return;
    }
    if (style === "dock2in1") {
      // Podstawka aluminiowa + laptop 2-w-1 + stacja dokująca USB-C
      addMesh(g, new THREE.BoxGeometry(0.28, 0.012, 0.24), EMAT.silverAlu, 0, 0.006, 0);
      addMesh(g, new THREE.BoxGeometry(0.26, 0.1, 0.012), EMAT.silverAlu, 0, 0.055, -0.08, -0.45, 0, 0);
      const tab = new THREE.Group(); tab.position.set(0, 0.09, 0.01); tab.rotation.x = -0.48;
      addMesh(tab, new THREE.BoxGeometry(0.33, 0.22, 0.011), MAT.plasticDark, 0, 0.1, 0);
      addMesh(tab, new THREE.PlaneGeometry(0.305, 0.195), new THREE.MeshBasicMaterial({ map: S.TEX.screenAD }), 0, 0.1, 0.008);
      g.add(tab);
      // Stacja dokująca USB-C obok
      addMesh(g, new THREE.BoxGeometry(0.18, 0.034, 0.085), MAT.plasticDark, 0.29, 0.017, -0.02);
      addMesh(g, new THREE.BoxGeometry(0.012, 0.012, 0.008), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.35, 0.018, 0.024, 0, 0, 0, false);
      scene.add(g); return;
    }
    if (style === "service") {
      // Gruby laptop diagnostyczny z kablem konsolowym RJ45 -> USB
      addMesh(g, new THREE.BoxGeometry(0.39, 0.032, 0.27), EMAT.ral7016, 0, 0.016, 0);
      addMesh(g, new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshBasicMaterial({ map: S.TEX.keyboard }), 0, 0.034, -0.02, -Math.PI / 2, 0, 0);
      addMesh(g, new THREE.BoxGeometry(0.24, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: 0x0284c7 }), 0.29, 0.016, -0.04, 0, 0.35, 0);
      const lid = new THREE.Group(); lid.position.set(0, 0.032, -0.128); lid.rotation.x = -0.3;
      addMesh(lid, new THREE.BoxGeometry(0.39, 0.25, 0.018), EMAT.ral7016, 0, 0.125, 0);
      addMesh(lid, new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshBasicMaterial({ map: ETEX.sshScreen }), 0, 0.125, 0.011);
      g.add(lid); scene.add(g); return;
    }
    // Domyślny ThinkPad otwarty
    addMesh(g, new THREE.BoxGeometry(0.36, 0.02, 0.25), MAT.plasticDark, 0, 0.01, 0);
    addMesh(g, new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: S.TEX.keyboard }), 0, 0.0215, -0.02, -Math.PI / 2, 0, 0);
    addMesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }), -0.01, 0.024, -0.015, 0, 0, 0, false);
    const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.12); lid.rotation.x = -0.32;
    addMesh(lid, new THREE.BoxGeometry(0.36, 0.24, 0.013), MAT.plasticDark, 0, 0.12, 0);
    addMesh(lid, new THREE.PlaneGeometry(0.33, 0.21), new THREE.MeshBasicMaterial({ map: S.TEX.screenZabbix }), 0, 0.12, 0.009);
    g.add(lid); scene.add(g);
  }

  const pyLapA = addPedestal(26.5, 4.2, 5.2, 1.5, 0.85, "ThinkPad • Zamknięty • Srebrny Ultrabook");
  buildDetailedLaptop(24.9, pyLapA, 4.2, "thinkpad");
  buildDetailedLaptop(26.5, pyLapA, 4.2, "closed");
  buildDetailedLaptop(28.1, pyLapA, 4.2, "ultrabook");

  const pyLapB = addPedestal(33.2, 4.2, 5.4, 1.5, 0.85, "Pancerny GIS • 2-w-1 + Dock • Serwisowy SSH");
  buildDetailedLaptop(31.5, pyLapB, 4.2, "rugged");
  buildDetailedLaptop(33.2, pyLapB, 4.2, "dock2in1");
  buildDetailedLaptop(34.95, pyLapB, 4.2, "service");

  // UPS Tower APC Smart-UPS podłogowy
  {
    const g = new THREE.Group(); g.position.set(37.4, 0.02, 4.2);
    addMesh(g, new THREE.BoxGeometry(0.24, 0.48, 0.56), MAT.plasticDark, 0, 0.24, 0);
    addMesh(g, new THREE.BoxGeometry(0.2, 0.08, 0.014), new THREE.MeshBasicMaterial({ color: 0x16a34a }), 0, 0.39, 0.282, 0, 0, 0, false);
    for (let v = 0; v < 7; v++) addMesh(g, new THREE.BoxGeometry(0.18, 0.01, 0.012), MAT.darkMetal, 0, 0.08 + v * 0.036, 0.282);
    scene.add(g);
    addSign("UPS APC Tower", 37.4, 1.25, 4.2, 1.45, "#22c55e");
  }

  // --------------------------------------------------------------------------
  // STREFA 8: REGAŁY MAGAZYNOWE, PUDŁA, PALETA I WÓZEK TRANSPORTOWY
  // --------------------------------------------------------------------------
  addZonePad(-25.25, 30.25, 17.5, 11.6, 0xbfc7d2, "8. REGAŁY MAGAZYNOWE, PUDŁA I ARCHIWUM");

  function addCarton(parent, x, y, z, w, h, d, title, sub, fragile = false, ry = 0) {
    const mat = new THREE.MeshStandardMaterial({ map: ETEX.cartonLabel(title, sub, fragile), roughness: 0.86 });
    addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, 0, ry, 0);
  }
  function addBankerBox(parent, x, y, z, txt, lidOpen = false) {
    const mat = new THREE.MeshStandardMaterial({ map: ETEX.bankerBox(txt), roughness: 0.84 });
    addMesh(parent, new THREE.BoxGeometry(0.36, 0.28, 0.44), mat, x, y + 0.14, z);
    if (lidOpen) {
      addMesh(parent, new THREE.BoxGeometry(0.38, 0.05, 0.46), MAT.whiteMatte, x, y + 0.34, z - 0.1, -0.5, 0, 0);
    } else {
      addMesh(parent, new THREE.BoxGeometry(0.38, 0.045, 0.46), MAT.whiteMatte, x, y + 0.275, z);
    }
  }
  function addEuroCrate(parent, x, y, z, isBlue = true) {
    const m = isBlue ? EMAT.euroBlue : EMAT.euroGray;
    addMesh(parent, new THREE.BoxGeometry(0.6, 0.03, 0.4), m, x, y + 0.015, z);
    [-0.285, 0.285].forEach((sx) => addMesh(parent, new THREE.BoxGeometry(0.03, 0.26, 0.4), m, x + sx, y + 0.14, z));
    [-0.185, 0.185].forEach((sz) => addMesh(parent, new THREE.BoxGeometry(0.6, 0.26, 0.03), m, x, y + 0.14, z + sz));
    // Wystające kable UTP
    [0xfacc15, 0x38bdf8, 0xef4444].forEach((c, i) => {
      addMesh(parent, new THREE.TorusGeometry(0.09, 0.016, 8, 18), new THREE.MeshStandardMaterial({ color: c }), x - 0.12 + i * 0.12, y + 0.2, z, Math.PI / 2 - 0.2, i * 0.4, 0);
    });
  }

  function buildHeavyWarehouseRack(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0.02, z);
    const W = 2.0, H = 2.2, D = 0.62;
    [-W / 2, W / 2].forEach((px) => [-D / 2, D / 2].forEach((pz) => {
      addMesh(g, new THREE.BoxGeometry(0.06, H, 0.06), EMAT.rackBlue, px, H / 2, pz);
      addMesh(g, new THREE.BoxGeometry(0.11, 0.02, 0.11), MAT.darkMetal, px, 0.01, pz);
    }));
    const shelfYs = [0.22, 0.84, 1.46, 2.08];
    shelfYs.forEach((sy) => {
      addMesh(g, new THREE.BoxGeometry(W, 0.06, 0.04), EMAT.rackOrange, 0, sy, D / 2);
      addMesh(g, new THREE.BoxGeometry(W, 0.06, 0.04), EMAT.rackOrange, 0, sy, -D / 2);
      addMesh(g, new THREE.BoxGeometry(0.04, 0.05, D), EMAT.rackOrange, -W / 2, sy, 0);
      addMesh(g, new THREE.BoxGeometry(0.04, 0.05, D), EMAT.rackOrange, W / 2, sy, 0);
      addMesh(g, new THREE.BoxGeometry(W - 0.04, 0.026, D - 0.04), EMAT.mdf, 0, sy + 0.035, 0);
    });
    // Zawartość półek
    const s0 = shelfYs[0] + 0.048, s1 = shelfYs[1] + 0.048, s2 = shelfYs[2] + 0.048, s3 = shelfYs[3] + 0.048;
    addCarton(g, -0.58, s0, 0, 0.56, 0.44, 0.48, "UPS APC", "BATERIE 12V", true);
    addEuroCrate(g, 0.25, s0, 0, true);
    addCarton(g, 0.78, s0, 0, 0.34, 0.36, 0.42, "TONER", "HP/CANON");
    addBankerBox(g, -0.72, s1, 0, "AKTA 2023");
    addBankerBox(g, -0.32, s1, 0, "AKTA 2024");
    addMesh(g, new THREE.BoxGeometry(0.32, 0.26, 0.42), new THREE.MeshStandardMaterial({ map: ETEX.paperReam }), 0.16, s1 + 0.13, 0);
    addMesh(g, new THREE.BoxGeometry(0.32, 0.26, 0.42), new THREE.MeshStandardMaterial({ map: ETEX.paperReam }), 0.54, s1 + 0.13, 0);
    addCarton(g, -0.5, s2, 0, 0.62, 0.38, 0.46, "MIKROTIK", "CRS326 ×2");
    addCarton(g, 0.18, s2, 0, 0.48, 0.36, 0.42, "MONITORY", "DELL 27\"", true);
    addEuroCrate(g, 0.7, s2, 0, false);
    addBankerBox(g, -0.65, s3, 0, "RODO 2022");
    addBankerBox(g, -0.24, s3, 0, "UMOWY 2025");
    addCarton(g, 0.45, s3, 0, 0.58, 0.34, 0.44, "KABLE UTP", "CAT6 305m");
    scene.add(g);
  }
  buildHeavyWarehouseRack(-30.9, 26.8);
  buildHeavyWarehouseRack(-28.4, 26.8);
  addSign("Regały magazynowe (nieb./pom.)", -29.65, 2.65, 26.8, 3.6, "#fbbf24");

  // Regał stalowy ocynkowany perforowany (5 półek)
  {
    const g = new THREE.Group(); g.position.set(-25.6, 0.02, 26.8);
    [-0.6, 0.6].forEach((px) => [-0.25, 0.25].forEach((pz) => addMesh(g, new THREE.BoxGeometry(0.036, 2.0, 0.036), EMAT.galvanized, px, 1.0, pz)));
    [0.14, 0.56, 0.98, 1.4, 1.82].forEach((sy) => addMesh(g, new THREE.BoxGeometry(1.22, 0.026, 0.52), EMAT.mdf, 0, sy, 0));
    addMesh(g, new THREE.BoxGeometry(0.42, 0.26, 0.26), EMAT.fireRed, -0.32, 0.69, 0); // skrzynka narzędziowa IT
    addCarton(g, 0.26, 0.57, 0, 0.38, 0.34, 0.38, "UTP 305m", "BOX CAT6");
    addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0x0284c7 }), -0.25, 1.08, 0); // bęben z kablem
    addBankerBox(g, 0.24, 0.99, 0, "IT ZAPAS");
    addCarton(g, 0, 1.41, 0, 0.65, 0.32, 0.36, "DELL 24\"", "ZAPASOWY", true);
    scene.add(g);
    addSign("Regał ocynkowany", -25.6, 2.45, 26.8, 1.9, "#fbbf24");
  }

  // Biały regał otwarty archiwalny z segregatorami
  {
    const g = new THREE.Group(); g.position.set(-23.4, 0.02, 26.8);
    [-0.53, 0.53].forEach((sx) => addMesh(g, new THREE.BoxGeometry(0.03, 1.99, 0.36), EMAT.ral9016, sx, 0.995, 0));
    addMesh(g, new THREE.BoxGeometry(1.09, 1.99, 0.02), MAT.whiteMatte, 0, 0.995, -0.17);
    for (let s = 0; s < 5; s++) {
      const sy = 0.06 + s * 0.385;
      addMesh(g, new THREE.BoxGeometry(1.06, 0.026, 0.35), EMAT.ral9016, 0, sy, 0);
      addRowBinders(g, -0.5, 0.5, sy + 0.013, 0.01);
    }
    scene.add(g);
    addSign("Regał archiwalny", -23.4, 2.45, 26.8, 1.85, "#38bdf8");
  }

  // Drewniana europaleta + stos kartonów
  {
    const g = new THREE.Group(); g.position.set(-20.4, 0.02, 27.6);
    for (let i = 0; i < 5; i++) addMesh(g, new THREE.BoxGeometry(1.2, 0.022, 0.14), EMAT.palletWood, 0, 0.132, -0.32 + i * 0.16);
    [-0.52, 0, 0.52].forEach((bx) => [-0.32, 0.32].forEach((bz) => addMesh(g, new THREE.BoxGeometry(0.14, 0.1, 0.14), EMAT.palletWood, bx, 0.072, bz)));
    [-0.32, 0.32].forEach((bz) => addMesh(g, new THREE.BoxGeometry(1.2, 0.022, 0.14), EMAT.palletWood, 0, 0.011, bz));
    addCarton(g, -0.26, 0.144, -0.05, 0.52, 0.42, 0.52, "DOSTAWA", "PC DELL ×4", true);
    addCarton(g, 0.28, 0.144, 0.04, 0.46, 0.36, 0.46, "PLOTER", "ROLKI A0");
    addCarton(g, -0.1, 0.564, 0, 0.5, 0.3, 0.44, "TONERY", "CANON/HP", false, 0.18);
    scene.add(g);
    addSign("Europaleta z dostawą", -20.4, 1.65, 27.6, 2.1, "#fbbf24");
  }

  // Niebieski wózek magazynowy platformowy
  {
    const g = new THREE.Group(); g.position.set(-18.2, 0.02, 31.2); g.rotation.y = -0.35;
    [-0.34, 0.34].forEach((cx) => [-0.22, 0.22].forEach((cz) => addCasterWheel(g, cx, cz, 0.055)));
    addMesh(g, new THREE.BoxGeometry(0.88, 0.045, 0.56), EMAT.rackBlue, 0, 0.135, 0);
    [-0.24, 0.24].forEach((hz) => addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 10), MAT.chrome, -0.4, 0.52, hz));
    addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.5, 10), MAT.chrome, -0.4, 0.9, 0, Math.PI / 2, 0, 0);
    addCarton(g, 0.1, 0.158, 0, 0.48, 0.36, 0.42, "KURIER", "INPOST / DPD");
    scene.add(g);
    addSign("Wózek platformowy", -18.2, 1.55, 31.2, 1.9, "#38bdf8");
  }

  // Front Strefy 8: bliski podgląd pudeł i pojemników
  {
    const g = new THREE.Group(); g.position.set(-25.8, 0.02, 32.6);
    addBankerBox(g, -3.2, 0, 0, "AKTA 2026", true);
    addEuroCrate(g, -2.0, 0, 0, true);
    addCarton(g, -0.6, 0, 0, 0.52, 0.38, 0.42, "UWAGA!", "SZKŁO / LCD", true);
    addCarton(g, -0.58, 0.38, 0, 0.38, 0.28, 0.34, "KABEL HDMI", "20 SZT", false, 0.15);
    addMesh(g, new THREE.BoxGeometry(0.32, 0.28, 0.44), new THREE.MeshStandardMaterial({ map: ETEX.paperReam }), 0.65, 0.14, 0);
    // Walizka narzędziowa IT
    addMesh(g, new THREE.BoxGeometry(0.46, 0.32, 0.16), EMAT.silverAlu, 1.8, 0.16, 0);
    addMesh(g, new THREE.BoxGeometry(0.14, 0.035, 0.04), MAT.darkMetal, 1.8, 0.34, 0);
    scene.add(g);
    addSign("Pudła archiwalne • Euro-box • Paczki • Papier A4 • Walizka IT", -26.5, 1.4, 32.6, 5.2, "#fbbf24");
  }

  // --------------------------------------------------------------------------
  // STREFA 9: 7 GATUNKÓW ROŚLIN BIUROWYCH + OZDOBY + ŚCIANA LAMELI
  // --------------------------------------------------------------------------
  addZonePad(0, 30.0, 29.0, 11.2, 0xc3cbd4, "9. RÓŻNE KWIATKI, ROŚLINY I OZDOBY BIUROWE");

  // Ściana dekoracyjna z lameli akustycznych (z = 25.0)
  const slatWall = addMesh(scene, new THREE.BoxGeometry(16, 3.2, 0.22), new THREE.MeshStandardMaterial({ map: ETEX.slatWall, roughness: 0.72 }), 0, 1.62, 25.2);
  addMesh(scene, new THREE.BoxGeometry(16.1, 0.12, 0.28), MAT.darkMetal, 0, 0.08, 25.2);

  // Zegar ścienny analogowy z ANIMOWANYMI wskazówkami!
  let clockHour = null, clockMin = null, clockSec = null;
  {
    const g = new THREE.Group(); g.position.set(0, 2.15, 25.38);
    addMesh(g, new THREE.CylinderGeometry(0.38, 0.38, 0.06, 28), MAT.darkMetal, 0, 0, 0, Math.PI / 2, 0, 0);
    addMesh(g, new THREE.CircleGeometry(0.34, 28), new THREE.MeshBasicMaterial({ map: ETEX.clockFace }), 0, 0, 0.034, 0, 0, 0, false);
    clockHour = new THREE.Group(); clockHour.position.set(0, 0, 0.042);
    addMesh(clockHour, new THREE.BoxGeometry(0.022, 0.17, 0.006), MAT.darkMetal, 0, 0.075, 0, 0, 0, 0, false);
    clockMin = new THREE.Group(); clockMin.position.set(0, 0, 0.048);
    addMesh(clockMin, new THREE.BoxGeometry(0.015, 0.24, 0.006), MAT.darkMetal, 0, 0.11, 0, 0, 0, 0, false);
    clockSec = new THREE.Group(); clockSec.position.set(0, 0, 0.054);
    addMesh(clockSec, new THREE.BoxGeometry(0.008, 0.27, 0.004), EMAT.fireRed, 0, 0.11, 0, 0, 0, 0, false);
    addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10), EMAT.brass, 0, 0, 0.052, Math.PI / 2, 0, 0, false);
    g.add(clockHour, clockMin, clockSec);
    scene.add(g);
  }

  // Oprawione certyfikaty ISO / KRI na ścianie
  [[-4.2, "ISO 9001", "Jakość Zarządzania"], [4.2, "KRI / KSC", "Bezpieczeństwo IT"]].forEach(([cx, t, l]) => {
    const g = new THREE.Group(); g.position.set(cx, 1.95, 25.35);
    addMesh(g, new THREE.BoxGeometry(0.68, 0.84, 0.04), EMAT.brass, 0, 0, 0);
    addMesh(g, new THREE.PlaneGeometry(0.58, 0.74), new THREE.MeshBasicMaterial({ map: ETEX.certificate(t, l) }), 0, 0, 0.024, 0, 0, 0, false);
    scene.add(g);
  });

  // Półka wisząca z książkami i opadającym bluszczem (pothos)
  {
    const g = new THREE.Group(); g.position.set(-2.1, 1.75, 25.48);
    addMesh(g, new THREE.BoxGeometry(1.5, 0.04, 0.26), MAT.oak, 0, 0, 0);
    [0x1e3a8a, 0x7f1d1d, 0x065f46, 0xd97706].forEach((c, i) => addMesh(g, new THREE.BoxGeometry(0.045, 0.24 - (i % 2) * 0.04, 0.17), new THREE.MeshStandardMaterial({ color: c }), -0.58 + i * 0.06, 0.13, 0));
    addMesh(g, new THREE.CylinderGeometry(0.08, 0.065, 0.14, 12), EMAT.ceramicWhite, 0.42, 0.09, 0);
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, side: THREE.DoubleSide, roughness: 0.6 });
    for (let v = 0; v < 5; v++) {
      for (let seg = 0; seg < 6; seg++) {
        addMesh(g, new THREE.PlaneGeometry(0.075, 0.095), vineMat, 0.36 + (v - 2) * 0.055 + Math.sin(seg * 0.9) * 0.03, 0.11 - seg * 0.11, 0.12 + seg * 0.015, 0.4, v * 0.5, 0.3);
      }
    }
    scene.add(g);
  }

  // --- 7 realistycznych gatunków roślin ---
  const swayPlants = [];

  // 1) Monstera deliciosa w betonowej donicy na drewnianym stojaku
  {
    const g = new THREE.Group(); g.position.set(-11.2, 0.02, 29.2);
    // Stojak krzyżakowy dębowy
    [-0.18, 0.18].forEach((lx) => addMesh(g, new THREE.BoxGeometry(0.04, 0.36, 0.04), MAT.oak, lx, 0.18, lx * 0.1));
    addMesh(g, new THREE.BoxGeometry(0.4, 0.035, 0.04), MAT.oak, 0, 0.16, 0);
    addMesh(g, new THREE.BoxGeometry(0.04, 0.035, 0.4), MAT.oak, 0, 0.16, 0);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.21, 0.38, 16), EMAT.concretePot, 0, 0.38, 0);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16), EMAT.soil, 0, 0.56, 0);
    const leafMat = new THREE.MeshStandardMaterial({ map: ETEX.monsteraLeaf, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.42 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.7 });
    const foliage = new THREE.Group(); foliage.position.set(0, 0.56, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const len = 0.55 + (i % 3) * 0.16;
      const s = new THREE.Group(); s.rotation.y = a; s.rotation.x = 0.35 + (i % 2) * 0.22;
      addMesh(s, new THREE.CylinderGeometry(0.01, 0.016, len, 6), stemMat, 0, len / 2, 0);
      addMesh(s, new THREE.PlaneGeometry(0.44, 0.48), leafMat, 0, len + 0.08, 0.04, -0.78, 0, 0);
      foliage.add(s);
    }
    g.add(foliage); swayPlants.push(foliage);
    scene.add(g);
    addSign("Monstera deliciosa", -11.2, 1.9, 29.2, 1.9, "#22c55e");
  }

  // 2) Sansewieria (Wężownica) w prostokątnej białej donicy
  {
    const g = new THREE.Group(); g.position.set(-8.2, 0.02, 29.2);
    addMesh(g, new THREE.BoxGeometry(0.84, 0.44, 0.32), EMAT.ceramicWhite, 0, 0.22, 0);
    addMesh(g, new THREE.BoxGeometry(0.76, 0.04, 0.25), EMAT.pebbles, 0, 0.43, 0);
    const bladeMat = new THREE.MeshStandardMaterial({ map: ETEX.snakeLeaf, side: THREE.DoubleSide, roughness: 0.45 });
    for (let i = 0; i < 14; i++) {
      const h = 0.52 + (i % 4) * 0.12;
      addMesh(g, new THREE.PlaneGeometry(0.085, h), bladeMat, -0.3 + (i % 7) * 0.1, 0.43 + h / 2, (i < 7 ? -0.05 : 0.05), (i % 2 - 0.5) * 0.14, (i * 0.4) % 0.6 - 0.3, (i % 3 - 1) * 0.08);
    }
    scene.add(g);
    addSign("Sansewieria (Wężownica)", -8.2, 1.75, 29.2, 2.0, "#22c55e");
  }

  // 3) Palma Areka / Kentia w wysokiej donicy antracytowej
  {
    const g = new THREE.Group(); g.position.set(-5.2, 0.02, 29.2);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.16, 0.68, 16), EMAT.ral7016, 0, 0.34, 0);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16), EMAT.soil, 0, 0.67, 0);
    const palmMat = new THREE.MeshStandardMaterial({ color: 0x15803d, side: THREE.DoubleSide, roughness: 0.52 });
    const crown = new THREE.Group(); crown.position.set(0, 0.68, 0);
    for (let f = 0; f < 9; f++) {
      const frond = new THREE.Group(); frond.rotation.y = (f / 9) * Math.PI * 2; frond.rotation.x = 0.32 + (f % 3) * 0.22;
      addMesh(frond, new THREE.CylinderGeometry(0.008, 0.014, 0.9, 6), palmMat, 0, 0.45, 0);
      for (let l = 0; l < 6; l++) {
        const ly = 0.35 + l * 0.095;
        addMesh(frond, new THREE.PlaneGeometry(0.24 - l * 0.02, 0.045), palmMat, 0.11, ly, 0, 0, 0.2, -0.3);
        addMesh(frond, new THREE.PlaneGeometry(0.24 - l * 0.02, 0.045), palmMat, -0.11, ly, 0, 0, -0.2, 0.3);
      }
      crown.add(frond);
    }
    g.add(crown); swayPlants.push(crown);
    scene.add(g);
    addSign("Palma Areka", -5.2, 2.05, 29.2, 1.65, "#22c55e");
  }

  // 4) Dracena / Juka na 2 zdrewniałych pniach w terakocie
  {
    const g = new THREE.Group(); g.position.set(-2.5, 0.02, 29.2);
    addMesh(g, new THREE.CylinderGeometry(0.23, 0.16, 0.4, 16), EMAT.terracotta, 0, 0.2, 0);
    addMesh(g, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), EMAT.soil, 0, 0.39, 0);
    const bark = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 });
    const lMat = new THREE.MeshStandardMaterial({ color: 0x166534, side: THREE.DoubleSide, roughness: 0.5 });
    [[0.04, 0.65, 0.03], [-0.06, 0.95, -0.04]].forEach(([tx, th, tz]) => {
      addMesh(g, new THREE.CylinderGeometry(0.032, 0.042, th, 10), bark, tx, 0.39 + th / 2, tz);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addMesh(g, new THREE.PlaneGeometry(0.065, 0.36), lMat, tx + Math.sin(a) * 0.12, 0.39 + th + 0.04, tz + Math.cos(a) * 0.12, 0.85, a, 0);
      }
    });
    scene.add(g);
    addSign("Dracena / Juka", -2.5, 2.0, 29.2, 1.75, "#22c55e");
  }

  // 5) Zamiokulkas w ceramicznej ryflowanej donicy
  {
    const g = new THREE.Group(); g.position.set(0.3, 0.02, 29.2);
    addMesh(g, new THREE.CylinderGeometry(0.2, 0.16, 0.34, 16), EMAT.ceramicSage, 0, 0.17, 0);
    addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16), EMAT.soil, 0, 0.33, 0);
    const zMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.28, metalness: 0.06 });
    for (let st = 0; st < 7; st++) {
      const a = (st / 7) * Math.PI * 2;
      const sg = new THREE.Group(); sg.position.set(0, 0.34, 0); sg.rotation.set(0.28, a, 0);
      addMesh(sg, new THREE.CylinderGeometry(0.008, 0.012, 0.56, 6), zMat, 0, 0.28, 0);
      for (let p = 0; p < 4; p++) {
        const py = 0.2 + p * 0.1;
        addMesh(sg, new THREE.SphereGeometry(0.042, 8, 6), zMat, 0.048, py, 0).scale.set(1.0, 0.25, 0.6);
        addMesh(sg, new THREE.SphereGeometry(0.042, 8, 6), zMat, -0.048, py, 0).scale.set(1.0, 0.25, 0.6);
      }
      g.add(sg);
    }
    scene.add(g);
    addSign("Zamiokulkas", 0.3, 1.65, 29.2, 1.55, "#22c55e");
  }

  // 6) Skrzydłokwiat z białymi kwiatami
  {
    const g = new THREE.Group(); g.position.set(2.9, 0.02, 29.2);
    addMesh(g, new THREE.CylinderGeometry(0.2, 0.14, 0.3, 14), EMAT.ceramicWhite, 0, 0.15, 0);
    addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.03, 14), EMAT.soil, 0, 0.29, 0);
    const lMat = new THREE.MeshStandardMaterial({ color: 0x15803d, side: THREE.DoubleSide, roughness: 0.45 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      addMesh(g, new THREE.PlaneGeometry(0.14, 0.34), lMat, Math.sin(a) * 0.14, 0.46, Math.cos(a) * 0.14, 0.68, a, 0);
    }
    [[-0.06, 0.68, 0.04], [0.08, 0.72, -0.03], [0.01, 0.76, 0.08]].forEach(([fx, fy, fz]) => {
      addMesh(g, new THREE.CylinderGeometry(0.006, 0.008, fy - 0.3, 6), lMat, fx, 0.3 + (fy - 0.3) / 2, fz);
      addMesh(g, new THREE.SphereGeometry(0.055, 8, 8), MAT.whiteMatte, fx, fy, fz, 0.4, 0, 0).scale.set(0.65, 1.35, 0.22);
    });
    scene.add(g);
    addSign("Skrzydłokwiat", 2.9, 1.65, 29.2, 1.6, "#22c55e");
  }

  // 7) Stolik z sukulentami, kaktusem, aloesem i ozdobami biurkowymi!
  {
    const h = addPedestal(7.6, 29.2, 3.6, 1.25, 0.78, "Sukulenty • Kaktus • Ozdoby Biurowe • Pachołek MZDW");
    // Kaktus + mały sukulent + aloes
    addMesh(scene, new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12), EMAT.terracotta, 6.2, h + 0.07, 29.2);
    addMesh(scene, new THREE.CylinderGeometry(0.045, 0.042, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0x166534 }), 6.2, h + 0.24, 29.2);
    addMesh(scene, new THREE.CylinderGeometry(0.025, 0.022, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0x166534 }), 6.26, h + 0.27, 29.2, 0, 0, -0.55);

    addMesh(scene, new THREE.CylinderGeometry(0.09, 0.075, 0.1, 12), EMAT.ceramicWhite, 6.7, h + 0.05, 29.2);
    for (let r = 0; r < 6; r++) addMesh(scene, new THREE.ConeGeometry(0.025, 0.15, 6), new THREE.MeshStandardMaterial({ color: 0x14b8a6 }), 6.7 + Math.sin(r) * 0.03, h + 0.15, 29.2 + Math.cos(r) * 0.03, 0.4, r, 0);

    // Globus biurkowy na mosiężnej osi
    addMesh(scene, new THREE.CylinderGeometry(0.08, 0.09, 0.024, 14), EMAT.brass, 7.35, h + 0.012, 29.2);
    addMesh(scene, new THREE.TorusGeometry(0.145, 0.008, 8, 22, Math.PI * 1.15), EMAT.brass, 7.35, h + 0.18, 29.2, 0, 0, -0.8);
    addMesh(scene, new THREE.SphereGeometry(0.125, 16, 14), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }), 7.35, h + 0.18, 29.2);

    // Szklana statuetka / nagroda
    addMesh(scene, new THREE.BoxGeometry(0.12, 0.04, 0.08), MAT.darkMetal, 7.9, h + 0.02, 29.2);
    addMesh(scene, new THREE.BoxGeometry(0.09, 0.24, 0.025), new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65, roughness: 0.08 }), 7.9, h + 0.16, 29.2);

    // Przybornik z długopisami & żółte karteczki Post-it
    addMesh(scene, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10), MAT.darkMetal, 8.38, h + 0.05, 29.2);
    [0xef4444, 0x3b82f6, 0xeab308].forEach((c, i) => addMesh(scene, new THREE.CylinderGeometry(0.005, 0.005, 0.15, 6), new THREE.MeshBasicMaterial({ color: c }), 8.36 + i * 0.02, h + 0.11, 29.2, 0.15, i, 0.1, false));
    addMesh(scene, new THREE.BoxGeometry(0.09, 0.024, 0.09), new THREE.MeshStandardMaterial({ color: 0xfde047 }), 8.58, h + 0.012, 29.2);

    // Mini pachołek drogowy MZDW!
    addMesh(scene, new THREE.BoxGeometry(0.16, 0.02, 0.16), EMAT.rackOrange, 8.98, h + 0.01, 29.2);
    addMesh(scene, new THREE.ConeGeometry(0.06, 0.24, 12), EMAT.rackOrange, 8.98, h + 0.14, 29.2);
    addMesh(scene, new THREE.CylinderGeometry(0.028, 0.038, 0.06, 12), MAT.whiteMatte, 8.98, h + 0.15, 29.2);
  }

  // Wieszak stojący na kurtki + stojak na parasole
  {
    const g = new THREE.Group(); g.position.set(11.3, 0.02, 29.2);
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.26, 0.035, 18), MAT.darkMetal, 0, 0.018, 0);
    addMesh(g, new THREE.CylinderGeometry(0.028, 0.032, 1.72, 12), MAT.darkMetal, 0, 0.88, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(g, new THREE.BoxGeometry(0.02, 0.18, 0.02), MAT.darkMetal, Math.sin(a) * 0.09, 1.66 - (i % 2) * 0.16, Math.cos(a) * 0.09, 0.65, a, 0);
      addMesh(g, new THREE.SphereGeometry(0.024, 8, 8), MAT.oak, Math.sin(a) * 0.14, 1.72 - (i % 2) * 0.16, Math.cos(a) * 0.14);
    }
    scene.add(g);

    // Stojak na parasole + 2 parasole
    const um = new THREE.Group(); um.position.set(12.2, 0.02, 29.2);
    addMesh(um, new THREE.CylinderGeometry(0.14, 0.13, 0.48, 16), EMAT.galvanized, 0, 0.24, 0);
    addMesh(um, new THREE.CylinderGeometry(0.022, 0.012, 0.68, 8), new THREE.MeshStandardMaterial({ color: 0x1e3a8a }), -0.04, 0.45, 0.02, 0.1, 0, 0.12);
    addMesh(um, new THREE.CylinderGeometry(0.022, 0.012, 0.72, 8), EMAT.fireRed, 0.05, 0.48, -0.02, -0.08, 0, -0.14);
    scene.add(um);
    addSign("Wieszak & Parasole", 11.75, 2.2, 29.2, 1.9, "#fbbf24");
  }

  // --------------------------------------------------------------------------
  // STREFA 10: STREFA SOCJALNA, BHP, FLIPCHART, TV KONF. I LOUNGE
  // --------------------------------------------------------------------------
  addZonePad(26.25, 30.0, 19.5, 11.2, 0xbfc8d4, "10. STREFA SOCJALNA, BHP, TV I LOUNGE");

  // 1) Dystrybutor wody z niebieską butlą 19L
  {
    const g = new THREE.Group(); g.position.set(18.6, 0.02, 27.6);
    addMesh(g, new THREE.BoxGeometry(0.34, 0.98, 0.36), EMAT.ral9016, 0, 0.49, 0);
    addMesh(g, new THREE.BoxGeometry(0.28, 0.2, 0.16), MAT.plasticDark, 0, 0.74, 0.11);
    addMesh(g, new THREE.BoxGeometry(0.03, 0.04, 0.04), EMAT.fireRed, -0.06, 0.78, 0.17);
    addMesh(g, new THREE.BoxGeometry(0.03, 0.04, 0.04), new THREE.MeshStandardMaterial({ color: 0x0284c7 }), 0.06, 0.78, 0.17);
    // Butla 19L półprzezroczysta niebieska
    addMesh(g, new THREE.CylinderGeometry(0.135, 0.135, 0.36, 18), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.56, roughness: 0.12 }), 0, 1.2, 0);
    addMesh(g, new THREE.CylinderGeometry(0.11, 0.135, 0.08, 18), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.62, roughness: 0.12 }), 0, 1.0, 0);
    // Tuba na kubki
    addMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.34, 12), EMAT.ceramicWhite, 0.21, 0.74, 0);
    scene.add(g);
    addSign("Dystrybutor 19L", 18.6, 1.85, 27.6, 1.65, "#38bdf8");
  }

  // 2) Ekspres ciśnieniowy na komodzie kawowej + lodówka podblatowa + mikrofalówka
  {
    const g = new THREE.Group(); g.position.set(21.4, 0.02, 27.6);
    // Szafka kuchenna (szer. 1.7m)
    addMesh(g, new THREE.BoxGeometry(1.75, 0.86, 0.6), EMAT.ral9016, 0, 0.43, 0);
    addMesh(g, new THREE.BoxGeometry(1.8, 0.045, 0.64), MAT.oak, 0, 0.88, 0);
    // Lodówka podblatowa po prawej
    addMesh(g, new THREE.BoxGeometry(0.56, 0.82, 0.56), EMAT.silverAlu, 0.54, 0.41, 0.03);
    addMesh(g, new THREE.BoxGeometry(0.02, 0.22, 0.03), MAT.chrome, 0.3, 0.62, 0.325);
    // Ekspres ciśnieniowy z pojemnikiem na ziarna (bean hopper)
    addMesh(g, new THREE.BoxGeometry(0.32, 0.42, 0.42), MAT.plasticDark, -0.45, 1.11, -0.02);
    addMesh(g, new THREE.BoxGeometry(0.28, 0.05, 0.16), MAT.steel, -0.45, 0.93, 0.22); // tacka ociekowa
    addMesh(g, new THREE.BoxGeometry(0.08, 0.08, 0.06), MAT.chrome, -0.45, 1.12, 0.19); // podwójna wylewka
    addMesh(g, new THREE.CylinderGeometry(0.085, 0.075, 0.12, 14), new THREE.MeshPhysicalMaterial({ color: 0x78350f, transparent: true, opacity: 0.72 }), -0.45, 1.38, -0.06); // hopper kawy!
    addMesh(g, new THREE.CylinderGeometry(0.035, 0.028, 0.07, 10), MAT.whiteMatte, -0.48, 0.99, 0.2);
    addMesh(g, new THREE.CylinderGeometry(0.035, 0.028, 0.07, 10), MAT.whiteMatte, -0.41, 0.99, 0.2);
    // Mikrofalówka Jacka + zielony pojemnik meal-prep
    addMesh(g, new THREE.BoxGeometry(0.5, 0.3, 0.38), EMAT.ral9016, 0.38, 1.05, -0.04);
    addMesh(g, new THREE.BoxGeometry(0.32, 0.21, 0.015), MAT.plasticDark, 0.32, 1.06, 0.156);
    addMesh(g, new THREE.BoxGeometry(0.09, 0.03, 0.015), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.56, 1.13, 0.158, 0, 0, 0, false);
    addMesh(g, new THREE.BoxGeometry(0.18, 0.07, 0.14), new THREE.MeshStandardMaterial({ color: 0x10b981 }), 0.04, 0.94, 0.12);
    scene.add(g);
    addSign("Kuchnia: Ekspres • Mikrofalówka • Lodówka", 21.4, 1.95, 27.6, 3.1, "#fbbf24");
  }

  // 3) Potrójny zestaw koszy do segregacji śmieci (Niebieski / Żółty / Czarny)
  {
    const g = new THREE.Group(); g.position.set(24.6, 0.02, 27.6);
    [
      { x: -0.36, col: 0x1d4ed8, lbl: ["PAPIER", "GAZETY / A4", "#1d4ed8"] },
      { x: 0.0, col: 0xeab308, lbl: ["PLASTIK", "I METALE", "#eab308"] },
      { x: 0.36, col: 0x18181b, lbl: ["ZMIESZANE", "RESZTKOWE", "#18181b"] }
    ].forEach((b) => {
      addMesh(g, new THREE.BoxGeometry(0.32, 0.66, 0.36), EMAT.ral7035, b.x, 0.33, 0);
      addMesh(g, new THREE.BoxGeometry(0.34, 0.09, 0.38), new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.45 }), b.x, 0.7, 0);
      addMesh(g, new THREE.BoxGeometry(0.22, 0.03, 0.1), MAT.plasticDark, b.x, 0.75, 0.04);
      addMesh(g, new THREE.PlaneGeometry(0.26, 0.18), new THREE.MeshBasicMaterial({ map: ETEX.binLabel(...b.lbl) }), b.x, 0.46, 0.184, 0, 0, 0, false);
    });
    scene.add(g);
    addSign("Segregacja (3 frakcje)", 24.6, 1.55, 27.6, 2.0, "#22c55e");
  }

  // 4) Flipchart / tablica magnetyczna na kółkach
  {
    const g = new THREE.Group(); g.position.set(27.6, 0.02, 27.4);
    [-0.58, 0.58].forEach((lx) => {
      addMesh(g, new THREE.BoxGeometry(0.04, 0.04, 0.58), MAT.darkMetal, lx, 0.08, 0);
      [-0.24, 0.24].forEach((cz) => addCasterWheel(g, lx, cz, 0.03));
      addMesh(g, new THREE.BoxGeometry(0.038, 1.72, 0.038), EMAT.silverAlu, lx, 0.96, 0);
    });
    addMesh(g, new THREE.BoxGeometry(1.26, 0.88, 0.04), EMAT.silverAlu, 0, 1.38, 0);
    addMesh(g, new THREE.PlaneGeometry(1.18, 0.8), new THREE.MeshBasicMaterial({ map: ETEX.whiteboard }), 0, 1.38, 0.024, 0, 0, 0, false);
    addMesh(g, new THREE.BoxGeometry(0.84, 0.025, 0.08), EMAT.silverAlu, 0, 0.92, 0.06);
    [0xef4444, 0x2563eb, 0x16a34a].forEach((c, i) => addMesh(g, new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), new THREE.MeshBasicMaterial({ color: c }), -0.18 + i * 0.14, 0.94, 0.07, 0, 0, Math.PI / 2, false));
    scene.add(g);
    addSign("Tablica magnetyczna", 27.6, 2.35, 27.4, 2.0, "#38bdf8");
  }

  // 5) Mobilny TV 65" na wózku do wideokonferencji + kamera + soundbar
  {
    const g = new THREE.Group(); g.position.set(30.8, 0.02, 27.4);
    [-0.44, 0.44].forEach((lx) => {
      addMesh(g, new THREE.BoxGeometry(0.05, 0.05, 0.68), MAT.darkMetal, lx, 0.09, 0);
      [-0.28, 0.28].forEach((cz) => addCasterWheel(g, lx, cz, 0.032));
      addMesh(g, new THREE.CylinderGeometry(0.024, 0.024, 1.48, 10), MAT.darkMetal, lx * 0.55, 0.84, 0);
    });
    addMesh(g, new THREE.BoxGeometry(0.76, 0.026, 0.3), MAT.darkMetal, 0, 0.72, 0.12);
    addMesh(g, new THREE.BoxGeometry(1.52, 0.88, 0.045), MAT.plasticDark, 0, 1.56, 0.03);
    addMesh(g, new THREE.PlaneGeometry(1.44, 0.81), new THREE.MeshBasicMaterial({ map: ETEX.tvCall }), 0, 1.56, 0.057, 0, 0, 0, false);
    // Soundbar + kamera Teams nad TV
    addMesh(g, new THREE.BoxGeometry(0.66, 0.07, 0.08), MAT.darkMetal, 0, 1.07, 0.07);
    addMesh(g, new THREE.BoxGeometry(0.18, 0.05, 0.06), MAT.darkMetal, 0, 2.03, 0.05);
    addMesh(g, new THREE.CylinderGeometry(0.015, 0.015, 0.02, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 2.03, 0.084, Math.PI / 2, 0, 0, false);
    scene.add(g);
    addSign("TV 65\" Wideokonferencje", 30.8, 2.55, 27.4, 2.3, "#38bdf8");
  }

  // 6) BHP: Gaśnica proszkowa ABC 6 kg + Gaśnica CO₂ 5 kg z lejkiem
  {
    const g = new THREE.Group(); g.position.set(33.8, 0.02, 27.6);
    addMesh(g, new THREE.BoxGeometry(0.9, 0.03, 0.36), EMAT.fireRed, 0, 0.015, 0);
    // ABC 6kg
    addMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.44, 16), EMAT.fireRed, -0.22, 0.25, 0);
    addMesh(g, new THREE.SphereGeometry(0.08, 14, 10), EMAT.fireRed, -0.22, 0.47, 0);
    addMesh(g, new THREE.BoxGeometry(0.09, 0.04, 0.03), MAT.darkMetal, -0.2, 0.56, 0);
    addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), MAT.rubber, -0.14, 0.36, 0.06, 0, 0, -0.15);
    // CO2 5kg (wyższa, z charakterystycznym lejkiem/dyszą!)
    addMesh(g, new THREE.CylinderGeometry(0.075, 0.075, 0.62, 16), EMAT.fireRed, 0.22, 0.34, 0);
    addMesh(g, new THREE.SphereGeometry(0.075, 14, 10), EMAT.fireRed, 0.22, 0.65, 0);
    addMesh(g, new THREE.BoxGeometry(0.08, 0.05, 0.03), EMAT.brass, 0.22, 0.74, 0);
    addMesh(g, new THREE.ConeGeometry(0.048, 0.19, 12), MAT.rubber, 0.34, 0.56, 0.06, 0, 0, 0.38);
    // Słupek z tabliczką GAŚNICA
    addMesh(g, new THREE.BoxGeometry(0.04, 1.38, 0.04), EMAT.fireRed, 0, 0.7, -0.12);
    addMesh(g, new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: ETEX.fireSign }), 0, 1.36, -0.095, 0, 0, 0, false);
    scene.add(g);
    addSign("Gaśnice ABC 6kg & CO₂ 5kg", 33.8, 1.95, 27.6, 2.3, "#ef4444");
  }

  // 7) Oczyszczacz powietrza + Stolik kawowy i 2 fotele klubowe lounge
  {
    const ap = new THREE.Group(); ap.position.set(18.8, 0.02, 32.0);
    addMesh(ap, new THREE.CylinderGeometry(0.16, 0.18, 0.68, 20), EMAT.ral9016, 0, 0.34, 0);
    addMesh(ap, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), MAT.darkMetal, 0, 0.685, 0);
    addMesh(ap, new THREE.TorusGeometry(0.12, 0.008, 8, 24), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0, 0.692, 0, Math.PI / 2, 0, 0, false);
    scene.add(ap);
    addSign("Oczyszczacz powietrza", 18.8, 1.4, 32.0, 1.85, "#22c55e");

    // Stolik kawowy + 2 fotele klubowe
    const lg = new THREE.Group(); lg.position.set(24.6, 0.02, 32.0);
    addMesh(lg, new THREE.CylinderGeometry(0.46, 0.46, 0.036, 24), MAT.oak, 0, 0.44, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      addMesh(lg, new THREE.CylinderGeometry(0.02, 0.014, 0.46, 8), MAT.darkMetal, Math.sin(a) * 0.24, 0.22, Math.cos(a) * 0.24, Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18);
    }
    [[-1.08, EMAT.accentTeal, Math.PI / 2 - 0.25], [1.08, EMAT.accentMustard, -Math.PI / 2 + 0.25]].forEach(([fx, fmat, ry]) => {
      const ch = new THREE.Group(); ch.position.set(fx, 0, 0.05); ch.rotation.y = ry;
      addMesh(ch, new THREE.BoxGeometry(0.68, 0.16, 0.64), fmat, 0, 0.36, 0);
      addMesh(ch, new THREE.BoxGeometry(0.68, 0.42, 0.14), fmat, 0, 0.6, -0.25, -0.14, 0, 0);
      [-0.31, 0.31].forEach((ax) => addMesh(ch, new THREE.BoxGeometry(0.11, 0.22, 0.56), fmat, ax, 0.5, 0.02));
      [-0.25, 0.25].forEach((lx) => [-0.22, 0.22].forEach((lz) => addMesh(ch, new THREE.CylinderGeometry(0.02, 0.014, 0.28, 8), MAT.oak, lx, 0.14, lz)));
      lg.add(ch);
    });
    scene.add(lg);
    addSign("Strefa Lounge (Fotele + Stolik)", 24.6, 1.55, 32.0, 2.6, "#fbbf24");
  }

  // --------------------------------------------------------------------------
  // PRESETY KAMER DLA STREF 6–10 + ANIMACJE
  // --------------------------------------------------------------------------
  registerPreset("storage_furn", { pos: [-27.0, 2.4, 11.4], yaw: 0, pitch: -0.16, zone: "Strefa 6 • Kontenerki na Kółkach, Duże Szafy i Komody", info: "4 mobilne kontenerki (w tym caddy z poduszką i pod biurkiem), szafa RODO, witryna, BHP, szufladowiec, szafa mapowa A0 i 4 komody." });
  registerPreset("laptops_printers", { pos: [30.5, 2.2, 8.8], yaw: 0, pitch: -0.22, zone: "Strefa 7 • Laptopy (6 modeli) & Drukarki / Skaner / Niszczarka", info: "ThinkPad, Ultrabook, pancerny GIS Toughbook, 2-w-1 z dockiem, laptop SSH, Ricoh z Finisherem, EcoTank, Zebra ZD420, skaner LED i niszczarka." });
  registerPreset("warehouse", { pos: [-25.2, 2.9, 36.8], yaw: 0, pitch: -0.18, zone: "Strefa 8 • Regały Magazynowe, Pudła, Europaleta i Wózek", info: "Regały niebiesko-pomarańczowe i ocynkowany, regał archiwalny, europaleta, wózek platformowy, kartony kurierskie, Euro-box i pudła RODO." });
  registerPreset("plants_decor", { pos: [0, 2.3, 35.8], yaw: 0, pitch: -0.14, zone: "Strefa 9 • 7 Gatunków Roślin & Ozdoby Biurowe", info: "Monstera, sansewieria, palma areka, dracena, zamiokulkas, skrzydłokwiat, sukulenty, zegar analogowy, certyfikaty, ściana lameli i pachołek MZDW." });
  registerPreset("social_bhp", { pos: [26.2, 2.4, 37.0], yaw: 0, pitch: -0.16, zone: "Strefa 10 • Strefa Socjalna, BHP, TV i Lounge", info: "Dystrybutor wody 19L, ekspres z ziarnami, mikrofalówka, kosze do segregacji, tablica, TV 65\" wideokonf., gaśnice ABC/CO₂ i fotele klubowe." });

  document.querySelectorAll("[data-extra-cam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.extraCam;
      S.applyPreset(name);
      document.querySelectorAll("[data-cam], [data-extra-cam]").forEach((b) => {
        b.classList.toggle("active", (b.dataset.cam || b.dataset.extraCam) === name);
      });
    });
  });
  document.querySelectorAll("[data-cam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-extra-cam]").forEach((b) => b.classList.remove("active"));
    });
  });

  registerAnim((t) => {
    // Ruchoma listwa skanera A4
    if (scannerBar) scannerBar.position.z = Math.sin(t * 2.4) * 0.14;
    // Delikatny ruch wskazówek analogowego zegara ściennego (przyspieszony lekko dla podglądu)
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() * 0.001;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    if (clockSec) clockSec.rotation.z = -(sec / 60) * Math.PI * 2;
    if (clockMin) clockMin.rotation.z = -(min / 60) * Math.PI * 2;
    if (clockHour) clockHour.rotation.z = -(hr / 12) * Math.PI * 2;
    // Lekki podmuch na liściach Monstery i Palmy
    swayPlants.forEach((p, idx) => {
      p.rotation.z = Math.sin(t * 1.1 + idx * 1.7) * 0.025;
      p.rotation.x = Math.cos(t * 0.8 + idx) * 0.018;
    });
  });
})();
