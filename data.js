// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Airtech Business Park, Budynek C
// Układ 52m x 24m: -Z Tył, +Z Wejście Główne, -X Lewo (2 Windy), +X Prawo (Schody)
// Dostępne piętra: Parter (0: tylko Hol Główny + Hol przy tylnych drzwiach + Palarnia),
// Piętro 1 (Kinga w otwartej 104, Dyrektor 105, Kadry 106, Audyt/IOD 107),
// Piętro 2 (Finanse 201, Zamówienia 202, Projekty 203),
// Piętro 5 (Nasz pokój / Baza IT 501, Serwerownia 520, Ploter 502, Drogi/Prawne 503).
// Piętra 3, 4, 6 należą do obcych firm (BRAK DOSTĘPU).
// ============================================================================

window.MZDW_DATA = {
  ACCESSIBLE_FLOORS: [0, 1, 2, 5],

  DAYS: [
    { id: 1, name: "Poniedziałek", subtitle: "Rozruch po weekendzie", spawnRate: 1.0, decayMult: 0.9, auditFreq: 0.85, desc: "Spokojny początek tygodnia. Użytkownicy zapomnieli haseł po weekendzie." },
    { id: 2, name: "Wtorek", subtitle: "Dzień Przelewów i Przetargów", spawnRate: 1.15, decayMult: 1.05, auditFreq: 1.0, desc: "Księgowość robi przelewy, a ploter Canon już zaczyna mruczeć." },
    { id: 3, name: "Środa", subtitle: "Nalot z Rejonów i IOD", spawnRate: 1.3, decayMult: 1.2, auditFreq: 1.25, desc: "Telefony z Gostynina i Ciechanowa nie milkną. IOD szykuje obchód." },
    { id: 4, name: "Czwartek", subtitle: "Gorączka Narady Dyrekcji", spawnRate: 1.45, decayMult: 1.35, auditFreq: 1.4, desc: "Dyrektor ma naradę w pokoju 105, Biuro Prawne chce wszystko na wczoraj." },
    { id: 5, name: "Piątek", subtitle: "Sądny Dzień o 15:15", spawnRate: 1.65, decayMult: 1.5, auditFreq: 1.6, desc: "Wszyscy przypominają sobie o awariach tuż przed weekendem!" }
  ],

  FLOORS: [
    { level: 6, name: "PIĘTRO 6", zone: "Obca Firma (Brak Dostępu)", color: "#64748b", locked: true, rooms: [] },
    {
      level: 5,
      name: "PIĘTRO 5",
      zone: "IT, Serwerownia, Ploter & Drogi",
      color: "#ef4444",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f5_baza", num: "501", x: -21.1, z: 8.9, x1: -26.0, x2: -16.2, z1: 5.8, z2: 12.0, doorX: -17.2, doorZ: 5.8, side: "front", unit: "Biuro ds. Technologicznych / Wydział Informatyki", name: "501 • Wydział Informatyki (Biuro ds. Technologicznych)", short: "501 Baza IT", icon: "💻", theme: "itbase", desc: "Nasz pokój IT na 5. piętrze: biurka ekipy, mikrofalówka, lodówka, telefon i ekspres do kawy." },
        { id: "f5_serwerownia", num: "520", x: -12.2, z: 0.0, x1: -16.2, x2: -8.2, z1: -3.8, z2: 3.8, doorX: -12.2, doorZ: 3.8, side: "core", unit: "Biuro ds. Technologicznych — Serwerownia", name: "520 • Serwerownia (Proxmox / MikroTik / UPS)", short: "520 Serwerownia", icon: "🖥️", theme: "server", desc: "Bezokienna serwerownia w trzonie 5. piętra: Dell, Proxmox, Zabbix, Wazuh, UPS APC." },
        { id: "f5_ploter", num: "502", x: -13.225, z: 8.9, x1: -16.2, x2: -10.25, z1: 5.8, z2: 12.0, doorX: -13.2, doorZ: 5.8, side: "front", unit: "Wydział Dokumentacji i Przygotowania Inwestycji", name: "502 • Wydział Dokumentacji & Ploter Canon TX-3100", short: "502 Ploter/CAD", icon: "🖨️", theme: "plotter", desc: "Ploter Canon TX-3100, szafa mapowa A0 i stanowiska AutoCAD." },
        { id: "f5_drogi_prawne", num: "503", x: 7.275, z: 8.9, x1: 4.3, x2: 10.25, z1: 5.8, z2: 12.0, doorX: 7.3, doorZ: 5.8, side: "front", unit: "Wydział Utrzymania Dróg i Mostów & Prawne", name: "503 • Utrzymanie Dróg, Rowery & Biuro Prawne", short: "503 Drogi/Prawne", icon: "⚖️", theme: "roads", desc: "Mapy drogowe, trasy rowerowe (bonus Jacka!) i pisma Prawne." }
      ]
    },
    { level: 4, name: "PIĘTRO 4", zone: "Obca Firma (Brak Dostępu)", color: "#64748b", locked: true, rooms: [] },
    { level: 3, name: "PIĘTRO 3", zone: "Obca Firma (Brak Dostępu)", color: "#64748b", locked: true, rooms: [] },
    {
      level: 2,
      name: "PIĘTRO 2",
      zone: "Finanse i Przetargi",
      color: "#10b981",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f2_finanse", num: "201", x: -13.225, z: 8.9, x1: -16.2, x2: -10.25, z1: 5.8, z2: 12.0, doorX: -13.2, doorZ: 5.8, side: "front", unit: "Wydział Planowania Finansowego i Analiz", name: "201 • Wydział Planowania Finansowego i Analiz", short: "201 Finanse", icon: "💰", theme: "finance", desc: "Excel przed przelewami, MFP z finisherem i podejrzane załączniki." },
        { id: "f2_zamowienia", num: "202", x: 7.275, z: 8.9, x1: 4.3, x2: 10.25, z1: 5.8, z2: 12.0, doorX: 7.3, doorZ: 5.8, side: "front", unit: "Wydział Zamówień Publicznych", name: "202 • Wydział Zamówień Publicznych", short: "202 Przetargi", icon: "📑", theme: "tenders", desc: "Przetargi na 14:55 i zablokowany podpis PDF." },
        { id: "f2_projekty", num: "203", x: 13.225, z: 8.9, x1: 10.25, x2: 16.2, z1: 5.8, z2: 12.0, doorX: 13.2, doorZ: 5.8, side: "front", unit: "Biuro Finansowania Projektów", name: "203 • Biuro Finansowania Projektów", short: "203 Projekty", icon: "🌐", theme: "projects", desc: "Portale zewnętrzne UE i tunele VPN." }
      ]
    },
    {
      level: 1,
      name: "PIĘTRO 1",
      zone: "Recepcja Kingi, Dyrekcja, Kadry & IOD",
      color: "#3b82f6",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f1_recepcja_kinga", num: "104", x: 0.0, z: -8.3, x1: -4.3, x2: 4.3, z1: -10.8, z2: -5.8, doorX: 0.0, doorZ: -5.8, side: "rear_open", openFront: true, unit: "Biuro Organizacji — Recepcja", name: "104 • Recepcja MZDW (Biuro Organizacji — Kinga)", short: "104 Recepcja Kinga", icon: "💁‍♀️", theme: "reception", desc: "Otwarta sala po wyjściu z windy: stół w literę L z Kingą i choinka w lewym tylnym rogu!" },
        { id: "f1_dyrektor", num: "105", x: 7.275, z: 8.9, x1: 4.3, x2: 10.25, z1: 5.8, z2: 12.0, doorX: 7.3, doorZ: 5.8, side: "front", unit: "Kierownictwo MZDW — Dyrektor", name: "105 • Gabinet Dyrektora MZDW", short: "105 Dyrektor", icon: "👔", theme: "director", desc: "Najwyższy priorytet! Gabinet Dyrektora na 1. piętrze." },
        { id: "f1_kadry", num: "106", x: -13.225, z: 8.9, x1: -16.2, x2: -10.25, z1: 5.8, z2: 12.0, doorX: -13.2, doorZ: 5.8, side: "front", unit: "Biuro Organizacji — Kadry i Administracja", name: "106 • Biuro Organizacji & Kadr", short: "106 Kadry", icon: "🪪", theme: "hr", desc: "Nowi pracownicy w AD, laptopy z pendrive i Płatnik." },
        { id: "f1_audyt", num: "107", x: 13.225, z: 8.9, x1: 10.25, x2: 16.2, z1: 5.8, z2: 12.0, doorX: 13.2, doorZ: 5.8, side: "front", unit: "Biuro Kontroli / Audyt Wewn. & IOD", name: "107 • Biuro Kontroli, Audyt Wewnętrzny & IOD", short: "107 Audyt/IOD", icon: "🛡️", theme: "audit", desc: "Kontrole KRI/KSC i pytania o RODO." }
      ]
    },
    {
      level: 0,
      name: "PARTER",
      zone: "Hol Główny (Ochrona), Hol Tylny & Palarnia",
      color: "#8b5cf6",
      locked: false,
      accessCard: false,
      rooms: [
        { id: "f0_recepcja", num: "001", x: 0.0, z: 7.3, x1: -4.3, x2: 4.3, z1: 3.8, z2: 10.8, doorX: 0.0, doorZ: 10.8, side: "lobby", name: "001 • Hol Główny & Stanowisko Ochrony", short: "001 Hol / Ochrona", icon: "👮", theme: "security", desc: "Wejście główne Budynku C — za ladą siedzi Ochrona, czerwone ławki po lewej." },
        { id: "f0_kancelaria", num: "004", x: 0.0, z: -8.3, x1: -4.3, x2: 4.3, z1: -10.8, z2: -5.8, doorX: 0.0, doorZ: -5.8, side: "rear_lobby", name: "004 • Hol Tylny / Kancelaria (Drugie Wejście)", short: "004 Hol Tylny", icon: "📦", theme: "office", desc: "Dostępne pomieszczenie przy drugich drzwiach wejściowych od tyłu budynku." },
        { id: "f0_palarnia", num: "OUT", x: 12.5, z: 22.8, outdoor: true, name: "Dziedziniec • Palarnia na Zewnątrz", short: "Palarnia (Dwór)", icon: "🚬", theme: "smoking", desc: "Wiata dla palących przed budynkiem przy ul. Kolejowej." }
      ]
    }
  ],

  HEROES: [
    {
      id: "maciek", name: "Maciek", title: "Full-Stack Ratownik", key: "1",
      color: "#3b82f6", shirt: "#2563eb", hair: "#451a03", skin: "#fbd3b6", homeRoom: "f5_baza",
      stats: { speed: 80, helpdesk: 95, network: 90, bureaucracy: 60 },
      passiveName: "Złota Rączka IT", passiveDesc: "+40% szybkości przy drukarkach, sieci, Windows/Office.",
      activeName: "Skrypt PowerShell / USB", activeDesc: "Natychmiast zamyka aktywny ticket techniczny na swoim piętrze.", activeCooldown: 35,
      quotes: ["Zrestartujmy, a potem sprawdzimy logi.", "Znowu zacięcie na ploterze Canon...", "Zaraz puszczę to z pendrive'a."]
    },
    {
      id: "mirek", name: "Mirek", title: "Król AD i Palarni", key: "2",
      color: "#a855f7", shirt: "#7e22ce", hair: "#1e293b", skin: "#f5cba7", homeRoom: "f5_baza",
      stats: { speed: 65, helpdesk: 75, network: 85, bureaucracy: 40 },
      passiveName: "Pasek Nikotyny & Swag Palarnia", passiveDesc: "Wychodzi na dwór do Palarni lub odpala Tindera (AFK). W AD +100% szybkości!",
      activeName: "Szybki Reset AD przed fajką", activeDesc: "Zamyka WSZYSTKIE tickety AD i schodzi na dwór zapalić.", activeCooldown: 45,
      quotes: ["Idę na szybką fajkę przed budynek.", "O, niezła na Tinderze...", "Dobra, odblokowałem w AD, lecę na dół."]
    },
    {
      id: "jacek", name: "Jacek", title: "Architekt Proxmox & Rowerzysta", key: "3",
      color: "#10b981", shirt: "#059669", hair: "#78350f", skin: "#fbd3b6", homeRoom: "f5_serwerownia",
      stats: { speed: 95, helpdesk: 65, network: 100, bureaucracy: 50 },
      passiveName: "Kolarska Kondycja & Pudełka", passiveDesc: "Szybszy na schodach i bonus na 5. piętrze. Je domowe pudełka (+Energia).",
      activeName: "Nowy System na Klastrze", activeDesc: "Upgrade w Serwerowni: +25% Stanu i tarcza 30s.", activeCooldown: 55,
      quotes: ["Zrobiłem dziś kurczaka z ryżem.", "Wrzucam nową VM-kę na Proxmoxa.", "Pobiegnę schodami na 5. piętro!"]
    },
    {
      id: "daniel", name: "Daniel", title: "Kierownik IT – Tarcza", key: "4",
      color: "#f59e0b", shirt: "#d97706", hair: "#334155", skin: "#f5cba7", homeRoom: "f5_baza",
      stats: { speed: 70, helpdesk: 55, network: 55, bureaucracy: 100 },
      passiveName: "Kierowniczy Autorytet", passiveDesc: "Zbija Stres Dyrektora (105) i rozbraja pisma z Prawnego/IOD.",
      activeName: "Wniosek o Nowy Sprzęt", activeDesc: "+45 pkt Budżetu IT i -15% Stresu Dyrektora.", activeCooldown: 40,
      quotes: ["Już piszę notatkę służbową.", "Idę na 1. piętro pogadać z Dyrektorem.", "Zatwierdzili nam wniosek!"]
    },
    {
      id: "maciek2", name: "Maciek 2", title: "Świeżak – Tarcza na Głupoty", key: "5",
      color: "#06b6d4", shirt: "#0891b2", hair: "#3f2008", skin: "#fde2cc", homeRoom: "f5_baza",
      stats: { speed: 85, helpdesk: 80, network: 25, bureaucracy: 45 },
      passiveName: "Zwalanie Głupot & Cynk od Kingi", passiveDesc: "Pogaduchy z Kingą na 1. piętrze (sala 104) dają Złoty Cynk!",
      activeName: "Bieg z Tonerem", activeDesc: "Przez 22s 2x szybciej i zamyka proste tickety na swoim piętrze.", activeCooldown: 30,
      quotes: ["Już biegnę wymienić baterie!", "Kinga w 104 mówiła coś ciekawego...", "Znowu ja mam nosić tonery na 5. piętro?"]
    }
  ],

  TICKETS: [
    // PIĘTRO 5 — Ploter, Nasz Pokój IT, Serwerownia, Drogi/Prawne
    { id: "t_dok_ploter", title: "BOSS (502): Ploter Canon TX-3100 — Operacja na otwartym papierze!", category: "tech", roomId: "f5_ploter", duration: 58, workTime: 9, minigame: "canon_drag", penalty: { stress: 15, server: 0, audit: 0 }, reward: { stress: -6, server: 0, audit: 2, budget: 18 }, best: ["maciek", "maciek2"] },
    { id: "t_baza_telefon", title: "Głuchy telefon z Rejonu Ciechanów w Bazie IT (501)!", category: "tech", roomId: "f5_baza", duration: 54, workTime: 7, minigame: "phone_interview", penalty: { stress: 11, server: 0, audit: 0 }, reward: { stress: -3, server: 0, audit: 1, budget: 12 }, best: ["maciek", "daniel"] },
    { id: "t_srv_proxmox", title: "Klaster Proxmox VE (520): Node 1 przegrzany! Live Migration!", category: "server", roomId: "f5_serwerownia", duration: 56, workTime: 9, minigame: "proxmox_drag", penalty: { stress: 10, server: 18, audit: 6 }, reward: { stress: -3, server: 14, audit: 4, budget: 16 }, best: ["jacek", "maciek"] },
    { id: "t_srv_ups", title: "UPS APC (520) na baterii + mikrofalówka Jacka!", category: "server", roomId: "f5_serwerownia", duration: 50, workTime: 7, minigame: "microwave_ups", penalty: { stress: 12, server: 20, audit: 0 }, reward: { stress: -4, server: 14, audit: 0, budget: 14 }, best: ["jacek", "maciek"] },
    { id: "t_srv_mikrotik", title: "Switch MikroTik (520): Pętla na VLAN-ie i brak sieci!", category: "server", roomId: "f5_serwerownia", duration: 48, workTime: 8, minigame: "patchpanel", penalty: { stress: 14, server: 15, audit: 0 }, reward: { stress: -4, server: 10, audit: 2, budget: 14 }, best: ["maciek", "jacek"] },
    { id: "t_srv_wazuh", title: "Alert Wazuh (520): Podejrzane logowanie z zagranicy!", category: "server", roomId: "f5_serwerownia", duration: 48, workTime: 8, minigame: "tinder_ad", penalty: { stress: 12, server: 16, audit: 12 }, reward: { stress: -3, server: 8, audit: 8, budget: 14 }, best: ["mirek", "jacek", "maciek"] },
    { id: "t_geo_autocad", title: "Geodezja (502): AutoCAD nie widzi dysku sieciowego Z:", category: "ad", roomId: "f5_ploter", duration: 54, workTime: 7, minigame: "tinder_ad", penalty: { stress: 10, server: 4, audit: 2 }, reward: { stress: -3, server: 2, audit: 3, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_geo_monitor", title: "„MONITOR CZARNY!” w Dokumentacji (502)", category: "trivial", roomId: "f5_ploter", duration: 68, workTime: 3, minigame: "spot_absurd", penalty: { stress: 4, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_drogi_mapy", title: "Drogi i Rowery (503): Zgłoszenie z Rejonu Wołomin + GIS", category: "tech", roomId: "f5_drogi_prawne", duration: 56, workTime: 7, minigame: "phone_interview", penalty: { stress: 9, server: 0, audit: 0 }, reward: { stress: -4, server: 0, audit: 2, budget: 10 }, best: ["jacek", "maciek"] },
    { id: "t_prawne_pismo", title: "Biuro Prawne (503): Stos 3 pilnych dokumentów KRI/IOD!", category: "bureaucracy", roomId: "f5_drogi_prawne", duration: 56, workTime: 7, minigame: "papers_3", penalty: { stress: 13, server: 0, audit: 5 }, reward: { stress: -5, server: 0, audit: 6, budget: 16 }, best: ["daniel", "mirek"] },

    // PIĘTRO 1 — Recepcja Kingi (104), Dyrektor (105), Kadry (106), Audyt IOD (107)
    { id: "t_recepcja_tel", title: "Telefon przy recepcji Kingi (104) – Gostynin VPN!", category: "tech", roomId: "f1_recepcja_kinga", duration: 54, workTime: 8, minigame: "phone_interview", penalty: { stress: 12, server: 4, audit: 0 }, reward: { stress: -4, server: 3, audit: 2, budget: 12 }, best: ["maciek", "jacek"] },
    { id: "t_dyr_prezentacja", title: "ALARM (105): Rzutnik/PDF przed naradą Dyrektora (Tarcza)!", category: "bureaucracy", roomId: "f1_dyrektor", duration: 52, workTime: 8, minigame: "director_shield", penalty: { stress: 20, server: 0, audit: 0 }, reward: { stress: -14, server: 0, audit: 2, budget: 16 }, best: ["daniel", "maciek"] },
    { id: "t_dyr_rozmowa", title: "Dyrektor (105): Stos wniosków i faktur (Papers, Please)", category: "bureaucracy", roomId: "f1_dyrektor", duration: 56, workTime: 8, minigame: "papers_3", penalty: { stress: 18, server: 0, audit: 3 }, reward: { stress: -12, server: 0, audit: 5, budget: 18 }, best: ["daniel"] },
    { id: "t_kadry_ad_new", title: "Nowy pracownik w Kadrach (106) – konto w AD (Tinder w tle!)", category: "ad", roomId: "f1_kadry", duration: 58, workTime: 7, minigame: "tinder_ad", penalty: { stress: 8, server: 0, audit: 6 }, reward: { stress: -2, server: 0, audit: 5, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_kadry_platnik", title: "Nowy laptop z pendrive'a (autounattend.xml) w Kadrach (106)", category: "tech", roomId: "f1_kadry", duration: 58, workTime: 7, minigame: "usb_deploy", penalty: { stress: 10, server: 0, audit: 3 }, reward: { stress: -3, server: 0, audit: 3, budget: 12 }, best: ["maciek", "mirek"] },
    { id: "t_kadry_myszka", title: "„MYSZKA ZWARIOWAŁA!” w Kadrach (106)", category: "trivial", roomId: "f1_kadry", duration: 68, workTime: 4, minigame: "spot_absurd", penalty: { stress: 5, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_audyt_kri", title: "Niezapowiedziana kontrola KRI/KSC i IOD (107)!", category: "bureaucracy", roomId: "f1_audyt", duration: 56, workTime: 9, minigame: "papers_3", penalty: { stress: 15, server: 0, audit: 18 }, reward: { stress: -4, server: 0, audit: 14, budget: 18 }, best: ["daniel", "mirek"] },

    // PIĘTRO 2 — Finanse, Zamówienia, Projekty
    { id: "t_fin_phishing", title: "Księgowa (201) otworzyła Faktura_PILNE.pdf.exe!", category: "server", roomId: "f2_finanse", duration: 48, workTime: 8, minigame: "tinder_ad", penalty: { stress: 14, server: 18, audit: 12 }, reward: { stress: -3, server: 6, audit: 7, budget: 14 }, best: ["maciek", "mirek"] },
    { id: "t_fin_ad_lock", title: "Konto Księgowej (201) zablokowane przed przelewami!", category: "ad", roomId: "f2_finanse", duration: 52, workTime: 5, minigame: "tinder_ad", penalty: { stress: 12, server: 0, audit: 4 }, reward: { stress: -3, server: 0, audit: 5, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_zam_pdf", title: "Przetarg (202): Nowe stanowisko z pendrive (autounattend.xml)", category: "tech", roomId: "f2_zamowienia", duration: 52, workTime: 7, minigame: "usb_deploy", penalty: { stress: 16, server: 0, audit: 5 }, reward: { stress: -5, server: 0, audit: 4, budget: 12 }, best: ["maciek", "daniel"] },
    { id: "t_zam_chrome", title: "„KOMPUTER SIĘ SPALIŁ! RATUNKU!” w Zamówieniach (202)", category: "trivial", roomId: "f2_zamowienia", duration: 64, workTime: 4, minigame: "spot_absurd", penalty: { stress: 5, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_proj_vpn", title: "Biuro Projektów (203): Portal unijny odrzuca VPN", category: "tech", roomId: "f2_projekty", duration: 52, workTime: 7, minigame: "patchpanel", penalty: { stress: 10, server: 3, audit: 0 }, reward: { stress: -3, server: 2, audit: 2, budget: 10 }, best: ["maciek", "jacek"] },

    // PARTER (0) — Tylko Hol Tylny / Kancelaria przy drugich drzwiach wejściowych!
    { id: "t_kanc_toner", title: "Wymiana tonera i „KARTKA W MYSZCE” w Holu Tylnym (004)", category: "trivial", roomId: "f0_kancelaria", duration: 54, workTime: 4, minigame: "spot_absurd", penalty: { stress: 8, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 7 }, best: ["maciek2", "maciek"] },
    { id: "t_kanc_skaner", title: "Skaner przy drugich drzwiach (004) nie wysyła na maila", category: "tech", roomId: "f0_kancelaria", duration: 52, workTime: 6, minigame: null, penalty: { stress: 10, server: 0, audit: 2 }, reward: { stress: -2, server: 0, audit: 2, budget: 8 }, best: ["maciek2", "maciek"] },

    // Dodatkowe zgłoszenia dla Maćka 2 (żeby świeżak stale miał robotę!)
    { id: "t_fin_kabel", title: "Księgowość (201): „KOMPUTER PADŁ!” (wypięty kabel HDMI)", category: "trivial", roomId: "f2_finanse", duration: 50, workTime: 4, minigame: "spot_absurd", penalty: { stress: 9, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 8 }, best: ["maciek2"] },
    { id: "t_proj_skrot", title: "Projekty (203): „Zniknął Internet!” (usunięta ikona Chrome)", category: "trivial", roomId: "f2_projekty", duration: 50, workTime: 4, minigame: "spot_absurd", penalty: { stress: 8, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 8 }, best: ["maciek2"] },
    { id: "t_dyr_tusz", title: "Sekretariat (105): Wymiana tonera przed wydrukiem dla Dyrektora!", category: "trivial", roomId: "f1_dyrektor", duration: 48, workTime: 4, minigame: "spot_absurd", penalty: { stress: 13, server: 0, audit: 0 }, reward: { stress: -5, server: 0, audit: 0, budget: 10 }, best: ["maciek2", "maciek"] }
  ],

  SHOP_ITEMS: [
    { id: "up_mikrotik", name: "Nowy Switch MikroTik CRS", cost: 40, icon: "🔌", desc: "+15% Stanu Serwerowni natychmiast oraz wolniejszy spadek zdrowia sieci o 25%.", effect: "network_shield" },
    { id: "up_esd", name: "Odkurzacz ESD do Serwerowni", cost: 30, icon: "🧹", desc: "+20% Stanu Serwerowni i szybsze naprawy w Serwerowni o 25%.", effect: "server_speed" },
    { id: "up_toner", name: "Zapasowy Toner i Głowica Canon", cost: 35, icon: "🖨️", desc: "Ticket plotera Canon TX-3100 rozwiązuje się o 40% szybciej.", effect: "plotter_boost" },
    { id: "up_powershell", name: "Skrypt PowerShell Auto-Fix", cost: 50, icon: "⚡", desc: "Skraca cooldowny umiejętności aktywnych wszystkich bohaterów o 25%.", effect: "cooldown_reduce" },
    { id: "up_coffee", name: "Większy Zapas Kawy (Ekspres Premium)", cost: 25, icon: "☕", desc: "Natychmiast odnawia energię całej ekipy do 100% i zmniejsza zużycie energii.", effect: "coffee_boost" },
    { id: "up_kri", name: "Szablon Dokumentacji KRI/IOD", cost: 45, icon: "📜", desc: "+15% Zgodności Audytowej natychmiast i -20% przyrostu Stresu Dyrektora.", effect: "audit_boost" }
  ]
};
