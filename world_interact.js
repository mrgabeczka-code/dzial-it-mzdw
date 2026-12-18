// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) — SYSTEM INTERAKCJI Z OBIEKTAMI 3D
// Każdy obiekt w budynku ma przemyślaną akcję pod [E], dedykowaną animację
// 3D obiektu, dopasowany gest bohatera, dźwięk oraz sensowny efekt/log!
// ============================================================================

window.WorldInteract = (function () {
  let items = [];

  function damp(cur, target, rate, dt) {
    return cur + (target - cur) * (1 - Math.exp(-rate * dt));
  }

  function reset() {
    items = [];
  }

  function register(cfg) {
    // cfg: { id, kind, floor, x, z, label, group, anim, radius, meta }
    const obj = {
      id: cfg.id,
      kind: cfg.kind,
      floor: cfg.floor,
      x: cfg.x,
      y: cfg.y !== undefined ? cfg.y : (cfg.floor * 3.6 + (cfg.yOff || 0) + (cfg.kind === "artwork" || cfg.kind === "clock" ? 0.0 : cfg.kind === "kitchen_sink" ? 0.96 : cfg.yOff >= 0.7 ? 0.16 : 0.72)),
      z: cfg.z,
      label: cfg.label || cfg.kind,
      group: cfg.group,
      anim: cfg.anim || {},
      radius: cfg.radius || (cfg.kind === "artwork" || cfg.kind === "clock" ? 2.4 : 1.95),
      meta: cfg.meta || {},
      // Stan interakcji
      open: false,
      stateIdx: 0,
      t: 0, // 0..1 cel lub stan przejściowy
      pulse: 0, // >0 aktywna animacja jednorazowa (sekundy)
      pulseDur: 1.0,
      bonusUsed: false,
      cooldown: 0,
      spinAngle: 0,
      spinVel: 0
    };
    items.push(obj);
    return obj;
  }

  function getPromptText(obj) {
    if (obj.cooldown > 0 && (obj.kind === "water_cooler" || obj.kind === "microwave" || obj.kind === "kitchen_coffee")) {
      return `⏳ ${obj.label} (${Math.ceil(obj.cooldown)}s)`;
    }
    switch (obj.kind) {
      case "cabinet_rodo": return obj.open ? "[E] Zamknij szafę" : "[E] Otwórz szafę";
      case "vitrine": return obj.open ? "[E] Zasuwaj witrynę" : "[E] Odsłoń segregatory";
      case "locker_bhp": return obj.open ? "[E] Zamknij szafkę" : "[E] Otwórz szafkę";
      case "lateral_4": return obj.open ? "[E] Wsuń szufladę" : "[E] Wysuń szufladę";
      case "map_a0": return obj.open ? "[E] Wsuń szufladę z mapą" : "[E] Wysuń szufladę z mapą";
      case "pedestal": {
        if (obj.stateIdx === 0) return "[E] Wysuń szufladę kontenerka";
        if (obj.stateIdx === 1) return "[E] Wsuń kontenerek pod biurko";
        return "[E] Wysuń kontenerek spod biurka";
      }
      case "credenza":
        if (obj.stateIdx === 0) return "[E] Otwórz drzwiczki komody";
        if (obj.stateIdx === 1) return "[E] Wysuń szufladę komody";
        return "[E] Zamknij komodę";
      case "rack": return obj.open ? "[E] Wsuń karton na półkę" : "[E] Sprawdź karton na regale";
      case "banker_box": return obj.open ? "[E] Załóż pokrywkę pudła" : "[E] Otwórz pudło";
      case "euro_crate": return "[E] Przeszukaj skrzynkę z kablami";
      case "cart": return obj.open ? "[E] Cofnij wózek" : "[E] Popchnij wózek";
      case "pallet": return obj.open ? "[E] Zamknij karton na palecie" : "[E] Zajrzyj do dostawy";
      case "printer_toner": return "[E] Wymień toner";
      case "mfp_finisher": return obj.open ? "[E] Wsuń szufladę drukarki" : "[E] Uzupełnij papier";
      case "zebra": return "[E] Wydrukuj etykietę";
      case "scanner": return "[E] Zeskanuj dokument";
      case "shredder": return "[E] Zniszcz dokument";
      case "ups_tower": return "[E] Sprawdź zasilacz awaryjny";
      case "laptop": return obj.open ? "[E] Zamknij laptopa" : "[E] Otwórz laptopa";
      case "power_strip": return obj.open ? "[E] Włącz listwę" : "[E] Wyłącz listwę";
      case "plant": return "[E] Podlej roślinę";
      case "water_cooler": return "[E] Nalej kubek wody";
      case "microwave": return "[E] Podgrzej posiłek";
      case "fridge": return obj.open ? "[E] Zamknij lodówkę" : "[E] Otwórz lodówkę";
      case "bins": return "[E] Wrzuć śmieci";
      case "whiteboard": return "[E] Zetrzyj / dopisz na tablicy";
      case "tv_conf": return "[E] Przełącz obraz na ekranie";
      case "fire_ext": return "[E] Sprawdź gaśnice";
      case "purifier": return "[E] Przełącz tryb oczyszczacza";
      case "coat_rack": return "[E] Obróć wieszak na ubrania";
      case "clock": return "[E] Sprawdź zegar zmiany";
      case "artwork": return `[E] Obejrzyj: ${obj.meta.short || obj.label}`;
      case "chair": return "[E] Zakręć fotelem obrotowym";
      case "xmas_tree": return "[E] Zmień tryb lampek choinki";
      case "toilet": return obj.open ? "[E] Zamknij kabinę WC / spłucz" : "[E] Otwórz kabinę WC";
      case "sink": return "[E] Umyj ręce (woda + mydło)";
      case "hand_dryer": return "[E] Włącz suszarkę do rąk";
      case "urinal": return "[E] Spłucz pisuar";
      case "kitchen_wall_cab": return obj.open ? "[E] Zamknij szafki kuchenne" : "[E] Otwórz szafki kuchenne";
      case "kitchen_cab_door": return obj.open ? `[E] Zamknij: ${obj.label}` : `[E] Otwórz: ${obj.label}`;
      case "kitchen_sink": {
        if (obj.stateIdx === 0) return "[E] Odkręć kran w zlewie";
        if (obj.stateIdx === 1) return "[E] Otwórz szafki pod zlewem";
        return "[E] Zakręć wodę i zamknij szafki";
      }
      case "kitchen_coffee": return "[E] Zaparz kawę z ekspresu";
      case "cafe_table": return "[E] Popraw filiżankę na stoliku";
      default: return `[E] ${obj.label}`;
    }
  }

  function getNearest(hero, camYaw, maxDist = 2.05, camPitch = 0, camPos = null, losFn = null) {
    if (!hero || hero.aiPhase === "working" || hero.aiPhase === "riding_elev") return null;
    const cp = Math.cos(camPitch || 0);
    const fwdX = -Math.sin(camYaw) * cp;
    const fwdY = Math.sin(camPitch || 0);
    const fwdZ = -Math.cos(camYaw) * cp;
    const ox = camPos ? camPos.x : hero.x3d;
    const oy = camPos ? camPos.y : (hero.y3d + 1.62);
    const oz = camPos ? camPos.z : hero.z3d;
    let best = null;
    let bestScore = 999;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.floor !== hero.floor) continue;
      const dxH = it.x - hero.x3d;
      const dzH = it.z - hero.z3d;
      const dist = Math.hypot(dxH, dzH);
      const isWallHigh = it.kind === "artwork" || it.kind === "clock";
      const isKitchen = it.kind === "kitchen_cab_door" || it.kind === "kitchen_sink" || it.kind === "kitchen_coffee";
      const limit = isKitchen ? Math.min(maxDist, it.radius || 1.30) : Math.min(isWallHigh ? Math.max(maxDist, 1.85) : maxDist, it.radius || 1.95);
      if (dist > limit) continue;
      // Brak ściany / zamkniętych drzwi między graczem a obiektem!
      if (losFn && !losFn(hero.x3d, hero.z3d, it.x, it.z)) continue;
      // Wygodny stożek 3D wokół celownika (~38° dla kuchni i obiektów, dokładny wybór najbliższej szafki!)
      const vx = it.x - ox;
      const vy = (it.y !== undefined ? it.y : (hero.y3d + 0.72)) - oy;
      const vz = it.z - oz;
      const len3 = Math.hypot(vx, vy, vz) || 1;
      const dot3 = (vx * fwdX + vy * fwdY + vz * fwdZ) / len3;
      const minDot = isWallHigh ? 0.84 : (it.kind === "kitchen_cab_door" ? 0.82 : (dist < 1.1 ? 0.72 : 0.78));
      if (dot3 < minDot) continue;
      const score = (1 - dot3) * (it.kind === "kitchen_cab_door" ? 5.2 : 4.2) + dist * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = { obj: it, dist, dot: dot3, prompt: getPromptText(it) };
      }
    }
    return best;
  }

  function trigger(obj, hero, api) {
    if (!obj || !hero) return { ok: false };
    const { addLog, SFX, state, showSpeech } = api || {};

    if (obj.cooldown > 0 && (obj.kind === "water_cooler" || obj.kind === "microwave" || obj.kind === "kitchen_coffee")) {
      if (SFX && SFX.click) SFX.click();
      if (addLog) addLog(`⏳ Poczekaj chwilę (${Math.ceil(obj.cooldown)}s), zanim ponownie użyjesz: ${obj.label}.`, "info");
      return { ok: false };
    }

    let heroAnimType = "press_btn";
    let heroAnimDur = 0.7;
    let logMsg = null;
    let logKind = "info";
    let speech = null;
    let playOk = false;

    switch (obj.kind) {
      case "cabinet_rodo":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "double_open" : "double_close"; heroAnimDur = 0.85;
        logMsg = obj.open ? "🗄️ Otwarto szafę na dokumenty." : "🗄️ Zamknięto szafę na klucz.";
        if (obj.open && !obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.auditScore = Math.min(100, state.auditScore + 3);
          logMsg += " Segregatory wzorowo opisane (+3% Audyt KRI)!";
          logKind = "good"; playOk = true;
        }
        break;
      case "vitrine":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "slide_open" : "slide_close"; heroAnimDur = 0.78;
        logMsg = obj.open ? "🪟 Odsunięto szklane drzwi witryny biurowej." : "🪟 Zasunięto drzwi witryny biurowej.";
        break;
      case "locker_bhp":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "door_open" : "door_close"; heroAnimDur = 0.8;
        logMsg = obj.open ? "🚪 Otwarto szafkę pracowniczą." : "🚪 Zamknięto szafkę.";
        if (obj.open && !obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.budget += 5;
          logMsg += " Znalazłeś zapasową smycz i adapter USB-C (+5 pkt Budżetu)!";
          logKind = "good"; playOk = true;
        }
        break;
      case "lateral_4":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "drawer_open" : "drawer_close"; heroAnimDur = 0.85;
        logMsg = obj.open ? "📂 Wysunięto szufladę z teczkami wiszącymi." : "📂 Wsunięto szufladę aktową.";
        break;
      case "map_a0":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "drawer_open" : "drawer_close"; heroAnimDur = 0.95;
        logMsg = obj.open ? "🗺️ Wysunięto szufladę z mapą." : "🗺️ Wsunięto szufladę z mapą.";
        if (obj.open && !obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.auditScore = Math.min(100, state.auditScore + 3);
          logMsg += " Projekt archiwalny na miejscu (+3% Audyt)!";
          logKind = "good"; playOk = true;
        }
        break;
      case "pedestal":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        heroAnimType = obj.stateIdx === 1 ? "drawer_open" : "drawer_close"; heroAnimDur = 0.82;
        logMsg = obj.stateIdx === 1
          ? "🗄️ Wysunięto górną szufladę kontenerka na kółkach."
          : obj.stateIdx === 2
            ? "🛞 Wsunięto cały kontenerek równo pod blat biurka."
            : "🛞 Wysunięto kontenerek spod biurka.";
        break;
      case "credenza":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        obj.open = obj.stateIdx > 0;
        heroAnimType = obj.stateIdx === 1 ? "double_open" : (obj.stateIdx === 2 ? "drawer_open" : "double_close"); heroAnimDur = 0.88;
        logMsg = obj.stateIdx === 1
          ? "🚪 Otwarto drzwiczki komody (widać segregatory, papier i zapasowy toner!)."
          : obj.stateIdx === 2
            ? "🗄️ Wysunięto górną szufladę komody z organizerem."
            : "🚪 Zamknięto szufladę i drzwiczki komody.";
        break;
      case "rack":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "rack_slide_open" : "rack_slide_close"; heroAnimDur = 1.05;
        logMsg = obj.open ? "📦 Wysunięto karton z regału." : "📦 Odłożono karton z powrotem na półkę.";
        break;
      case "banker_box":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "box_lid_open" : "box_lid_close"; heroAnimDur = 0.9;
        logMsg = obj.open ? "📁 Zdjęto pokrywę pudła archiwalnego MZDW." : "📁 Zamknięto pudło archiwalne.";
        if (obj.open && !obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.auditScore = Math.min(100, state.auditScore + 2);
          logMsg += " Teczki opisane zgodnie z RODO (+2% Audyt)!";
          logKind = "good"; playOk = true;
        }
        break;
      case "euro_crate":
        obj.pulse = 1.1; obj.pulseDur = 1.1;
        heroAnimType = "box_lift"; heroAnimDur = 0.9;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.budget += 6;
          logMsg = "🧰 Wygrzebano sprawne kable ze skrzynki (+6 pkt Budżetu)!";
          logKind = "good"; playOk = true;
          speech = "O, są kable!";
        } else {
          logMsg = "🧰 Same krótkie kable w skrzynce.";
        }
        break;
      case "cart":
        obj.open = !obj.open;
        heroAnimType = "push_cart"; heroAnimDur = 0.95;
        logMsg = obj.open ? "🛒 Przepchnięto wózek platformowy z dostawą." : "🛒 Odstawiono wózek platformowy pod ścianę.";
        break;
      case "pallet":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "box_lid_open" : "box_lid_close"; heroAnimDur = 0.95;
        logMsg = obj.open ? "📦 Otwarto klapy kartonu na europalecie." : "📦 Zamknięto karton na europalecie.";
        if (obj.open && !obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.budget += 6;
          logMsg += " Zapasowe akcesoria IT trafiają do magazynu (+6 pkt Budżetu)!";
          logKind = "good"; playOk = true;
        }
        break;
      case "printer_toner":
        obj.pulse = 2.0; obj.pulseDur = 2.0;
        heroAnimType = "swap_toner"; heroAnimDur = 1.5;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.directorStress = Math.max(0, state.directorStress - 2);
          logMsg = "🖨️ Wymieniono toner i puszczono stronę testową (-2% Stresu)!";
          logKind = "good"; playOk = true;
          speech = "Świeży toner siedzi!";
        } else {
          logMsg = "🖨️ Przetestowano wydruk — toner pełny, brak zacięć.";
        }
        break;
      case "mfp_finisher":
        obj.open = !obj.open;
        obj.pulse = 1.4; obj.pulseDur = 1.4;
        heroAnimType = obj.open ? "swap_paper" : "drawer_close"; heroAnimDur = 1.35;
        logMsg = obj.open ? "🖨️ Wysunięto szufladę i dołożono papieru." : "🖨️ Zamknięto szufladę drukarki.";
        break;
      case "zebra":
        obj.pulse = 1.4; obj.pulseDur = 1.4;
        heroAnimType = "swap_label"; heroAnimDur = 1.1;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.budget += 3;
          logMsg = "🏷️ Wydrukowano etykietę inwentarzową (+3 pkt)!";
          logKind = "good"; playOk = true;
        } else {
          logMsg = "🏷️ Wydrukowano etykietę testową.";
        }
        break;
      case "scanner":
        obj.pulse = 2.3; obj.pulseDur = 2.3;
        heroAnimType = "scan_doc"; heroAnimDur = 1.2;
        logMsg = "📄 Pokrywa w górę → przejazd listwy LED → dokument zeskanowany do PDF!";
        playOk = true;
        break;
      case "shredder":
        obj.pulse = 1.6; obj.pulseDur = 1.6;
        heroAnimType = "shred"; heroAnimDur = 1.1;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.auditScore = Math.min(100, state.auditScore + 3);
          logMsg = "🗑️ Zniszczono dokument w niszczarce (+3% Audyt)!";
          logKind = "good"; playOk = true;
        } else {
          logMsg = "🗑️ Bzzz... dokument pocięty na ścinki!";
        }
        break;
      case "ups_tower":
        obj.pulse = 1.8; obj.pulseDur = 1.8;
        heroAnimType = "press_btn";
        logMsg = "🔋 Test zasilacza awaryjnego: baterie pełne, wszystko działa!";
        playOk = true;
        break;
      case "laptop":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "laptop_open" : "laptop_close"; heroAnimDur = 0.85;
        logMsg = obj.open ? `💻 Otwarto i wybudzono: ${obj.label}.` : `💻 Uśpiono i zamknięto pokrywę: ${obj.label}.`;
        break;
      case "power_strip":
        obj.open = !obj.open; // open=true => WYŁĄCZONA (żeby domyślnie była ON)
        heroAnimType = "press_btn";
        logMsg = obj.open ? "🔌 Wyłączono czerwony przełącznik listwy (stan: OFF) — lepiej potem włącz!" : "🔌 Włączono zasilanie na listwie (stan: ON)!";
        break;
      case "plant":
        obj.pulse = 1.5; obj.pulseDur = 1.5;
        heroAnimType = "water_pour"; heroAnimDur = 1.2;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.directorStress = Math.max(0, state.directorStress - 2);
          logMsg = `🌿 Podlano: ${obj.label} (-2% Stresu — trochę zieleni w biurze!).`;
          logKind = "good"; playOk = true;
        } else {
          logMsg = `🌿 ${obj.label} ma już świeżo podlaną ziemię.`;
        }
        break;
      case "water_cooler":
        obj.pulse = 1.5; obj.pulseDur = 1.5;
        obj.cooldown = 20;
        heroAnimType = "drink"; heroAnimDur = 1.2;
        hero.energy = Math.min(100, hero.energy + 15);
        logMsg = `💧 ${hero.name} napił się zimnej wody (+15% Energii)!`;
        logKind = "good"; playOk = true;
        speech = "Orzeźwiająca!";
        break;
      case "microwave":
        obj.pulse = 2.6; obj.pulseDur = 2.6;
        obj.cooldown = 35;
        heroAnimType = "microwave_heat"; heroAnimDur = 1.55;
        hero.energy = Math.min(100, hero.energy + 22);
        logMsg = `🍱 ${hero.name} podgrzał pudełko w mikrofalówce (+22% Energii)!`;
        logKind = "good"; playOk = true;
        speech = "Ciepły posiłek!";
        break;
      case "fridge":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "door_open" : "door_close"; heroAnimDur = 0.82;
        logMsg = obj.open ? "🧊 Otwarto lodówkę (mleko do kawy jeszcze jest!)." : "🧊 Zamknięto drzwi lodówki.";
        break;
      case "bins":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        obj.pulse = 1.0; obj.pulseDur = 1.0;
        heroAnimType = "toss_trash"; heroAnimDur = 0.88;
        logMsg = `♻️ Wyrzucono śmieci do pojemnika: ${["PAPIER (niebieski)", "PLASTIK I METALE (żółty)", "ZMIESZANE (czarny)"][obj.stateIdx]}.`;
        break;
      case "whiteboard":
        obj.pulse = 1.3; obj.pulseDur = 1.3;
        heroAnimType = "wipe_board"; heroAnimDur = 1.15;
        logMsg = "📋 Zaktualizowano harmonogram na tablicy magnetycznej!";
        break;
      case "tv_conf":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        obj.pulse = 0.6; obj.pulseDur = 0.6;
        heroAnimType = "press_btn";
        logMsg = `📺 Przełączono TV 65": ${["Wideokonferencja LIVE", "Podgląd Zabbix NOC", "Tryb czuwania (Standby)"][obj.stateIdx]}.`;
        break;
      case "fire_ext":
        obj.pulse = 1.3; obj.pulseDur = 1.3;
        heroAnimType = "fire_check"; heroAnimDur = 1.25;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.auditScore = Math.min(100, state.auditScore + 3);
          logMsg = "🧯 Gaśnice sprawdzone — plomby całe (+3% Audyt)!";
          logKind = "good"; playOk = true;
        } else {
          logMsg = "🧯 Gaśnice sprawne, manometr na zielonym polu.";
        }
        break;
      case "purifier":
        obj.stateIdx = (obj.stateIdx + 1) % 2;
        heroAnimType = "press_btn";
        logMsg = obj.stateIdx === 1 ? "🌬️ Oczyszczacz powietrza: tryb TURBO (szumi mocniej)." : "🌬️ Oczyszczacz powietrza: tryb AUTO (cichy).";
        break;
      case "coat_rack":
        obj.spinVel = 5.5;
        heroAnimType = "spin_flick"; heroAnimDur = 0.72;
        logMsg = "🧥 Zakręcono stojącym wieszakiem na kurtki.";
        break;
      case "clock": {
        const mins = state ? Math.floor(state.gameMinutes) : 450;
        const hh = String(Math.floor(mins / 60)).padStart(2, "0");
        const mm = String(mins % 60).padStart(2, "0");
        obj.pulse = 0.8; obj.pulseDur = 0.8;
        heroAnimType = "check_watch"; heroAnimDur = 0.9;
        const left = Math.max(0, 15 * 60 + 30 - mins);
        logMsg = `🕒 Na zegarze ściennym: ${hh}:${mm} (do końca zmiany zostało ${left} min).`;
        break;
      }
      case "artwork":
        obj.pulse = 1.8; obj.pulseDur = 1.8;
        heroAnimType = "look_art"; heroAnimDur = 1.2;
        if (!obj.bonusUsed && state) {
          obj.bonusUsed = true;
          state.directorStress = Math.max(0, state.directorStress - 1);
          logMsg = `🖼️ ${obj.meta.title || obj.label} — ${obj.meta.info || ""} (-1% Stresu)`;
          logKind = "good"; playOk = true;
        } else {
          logMsg = `🖼️ ${obj.meta.title || obj.label} — ${obj.meta.info || ""}`;
        }
        break;
      case "chair":
        obj.spinVel = 7.2;
        heroAnimType = "spin_flick"; heroAnimDur = 0.72;
        logMsg = "🪑 Zakręcono ergonomiczny fotel biurowy!";
        break;
      case "toilet":
        obj.open = !obj.open;
        obj.pulse = 1.2; obj.pulseDur = 1.2;
        heroAnimType = obj.open ? "door_open" : "door_close"; heroAnimDur = 0.85;
        logMsg = obj.open ? "🚽 Otwarto kabinę WC." : "🚽 Zamknięto kabinę WC i spłukano wodę.";
        break;
      case "sink":
        obj.pulse = 1.8; obj.pulseDur = 1.8;
        heroAnimType = "wash_hands"; heroAnimDur = 1.45;
        logMsg = "🧼 Umyto ręce ciepłą wodą z mydłem!";
        if (hero) hero.energy = Math.min(100, (hero.energy || 0) + 4);
        break;
      case "hand_dryer":
        obj.pulse = 1.6; obj.pulseDur = 1.6;
        heroAnimType = "dry_hands"; heroAnimDur = 1.35;
        logMsg = "💨 Suszarka do rąk: WZIUUMMM!";
        break;
      case "urinal":
        obj.pulse = 1.1; obj.pulseDur = 1.1;
        heroAnimType = "press_btn";
        logMsg = "🚿 Spłukano pisuar.";
        break;
      case "xmas_tree":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        obj.pulse = 1.4; obj.pulseDur = 1.4;
        heroAnimType = "look_art";
        logMsg = `🎄 Choinka w Recepcji: tryb lampek „${["Klasyczny", "Szybkie miganie", "Złota poświata"][obj.stateIdx]}”!`;
        playOk = true;
        break;
      case "kitchen_wall_cab":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "double_open" : "double_close"; heroAnimDur = 0.88;
        logMsg = obj.open ? "☕ Otwarto wiszące szafki kuchenne (kubki, herbata, talerze)." : "☕ Zamknięto wiszące szafki kuchenne.";
        break;
      case "kitchen_cab_door":
        obj.open = !obj.open;
        heroAnimType = obj.open ? "door_open" : "door_close"; heroAnimDur = 0.78;
        logMsg = obj.open ? `🗄️ Otwarto: ${obj.label}.` : `🗄️ Zamknięto: ${obj.label}.`;
        break;
      case "kitchen_sink":
        obj.stateIdx = (obj.stateIdx + 1) % 3;
        obj.open = obj.stateIdx === 2;
        if (obj.stateIdx === 1) {
          obj.pulse = 3.2; obj.pulseDur = 3.2;
          heroAnimType = "wash_hands"; heroAnimDur = 1.45;
          logMsg = "🚰 Odkręcono wodę w zlewie kuchennym i opłukano ręce!";
          if (hero) hero.energy = Math.min(100, (hero.energy || 0) + 5);
        } else if (obj.stateIdx === 2) {
          heroAnimType = "double_open"; heroAnimDur = 0.9;
          logMsg = "🗄️ Otwarto szafki i szufladę ze sztućcami pod zlewem.";
        } else {
          obj.pulse = 0;
          heroAnimType = "double_close"; heroAnimDur = 0.85;
          logMsg = "🚰 Zakręcono kran i zamknięto szafki pod zlewem.";
        }
        break;
      case "kitchen_coffee":
        obj.pulse = 2.8; obj.pulseDur = 2.8;
        obj.cooldown = 18;
        heroAnimType = "drink_coffee"; heroAnimDur = 1.65;
        hero.energy = Math.min(100, (hero.energy || 0) + 20);
        if (state) state.directorStress = Math.max(0, state.directorStress - 1);
        logMsg = `☕ ${hero.name} zaparzył świeże espresso w pokoju socjalnym (+20% Energii)!`;
        logKind = "good"; playOk = true;
        speech = "Świeża kawa robi robotę!";
        break;
      case "cafe_table":
        obj.pulse = 0.9; obj.pulseDur = 0.9;
        heroAnimType = "press_btn"; heroAnimDur = 0.65;
        logMsg = "☕ Poprawiono filiżankę na okrągłym stoliku kawiarnianym.";
        break;
    }

    // Skieruj bohatera przodem do obiektu (łagodny obrót) i uruchom gest!
    if (hero.aiPhase !== "working") {
      const distObj = Math.hypot(obj.x - hero.x3d, obj.z - hero.z3d);
      if (distObj > 0.1) hero.rotY = Math.atan2(obj.x - hero.x3d, obj.z - hero.z3d);
    }
    hero.interactAnim = { type: heroAnimType, timer: heroAnimDur, maxTimer: heroAnimDur };

    if (SFX) {
      if (playOk && SFX.success) SFX.success();
      else if (SFX.click) SFX.click();
    }
    // Opóźnij start ruchu mebla/urządzenia o ~0.18s żeby dłoń FPP najpierw fizycznie go dotknęła!
    const touchWait = (obj.kind === "artwork" || obj.kind === "clock" || obj.kind === "xmas_tree") ? 0 : 0.18;
    obj.animDelay = touchWait;
    obj.dirtyTimer = Math.max(obj.pulseDur || 0, 2.2) + touchWait;
    if (obj.pulse > 0) {
      obj.pulse += touchWait;
      obj.pulseDur = Math.max(obj.pulseDur || 0, obj.pulse);
    }
    if (addLog && logMsg) addLog(logMsg, logKind);
    if (showSpeech && speech) showSpeech(hero.id, speech);
    return { ok: true, obj, logMsg };
  }

  let _lastClockSec = -1;
  let _lastClockMin = -1;
  function update(dt, timeSec, state, activeFloor = -1) {
    const curSec = Math.floor(timeSec);
    const curMin = Math.floor(state ? state.gameMinutes : 450);
    const clockChanged = (curSec !== _lastClockSec || curMin !== _lastClockMin);
    if (clockChanged) { _lastClockSec = curSec; _lastClockMin = curMin; }

    for (let i = 0; i < items.length; i++) {
      const obj = items[i];
      if (obj.cooldown > 0) obj.cooldown = Math.max(0, obj.cooldown - dt);
      if (obj.animDelay > 0) {
        obj.animDelay = Math.max(0, obj.animDelay - dt);
        continue;
      }
      if (obj.pulse > 0) obj.pulse = Math.max(0, obj.pulse - dt);
      if (obj.dirtyTimer > 0) obj.dirtyTimer = Math.max(0, obj.dirtyTimer - dt);

      const flVis = activeFloor === -1 || obj.floor === activeFloor || (activeFloor <= 1 && obj.floor <= 1);
      if (!flVis) continue;

      const spinning = obj.spinVel > 0.02;
      if (spinning) {
        obj.spinAngle += obj.spinVel * dt;
        obj.spinVel *= Math.exp(-2.1 * dt);
      }
      const isAlways = obj.kind === "plant" || (obj.kind === "kitchen_sink" && obj.stateIdx === 1);
      const isClock = obj.kind === "clock";
      if (!isAlways && !(isClock && clockChanged) && obj.pulse <= 0 && !(obj.dirtyTimer > 0) && !spinning) {
        continue;
      }

      const a = obj.anim;
      const pNorm = obj.pulse > 0 ? 1 - obj.pulse / obj.pulseDur : 0; // 0 -> 1 podczas trwania pulsu
      const pulseArc = obj.pulse > 0 ? Math.sin(pNorm * Math.PI) : 0;

      switch (obj.kind) {
        case "cabinet_rodo":
          if (a.doorL) a.doorL.rotation.y = damp(a.doorL.rotation.y, obj.open ? -Math.PI * 0.54 : 0, 8, dt);
          if (a.doorR) a.doorR.rotation.y = damp(a.doorR.rotation.y, obj.open ? Math.PI * 0.54 : 0, 8, dt);
          break;
        case "credenza": {
          const doorsOpen = obj.stateIdx >= 1;
          const drawOpen = obj.stateIdx === 2;
          if (a.doorL) a.doorL.rotation.y = damp(a.doorL.rotation.y, doorsOpen ? -Math.PI * 0.54 : 0, 8, dt);
          if (a.doorR) a.doorR.rotation.y = damp(a.doorR.rotation.y, doorsOpen ? Math.PI * 0.54 : 0, 8, dt);
          if (a.drawer) a.drawer.position.z = damp(a.drawer.position.z, a.baseZ + (drawOpen ? 0.22 : 0), 8, dt);
          break;
        }
        case "vitrine":
          if (a.slideR) a.slideR.position.x = damp(a.slideR.position.x, obj.open ? -0.18 : 0.23, 8, dt);
          break;
        case "locker_bhp":
          if (a.doorPivot) a.doorPivot.rotation.y = damp(a.doorPivot.rotation.y, obj.open ? -Math.PI * 0.56 : 0, 8, dt);
          break;
        case "lateral_4":
          if (a.drawer) a.drawer.position.z = damp(a.drawer.position.z, a.baseZ + (obj.open ? 0.28 : 0), 8, dt);
          break;
        case "map_a0":
          if (a.drawer) a.drawer.position.z = damp(a.drawer.position.z, a.baseZ + (obj.open ? 0.38 : 0), 7, dt);
          break;
        case "pedestal": {
          // Otwiera się wyłącznie górna szuflada (korpus stoi stabilnie na kółkach, zero bujania!)
          const dTarget = obj.open ? 0.24 : 0;
          if (a.drawer) a.drawer.position.z = damp(a.drawer.position.z, a.baseZ + dTarget, 8, dt);
          if (a.unit) a.unit.position.z = damp(a.unit.position.z, 0, 10, dt);
          break;
        }
        case "rack":
          if (a.slideBox) a.slideBox.position.z = damp(a.slideBox.position.z, a.baseZ + (obj.open ? 0.26 : 0), 8, dt);
          break;
        case "banker_box":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, obj.open ? -Math.PI * 0.42 : 0, 8, dt);
          break;
        case "euro_crate":
          if (a.cables) {
            a.cables.position.y = 0.2 + pulseArc * 0.14;
            a.cables.rotation.y = pulseArc * 0.45;
          }
          break;
        case "cart":
          if (a.cart) a.cart.position.x = damp(a.cart.position.x, obj.open ? 0.72 : 0, 4.5, dt);
          break;
        case "pallet":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, obj.open ? -Math.PI * 0.65 : 0, 8, dt);
          break;
        case "printer_toner":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, pulseArc > 0.05 ? -Math.PI * 0.42 : 0, 10, dt);
          if (a.toner) a.toner.position.y = a.baseY + Math.sin(Math.min(1, pNorm * 1.4) * Math.PI) * 0.26 * (obj.pulse > 0 ? 1 : 0);
          if (a.paper) a.paper.position.z = 0.1 + (obj.pulse > 0 && pNorm > 0.65 ? (pNorm - 0.65) * 0.35 : 0);
          if (a.led) a.led.material.color.setHex(obj.pulse > 0 ? 0xf59e0b : 0x22c55e);
          break;
        case "mfp_finisher":
          if (a.tray) a.tray.position.z = damp(a.tray.position.z, a.baseZ + (obj.open ? 0.34 : 0), 8, dt);
          if (a.stack) a.stack.position.y = 0.66 + pulseArc * 0.06;
          break;
        case "zebra":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, pNorm > 0.05 && pNorm < 0.45 ? -Math.PI * 0.32 : 0, 10, dt);
          if (a.strip) a.strip.position.z = a.baseZ + pulseArc * 0.1;
          break;
        case "scanner":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, obj.pulse > 0 ? -Math.PI * 0.38 : 0, 8, dt);
          if (a.bar) {
            a.bar.position.z = obj.pulse > 0 ? Math.sin(pNorm * Math.PI * 2) * 0.15 : 0;
            a.bar.material.color.setHex(obj.pulse > 0 ? 0x38bdf8 : 0x0ea5e9);
          }
          break;
        case "shredder":
          if (a.sheet) a.sheet.position.y = obj.pulse > 0 ? a.baseY - pNorm * 0.14 : a.baseY;
          if (a.led) a.led.material.color.setHex(obj.pulse > 0 ? 0xf59e0b : 0x22c55e);
          obj.group.rotation.y = obj.pulse > 0 ? Math.sin(timeSec * 48) * 0.015 : 0;
          break;
        case "ups_tower":
          if (a.led) a.led.material.color.setHex(obj.pulse > 0 ? (Math.sin(timeSec * 16) > 0 ? 0xf59e0b : 0x22c55e) : 0x16a34a);
          break;
        case "laptop":
          if (a.lid) a.lid.rotation.x = damp(a.lid.rotation.x, obj.open ? -0.32 : Math.PI / 2 - 0.02, 9, dt);
          if (a.scr) a.scr.visible = obj.open;
          break;
        case "power_strip":
          if (a.sw) {
            a.sw.rotation.z = damp(a.sw.rotation.z, obj.open ? -0.24 : 0.24, 14, dt);
            a.sw.material.color.setHex(obj.open ? 0x7f1d1d : 0xef4444);
          }
          break;
        case "plant":
          if (a.foliage) a.foliage.rotation.z = Math.sin(timeSec * (obj.pulse > 0 ? 5.5 : 1.0) + obj.x) * (obj.pulse > 0 ? 0.08 : 0.02);
          if (a.drops) {
            a.drops.forEach((d, di) => {
              d.visible = obj.pulse > 0;
              if (obj.pulse > 0) {
                const age = (pNorm * 2.2 + di * 0.25) % 1;
                d.position.y = 0.95 - age * 0.6;
              }
            });
          }
          break;
        case "water_cooler":
          if (a.stream) a.stream.visible = obj.pulse > 0;
          if (a.cup) a.cup.visible = obj.pulse > 0;
          if (a.bottle) a.bottle.position.y = 1.2 + (obj.pulse > 0 ? Math.sin(timeSec * 18) * 0.012 : 0);
          break;
        case "microwave":
          if (a.door) a.door.rotation.y = damp(a.door.rotation.y, obj.pulse > 0 && (pNorm < 0.22 || pNorm > 0.85) ? -Math.PI * 0.45 : 0, 9, dt);
          if (a.light) a.light.visible = obj.pulse > 0 && pNorm >= 0.22 && pNorm <= 0.85;
          if (a.meal && obj.pulse > 0) a.meal.rotation.y += dt * 4.5;
          break;
        case "fridge":
          if (a.door) a.door.rotation.y = damp(a.door.rotation.y, obj.open ? Math.PI * 0.52 : 0, 8, dt);
          if (a.light) a.light.visible = obj.open;
          break;
        case "bins":
          if (a.lids) {
            a.lids.forEach((ld, li) => {
              ld.rotation.x = damp(ld.rotation.x, (obj.pulse > 0 && li === obj.stateIdx) ? -Math.PI * 0.38 : 0, 12, dt);
            });
          }
          break;
        case "whiteboard":
          if (a.eraser) a.eraser.position.x = obj.pulse > 0 ? Math.sin(pNorm * Math.PI * 3) * 0.34 : -0.25;
          if (a.board) a.board.rotation.z = obj.pulse > 0 ? Math.sin(timeSec * 10) * 0.02 : 0;
          break;
        case "tv_conf":
          if (a.scrMat && a.textures) a.scrMat.map = a.textures[obj.stateIdx % a.textures.length];
          if (a.camLed) a.camLed.material.color.setHex(obj.stateIdx === 0 ? 0x22c55e : obj.stateIdx === 1 ? 0x38bdf8 : 0x475569);
          break;
        case "fire_ext":
          if (a.abc) {
            a.abc.position.y = -0.18 + pulseArc * 0.08;
            a.abc.position.z = 0.125 + pulseArc * 0.06;
            a.abc.rotation.y = pulseArc * 0.25;
          }
          if (a.co2) {
            a.co2.position.y = -0.22 + pulseArc * 0.05;
            a.co2.position.z = 0.12 + pulseArc * 0.05;
            a.co2.rotation.y = -pulseArc * 0.22;
          }
          break;
        case "purifier":
          if (a.ringMat) a.ringMat.color.setHex(obj.stateIdx === 1 ? 0x38bdf8 : 0x22c55e);
          break;
        case "coat_rack":
          if (a.pole) a.pole.rotation.y = obj.spinAngle;
          break;
        case "chair":
          if (a.seat) a.seat.rotation.y = obj.spinAngle;
          break;
        case "clock": {
          const mins = state ? state.gameMinutes : 450;
          const hr = (mins / 60) % 12;
          const mn = mins % 60;
          if (a.hHand) a.hHand.rotation.z = -(hr / 12) * Math.PI * 2;
          if (a.mHand) a.mHand.rotation.z = -(mn / 60) * Math.PI * 2;
          if (a.sHand) a.sHand.rotation.z = -(timeSec % 60 / 60) * Math.PI * 2;
          break;
        }
        case "artwork":
          if (a.frameMat) a.frameMat.emissive.setHex(obj.pulse > 0 ? 0x3b2a08 : 0x000000);
          break;
        case "toilet":
          if (a.doorPivot) a.doorPivot.rotation.y = damp(a.doorPivot.rotation.y, obj.open ? -0.95 : 0, 8, dt);
          if (a.lidPivot) a.lidPivot.rotation.x = damp(a.lidPivot.rotation.x, obj.open ? -1.15 : 0, 8, dt);
          if (a.lockMat) a.lockMat.color.setHex(obj.open ? 0x22c55e : 0xef4444);
          break;
        case "sink":
          if (a.stream1) a.stream1.visible = obj.pulse > 0;
          if (a.stream2) a.stream2.visible = obj.pulse > 0;
          break;
        case "hand_dryer":
          if (a.led) a.led.material.color.setHex(obj.pulse > 0 ? 0x38bdf8 : 0x22c55e);
          break;
        case "urinal":
          if (a.stream) a.stream.visible = obj.pulse > 0;
          break;
        case "kitchen_wall_cab":
          if (a.doorL) a.doorL.rotation.y = damp(a.doorL.rotation.y, obj.open ? -Math.PI * 0.56 : 0, 8, dt);
          if (a.doorM) a.doorM.rotation.y = damp(a.doorM.rotation.y, obj.open ? -Math.PI * 0.42 : 0, 8, dt);
          if (a.doorR) a.doorR.rotation.y = damp(a.doorR.rotation.y, obj.open ? Math.PI * 0.56 : 0, 8, dt);
          break;
        case "kitchen_cab_door":
          if (a.door) a.door.rotation.y = damp(a.door.rotation.y, obj.open ? (a.openAngle !== undefined ? a.openAngle : -Math.PI * 0.56) : 0, 8, dt);
          break;
        case "kitchen_sink": {
          const running = obj.stateIdx === 1 || obj.pulse > 0;
          const cabOpen = obj.stateIdx === 2;
          if (a.waterStream) a.waterStream.visible = running;
          if (a.splash) {
            a.splash.visible = running;
            if (running) {
              const sp = 0.8 + ((timeSec * 4.5) % 0.6);
              a.splash.scale.set(sp, sp, 1);
            }
          }
          if (a.faucetHandle) a.faucetHandle.rotation.z = damp(a.faucetHandle.rotation.z, running ? -0.45 : 0, 10, dt);
          if (a.doorL) a.doorL.rotation.y = damp(a.doorL.rotation.y, cabOpen ? -Math.PI * 0.52 : 0, 8, dt);
          if (a.doorR) a.doorR.rotation.y = damp(a.doorR.rotation.y, cabOpen ? Math.PI * 0.52 : 0, 8, dt);
          if (a.drawer) a.drawer.position.z = damp(a.drawer.position.z, a.baseZ + (cabOpen ? 0.24 : 0), 8, dt);
          break;
        }
        case "kitchen_coffee": {
          const brewing = obj.pulse > 0;
          if (a.led) a.led.material.color.setHex(brewing ? 0xf59e0b : 0x22c55e);
          if (a.coffeeStream) a.coffeeStream.visible = brewing && pNorm > 0.1 && pNorm < 0.78;
          if (a.coffeeFill) a.coffeeFill.position.y = brewing ? (-0.02 + Math.min(1, pNorm / 0.78) * 0.056) : 0.036;
          if (a.steam) {
            a.steam.forEach((puff, si) => {
              puff.visible = brewing && pNorm > 0.18;
              if (puff.visible) {
                const age = ((timeSec * 0.9 + si * 0.26) % 1);
                puff.position.set(Math.sin(timeSec * 3.0 + si * 1.4) * 0.022, 0.13 + age * 0.28, 0.145 + Math.cos(timeSec * 2.2 + si) * 0.015);
                puff.material.opacity = (1 - age) * 0.45;
              }
            });
          }
          break;
        }
        case "cafe_table":
          if (a.cup) a.cup.rotation.y = obj.pulse > 0 ? Math.sin(pNorm * Math.PI * 2) * 0.25 : 0;
          break;
      }
    }
  }

  return {
    reset,
    register,
    getNearest,
    trigger,
    update,
    getAll: () => items
  };
})();
