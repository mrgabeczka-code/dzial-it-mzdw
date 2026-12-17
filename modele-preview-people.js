// ============================================================================
// PODGLĄD MODELI 3D — STREFA 4: 22 RÓŻNORODNYCH PRACOWNIKÓW (WERSJA V2)
// Gładkie anatomiczne kształty bez „kwadratowości”:
//   • Tułów z LatheGeometry (sylwetka męska/damska, talia, ramiona, brzuch)
//   • Kończyny z CapsuleGeometry, zgięte łokcie, dłonie z kciukiem, zegarki
//   • Profilowane buty (sneakersy, półbuty, czółenka na obcasie) i spódnice
//   • Głowa z szczęką/podbródkiem, uszami, nosem, powiekami z mruganiem,
//     kolorową tęczówką + blikiem, zakrzywionymi brwiami i uśmiechem (Torus)
//   • Okulary z prawdziwych oprawek (Torus + zauszniki + szkła)
//   • Organiczne fryzury (TubeGeometry / Lathe / warstwy fal), brody i kaski
//   • 2-rzędowy podest (11 z przodu + 11 z tyłu przesuniętych o pół kroku)
// ============================================================================

(function () {
  const S = window.MODEL_SHOWROOM;
  if (!S) {
    console.error("Brak window.MODEL_SHOWROOM — wczytaj najpierw modele-preview.js");
    return;
  }

  const { scene, MAT, addMesh, addSign, registerPreset, registerAnim } = S;

  // --------------------------------------------------------------------------
  // WSPÓŁDZIELONE GEOMETRIE RZEŹBIONE (LatheGeometry / CapsuleGeometry)
  // --------------------------------------------------------------------------
  function makeTorsoGeo(female) {
    const pts = female
      ? [
          new THREE.Vector2(0.01, 0.0),
          new THREE.Vector2(0.168, 0.01),
          new THREE.Vector2(0.184, 0.08),
          new THREE.Vector2(0.145, 0.22), // talia
          new THREE.Vector2(0.178, 0.36), // biust/klatka
          new THREE.Vector2(0.195, 0.46), // barki
          new THREE.Vector2(0.162, 0.525),
          new THREE.Vector2(0.072, 0.555),
          new THREE.Vector2(0.01, 0.56)
        ]
      : [
          new THREE.Vector2(0.01, 0.0),
          new THREE.Vector2(0.178, 0.01),
          new THREE.Vector2(0.186, 0.1),
          new THREE.Vector2(0.176, 0.22),
          new THREE.Vector2(0.208, 0.38), // klatka
          new THREE.Vector2(0.228, 0.48), // szerokie barki
          new THREE.Vector2(0.186, 0.535),
          new THREE.Vector2(0.078, 0.565),
          new THREE.Vector2(0.01, 0.57)
        ];
    const g = new THREE.LatheGeometry(pts, 20);
    g.scale(1.0, 1.0, 0.64);
    g.computeVertexNormals();
    return g;
  }

  function makeSkirtGeo(kind) {
    const pts =
      kind === "pencil"
        ? [
            new THREE.Vector2(0.146, 0.0), // dół przy kolanach
            new THREE.Vector2(0.188, 0.18),
            new THREE.Vector2(0.194, 0.32),
            new THREE.Vector2(0.156, 0.42)
          ]
        : [
            // plisowana / A-line midi
            new THREE.Vector2(0.265, 0.0),
            new THREE.Vector2(0.222, 0.16),
            new THREE.Vector2(0.192, 0.34),
            new THREE.Vector2(0.154, 0.45)
          ];
    const g = new THREE.LatheGeometry(pts, kind === "pleated" ? 16 : 22);
    g.scale(1.0, 1.0, 0.72);
    g.computeVertexNormals();
    return g;
  }

  function makeBobHairGeo() {
    const pts = [
      new THREE.Vector2(0.152, -0.04),
      new THREE.Vector2(0.174, 0.04),
      new THREE.Vector2(0.178, 0.14),
      new THREE.Vector2(0.162, 0.23),
      new THREE.Vector2(0.115, 0.28)
    ];
    // Otwarcie od przodu (+Z), żeby bob okalał boki i tył głowy bez zakrywania twarzy!
    const g = new THREE.LatheGeometry(pts, 20, Math.PI * 0.28, Math.PI * 1.44);
    g.scale(0.98, 1.0, 1.02);
    g.computeVertexNormals();
    return g;
  }

  const TORSO_MALE_GEO = makeTorsoGeo(false);
  const TORSO_FEMALE_GEO = makeTorsoGeo(true);
  const SKIRT_PENCIL_GEO = makeSkirtGeo("pencil");
  const SKIRT_PLEATED_GEO = makeSkirtGeo("pleated");
  const BOB_HAIR_GEO = makeBobHairGeo();

  // Krzywa smycz biurowa układająca się na klatce piersiowej
  function addCurvedLanyard(torso, colorHex, rainbow, female) {
    const zF = female ? 0.118 : 0.132;
    const wTop = 0.068;
    const mkStrap = (side, colMat, segIdx = 0, totalSegs = 1) => {
      const t0 = segIdx / totalSegs;
      const t1 = (segIdx + 1) / totalSegs;
      const lerpP = (t) =>
        new THREE.Vector3(
          side * wTop * (1 - t),
          0.515 - 0.24 * t,
          0.088 + (zF - 0.088) * Math.sin(t * Math.PI * 0.65) + 0.015 * (1 - t)
        );
      const pts = [lerpP(t0), lerpP((t0 + t1) / 2), lerpP(t1)];
      const curve = new THREE.CatmullRomCurve3(pts);
      addMesh(torso, new THREE.TubeGeometry(curve, 6, 0.0095, 6, false), colMat, 0, 0, 0, 0, 0, 0, false);
    };

    if (rainbow) {
      const cols = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x3b82f6, 0xa855f7];
      [-1, 1].forEach((side) => {
        cols.forEach((rc, ri) => {
          mkStrap(side, new THREE.MeshBasicMaterial({ color: rc }), ri, cols.length);
        });
      });
    } else {
      const lm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65 });
      [-1, 1].forEach((side) => mkStrap(side, lm));
    }
    // Metalowy karabińczyk + plastikowy identyfikator
    addMesh(torso, new THREE.CylinderGeometry(0.01, 0.01, 0.025, 8), MAT.chrome, 0, 0.265, zF + 0.006);
    addMesh(torso, new THREE.BoxGeometry(0.068, 0.095, 0.008), MAT.whiteMatte, 0, 0.205, zF + 0.01);
    addMesh(torso, new THREE.BoxGeometry(0.056, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: rainbow ? 0xa855f7 : colorHex }), 0, 0.236, zF + 0.012, 0, 0, 0, false);
    addMesh(torso, new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0x94a3b8 }), -0.014, 0.206, zF + 0.015, 0, 0, 0, false);
  }

  function buildRealisticPersonV2(cfg, x, baseY, z) {
    const g = new THREE.Group();
    g.position.set(x, baseY, z);

    const wScale = cfg.w || 1.0;
    const hScale = cfg.h || 1.0;
    const body = new THREE.Group();
    body.scale.set(wScale, hScale, cfg.d || wScale * 0.96);
    g.add(body);

    const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.56, metalness: 0.02 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xea7a7a, transparent: true, opacity: cfg.female ? 0.2 : 0.08 });
    const topMat = new THREE.MeshStandardMaterial({ color: cfg.top, roughness: 0.72, metalness: 0.03 });
    const botMat = new THREE.MeshStandardMaterial({ color: cfg.bot, roughness: 0.78, metalness: 0.02, side: cfg.skirt ? THREE.DoubleSide : THREE.FrontSide });
    const shoeMat = new THREE.MeshStandardMaterial({ color: cfg.shoe || 0x1e293b, roughness: 0.44, metalness: 0.08 });
    const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: cfg.bald ? 0.62 : 0.72, metalness: 0.04, side: cfg.hairStyle === "bob" ? THREE.DoubleSide : THREE.FrontSide });
    const lipMat = new THREE.MeshStandardMaterial({ color: cfg.lipCol || (cfg.female ? 0xc2546a : 0xa6615a), roughness: 0.42 });
    const beltMat = new THREE.MeshStandardMaterial({ color: cfg.beltCol || 0x261a14, roughness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.26, metalness: 0.88 });

    // --- NOGI, SPÓDNICA LUB SPODNIE, BUTY ---
    const legSkinOrTights = cfg.skirt ? new THREE.MeshStandardMaterial({ color: cfg.tights || cfg.skin, roughness: 0.6 }) : botMat;
    const hipX = cfg.female ? 0.095 : 0.105;

    [-hipX, hipX].forEach((lx) => {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.88, 0);
      // Udo (CapsuleGeometry)
      addMesh(leg, new THREE.CapsuleGeometry(cfg.skirt ? 0.068 : 0.082, 0.3, 6, 12), cfg.skirt ? legSkinOrTights : botMat, 0, -0.21, 0);
      // Kolano & łydka
      addMesh(leg, new THREE.CapsuleGeometry(cfg.skirt ? 0.052 : 0.065, 0.3, 6, 12), legSkinOrTights, 0, -0.56, 0);

      // Spodnie wykończone mankietem albo kostka
      if (!cfg.skirt) {
        addMesh(leg, new THREE.TorusGeometry(0.062, 0.012, 8, 14), botMat, 0, -0.74, 0, Math.PI / 2, 0, 0);
      }

      // Wyprofilowane buty (rounded toe box + zapiętek + podeszwa + sznurówki / obcas)
      const shoe = new THREE.Group();
      shoe.position.set(0, -0.82, 0.02);
      if (cfg.heels) {
        addMesh(shoe, new THREE.SphereGeometry(0.054, 12, 10), shoeMat, 0, -0.015, 0.055).scale.set(0.95, 0.62, 1.45);
        addMesh(shoe, new THREE.BoxGeometry(0.064, 0.055, 0.08), shoeMat, 0, 0.0, -0.025);
        addMesh(shoe, new THREE.CylinderGeometry(0.01, 0.008, 0.068, 8), shoeMat, 0, -0.026, -0.052);
      } else {
        addMesh(shoe, new THREE.CapsuleGeometry(0.048, 0.115, 6, 12), shoeMat, 0, -0.005, 0.045, Math.PI / 2, 0, 0).scale.set(1.02, 1.0, 0.78);
        addMesh(shoe, new THREE.CapsuleGeometry(0.051, 0.125, 6, 12), cfg.soleCol ? new THREE.MeshStandardMaterial({ color: cfg.soleCol, roughness: 0.7 }) : MAT.whiteMatte, 0, -0.036, 0.045, Math.PI / 2, 0, 0).scale.set(1.02, 1.0, 0.34);
        // Język i sznurówki
        addMesh(shoe, new THREE.BoxGeometry(0.052, 0.008, 0.045), MAT.whiteMatte, 0, 0.028, 0.045, 0.25, 0, 0);
      }
      leg.add(shoe);
      body.add(leg);
    });

    // Miednica / Biodra / Spódnica
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.87, 0);
    body.add(pelvis);
    if (cfg.skirt) {
      const skGeo = cfg.skirt === "pencil" ? SKIRT_PENCIL_GEO : SKIRT_PLEATED_GEO;
      const skY = cfg.skirt === "pencil" ? -0.34 : -0.37;
      addMesh(pelvis, skGeo, botMat, 0, skY, 0);
    } else {
      addMesh(pelvis, new THREE.SphereGeometry(cfg.female ? 0.168 : 0.178, 16, 12), botMat, 0, 0.01, 0).scale.set(1.06, 0.72, 0.68);
    }

    // --- RZEŹBIONY TUŁÓW (LatheGeometry!) ---
    const torso = new THREE.Group();
    torso.position.set(0, 0.9, 0);
    body.add(torso);
    addMesh(torso, cfg.female ? TORSO_FEMALE_GEO : TORSO_MALE_GEO, topMat, 0, 0, 0);

    // Pasek z klamrą (między biodrami a tułowiem)
    if (!cfg.noBelt && !cfg.overalls) {
      addMesh(torso, new THREE.TorusGeometry(cfg.female ? 0.148 : 0.164, 0.016, 8, 22), beltMat, 0, 0.025, 0, Math.PI / 2, 0, 0).scale.set(1.05, 0.68, 1.0);
      addMesh(torso, new THREE.BoxGeometry(0.048, 0.036, 0.018), cfg.female ? brassMat : MAT.chrome, 0, 0.025, cfg.female ? 0.112 : 0.122);
    }

    // Miękki brzuszek (Jacek / Daniel)
    if (cfg.belly) {
      const bm = addMesh(torso, new THREE.SphereGeometry(cfg.belly, 18, 14), topMat, 0, 0.14, 0.068);
      bm.scale.set(1.0, 0.92, 0.76);
    }

    // Ogrodniczki robocze (Konserwator)
    if (cfg.overalls) {
      const ovMat = new THREE.MeshStandardMaterial({ color: cfg.bot, roughness: 0.8 });
      addMesh(torso, new THREE.BoxGeometry(0.24, 0.28, 0.03), ovMat, 0, 0.28, 0.126);
      [-0.085, 0.085].forEach((sx) => {
        addMesh(torso, new THREE.BoxGeometry(0.035, 0.22, 0.02), ovMat, sx, 0.44, 0.11, -0.18, 0, 0);
        addMesh(torso, new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), brassMat, sx, 0.39, 0.142, Math.PI / 2, 0, 0);
      });
      // Kieszeń na narzędzia / pas monterski
      addMesh(torso, new THREE.BoxGeometry(0.14, 0.1, 0.022), MAT.darkMetal, 0.14, 0.05, 0.1);
      addMesh(torso, new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), new THREE.MeshBasicMaterial({ color: 0xfacc15 }), 0.12, 0.11, 0.11, 0, 0, 0.15, false);
    }

    // Kamizelka odblaskowa (Drogowiec / Geodeta)
    if (cfg.vest) {
      const vm = new THREE.MeshStandardMaterial({ color: cfg.vestColor || 0xeab308, roughness: 0.6 });
      const rm = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.22 });
      const vMesh = addMesh(torso, cfg.female ? TORSO_FEMALE_GEO : TORSO_MALE_GEO, vm, 0, 0.03, 0);
      vMesh.scale.set(1.045, 0.8, 1.05);
      addMesh(torso, new THREE.TorusGeometry(0.172, 0.018, 6, 22), rm, 0, 0.16, 0, Math.PI / 2, 0, 0).scale.set(1.08, 0.7, 1.0);
      addMesh(torso, new THREE.TorusGeometry(0.18, 0.018, 6, 22), rm, 0, 0.31, 0, Math.PI / 2, 0, 0).scale.set(1.1, 0.7, 1.0);
      // Zamek kamizelki
      addMesh(torso, new THREE.BoxGeometry(0.016, 0.38, 0.014), MAT.darkMetal, 0, 0.24, 0.142);
    }

    // Bluza z kapturem (hoodie) — kieszeń kangur + kołnierz kaptura + sznurki
    if (cfg.hoodie) {
      addMesh(torso, new THREE.TorusGeometry(0.115, 0.042, 10, 18), topMat, 0, 0.525, -0.02, Math.PI / 2 + 0.15, 0, 0).scale.set(1.12, 1.0, 0.9);
      [-0.04, 0.04].forEach((dx) => addMesh(torso, new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), MAT.whiteMatte, dx, 0.43, 0.135, 0.12, 0, dx * -0.8));
      addMesh(torso, new THREE.BoxGeometry(0.24, 0.13, 0.035), topMat, 0, 0.15, 0.12);
    }

    // Koszula wewnętrzna, klapy marynarki, guziki, krawat, apaszka
    if (cfg.shirtInner) {
      const sMat = new THREE.MeshStandardMaterial({ color: cfg.shirtInner, roughness: 0.65 });
      const vTop = new THREE.Shape();
      vTop.moveTo(-0.075, 0.18); vTop.lineTo(0.075, 0.18); vTop.lineTo(0.016, -0.1); vTop.lineTo(-0.016, -0.1); vTop.closePath();
      const vGeo = new THREE.ExtrudeGeometry(vTop, { depth: 0.022, bevelEnabled: false });
      addMesh(torso, vGeo, sMat, 0, 0.36, cfg.female ? 0.104 : 0.118);
      // Klapy marynarki
      [-1, 1].forEach((side) => {
        addMesh(torso, new THREE.CapsuleGeometry(0.022, 0.24, 5, 8), topMat, side * 0.056, 0.42, cfg.female ? 0.128 : 0.142, 0.1, 0, side * 0.25);
      });
      // Guziki
      [0.2, 0.12].forEach((by) => addMesh(torso, new THREE.CylinderGeometry(0.01, 0.01, 0.01, 10), MAT.darkMetal, 0, by, cfg.female ? 0.126 : 0.138, Math.PI / 2, 0, 0));
    } else if (cfg.collar) {
      // Kołnierzyk polo / koszulki
      addMesh(torso, new THREE.TorusGeometry(0.09, 0.022, 8, 16), topMat, 0, 0.535, 0, Math.PI / 2 + 0.12, 0, 0).scale.set(1.06, 0.9, 1.0);
    }

    if (cfg.tie) {
      const tm = new THREE.MeshStandardMaterial({ color: cfg.tie, roughness: 0.46 });
      addMesh(torso, new THREE.SphereGeometry(0.02, 8, 8), tm, 0, 0.515, 0.138);
      const tShape = new THREE.Shape();
      tShape.moveTo(-0.016, 0); tShape.lineTo(0.016, 0); tShape.lineTo(0.028, -0.24); tShape.lineTo(0, -0.29); tShape.lineTo(-0.028, -0.24); tShape.closePath();
      addMesh(torso, new THREE.ExtrudeGeometry(tShape, { depth: 0.012, bevelEnabled: false }), tm, 0, 0.5, 0.139);
    }

    if (cfg.scarf) {
      const scm = new THREE.MeshStandardMaterial({ color: cfg.scarf, roughness: 0.65 });
      addMesh(torso, new THREE.TorusGeometry(0.098, 0.032, 10, 18), scm, 0, 0.525, 0.01, Math.PI / 2 + 0.12, 0, 0).scale.set(1.06, 0.92, 0.9);
      addMesh(torso, new THREE.CapsuleGeometry(0.024, 0.18, 5, 8), scm, 0.045, 0.39, 0.125, -0.15, 0, -0.16);
    }

    if (cfg.pearls) {
      for (let i = 0; i < 9; i++) {
        const a = -1.05 + (i / 8) * 2.1;
        addMesh(torso, new THREE.SphereGeometry(0.009, 8, 8), MAT.whiteMatte, Math.sin(a) * 0.088, 0.5 - Math.cos(a) * 0.022, 0.07 + Math.cos(a) * 0.045, 0, 0, 0, false);
      }
    }

    if (cfg.policeBadge) {
      addMesh(torso, new THREE.CylinderGeometry(0.022, 0.022, 0.008, 6), brassMat, 0.095, 0.42, 0.128, Math.PI / 2, 0, 0);
      // Pagony na barkach
      [-0.185, 0.185].forEach((px) => addMesh(torso, new THREE.BoxGeometry(0.075, 0.016, 0.045), brassMat, px, 0.51, 0, 0, 0, px > 0 ? -0.35 : 0.35));
      // Krótkofalówka przy pasie
      addMesh(torso, new THREE.BoxGeometry(0.045, 0.1, 0.032), MAT.plasticDark, -0.17, 0.09, 0.09);
      addMesh(torso, new THREE.CylinderGeometry(0.006, 0.004, 0.12, 6), MAT.rubber, -0.17, 0.19, 0.09);
    }

    if (cfg.lanyard) addCurvedLanyard(torso, cfg.lanyard, cfg.rainbow, cfg.female);

    // Plecak (Praktykantka IT)
    if (cfg.backpack) {
      const bpMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
      addMesh(torso, new THREE.CapsuleGeometry(0.115, 0.19, 6, 12), bpMat, 0, 0.3, -0.16).scale.set(1.2, 1.0, 0.75);
      [-0.095, 0.095].forEach((sx) => addMesh(torso, new THREE.BoxGeometry(0.03, 0.34, 0.018), MAT.darkMetal, sx, 0.35, 0.12, -0.15, 0, 0));
    }

    // --- RAMIONA Z ZAOKRĄGLONYMI BARKAMI, ŁOKCIAMI I DŁONIAMI Z KCIUKIEM ---
    const shX = cfg.female ? 0.21 : 0.236;
    const armL = new THREE.Group(); armL.position.set(-shX, 0.465, 0);
    const armR = new THREE.Group(); armR.position.set(shX, 0.465, 0);
    const elbowL = new THREE.Group(); elbowL.position.set(0, -0.255, 0);
    const elbowR = new THREE.Group(); elbowR.position.set(0, -0.255, 0);

    [[armL, elbowL, -1], [armR, elbowR, 1]].forEach(([arm, elbow, side]) => {
      // Bark + rękaw/ramię
      addMesh(arm, new THREE.SphereGeometry(cfg.female ? 0.058 : 0.068, 12, 10), topMat, 0, 0, 0);
      addMesh(arm, new THREE.CapsuleGeometry(cfg.female ? 0.048 : 0.056, 0.18, 6, 10), topMat, 0, -0.12, 0);
      if (cfg.shortSleeve) {
        addMesh(arm, new THREE.TorusGeometry(cfg.female ? 0.05 : 0.058, 0.01, 6, 12), topMat, 0, -0.19, 0, Math.PI / 2, 0, 0);
      }
      // Przedramię w grupie łokcia
      const foreMat = cfg.shortSleeve ? skinMat : topMat;
      addMesh(elbow, new THREE.SphereGeometry(cfg.female ? 0.044 : 0.05, 10, 8), foreMat, 0, 0, 0);
      addMesh(elbow, new THREE.CapsuleGeometry(cfg.female ? 0.038 : 0.044, 0.165, 6, 10), foreMat, 0, -0.11, 0);
      // Mankiet lub zegarek na nadgarstku
      if (!cfg.shortSleeve) {
        addMesh(elbow, new THREE.TorusGeometry(0.042, 0.008, 6, 12), cfg.shirtInner ? MAT.whiteMatte : topMat, 0, -0.215, 0, Math.PI / 2, 0, 0);
      }
      if (side === -1 && cfg.watch !== false) {
        addMesh(elbow, new THREE.TorusGeometry(0.041, 0.006, 6, 12), MAT.darkMetal, 0, -0.228, 0, Math.PI / 2, 0, 0);
        addMesh(elbow, new THREE.BoxGeometry(0.024, 0.008, 0.028), new THREE.MeshStandardMaterial({ color: cfg.smartWatch ? 0x38bdf8 : 0xe2e8f0, metalness: 0.7, roughness: 0.2 }), -0.02, -0.228, 0.034);
      }
      // Dłoń (spłaszczona dłoń + zaokrąglone palce + kciuk!)
      const hand = new THREE.Group(); hand.position.set(0, -0.268, 0.006);
      addMesh(hand, new THREE.SphereGeometry(0.041, 10, 8), skinMat, 0, 0, 0).scale.set(0.68, 1.15, 0.92);
      addMesh(hand, new THREE.CapsuleGeometry(0.011, 0.028, 4, 6), skinMat, side * -0.016, 0.002, 0.034, 0.55, 0, side * 0.35);
      addMesh(hand, new THREE.CapsuleGeometry(0.022, 0.02, 4, 8), skinMat, 0, -0.042, 0.01).scale.set(0.75, 1.0, 1.1);
      elbow.add(hand);

      arm.add(elbow);
      arm.rotation.z = side * 0.09; // lekko odstają od bioder
      elbow.rotation.x = -0.14; // naturalnie lekko ugięte łokcie!
      torso.add(arm);
    });

    // --- GŁOWA RZEŹBIONA + EKSPRESYJNA TWARZ ---
    const headG = new THREE.Group();
    headG.position.set(0, 0.555, 0);
    // Kontr-skala szerokości głowy, żeby grubsi bohaterowie mieli naturalne głowy!
    const headFix = Math.max(0.84, Math.min(1.06, 1.0 / wScale * 1.01));
    headG.scale.set(headFix, 1.0, headFix);
    torso.add(headG);

    // Szyja z miękkim przejściem
    addMesh(headG, new THREE.CylinderGeometry(0.06, 0.072, 0.12, 14), skinMat, 0, 0.04, 0);
    // Czaszka + zwężona szczęka/podbródek (brak efektu „balona”)
    addMesh(headG, new THREE.SphereGeometry(0.146, 22, 18), skinMat, 0, 0.215, -0.005).scale.set(0.94, 1.04, 0.98);
    addMesh(headG, new THREE.SphereGeometry(0.114, 18, 14), skinMat, 0, 0.142, 0.02).scale.set(0.91, 0.94, 0.94);

    // Uszy rzeźbione z obrąbkiem (Torus)
    [-0.136, 0.136].forEach((ex) => {
      addMesh(headG, new THREE.SphereGeometry(0.024, 10, 8), skinMat, ex, 0.205, -0.005).scale.set(0.45, 1.15, 0.85);
      addMesh(headG, new THREE.TorusGeometry(0.018, 0.006, 6, 10), skinMat, ex * 1.01, 0.208, -0.005, 0, Math.PI / 2, 0);
    });

    // Delikatny rumieniec na policzkach
    [-0.078, 0.078].forEach((bx) => {
      addMesh(headG, new THREE.SphereGeometry(0.028, 10, 8), blushMat, bx, 0.175, 0.112, 0, 0, 0, false).scale.set(1.2, 0.72, 0.28);
    });

    // Rzeźbiony nos (grzbiet + koniuszek — ZERO sześcianu!)
    addMesh(headG, new THREE.CapsuleGeometry(0.013, 0.036, 5, 8), skinMat, 0, 0.194, 0.132, -0.34, 0, 0);
    addMesh(headG, new THREE.SphereGeometry(0.019, 10, 8), skinMat, 0, 0.172, 0.148).scale.set(1.05, 0.78, 0.92);

    // Oczy z tęczówką, źrenicą, blikiem i powiekami (mruganie!)
    const irisMat = new THREE.MeshBasicMaterial({ color: cfg.eyeCol || 0x2563eb });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyelids = [];
    [-0.049, 0.049].forEach((ex, idx) => {
      const side = idx === 0 ? -1 : 1;
      addMesh(headG, new THREE.SphereGeometry(0.023, 14, 12), scleraMat, ex, 0.222, 0.118, 0, 0, 0, false).scale.set(1.0, 0.88, 0.65);
      addMesh(headG, new THREE.SphereGeometry(0.0135, 12, 10), irisMat, ex, 0.222, 0.132, 0, 0, 0, false).scale.set(1.0, 1.0, 0.45);
      addMesh(headG, new THREE.SphereGeometry(0.007, 10, 8), pupilMat, ex, 0.222, 0.136, 0, 0, 0, false).scale.set(1.0, 1.0, 0.5);
      // Biały blik życia w oku!
      addMesh(headG, new THREE.SphereGeometry(0.0042, 6, 6), glintMat, ex + 0.005, 0.229, 0.139, 0, 0, 0, false);

      // Powieka górna (animowana przy mruganiu — przykrywa źrenicę i blik!)
      const lid = addMesh(headG, new THREE.SphereGeometry(0.0255, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat, ex, 0.223, 0.121, -0.78, 0, 0, false);
      lid.scale.set(1.08, 0.98, 0.94);
      eyelids.push(lid);

      // Rzęsy delikatne (kobiety)
      if (cfg.female) {
        addMesh(headG, new THREE.TorusGeometry(0.021, 0.0032, 6, 12, Math.PI * 0.8), pupilMat, ex, 0.228, 0.132, 0.3, 0, Math.PI * 0.1, false);
      }

      // Zakrzywione brwi (Torus arc!)
      const browCol = new THREE.MeshStandardMaterial({ color: cfg.bald ? 0x475569 : cfg.hair, roughness: 0.8 });
      addMesh(headG, new THREE.TorusGeometry(0.032, cfg.female ? 0.0042 : 0.0062, 6, 12, Math.PI * 0.7), browCol, ex, 0.244, 0.128, 0, 0, Math.PI * 0.15 + side * 0.08, false);
    });

    // Usta (łuk uśmiechu TorusGeometry)
    const smile = addMesh(headG, new THREE.TorusGeometry(0.027, 0.0055, 8, 14, Math.PI * 0.85), lipMat, 0, 0.138, 0.128, 0.25, 0, Math.PI * 1.075, false);
    smile.scale.set(1.05, cfg.serious ? 0.35 : 0.78, 0.8);

    // Gładka broda i zakrzywione wąsy
    if (cfg.beard) {
      const bMat = new THREE.MeshStandardMaterial({ color: cfg.beardCol || cfg.hair, roughness: 0.86, side: THREE.DoubleSide });
      const jawB = addMesh(headG, new THREE.SphereGeometry(0.118, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.52), bMat, 0, 0.145, 0.026);
      jawB.scale.set(0.95, 0.96, 0.96);
      // Łączenie przy brodzie
      addMesh(headG, new THREE.CapsuleGeometry(0.024, 0.04, 6, 8), bMat, 0, 0.088, 0.105, 0.35, 0, 0).scale.set(1.3, 1.0, 0.8);
    }
    if (cfg.mustache) {
      const mMat = new THREE.MeshStandardMaterial({ color: cfg.beardCol || cfg.hair, roughness: 0.86 });
      addMesh(headG, new THREE.TorusGeometry(0.032, 0.0095, 6, 12, Math.PI * 0.82), mMat, 0, 0.142, 0.138, -0.25, 0, Math.PI * 0.09);
    }

    // Okulary z prawdziwych oprawek (Torus + mostek + zauszniki + przezroczyste szkła!)
    if (cfg.glasses) {
      const gm = new THREE.MeshStandardMaterial({ color: cfg.glassesCol || 0x1e293b, metalness: 0.78, roughness: 0.22 });
      const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.18, roughness: 0.06 });
      [-0.048, 0.048].forEach((ex, idx) => {
        const side = idx === 0 ? -1 : 1;
        addMesh(headG, new THREE.TorusGeometry(0.034, 0.0042, 8, 18), gm, ex, 0.221, 0.148, 0, 0, 0, false).scale.set(1.12, cfg.roundGlasses ? 1.02 : 0.82, 1.0);
        addMesh(headG, new THREE.CircleGeometry(0.031, 14), lensMat, ex, 0.221, 0.147, 0, 0, 0, false).scale.set(1.08, cfg.roundGlasses ? 0.98 : 0.78, 1.0);
        // Zausznik sięgający ucha
        addMesh(headG, new THREE.CylinderGeometry(0.0028, 0.0028, 0.148, 6), gm, ex + side * 0.036, 0.223, 0.075, Math.PI / 2, 0, 0, false);
      });
      addMesh(headG, new THREE.BoxGeometry(0.024, 0.005, 0.005), gm, 0, 0.226, 0.149, 0, 0, 0, false);
    }

    // --- ORGANICZNE FRYZURY I NAKRYCIA GŁOWY ---
    let tailG = null;
    if (cfg.hairStyle === "full") {
      // Bujne falowane włosy (Maciek 1)
      addMesh(headG, new THREE.SphereGeometry(0.156, 18, 14), hairMat, 0, 0.275, -0.015).scale.set(0.98, 0.74, 1.02);
      [
        [-0.06, 0.34, 0.06, 0.15, 0.2, 0.35],
        [0.01, 0.355, 0.075, -0.1, 0.0, 0.18],
        [0.07, 0.335, 0.055, 0.1, -0.25, -0.35],
        [-0.12, 0.27, 0.01, 0.1, 0.1, 0.2],
        [0.12, 0.27, 0.01, 0.1, -0.1, -0.2]
      ].forEach(([tx, ty, tz, rx, ry, rz]) => {
        addMesh(headG, new THREE.CapsuleGeometry(0.048, 0.075, 6, 10), hairMat, tx, ty, tz, rx, ry, rz);
      });
    } else if (cfg.hairStyle === "ponytail") {
      // Gładka czupryna + nisko spięty falowany kucyk (TubeGeometry!)
      addMesh(headG, new THREE.SphereGeometry(0.152, 18, 14), hairMat, 0, 0.258, -0.01).scale.set(0.96, 0.8, 1.02);
      tailG = new THREE.Group(); tailG.position.set(0, 0.18, -0.15);
      addMesh(tailG, new THREE.TorusGeometry(0.036, 0.011, 8, 14), new THREE.MeshBasicMaterial({ color: cfg.tieCol || 0x06b6d4 }), 0, 0.0, 0, Math.PI / 2 - 0.3, 0, 0, false);
      const pCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -0.09, -0.05),
        new THREE.Vector3(0, -0.22, -0.04),
        new THREE.Vector3(0, -0.34, -0.015)
      ]);
      addMesh(tailG, new THREE.TubeGeometry(pCurve, 12, 0.034, 10, false), hairMat, 0, 0, 0);
      addMesh(tailG, new THREE.SphereGeometry(0.028, 10, 8), hairMat, 0, -0.35, -0.015).scale.set(0.9, 1.4, 0.9);
      headG.add(tailG);
    } else if (cfg.hairStyle === "bob") {
      // Elegancki zaokrąglony bob (czapka na czubku + otwarty przód LatheGeometry!)
      addMesh(headG, new THREE.SphereGeometry(0.156, 18, 14), hairMat, 0, 0.268, -0.012).scale.set(0.99, 0.76, 1.03);
      addMesh(headG, BOB_HAIR_GEO, hairMat, 0, 0.095, -0.012);
      addMesh(headG, new THREE.CapsuleGeometry(0.034, 0.11, 6, 8), hairMat, -0.04, 0.325, 0.088, 0.2, 0, 1.25);
    } else if (cfg.hairStyle === "bun") {
      addMesh(headG, new THREE.SphereGeometry(0.152, 18, 14), hairMat, 0, 0.258, -0.012).scale.set(0.96, 0.82, 1.0);
      addMesh(headG, new THREE.SphereGeometry(0.072, 14, 12), hairMat, 0, 0.23, -0.17);
      addMesh(headG, new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), brassMat, 0, 0.25, -0.175, 0, 0, 0.85);
    } else if (cfg.hairStyle === "long") {
      addMesh(headG, new THREE.SphereGeometry(0.155, 18, 14), hairMat, 0, 0.258, -0.012).scale.set(0.98, 0.84, 1.02);
      tailG = new THREE.Group(); tailG.position.set(0, 0.2, -0.08);
      [-0.1, -0.05, 0, 0.05, 0.1].forEach((ox, i) => {
        const lc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ox, 0.02, 0),
          new THREE.Vector3(ox * 1.15, -0.14, -0.05 - (i % 2) * 0.02),
          new THREE.Vector3(ox * 1.1, -0.32, -0.035),
          new THREE.Vector3(ox * 1.05, -0.44, 0.01)
        ]);
        addMesh(tailG, new THREE.TubeGeometry(lc, 10, 0.038, 8, false), hairMat, 0, 0, 0);
      });
      headG.add(tailG);
    } else if (cfg.hairStyle === "curly") {
      addMesh(headG, new THREE.SphereGeometry(0.148, 14, 12), hairMat, 0, 0.26, -0.01);
      for (let i = 0; i < 16; i++) {
        const phi = Math.acos(1 - (i + 0.5) / 16 * 0.72);
        const theta = i * 2.399;
        addMesh(headG, new THREE.SphereGeometry(0.052 + (i % 3) * 0.008, 10, 8), hairMat, Math.sin(phi) * Math.cos(theta) * 0.135, 0.22 + Math.cos(phi) * 0.145, Math.sin(phi) * Math.sin(theta) * 0.13 - 0.015);
      }
    } else if (cfg.hairStyle === "short" || cfg.hairStyle === "sidepart") {
      addMesh(headG, new THREE.SphereGeometry(0.15, 18, 12), hairMat, 0, 0.27, -0.012).scale.set(0.95, 0.64, 0.99);
      if (cfg.hairStyle === "sidepart") {
        addMesh(headG, new THREE.CapsuleGeometry(0.032, 0.12, 5, 8), hairMat, 0.03, 0.34, 0.05, 0.1, 0, -1.22);
      }
    } else if (cfg.hairStyle === "cap") {
      // Czapka z daszkiem (Ochrona / Kurier)
      const capMat = new THREE.MeshStandardMaterial({ color: cfg.capCol || 0x0f172a, roughness: 0.7 });
      addMesh(headG, new THREE.SphereGeometry(0.158, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), capMat, 0, 0.245, -0.008);
      addMesh(headG, new THREE.CylinderGeometry(0.145, 0.15, 0.016, 16, 1, false, -Math.PI * 0.35, Math.PI * 0.7), capMat, 0, 0.255, 0.088, 0.14, 0, 0);
      addMesh(headG, new THREE.SphereGeometry(0.014, 8, 8), capMat, 0, 0.4, -0.008);
    } else if (cfg.hairStyle === "helmet") {
      const hm = new THREE.MeshStandardMaterial({ color: cfg.helmetCol || 0xf8fafc, roughness: 0.28, metalness: 0.12 });
      addMesh(headG, new THREE.SphereGeometry(0.168, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, 0, 0.25, -0.005);
      addMesh(headG, new THREE.CapsuleGeometry(0.022, 0.16, 6, 8), hm, 0, 0.4, 0, Math.PI / 2, 0, 0);
      addMesh(headG, new THREE.CylinderGeometry(0.176, 0.184, 0.018, 20), hm, 0, 0.248, 0.022);
      // Pasek pod brodę
      addMesh(headG, new THREE.TorusGeometry(0.115, 0.006, 6, 16, Math.PI), MAT.darkMetal, 0, 0.22, 0.015, Math.PI, 0, 0);
    }

    // --- REKWIZYTY W ZGIĘTYCH DŁONIACH ---
    if (cfg.prop === "coffee") {
      const cup = new THREE.Group(); cup.position.set(0, -0.265, 0.048); cup.rotation.x = 1.2;
      addMesh(cup, new THREE.CylinderGeometry(0.038, 0.03, 0.105, 14), MAT.whiteMatte, 0, 0, 0);
      addMesh(cup, new THREE.TorusGeometry(0.022, 0.006, 6, 10), MAT.whiteMatte, 0.038, 0, 0);
      addMesh(cup, new THREE.CylinderGeometry(0.034, 0.034, 0.008, 12), new THREE.MeshBasicMaterial({ color: 0x3b1f0f }), 0, 0.049, 0, 0, 0, 0, false);
      elbowR.add(cup);
    } else if (cfg.prop === "folder") {
      addMesh(elbowL, new THREE.BoxGeometry(0.035, 0.28, 0.22), new THREE.MeshStandardMaterial({ color: cfg.folderCol || 0x7c2d12, roughness: 0.65 }), -0.028, -0.18, 0.06, 0.2, 0, 0);
      addMesh(elbowL, new THREE.BoxGeometry(0.039, 0.08, 0.14), MAT.whiteMatte, -0.028, -0.14, 0.08, 0.2, 0, 0);
    } else if (cfg.prop === "map") {
      addMesh(elbowL, new THREE.CylinderGeometry(0.038, 0.038, 0.56, 12), MAT.whiteMatte, -0.035, -0.16, 0.06, 0.55, 0, 0);
      addMesh(elbowL, new THREE.CylinderGeometry(0.042, 0.042, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }), -0.035, -0.01, 0.22, 0.55, 0, 0);
    } else if (cfg.prop === "meal") {
      addMesh(elbowR, new THREE.BoxGeometry(0.17, 0.075, 0.13), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 }), -0.01, -0.25, 0.055, 1.2, 0, 0);
    } else if (cfg.prop === "toner") {
      addMesh(torso, new THREE.BoxGeometry(0.42, 0.145, 0.22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }), 0, 0.21, 0.26);
      addMesh(torso, new THREE.BoxGeometry(0.28, 0.06, 0.224), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0.22, 0.26, 0, 0, 0, false);
    } else if (cfg.prop === "parcel") {
      addMesh(torso, new THREE.BoxGeometry(0.36, 0.28, 0.3), new THREE.MeshStandardMaterial({ color: 0xb98d5e, roughness: 0.85 }), 0, 0.24, 0.28);
      addMesh(torso, new THREE.BoxGeometry(0.12, 0.09, 0.304), MAT.whiteMatte, -0.05, 0.28, 0.28);
    } else if (cfg.prop === "tablet") {
      addMesh(elbowR, new THREE.BoxGeometry(0.18, 0.012, 0.24), MAT.plasticDark, -0.02, -0.26, 0.06, 1.05, 0, 0);
      addMesh(elbowR, new THREE.PlaneGeometry(0.16, 0.22), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), -0.02, -0.252, 0.06, -0.52, 0, 0, false);
    } else if (cfg.prop === "laptop") {
      addMesh(elbowL, new THREE.BoxGeometry(0.28, 0.024, 0.2), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.26 }), -0.04, -0.18, 0.05, 0.15, 0, 0.1);
    } else if (cfg.prop === "pole") {
      // Pionowa tyczka geodezyjna biało-czerwona!
      const pg = new THREE.Group(); pg.position.set(0.015, -0.25, 0.04); pg.rotation.x = 0.87;
      for (let i = 0; i < 6; i++) {
        addMesh(pg, new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0xdc2626 }), 0, -0.52 + i * 0.32, 0);
      }
      elbowR.add(pg);
    } else if (cfg.prop === "usb") {
      addMesh(elbowR, new THREE.BoxGeometry(0.026, 0.012, 0.075), new THREE.MeshStandardMaterial({ color: 0x0284c7 }), 0, -0.265, 0.05, 1.2, 0, 0);
      addMesh(elbowR, new THREE.BoxGeometry(0.018, 0.008, 0.022), MAT.chrome, 0, -0.245, 0.088, 1.2, 0, 0);
    } else if (cfg.prop === "drill") {
      addMesh(elbowR, new THREE.BoxGeometry(0.06, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: 0xeab308 }), 0, -0.26, 0.05, 1.2, 0, 0);
      addMesh(elbowR, new THREE.CylinderGeometry(0.028, 0.024, 0.16, 10), MAT.darkMetal, 0, -0.21, 0.09, Math.PI / 2, 0, 0);
    } else if (cfg.prop === "briefcase") {
      addMesh(elbowR, new THREE.BoxGeometry(0.08, 0.28, 0.38), new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.4 }), 0.02, -0.34, 0.0);
      addMesh(elbowR, new THREE.BoxGeometry(0.025, 0.04, 0.12), brassMat, 0.02, -0.18, 0.0);
    } else if (cfg.prop === "phone") {
      addMesh(elbowR, new THREE.BoxGeometry(0.052, 0.008, 0.105), MAT.plasticDark, 0, -0.26, 0.06, 0.72, 0, 0);
      addMesh(elbowR, new THREE.PlaneGeometry(0.044, 0.09), new THREE.MeshBasicMaterial({ color: 0xf472b6 }), 0, -0.255, 0.06, -0.85, 0, 0, false);
    }

    // Tabliczka imienna nad głową
    const lblY = baseY + hScale * 1.98 + 0.24;
    const lbl = addSign(cfg.name, x, lblY, z, 1.56, cfg.badge || "#38bdf8");
    lbl.lookAt(x, lblY, z + 5);

    scene.add(g);
    return {
      g,
      body,
      torso,
      headG,
      armL,
      armR,
      elbowL,
      elbowR,
      eyelids,
      tailG,
      baseY,
      phase: Math.random() * Math.PI * 2,
      blinkOffset: Math.random() * 5.0,
      prop: cfg.prop
    };
  }

  // --------------------------------------------------------------------------
  // PODEST 2-RZĘDOWY (22 PRACOWNIKÓW — 11 Z PRZODU + 11 NA PODWYŻSZENIU!)
  // --------------------------------------------------------------------------
  const riser = addMesh(scene, new THREE.BoxGeometry(27.8, 0.22, 2.8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.76 }), 0, 0.13, 15.8);
  addMesh(scene, new THREE.BoxGeometry(27.9, 0.04, 2.9), MAT.darkMetal, 0, 0.04, 15.8);
  riser.receiveShadow = true;

  const FRONT_STAFF = [
    { name: "Pani Dyrektor", female: true, skirt: "pencil", heels: true, top: 0x7f1d1d, shirtInner: 0xf8fafc, bot: 0x1e293b, skin: 0xfbd3b6, eyeCol: 0x15803d, hair: 0x451a03, hairStyle: "bob", glasses: true, glassesCol: 0xd4af37, lanyard: 0xf59e0b, prop: "tablet", badge: "#f59e0b" },
    { name: "Recepcja • Kinga", female: true, skirt: "pleated", heels: true, top: 0xdb2777, bot: 0x1e293b, skin: 0xfde2cc, eyeCol: 0x2563eb, hair: 0xeab308, hairStyle: "bob", pearls: true, prop: "phone", badge: "#f472b6" },
    { name: "IT • Maciek", top: 0x2563eb, collar: true, bot: 0x1e293b, skin: 0xfbd3b6, eyeCol: 0x3b82f6, hair: 0x451a03, hairStyle: "full", shortSleeve: true, lanyard: 0x38bdf8, smartWatch: true, prop: "usb", badge: "#3b82f6" },
    { name: "AD • Mirek", top: 0x7e22ce, collar: true, bot: 0x1e293b, skin: 0xf5cba7, eyeCol: 0x78350f, hair: 0x334155, bald: true, beard: true, lanyard: 0xffffff, rainbow: true, prop: "coffee", badge: "#a855f7" },
    { name: "Proxmox • Jacek", top: 0x059669, collar: true, bot: 0x334155, skin: 0xfbd3b6, eyeCol: 0x1d4ed8, hair: 0x78350f, hairStyle: "short", w: 1.2, belly: 0.21, shortSleeve: true, smartWatch: true, prop: "meal", badge: "#10b981" },
    { name: "Kier. • Daniel", top: 0x334155, shirtInner: 0xf8fafc, tie: 0xd97706, bot: 0x1e293b, skin: 0xf5cba7, eyeCol: 0x451a03, hair: 0x334155, hairStyle: "sidepart", belly: 0.18, glasses: true, prop: "folder", badge: "#f59e0b" },
    { name: "IT • Maciek 2", top: 0x0891b2, collar: true, bot: 0x1e293b, skin: 0xfde2cc, eyeCol: 0x0284c7, hair: 0x3f2008, hairStyle: "ponytail", h: 1.13, w: 0.92, prop: "toner", badge: "#06b6d4" },
    { name: "Księgowa", female: true, skirt: "pleated", top: 0x7e22ce, bot: 0x334155, skin: 0xfbd3b6, eyeCol: 0x475569, hair: 0x94a3b8, hairStyle: "bun", glasses: true, roundGlasses: true, prop: "folder", folderCol: 0x1d4ed8, badge: "#c084fc" },
    { name: "Inż. Drogowiec", top: 0x1e3a8a, bot: 0x334155, skin: 0xf5cba7, eyeCol: 0x451a03, hair: 0x78350f, hairStyle: "helmet", vest: true, beard: true, prop: "map", badge: "#eab308" },
    { name: "Ochrona", top: 0x0f172a, bot: 0x0f172a, skin: 0xf1c29b, eyeCol: 0x334155, hair: 0x64748b, hairStyle: "cap", capCol: 0x0f172a, mustache: true, policeBadge: true, serious: true, badge: "#60a5fa" },
    { name: "Prawnik / IOD", female: true, skirt: "pencil", heels: true, top: 0x18181b, shirtInner: 0xffffff, bot: 0x18181b, skin: 0xfde2cc, eyeCol: 0x15803d, hair: 0x9a3412, hairStyle: "bun", glasses: true, prop: "folder", folderCol: 0xb91c1c, badge: "#ef4444" }
  ];

  const BACK_STAFF = [
    { name: "Geodeta", top: 0x1e293b, bot: 0x334155, skin: 0xf1c29b, eyeCol: 0x451a03, hair: 0x451a03, hairStyle: "helmet", helmetCol: 0xfacc15, vest: true, vestColor: 0xf97316, mustache: true, prop: "pole", badge: "#f97316" },
    { name: "Pani z Kadr", female: true, skirt: "pencil", top: 0xca8a04, shirtInner: 0xf8fafc, bot: 0x1e293b, skin: 0xfbd3b6, eyeCol: 0x2563eb, hair: 0xd97706, hairStyle: "bob", prop: "folder", badge: "#facc15" },
    { name: "Spec. Projekty", female: true, top: 0x065f46, scarf: 0xfbbf24, bot: 0x1e293b, skin: 0xfde2cc, eyeCol: 0x78350f, hair: 0x27170a, hairStyle: "long", lanyard: 0x06b6d4, prop: "coffee", badge: "#34d399" },
    { name: "Zamówienia Publ.", top: 0x1e3a8a, shirtInner: 0xf8fafc, tie: 0x991b1b, bot: 0x1e293b, skin: 0xf5cba7, eyeCol: 0x334155, hair: 0x94a3b8, hairStyle: "sidepart", glasses: true, prop: "briefcase", badge: "#60a5fa" },
    { name: "Mł. Mostowiec", top: 0x0284c7, collar: true, bot: 0x334155, skin: 0xfbd3b6, eyeCol: 0x15803d, hair: 0x3f2008, hairStyle: "curly", glasses: true, roundGlasses: true, prop: "tablet", badge: "#38bdf8" },
    { name: "Sekretariat", female: true, skirt: "pleated", heels: true, top: 0xf472b6, bot: 0x334155, skin: 0xfde2cc, eyeCol: 0x2563eb, hair: 0x1c1917, hairStyle: "ponytail", tieCol: 0xfbbf24, pearls: true, prop: "coffee", badge: "#f472b6" },
    { name: "Architekt GIS", top: 0x92400e, collar: true, bot: 0x1e293b, skin: 0xf5cba7, eyeCol: 0x451a03, hair: 0x27170a, hairStyle: "long", beard: true, glasses: true, roundGlasses: true, prop: "map", badge: "#d97706" },
    { name: "Kurier / Dostawca", top: 0x334155, hoodie: true, bot: 0x1e293b, skin: 0xfbd3b6, eyeCol: 0x0f172a, hair: 0x18181b, hairStyle: "cap", capCol: 0xeab308, shortSleeve: false, prop: "parcel", badge: "#eab308" },
    { name: "Konserwator IT", top: 0x64748b, bot: 0x1e3a8a, skin: 0xf1c29b, eyeCol: 0x334155, hair: 0x475569, hairStyle: "short", overalls: true, mustache: true, shortSleeve: true, prop: "drill", badge: "#94a3b8" },
    { name: "Praktykantka IT", female: true, top: 0x18181b, hoodie: true, backpack: true, bot: 0x1d4ed8, skin: 0xfde2cc, eyeCol: 0x15803d, hair: 0x3f2008, hairStyle: "long", glasses: true, smartWatch: true, prop: "laptop", badge: "#38bdf8" },
    { name: "Audytor Zewn.", top: 0x475569, shirtInner: 0xf8fafc, tie: 0x0f172a, bot: 0x334155, skin: 0xf5cba7, eyeCol: 0x334155, hair: 0x1e293b, hairStyle: "sidepart", lanyard: 0xef4444, glasses: true, serious: true, prop: "briefcase", badge: "#ef4444" }
  ];

  const peopleV2 = [];
  FRONT_STAFF.forEach((s, i) => peopleV2.push(buildRealisticPersonV2(s, -12.5 + i * 2.4, 0.02, 19.2)));
  BACK_STAFF.forEach((s, i) => peopleV2.push(buildRealisticPersonV2(s, -11.5 + i * 2.4, 0.24, 15.8)));

  // Aktualizacja presetów kamery dla 22 postaci + zbliżenie portretowe!
  registerPreset("people", {
    pos: [0, 2.35, 25.0],
    yaw: 0,
    pitch: -0.07,
    zone: "Strefa 4 • 22 Różnorodnych Pracowników i Bohaterów (V2)",
    info: "Gładkie rzeźbione sylwetki LatheGeometry, zgięte łokcie, dłonie z kciukiem, mrugające oczy z blikiem, okrągłe okulary, spódnice, fryzury TubeGeometry i 2-rzędowy podest."
  });
  registerPreset("people_close", {
    pos: [-2.9, 1.56, 24.0],
    yaw: 0,
    pitch: -0.02,
    zone: "Zbliżenie • Ekipa IT (Maciek, Mirek, Jacek, Daniel, Maciek 2)",
    info: "Zbliżenie na wysokość oczu — gładkie głowy, szczęki, nosy, brwi, oczy z tęczówką i blikiem, okulary, tęczową smycz i dłonie."
  });

  // Żywe animacje: oddychanie, przenoszenie ciężaru, zgięte łokcie, mruganie, kołysanie włosów!
  registerAnim((t) => {
    peopleV2.forEach((p, idx) => {
      const breath = Math.sin(t * 1.9 + p.phase);
      const sway = Math.sin(t * 0.65 + p.phase * 1.3);
      p.torso.position.y = 0.9 + breath * 0.008;
      p.body.rotation.z = sway * 0.012;
      p.headG.rotation.y = Math.sin(t * 0.72 + p.phase) * 0.26;
      p.headG.rotation.x = Math.cos(t * 0.85 + p.phase) * 0.055;

      // Mruganie co ~3.8 sekundy
      const blinkCycle = (t + p.blinkOffset) % 3.8;
      const blinkAmt = blinkCycle < 0.13 ? Math.sin((blinkCycle / 0.13) * Math.PI) : 0;
      p.eyelids.forEach((lid) => { lid.rotation.x = -0.78 + blinkAmt * 1.15; });

      // Kołysanie długich włosów / kucyka
      if (p.tailG) {
        p.tailG.rotation.z = Math.sin(t * 1.4 + p.phase) * 0.06;
        p.tailG.rotation.x = Math.cos(t * 1.1 + p.phase) * 0.04;
      }

      // Naturalne pozy ramion i łokci zależne od rekwizytu
      if (p.prop === "toner" || p.prop === "parcel") {
        p.armL.rotation.x = -0.5; p.elbowL.rotation.x = -0.92;
        p.armR.rotation.x = -0.5; p.elbowR.rotation.x = -0.92;
      } else if (p.prop === "coffee" || p.prop === "meal" || p.prop === "phone" || p.prop === "tablet" || p.prop === "usb" || p.prop === "drill") {
        p.armR.rotation.x = -0.25 + breath * 0.03;
        p.elbowR.rotation.x = -0.95 + breath * 0.04;
        p.armL.rotation.x = sway * 0.04;
        p.elbowL.rotation.x = -0.18;
      } else if (p.prop === "folder" || p.prop === "map" || p.prop === "laptop") {
        p.armL.rotation.x = -0.22; p.elbowL.rotation.x = -0.88;
        p.armR.rotation.x = Math.sin(t * 1.2 + idx) * 0.05;
        p.elbowR.rotation.x = -0.22;
      } else if (p.prop === "pole") {
        p.armR.rotation.x = -0.15; p.elbowR.rotation.x = -0.72;
        p.armL.rotation.x = breath * 0.04; p.elbowL.rotation.x = -0.2;
      } else if (p.prop === "briefcase") {
        p.armR.rotation.x = sway * 0.04; p.elbowR.rotation.x = -0.12;
        p.armL.rotation.x = -sway * 0.04; p.elbowL.rotation.x = -0.22;
      } else {
        p.armL.rotation.x = breath * 0.035;
        p.armR.rotation.x = -breath * 0.035;
        p.elbowL.rotation.x = -0.18 + breath * 0.04;
        p.elbowR.rotation.x = -0.18 - breath * 0.04;
      }
    });
  });
})();
