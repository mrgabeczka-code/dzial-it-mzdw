// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) — BIBLIOTEKA MODELI 3D V2
// Zawiera:
//   • Proceduralne tekstury Canvas (100% offline, zero CORS): ekrany IT/GIS/SSH,
//     kartony, segregatory, zegar, tablica, TV call, etykiety koszy, Monstera,
//     sansewieria, certyfikaty oraz 6 obrazów inwestycji drogowych MZDW (mzdw.pl)
//   • Gładkie anatomiczne postacie V2 (LatheGeometry, CapsuleGeometry, dłonie
//     z kciukiem, mrugające powieki z blikiem, spódnice, okulary, fryzury Tube)
//   • Realistyczne meble, kontenerki, szafy, komody, laptopy, drukarki, regały,
//     pudła, rośliny (7 gatunków), ozdoby oraz wyposażenie socjalne i BHP —
//     każdy builder zwraca { group, anim } do pełnej interakcji z animacją!
// ============================================================================

window.WorldAssets = (function () {
  let _tex = null;
  let _mat = null;
  let _geo = null;
  const _cMatCache = {};
  function getColorMat(color, side = THREE.FrontSide) {
    const k = `${color}|${side}`;
    if (_cMatCache[k]) return _cMatCache[k];
    const m = new THREE.MeshLambertMaterial({ color, side });
    _cMatCache[k] = m;
    return m;
  }

  function makeCanvasTex(w, h, drawFn, rx = 1, ry = 1) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    if (rx > 1 || ry > 1) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
    }
    t.anisotropy = 1;
    return t;
  }

  function addM(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }

  function initShared() {
    if (_mat) return { MAT: _mat, TEX: _tex, GEO: _geo };

    // Uwaga: brak scene.environment w głównym budynku → metalness ograniczony do <=0.42
    // i lekki Phong dla chromu/szkła, żeby metale nie były ciemne!
    const MAT = {
      oak: new THREE.MeshLambertMaterial({
        color: 0xffffff}),
      walnut: new THREE.MeshLambertMaterial({
        color: 0xffffff}),
      ral7035: new THREE.MeshLambertMaterial({ color: 0xd0d5d8}),
      ral7016: new THREE.MeshLambertMaterial({ color: 0x383e46}),
      ral9016: new THREE.MeshLambertMaterial({ color: 0xf1f3f4}),
      whiteMatte: new THREE.MeshLambertMaterial({ color: 0xf1f5f9}),
      plasticDark: new THREE.MeshLambertMaterial({ color: 0x1e2430}),
      plasticMid: new THREE.MeshLambertMaterial({ color: 0x64748b}),
      darkMetal: new THREE.MeshLambertMaterial({ color: 0x263041}),
      steel: new THREE.MeshPhongMaterial({ color: 0xaab4c0, shininess: 65, specular: 0xdbeafe }),
      chrome: new THREE.MeshPhongMaterial({ color: 0xe2e8f0, shininess: 110, specular: 0xffffff }),
      brass: new THREE.MeshPhongMaterial({ color: 0xd4af37, shininess: 95, specular: 0xfef08a }),
      rubber: new THREE.MeshLambertMaterial({ color: 0x14171d}),
      glassClear: new THREE.MeshPhongMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, shininess: 120, depthWrite: false }),
      glassWater: new THREE.MeshPhongMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.52, shininess: 110, depthWrite: false }),
      rackBlue: new THREE.MeshLambertMaterial({ color: 0x1d4ed8}),
      rackOrange: new THREE.MeshLambertMaterial({ color: 0xea580c}),
      galvanized: new THREE.MeshPhongMaterial({ color: 0xadb8c4, shininess: 48 }),
      mdf: new THREE.MeshLambertMaterial({ color: 0xc29b6e}),
      cardboard: new THREE.MeshLambertMaterial({ color: 0xb98d5e}),
      palletWood: new THREE.MeshLambertMaterial({ color: 0xa67c52}),
      terracotta: new THREE.MeshLambertMaterial({ color: 0xb4532a}),
      concretePot: new THREE.MeshLambertMaterial({ color: 0x94a3b8}),
      ceramicWhite: new THREE.MeshLambertMaterial({ color: 0xf5f5f4}),
      ceramicSage: new THREE.MeshLambertMaterial({ color: 0x6b8e78}),
      soil: new THREE.MeshLambertMaterial({ color: 0x3b281c}),
      pebbles: new THREE.MeshLambertMaterial({ color: 0xd6d3d1}),
      fireRed: new THREE.MeshPhongMaterial({ color: 0xdc2626, shininess: 72 }),
      euroBlue: new THREE.MeshLambertMaterial({ color: 0x1e40af}),
      euroGray: new THREE.MeshLambertMaterial({ color: 0x64748b}),
      silverAlu: new THREE.MeshPhongMaterial({ color: 0xd1d5db, shininess: 70 }),
      yellowRugged: new THREE.MeshLambertMaterial({ color: 0xeab308}),
      meshFabric: new THREE.MeshLambertMaterial({ color: 0x2a323e}),
      cushionGray: new THREE.MeshLambertMaterial({ color: 0x475569}),
      leatherBlack: new THREE.MeshLambertMaterial({ color: 0x1b1f26}),
      accentTeal: new THREE.MeshLambertMaterial({ color: 0x0f766e}),
      accentMustard: new THREE.MeshLambertMaterial({ color: 0xca8a04})
    };

    const TEX = {
      oak: makeCanvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = "#c89f72"; ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          const tn = Math.sin(y * 0.2) * 10 + (Math.random() - 0.5) * 8;
          ctx.fillStyle = `rgb(${198 + tn},${154 + tn * 0.8},${106 + tn * 0.6})`;
          ctx.fillRect(0, y, w, 2);
        }
      }),
      walnut: makeCanvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = "#61402c"; ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          const tn = Math.sin(y * 0.25) * 9 + (Math.random() - 0.5) * 7;
          ctx.fillStyle = `rgb(${98 + tn},${64 + tn * 0.7},${44 + tn * 0.5})`;
          ctx.fillRect(0, y, w, 2);
        }
      }),
      rackFront: makeCanvasTex(256, 512, (ctx, w, h) => {
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
        for (let u = 0; u < 20; u++) {
          const y = 16 + u * 24;
          ctx.fillStyle = u % 5 === 0 ? "#1e293b" : "#111827";
          ctx.fillRect(14, y, w - 28, 20);
          ctx.strokeStyle = "#334155"; ctx.strokeRect(14, y, w - 28, 20);
          if (u === 2 || u === 7) {
            for (let p = 0; p < 16; p++) {
              ctx.fillStyle = "#020617"; ctx.fillRect(26 + p * 12, y + 4, 9, 11);
              ctx.fillStyle = p % 3 === 0 ? "#10b981" : "#f59e0b"; ctx.fillRect(26 + p * 12, y + 16, 4, 2);
            }
          } else {
            for (let d = 0; d < 6; d++) {
              ctx.fillStyle = "#1f2937"; ctx.fillRect(24 + d * 30, y + 3, 26, 14);
              ctx.fillStyle = d % 2 === 0 ? "#22c55e" : "#38bdf8"; ctx.fillRect(26 + d * 30, y + 5, 4, 4);
            }
          }
        }
      }),
      keyboard: makeCanvasTex(512, 192, (ctx, w, h) => {
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, h);
        const drawKey = (x, y, kw, kh, lbl, fill = "#334155") => {
          ctx.fillStyle = fill; ctx.fillRect(x, y, kw, kh);
          ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; ctx.strokeRect(x, y, kw, kh);
          if (lbl) {
            ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px Segoe UI";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(lbl, x + kw / 2, y + kh / 2);
          }
        };
        drawKey(12, 12, 30, 22, "ESC", "#dc2626");
        for (let i = 0; i < 12; i++) drawKey(56 + i * 28, 12, 24, 22, `F${i + 1}`);
        ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"].forEach((r, ri) => {
          const ox = 12 + ri * 14;
          for (let ci = 0; ci < r.length; ci++) drawKey(ox + ci * 29, 44 + ri * 28, 25, 24, r[ci]);
        });
        drawKey(12, 156, 42, 24, "Ctrl"); drawKey(58, 156, 36, 24, "Win"); drawKey(98, 156, 36, 24, "Alt");
        drawKey(138, 156, 158, 24, "SPACE"); drawKey(300, 156, 36, 24, "Alt"); drawKey(340, 156, 42, 24, "Ctrl");
        for (let ry = 0; ry < 4; ry++) for (let cx = 0; cx < 3; cx++) drawKey(408 + cx * 30, 44 + ry * 28, 26, 24, `${(ry * 3 + cx + 1) % 10}`);
        drawKey(408, 156, 56, 24, "0"); drawKey(468, 156, 26, 24, ".");
        ctx.fillStyle = "#22c55e";
        ctx.beginPath(); ctx.arc(430, 22, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(452, 22, 4, 0, Math.PI * 2); ctx.fill();
      }),
      pcMesh: makeCanvasTex(128, 256, (ctx, w, h) => {
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(10, 12, w - 20, 44);
        ctx.fillStyle = "#38bdf8"; ctx.fillRect(18, 24, 34, 6);
        ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(96, 27, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#334155";
        for (let y = 72; y < h - 20; y += 9) ctx.fillRect(16, y, w - 32, 4);
      }),
      screenZabbix: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = "#38bdf8"; ctx.font = "bold 13px Segoe UI"; ctx.fillText("ZABBIX • CENTRALA MZDW", 10, 18);
        [["PROXMOX", "ONLINE", "#10b981"], ["MIKROTIK", "12ms OK", "#38bdf8"], ["UPS APC", "98%", "#22c55e"]].forEach(([t, v, c], i) => {
          const x = 10 + i * 124;
          ctx.fillStyle = "#131e33"; ctx.fillRect(x, 38, 114, 48);
          ctx.fillStyle = c; ctx.fillRect(x, 38, 114, 4);
          ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px Segoe UI"; ctx.fillText(t, x + 8, 56);
          ctx.fillStyle = "#f8fafc"; ctx.font = "bold 14px Consolas"; ctx.fillText(v, x + 8, 76);
        });
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3; ctx.beginPath();
        for (let px = 0; px < 352; px += 12) {
          const py = 165 + Math.sin(px * 0.04) * 28;
          if (px === 0) ctx.moveTo(16 + px, py); else ctx.lineTo(16 + px, py);
        }
        ctx.stroke();
      }),
      screenExcel: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#166534"; ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px Segoe UI"; ctx.fillText("MZDW_Budzet_2026.xlsx", 10, 18);
        for (let y = 44; y < h; y += 22) { ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        for (let x = 0; x < w; x += 76) { ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, h); ctx.stroke(); }
        ctx.fillStyle = "#dcfce7"; ctx.fillRect(228, 66, 76, 22);
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 11px Consolas";
        ctx.fillText("DW 747", 8, 81); ctx.fillText("DW 627", 8, 103); ctx.fillText("DW 634", 8, 125);
        ctx.fillStyle = "#166534"; ctx.fillText("OK", 238, 81);
      }),
      screenAD: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 0, w, 24);
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px Segoe UI"; ctx.fillText("Active Directory — mzdw.local", 8, 16);
        ctx.fillStyle = "#fff"; ctx.fillRect(8, 32, 112, 198); ctx.fillRect(128, 32, 248, 198);
        ctx.fillStyle = "#fee2e2"; ctx.fillRect(134, 42, 236, 22);
        ctx.fillStyle = "#b91c1c"; ctx.font = "bold 11px Consolas"; ctx.fillText("Konto zablokowane (LOCKED)", 140, 57);
      }),
      gisScreen: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#365314"; ctx.fillRect(8, 28, 270, 204);
        ctx.strokeStyle = "#0ea5e9"; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(30, 228); ctx.quadraticCurveTo(140, 140, 260, 42); ctx.stroke();
        ctx.strokeStyle = "#facc15"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(10, 106); ctx.lineTo(276, 170); ctx.stroke();
        ctx.fillStyle = "#facc15"; ctx.font = "bold 12px Consolas"; ctx.fillText("GIS TEREN • DW 747", 10, 18);
        ctx.fillStyle = "#22c55e"; ctx.fillText("GPS OK", 290, 62); ctx.fillText("IP65", 290, 88);
      }),
      sshScreen: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#020617"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, 24);
        ctx.fillStyle = "#38bdf8"; ctx.font = "bold 11px Consolas"; ctx.fillText("MikroTik CRS326 — COM3", 8, 16);
        ctx.fillStyle = "#4ade80"; ctx.font = "11px Consolas";
        ["> /interface vlan print", "VLAN10_BIURO   OK", "VLAN20_FINANSE OK", "VLAN30_MGMT    OK", "> ping 10.10.0.1 -> 0ms"].forEach((s, i) => ctx.fillText(s, 10, 52 + i * 24));
      }),
      blueprintA0: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 4; ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.strokeStyle = "rgba(30,58,138,0.16)"; ctx.lineWidth = 1;
        for (let x = 16; x < w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, h - 8); ctx.stroke(); }
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(28, 165); ctx.lineTo(356, 165); ctx.stroke();
        ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(192, 175, 96, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px Consolas"; ctx.fillText("MZDW • MOST DW 747 (A0)", 20, 32);
      }),
      cartonLabel: (title, sub, fragile = false) => makeCanvasTex(192, 192, (ctx, w, h) => {
        ctx.fillStyle = "#b98d5e"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(217,178,130,0.68)"; ctx.fillRect(0, h / 2 - 12, w, 24);
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(18, 22, 114, 66);
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px Consolas"; ctx.fillText(title, 26, 42);
        ctx.fillStyle = "#475569"; ctx.font = "10px Consolas"; ctx.fillText(sub, 26, 58);
        for (let bx = 26; bx < 120; bx += 5) { ctx.fillStyle = "#0f172a"; ctx.fillRect(bx, 66, bx % 10 === 0 ? 3 : 1.5, 16); }
        ctx.fillStyle = "#1e293b"; ctx.font = "bold 20px Segoe UI"; ctx.fillText(fragile ? "▲▲ ⚠" : "▲▲", 130, 172);
      }),
      bankerBox: (txt) => makeCanvasTex(192, 144, (ctx, w, h) => {
        ctx.fillStyle = "#e8e3d9"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#b5aba0"; ctx.lineWidth = 3; ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = "#292524"; ctx.fillRect(w / 2 - 26, 30, 52, 16);
        ctx.fillStyle = "#1d4ed8"; ctx.fillRect(24, 68, w - 48, 20);
        ctx.fillStyle = "#fff"; ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "center"; ctx.fillText("ARCHIWUM MZDW", w / 2, 82);
        ctx.fillStyle = "#fff"; ctx.fillRect(24, 88, w - 48, 38);
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px Consolas"; ctx.fillText(txt, w / 2, 112);
      }),
      paperReam: makeCanvasTex(192, 128, (ctx, w, h) => {
        ctx.fillStyle = "#eff6ff"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 0, w, 36);
        ctx.fillStyle = "#fbbf24"; ctx.fillRect(0, 36, w, 6);
        ctx.fillStyle = "#fff"; ctx.font = "bold 18px Segoe UI"; ctx.fillText("POLSPEED A4", 12, 25);
        ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 15px Consolas"; ctx.fillText("5 × 500 • 80g", 12, 76);
      }),
      monsteraLeaf: makeCanvasTex(192, 192, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.save(); ctx.translate(w / 2, h * 0.52);
        ctx.fillStyle = "#166534";
        ctx.beginPath();
        ctx.moveTo(0, -82); ctx.bezierCurveTo(72, -64, 86, 14, 0, 82); ctx.bezierCurveTo(-86, 14, -72, -64, 0, -82);
        ctx.fill();
        ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(0, 72); ctx.stroke();
        ctx.globalCompositeOperation = "destination-out";
        [[-38, -32, 0.25], [38, -30, -0.25], [-44, 8, 0.1], [44, 12, -0.1], [-28, 42, -0.2], [30, 42, 0.2]].forEach(([cx, cy, a]) => {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillRect(-28, -5, 56, 10); ctx.restore();
        });
        ctx.restore();
      }),
      snakeLeaf: makeCanvasTex(96, 288, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, "#eab308"); g.addColorStop(0.16, "#15803d"); g.addColorStop(0.5, "#166534"); g.addColorStop(0.84, "#15803d"); g.addColorStop(1, "#eab308");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let y = 12; y < h; y += 22) {
          ctx.fillStyle = "rgba(187,247,208,0.2)"; ctx.fillRect(14, y, w - 28, 6);
        }
      }),
      clockFace: makeCanvasTex(192, 192, (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(96, 96, 88, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.strokeStyle = "#0f172a"; ctx.lineWidth = i % 3 === 0 ? 4 : 2;
          ctx.beginPath(); ctx.moveTo(96 + Math.sin(a) * 68, 96 - Math.cos(a) * 68); ctx.lineTo(96 + Math.sin(a) * 82, 96 - Math.cos(a) * 82); ctx.stroke();
        }
        ctx.fillStyle = "#475569"; ctx.font = "bold 10px Segoe UI"; ctx.textAlign = "center"; ctx.fillText("MZDW", 96, 130);
      }),
      whiteboard: makeCanvasTex(384, 240, (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1d4ed8"; ctx.font = "bold 18px Segoe UI"; ctx.fillText("SPRINT IT — MZDW", 18, 32);
        ctx.fillStyle = "#0f172a"; ctx.font = "14px Segoe UI";
        ["• Proxmox Node 1 → OK", "• AD / Hasła — Mirek", "• Canon TX-3100 rolka A0", "• Audyt KRI/IOD — piątek"].forEach((s, i) => ctx.fillText(s, 18, 72 + i * 32));
        ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3; ctx.strokeRect(14, 158, 250, 32);
      }),
      tvCall: makeCanvasTex(384, 216, (ctx, w, h) => {
        ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
        [["Dyrektor", "#1e3a8a", 8, 8], ["Daniel (IT)", "#065f46", 196, 8], ["Ciechanów", "#7c2d12", 8, 102], ["Radom", "#581c87", 196, 102]].forEach(([n, bg, x, y]) => {
          ctx.fillStyle = bg; ctx.fillRect(x, y, 180, 86);
          ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.beginPath(); ctx.arc(x + 90, y + 36, 20, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px Segoe UI"; ctx.fillText(n, x + 8, y + 76);
        });
        ctx.fillStyle = "#38bdf8"; ctx.font = "bold 10px Consolas"; ctx.fillText("WIDEOKONFERENCJA MZDW • LIVE", 12, 206);
      }),
      tvIdle: makeCanvasTex(384, 216, (ctx, w, h) => {
        ctx.fillStyle = "#020617"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1e293b"; ctx.font = "bold 16px Consolas"; ctx.textAlign = "center"; ctx.fillText("STANDBY — MZDW TV", w / 2, h / 2);
      }),
      binLabel: (title, color) => makeCanvasTex(128, 96, (ctx, w, h) => {
        ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = color === "#eab308" ? "#0f172a" : "#fff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "bold 17px Segoe UI"; ctx.fillText(title, w / 2, h / 2);
      }),
      labelStrip: makeCanvasTex(192, 96, (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px Consolas"; ctx.fillText("IT-MZDW-0482", 12, 28);
        for (let x = 12; x < 176; x += 5) ctx.fillRect(x, 42, x % 10 === 0 ? 3 : 1.5, 36);
      }),
      fireSign: makeCanvasTex(128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = "#fff"; ctx.fillRect(48, 38, 32, 62); ctx.fillRect(58, 24, 12, 16);
        ctx.font = "bold 13px Segoe UI"; ctx.textAlign = "center"; ctx.fillText("GAŚNICA", 64, 116);
      }),
      certificate: (title) => makeCanvasTex(192, 240, (ctx, w, h) => {
        ctx.fillStyle = "#fefce8"; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#b45309"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 16px Georgia"; ctx.textAlign = "center"; ctx.fillText("CERTYFIKAT", w / 2, 54);
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 15px Segoe UI"; ctx.fillText(title, w / 2, 108);
        ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(w / 2, 184, 18, 0, Math.PI * 2); ctx.fill();
      }),
      slatWall: makeCanvasTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = "#1f242c"; ctx.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 12) { ctx.fillStyle = "#a87a4c"; ctx.fillRect(x, 0, 7, h); }
      }, 2, 1)
    };

    // Podpięcie tekstur słojów drewna
    MAT.oak.map = TEX.oak;
    MAT.walnut.map = TEX.walnut;

    // 6 obrazów inwestycji drogowych i mostowych (mzdw.pl)
    TEX.artworks = buildMZDWArtworks();

    // Współdzielone rzeźbione geometrie postaci V2
    const torsoPts = (female) =>
      female
        ? [new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.168, 0.01), new THREE.Vector2(0.184, 0.08), new THREE.Vector2(0.145, 0.22), new THREE.Vector2(0.178, 0.36), new THREE.Vector2(0.195, 0.46), new THREE.Vector2(0.162, 0.525), new THREE.Vector2(0.072, 0.555), new THREE.Vector2(0.01, 0.56)]
        : [new THREE.Vector2(0.01, 0.0), new THREE.Vector2(0.178, 0.01), new THREE.Vector2(0.186, 0.1), new THREE.Vector2(0.176, 0.22), new THREE.Vector2(0.208, 0.38), new THREE.Vector2(0.228, 0.48), new THREE.Vector2(0.186, 0.535), new THREE.Vector2(0.078, 0.565), new THREE.Vector2(0.01, 0.57)];
    const tm = new THREE.LatheGeometry(torsoPts(false), 18); tm.scale(1, 1, 0.64); tm.computeVertexNormals();
    const tf = new THREE.LatheGeometry(torsoPts(true), 18); tf.scale(1, 1, 0.64); tf.computeVertexNormals();
    const sp = new THREE.LatheGeometry([new THREE.Vector2(0.146, 0), new THREE.Vector2(0.188, 0.18), new THREE.Vector2(0.194, 0.32), new THREE.Vector2(0.156, 0.42)], 18); sp.scale(1, 1, 0.72); sp.computeVertexNormals();
    const sl = new THREE.LatheGeometry([new THREE.Vector2(0.265, 0), new THREE.Vector2(0.222, 0.16), new THREE.Vector2(0.192, 0.34), new THREE.Vector2(0.154, 0.45)], 14); sl.scale(1, 1, 0.72); sl.computeVertexNormals();
    const bob = new THREE.LatheGeometry([new THREE.Vector2(0.152, -0.04), new THREE.Vector2(0.174, 0.04), new THREE.Vector2(0.178, 0.14), new THREE.Vector2(0.162, 0.23), new THREE.Vector2(0.115, 0.28)], 18, Math.PI * 0.28, Math.PI * 1.44); bob.scale(0.98, 1, 1.02); bob.computeVertexNormals();

    _geo = { torsoMale: tm, torsoFemale: tf, skirtPencil: sp, skirtPleated: sl, bobHair: bob };
    _mat = MAT;
    _tex = TEX;
    return { MAT, TEX, GEO: _geo };
  }

  function buildMZDWArtworks() {
    const cap = (ctx, w, h, title, sub, badge, bCol = "#eab308", bFg = "#0f172a") => {
      ctx.fillStyle = bCol; ctx.fillRect(20, 18, 118, 40);
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3; ctx.strokeRect(20, 18, 118, 40);
      ctx.fillStyle = bFg; ctx.font = "bold 22px Segoe UI"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(badge, 79, 38); ctx.textAlign = "left";
      const g = ctx.createLinearGradient(0, h - 82, 0, h);
      g.addColorStop(0, "rgba(15,23,42,0)"); g.addColorStop(1, "rgba(15,23,42,0.92)");
      ctx.fillStyle = g; ctx.fillRect(0, h - 82, w, 82);
      ctx.fillStyle = "#f8fafc"; ctx.font = "bold 22px Segoe UI"; ctx.fillText(title, 22, h - 42);
      ctx.fillStyle = "#fde047"; ctx.font = "600 14px Segoe UI"; ctx.fillText(sub, 22, h - 18);
    };

    return [
      {
        id: "art_dw747", title: "DW 747 • Mosty na Iłżance i Krępiance",
        info: "Nowe stalowe przeprawy łukowe w ciągu DW 747 (Iłża – Lipsko – Solec nad Wisłą).",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          const sky = ctx.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#1d4ed8"); sky.addColorStop(1, "#bae6fd");
          ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#15803d"; ctx.fillRect(0, 160, w, 46);
          ctx.fillStyle = "#0284c7"; ctx.fillRect(0, 200, w, 120);
          ctx.fillStyle = "#94a3b8"; ctx.fillRect(88, 190, 22, 60); ctx.fillRect(402, 190, 22, 60);
          ctx.fillStyle = "#334155"; ctx.fillRect(0, 174, w, 14);
          ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.ellipse(256, 182, 148, 96, 0, Math.PI, 0); ctx.stroke();
          ctx.lineWidth = 2;
          for (let sx = 128; sx <= 384; sx += 18) {
            const dx = (sx - 256) / 148;
            ctx.beginPath(); ctx.moveTo(sx, 182 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 96); ctx.lineTo(sx, 178); ctx.stroke();
          }
          cap(ctx, w, h, "DW 747 • Mosty łukowe", "MZDW • Iłżanka i Krępianka", "DW 747");
        })
      },
      {
        id: "art_dw627", title: "DW 627 & Most w Trembowli (Interreg)",
        info: "Transgraniczny projekt Interreg PL–UA: DW 627 Kosów Lacki – Sokołów Podl. i most w Trembowli.",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          const sky = ctx.createLinearGradient(0, 0, 0, 190); sky.addColorStop(0, "#312e81"); sky.addColorStop(1, "#fb923c");
          ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(260, 145, 28, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1e3a8a"; ctx.fillRect(0, 190, w, 130);
          ctx.fillStyle = "#334155"; ctx.fillRect(0, 162, w, 12);
          ctx.fillStyle = "#e2e8f0"; ctx.fillRect(122, 68, 10, 104); ctx.fillRect(378, 68, 10, 104);
          ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.5;
          for (let k = 1; k <= 5; k++) {
            ctx.beginPath(); ctx.moveTo(127, 74); ctx.lineTo(127 - k * 20, 162); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(127, 74); ctx.lineTo(127 + k * 20, 162); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(383, 74); ctx.lineTo(383 - k * 20, 162); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(383, 74); ctx.lineTo(383 + k * 20, 162); ctx.stroke();
          }
          cap(ctx, w, h, "DW 627 & Trembowla", "Interreg PL–UA • Kosów Lacki – Sokołów", "DW 627");
        })
      },
      {
        id: "art_dw634", title: "DW 634 • Zielonka – Kobyłka – Wołomin",
        info: "Rozbudowa DW 634 do przekroju 2×2 z oświetleniem LED, ekranami i ścieżką rowerową.",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          ctx.fillStyle = "#0284c7"; ctx.fillRect(0, 0, w, 145);
          ctx.fillStyle = "#15803d"; ctx.fillRect(0, 145, w, 175);
          ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.moveTo(215, 145); ctx.lineTo(297, 145); ctx.lineTo(480, 320); ctx.lineTo(32, 320); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#16a34a"; ctx.beginPath(); ctx.moveTo(253, 145); ctx.lineTo(259, 145); ctx.lineTo(270, 320); ctx.lineTo(242, 320); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(306, 145); ctx.lineTo(320, 145); ctx.lineTo(512, 300); ctx.lineTo(490, 320); ctx.closePath(); ctx.fill();
          cap(ctx, w, h, "DW 634 • Przekrój 2×2", "Zielonka – Kobyłka – Wołomin", "DW 634");
        })
      },
      {
        id: "art_obw", title: "Obwodnice Sierpca i Mławy",
        info: "Węzły drogowe i ronda turbinowe usprawniające ruch na północnym Mazowszu.",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          ctx.fillStyle = "#4d7c0f"; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#334155"; ctx.fillRect(0, 134, w, 52); ctx.fillRect(230, 0, 52, h);
          ctx.beginPath(); ctx.arc(256, 160, 78, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(256, 160, 36, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(256, 160, 36, 0, Math.PI * 2); ctx.stroke();
          cap(ctx, w, h, "Obwodnice Sierpca/Mławy", "Ronda turbinowe i bezpieczne węzły", "OBW.");
        })
      },
      {
        id: "art_velo", title: "Trasy Rowerowe Mazowsza (+1000 km)",
        info: "Rozbudowa korytarza wiślanego i nowych tras rowerowych Mazowsza (Wydział Rozwoju Tras Rowerowych).",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          ctx.fillStyle = "#0ea5e9"; ctx.fillRect(0, 0, w, 145);
          ctx.fillStyle = "#22c55e"; ctx.fillRect(0, 145, w, 175);
          ctx.fillStyle = "#be123c"; ctx.beginPath(); ctx.moveTo(320, 145); ctx.lineTo(360, 145); ctx.quadraticCurveTo(400, 230, 380, 320); ctx.lineTo(155, 320); ctx.quadraticCurveTo(250, 225, 320, 145); ctx.fill();
          ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(248, 248, 16, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(302, 248, 16, 0, Math.PI * 2); ctx.stroke();
          cap(ctx, w, h, "Trasy Rowerowe Mazowsza", "Ponad 1000 km szlaków rowerowych", "VELO", "#059669", "#ffffff");
        })
      },
      {
        id: "art_mapa", title: "Schemat Sieci DW • MZDW Warszawa",
        info: "Zweryfikowane ciągi DW: 634, 575, 616, 627 i 747 łączące Rejony Drogowe Mazowsza.",
        tex: makeCanvasTex(512, 320, (ctx, w, h) => {
          ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "rgba(30,64,175,0.42)"; ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(155, 60); ctx.lineTo(270, 42); ctx.lineTo(370, 95); ctx.lineTo(395, 172); ctx.lineTo(330, 248); ctx.lineTo(215, 260); ctx.lineTo(125, 205); ctx.lineTo(115, 115); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3;
          [[[256, 152], [298, 132], "634"], [[168, 108], [256, 152], "575"], [[222, 82], [235, 56], "616"], [[288, 65], [342, 138], "627"], [[262, 246], [318, 246], "747"]].forEach(([[x1, y1], [x2, y2], l]) => {
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            ctx.fillStyle = "#fde047"; ctx.font = "bold 10px Consolas"; ctx.fillText(l, (x1 + x2) / 2, (y1 + y2) / 2 - 4);
          });
          ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(256, 152, 6, 0, Math.PI * 2); ctx.fill();
          cap(ctx, w, h, "Sieć DW • Mazowsze", "Geoportal MZDW • 9 Rejonów Drogowych", "MZDW", "#1d4ed8", "#ffffff");
        })
      }
    ];
  }

  // --------------------------------------------------------------------------
  // POSTACIE V2 (GŁADKIE, ANATOMICZNE, Z MRUGANIEM, DŁONIĄ, OKULARAMI, SPÓDNICĄ)
  // --------------------------------------------------------------------------
  function addCurvedLanyard(torso, colorHex, rainbow, female) {
    const zF = female ? 0.118 : 0.132;
    const wTop = 0.068;
    const mk = (side, mat, i0 = 0, tot = 1) => {
      const t0 = i0 / tot, t1 = (i0 + 1) / tot;
      const P = (t) => new THREE.Vector3(side * wTop * (1 - t), 0.515 - 0.24 * t, 0.088 + (zF - 0.088) * Math.sin(t * Math.PI * 0.65) + 0.015 * (1 - t));
      addM(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(t0), P((t0 + t1) / 2), P(t1)]), 5, 0.009, 6, false), mat, 0, 0, 0);
    };
    if (rainbow) {
      [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x3b82f6, 0xa855f7].forEach((rc, ri, a) => {
        const m = new THREE.MeshBasicMaterial({ color: rc });
        mk(-1, m, ri, a.length); mk(1, m, ri, a.length);
      });
    } else {
      const lm = getColorMat(colorHex);
      mk(-1, lm); mk(1, lm);
    }
    const { MAT } = initShared();
    addM(torso, new THREE.BoxGeometry(0.064, 0.09, 0.008), MAT.whiteMatte, 0, 0.205, zF + 0.01);
  }

  function createCharacterV2(cfg) {
    const { MAT, GEO } = initShared();
    const id = cfg.id || "npc";
    const group = new THREE.Group();
    const hScale = cfg.h || (id === "maciek2" ? 1.13 : 1.0);
    const wScale = cfg.w || (id === "jacek" ? 1.22 : id === "maciek2" ? 0.92 : 1.0);
    const body = new THREE.Group();
    body.scale.set(wScale, hScale, cfg.d || wScale * 0.96);

    const skinMat = getColorMat(cfg.skin || 0xfbd3b6);
    const topMat = getColorMat(cfg.shirt || cfg.top || 0x3b82f6);
    const botMat = getColorMat(cfg.bot || 0x1e293b, cfg.skirt ? THREE.DoubleSide : THREE.FrontSide);
    const shoeMat = getColorMat(cfg.shoe || 0x1e293b);
    const hairMat = getColorMat(cfg.hair || 0x451a03, cfg.hairStyle === "bob" ? THREE.DoubleSide : THREE.FrontSide);
    const lipMat = getColorMat(cfg.female ? 0xc2546a : 0xa6615a);

    const hipX = cfg.female ? 0.095 : 0.105;
    const legSkin = cfg.skirt ? getColorMat(cfg.tights || cfg.skin || 0xfbd3b6) : botMat;
    function makeLeg(lx) {
      const hip = new THREE.Group(); hip.position.set(lx, 0.88, 0);
      addM(hip, new THREE.CapsuleGeometry(cfg.skirt ? 0.068 : 0.082, 0.3, 3, 7), cfg.skirt ? legSkin : botMat, 0, -0.21, 0);
      const knee = new THREE.Group(); knee.position.set(0, -0.40, 0);
      addM(knee, new THREE.CapsuleGeometry(cfg.skirt ? 0.052 : 0.065, 0.3, 3, 7), legSkin, 0, -0.17, 0);
      if (cfg.heels) {
        addM(knee, new THREE.SphereGeometry(0.054, 10, 8), shoeMat, 0, -0.435, 0.075).scale.set(0.95, 0.62, 1.45);
        addM(knee, new THREE.CylinderGeometry(0.01, 0.008, 0.068, 6), shoeMat, 0, -0.446, -0.025);
      } else {
        addM(knee, new THREE.CapsuleGeometry(0.048, 0.115, 3, 7), shoeMat, 0, -0.42, 0.06, Math.PI / 2, 0, 0).scale.set(1.02, 1.0, 0.78);
        addM(knee, new THREE.CapsuleGeometry(0.051, 0.125, 3, 7), MAT.whiteMatte, 0, -0.452, 0.06, Math.PI / 2, 0, 0).scale.set(1.02, 1.0, 0.34);
      }
      hip.add(knee);
      return { hip, knee };
    }
    const legL = makeLeg(-hipX), legR = makeLeg(hipX);
    body.add(legL.hip, legR.hip);

    // Miednica / spódnica
    if (cfg.skirt) {
      const skG = cfg.skirt === "pencil" ? GEO.skirtPencil : GEO.skirtPleated;
      addM(body, skG, botMat, 0, cfg.skirt === "pencil" ? 0.53 : 0.50, 0);
    } else {
      addM(body, new THREE.SphereGeometry(cfg.female ? 0.168 : 0.178, 14, 10), botMat, 0, 0.88, 0).scale.set(1.06, 0.72, 0.68);
    }

    // Tułów LatheGeometry (torsoGroup w pasie y = 0.90)
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.9, 0);
    body.add(torsoGroup);
    addM(torsoGroup, cfg.female ? GEO.torsoFemale : GEO.torsoMale, topMat, 0, 0, 0);

    // Pasek z klamrą
    if (!cfg.overalls) {
      addM(torsoGroup, new THREE.TorusGeometry(cfg.female ? 0.148 : 0.164, 0.015, 6, 18), MAT.leatherBlack, 0, 0.025, 0, Math.PI / 2, 0, 0).scale.set(1.05, 0.68, 1.0);
      addM(torsoGroup, new THREE.BoxGeometry(0.044, 0.032, 0.016), cfg.female ? MAT.brass : MAT.chrome, 0, 0.025, cfg.female ? 0.112 : 0.122);
    }

    if (cfg.belly || id === "jacek" || id === "daniel") {
      const rad = cfg.belly || (id === "jacek" ? 0.21 : 0.175);
      addM(torsoGroup, new THREE.SphereGeometry(rad, 14, 12), topMat, 0, 0.14, 0.068).scale.set(1.0, 0.92, 0.76);
    }
    if (cfg.vest) {
      const vm = getColorMat(cfg.vestColor || 0xeab308);
      const rm = MAT.chrome;
      addM(torsoGroup, cfg.female ? GEO.torsoFemale : GEO.torsoMale, vm, 0, 0.03, 0).scale.set(1.045, 0.8, 1.05);
      addM(torsoGroup, new THREE.TorusGeometry(0.172, 0.016, 6, 18), rm, 0, 0.16, 0, Math.PI / 2, 0, 0).scale.set(1.08, 0.7, 1.0);
      addM(torsoGroup, new THREE.TorusGeometry(0.18, 0.016, 6, 18), rm, 0, 0.31, 0, Math.PI / 2, 0, 0).scale.set(1.1, 0.7, 1.0);
    }
    if (cfg.shirtInner || id === "daniel") {
      const sMat = getColorMat(cfg.shirtInner || 0xf8fafc);
      const vTop = new THREE.Shape();
      vTop.moveTo(-0.072, 0.18); vTop.lineTo(0.072, 0.18); vTop.lineTo(0.014, -0.1); vTop.lineTo(-0.014, -0.1); vTop.closePath();
      addM(torsoGroup, new THREE.ExtrudeGeometry(vTop, { depth: 0.022, bevelEnabled: false }), sMat, 0, 0.36, cfg.female ? 0.104 : 0.118);
      [-1, 1].forEach((side) => addM(torsoGroup, new THREE.CapsuleGeometry(0.02, 0.24, 4, 6), topMat, side * 0.056, 0.42, cfg.female ? 0.128 : 0.142, 0.1, 0, side * 0.25));
    }
    if (cfg.tie || id === "daniel") {
      const tm = getColorMat(cfg.tie || 0xd97706);
      addM(torsoGroup, new THREE.SphereGeometry(0.019, 8, 8), tm, 0, 0.515, 0.138);
      const tSh = new THREE.Shape();
      tSh.moveTo(-0.015, 0); tSh.lineTo(0.015, 0); tSh.lineTo(0.026, -0.24); tSh.lineTo(0, -0.28); tSh.lineTo(-0.026, -0.24); tSh.closePath();
      addM(torsoGroup, new THREE.ExtrudeGeometry(tSh, { depth: 0.012, bevelEnabled: false }), tm, 0, 0.5, 0.139);
    }
    if (cfg.scarf) {
      const scm = getColorMat(cfg.scarf);
      addM(torsoGroup, new THREE.TorusGeometry(0.098, 0.03, 8, 16), scm, 0, 0.525, 0.01, Math.PI / 2 + 0.12, 0, 0).scale.set(1.06, 0.92, 0.9);
      addM(torsoGroup, new THREE.CapsuleGeometry(0.022, 0.18, 4, 6), scm, 0.045, 0.39, 0.125, -0.15, 0, -0.16);
    }
    if (cfg.pearls) {
      for (let i = 0; i < 7; i++) {
        const a = -0.95 + (i / 6) * 1.9;
        addM(torsoGroup, new THREE.SphereGeometry(0.009, 6, 6), MAT.whiteMatte, Math.sin(a) * 0.088, 0.5 - Math.cos(a) * 0.02, 0.072 + Math.cos(a) * 0.042);
      }
    }
    if (cfg.policeBadge) {
      addM(torsoGroup, new THREE.CylinderGeometry(0.022, 0.022, 0.008, 6), MAT.brass, 0.095, 0.42, 0.128, Math.PI / 2, 0, 0);
      addM(torsoGroup, new THREE.BoxGeometry(0.044, 0.1, 0.03), MAT.plasticDark, -0.17, 0.09, 0.09);
    }
    if (cfg.lanyard || id === "mirek" || id === "maciek") {
      addCurvedLanyard(torsoGroup, cfg.lanyard || 0x38bdf8, cfg.rainbow || id === "mirek", cfg.female);
    }

    // Przegubowe ramiona + łokcie + dłonie z kciukiem
    const shX = cfg.female ? 0.21 : 0.236;
    function makeArm(side) {
      const shoulder = new THREE.Group(); shoulder.position.set(side * shX, 0.465, 0);
      addM(shoulder, new THREE.SphereGeometry(cfg.female ? 0.056 : 0.066, 10, 8), topMat, 0, 0, 0);
      addM(shoulder, new THREE.CapsuleGeometry(cfg.female ? 0.046 : 0.055, 0.18, 5, 8), topMat, 0, -0.12, 0);
      const elbow = new THREE.Group(); elbow.position.set(0, -0.255, 0);
      const fMat = (cfg.shortSleeve || id === "maciek" || id === "jacek") ? skinMat : topMat;
      addM(elbow, new THREE.SphereGeometry(cfg.female ? 0.042 : 0.048, 8, 6), fMat, 0, 0, 0);
      addM(elbow, new THREE.CapsuleGeometry(cfg.female ? 0.037 : 0.043, 0.165, 5, 8), fMat, 0, -0.11, 0);
      const hand = new THREE.Group(); hand.position.set(0, -0.268, 0.006);
      addM(hand, new THREE.SphereGeometry(0.04, 8, 6), skinMat, 0, 0, 0).scale.set(0.68, 1.12, 0.92);
      addM(hand, new THREE.CapsuleGeometry(0.011, 0.026, 4, 6), skinMat, side * -0.016, 0.002, 0.034, 0.55, 0, side * 0.35);
      elbow.add(hand);
      shoulder.add(elbow);
      return { shoulder, elbow };
    }
    const armL = makeArm(-1), armR = makeArm(1);
    torsoGroup.add(armL.shoulder, armR.shoulder);

    // Opcjonalny kubek z kawą dla NPC / spacerowiczów (widoczny wyłącznie podczas picia kawy!)
    const cupProp = new THREE.Group();
    addM(cupProp, new THREE.CylinderGeometry(0.036, 0.031, 0.088, 10), MAT.whiteMatte, 0, 0, 0);
    addM(cupProp, new THREE.CylinderGeometry(0.03, 0.03, 0.008, 10), getColorMat(0x3f2008), 0, 0.041, 0);
    addM(cupProp, new THREE.TorusGeometry(0.02, 0.0055, 6, 10), MAT.whiteMatte, 0.04, 0, 0);
    addM(cupProp, new THREE.BoxGeometry(0.052, 0.024, 0.006), getColorMat(0x0284c7), 0, 0, -0.034);
    cupProp.position.set(0.0, -0.275, 0.046);
    cupProp.rotation.x = Math.PI * 0.45;
    cupProp.visible = false;
    armR.elbow.add(cupProp);

    // Rzeźbiona głowa (kontr-skalowana, żeby Jacek miał naturalną głowę!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.555, 0);
    const hFix = Math.max(0.84, Math.min(1.06, (1.0 / wScale) * 1.01));
    headGroup.scale.set(hFix, 1.0, hFix);
    torsoGroup.add(headGroup);

    addM(headGroup, new THREE.CylinderGeometry(0.06, 0.072, 0.12, 12), skinMat, 0, 0.04, 0);
    addM(headGroup, new THREE.SphereGeometry(0.146, 18, 14), skinMat, 0, 0.215, -0.005).scale.set(0.94, 1.04, 0.98);
    addM(headGroup, new THREE.SphereGeometry(0.114, 14, 12), skinMat, 0, 0.142, 0.02).scale.set(0.91, 0.94, 0.94);
    [-0.136, 0.136].forEach((ex) => {
      addM(headGroup, new THREE.SphereGeometry(0.022, 8, 6), skinMat, ex, 0.205, -0.005).scale.set(0.45, 1.15, 0.85);
    });
    // Nos (Capsule + koniuszek)
    addM(headGroup, new THREE.CapsuleGeometry(0.013, 0.036, 4, 6), skinMat, 0, 0.194, 0.132, -0.34, 0, 0);
    addM(headGroup, new THREE.SphereGeometry(0.018, 8, 6), skinMat, 0, 0.172, 0.148).scale.set(1.05, 0.78, 0.92);

    // Oczy z tęczówką, źrenicą, blikiem i mrugającymi powiekami
    const eyeCol = cfg.eyeCol || 0x2563eb;
    const eyelids = [];
    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const irisMat = new THREE.MeshBasicMaterial({ color: eyeCol });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const browMat = getColorMat((cfg.bald || id === "mirek") ? 0x475569 : (cfg.hair || 0x334155));
    [-0.049, 0.049].forEach((ex, i) => {
      const s = i === 0 ? -1 : 1;
      addM(headGroup, new THREE.SphereGeometry(0.022, 10, 8), scleraMat, ex, 0.222, 0.118).scale.set(1, 0.88, 0.65);
      addM(headGroup, new THREE.SphereGeometry(0.013, 8, 8), irisMat, ex, 0.222, 0.132).scale.set(1, 1, 0.45);
      addM(headGroup, new THREE.SphereGeometry(0.0068, 8, 6), pupilMat, ex, 0.222, 0.136).scale.set(1, 1, 0.5);
      addM(headGroup, new THREE.SphereGeometry(0.004, 6, 6), glintMat, ex + 0.004, 0.229, 0.139);
      const lid = addM(headGroup, new THREE.SphereGeometry(0.025, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat, ex, 0.223, 0.121, -0.78, 0, 0);
      lid.scale.set(1.08, 0.98, 0.94);
      eyelids.push(lid);
      addM(headGroup, new THREE.TorusGeometry(0.032, cfg.female ? 0.004 : 0.006, 5, 10, Math.PI * 0.7), browMat, ex, 0.244, 0.128, 0, 0, Math.PI * 0.15 + s * 0.08);
    });

    // Usta (uśmiech TorusGeometry)
    const smile = addM(headGroup, new THREE.TorusGeometry(0.027, 0.0052, 6, 12, Math.PI * 0.85), lipMat, 0, 0.138, 0.128, 0.25, 0, Math.PI * 1.075);
    smile.scale.set(1.05, cfg.serious ? 0.35 : 0.78, 0.8);

    // Okulary (prawdziwe oprawki Torus + zauszniki + szkła!)
    if (cfg.glasses || id === "daniel") {
      const gm = cfg.glassesCol === 0xd4af37 ? MAT.brass : MAT.darkMetal;
      [-0.048, 0.048].forEach((ex, idx) => {
        const s = idx === 0 ? -1 : 1;
        addM(headGroup, new THREE.TorusGeometry(0.034, 0.0042, 6, 14), gm, ex, 0.221, 0.148).scale.set(1.12, cfg.roundGlasses ? 1.02 : 0.82, 1);
        addM(headGroup, new THREE.CircleGeometry(0.03, 12), MAT.glassClear, ex, 0.221, 0.147).scale.set(1.08, cfg.roundGlasses ? 0.98 : 0.78, 1);
        addM(headGroup, new THREE.CylinderGeometry(0.0028, 0.0028, 0.145, 5), gm, ex + s * 0.036, 0.223, 0.075, Math.PI / 2, 0, 0);
      });
      addM(headGroup, new THREE.BoxGeometry(0.024, 0.005, 0.005), gm, 0, 0.226, 0.149);
    }

    // Broda / wąsy
    if (cfg.beard || id === "mirek") {
      const bMat = getColorMat(cfg.beardCol || (id === "mirek" ? 0x334155 : cfg.hair), THREE.DoubleSide);
      addM(headGroup, new THREE.SphereGeometry(0.118, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.52), bMat, 0, 0.145, 0.026).scale.set(0.95, 0.96, 0.96);
    }
    if (cfg.mustache) {
      addM(headGroup, new THREE.TorusGeometry(0.032, 0.009, 5, 10, Math.PI * 0.82), hairMat, 0, 0.142, 0.138, -0.25, 0, Math.PI * 0.09);
    }

    // Fryzury (organiczne!)
    let ponyGroup = null;
    const hs = cfg.hairStyle || (id === "mirek" ? "bald" : id === "maciek" ? "full" : id === "maciek2" ? "ponytail" : "short");
    if (hs === "full") {
      addM(headGroup, new THREE.SphereGeometry(0.156, 14, 12), hairMat, 0, 0.275, -0.015).scale.set(0.98, 0.74, 1.02);
      [[-0.06, 0.34, 0.06, 0.15, 0.2, 0.35], [0.01, 0.355, 0.075, -0.1, 0, 0.18], [0.07, 0.335, 0.055, 0.1, -0.25, -0.35]].forEach(([tx, ty, tz, rx, ry, rz]) => {
        addM(headGroup, new THREE.CapsuleGeometry(0.048, 0.072, 5, 8), hairMat, tx, ty, tz, rx, ry, rz);
      });
    } else if (hs === "ponytail") {
      addM(headGroup, new THREE.SphereGeometry(0.152, 14, 12), hairMat, 0, 0.258, -0.01).scale.set(0.96, 0.8, 1.02);
      ponyGroup = new THREE.Group(); ponyGroup.position.set(0, 0.18, -0.15);
      addM(ponyGroup, new THREE.TorusGeometry(0.036, 0.01, 6, 12), new THREE.MeshBasicMaterial({ color: cfg.tieCol || 0x06b6d4 }), 0, 0, 0, Math.PI / 2 - 0.3, 0, 0);
      addM(ponyGroup, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.09, -0.05), new THREE.Vector3(0, -0.22, -0.04), new THREE.Vector3(0, -0.34, -0.015)]), 10, 0.033, 8, false), hairMat, 0, 0, 0);
      headGroup.add(ponyGroup);
    } else if (hs === "bob") {
      addM(headGroup, new THREE.SphereGeometry(0.156, 14, 12), hairMat, 0, 0.268, -0.012).scale.set(0.99, 0.76, 1.03);
      addM(headGroup, GEO.bobHair, hairMat, 0, 0.095, -0.012);
      addM(headGroup, new THREE.CapsuleGeometry(0.034, 0.11, 5, 6), hairMat, -0.04, 0.325, 0.088, 0.2, 0, 1.25);
    } else if (hs === "bun") {
      addM(headGroup, new THREE.SphereGeometry(0.152, 14, 12), hairMat, 0, 0.258, -0.012).scale.set(0.96, 0.82, 1.0);
      addM(headGroup, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0, 0.23, -0.17);
      addM(headGroup, new THREE.CylinderGeometry(0.004, 0.004, 0.15, 5), MAT.brass, 0, 0.25, -0.175, 0, 0, 0.85);
    } else if (hs === "long") {
      addM(headGroup, new THREE.SphereGeometry(0.155, 14, 12), hairMat, 0, 0.258, -0.012).scale.set(0.98, 0.84, 1.02);
      ponyGroup = new THREE.Group(); ponyGroup.position.set(0, 0.2, -0.08);
      [-0.09, -0.045, 0, 0.045, 0.09].forEach((ox) => {
        addM(ponyGroup, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(ox, 0.02, 0), new THREE.Vector3(ox * 1.1, -0.16, -0.05), new THREE.Vector3(ox, -0.38, -0.02)]), 8, 0.036, 7, false), hairMat, 0, 0, 0);
      });
      headGroup.add(ponyGroup);
    } else if (hs === "curly") {
      addM(headGroup, new THREE.SphereGeometry(0.148, 12, 10), hairMat, 0, 0.26, -0.01);
      for (let i = 0; i < 12; i++) {
        const phi = Math.acos(1 - (i + 0.5) / 12 * 0.72), theta = i * 2.399;
        addM(headGroup, new THREE.SphereGeometry(0.052, 8, 6), hairMat, Math.sin(phi) * Math.cos(theta) * 0.132, 0.22 + Math.cos(phi) * 0.14, Math.sin(phi) * Math.sin(theta) * 0.125 - 0.015);
      }
    } else if (hs === "cap") {
      const capMat = getColorMat(cfg.capCol || 0x0f172a);
      addM(headGroup, new THREE.SphereGeometry(0.158, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), capMat, 0, 0.245, -0.008);
      addM(headGroup, new THREE.CylinderGeometry(0.145, 0.15, 0.016, 14, 1, false, -Math.PI * 0.35, Math.PI * 0.7), capMat, 0, 0.255, 0.088, 0.14, 0, 0);
    } else if (hs === "helmet") {
      const hm = getColorMat(cfg.helmetCol || 0xf8fafc);
      addM(headGroup, new THREE.SphereGeometry(0.168, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, 0, 0.25, -0.005);
      addM(headGroup, new THREE.CylinderGeometry(0.176, 0.184, 0.018, 16), hm, 0, 0.248, 0.022);
    } else if (hs !== "bald") {
      addM(headGroup, new THREE.SphereGeometry(0.15, 14, 10), hairMat, 0, 0.27, -0.012).scale.set(0.95, 0.64, 0.99);
    }

    // Pudła papieru od Kingi (widoczne podczas busyTimer > 0)
    const carryBoxes = new THREE.Group(); carryBoxes.position.set(0, 0.22, 0.36);
    for (let bi = 0; bi < 4; bi++) addM(carryBoxes, new THREE.BoxGeometry(0.36, 0.1, 0.28), bi % 2 ? MAT.ral9016 : MAT.whiteMatte, 0, bi * 0.105, 0);
    carryBoxes.visible = false;
    torsoGroup.add(carryBoxes);

    // Ekstra Mirka (smartfon Tinder + realistyczny papieros z filtrem/żarem + podwójny dym + okulary Wayfarer + złoty łańcuch)
    let phoneProp = null, swagExtras = null, fingerProp = null;
    if (id === "mirek") {
      // Zabawny gest na spotkanie integracyjne (widoczny WYŁĄCZNIE podczas partyMode!)
      fingerProp = new THREE.Group();
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.048, 0.042), skinMat);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.072, 6), skinMat);
      mid.position.set(0, -0.052, 0.01);
      fingerProp.add(fist, mid);
      fingerProp.position.set(0, -0.28, 0.01);
      fingerProp.visible = false;
      armR.elbow.add(fingerProp);

      phoneProp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.018), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      phoneProp.position.set(0, -0.27, 0.07); phoneProp.rotation.x = -Math.PI * 0.35; phoneProp.visible = false;
      armL.elbow.add(phoneProp);

      // Papieros trzymany poziomo między palcami (filtr przy dłoni, popiół i żar na końcu)
      const cigGroup = new THREE.Group();
      cigGroup.position.set(0.0, -0.278, 0.036);
      const filterMat = new THREE.MeshLambertMaterial({ color: 0xc28046 });
      const ashMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const emberMat = new THREE.MeshBasicMaterial({ color: 0xea580c });
      const emberGlowMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.25, depthWrite: false });
      // Orientacja papierosa sterowana co klatkę z poziomu world3d.js (filtr przy ustach/palcach, żar skierowany naturalnie na zewnątrz!)
      addM(cigGroup, new THREE.CylinderGeometry(0.0052, 0.0052, 0.028, 8), filterMat, 0, 0, 0.014, Math.PI / 2, 0, 0);
      addM(cigGroup, new THREE.CylinderGeometry(0.005, 0.005, 0.068, 8), MAT.whiteMatte, 0, 0, 0.062, Math.PI / 2, 0, 0);
      addM(cigGroup, new THREE.CylinderGeometry(0.0048, 0.005, 0.011, 8), ashMat, 0, 0, 0.101, Math.PI / 2, 0, 0);
      const emberMesh = addM(cigGroup, new THREE.SphereGeometry(0.0056, 8, 8), emberMat, 0, 0, 0.108);
      const emberGlow = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), emberGlowMat);
      emberGlow.position.set(0, 0, 0.109);
      cigGroup.add(emberGlow);
      const emberTip = new THREE.Object3D();
      emberTip.position.set(0, 0, 0.114);
      cigGroup.add(emberTip);
      cigGroup.visible = false;
      armR.elbow.add(cigGroup);

      // Kotwica ust (do zaciągania i wypuszczania dymu dokładnie z ust Mirka)
      const mouthAnchor = new THREE.Object3D();
      mouthAnchor.position.set(0, 0.145, 0.145);
      headGroup.add(mouthAnchor);

      // Subtelny, realistyczny podwójny dym w przestrzeni świata
      const smokeGroup = new THREE.Group();
      const cigSmokePuffs = [];
      const puffGeo = new THREE.SphereGeometry(0.026, 8, 6);
      for (let i = 0; i < 8; i++) {
        const pf = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0, depthWrite: false }));
        smokeGroup.add(pf);
        cigSmokePuffs.push({ mesh: pf, phase: i / 8, x: 0, y: 0, z: 0, age: (i / 8), init: false });
      }
      const mouthSmokePuffs = [];
      const exhGeo = new THREE.SphereGeometry(0.036, 8, 6);
      for (let i = 0; i < 10; i++) {
        const pf = new THREE.Mesh(exhGeo, new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0, depthWrite: false }));
        smokeGroup.add(pf);
        mouthSmokePuffs.push({ mesh: pf, age: 1.5, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, seed: i * 1.73 });
      }
      smokeGroup.visible = false;

      // Rzeźbione okulary przeciwsłoneczne Wayfarer (osadzone wyżej, zakrywają brwi bez wystających łuków!)
      const swagShades = new THREE.Group();
      const shFrameMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
      const shLensMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
      const shGlintMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.42 });
      for (const s of [-1, 1]) {
        addM(swagShades, new THREE.BoxGeometry(0.072, 0.056, 0.012), shFrameMat, s * 0.042, 0.228, 0.153);
        addM(swagShades, new THREE.BoxGeometry(0.06, 0.044, 0.014), shLensMat, s * 0.042, 0.227, 0.154);
        addM(swagShades, new THREE.BoxGeometry(0.022, 0.008, 0.015), shGlintMat, s * 0.042 - 0.013, 0.239, 0.155, 0, 0, 0.45);
        addM(swagShades, new THREE.BoxGeometry(0.009, 0.01, 0.135), shFrameMat, s * 0.076, 0.239, 0.09);
      }
      addM(swagShades, new THREE.BoxGeometry(0.024, 0.011, 0.012), shFrameMat, 0, 0.244, 0.154);
      addM(swagShades, new THREE.BoxGeometry(0.15, 0.012, 0.011), shFrameMat, 0, 0.252, 0.153);
      swagShades.visible = false;
      headGroup.add(swagShades);

      // Łańcuszek wyprofilowany po zewnętrznej powierzchni szyi/kołnierza (nie wcina się płasko w klatkę!)
      const goldChain = new THREE.Group();
      const goldMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.22 });
      const chainPts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const ang = (t - 0.5) * Math.PI * 1.15; // przód szyi w kształcie litery U
        const cx = Math.sin(ang) * 0.095;
        const cz = 0.065 + Math.cos(ang) * 0.085;
        const cy = 0.535 - Math.cos(ang) * 0.085;
        chainPts.push(new THREE.Vector3(cx, cy, cz));
      }
      const chainCurve = new THREE.CatmullRomCurve3(chainPts);
      const chainMesh = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 18, 0.007, 6, false), goldMat);
      goldChain.add(chainMesh);
      const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), goldMat);
      pendant.position.set(0, 0.435, 0.156);
      pendant.scale.set(0.8, 1.15, 0.42);
      goldChain.add(pendant);
      goldChain.visible = false;
      torsoGroup.add(goldChain);

      swagExtras = { cigGroup, emberTip, emberMesh, emberGlow, emberMat, emberGlowMat, mouthAnchor, smokeGroup, cigSmokePuffs, mouthSmokePuffs, swagShades, goldChain, exhaleTimer: 0 };
    }

    group.add(body);
    return {
      group, body, torsoGroup, headGroup, eyelids, ponyGroup, carryBoxes, phoneProp, fingerProp, cupProp,
      leftLeg: legL.hip, rightLeg: legR.hip, leftKnee: legL.knee, rightKnee: legR.knee,
      leftArm: armL.shoulder, rightArm: armR.shoulder, leftElbow: armL.elbow, rightElbow: armR.elbow,
      heightScale: hScale, swagExtras,
      walkPhase: Math.random() * Math.PI * 2,
      blinkPhase: Math.random() * 10,
      isV2: true
    };
  }

  // --------------------------------------------------------------------------
  // BUILDERY INTERAKTYWNYCH OBIEKTÓW 3D (zwracają { group, anim, w, d })
  // --------------------------------------------------------------------------
  function addCaster(p, x, z, r = 0.026) {
    const { MAT } = initShared();
    addM(p, new THREE.BoxGeometry(0.026, 0.034, 0.042), MAT.darkMetal, x, r + 0.02, z);
    addM(p, new THREE.CylinderGeometry(r, r, 0.022, 10), MAT.rubber, x, r, z, 0, 0, Math.PI / 2);
  }

  function addBinders(p, x1, x2, yB, zP) {
    const cols = [0x1d4ed8, 0xdc2626, 0x16a34a, 0xeab308, 0x0f172a, 0x64748b, 0x7c3aed];
    let bx = x1, idx = 0;
    const { MAT } = initShared();
    while (bx + 0.07 <= x2) {
      const bw = 0.064;
      addM(p, new THREE.BoxGeometry(bw, 0.3, 0.27), getColorMat(cols[idx % cols.length]), bx + bw / 2, yB + 0.15, zP);
      addM(p, new THREE.BoxGeometry(bw * 0.68, 0.11, 0.006), MAT.whiteMatte, bx + bw / 2, yB + 0.2, zP + 0.138);
      bx += bw + 0.009; idx++;
    }
  }

  function addHollowBox(parent, w, h, d, cy, t, outerMat, innerMat, openTop = false) {
    // Prawdziwa pusta w środku szafka — brak współpłaszczyznowego nakładania ścianek (zero Z-fightingu!)
    const im = innerMat || outerMat;
    const innerW = Math.max(0.01, w - t * 2);
    const innerH = Math.max(0.01, h - t * (openTop ? 1 : 2));
    const innerCy = cy + (openTop ? t / 2 : 0);
    addM(parent, new THREE.BoxGeometry(t, h, d), outerMat, -w / 2 + t / 2, cy, 0); // lewy bok
    addM(parent, new THREE.BoxGeometry(t, h, d), outerMat, w / 2 - t / 2, cy, 0); // prawy bok
    addM(parent, new THREE.BoxGeometry(innerW, t, d), outerMat, 0, cy - h / 2 + t / 2, 0); // dno ściśle między bokami
    if (!openTop) addM(parent, new THREE.BoxGeometry(innerW, t, d), outerMat, 0, cy + h / 2 - t / 2, 0); // góra ściśle między bokami
    addM(parent, new THREE.BoxGeometry(innerW, innerH, t), im, 0, innerCy, -d / 2 + t / 2); // plecy ściśle wewnątrz ramy
    if (openTop) addM(parent, new THREE.BoxGeometry(innerW, innerH, t), outerMat, 0, innerCy, d / 2 - t / 2); // front dla pojemników otwartych od góry
  }

  function addDrawerBox(parent, w, h, d, frontMat, innerMat, pullMat, zFront, handleW = 0.24) {
    // Pusta w środku szuflada bez nakładających się ścianek (zero Z-fightingu!)
    const t = 0.016;
    const sideH = Math.max(0.01, h - t);
    addM(parent, new THREE.BoxGeometry(w, t, d), innerMat, 0, -h / 2 + t / 2, 0);
    addM(parent, new THREE.BoxGeometry(t, sideH, d), innerMat, -w / 2 + t / 2, t / 2, 0);
    addM(parent, new THREE.BoxGeometry(t, sideH, d), innerMat, w / 2 - t / 2, t / 2, 0);
    addM(parent, new THREE.BoxGeometry(Math.max(0.01, w - t * 2), sideH, t), innerMat, 0, t / 2, -d / 2 + t / 2);
    // Front z uchwytem i dystansem cieniowym
    addM(parent, new THREE.BoxGeometry(w + 0.025, h + 0.02, 0.022), frontMat, 0, 0, zFront);
    addM(parent, new THREE.BoxGeometry(handleW, 0.016, 0.028), pullMat, 0, h * 0.14, zFront + 0.022);
    [-handleW / 2 + 0.02, handleW / 2 - 0.02].forEach((hx) => addM(parent, new THREE.BoxGeometry(0.016, 0.016, 0.018), pullMat, hx, h * 0.14, zFront + 0.012));
  }

  function addHinges(parent, x, z, ys) {
    const { MAT } = initShared();
    ys.forEach((hy) => addM(parent, new THREE.CylinderGeometry(0.008, 0.008, 0.048, 8), MAT.chrome, x, hy, z));
  }

  function buildCabinetRODO() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const innerBg = getColorMat(0x64748b);
    addHollowBox(g, 1.0, 1.91, 0.45, 1.035, 0.026, MAT.ral7035, innerBg);
    addM(g, new THREE.BoxGeometry(1.02, 0.08, 0.44), MAT.ral7016, 0, 0.04, 0); // cokół
    addM(g, new THREE.BoxGeometry(0.02, 1.84, 0.39), MAT.ral7035, 0, 1.03, -0.01); // przegroda pionowa
    for (let s = 0; s < 5; s++) {
      const sy = 0.095 + s * 0.37;
      addM(g, new THREE.BoxGeometry(0.94, 0.022, 0.39), MAT.ral7035, 0, sy, -0.005);
      addBinders(g, -0.45, -0.03, sy + 0.011, 0.015);
      addBinders(g, 0.03, 0.45, sy + 0.011, 0.015);
    }
    const doorL = new THREE.Group(); doorL.position.set(-0.476, 0.09, 0.222);
    addM(doorL, new THREE.BoxGeometry(0.47, 1.85, 0.022), MAT.ral7035, 0.235, 0.925, 0);
    addM(doorL, new THREE.BoxGeometry(0.022, 0.14, 0.034), MAT.darkMetal, 0.43, 0.96, 0.02);
    addM(doorL, new THREE.BoxGeometry(0.14, 0.08, 0.008), MAT.whiteMatte, 0.2, 1.54, 0.016);
    addHinges(doorL, 0.01, 0.01, [0.22, 0.92, 1.62]);
    const doorR = new THREE.Group(); doorR.position.set(0.476, 0.09, 0.222);
    addM(doorR, new THREE.BoxGeometry(0.47, 1.85, 0.022), MAT.ral7035, -0.235, 0.925, 0);
    addM(doorR, new THREE.BoxGeometry(0.022, 0.14, 0.034), MAT.darkMetal, -0.43, 0.96, 0.02);
    addM(doorR, new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), MAT.chrome, -0.43, 0.85, 0.02, Math.PI / 2, 0, 0);
    addHinges(doorR, -0.01, 0.01, [0.22, 0.92, 1.62]);
    g.add(doorL, doorR);
    return { group: g, anim: { doorL, doorR }, w: 1.0, d: 0.48 };
  }

  function buildGlassVitrine() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const innerBg = getColorMat(0x475569);
    addHollowBox(g, 1.0, 1.91, 0.45, 1.035, 0.026, MAT.whiteMatte, innerBg);
    addM(g, new THREE.BoxGeometry(1.0, 0.08, 0.45), MAT.ral7016, 0, 0.04, 0);
    // Prowadnice górna i dolna
    addM(g, new THREE.BoxGeometry(0.95, 0.022, 0.04), MAT.steel, 0, 0.1, 0.215);
    addM(g, new THREE.BoxGeometry(0.95, 0.022, 0.04), MAT.steel, 0, 1.96, 0.215);
    for (let s = 0; s < 5; s++) {
      const sy = 0.095 + s * 0.37;
      addM(g, new THREE.BoxGeometry(0.94, 0.022, 0.39), MAT.whiteMatte, 0, sy, -0.01);
      addBinders(g, -0.45, s === 2 ? 0.16 : 0.45, sy + 0.011, 0.01);
    }
    const mkGlassDoor = (xOff, zOff) => {
      const dg = new THREE.Group(); dg.position.set(xOff, 1.03, zOff);
      addM(dg, new THREE.BoxGeometry(0.47, 1.84, 0.012), MAT.glassClear, 0, 0, 0);
      // Aluminiowa ramka wokół tafli szkła
      addM(dg, new THREE.BoxGeometry(0.47, 0.028, 0.018), MAT.steel, 0, 0.906, 0);
      addM(dg, new THREE.BoxGeometry(0.47, 0.028, 0.018), MAT.steel, 0, -0.906, 0);
      addM(dg, new THREE.BoxGeometry(0.024, 1.784, 0.018), MAT.steel, -0.223, 0, 0);
      addM(dg, new THREE.BoxGeometry(0.024, 1.784, 0.018), MAT.steel, 0.223, 0, 0);
      addM(dg, new THREE.BoxGeometry(0.018, 0.16, 0.026), MAT.chrome, xOff > 0 ? 0.18 : -0.18, 0, 0.012);
      return dg;
    };
    const slideL = mkGlassDoor(-0.23, 0.205);
    const slideR = mkGlassDoor(0.23, 0.228);
    g.add(slideL, slideR);
    return { group: g, anim: { slideL, slideR }, w: 1.0, d: 0.48 };
  }

  function buildLockerBHP() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const innerMat = getColorMat(0x475569);
    // Cokół + pusta komora górna-prawa + 3 pozostałe segmenty z wyraźną ramką
    addM(g, new THREE.BoxGeometry(0.84, 0.08, 0.48), MAT.ral7016, 0, 0.04, 0);
    // Lewa kolumna i dolna prawa komora (pełny front za drzwiami)
    addM(g, new THREE.BoxGeometry(0.42, 1.82, 0.48), MAT.ral7035, -0.21, 0.99, 0);
    addM(g, new THREE.BoxGeometry(0.42, 0.91, 0.48), MAT.ral7035, 0.21, 0.535, 0);
    // ★ PUSTA góra-prawa komora za otwieranymi drzwiczkami!
    const cab = new THREE.Group(); cab.position.set(0.21, 1.445, 0);
    addHollowBox(cab, 0.42, 0.91, 0.48, 0, 0.022, MAT.ral7035, innerMat);
    addM(cab, new THREE.BoxGeometry(0.36, 0.02, 0.42), MAT.ral7035, 0, 0.2, -0.01); // półka górna
    addM(cab, new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), MAT.chrome, 0, 0.14, 0.02, 0, 0, Math.PI / 2); // drążek
    addM(cab, new THREE.SphereGeometry(0.095, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), getColorMat(0xeab308), -0.05, 0.21, 0.02); // kask w szafce!
    addM(cab, new THREE.BoxGeometry(0.18, 0.12, 0.16), getColorMat(0x1d4ed8), 0.06, -0.34, 0); // pudełko na kable/smycz
    g.add(cab);

    const doorPivot = new THREE.Group(); doorPivot.position.set(0.02, 0.995, 0.252);
    addM(doorPivot, new THREE.BoxGeometry(0.385, 0.87, 0.022), MAT.ral7035, 0.192, 0.445, 0);
    addM(doorPivot, new THREE.CylinderGeometry(0.013, 0.013, 0.016, 10), MAT.chrome, 0.34, 0.445, 0.018, Math.PI / 2, 0, 0);
    addM(doorPivot, new THREE.BoxGeometry(0.085, 0.04, 0.008), MAT.whiteMatte, 0.19, 0.78, 0.014);
    for (let v = 0; v < 4; v++) addM(doorPivot, new THREE.BoxGeometry(0.22, 0.012, 0.008), MAT.ral7016, 0.19, 0.12 + v * 0.026, 0.014);
    addHinges(doorPivot, 0.008, 0.008, [0.16, 0.72]);
    g.add(doorPivot);

    [[-0.21, 0.535], [0.21, 0.535], [-0.21, 1.445]].forEach(([cx, cy]) => {
      addM(g, new THREE.BoxGeometry(0.385, 0.87, 0.022), MAT.ral7035, cx, cy, 0.252);
      addM(g, new THREE.CylinderGeometry(0.013, 0.013, 0.016, 10), MAT.chrome, cx + 0.145, cy, 0.266, Math.PI / 2, 0, 0);
      addM(g, new THREE.BoxGeometry(0.085, 0.04, 0.008), MAT.whiteMatte, cx, cy + 0.34, 0.266);
      for (let v = 0; v < 4; v++) addM(g, new THREE.BoxGeometry(0.22, 0.012, 0.008), MAT.ral7016, cx, cy - 0.32 + v * 0.026, 0.266);
    });
    return { group: g, anim: { doorPivot }, w: 0.84, d: 0.5 };
  }

  function buildLateralFile4() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const innerMat = getColorMat(0x1e293b);
    addHollowBox(g, 1.0, 1.24, 0.48, 0.7, 0.028, MAT.ral7016, innerMat);
    addM(g, new THREE.BoxGeometry(1.02, 0.08, 0.46), MAT.darkMetal, 0, 0.04, 0);
    // Prowadnice kulkowe w środku dla 3. szuflady
    [-0.46, 0.46].forEach((rx) => addM(g, new THREE.BoxGeometry(0.018, 0.024, 0.42), MAT.steel, rx, 0.8, 0.01));
    // ★ Pusta wysuwana szuflada z teczkami wiszącymi!
    const drawPivot = new THREE.Group(); drawPivot.position.set(0, 0.8, 0.01);
    addDrawerBox(drawPivot, 0.91, 0.24, 0.41, MAT.ral7016, MAT.darkMetal, MAT.chrome, 0.236, 0.28);
    [0xfacc15, 0x38bdf8, 0x4ade80, 0xf87171, 0xa855f7].forEach((c, fi) => {
      addM(drawPivot, new THREE.BoxGeometry(0.84, 0.2, 0.012), getColorMat(c), 0, 0.015, -0.1 + fi * 0.06);
      addM(drawPivot, new THREE.BoxGeometry(0.14, 0.036, 0.014), MAT.whiteMatte, -0.25 + (fi % 3) * 0.22, 0.125, -0.1 + fi * 0.06);
    });
    g.add(drawPivot);
    [0.2, 0.5, 1.1].forEach((dy) => {
      addM(g, new THREE.BoxGeometry(0.955, 0.275, 0.024), MAT.ral7016, 0, dy, 0.246);
      addM(g, new THREE.BoxGeometry(0.28, 0.016, 0.028), MAT.chrome, 0, dy + 0.04, 0.268);
      addM(g, new THREE.BoxGeometry(0.1, 0.034, 0.008), MAT.whiteMatte, 0, dy - 0.05, 0.26);
    });
    return { group: g, anim: { drawer: drawPivot, baseZ: 0.01 }, w: 1.0, d: 0.5 };
  }

  function buildMapCabinetA0() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const innerMat = getColorMat(0x334155);
    addHollowBox(g, 1.36, 0.84, 0.95, 0.5, 0.028, MAT.ral7035, innerMat);
    addM(g, new THREE.BoxGeometry(1.38, 0.08, 0.92), MAT.ral7016, 0, 0.04, 0);
    [-0.64, 0.64].forEach((rx) => addM(g, new THREE.BoxGeometry(0.018, 0.018, 0.86), MAT.steel, rx, 0.815, 0));
    const drawPivot = new THREE.Group(); drawPivot.position.set(0, 0.815, 0);
    addDrawerBox(drawPivot, 1.25, 0.072, 0.86, MAT.ral7035, MAT.darkMetal, MAT.chrome, 0.486, 0.2);
    addM(drawPivot, new THREE.PlaneGeometry(1.16, 0.76), (MAT._mBlue || (MAT._mBlue = new THREE.MeshLambertMaterial({ map: TEX.blueprintA0, side: THREE.DoubleSide }))), 0, 0.005, 0.0, -Math.PI / 2, 0, 0);
    addM(drawPivot, new THREE.BoxGeometry(0.11, 0.034, 0.008), MAT.whiteMatte, 0, 0, 0.502);
    g.add(drawPivot);
    for (let i = 0; i < 6; i++) {
      const dy = 0.145 + i * 0.111;
      addM(g, new THREE.BoxGeometry(1.31, 0.092, 0.022), MAT.ral7035, 0, dy, 0.486);
      [-0.42, 0.42].forEach((hx) => addM(g, new THREE.BoxGeometry(0.16, 0.016, 0.026), MAT.chrome, hx, dy, 0.51));
      addM(g, new THREE.BoxGeometry(0.11, 0.032, 0.008), MAT.whiteMatte, 0, dy, 0.5);
    }
    return { group: g, anim: { drawer: drawPivot, baseZ: 0 }, w: 1.38, d: 0.98 };
  }

  function buildRollingPedestal(colorKey = "ral9016", cushion = false) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const inner = new THREE.Group();
    g.add(inner);
    const bodyMat = MAT[colorKey] || MAT.ral9016;
    const recessMat = getColorMat(0x334155);
    [-0.155, 0.155].forEach((cx) => [-0.19, 0.19].forEach((cz) => addCaster(inner, cx, cz, 0.026)));
    // ★ Pusty korpus z prowadnicami
    addHollowBox(inner, 0.42, 0.525, 0.52, 0.317, 0.02, bodyMat, recessMat);
    [-0.185, 0.185].forEach((rx) => addM(inner, new THREE.BoxGeometry(0.012, 0.016, 0.44), MAT.steel, rx, 0.48, 0.01));
    // Górna szuflada z organizerem na długopisy i karteczkami!
    const topDrawer = new THREE.Group(); topDrawer.position.set(0, 0.485, 0.01);
    addDrawerBox(topDrawer, 0.365, 0.11, 0.43, bodyMat, MAT.darkMetal, MAT.chrome, 0.25, 0.14);
    addM(topDrawer, new THREE.BoxGeometry(0.055, 0.012, 0.15), getColorMat(0x2563eb), -0.07, -0.03, 0.08);
    addM(topDrawer, new THREE.BoxGeometry(0.012, 0.012, 0.14), getColorMat(0xef4444), -0.02, -0.03, 0.09);
    addM(topDrawer, new THREE.BoxGeometry(0.07, 0.022, 0.07), getColorMat(0xfde047), 0.08, -0.025, 0.11);
    inner.add(topDrawer);
    [0.155, 0.318].forEach((dy) => {
      addM(inner, new THREE.BoxGeometry(0.395, 0.145, 0.022), bodyMat, 0, dy, 0.272);
      addM(inner, new THREE.BoxGeometry(0.14, 0.016, 0.026), MAT.chrome, 0, dy + 0.015, 0.292);
      [-0.06, 0.06].forEach((hx) => addM(inner, new THREE.BoxGeometry(0.014, 0.014, 0.016), MAT.chrome, hx, dy + 0.015, 0.282));
    });
    // Zamek bębenkowy na górnej ramce (nad wysuwaną szufladą)
    addM(inner, new THREE.CylinderGeometry(0.011, 0.011, 0.01, 10), MAT.chrome, 0.16, 0.566, 0.264, Math.PI / 2, 0, 0);
    if (cushion) addM(inner, new THREE.BoxGeometry(0.43, 0.055, 0.53), MAT.cushionGray, 0, 0.608, 0);
    return { group: g, anim: { unit: inner, drawer: topDrawer, baseZ: 0.01 }, w: 0.45, d: 0.55 };
  }

  function buildCredenza() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const innerMat = getColorMat(0x475569);
    const shelfMat = getColorMat(0xdbe2ea);
    // ★ Prawdziwa 3-komorowa komoda (plecy, boki, dno, 2 przegrody pionowe, półki, zawiasy, zawartość i uchwyty na wszystkich szufladach!)
    addHollowBox(g, 1.48, 0.64, 0.42, 0.44, 0.024, MAT.ral9016, innerMat);
    // Dwie pionowe przegrody dzielące: LEWA | SZUFLADY | PRAWA
    addM(g, new THREE.BoxGeometry(0.022, 0.592, 0.39), shelfMat, -0.25, 0.44, -0.005);
    addM(g, new THREE.BoxGeometry(0.022, 0.592, 0.39), shelfMat, 0.25, 0.44, -0.005);
    // Dębowy blat z obrzeżem i lekkim nawisem
    addM(g, new THREE.BoxGeometry(1.54, 0.038, 0.46), MAT.oak, 0, 0.779, 0.008);
    // 4 stożkowe metalowe nogi z gumowymi stopkami
    [-0.64, 0.64].forEach((lx) => [-0.14, 0.14].forEach((lz) => {
      addM(g, new THREE.CylinderGeometry(0.02, 0.015, 0.113, 7), MAT.darkMetal, lx, 0.062, lz);
      addM(g, new THREE.CylinderGeometry(0.017, 0.017, 0.012, 10), MAT.rubber, lx, 0.006, lz);
    }));
    // Lewa komora: półka + segregatory + ryza papieru POLSPEED A4!
    addM(g, new THREE.BoxGeometry(0.47, 0.02, 0.37), shelfMat, -0.495, 0.44, -0.008);
    addBinders(g, -0.71, -0.35, 0.45, -0.02);
    addM(g, new THREE.BoxGeometry(0.24, 0.14, 0.3), (MAT._mPaper || (MAT._mPaper = new THREE.MeshLambertMaterial({ map: TEX.paperReam }))), -0.49, 0.215, 0.0);
    // Prawa komora: półka + puszka kawy + kubki + zapasowy toner + teczki!
    addM(g, new THREE.BoxGeometry(0.47, 0.02, 0.37), shelfMat, 0.495, 0.44, -0.008);
    addM(g, new THREE.BoxGeometry(0.32, 0.12, 0.22), MAT.plasticDark, 0.49, 0.205, 0.0); // zapasowy toner
    addM(g, new THREE.BoxGeometry(0.22, 0.05, 0.224), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.49, 0.205, 0.0);
    addM(g, new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), getColorMat(0x78350f), 0.39, 0.52, -0.01); // kawa
    addM(g, new THREE.CylinderGeometry(0.036, 0.03, 0.083, 7), MAT.whiteMatte, 0.55, 0.493, 0.04); // kubek
    addM(g, new THREE.CylinderGeometry(0.036, 0.03, 0.083, 7), getColorMat(0x0284c7), 0.64, 0.493, -0.04); // kubek 2
    // Skrzydła drzwiowe z prawdziwymi zawiasami i czarnymi uchwytami
    const doorL = new THREE.Group(); doorL.position.set(-0.72, 0.44, 0.222);
    addM(doorL, new THREE.BoxGeometry(0.46, 0.6, 0.022), MAT.whiteMatte, 0.23, 0, 0);
    addM(doorL, new THREE.BoxGeometry(0.016, 0.14, 0.026), MAT.darkMetal, 0.415, 0.08, 0.022);
    addHinges(doorL, 0.008, -0.004, [-0.18, 0.18]);
    const doorR = new THREE.Group(); doorR.position.set(0.72, 0.44, 0.222);
    addM(doorR, new THREE.BoxGeometry(0.46, 0.6, 0.022), MAT.whiteMatte, -0.23, 0, 0);
    addM(doorR, new THREE.BoxGeometry(0.016, 0.14, 0.026), MAT.darkMetal, -0.415, 0.08, 0.022);
    addHinges(doorR, -0.008, -0.004, [-0.18, 0.18]);
    g.add(doorL, doorR);
    // Środkowa kolumna: 2 dolne szuflady Z UCHWYTAMI + wysuwana górna szuflada z organizerem!
    [0.24, 0.44].forEach((dy) => {
      addM(g, new THREE.BoxGeometry(0.468, 0.184, 0.022), MAT.whiteMatte, 0, dy, 0.222);
      addM(g, new THREE.BoxGeometry(0.18, 0.016, 0.026), MAT.darkMetal, 0, dy + 0.015, 0.244);
      [-0.075, 0.075].forEach((hx) => addM(g, new THREE.BoxGeometry(0.014, 0.014, 0.016), MAT.darkMetal, hx, dy + 0.015, 0.234));
    });
    const drawer = new THREE.Group(); drawer.position.set(0, 0.64, 0.02);
    addDrawerBox(drawer, 0.445, 0.16, 0.36, MAT.whiteMatte, shelfMat, MAT.darkMetal, 0.196, 0.18);
    addM(drawer, new THREE.BoxGeometry(0.06, 0.014, 0.16), getColorMat(0x2563eb), -0.08, -0.05, 0.02);
    addM(drawer, new THREE.BoxGeometry(0.08, 0.026, 0.08), getColorMat(0xfde047), 0.08, -0.045, 0.04);
    g.add(drawer);
    return { group: g, anim: { doorL, doorR, drawer, baseZ: 0.02 }, w: 1.54, d: 0.48 };
  }

  function buildWarehouseRack() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const W = 1.9, H = 2.15, D = 0.58;
    [-W / 2, W / 2].forEach((px) => [-D / 2, D / 2].forEach((pz) => addM(g, new THREE.BoxGeometry(0.055, H, 0.055), MAT.rackBlue, px, H / 2, pz)));
    [0.22, 0.84, 1.46, 2.04].forEach((sy) => {
      addM(g, new THREE.BoxGeometry(W, 0.055, 0.04), MAT.rackOrange, 0, sy, D / 2);
      addM(g, new THREE.BoxGeometry(W, 0.055, 0.04), MAT.rackOrange, 0, sy, -D / 2);
      addM(g, new THREE.BoxGeometry(W - 0.04, 0.025, D - 0.04), MAT.mdf, 0, sy + 0.032, 0);
    });
    const slideBox = addM(g, new THREE.BoxGeometry(0.48, 0.34, 0.44), new THREE.MeshLambertMaterial({ map: TEX.cartonLabel("MIKROTIK", "CRS / ZAPAS") }), -0.42, 1.06, 0);
    addM(g, new THREE.BoxGeometry(0.32, 0.26, 0.42), (MAT._mPaper || (MAT._mPaper = new THREE.MeshLambertMaterial({ map: TEX.paperReam }))), 0.22, 1.02, 0);
    addM(g, new THREE.BoxGeometry(0.36, 0.28, 0.44), new THREE.MeshLambertMaterial({ map: TEX.bankerBox("RODO 2025") }), -0.48, 1.65, 0);
    addM(g, new THREE.BoxGeometry(0.46, 0.34, 0.42), new THREE.MeshLambertMaterial({ map: TEX.cartonLabel("UPS APC", "BATERIE", true) }), 0.38, 0.44, 0);
    return { group: g, anim: { slideBox, baseZ: 0 }, w: 1.95, d: 0.62 };
  }

  function buildBankerBox(txt = "AKTA 2026") {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const boxMat = new THREE.MeshLambertMaterial({ map: TEX.bankerBox(txt) });
    addHollowBox(g, 0.36, 0.28, 0.44, 0.14, 0.018, boxMat, MAT.cardboard, true);
    // Teczki w środku widoczne po zdjęciu pokrywy!
    [0x1d4ed8, 0xfacc15, 0x16a34a, 0xe2e8f0, 0xdc2626].forEach((c, i) => {
      addM(g, new THREE.BoxGeometry(0.3, 0.21, 0.018), getColorMat(c), 0, 0.13, -0.14 + i * 0.068);
    });
    const lid = new THREE.Group(); lid.position.set(0, 0.28, -0.22);
    addM(lid, new THREE.BoxGeometry(0.38, 0.04, 0.46), MAT.whiteMatte, 0, 0.02, 0.22);
    g.add(lid);
    return { group: g, anim: { lid }, w: 0.4, d: 0.48 };
  }

  function buildEuroCrate() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.6, 0.03, 0.4), MAT.euroBlue, 0, 0.015, 0);
    [-0.285, 0.285].forEach((sx) => addM(g, new THREE.BoxGeometry(0.03, 0.26, 0.4), MAT.euroBlue, sx, 0.16, 0));
    [-0.185, 0.185].forEach((sz) => addM(g, new THREE.BoxGeometry(0.54, 0.26, 0.03), MAT.euroBlue, 0, 0.16, sz));
    const cables = new THREE.Group(); cables.position.set(0, 0.2, 0);
    [0xfacc15, 0x38bdf8, 0xef4444].forEach((c, i) => addM(cables, new THREE.TorusGeometry(0.09, 0.016, 6, 14), getColorMat(c), -0.12 + i * 0.12, 0, 0, Math.PI / 2 - 0.2, i * 0.4, 0));
    g.add(cables);
    return { group: g, anim: { cables }, w: 0.62, d: 0.44 };
  }

  function buildPlatformCart() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const cart = new THREE.Group(); g.add(cart);
    [-0.34, 0.34].forEach((cx) => [-0.22, 0.22].forEach((cz) => addCaster(cart, cx, cz, 0.052)));
    addM(cart, new THREE.BoxGeometry(0.86, 0.045, 0.54), MAT.rackBlue, 0, 0.13, 0);
    [-0.23, 0.23].forEach((hz) => addM(cart, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), MAT.chrome, -0.39, 0.52, hz));
    addM(cart, new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), MAT.chrome, -0.39, 0.9, 0, Math.PI / 2, 0, 0);
    addM(cart, new THREE.BoxGeometry(0.46, 0.34, 0.4), new THREE.MeshLambertMaterial({ map: TEX.cartonLabel("DOSTAWA", "IT / DPD") }), 0.1, 0.32, 0);
    return { group: g, anim: { cart }, w: 0.92, d: 0.6 };
  }

  function buildPalletStack() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) addM(g, new THREE.BoxGeometry(1.2, 0.022, 0.14), MAT.palletWood, 0, 0.132, -0.32 + i * 0.16);
    [-0.52, 0, 0.52].forEach((bx) => [-0.32, 0.32].forEach((bz) => addM(g, new THREE.BoxGeometry(0.14, 0.1, 0.14), MAT.palletWood, bx, 0.072, bz)));
    addM(g, new THREE.BoxGeometry(0.5, 0.4, 0.5), new THREE.MeshLambertMaterial({ map: TEX.cartonLabel("PC DELL", "×4 SZT", true) }), -0.26, 0.344, 0);
    addM(g, new THREE.BoxGeometry(0.44, 0.34, 0.44), new THREE.MeshLambertMaterial({ map: TEX.cartonLabel("ROLKI A0", "CANON") }), 0.28, 0.314, 0);
    const topLid = new THREE.Group(); topLid.position.set(-0.26, 0.544, -0.24);
    addM(topLid, new THREE.BoxGeometry(0.5, 0.025, 0.26), MAT.cardboard, 0, 0.012, 0.13);
    g.add(topLid);
    return { group: g, anim: { lid: topLid }, w: 1.24, d: 0.84 };
  }

  function buildMFPFinisher() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.59, 0.72, 0.69), MAT.ral7016, -0.22, 0.36, 0);
    for (let i = 0; i < 4; i++) addM(g, new THREE.BoxGeometry(0.53, 0.145, 0.025), MAT.ral7016, -0.22, 0.11 + i * 0.165, 0.352);
    const tray = new THREE.Group(); tray.position.set(-0.22, 0.6, 0);
    addM(tray, new THREE.BoxGeometry(0.52, 0.12, 0.62), MAT.darkMetal, 0, 0, 0);
    addM(tray, new THREE.BoxGeometry(0.4, 0.05, 0.5), MAT.whiteMatte, 0, 0.02, 0.02);
    addM(tray, new THREE.BoxGeometry(0.53, 0.145, 0.025), MAT.ral7016, 0, 0, 0.352);
    addM(tray, new THREE.BoxGeometry(0.18, 0.02, 0.028), MAT.chrome, 0, 0.01, 0.368);
    g.add(tray);
    addM(g, new THREE.BoxGeometry(0.59, 0.22, 0.69), MAT.ral9016, -0.22, 0.83, 0);
    addM(g, new THREE.BoxGeometry(0.61, 0.14, 0.69), MAT.ral9016, -0.22, 1.1, 0);
    const pan = new THREE.Group(); pan.position.set(0.02, 1.17, 0.38); pan.rotation.set(-0.48, -0.18, 0);
    addM(pan, new THREE.BoxGeometry(0.26, 0.17, 0.022), MAT.plasticDark, 0, 0, 0);
    addM(pan, new THREE.PlaneGeometry(0.23, 0.14), new THREE.MeshBasicMaterial({ map: TEX.screenZabbix }), 0, 0, 0.014);
    g.add(pan);
    addM(g, new THREE.BoxGeometry(0.48, 1.05, 0.62), MAT.ral7016, 0.32, 0.525, 0);
    const stack = addM(g, new THREE.BoxGeometry(0.32, 0.06, 0.28), MAT.whiteMatte, 0.72, 0.66, 0);
    addM(g, new THREE.BoxGeometry(0.38, 0.025, 0.4), MAT.ral7016, 0.74, 0.62, 0, 0, 0, -0.12);
    const paper = addM(g, new THREE.BoxGeometry(0.30, 0.003, 0.21), MAT.whiteMatte, 0.41, 0.71, 0);
    paper.visible = false;
    return { group: g, anim: { tray, stack, paper, baseZ: 0 }, w: 1.55, d: 0.78 };
  }

  function buildDesktopPrinterToner() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Pusta w środku komora tonera z wałkiem bębna (otwarta od góry!)
    addHollowBox(g, 0.44, 0.24, 0.4, 0.12, 0.024, MAT.ral9016, MAT.plasticDark, true);
    addM(g, new THREE.BoxGeometry(0.38, 0.07, 0.03), MAT.darkMetal, 0, 0.06, 0.2);
    addM(g, new THREE.BoxGeometry(0.14, 0.014, 0.018), MAT.chrome, 0, 0.06, 0.22);
    addM(g, new THREE.CylinderGeometry(0.022, 0.022, 0.3, 10), getColorMat(0x0ea5e9), 0, 0.16, -0.02, 0, 0, Math.PI / 2); // bęben światłoczuły
    const lid = new THREE.Group(); lid.position.set(0, 0.24, -0.18);
    addM(lid, new THREE.BoxGeometry(0.44, 0.04, 0.38), MAT.ral9016, 0, 0.02, 0.19);
    addM(lid, new THREE.BoxGeometry(0.12, 0.02, 0.06), MAT.darkMetal, 0.14, 0.042, 0.34); // mini panel
    g.add(lid);
    const toner = addM(g, new THREE.BoxGeometry(0.28, 0.075, 0.1), MAT.plasticDark, 0, 0.21, 0.04);
    addM(g, new THREE.BoxGeometry(0.26, 0.014, 0.245), MAT.darkMetal, 0, 0.134, 0.32);
    addM(g, new THREE.BoxGeometry(0.25, 0.02, 0.012), MAT.plasticDark, 0, 0.155, 0.2);
    const paper = addM(g, new THREE.BoxGeometry(0.21, 0.003, 0.26), MAT.whiteMatte, 0, 0.154, 0.07);
    paper.visible = false;
    const led = addM(g, new THREE.BoxGeometry(0.02, 0.014, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.16, 0.22, 0.208);
    return { group: g, anim: { lid, toner, paper, led, baseY: 0.21 }, w: 0.48, d: 0.48 };
  }

  function buildZebraPrinter() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    addHollowBox(g, 0.26, 0.14, 0.32, 0.07, 0.018, MAT.ral7016, MAT.plasticDark, true);
    addM(g, new THREE.CylinderGeometry(0.048, 0.048, 0.14, 14), MAT.whiteMatte, 0, 0.095, -0.02, 0, 0, Math.PI / 2); // rolka etykiet w środku!
    const lid = new THREE.Group(); lid.position.set(0, 0.14, -0.14);
    addM(lid, new THREE.BoxGeometry(0.26, 0.09, 0.3), MAT.plasticDark, 0, 0.045, 0.14);
    g.add(lid);
    const strip = addM(g, new THREE.PlaneGeometry(0.13, 0.18), new THREE.MeshLambertMaterial({ map: TEX.labelStrip, side: THREE.DoubleSide }), 0, 0.1, 0.2, -Math.PI * 0.34, 0, 0);
    return { group: g, anim: { lid, strip, baseZ: 0.2 }, w: 0.32, d: 0.42 };
  }

  function buildFlatbedScanner() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.36, 0.06, 0.48), MAT.ral9016, 0, 0.03, 0);
    addM(g, new THREE.PlaneGeometry(0.26, 0.38), MAT.glassClear, 0, 0.062, 0, -Math.PI / 2, 0, 0);
    const bar = addM(g, new THREE.BoxGeometry(0.25, 0.008, 0.025), new THREE.MeshBasicMaterial({ color: 0x22d3ee }), 0, 0.056, 0);
    const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.22);
    addM(lid, new THREE.BoxGeometry(0.36, 0.024, 0.48), MAT.ral9016, 0, 0.012, 0.22);
    g.add(lid);
    return { group: g, anim: { lid, bar }, w: 0.42, d: 0.52 };
  }

  function buildShredder() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    [-0.14, 0.14].forEach((cx) => [-0.11, 0.11].forEach((cz) => addCaster(g, cx, cz, 0.022)));
    addM(g, new THREE.BoxGeometry(0.38, 0.56, 0.28), MAT.plasticDark, 0, 0.33, 0);
    addM(g, new THREE.BoxGeometry(0.4, 0.11, 0.3), MAT.ral7016, 0, 0.65, 0);
    const sheet = addM(g, new THREE.BoxGeometry(0.21, 0.16, 0.006), MAT.whiteMatte, 0, 0.77, 0.01, -0.15, 0, 0);
    const led = addM(g, new THREE.BoxGeometry(0.022, 0.018, 0.012), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.13, 0.68, 0.152);
    return { group: g, anim: { sheet, led, baseY: 0.77 }, w: 0.44, d: 0.34 };
  }

  function buildUPSTower() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.24, 0.48, 0.56), MAT.plasticDark, 0, 0.24, 0);
    const led = addM(g, new THREE.BoxGeometry(0.18, 0.07, 0.014), new THREE.MeshBasicMaterial({ color: 0x16a34a }), 0, 0.39, 0.282);
    return { group: g, anim: { led }, w: 0.3, d: 0.6 };
  }

  function buildLaptop(style = "thinkpad") {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const baseMat = style === "ultrabook" ? MAT.silverAlu : style === "rugged" ? MAT.plasticDark : MAT.ral7016;
    const scrTex = style === "rugged" ? TEX.gisScreen : style === "ssh" ? TEX.sshScreen : style === "ultrabook" ? TEX.screenExcel : TEX.screenZabbix;
    addM(g, new THREE.BoxGeometry(0.36, style === "rugged" ? 0.042 : 0.02, 0.26), baseMat, 0, 0.014, 0);
    if (style === "rugged") {
      [[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]].forEach(([bx, bz]) => addM(g, new THREE.BoxGeometry(0.045, 0.05, 0.045), MAT.yellowRugged, bx, 0.025, bz));
    }
    addM(g, new THREE.PlaneGeometry(0.31, 0.11), new THREE.MeshBasicMaterial({ map: TEX.keyboard }), 0, style === "rugged" ? 0.038 : 0.026, -0.02, -Math.PI / 2, 0, 0);
    const lid = new THREE.Group(); lid.position.set(0, style === "rugged" ? 0.038 : 0.024, -0.12);
    addM(lid, new THREE.BoxGeometry(0.36, 0.24, 0.014), baseMat, 0, 0.12, 0);
    const scr = addM(lid, new THREE.PlaneGeometry(0.32, 0.2), new THREE.MeshBasicMaterial({ map: scrTex }), 0, 0.12, 0.009);
    lid.rotation.x = -0.32;
    g.add(lid);
    return { group: g, anim: { lid, scr, open: true }, w: 0.4, d: 0.34 };
  }

  function buildPlant(species = "monstera") {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const foliage = new THREE.Group();
    if (species === "monstera") {
      addM(g, new THREE.CylinderGeometry(0.22, 0.19, 0.36, 14), MAT.concretePot, 0, 0.18, 0);
      addM(g, new THREE.CylinderGeometry(0.19, 0.19, 0.03, 14), MAT.soil, 0, 0.35, 0);
      foliage.position.set(0, 0.36, 0);
      const lm = (MAT._mMonstera || (MAT._mMonstera = new THREE.MeshLambertMaterial({ map: TEX.monsteraLeaf, alphaTest: 0.4, side: THREE.DoubleSide })));
      for (let i = 0; i < 7; i++) {
        const sg = new THREE.Group(); sg.rotation.y = (i / 7) * Math.PI * 2; sg.rotation.x = 0.36 + (i % 2) * 0.2;
        addM(sg, new THREE.CylinderGeometry(0.01, 0.015, 0.56, 5), getColorMat(0x14532d), 0, 0.28, 0);
        addM(sg, new THREE.PlaneGeometry(0.4, 0.44), lm, 0, 0.6, 0.03, -0.78, 0, 0);
        foliage.add(sg);
      }
    } else if (species === "snake") {
      addM(g, new THREE.BoxGeometry(0.68, 0.38, 0.28), MAT.ceramicWhite, 0, 0.19, 0);
      addM(g, new THREE.BoxGeometry(0.62, 0.04, 0.22), MAT.pebbles, 0, 0.37, 0);
      foliage.position.set(0, 0.37, 0);
      const bm = (MAT._mSnake || (MAT._mSnake = new THREE.MeshLambertMaterial({ map: TEX.snakeLeaf, side: THREE.DoubleSide })));
      for (let i = 0; i < 10; i++) addM(foliage, new THREE.PlaneGeometry(0.08, 0.52 + (i % 3) * 0.1), bm, -0.24 + (i % 5) * 0.12, 0.26, i < 5 ? -0.04 : 0.04, (i % 2 - 0.5) * 0.14, 0, (i % 3 - 1) * 0.08);
    } else if (species === "palm") {
      addM(g, new THREE.CylinderGeometry(0.22, 0.15, 0.58, 14), MAT.ral7016, 0, 0.29, 0);
      foliage.position.set(0, 0.58, 0);
      const pm = getColorMat(0x15803d, THREE.DoubleSide);
      for (let f = 0; f < 7; f++) {
        const fg = new THREE.Group(); fg.rotation.y = (f / 7) * Math.PI * 2; fg.rotation.x = 0.34 + (f % 2) * 0.2;
        addM(fg, new THREE.CylinderGeometry(0.008, 0.013, 0.8, 5), pm, 0, 0.4, 0);
        for (let l = 0; l < 4; l++) {
          addM(fg, new THREE.PlaneGeometry(0.22, 0.045), pm, 0.1, 0.35 + l * 0.11, 0, 0, 0.2, -0.3);
          addM(fg, new THREE.PlaneGeometry(0.22, 0.045), pm, -0.1, 0.35 + l * 0.11, 0, 0, -0.2, 0.3);
        }
        foliage.add(fg);
      }
    } else if (species === "yucca") {
      addM(g, new THREE.CylinderGeometry(0.21, 0.15, 0.38, 14), MAT.terracotta, 0, 0.19, 0);
      foliage.position.set(0, 0.38, 0);
      addM(foliage, new THREE.CylinderGeometry(0.032, 0.042, 0.72, 8), getColorMat(0x6b4423), 0, 0.36, 0);
      const lm = getColorMat(0x166534, THREE.DoubleSide);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        addM(foliage, new THREE.PlaneGeometry(0.06, 0.32), lm, Math.sin(a) * 0.11, 0.76, Math.cos(a) * 0.11, 0.85, a, 0);
      }
    } else {
      // zamiokulkas / peace lily
      addM(g, new THREE.CylinderGeometry(0.18, 0.14, 0.3, 12), MAT.ceramicSage, 0, 0.15, 0);
      foliage.position.set(0, 0.3, 0);
      const zm = getColorMat(0x064e3b);
      for (let st = 0; st < 6; st++) {
        const sg = new THREE.Group(); sg.rotation.set(0.3, (st / 6) * Math.PI * 2, 0);
        addM(sg, new THREE.CylinderGeometry(0.008, 0.011, 0.5, 5), zm, 0, 0.25, 0);
        for (let p = 0; p < 3; p++) {
          addM(sg, new THREE.SphereGeometry(0.038, 6, 6), zm, 0.045, 0.2 + p * 0.11, 0).scale.set(1, 0.25, 0.6);
          addM(sg, new THREE.SphereGeometry(0.038, 6, 6), zm, -0.045, 0.2 + p * 0.11, 0).scale.set(1, 0.25, 0.6);
        }
        foliage.add(sg);
      }
    }
    g.add(foliage);
    const drops = [];
    for (let i = 0; i < 4; i++) {
      const dm = addM(g, new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), (i - 1.5) * 0.06, 0.9, 0);
      dm.visible = false; drops.push(dm);
    }
    return { group: g, anim: { foliage, drops }, w: 0.65, d: 0.65 };
  }

  function buildWaterCooler() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.34, 0.98, 0.36), MAT.ral9016, 0, 0.49, 0);
    addM(g, new THREE.BoxGeometry(0.28, 0.2, 0.16), MAT.plasticDark, 0, 0.74, 0.11);
    addM(g, new THREE.BoxGeometry(0.03, 0.04, 0.04), MAT.fireRed, -0.06, 0.78, 0.17);
    addM(g, new THREE.BoxGeometry(0.03, 0.04, 0.04), getColorMat(0x0284c7), 0.06, 0.78, 0.17);
    const bottle = addM(g, new THREE.CylinderGeometry(0.135, 0.135, 0.36, 16), MAT.glassWater, 0, 1.2, 0);
    const stream = addM(g, new THREE.CylinderGeometry(0.009, 0.009, 0.14, 6), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.06, 0.7, 0.17);
    stream.visible = false;
    const cup = addM(g, new THREE.CylinderGeometry(0.03, 0.022, 0.08, 8), MAT.whiteMatte, 0.06, 0.64, 0.17);
    cup.visible = false;
    return { group: g, anim: { bottle, stream, cup }, w: 0.42, d: 0.42 };
  }

  function buildMicrowave() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const cavMat = getColorMat(0xe2e8f0);
    // Pusta komora kuchenki + panel sterowania po prawej!
    addHollowBox(g, 0.38, 0.3, 0.38, 0.15, 0.02, MAT.ral9016, cavMat);
    g.children.forEach((c) => { c.position.x -= 0.06; });
    addM(g, new THREE.BoxGeometry(0.12, 0.3, 0.38), MAT.ral9016, 0.19, 0.15, 0);
    addM(g, new THREE.BoxGeometry(0.08, 0.04, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.19, 0.23, 0.194);
    addM(g, new THREE.CylinderGeometry(0.018, 0.018, 0.018, 12), MAT.chrome, 0.19, 0.13, 0.198, Math.PI / 2, 0, 0);
    addM(g, new THREE.CylinderGeometry(0.11, 0.11, 0.01, 16), MAT.glassClear, -0.06, 0.032, 0); // szklany talerz
    const light = addM(g, new THREE.BoxGeometry(0.32, 0.22, 0.28), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.22 }), -0.06, 0.15, 0);
    light.visible = false;
    const meal = addM(g, new THREE.BoxGeometry(0.16, 0.07, 0.12), getColorMat(0x10b981), -0.06, 0.075, 0);
    meal.visible = false;
    const door = new THREE.Group(); door.position.set(-0.25, 0.15, 0.194);
    // Ramka drzwiczek + półprzezroczysta szyba + rączka
    addM(door, new THREE.BoxGeometry(0.38, 0.036, 0.018), MAT.plasticDark, 0.19, 0.126, 0);
    addM(door, new THREE.BoxGeometry(0.38, 0.036, 0.018), MAT.plasticDark, 0.19, -0.126, 0);
    addM(door, new THREE.BoxGeometry(0.036, 0.216, 0.018), MAT.plasticDark, 0.018, 0, 0);
    addM(door, new THREE.BoxGeometry(0.036, 0.216, 0.018), MAT.plasticDark, 0.362, 0, 0);
    addM(door, new THREE.BoxGeometry(0.31, 0.22, 0.008), MAT.glassClear, 0.19, 0, 0);
    addM(door, new THREE.BoxGeometry(0.016, 0.16, 0.024), MAT.chrome, 0.34, 0, 0.02);
    g.add(door);
    return { group: g, anim: { door, light, meal }, w: 0.54, d: 0.44 };
  }

  function buildMiniFridge() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const innerMat = getColorMat(0xf8fafc);
    // ★ Pusta lodówka z półkami, mlekiem, wodą, jogurtem i światłem LED!
    addHollowBox(g, 0.56, 0.84, 0.54, 0.42, 0.032, MAT.silverAlu, innerMat);
    addM(g, new THREE.BoxGeometry(0.49, 0.014, 0.44), MAT.glassClear, 0, 0.32, 0);
    addM(g, new THREE.BoxGeometry(0.49, 0.014, 0.44), MAT.glassClear, 0, 0.56, 0);
    // Produkty w środku
    addM(g, new THREE.BoxGeometry(0.09, 0.2, 0.09), getColorMat(0xf8fafc), -0.14, 0.43, -0.04); // mleko
    addM(g, new THREE.BoxGeometry(0.092, 0.06, 0.092), getColorMat(0x0284c7), -0.14, 0.46, -0.04);
    addM(g, new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), MAT.glassWater, 0.1, 0.44, -0.02); // butelka wody
    addM(g, new THREE.BoxGeometry(0.16, 0.08, 0.14), getColorMat(0x10b981), 0, 0.61, 0.02); // meal-prep
    addM(g, new THREE.CylinderGeometry(0.04, 0.032, 0.073, 7), getColorMat(0xf472b6), -0.14, 0.61, 0.05); // jogurt
    const light = addM(g, new THREE.BoxGeometry(0.18, 0.02, 0.08), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }), 0, 0.79, 0.08);
    light.visible = false;
    const door = new THREE.Group(); door.position.set(0.27, 0.42, 0.274);
    addM(door, new THREE.BoxGeometry(0.54, 0.82, 0.03), MAT.silverAlu, -0.27, 0, 0);
    addM(door, new THREE.BoxGeometry(0.49, 0.76, 0.01), MAT.rubber, -0.27, 0, -0.02); // uszczelka
    addM(door, new THREE.BoxGeometry(0.42, 0.02, 0.08), MAT.whiteMatte, -0.27, -0.14, -0.06); // balkonik drzwi
    addM(door, new THREE.BoxGeometry(0.022, 0.22, 0.034), MAT.chrome, -0.49, 0.18, 0.025);
    g.add(door);
    return { group: g, anim: { door, light }, w: 0.6, d: 0.6 };
  }

  function buildRecyclingBins() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const lids = [];
    [
      { x: -0.35, c: 0x1d4ed8, lbl: "PAPIER", col: "#1d4ed8" },
      { x: 0.0, c: 0xeab308, lbl: "PLASTIK", col: "#eab308" },
      { x: 0.35, c: 0x18181b, lbl: "ZMIESZ.", col: "#18181b" }
    ].forEach((b) => {
      const bin = new THREE.Group(); bin.position.set(b.x, 0, 0);
      addHollowBox(bin, 0.31, 0.64, 0.35, 0.32, 0.018, MAT.ral7035, MAT.plasticDark, true);
      const lid = new THREE.Group(); lid.position.set(0, 0.64, -0.17);
      addM(lid, new THREE.BoxGeometry(0.33, 0.06, 0.37), getColorMat(b.c), 0, 0.03, 0.17);
      addM(lid, new THREE.BoxGeometry(0.18, 0.018, 0.05), MAT.darkMetal, 0, 0.065, 0.28);
      bin.add(lid); lids.push(lid);
      addM(bin, new THREE.PlaneGeometry(0.25, 0.18), new THREE.MeshBasicMaterial({ map: TEX.binLabel(b.lbl, b.col) }), 0, 0.44, 0.18);
      g.add(bin);
    });
    return { group: g, anim: { lids }, w: 1.1, d: 0.44 };
  }

  function buildWhiteboard() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    [-0.56, 0.56].forEach((lx) => {
      addM(g, new THREE.BoxGeometry(0.04, 0.04, 0.54), MAT.darkMetal, lx, 0.08, 0);
      addM(g, new THREE.BoxGeometry(0.036, 1.7, 0.036), MAT.silverAlu, lx, 0.94, 0);
    });
    const board = new THREE.Group(); board.position.set(0, 1.38, 0);
    addM(board, new THREE.BoxGeometry(1.24, 0.86, 0.04), MAT.silverAlu, 0, 0, 0);
    addM(board, new THREE.PlaneGeometry(1.16, 0.78), new THREE.MeshBasicMaterial({ map: TEX.whiteboard }), 0, 0, 0.024);
    const eraser = addM(board, new THREE.BoxGeometry(0.14, 0.06, 0.04), MAT.darkMetal, -0.25, -0.44, 0.06);
    g.add(board);
    return { group: g, anim: { board, eraser }, w: 1.3, d: 0.6 };
  }

  function buildConfTV() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    [-0.4, 0.4].forEach((lx) => {
      addM(g, new THREE.BoxGeometry(0.05, 0.05, 0.62), MAT.darkMetal, lx, 0.08, 0);
      addM(g, new THREE.CylinderGeometry(0.024, 0.024, 1.48, 8), MAT.darkMetal, lx * 0.55, 0.84, 0);
    });
    addM(g, new THREE.BoxGeometry(1.48, 0.86, 0.045), MAT.plasticDark, 0, 1.56, 0.03);
    const scrMat = new THREE.MeshBasicMaterial({ map: TEX.tvCall });
    addM(g, new THREE.PlaneGeometry(1.4, 0.79), scrMat, 0, 1.56, 0.056);
    const camLed = addM(g, new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0, 2.02, 0.065);
    return { group: g, anim: { scrMat, camLed, mode: 0, textures: [TEX.tvCall, TEX.screenZabbix, TEX.tvIdle] }, w: 1.55, d: 0.65 };
  }

  function buildFireExtinguishers() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    // Płaska płyta ścienna + znak GAŚNICA nad gaśnicami (bez podłogowego stojaka wystającego w korytarz!)
    addM(g, new THREE.BoxGeometry(0.76, 0.84, 0.022), MAT.ral9016, 0, 0.14, 0.011);
    addM(g, new THREE.BoxGeometry(0.78, 0.02, 0.03), MAT.darkMetal, 0, 0.56, 0.015);
    addM(g, new THREE.BoxGeometry(0.78, 0.02, 0.03), MAT.darkMetal, 0, -0.28, 0.015);
    addM(g, new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshBasicMaterial({ map: TEX.fireSign }), 0, 0.74, 0.014);

    // Gaśnica proszkowa ABC (6 kg) — zawieszona na uchwycie ściennym
    const abc = new THREE.Group(); abc.position.set(-0.18, -0.18, 0.125);
    addM(abc, new THREE.BoxGeometry(0.08, 0.04, 0.08), MAT.darkMetal, 0, 0.34, -0.09); // uchwyt ścienny
    addM(abc, new THREE.TorusGeometry(0.078, 0.008, 6, 14), MAT.darkMetal, 0, 0.24, -0.005, Math.PI / 2, 0, 0);
    addM(abc, new THREE.CylinderGeometry(0.072, 0.072, 0.38, 16), MAT.fireRed, 0, 0.19, 0);
    addM(abc, new THREE.SphereGeometry(0.072, 12, 8), MAT.fireRed, 0, 0.38, 0);
    addM(abc, new THREE.CylinderGeometry(0.02, 0.024, 0.03, 7), MAT.brass, 0, 0.455, 0); // zawór
    addM(abc, new THREE.CylinderGeometry(0.018, 0.018, 0.012, 10), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0, 0.455, 0.032, Math.PI / 2, 0, 0); // manometr
    addM(abc, new THREE.BoxGeometry(0.075, 0.018, 0.02), MAT.darkMetal, 0.02, 0.49, 0, 0, 0, 0.18); // dźwignia
    addM(abc, new THREE.CylinderGeometry(0.011, 0.011, 0.26, 8), MAT.rubber, -0.086, 0.28, 0.01, 0, 0, 0.08); // wąż

    // Gaśnica śniegowa CO₂ (5 kg) — wyższa, z krótkim czarnym dyfuzorem schowanym przy butli
    const co2 = new THREE.Group(); co2.position.set(0.18, -0.22, 0.12);
    addM(co2, new THREE.BoxGeometry(0.08, 0.04, 0.08), MAT.darkMetal, 0, 0.42, -0.085); // uchwyt ścienny
    addM(co2, new THREE.TorusGeometry(0.07, 0.008, 6, 14), MAT.darkMetal, 0, 0.28, -0.005, Math.PI / 2, 0, 0);
    addM(co2, new THREE.CylinderGeometry(0.065, 0.065, 0.52, 16), MAT.fireRed, 0, 0.26, 0);
    addM(co2, new THREE.SphereGeometry(0.065, 12, 8), MAT.fireRed, 0, 0.52, 0);
    addM(co2, new THREE.CylinderGeometry(0.02, 0.022, 0.053, 7), MAT.brass, 0, 0.59, 0);
    addM(co2, new THREE.BoxGeometry(0.07, 0.018, 0.02), MAT.darkMetal, -0.02, 0.625, 0, 0, 0, -0.18);
    addM(co2, new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), MAT.rubber, 0.078, 0.46, 0.01, 0, 0, -0.06);
    addM(co2, new THREE.ConeGeometry(0.036, 0.13, 7), MAT.rubber, 0.084, 0.29, 0.025, 0.08, 0, 0); // dysza CO₂ wzdłuż butli

    g.add(abc, co2);
    return { group: g, anim: { abc, co2 }, w: 0.78, d: 0.22 };
  }

  function buildAirPurifier() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.16, 0.18, 0.68, 18), MAT.ral9016, 0, 0.34, 0);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    addM(g, new THREE.TorusGeometry(0.12, 0.01, 6, 18), ringMat, 0, 0.692, 0, Math.PI / 2, 0, 0);
    return { group: g, anim: { ringMat, turbo: false }, w: 0.4, d: 0.4 };
  }

  function buildCoatRack() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.22, 0.24, 0.035, 16), MAT.darkMetal, 0, 0.018, 0);
    const pole = new THREE.Group(); pole.position.set(0, 0.035, 0);
    addM(pole, new THREE.CylinderGeometry(0.026, 0.03, 1.7, 10), MAT.darkMetal, 0, 0.85, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addM(pole, new THREE.BoxGeometry(0.02, 0.17, 0.02), MAT.darkMetal, Math.sin(a) * 0.09, 1.62 - (i % 2) * 0.16, Math.cos(a) * 0.09, 0.65, a, 0);
      addM(pole, new THREE.SphereGeometry(0.022, 6, 6), MAT.oak, Math.sin(a) * 0.14, 1.68 - (i % 2) * 0.16, Math.cos(a) * 0.14);
    }
    g.add(pole);
    return { group: g, anim: { pole }, w: 0.5, d: 0.5 };
  }

  function buildWallClock() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.CylinderGeometry(0.32, 0.32, 0.05, 22), MAT.darkMetal, 0, 0, 0, Math.PI / 2, 0, 0);
    addM(g, new THREE.CircleGeometry(0.29, 22), new THREE.MeshBasicMaterial({ map: TEX.clockFace }), 0, 0, 0.03);
    const hHand = new THREE.Group(); hHand.position.set(0, 0, 0.036);
    addM(hHand, new THREE.BoxGeometry(0.02, 0.14, 0.005), MAT.darkMetal, 0, 0.06, 0);
    const mHand = new THREE.Group(); mHand.position.set(0, 0, 0.042);
    addM(mHand, new THREE.BoxGeometry(0.014, 0.2, 0.005), MAT.darkMetal, 0, 0.09, 0);
    const sHand = new THREE.Group(); sHand.position.set(0, 0, 0.048);
    addM(sHand, new THREE.BoxGeometry(0.007, 0.22, 0.004), MAT.fireRed, 0, 0.09, 0);
    g.add(hHand, mHand, sHand);
    return { group: g, anim: { hHand, mHand, sHand }, w: 0.65, d: 0.12 };
  }

  function buildFramedArt(art, w = 2.0, h = 1.25) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x334155, emissive: 0x000000 });
    addM(g, new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), frameMat, 0, 0, 0.03);
    addM(g, new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.02), MAT.whiteMatte, 0, 0, 0.065);
    addM(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: art.tex }), 0, 0, 0.08);
    return { group: g, anim: { frameMat }, art };
  }

  function buildSpinChair() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sp = new THREE.Group(); sp.rotation.y = a;
      addM(sp, new THREE.BoxGeometry(0.04, 0.032, 0.28), MAT.chrome, 0, 0.075, 0.14);
      addM(sp, new THREE.CylinderGeometry(0.028, 0.028, 0.02, 8), MAT.rubber, 0, 0.028, 0.27, 0, 0, Math.PI / 2);
      g.add(sp);
    }
    addM(g, new THREE.CylinderGeometry(0.026, 0.034, 0.34, 10), MAT.darkMetal, 0, 0.25, 0);
    const seat = new THREE.Group(); seat.position.set(0, 0.44, 0);
    addM(seat, new THREE.BoxGeometry(0.48, 0.07, 0.46), MAT.meshFabric, 0, 0, 0);
    addM(seat, new THREE.BoxGeometry(0.44, 0.54, 0.055), MAT.meshFabric, 0, 0.34, -0.23, -0.09, 0, 0);
    addM(seat, new THREE.BoxGeometry(0.26, 0.11, 0.055), MAT.meshFabric, 0, 0.72, -0.25, 0.1, 0, 0);
    g.add(seat);
    return { group: g, anim: { seat }, w: 0.55, d: 0.55 };
  }

  function buildPowerStrip() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.32, 0.042, 0.085), MAT.whiteMatte, 0, 0.022, 0);
    for (let i = 0; i < 5; i++) addM(g, new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), MAT.plasticDark, -0.1 + i * 0.05, 0.044, 0);
    const sw = addM(g, new THREE.BoxGeometry(0.034, 0.018, 0.026), new THREE.MeshBasicMaterial({ color: 0xef4444 }), -0.135, 0.048, 0, 0, 0, 0.2);
    return { group: g, anim: { sw, on: true }, w: 0.34, d: 0.12 };
  }

  function buildErgonomicChairV2(headrest = true) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Podstawa 5-ramienna + kółka
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const spoke = new THREE.Group(); spoke.rotation.y = a;
      addM(spoke, new THREE.BoxGeometry(0.04, 0.028, 0.29), MAT.chrome, 0, 0.08, 0.145);
      addM(spoke, new THREE.CylinderGeometry(0.028, 0.028, 0.022, 8), MAT.rubber, 0, 0.028, 0.28, 0, 0, Math.PI / 2);
      g.add(spoke);
    }
    // Siłownik gazowy + siedzisko (góra siedziska ≈ 0.45m pod kolana postaci V2!)
    addM(g, new THREE.CylinderGeometry(0.024, 0.032, 0.34, 10), MAT.darkMetal, 0, 0.25, 0);
    addM(g, new THREE.BoxGeometry(0.49, 0.068, 0.46), MAT.meshFabric, 0, 0.42, 0.02);
    addM(g, new THREE.BoxGeometry(0.49, 0.046, 0.08), MAT.meshFabric, 0, 0.415, 0.24, 0.3, 0, 0);
    // Podłokietniki T
    [-0.26, 0.26].forEach((ax) => {
      addM(g, new THREE.BoxGeometry(0.03, 0.2, 0.038), MAT.darkMetal, ax, 0.53, 0.01);
      addM(g, new THREE.BoxGeometry(0.068, 0.026, 0.22), MAT.plasticDark, ax, 0.635, 0.03);
    });
    // Oparcie siatkowe + opcjonalny zagłówek
    addM(g, new THREE.BoxGeometry(0.046, 0.2, 0.044), MAT.chrome, 0, 0.5, -0.2, -0.28, 0, 0);
    addM(g, new THREE.BoxGeometry(0.45, 0.52, 0.05), MAT.meshFabric, 0, 0.76, -0.225, -0.08, 0, 0);
    addM(g, new THREE.BoxGeometry(0.47, 0.04, 0.058), MAT.darkMetal, 0, 1.02, -0.245);
    if (headrest) {
      addM(g, new THREE.BoxGeometry(0.036, 0.11, 0.036), MAT.chrome, 0, 1.075, -0.24);
      addM(g, new THREE.BoxGeometry(0.26, 0.1, 0.055), MAT.meshFabric, 0, 1.14, -0.215, 0.1, 0, 0);
    }
    return g;
  }

  function addDeskPeripherals(parent, yTop, opts = {}) {
    const { MAT, TEX } = initShared();
    let screenMesh = null;
    const screenTex = opts.screenTex || TEX.screenExcel;
    const mkMon = (px, pz, w, h, tex, ry, onArm) => {
      const mg = new THREE.Group(); mg.position.set(px, yTop, pz); mg.rotation.y = ry;
      if (!onArm) {
        addM(mg, new THREE.BoxGeometry(0.22, 0.014, 0.18), MAT.darkMetal, 0, 0.007, 0.02);
        addM(mg, new THREE.BoxGeometry(0.05, 0.26, 0.028), MAT.darkMetal, 0, 0.14, 0.06, 0.14, 0, 0);
      }
      addM(mg, new THREE.BoxGeometry(w + 0.022, h + 0.024, 0.026), MAT.plasticDark, 0, 0.32, 0);
      const scrMat = (tex === screenTex && !opts.uniqueScreen) ? (MAT._defScrMat || (MAT._defScrMat = new THREE.MeshBasicMaterial({ map: tex }))) : new THREE.MeshBasicMaterial({ map: tex });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
      // Ekran skierowany w -Z (do pracownika siedzącego po stronie -Z!)
      scr.position.set(0, 0.32, -0.015); scr.rotation.y = Math.PI; mg.add(scr);
      addM(mg, new THREE.BoxGeometry(0.014, 0.005, 0.005), MAT.ledGreen, -w / 2 + 0.03, 0.32 - h / 2 - 0.005, -0.015);
      parent.add(mg);
      return scr;
    };

    if (opts.dualMonitor) {
      addM(parent, new THREE.BoxGeometry(0.11, 0.026, 0.09), MAT.darkMetal, 0, yTop + 0.013, 0.28);
      addM(parent, new THREE.CylinderGeometry(0.02, 0.02, 0.38, 10), MAT.darkMetal, 0, yTop + 0.2, 0.28);
      addM(parent, new THREE.BoxGeometry(0.7, 0.028, 0.032), MAT.darkMetal, 0, yTop + 0.34, 0.24);
      screenMesh = mkMon(-0.28, 0.2, 0.52, 0.3, TEX.screenZabbix, 0.2, true);
      mkMon(0.28, 0.2, 0.52, 0.3, TEX.screenAD, -0.2, true);
    } else if (!opts.noMonitor) {
      screenMesh = mkMon(0, 0.22, 0.62, 0.35, screenTex, 0, false);
    }

    if (!opts.noPeripherals) {
      // Klawiatura 3D z teksturą klawiszy (bliżej krawędzi biurka z=-0.24, żeby dłonie postaci spoczywały NA klawiszach!)
      const kb = new THREE.Group(); kb.position.set(0.04, yTop, -0.24);
      addM(kb, new THREE.BoxGeometry(0.45, 0.022, 0.165), MAT.plasticDark, 0, 0.012, 0, -0.08, 0, 0);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.15), MAT._kbMat || (MAT._kbMat = new THREE.MeshBasicMaterial({ map: TEX.keyboard })));
      face.rotation.x = -Math.PI / 2 - 0.08; face.rotation.z = Math.PI;
      face.position.set(0, 0.025, 0); kb.add(face);
      parent.add(kb);

      // Podkładka + ergonomiczna myszka (prawa ręka pracownika patrzącego w +Z = -X!)
      addM(parent, new THREE.BoxGeometry(0.22, 0.004, 0.24), MAT.rubber, -0.34, yTop + 0.002, -0.24);
      const ms = new THREE.Group(); ms.position.set(-0.34, yTop + 0.004, -0.24);
      const mBody = addM(ms, new THREE.SphereGeometry(0.04, 10, 7), MAT.plasticDark, 0, 0.016, 0);
      mBody.scale.set(0.9, 0.54, 1.48);
      addM(ms, new THREE.BoxGeometry(0.003, 0.004, 0.05), MAT.rubber, 0, 0.036, 0.024);
      addM(ms, new THREE.CylinderGeometry(0.008, 0.008, 0.008, 12), MAT.steel, 0, 0.038, 0.022, 0, 0, Math.PI / 2);
      addM(ms, new THREE.BoxGeometry(0.006, 0.003, 0.014), MAT.ledRed, 0, 0.03, -0.034);
      parent.add(ms);
    }

    if (!opts.noPhone) {
      // Telefon VoIP (lewa strona pracownika = +X; w Gabinecie Dyrektora -X bo tam leży Ultrabook!)
      const phX = opts.phoneSide === "right" ? -0.62 : 0.62;
      const ph = new THREE.Group(); ph.position.set(phX, yTop, 0.14); ph.rotation.y = opts.phoneSide === "right" ? -0.35 : 0.35;
      addM(ph, new THREE.BoxGeometry(0.2, 0.062, 0.18), MAT.plasticDark, 0, 0.031, 0, -0.2, 0, 0);
      addM(ph, new THREE.PlaneGeometry(0.1, 0.05), MAT.voipScr, -0.026, 0.065, 0.04, -Math.PI / 2 - 0.2, 0, 0);
      addM(ph, new THREE.BoxGeometry(0.05, 0.036, 0.2), MAT.plasticDark, 0.068, 0.07, 0, -0.2, 0, 0);
      parent.add(ph);
    }
    return screenMesh;
  }

  function buildOfficeDeskV2(opts = {}) {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    const yTop = 0.8;
    // Blat dębowy (górna powierzchnia dokładnie 0.80m pod laptopy i listwy!)
    addM(g, new THREE.BoxGeometry(1.75, 0.045, 0.84), MAT.oak, 0, yTop - 0.0225, 0);
    // Przelotka kablowa
    addM(g, new THREE.CylinderGeometry(0.035, 0.035, 0.048, 12), MAT.darkMetal, -0.62, yTop - 0.02, 0.26);
    // Stelaż stalowy T + stopki
    [-0.75, 0.75].forEach((lx) => {
      addM(g, new THREE.BoxGeometry(0.056, 0.74, 0.056), MAT.darkMetal, lx, 0.385, 0);
      addM(g, new THREE.BoxGeometry(0.068, 0.038, 0.72), MAT.darkMetal, lx, 0.025, 0);
      addM(g, new THREE.CylinderGeometry(0.024, 0.024, 0.015, 8), MAT.rubber, lx, 0.0075, -0.29);
      addM(g, new THREE.CylinderGeometry(0.024, 0.024, 0.015, 8), MAT.rubber, lx, 0.0075, 0.29);
    });
    // Blenda maskująca
    addM(g, new THREE.BoxGeometry(1.44, 0.36, 0.022), MAT.plasticLight, 0, 0.54, 0.28);
    // Jednostka PC Midi-Tower pod biurkiem (+X)
    const pc = new THREE.Group(); pc.position.set(0.56, 0, 0.05);
    addM(pc, new THREE.BoxGeometry(0.2, 0.44, 0.42), MAT.plasticDark, 0, 0.24, 0);
    const mf = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.42), new THREE.MeshLambertMaterial({ map: TEX.pcMesh}));
    mf.position.set(0, 0.24, -0.212); mf.rotation.y = Math.PI; pc.add(mf);
    [-0.07, 0.07].forEach((fx) => [-0.15, 0.15].forEach((fz) => addM(pc, new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8), MAT.rubber, fx, 0.01, fz)));
    g.add(pc);
    // Mały kontenerek szufladowy po drugiej stronie (-X)
    if (!opts.noDrawer) {
      addM(g, new THREE.BoxGeometry(0.38, 0.56, 0.52), MAT.ral7035, -0.5, 0.3, -0.04);
      for (let s = 0; s < 3; s++) {
        addM(g, new THREE.BoxGeometry(0.35, 0.155, 0.02), MAT.whiteMatte, -0.5, 0.13 + s * 0.175, -0.306);
        addM(g, new THREE.BoxGeometry(0.13, 0.015, 0.022), MAT.chrome, -0.5, 0.14 + s * 0.175, -0.324);
      }
    }
    const screenMesh = addDeskPeripherals(g, yTop, opts);
    // Ergonomiczny fotel obrotowy skierowany w +Z (do monitora!)
    const chair = buildErgonomicChairV2(!opts.compactChair);
    chair.position.set(0, 0, -0.7);
    g.add(chair);
    return { group: g, screenMesh, chair, w: 1.75, d: 0.85 };
  }

  function buildExecutiveDeskV2() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const yTop = 0.8;
    // Blat orzechowy + skórzana podkładka + boczne panele
    addM(g, new THREE.BoxGeometry(2.05, 0.052, 0.9), MAT.walnut, 0, yTop - 0.026, 0);
    addM(g, new THREE.BoxGeometry(0.82, 0.008, 0.44), MAT.leatherBlack, 0, yTop + 0.004, -0.16);
    addM(g, new THREE.BoxGeometry(0.06, 0.75, 0.82), MAT.walnut, -0.96, 0.375, 0);
    addM(g, new THREE.BoxGeometry(0.06, 0.75, 0.82), MAT.walnut, 0.96, 0.375, 0);
    addM(g, new THREE.BoxGeometry(1.88, 0.62, 0.036), MAT.walnut, 0, 0.4, 0.36);
    // Lampka biurkowa
    addM(g, new THREE.CylinderGeometry(0.08, 0.09, 0.022, 12), MAT.darkMetal, -0.76, yTop + 0.011, 0.18);
    addM(g, new THREE.BoxGeometry(0.022, 0.34, 0.022), MAT.darkMetal, -0.76, yTop + 0.17, 0.2, -0.22, 0, 0);
    addM(g, new THREE.ConeGeometry(0.1, 0.13, 12), MAT.darkMetal, -0.68, yTop + 0.35, 0.14, 0, 0, -0.45);
    addM(g, new THREE.SphereGeometry(0.04, 10, 10), MAT.lampGlow, -0.66, yTop + 0.3, 0.14);
    // Mosiężna tabliczka + tacka na dokumenty
    addM(g, new THREE.BoxGeometry(0.24, 0.06, 0.045), getColorMat(0xd4af37), -0.44, yTop + 0.03, 0.32, 0.35, 0, 0);
    addM(g, new THREE.BoxGeometry(0.23, 0.045, 0.3), MAT.plasticDark, 0.78, yTop + 0.022, 0.2);
    addM(g, new THREE.BoxGeometry(0.2, 0.022, 0.27), MAT.whiteMatte, 0.78, yTop + 0.046, 0.2);
    // Monitor, klawiatura 3D, myszka, VoIP (po stronie -X żeby nie dotykać Ultrabooka na +0.55!)
    const screenMesh = addDeskPeripherals(g, yTop, { phoneSide: "right" });
    const chair = buildErgonomicChairV2(true);
    chair.position.set(0, 0, -0.72);
    g.add(chair);
    return { group: g, screenMesh, chair, w: 2.05, d: 0.9 };
  }

  function buildConferenceTableV2(w = 3.2, d = 1.35) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const vertical = d > w;
    addM(g, new THREE.BoxGeometry(w, 0.056, d), MAT.whiteMatte, 0, 0.75, 0);
    // Pas mediaportów w kolorze orzecha
    addM(g, new THREE.BoxGeometry(vertical ? 0.2 : w * 0.65, 0.012, vertical ? d * 0.65 : 0.2), MAT.walnut, 0, 0.784, 0);
    const span = vertical ? d * 0.34 : w * 0.34;
    [-span, span].forEach((off) => {
      if (vertical) {
        addM(g, new THREE.BoxGeometry(w * 0.58, 0.72, 0.12), MAT.darkMetal, 0, 0.36, off);
        addM(g, new THREE.BoxGeometry(w * 0.74, 0.036, 0.38), MAT.darkMetal, 0, 0.018, off);
      } else {
        addM(g, new THREE.BoxGeometry(0.12, 0.72, d * 0.58), MAT.darkMetal, off, 0.36, 0);
        addM(g, new THREE.BoxGeometry(0.38, 0.036, d * 0.74), MAT.darkMetal, off, 0.018, 0);
      }
    });
    addM(g, new THREE.BoxGeometry(vertical ? 0.07 : span * 2, 0.056, vertical ? span * 2 : 0.07), MAT.steel, 0, 0.5, 0);
    return { group: g, w, d };
  }

  function buildCanonPlotterA0() {
    const { MAT, TEX } = initShared();
    const g = new THREE.Group();
    // Stalowy stojak z kółkami i poprzeczką
    [-1.12, 1.12].forEach((lx) => {
      addM(g, new THREE.BoxGeometry(0.06, 0.88, 0.06), MAT.darkMetal, lx, 0.44, -0.18);
      addM(g, new THREE.BoxGeometry(0.06, 0.055, 0.72), MAT.darkMetal, lx, 0.06, 0.02);
      [-0.3, 0.34].forEach((wz) => addM(g, new THREE.CylinderGeometry(0.042, 0.042, 0.035, 12), MAT.rubber, lx, 0.042, wz, 0, 0, Math.PI / 2));
    });
    addM(g, new THREE.BoxGeometry(2.26, 0.05, 0.05), MAT.darkMetal, 0, 0.34, -0.18);
    // Kosz materiałowy na wydruki A0 + zwinięta rolka w koszu
    addM(g, new THREE.BoxGeometry(2.05, 0.03, 0.56), MAT.meshFabric, 0, 0.36, 0.22, -0.22, 0, 0);
    addM(g, new THREE.CylinderGeometry(0.055, 0.055, 1.45, 12), MAT.whiteMatte, 0, 0.44, 0.28, 0, 0, Math.PI / 2);
    // Główna obudowa Canon TX-3100 + tylny podwójny zasobnik rolki + przyciemniana pokrywa
    addM(g, new THREE.BoxGeometry(2.55, 0.34, 0.64), MAT.darkMetal, 0, 1.02, -0.06);
    addM(g, new THREE.BoxGeometry(2.38, 0.26, 0.42), MAT.plasticMid, 0, 0.9, -0.35);
    addM(g, new THREE.BoxGeometry(2.42, 0.045, 0.08), MAT.ral9016, 0, 1.2, 0.24);
    addM(g, new THREE.BoxGeometry(2.15, 0.04, 0.48), new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32, shininess: 90 }), 0, 1.32, -0.08, -0.35, 0, 0);
    // 5 wskaźników kartridży atramentowych (C/M/Y/MBK/BK)
    [0x06b6d4, 0xec4899, 0xeab308, 0x334155, 0x0f172a].forEach((c, i) => {
      addM(g, new THREE.BoxGeometry(0.08, 0.05, 0.025), new THREE.MeshBasicMaterial({ color: c }), -0.95 + i * 0.11, 1.06, 0.268);
    });
    // Panel dotykowy LCD po prawej (nachylony ku użytkownikowi)
    const panel = new THREE.Group();
    panel.position.set(1.06, 1.24, 0.28);
    panel.rotation.set(-0.55, 0, 0);
    addM(panel, new THREE.BoxGeometry(0.24, 0.16, 0.03), MAT.plasticDark, 0, 0, 0);
    addM(panel, new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0, 0.017);
    g.add(panel);
    // Animowana głowica drukująca + wyjeżdżający rysunek mostu DW 747 (A0)!
    const carriage = addM(g, new THREE.BoxGeometry(0.22, 0.16, 0.22), getColorMat(0xf59e0b), 0, 1.22, 0.06);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.0), new THREE.MeshLambertMaterial({ map: TEX.blueprintA0, side: THREE.DoubleSide}));
    paper.rotation.x = -Math.PI * 0.32;
    paper.position.set(-0.08, 0.78, 0.42);
    g.add(paper);
    return { group: g, paper, carriage, baseZ: 0.42, baseX: 0, w: 2.65, d: 1.05 };
  }

  function buildToiletStall(doorStartsOpen = false) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const w = 1.24, d = 1.48, h = 2.02;
    // Przegrody kabiny WC na chromowanych nóżkach (realistyczna szczelina podłogowa 14cm)
    [-w / 2, w / 2].forEach((px) => {
      addM(g, new THREE.BoxGeometry(0.036, h - 0.14, d), MAT.ral7035, px, 0.14 + (h - 0.14) / 2, 0);
      [-d * 0.36, d * 0.36].forEach((pz) => addM(g, new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), MAT.chrome, px, 0.07, pz));
    });
    // Górna belka frontowa i słupki przy drzwiach
    addM(g, new THREE.BoxGeometry(w + 0.04, 0.045, 0.05), MAT.chrome, 0, h + 0.02, d / 2);
    [-w / 2 + 0.14, w / 2 - 0.14].forEach((px) => {
      addM(g, new THREE.BoxGeometry(0.24, h - 0.14, 0.038), MAT.ral7035, px, 0.14 + (h - 0.14) / 2, d / 2);
    });
    // Drzwi kabiny na zawiasach (otwierane do wewnątrz lub lekko na zewnątrz)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-w / 2 + 0.26, 0.14, d / 2);
    doorPivot.rotation.y = doorStartsOpen ? -1.54 : 0;
    const dw = w - 0.52, dh = h - 0.18;
    addM(doorPivot, new THREE.BoxGeometry(dw, dh, 0.036), MAT.ral9016, dw / 2, dh / 2, 0);
    addM(doorPivot, new THREE.BoxGeometry(0.06, 0.06, 0.056), MAT.chrome, dw - 0.09, 0.88, 0);
    const lockMat = new THREE.MeshBasicMaterial({ color: doorStartsOpen ? 0x22c55e : 0x22c55e });
    addM(doorPivot, new THREE.CircleGeometry(0.022, 10), lockMat, dw - 0.09, 0.94, 0.03);
    g.add(doorPivot);

    // Miska WC (porcelana) + spłuczka podtynkowa + przycisk chromowany
    const wc = new THREE.Group(); wc.position.set(0, 0, -0.28);
    addM(wc, new THREE.BoxGeometry(0.46, 0.98, 0.2), MAT.ral9016, 0, 0.49, -0.34); // zabudowa geberit
    addM(wc, new THREE.BoxGeometry(0.22, 0.14, 0.02), MAT.chrome, 0, 0.84, -0.235); // płyta przycisku
    const flushBtn = addM(wc, new THREE.CylinderGeometry(0.026, 0.026, 0.015, 10), MAT.silverAlu, -0.04, 0.84, -0.225, Math.PI / 2, 0, 0);
    addM(wc, new THREE.CylinderGeometry(0.018, 0.018, 0.015, 10), MAT.silverAlu, 0.045, 0.84, -0.225, Math.PI / 2, 0, 0);
    // Podstawa i misa
    addM(wc, new THREE.CylinderGeometry(0.14, 0.11, 0.34, 9), MAT.ceramicWhite, 0, 0.17, 0.02).scale.set(0.95, 1, 1.32);
    addM(wc, new THREE.CylinderGeometry(0.18, 0.15, 0.14, 10), MAT.ceramicWhite, 0, 0.37, 0.06).scale.set(0.95, 1, 1.28);
    const trim = getColorMat(0x546777);
    addM(wc, new THREE.TorusGeometry(0.153, 0.018, 8, 32), trim, 0, 0.448, 0.06, Math.PI / 2).scale.set(0.98, 1.24, 1);
    const water = addM(wc, new THREE.CircleGeometry(0.13, 24), getColorMat(0x6593a3), 0, 0.444, 0.06, -Math.PI / 2, 0, 0);
    water.scale.set(0.88, 1.15, 1);
    // Klapa/deska WC (na zawiasie — unosi się przy [E]!)
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.445, -0.14);
    addM(lidPivot, new THREE.CylinderGeometry(0.185, 0.185, 0.026, 10), MAT.whiteMatte, 0, 0.013, 0.2).scale.set(0.96, 1, 1.26);
    wc.add(lidPivot);
    lidPivot.rotation.x = -1.45;
    for (const edge of [0.012, dw - 0.012]) {
      addM(doorPivot, new THREE.BoxGeometry(0.018, dh, 0.041), trim, edge, dh / 2, 0);
    }
    addM(wc, new THREE.BoxGeometry(0.24, 0.16, 0.012), trim, 0, 0.84, -0.24);
    g.add(wc);

    // Uchwyt i rolka papieru toaletowego + szczotka WC
    addM(g, new THREE.BoxGeometry(0.03, 0.03, 0.11), MAT.chrome, w / 2 - 0.04, 0.66, -0.04);
    addM(g, new THREE.CylinderGeometry(0.055, 0.055, 0.1, 12), MAT.whiteMatte, w / 2 - 0.095, 0.66, -0.04, 0, 0, Math.PI / 2);
    addM(g, new THREE.CylinderGeometry(0.055, 0.048, 0.14, 10), MAT.chrome, -w / 2 + 0.16, 0.07, -0.5);
    addM(g, new THREE.CylinderGeometry(0.008, 0.008, 0.32, 6), MAT.chrome, -w / 2 + 0.16, 0.28, -0.5);

    return { group: g, anim: { doorPivot, lidPivot, flushBtn, water, lockMat }, w: w + 0.05, d: d + 0.04 };
  }

  function buildSinkVanity() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Szafka podumywalkowa + biały blat + 2 ceramiczne umywalki + baterie chromowane
    addM(g, new THREE.BoxGeometry(1.62, 0.72, 0.5), MAT.ral7035, 0, 0.42, -0.02);
    addM(g, new THREE.BoxGeometry(1.62, 0.08, 0.46), MAT.ral7016, 0, 0.04, -0.04); // cokół
    addM(g, new THREE.BoxGeometry(1.68, 0.05, 0.56), MAT.ceramicWhite, 0, 0.805, 0);
    // Dwa drzwiczkowe podziały i uchwyty
    [-0.4, 0.4].forEach((sx) => {
      addM(g, new THREE.BoxGeometry(0.76, 0.66, 0.02), MAT.ral9016, sx, 0.42, 0.242);
      addM(g, new THREE.BoxGeometry(0.14, 0.018, 0.025), MAT.chrome, sx, 0.64, 0.267);
    });
    const streams = [];
    [-0.42, 0.42].forEach((sx) => {
      // Misa nablatowa
      addM(g, new THREE.CylinderGeometry(0.22, 0.17, 0.11, 10), MAT.ceramicWhite, sx, 0.885, 0.04).scale.set(1.15, 1, 0.88);
      addM(g, new THREE.CylinderGeometry(0.18, 0.14, 0.03, 12), MAT.silverAlu, sx, 0.928, 0.04).scale.set(1.12, 1, 0.84);
      // Kran chromowany
      addM(g, new THREE.CylinderGeometry(0.016, 0.018, 0.18, 8), MAT.chrome, sx, 0.92, -0.17);
      addM(g, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8), MAT.chrome, sx, 1.0, -0.1, Math.PI / 2 - 0.22, 0, 0);
      // Strumień wody (widoczny podczas [E]!)
      const st = addM(g, new THREE.CylinderGeometry(0.008, 0.012, 0.1, 6), MAT.glassWater, sx, 0.94, -0.03);
      st.visible = false;
      streams.push(st);
      // Dozownik mydła
      addM(g, new THREE.CylinderGeometry(0.032, 0.032, 0.11, 8), getColorMat(0x0ea5e9), sx + 0.22, 0.885, -0.16);
      addM(g, new THREE.CylinderGeometry(0.01, 0.01, 0.04, 6), MAT.chrome, sx + 0.22, 0.96, -0.16);
    });
    // Duże lustro łazienkowe w aluminiowej ramce (wisi tuż nad blatem na ścianie -Z)
    const mirrorMat = MAT._mirrorMat || (MAT._mirrorMat = new THREE.MeshPhongMaterial({ color: 0xcbd5e1, shininess: 140, specular: 0xffffff }));
    addM(g, new THREE.BoxGeometry(1.64, 0.96, 0.03), MAT.darkMetal, 0, 1.62, -0.265);
    addM(g, new THREE.PlaneGeometry(1.56, 0.88), mirrorMat, 0, 1.62, -0.248);
    return { group: g, anim: { stream1: streams[0], stream2: streams[1] }, w: 1.68, d: 0.56 };
  }

  function buildHandDryer() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.32, 0.42, 0.18), MAT.ral9016, 0, 0, 0.09);
    addM(g, new THREE.BoxGeometry(0.24, 0.05, 0.1), MAT.plasticDark, 0, -0.19, 0.11);
    const led = addM(g, new THREE.BoxGeometry(0.2, 0.018, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0, 0.13, 0.182);
    return { group: g, anim: { led }, w: 0.34, d: 0.22 };
  }

  function buildUrinal() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    addM(g, new THREE.BoxGeometry(0.03, 0.95, 0.38), MAT.ral7035, -0.34, 0.98, 0.19);
    // Closed cross-section gives the porcelain a visible inner wall and a rounded lip.
    const profile = [[0.001, -0.19], [0.07, -0.18], [0.14, -0.10], [0.18, 0],
      [0.177, 0.012], [0.161, 0.013], [0.14, -0.05], [0.08, -0.12], [0.001, -0.13]];
    addM(g, new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)), 32),
      getColorMat(0xa5b7c1), 0, 0.84, 0.16).scale.z = 0.85;
    addM(g, new THREE.TorusGeometry(0.17, 0.008, 8, 32), getColorMat(0x647b88), 0, 0.851, 0.16, Math.PI / 2).scale.y = 0.85;
    addM(g, new THREE.CylinderGeometry(0.026, 0.024, 0.008, 16), MAT.darkMetal, 0, 0.715, 0.16);
    addM(g, new THREE.BoxGeometry(0.30, 0.40, 0.10), getColorMat(0xb6c4ca), 0, 1.0, 0.05);
    addM(g, new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), MAT.chrome, 0, 1.24, 0.04);
    const flushBtn = addM(g, new THREE.BoxGeometry(0.08, 0.06, 0.025), MAT.chrome, 0, 1.32, 0.04);
    const stream = addM(g, new THREE.CylinderGeometry(0.012, 0.035, 0.32, 10), new THREE.MeshBasicMaterial({color:0x63cfff, transparent:true, opacity:0.78}), 0, 0.96, 0.14);
    stream.visible = false;
    return { group: g, anim: { flushBtn, stream }, w: 0.7, d: 0.4 };
  }

  function _makeRackFaceTex(variant, title) {
    return makeCanvasTex(512, 1024, (ctx, w, h) => {
      // Ciemne wnętrze szafy 42U
      ctx.fillStyle = "#0b111b";
      ctx.fillRect(0, 0, w, h);

      // Pionowe szyny rackowe z otworami kwadratowymi
      ctx.fillStyle = "#263244";
      ctx.fillRect(10, 16, 26, h - 32);
      ctx.fillRect(w - 36, 16, 26, h - 32);
      ctx.fillStyle = "#0f172a";
      for (let ry = 26; ry < h - 30; ry += 20) {
        ctx.fillRect(19, ry, 8, 8);
        ctx.fillRect(w - 27, ry, 8, 8);
      }

      const drawBar = (y, uh, bg = "#151f30", stroke = "#334155") => {
        ctx.fillStyle = bg;
        ctx.fillRect(40, y, w - 80, uh - 4);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(41, y + 1, w - 82, uh - 6);
      };

      const drawLabel = (text, x, y, col = "#94a3b8", sz = 14) => {
        ctx.fillStyle = col;
        ctx.font = `bold ${sz}px monospace`;
        ctx.fillText(text, x, y);
      };

      // Panel nagłówkowy szafy
      drawBar(18, 42, "#0f172a", "#38bdf8");
      drawLabel(title, 56, 44, "#e0f2fe", 18);

      // Patchpanel 24-portowy
      drawBar(68, 52, "#111827", "#475569");
      drawLabel("PATCH PANEL 24P CAT.6A", 54, 86, "#94a3b8", 11);
      for (let i = 0; i < 24; i++) {
        const px = 54 + i * 16.6;
        ctx.fillStyle = "#020617";
        ctx.fillRect(px, 92, 12, 14);
        ctx.strokeStyle = i % 6 === 0 ? "#38bdf8" : "#475569";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, 92, 12, 14);
      }

      // Switch MikroTik (CRS326 / CCR2004)
      drawBar(128, 56, "#cbd5e1", "#64748b");
      drawLabel(variant === "storage" ? "MikroTik CCR2004-16G" : "MikroTik CRS326-24G", 54, 148, "#0f172a", 12);
      for (let i = 0; i < 16; i++) {
        const px = 54 + i * 18;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px, 155, 13, 15);
        ctx.fillStyle = i % 3 === 0 ? "#22c55e" : "#f59e0b";
        ctx.fillRect(px + 2, 152, 4, 3);
      }
      // Klatki SFP+
      for (let s = 0; s < 4; s++) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(356 + s * 25, 154, 19, 17);
        ctx.strokeStyle = "#0284c7";
        ctx.strokeRect(356 + s * 25, 154, 19, 17);
      }

      // Kolorowe patchcordy łączące patchpanel ze switchem
      const cordCols = ["#2563eb", "#eab308", "#10b981", "#38bdf8", "#f97316"];
      for (let c = 0; c < 14; c++) {
        const sx = 60 + c * 22;
        ctx.strokeStyle = cordCols[c % cordCols.length];
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, 106);
        ctx.bezierCurveTo(sx - 6, 126, sx + 10, 134, sx + 2, 156);
        ctx.stroke();
      }

      // Organizer kablowy 1U
      drawBar(192, 34, "#0f172a", "#1e293b");
      for (let b = 0; b < 6; b++) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(58 + b * 66, 200, 50, 14);
      }

      // Serwery 2U / macierze dyskowe
      const units = variant === "storage"
        ? [
            { y: 238, h: 112, tag: "DELL POWERVAULT ME5 • SAN", drives: 12, accent: "#38bdf8" },
            { y: 360, h: 112, tag: "PROXMOX BACKUP SERVER • PBS", drives: 12, accent: "#10b981" },
            { y: 482, h: 98, tag: "NAS ARCHIWUM • RAID-Z2", drives: 8, accent: "#fbbf24" },
            { y: 590, h: 86, tag: "SYNOLOGY • MIGAWKI / LOGI", drives: 8, accent: "#60a5fa" }
          ]
        : [
            { y: 238, h: 98, tag: "DELL R750 • PVE-NODE-01", drives: 8, accent: "#38bdf8" },
            { y: 348, h: 98, tag: "DELL R750 • PVE-NODE-02", drives: 8, accent: "#10b981" },
            { y: 458, h: 98, tag: "DELL R750 • PVE-NODE-03", drives: 8, accent: "#10b981" },
            { y: 568, h: 98, tag: "DELL R650 • AD / ZABBIX / WAZUH", drives: 8, accent: "#a855f7" }
          ];

      units.forEach((u) => {
        drawBar(u.y, u.h, "#18212f", "#475569");
        // Górny pasek etykiety
        ctx.fillStyle = "#0b111b";
        ctx.fillRect(46, u.y + 5, w - 92, 20);
        drawLabel(u.tag, 56, u.y + 19, u.accent, 12);

        // Zatrzaski rackowe / uszy
        ctx.fillStyle = "#64748b";
        ctx.fillRect(42, u.y + 4, 8, u.h - 12);
        ctx.fillRect(w - 50, u.y + 4, 8, u.h - 12);

        // Kieszenie dysków 2.5" NVMe/SAS z perforacją i LED-ami
        const bayW = (w - 122) / u.drives;
        for (let d = 0; d < u.drives; d++) {
          const bx = 56 + d * bayW;
          const by = u.y + 30;
          const bh = u.h - 42;
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(bx, by, bayW - 5, bh);
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, bayW - 5, bh);
          // Perforacja kieszeni
          ctx.fillStyle = "#1e293b";
          for (let py = by + 12; py < by + bh - 8; py += 7) {
            ctx.fillRect(bx + 4, py, bayW - 13, 3);
          }
          // Niebieski / zielony zatrzask dysku
          ctx.fillStyle = d % 4 === 0 ? u.accent : "#0284c7";
          ctx.fillRect(bx + 3, by + 3, Math.max(8, bayW - 11), 5);
          ctx.fillStyle = d % 3 === 1 ? "#22c55e" : "#38bdf8";
          ctx.fillRect(bx + 4, by + bh - 6, 4, 3);
        }
      });

      // Przepływ powietrza / zaślepki 1U-2U
      for (let by = 688; by < 788; by += 34) {
        drawBar(by, 30, "#101723", "#263244");
        ctx.fillStyle = "#1e293b";
        for (let hx = 56; hx < w - 62; hx += 12) {
          ctx.fillRect(hx, by + 7, 7, 12);
        }
      }

      // Dolny zasilacz APC Smart-UPS 3000 z wyświetlaczem LCD
      drawBar(804, 184, "#0d131d", "#334155");
      drawLabel("APC  Smart-UPS 3000", 58, 838, "#f8fafc", 18);
      // Perforacja baterii
      ctx.fillStyle = "#1a2434";
      for (let gx = 58; gx < 304; gx += 11) {
        for (let gy = 856; gy < 968; gy += 11) {
          ctx.fillRect(gx, gy, 7, 7);
        }
      }
      // Wyświetlacz LCD UPS
      ctx.fillStyle = "#082f49";
      ctx.fillRect(322, 856, 130, 68);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(322, 856, 130, 68);
      drawLabel("ONLINE 230V", 332, 880, "#7dd3fc", 13);
      drawLabel("BAT: 100%", 332, 900, "#4ade80", 13);
      drawLabel("LOAD: 42%", 332, 918, "#fde047", 11);
      // Przyciski menu UPS
      ctx.fillStyle = "#334155";
      ctx.fillRect(334, 938, 22, 16);
      ctx.fillRect(374, 938, 22, 16);
      ctx.fillRect(414, 938, 22, 16);
    });
  }

  function buildServerRack42U(variant = "compute", label = "RACK-01 • PROXMOX VE") {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const W = 0.94, H = 2.24, D = 1.04;
    const bodyMat = getColorMat(0x111827);
    const sideMat = getColorMat(0x1e293b);
    const frameMat = getColorMat(0x0b1019);

    // 4 nóżki poziomujące + cokół wentylacyjny
    [[-0.38, -0.42], [0.38, -0.42], [-0.38, 0.42], [0.38, 0.42]].forEach(([fx, fz]) => {
      addM(g, new THREE.CylinderGeometry(0.032, 0.038, 0.06, 8), MAT.rubber, fx, 0.03, fz);
    });
    addM(g, new THREE.BoxGeometry(W - 0.06, 0.06, D - 0.06), frameMat, 0, 0.09, 0);

    // Główny korpus szafy (głębszy niż front, boki z przetłoczeniem)
    addM(g, new THREE.BoxGeometry(W, H - 0.14, D - 0.06), bodyMat, 0, 0.12 + (H - 0.14) / 2, -0.03);
    addM(g, new THREE.BoxGeometry(0.02, H - 0.34, D - 0.24), sideMat, -W / 2 - 0.008, H / 2 + 0.04, -0.03);
    addM(g, new THREE.BoxGeometry(0.02, H - 0.34, D - 0.24), sideMat, W / 2 + 0.008, H / 2 + 0.04, -0.03);
    // Przepust kablowy i dach
    addM(g, new THREE.BoxGeometry(W + 0.04, 0.06, D + 0.02), frameMat, 0, H, 0);
    addM(g, new THREE.BoxGeometry(0.32, 0.05, 0.18), MAT.darkMetal, 0, H + 0.03, -0.18);

    // Realistyczny front 42U (Dell PowerEdge / MikroTik / PowerVault / APC LCD)
    const faceTex = _makeRackFaceTex(variant, label);
    const faceMat = new THREE.MeshLambertMaterial({ map: faceTex });
    addM(g, new THREE.PlaneGeometry(W - 0.06, H - 0.22), faceMat, 0, 0.12 + (H - 0.22) / 2, D / 2 - 0.056);

    // Wiązki kabli UTP schodzące z sufitu do dachu szafy
    const cableBlue = getColorMat(0x2563eb);
    const cableYel = getColorMat(0xeab308);
    addM(g, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), cableBlue, -0.08, H + 0.18, -0.18);
    addM(g, new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), cableYel, 0.04, H + 0.18, -0.18);

    // Tabliczka nad szafą
    const signTex = makeCanvasTex(384, 72, (ctx, w, h) => {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = variant === "storage" ? "#10b981" : "#38bdf8";
      ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#f8fafc";
      const fSize = Math.min(24, Math.max(15, Math.floor((w - 28) / Math.max(1, label.length * 0.64))));
      ctx.font = `bold ${fSize}px monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(label, w / 2, h / 2 + 1);
    });
    addM(g, new THREE.PlaneGeometry(0.88, 0.16), new THREE.MeshBasicMaterial({ map: signTex }), 0, H + 0.16, D / 2 - 0.02);

    // Drzwi przednie przeszklono-perforowane (animowane w serverAnim!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-W / 2 + 0.02, 0.12, D / 2 + 0.005);
    const dW = W - 0.04, dH = H - 0.18;
    addM(doorPivot, new THREE.BoxGeometry(0.055, dH - 0.12, 0.032), frameMat, 0.0275, dH / 2, 0);
    addM(doorPivot, new THREE.BoxGeometry(0.055, dH - 0.12, 0.032), frameMat, dW - 0.0275, dH / 2, 0);
    addM(doorPivot, new THREE.BoxGeometry(dW, 0.06, 0.032), frameMat, dW / 2, dH - 0.03, 0);
    addM(doorPivot, new THREE.BoxGeometry(dW, 0.06, 0.032), frameMat, dW / 2, 0.03, 0);
    // Przyciemniona szyba akrylowa z lekką przezroczystością — widać cały sprzęt 42U!
    const doorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(dW - 0.11, dH - 0.12),
      new THREE.MeshLambertMaterial({ color: 0x0f172a, transparent: true, opacity: 0.24, depthWrite: false })
    );
    doorGlass.position.set(dW / 2, dH / 2, 0.01);
    doorPivot.add(doorGlass);
    // Chromowana klamka z zamkiem na kluczyk
    addM(doorPivot, new THREE.BoxGeometry(0.028, 0.16, 0.035), MAT.chrome, dW - 0.032, dH * 0.52, 0.026);
    addM(doorPivot, new THREE.BoxGeometry(0.018, 0.09, 0.018), MAT.darkMetal, dW - 0.032, dH * 0.52, 0.046);
    g.add(doorPivot);

    // Wysuwany serwer 2U Dell PowerEdge (zamiast płaskiego niebieskiego klocka!)
    let blade = null;
    if (variant === "compute") {
      blade = new THREE.Group();
      addM(blade, new THREE.BoxGeometry(0.8, 0.15, 0.72), getColorMat(0x1f2937), 0, 0, 0);
      // Front wysuwanego serwera 2U: srebrna ramka, uchwyty, kieszenie dysków
      addM(blade, new THREE.BoxGeometry(0.84, 0.145, 0.03), MAT.steel, 0, 0, 0.36);
      addM(blade, new THREE.BoxGeometry(0.022, 0.11, 0.055), MAT.darkMetal, -0.39, 0, 0.39);
      addM(blade, new THREE.BoxGeometry(0.022, 0.11, 0.055), MAT.darkMetal, 0.39, 0, 0.39);
      for (let bi = 0; bi < 6; bi++) {
        addM(blade, new THREE.BoxGeometry(0.105, 0.095, 0.02), getColorMat(0x0f172a), -0.29 + bi * 0.116, 0, 0.376);
        addM(blade, new THREE.BoxGeometry(0.02, 0.014, 0.022), new THREE.MeshBasicMaterial({ color: bi % 2 === 0 ? 0x22c55e : 0x38bdf8 }), -0.32 + bi * 0.116, -0.025, 0.382);
      }
      blade.position.set(0, 1.38, 0.05);
      g.add(blade);
    }

    // Wentylator chłodzący w obudowie dachowej
    const fanHousing = new THREE.Group();
    fanHousing.position.set(0, H - 0.12, -0.04);
    addM(fanHousing, new THREE.CylinderGeometry(0.14, 0.14, 0.025, 16), MAT.darkMetal, 0, 0, 0).rotation.x = Math.PI / 2;
    const fan = new THREE.Group();
    fan.position.set(0, 0, 0.016);
    for (let fi = 0; fi < 4; fi++) {
      const fin = addM(fan, new THREE.BoxGeometry(0.22, 0.036, 0.012), MAT.steel, 0, 0, 0);
      fin.rotation.z = (fi * Math.PI) / 4;
    }
    fanHousing.add(fan);
    g.add(fanHousing);

    // Drobne, realistyczne migające LED-y aktywności (zamiast wielkich pasów!)
    const leds = [];
    const ledDefs = [
      [-0.24, 1.84, 0x22c55e], [-0.14, 1.84, 0x38bdf8], [0.18, 1.84, 0xfbbf24],
      [-0.28, 1.56, 0x22c55e], [-0.08, 1.56, 0x22c55e], [0.12, 1.56, 0x38bdf8],
      [-0.22, 1.24, 0x38bdf8], [0.06, 1.24, 0x22c55e],
      [-0.18, 0.92, 0x22c55e], [0.22, 0.34, 0x4ade80]
    ];
    ledDefs.forEach(([lx, ly, col]) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.018), new THREE.MeshBasicMaterial({ color: col }));
      led.position.set(lx, ly, D / 2 - 0.048);
      led.userData.baseColor = col;
      g.add(led);
      leds.push(led);
    });

    return { group: g, doorPivot, blade, fan, leds, w: W, d: D };
  }

  function buildServerCRACUnit() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Klimatyzator precyzyjny serwerowni (szafa chłodząca)
    addM(g, new THREE.BoxGeometry(0.76, 2.02, 0.56), MAT.ral7035, 0, 1.01, 0);
    addM(g, new THREE.BoxGeometry(0.78, 0.08, 0.58), MAT.darkMetal, 0, 0.04, 0);
    // Górna kratka nawiewu zimnego powietrza
    for (let i = 0; i < 6; i++) {
      addM(g, new THREE.BoxGeometry(0.62, 0.025, 0.04), MAT.darkMetal, 0, 1.72 + i * 0.042, 0.275);
    }
    // Dolna kratka zasysania
    for (let i = 0; i < 5; i++) {
      addM(g, new THREE.BoxGeometry(0.62, 0.02, 0.03), MAT.steel, 0, 0.24 + i * 0.045, 0.272);
    }
    // Wyświetlacz LCD temperatury 19.5°C
    const lcd = makeCanvasTex(256, 96, (ctx, w, h) => {
      ctx.fillStyle = "#082f49"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#4ade80"; ctx.font = "bold 36px monospace"; ctx.fillText("19.5°C", 18, 46);
      ctx.fillStyle = "#bae6fd"; ctx.font = "bold 18px monospace"; ctx.fillText("RH: 46%  OK", 18, 76);
    });
    addM(g, new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: lcd }), 0.12, 1.32, 0.286);
    return { group: g, w: 0.78, d: 0.58 };
  }

  // --------------------------------------------------------------------------
  // ANEKS KUCHENNY / POKÓJ SOCJALNY (blat ze zlewem, szafki wiszące, ekspres, stoliki café)
  // --------------------------------------------------------------------------
  function buildKitchenCounterAndSink() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const W = 1.84, D = 0.6;
    // Cokół antracytowy
    addM(g, new THREE.BoxGeometry(W - 0.04, 0.1, D - 0.08), MAT.ral7016, 0, 0.05, -0.03);
    // Puste wnętrze szafki bazowej (półka na detergenty i zapas kawy)
    const innerMat = getColorMat(0xe5e7eb);
    addHollowBox(g, W - 0.02, 0.75, D - 0.04, 0.475, 0.026, MAT.ral7035, innerMat);
    addM(g, new THREE.BoxGeometry(W - 0.1, 0.02, D - 0.12), MAT.whiteMatte, 0, 0.42, -0.02);
    // Przegroda środkowa
    addM(g, new THREE.BoxGeometry(0.024, 0.71, D - 0.08), MAT.ral7035, 0, 0.475, -0.01);
    // Zawartość wnętrza: płyn do naczyń, gąbka, słoik kawy, zapas filtrów
    addM(g, new THREE.CylinderGeometry(0.042, 0.048, 0.19, 10), getColorMat(0x0ea5e9), -0.52, 0.52, 0.04);
    addM(g, new THREE.BoxGeometry(0.085, 0.045, 0.06), getColorMat(0xfacc15), -0.34, 0.45, 0.08);
    addM(g, new THREE.CylinderGeometry(0.052, 0.052, 0.15, 12), getColorMat(0x78350f), 0.36, 0.50, 0.02);
    addM(g, new THREE.BoxGeometry(0.16, 0.14, 0.14), MAT.cardboard, 0.58, 0.50, 0.0);

    // Lewe drzwiczki (otwierane pod [E]!)
    const doorL = new THREE.Group(); doorL.position.set(-0.90, 0.475, D / 2 - 0.015);
    addM(doorL, new THREE.BoxGeometry(0.88, 0.72, 0.022), MAT.ral9016, 0.44, 0, 0);
    addM(doorL, new THREE.BoxGeometry(0.18, 0.018, 0.026), MAT.chrome, 0.74, 0.24, 0.02);
    g.add(doorL);

    // Prawa górna szuflada wysuwana na sztućce + dolne drzwiczki
    const drawer = new THREE.Group(); drawer.position.set(0.45, 0.72, D / 2 - 0.015);
    addM(drawer, new THREE.BoxGeometry(0.88, 0.21, 0.022), MAT.ral9016, 0, 0, 0);
    addM(drawer, new THREE.BoxGeometry(0.22, 0.018, 0.026), MAT.chrome, 0, 0.01, 0.02);
    addM(drawer, new THREE.BoxGeometry(0.82, 0.09, 0.42), MAT.oak, 0, -0.04, -0.22);
    addM(drawer, new THREE.BoxGeometry(0.04, 0.03, 0.30), MAT.steel, -0.18, 0.015, -0.22);
    addM(drawer, new THREE.BoxGeometry(0.04, 0.03, 0.30), MAT.steel, -0.06, 0.015, -0.22);
    addM(drawer, new THREE.BoxGeometry(0.04, 0.03, 0.30), MAT.steel, 0.08, 0.015, -0.22);
    g.add(drawer);

    const doorR = new THREE.Group(); doorR.position.set(0.90, 0.365, D / 2 - 0.015);
    addM(doorR, new THREE.BoxGeometry(0.88, 0.49, 0.022), MAT.ral9016, -0.44, 0, 0);
    addM(doorR, new THREE.BoxGeometry(0.18, 0.018, 0.026), MAT.chrome, -0.74, 0.14, 0.02);
    g.add(doorR);

    // Blat dębowy (górna powierzchnia dokładnie y = 0.895 pod ekspres / mikrofalówkę!)
    addM(g, new THREE.BoxGeometry(W + 0.02, 0.045, D + 0.02), MAT.oak, 0, 0.8725, 0);
    // Panel ścienny z kafelkami metro (backsplash z wyraźną fugą)
    const tileTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(0, 0, w, h);
      const tw = 64, th = 32;
      for (let r = 0; r < h / th; r++) {
        const off = (r % 2) * (tw / 2);
        for (let c = -1; c < w / tw + 1; c++) {
          ctx.fillStyle = (r + c) % 3 === 0 ? "#cbd5e1" : "#dbe3ed";
          ctx.fillRect(c * tw + off + 2, r * th + 2, tw - 4, th - 4);
        }
      }
    }, 2, 1);
    const tileMat = new THREE.MeshLambertMaterial({ map: tileTex });
    addM(g, new THREE.BoxGeometry(W + 0.02, 0.62, 0.024), tileMat, 0, 1.205, -D / 2 + 0.012);

    // Zlew stalowy (lewa strona x = -0.36) + ociekacz + kran chromowany typu "łabędzia szyja"
    addM(g, new THREE.BoxGeometry(0.84, 0.018, 0.46), MAT.steel, -0.32, 0.902, 0.02);
    addM(g, new THREE.BoxGeometry(0.42, 0.024, 0.36), MAT.darkMetal, -0.49, 0.904, 0.02);
    addM(g, new THREE.CylinderGeometry(0.036, 0.036, 0.012, 12), MAT.chrome, -0.49, 0.916, 0.02); // odpływ
    for (let gi = 0; gi < 5; gi++) {
      addM(g, new THREE.BoxGeometry(0.28, 0.006, 0.012), MAT.chrome, -0.07, 0.914, -0.11 + gi * 0.065);
    }
    // Bateria kuchenna z łukiem i dźwignią
    addM(g, new THREE.CylinderGeometry(0.022, 0.026, 0.09, 10), MAT.chrome, -0.49, 0.94, -0.19);
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.49, 0.98, -0.19),
      new THREE.Vector3(-0.49, 1.18, -0.18),
      new THREE.Vector3(-0.49, 1.22, -0.06),
      new THREE.Vector3(-0.49, 1.12, 0.01)
    ]);
    addM(g, new THREE.TubeGeometry(spoutCurve, 14, 0.013, 8, false), MAT.chrome, 0, 0, 0);
    const faucetHandle = new THREE.Group(); faucetHandle.position.set(-0.45, 0.96, -0.19);
    addM(faucetHandle, new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8), MAT.chrome, 0.035, 0.01, 0, 0, 0, Math.PI / 2 - 0.35);
    g.add(faucetHandle);

    // Dozownik płynu + strumień wody (animowany podczas [E]!)
    addM(g, new THREE.CylinderGeometry(0.03, 0.032, 0.14, 10), getColorMat(0x14b8a6), -0.68, 0.97, -0.14);
    addM(g, new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), MAT.chrome, -0.68, 1.06, -0.14);
    const waterStream = addM(g, new THREE.CylinderGeometry(0.007, 0.012, 0.22, 8), MAT.glassWater, -0.49, 1.01, 0.01);
    waterStream.visible = false;
    const splash = addM(g, new THREE.TorusGeometry(0.045, 0.007, 6, 14), MAT.glassWater, -0.49, 0.92, 0.01, Math.PI / 2, 0, 0);
    splash.visible = false;

    return { group: g, anim: { doorL, doorR, drawer, baseZ: D / 2 - 0.015, faucetHandle, waterStream, splash }, w: W + 0.02, d: D + 0.02 };
  }

  function buildKitchenWallCabinets() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const W = 1.84, H = 0.72, D = 0.34;
    const innerMat = getColorMat(0xf8fafc);
    // Pusta szafka wisząca z półką na kubki, herbatę i talerze
    addHollowBox(g, W, H, D, H / 2, 0.022, MAT.ral9016, innerMat);
    addM(g, new THREE.BoxGeometry(W - 0.06, 0.018, D - 0.05), MAT.whiteMatte, 0, 0.34, -0.01);
    addM(g, new THREE.BoxGeometry(0.02, H - 0.04, D - 0.04), MAT.ral9016, -0.30, H / 2, -0.005);
    addM(g, new THREE.BoxGeometry(0.02, H - 0.04, D - 0.04), MAT.ral9016, 0.30, H / 2, -0.005);

    // Wyposażenie w środku (kubki, szklanki, puszka kawy, talerze)
    [[ -0.72, 0.08, 0x0284c7 ], [ -0.58, 0.08, 0xf59e0b ], [ -0.45, 0.08, 0x10b981 ], [ -0.66, 0.40, 0xef4444 ], [ -0.50, 0.40, 0xf8fafc ]].forEach(([mx, my, col]) => {
      addM(g, new THREE.CylinderGeometry(0.042, 0.036, 0.095, 10), getColorMat(col), mx, my, 0.02);
    });
    for (let pi = 0; pi < 4; pi++) {
      addM(g, new THREE.CylinderGeometry(0.115, 0.095, 0.018, 14), MAT.ceramicWhite, 0.0, 0.045 + pi * 0.024, 0.0);
    }
    addM(g, new THREE.CylinderGeometry(0.04, 0.036, 0.11, 10), MAT.glassClear, -0.11, 0.415, 0.02);
    addM(g, new THREE.CylinderGeometry(0.04, 0.036, 0.11, 10), MAT.glassClear, 0.05, 0.415, 0.02);
    addM(g, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), getColorMat(0x78350f), 0.50, 0.115, 0.02); // puszka kawy
    addM(g, new THREE.BoxGeometry(0.15, 0.14, 0.09), getColorMat(0x16a34a), 0.68, 0.095, 0.02); // herbata
    addM(g, new THREE.BoxGeometry(0.16, 0.12, 0.11), getColorMat(0xeab308), 0.58, 0.425, 0.0); // płatki/ciastka

    // Trzy otwierane drzwiczki (lewe i prawe frontowe dębowe, środkowe mleczne szkło!)
    const doorL = new THREE.Group(); doorL.position.set(-W / 2 + 0.01, H / 2, D / 2 + 0.01);
    addM(doorL, new THREE.BoxGeometry(0.59, H - 0.03, 0.02), MAT.oak, 0.295, 0, 0);
    addM(doorL, new THREE.BoxGeometry(0.14, 0.016, 0.024), MAT.chrome, 0.47, -H / 2 + 0.075, 0.018);
    g.add(doorL);

    const doorM = new THREE.Group(); doorM.position.set(-0.295, H / 2, D / 2 + 0.01);
    addM(doorM, new THREE.BoxGeometry(0.58, 0.05, 0.02), MAT.ral9016, 0.29, H / 2 - 0.04, 0);
    addM(doorM, new THREE.BoxGeometry(0.58, 0.05, 0.02), MAT.ral9016, 0.29, -H / 2 + 0.04, 0);
    addM(doorM, new THREE.BoxGeometry(0.05, H - 0.08, 0.02), MAT.ral9016, 0.025, 0, 0);
    addM(doorM, new THREE.BoxGeometry(0.05, H - 0.08, 0.02), MAT.ral9016, 0.555, 0, 0);
    addM(doorM, new THREE.BoxGeometry(0.49, H - 0.14, 0.01), MAT.glassClear, 0.29, 0, 0);
    addM(doorM, new THREE.BoxGeometry(0.14, 0.016, 0.024), MAT.chrome, 0.46, -H / 2 + 0.075, 0.018);
    g.add(doorM);

    const doorR = new THREE.Group(); doorR.position.set(W / 2 - 0.01, H / 2, D / 2 + 0.01);
    addM(doorR, new THREE.BoxGeometry(0.59, H - 0.03, 0.02), MAT.oak, -0.295, 0, 0);
    addM(doorR, new THREE.BoxGeometry(0.14, 0.016, 0.024), MAT.chrome, -0.47, -H / 2 + 0.075, 0.018);
    g.add(doorR);

    // Pasek LED podszafkowy oświetlający blat kuchenny
    const lightStrip = addM(g, new THREE.BoxGeometry(W - 0.22, 0.016, 0.04), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }), 0, -0.008, -0.04);

    return { group: g, anim: { doorL, doorM, doorR, lightStrip }, w: W, d: D };
  }

  function buildKitchenCoffeeStation() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Nowoczesny ekspres biurowy (stal + antracyt + zbiornik wody + panel dotykowy + dysze + tacka)
    addM(g, new THREE.BoxGeometry(0.34, 0.035, 0.42), MAT.darkMetal, 0, 0.0175, 0.01); // podstawa z tacką
    addM(g, new THREE.BoxGeometry(0.30, 0.006, 0.14), MAT.chrome, 0, 0.037, 0.135); // kratka ociekacza
    addM(g, new THREE.BoxGeometry(0.34, 0.38, 0.27), MAT.ral7016, 0, 0.225, -0.065); // korpus
    addM(g, new THREE.BoxGeometry(0.34, 0.13, 0.15), MAT.steel, 0, 0.35, 0.105); // głowica czołowa
    addM(g, new THREE.BoxGeometry(0.08, 0.18, 0.24), MAT.glassWater, 0.175, 0.20, -0.06); // zbiornik wody
    // Pojemnik na ziarna kawy na górze
    addM(g, new THREE.CylinderGeometry(0.075, 0.068, 0.065, 14), getColorMat(0x27170a), -0.05, 0.435, -0.06);
    addM(g, new THREE.CylinderGeometry(0.08, 0.08, 0.016, 14), MAT.glassClear, -0.05, 0.47, -0.06);
    // Ekran dotykowy
    const scrTex = makeCanvasTex(128, 80, (ctx, w, h) => {
      ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#fbbf24"; ctx.font = "bold 16px Segoe UI, sans-serif"; ctx.fillText("ESPRESSO", 18, 28);
      ctx.fillStyle = "#4ade80"; ctx.font = "bold 13px monospace"; ctx.fillText("GOTOWY • 93°C", 12, 54);
    });
    addM(g, new THREE.PlaneGeometry(0.16, 0.085), new THREE.MeshBasicMaterial({ map: scrTex }), -0.02, 0.355, 0.182);
    const led = addM(g, new THREE.BoxGeometry(0.026, 0.026, 0.012), new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.105, 0.355, 0.182);
    // Dysza kawowa + rurka do mleka
    addM(g, new THREE.BoxGeometry(0.075, 0.095, 0.055), MAT.chrome, 0, 0.24, 0.15);
    addM(g, new THREE.CylinderGeometry(0.008, 0.008, 0.028, 6), MAT.chrome, -0.018, 0.185, 0.15);
    addM(g, new THREE.CylinderGeometry(0.008, 0.008, 0.028, 6), MAT.chrome, 0.018, 0.185, 0.15);
    // Filiżanka pod dyszą + poziom kawy + strumień + para!
    const cup = new THREE.Group(); cup.position.set(0, 0.082, 0.145);
    addM(cup, new THREE.CylinderGeometry(0.04, 0.033, 0.086, 16, 1, true), MAT.ceramicWhite, 0, 0, 0);
    addM(cup, new THREE.TorusGeometry(0.022, 0.005, 6, 10), MAT.ceramicWhite, 0.042, 0, 0);
    const coffeeFill = addM(cup, new THREE.CircleGeometry(0.035, 12), getColorMat(0x3f2008), 0, -0.02, 0, -Math.PI / 2, 0, 0);
    coffeeFill.visible = false;
    addM(cup, new THREE.CircleGeometry(0.033, 16), MAT.ceramicWhite, 0, -0.041, 0, -Math.PI / 2, 0, 0);
    g.add(cup);
    const coffeeStream = addM(g, new THREE.CylinderGeometry(0.005, 0.006, 0.14, 8), getColorMat(0x82421c), -0.018, 0.125, 0.15);
    coffeeStream.visible = false;
    const steam = [];
    for (let si = 0; si < 4; si++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.024 + si * 0.005, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42, depthWrite: false })
      );
      puff.position.set(0, 0.14 + si * 0.04, 0.145);
      puff.visible = false;
      g.add(puff);
      steam.push(puff);
    }
    return { group: g, anim: { cup, coffeeFill, coffeeStream, led, steam }, w: 0.42, d: 0.44 };
  }

  function buildCafeRoundTable() {
    const { MAT } = initShared();
    const g = new THREE.Group();
    // Chromowana baza krzyżowa + nóżki gumowe
    addM(g, new THREE.BoxGeometry(0.58, 0.028, 0.055), MAT.chrome, 0, 0.024, 0);
    addM(g, new THREE.BoxGeometry(0.055, 0.028, 0.58), MAT.chrome, 0, 0.024, 0);
    [[-0.26, 0], [0.26, 0], [0, -0.26], [0, 0.26]].forEach(([fx, fz]) => {
      addM(g, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 10), MAT.rubber, fx, 0.007, fz);
    });
    // Kolumna środkowa
    addM(g, new THREE.CylinderGeometry(0.036, 0.042, 0.70, 14), MAT.chrome, 0, 0.37, 0);
    // Okrągły blat dębowy
    addM(g, new THREE.CylinderGeometry(0.42, 0.42, 0.036, 26), MAT.oak, 0, 0.735, 0);
    // Mały serwetnik + mini sukulent + filiżanka na blacie
    addM(g, new THREE.CylinderGeometry(0.042, 0.036, 0.052, 10), MAT.terracotta, -0.1, 0.778, -0.06);
    addM(g, new THREE.SphereGeometry(0.044, 8, 6), getColorMat(0x22c55e), -0.1, 0.818, -0.06).scale.set(1.1, 0.65, 1.1);
    addM(g, new THREE.BoxGeometry(0.09, 0.075, 0.05), MAT.steel, 0.13, 0.79, -0.04);
    const cup = new THREE.Group(); cup.position.set(0.05, 0.79, 0.15);
    addM(cup, new THREE.CylinderGeometry(0.038, 0.032, 0.078, 10), MAT.ceramicWhite, 0, 0, 0);
    addM(cup, new THREE.CircleGeometry(0.033, 10), getColorMat(0x3f2008), 0, 0.035, 0, -Math.PI / 2, 0, 0);
    g.add(cup);
    return { group: g, anim: { cup }, w: 0.86, d: 0.86 };
  }

  function buildCafeChair(accentHex = 0x0f766e) {
    const { MAT } = initShared();
    const g = new THREE.Group();
    const shellMat = getColorMat(accentHex);
    const frameMat = MAT.darkMetal;
    const up = new THREE.Vector3(0, 1, 0);

    function addCylBetween(pBot, pTop, rTop, rBot, mat) {
      const dir = new THREE.Vector3().subVectors(pTop, pBot);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, dir.length(), 10), mat);
      mesh.position.copy(pBot).add(pTop).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(up, dir.normalize());
      g.add(mesh);
      return mesh;
    }

    // Solidna rama krzyżowa pod siedziskiem (zero wiszących lub wystających nóg!)
    addM(g, new THREE.BoxGeometry(0.32, 0.024, 0.30), frameMat, 0, 0.422, 0.0);
    const legs = [
      [[-0.185, 0.014, -0.175], [-0.13, 0.422, -0.125]],
      [[0.185, 0.014, -0.175], [0.13, 0.422, -0.125]],
      [[-0.185, 0.014, 0.175], [-0.13, 0.422, 0.125]],
      [[0.185, 0.014, 0.175], [0.13, 0.422, 0.125]]
    ];
    legs.forEach(([b, t]) => {
      const pBot = new THREE.Vector3(b[0], b[1], b[2]);
      const pTop = new THREE.Vector3(t[0], t[1], t[2]);
      addCylBetween(pBot, pTop, 0.018, 0.013, MAT.oak);
      // Stopka gumowa dokładnie na końcu nogi na podłodze!
      addM(g, new THREE.CylinderGeometry(0.015, 0.016, 0.016, 10), MAT.rubber, b[0], 0.008, b[2]);
    });
    // Cienkie stalowe rozpórki stabilizujące pod siedziskiem
    addCylBetween(new THREE.Vector3(-0.155, 0.25, -0.145), new THREE.Vector3(0.155, 0.25, 0.145), 0.005, 0.005, frameMat);
    addCylBetween(new THREE.Vector3(0.155, 0.25, -0.145), new THREE.Vector3(-0.155, 0.25, 0.145), 0.005, 0.005, frameMat);

    // Wyprofilowane siedzisko z zaokrągloną krawędzią przednią + miękka poduszka
    addM(g, new THREE.BoxGeometry(0.41, 0.036, 0.36), shellMat, 0, 0.448, -0.01);
    addM(g, new THREE.CylinderGeometry(0.022, 0.022, 0.40, 12), shellMat, 0, 0.446, 0.17, 0, 0, Math.PI / 2);
    addM(g, new THREE.BoxGeometry(0.36, 0.02, 0.32), MAT.cushionGray, 0, 0.47, -0.005);

    // Dwa eleganckie wsporniki łączące siedzisko z wyprofilowanym łukowym oparciem (facing +Z!)
    [-0.125, 0.125].forEach((sx) => {
      addCylBetween(new THREE.Vector3(sx, 0.44, -0.145), new THREE.Vector3(sx, 0.72, -0.205), 0.011, 0.013, frameMat);
    });
    // Trzysegmentowe łukowe oparcie kubełkowe (miękko otacza plecy!)
    addM(g, new THREE.BoxGeometry(0.24, 0.22, 0.034), shellMat, 0, 0.735, -0.195, -0.10, 0, 0);
    addM(g, new THREE.BoxGeometry(0.11, 0.21, 0.032), shellMat, -0.155, 0.73, -0.168, -0.08, 0.38, 0);
    addM(g, new THREE.BoxGeometry(0.11, 0.21, 0.032), shellMat, 0.155, 0.73, -0.168, -0.08, -0.38, 0);
    addM(g, new THREE.CylinderGeometry(0.017, 0.017, 0.24, 10), shellMat, 0, 0.843, -0.206, 0, 0, Math.PI / 2);

    return { group: g, anim: {}, w: 0.44, d: 0.44 };
  }

  return {
    initShared,
    makeCanvasTex,
    createCharacterV2,
    buildCabinetRODO,
    buildGlassVitrine,
    buildLockerBHP,
    buildLateralFile4,
    buildMapCabinetA0,
    buildRollingPedestal,
    buildCredenza,
    buildWarehouseRack,
    buildBankerBox,
    buildEuroCrate,
    buildPlatformCart,
    buildPalletStack,
    buildMFPFinisher,
    buildDesktopPrinterToner,
    buildZebraPrinter,
    buildFlatbedScanner,
    buildShredder,
    buildUPSTower,
    buildLaptop,
    buildPlant,
    buildWaterCooler,
    buildMicrowave,
    buildMiniFridge,
    buildRecyclingBins,
    buildWhiteboard,
    buildConfTV,
    buildFireExtinguishers,
    buildAirPurifier,
    buildCoatRack,
    buildWallClock,
    buildFramedArt,
    buildSpinChair,
    buildPowerStrip,
    buildErgonomicChairV2,
    buildOfficeDeskV2,
    buildExecutiveDeskV2,
    buildConferenceTableV2,
    buildCanonPlotterA0,
    buildToiletStall,
    buildSinkVanity,
    buildHandDryer,
    buildUrinal,
    buildServerRack42U,
    buildServerCRACUnit,
    buildKitchenCounterAndSink,
    buildKitchenWallCabinets,
    buildKitchenCoffeeStation,
    buildCafeRoundTable,
    buildCafeChair
  };
})();
