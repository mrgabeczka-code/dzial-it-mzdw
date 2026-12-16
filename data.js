// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) - Dane 7-piętrowego budynku MZDW
// Nasze piętra (Karta Dostępu): Parter (0), Piętro 1, Piętro 2, Piętro 5.
// Piętra 3, 4, 6 należą do obcych firm (brak dostępu). Palarnia na zewnątrz!
// ============================================================================

window.MZDW_DATA = {
  ACCESSIBLE_FLOORS: [0, 1, 2, 5],

  DAYS: [
    { id: 1, name: "Poniedziałek", subtitle: "Rozruch po weekendzie", spawnRate: 1.0, decayMult: 0.9, auditFreq: 0.85, desc: "Spokojny początek tygodnia. Użytkownicy zapomnieli haseł po weekendzie." },
    { id: 2, name: "Wtorek", subtitle: "Dzień Przelewów i Przetargów", spawnRate: 1.15, decayMult: 1.05, auditFreq: 1.0, desc: "Księgowość robi przelewy, a ploter Canon już zaczyna mruczeć." },
    { id: 3, name: "Środa", subtitle: "Nalot z Rejonów i IOD", spawnRate: 1.3, decayMult: 1.2, auditFreq: 1.25, desc: "Telefony z Gostynina i Ciechanowa nie milkną. IOD szykuje obchód." },
    { id: 4, name: "Czwartek", subtitle: "Gorączka Narady Dyrekcji", spawnRate: 1.45, decayMult: 1.35, auditFreq: 1.4, desc: "Dyrektor ma naradę na 5. piętrze, Biuro Prawne chce wszystko na wczoraj." },
    { id: 5, name: "Piątek", subtitle: "Sądny Dzień o 15:15", spawnRate: 1.65, decayMult: 1.5, auditFreq: 1.6, desc: "Wszyscy przypominają sobie o awariach tuż przed weekendem!" }
  ],

  FLOORS: [
    {
      level: 6,
      name: "PIĘTRO 6",
      zone: "Obca Firma (Brak Dostępu)",
      color: "#64748b",
      locked: true,
      rooms: []
    },
    {
      level: 5,
      name: "PIĘTRO 5",
      zone: "Inwestycje, Dyrekcja & IOD",
      color: "#ef4444",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f5_ploter", num: "501", x: -12, z: 5.2, name: "501 • Dokumentacja, Ploter & Geodezja", short: "501 Ploter/CAD", icon: "🖨️", theme: "plotter", desc: "Tu stoi ploter Canon TX-3100 oraz stacje AutoCAD Geodezji." },
        { id: "f5_drogi_prawne", num: "502", x: 0, z: 5.2, name: "502 • Drogi, Rowery & Biuro Prawne", short: "502 Drogi/Prawne", icon: "⚖️", theme: "roads", desc: "Mapy drogowe, trasy rowerowe (bonus Jacka!) i pisma Biura Prawnego." },
        { id: "f5_dyrektor_audyt", num: "503", x: 12, z: 5.2, name: "503 • Gabinet Dyrektora, Audyt & IOD", short: "503 Dyrektor/IOD", icon: "👔", theme: "director", desc: "Najwyższy priorytet! Dyrektor, KRI/KSC oraz IOD." }
      ]
    },
    {
      level: 4,
      name: "PIĘTRO 4",
      zone: "Obca Firma (Brak Dostępu)",
      color: "#64748b",
      locked: true,
      rooms: []
    },
    {
      level: 3,
      name: "PIĘTRO 3",
      zone: "Obca Firma (Brak Dostępu)",
      color: "#64748b",
      locked: true,
      rooms: []
    },
    {
      level: 2,
      name: "PIĘTRO 2",
      zone: "Finanse i Przetargi",
      color: "#10b981",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f2_finanse", num: "201", x: -12, z: 5.2, name: "201 • Wydział Finansowo-Księgowy & Płac", short: "201 Finanse", icon: "💰", theme: "finance", desc: "Excel przed przelewami i podejrzane faktury w załącznikach." },
        { id: "f2_zamowienia", num: "202", x: 0, z: 5.2, name: "202 • Wydział Zamówień Publicznych", short: "202 Przetargi", icon: "📑", theme: "tenders", desc: "Przetargi na 14:55 i zablokowany podpis PDF." },
        { id: "f2_projekty", num: "203", x: 12, z: 5.2, name: "203 • Biuro Finansowania Projektów", short: "203 Projekty", icon: "🌐", theme: "projects", desc: "Problemy z portalami zewnętrznymi i VPN." }
      ]
    },
    {
      level: 1,
      name: "PIĘTRO 1",
      zone: "Strefa IT i Administracja",
      color: "#3b82f6",
      locked: false,
      accessCard: true,
      rooms: [
        { id: "f1_baza", num: "101", x: -12, z: 5.2, name: "101 • Pokój Wydziału Informatyki (Baza)", short: "101 Baza IT", icon: "💻", theme: "itbase", desc: "Biurka ekipy, telefon alarmowy i regeneracja energii." },
        { id: "f1_serwerownia", num: "102", x: 0, z: 5.2, name: "102 • Serwerownia (Proxmox / MikroTik)", short: "102 Serwerownia", icon: "🖥️", theme: "server", desc: "Szafy Dell PowerEdge, PowerVault, Proxmox VE, MikroTik, UPS APC." },
        { id: "f1_kadry", num: "103", x: 12, z: 5.2, name: "103 • Wydział Administracji & Kadr", short: "103 Kadry", icon: "🪪", theme: "hr", desc: "Nowi pracownicy w AD, podpis kwalifikowany i Płatnik." }
      ]
    },
    {
      level: 0,
      name: "PARTER",
      zone: "Duża Recepcja & Dziedziniec",
      color: "#8b5cf6",
      locked: false,
      accessCard: false,
      rooms: [
        { id: "f0_recepcja", num: "001", x: -6, z: 5.2, width: 22.5, name: "001 • Duża Recepcja Centrali (Kinga)", short: "001 Duża Recepcja", icon: "💁‍♀️", theme: "reception", desc: "Reprezentacyjny hol główny z Kingą i bramkami kart dostępu." },
        { id: "f0_kancelaria", num: "002", x: 12, z: 5.2, name: "002 • Wydział Transportu & Kancelaria", short: "002 Kancelaria", icon: "📦", theme: "office", desc: "Zgubione dokumenty, problemy ze skanerem i drukowaniem." },
        { id: "f0_palarnia", num: "OUT", x: 6.5, z: -5.8, outdoor: true, name: "Dziedziniec • Palarnia na Zewnątrz", short: "Palarnia (Dwór)", icon: "🚬", theme: "smoking", desc: "Wiata dla palących przed budynkiem przy ul. Kolejowej." }
      ]
    }
  ],

  HEROES: [
    {
      id: "maciek",
      name: "Maciek",
      title: "Full-Stack Ratownik",
      key: "1",
      color: "#3b82f6",
      shirt: "#2563eb",
      hair: "#451a03",
      skin: "#fbd3b6",
      homeRoom: "f1_baza",
      stats: { speed: 80, helpdesk: 95, network: 90, bureaucracy: 60 },
      passiveName: "Złota Rączka IT",
      passiveDesc: "+40% szybkości przy drukarkach, sieci, Windows/Office. Rozwiązuje niemal każdy ticket techniczny.",
      activeName: "Skrypt PowerShell / USB",
      activeDesc: "Natychmiast zamyka aktywny ticket techniczny na swoim piętrze.",
      activeCooldown: 35,
      quotes: ["Zrestartujmy, a potem sprawdzimy logi.", "Znowu zacięcie na ploterze Canon...", "Zaraz puszczę to z pendrive'a."]
    },
    {
      id: "mirek",
      name: "Mirek",
      title: "Król AD i Palarni",
      key: "2",
      color: "#a855f7",
      shirt: "#7e22ce",
      hair: "#1e293b",
      skin: "#f5cba7",
      homeRoom: "f1_baza",
      stats: { speed: 65, helpdesk: 75, network: 85, bureaucracy: 40 },
      passiveName: "Pasek Nikotyny & Swag Palarnia",
      passiveDesc: "Wychodzi na dwór do Palarni lub odpala Tindera (AFK). W AD ma +100% szybkości i +10% Audytu!",
      activeName: "Szybki Reset AD przed fajką",
      activeDesc: "Zamyka WSZYSTKIE tickety AD i schodzi na dwór zapalić (Swag Life).",
      activeCooldown: 45,
      quotes: ["Idę na szybką fajkę przed budynek.", "O, niezła na Tinderze...", "Dobra, odblokowałem w AD, lecę na dół."]
    },
    {
      id: "jacek",
      name: "Jacek",
      title: "Architekt Proxmox & Rowerzysta",
      key: "3",
      color: "#10b981",
      shirt: "#059669",
      hair: "#78350f",
      skin: "#fbd3b6",
      homeRoom: "f1_serwerownia",
      stats: { speed: 95, helpdesk: 65, network: 100, bureaucracy: 50 },
      passiveName: "Kolarska Kondycja & Pudełka",
      passiveDesc: "Szybszy na schodach i ma bonus na 5. piętrze (Drogi). Co jakiś czas je pudełko (+Energia).",
      activeName: "Nowy System na Klastrze",
      activeDesc: "Upgrade w Serwerowni: +25% Stanu Serwerowni i 30s tarczy przed awariami.",
      activeCooldown: 55,
      quotes: ["Zrobiłem dziś kurczaka z ryżem.", "Wrzucam nową VM-kę na Proxmoxa.", "Pobiegnę schodami na 5. piętro!"]
    },
    {
      id: "daniel",
      name: "Daniel",
      title: "Kierownik IT – Tarcza",
      key: "4",
      color: "#f59e0b",
      shirt: "#d97706",
      hair: "#334155",
      skin: "#f5cba7",
      homeRoom: "f1_baza",
      stats: { speed: 70, helpdesk: 55, network: 55, bureaucracy: 100 },
      passiveName: "Kierowniczy Autorytet",
      passiveDesc: "Jako jedyny zbija Stres Dyrektora na 5. piętrze i rozbraja pisma z Prawnego/Kontroli.",
      activeName: "Wniosek o Nowy Sprzęt",
      activeDesc: "Generuje +45 pkt Budżetu IT i obniża Stres Dyrektora o 15%.",
      activeCooldown: 40,
      quotes: ["Już piszę notatkę służbową.", "Jadę na 5. piętro pogadać z Dyrektorem.", "Zatwierdzili nam wniosek!"]
    },
    {
      id: "maciek2",
      name: "Maciek 2",
      title: "Świeżak – Tarcza na Głupoty",
      key: "5",
      color: "#06b6d4",
      shirt: "#0891b2",
      hair: "#3f2008",
      skin: "#fde2cc",
      homeRoom: "f1_baza",
      stats: { speed: 85, helpdesk: 80, network: 25, bureaucracy: 45 },
      passiveName: "Zwalanie Głupot & Cynk od Kingi",
      passiveDesc: "Robi błahe tickety bez straty morale ekipy. Pogaduchy z Kingą na Dużej Recepcji dają cynki!",
      activeName: "Bieg z Tonerem",
      activeDesc: "Przez 22s porusza się 2x szybciej i zamyka proste tickety na swoim piętrze.",
      activeCooldown: 30,
      quotes: ["Już biegnę wymienić baterie!", "Kinga mówiła coś ciekawego...", "Znowu ja mam nosić tonery na 5. piętro?"]
    }
  ],

  TICKETS: [
    // PARTER (0)
    {
      id: "t_kanc_skaner",
      title: "Skaner w Kancelarii (002) nie wysyła na maila",
      category: "tech",
      roomId: "f0_kancelaria",
      duration: 55,
      workTime: 7,
      minigame: null,
      penalty: { stress: 9, server: 0, audit: 2 },
      reward: { stress: -2, server: 0, audit: 2, budget: 5 },
      best: ["maciek", "maciek2"]
    },
    {
      id: "t_kanc_toner",
      title: "Wymiana tonera i „KARTKA W MYSZCE” w Kancelarii (002)",
      category: "trivial",
      roomId: "f0_kancelaria",
      duration: 60,
      workTime: 5,
      minigame: "spot_absurd",
      penalty: { stress: 6, server: 0, audit: 0 },
      reward: { stress: -1, server: 0, audit: 0, budget: 6 },
      best: ["maciek2", "maciek"]
    },
    {
      id: "t_recepcja_tel",
      title: "Telefon alarmowy w Dużej Recepcji (001) – Gostynin VPN!",
      category: "tech",
      roomId: "f0_recepcja",
      duration: 52,
      workTime: 8,
      minigame: "phone_interview",
      penalty: { stress: 12, server: 4, audit: 0 },
      reward: { stress: -4, server: 3, audit: 2, budget: 12 },
      best: ["maciek", "jacek"]
    },

    // PIĘTRO 1
    {
      id: "t_baza_telefon",
      title: "Głuchy telefon z Rejonu Ciechanów w Bazie IT (101)!",
      category: "tech",
      roomId: "f1_baza",
      duration: 50,
      workTime: 7,
      minigame: "phone_interview",
      penalty: { stress: 11, server: 0, audit: 0 },
      reward: { stress: -3, server: 0, audit: 1, budget: 10 },
      best: ["maciek", "daniel"]
    },
    {
      id: "t_kadry_ad_new",
      title: "Nowy pracownik w Kadrach (103) – konto w AD (Tinder w tle!)",
      category: "ad",
      roomId: "f1_kadry",
      duration: 55,
      workTime: 7,
      minigame: "tinder_ad",
      penalty: { stress: 8, server: 0, audit: 6 },
      reward: { stress: -2, server: 0, audit: 5, budget: 10 },
      best: ["mirek", "maciek"]
    },
    {
      id: "t_kadry_platnik",
      title: "Nowy laptop z pendrive'a (autounattend.xml) w Kadrach (103)",
      category: "tech",
      roomId: "f1_kadry",
      duration: 55,
      workTime: 7,
      minigame: "usb_deploy",
      penalty: { stress: 10, server: 0, audit: 3 },
      reward: { stress: -3, server: 0, audit: 3, budget: 12 },
      best: ["maciek", "mirek"]
    },
    {
      id: "t_kadry_myszka",
      title: "„MYSZKA ZWARIOWAŁA!” w Kadrach (103)",
      category: "trivial",
      roomId: "f1_kadry",
      duration: 65,
      workTime: 4,
      minigame: "spot_absurd",
      penalty: { stress: 5, server: 0, audit: 0 },
      reward: { stress: -1, server: 0, audit: 0, budget: 6 },
      best: ["maciek2", "maciek"]
    },
    {
      id: "t_srv_zabbix",
      title: "Zabbix (102): Wysoka temperatura w szafie Dell PowerEdge!",
      category: "server",
      roomId: "f1_serwerownia",
      duration: 40,
      workTime: 8,
      minigame: null,
      penalty: { stress: 10, server: 18, audit: 0 },
      reward: { stress: -2, server: 10, audit: 2, budget: 12 },
      best: ["jacek", "maciek"]
    },
    {
      id: "t_srv_wazuh",
      title: "Alert Wazuh (102): Podejrzane logowanie z zagranicy!",
      category: "server",
      roomId: "f1_serwerownia",
      duration: 44,
      workTime: 8,
      minigame: "tinder_ad",
      penalty: { stress: 12, server: 16, audit: 12 },
      reward: { stress: -3, server: 8, audit: 8, budget: 14 },
      best: ["mirek", "jacek", "maciek"]
    },
    {
      id: "t_srv_proxmox",
      title: "Klaster Proxmox VE (102): Node 1 przegrzany! Live Migration!",
      category: "server",
      roomId: "f1_serwerownia",
      duration: 52,
      workTime: 9,
      minigame: "proxmox_drag",
      penalty: { stress: 10, server: 18, audit: 6 },
      reward: { stress: -3, server: 14, audit: 4, budget: 16 },
      best: ["jacek", "maciek"]
    },
    {
      id: "t_srv_mikrotik",
      title: "Switch MikroTik (102): Pętla na VLAN-ie i brak sieci!",
      category: "server",
      roomId: "f1_serwerownia",
      duration: 46,
      workTime: 8,
      minigame: "patchpanel",
      penalty: { stress: 14, server: 15, audit: 0 },
      reward: { stress: -4, server: 10, audit: 2, budget: 14 },
      best: ["maciek", "jacek"]
    },
    {
      id: "t_srv_ups",
      title: "UPS APC (102) na baterii + mikrofalówka Jacka!",
      category: "server",
      roomId: "f1_serwerownia",
      duration: 46,
      workTime: 7,
      minigame: "microwave_ups",
      penalty: { stress: 12, server: 20, audit: 0 },
      reward: { stress: -4, server: 14, audit: 0, budget: 14 },
      best: ["jacek", "maciek"]
    },

    // PIĘTRO 2
    {
      id: "t_fin_excel",
      title: "Excel zawiesił się przed przelewami w Finansach (201)!",
      category: "tech",
      roomId: "f2_finanse",
      duration: 46,
      workTime: 6,
      minigame: null,
      penalty: { stress: 14, server: 0, audit: 0 },
      reward: { stress: -4, server: 0, audit: 0, budget: 8 },
      best: ["maciek", "maciek2"]
    },
    {
      id: "t_fin_phishing",
      title: "Księgowa (201) otworzyła Faktura_PILNE.pdf.exe!",
      category: "server",
      roomId: "f2_finanse",
      duration: 44,
      workTime: 8,
      minigame: "tinder_ad",
      penalty: { stress: 14, server: 18, audit: 12 },
      reward: { stress: -3, server: 6, audit: 7, budget: 14 },
      best: ["maciek", "mirek"]
    },
    {
      id: "t_fin_ad_lock",
      title: "Konto Księgowej (201) zablokowane przed przelewami (Tinder w tle!)",
      category: "ad",
      roomId: "f2_finanse",
      duration: 50,
      workTime: 5,
      minigame: "tinder_ad",
      penalty: { stress: 12, server: 0, audit: 4 },
      reward: { stress: -3, server: 0, audit: 5, budget: 10 },
      best: ["mirek", "maciek"]
    },
    {
      id: "t_zam_pdf",
      title: "Przetarg (202): Nowe stanowisko z pendrive'a (autounattend.xml)",
      category: "tech",
      roomId: "f2_zamowienia",
      duration: 48,
      workTime: 7,
      minigame: "usb_deploy",
      penalty: { stress: 16, server: 0, audit: 5 },
      reward: { stress: -5, server: 0, audit: 4, budget: 12 },
      best: ["maciek", "daniel"]
    },
    {
      id: "t_zam_chrome",
      title: "„KOMPUTER SIĘ SPALIŁ! RATUNKU!” w Zamówieniach (202)",
      category: "trivial",
      roomId: "f2_zamowienia",
      duration: 60,
      workTime: 4,
      minigame: "spot_absurd",
      penalty: { stress: 5, server: 0, audit: 0 },
      reward: { stress: -1, server: 0, audit: 0, budget: 6 },
      best: ["maciek2", "maciek"]
    },
    {
      id: "t_proj_vpn",
      title: "Biuro Projektów (203): Portal unijny odrzuca VPN",
      category: "tech",
      roomId: "f2_projekty",
      duration: 48,
      workTime: 7,
      minigame: "patchpanel",
      penalty: { stress: 10, server: 3, audit: 0 },
      reward: { stress: -3, server: 2, audit: 2, budget: 9 },
      best: ["maciek", "jacek"]
    },

    // PIĘTRO 5 (Nasze piętro na górze!)
    {
      id: "t_dok_ploter",
      title: "BOSS (501): Ploter Canon TX-3100 — Operacja na otwartym papierze!",
      category: "tech",
      roomId: "f5_ploter",
      duration: 54,
      workTime: 9,
      minigame: "canon_drag",
      penalty: { stress: 15, server: 0, audit: 0 },
      reward: { stress: -6, server: 0, audit: 2, budget: 18 },
      best: ["maciek", "maciek2"]
    },
    {
      id: "t_geo_autocad",
      title: "Geodezja (501): AutoCAD wisi i nie widzi dysku Z:",
      category: "ad",
      roomId: "f5_ploter",
      duration: 50,
      workTime: 7,
      minigame: "tinder_ad",
      penalty: { stress: 10, server: 4, audit: 2 },
      reward: { stress: -3, server: 2, audit: 3, budget: 10 },
      best: ["mirek", "maciek"]
    },
    {
      id: "t_geo_monitor",
      title: "„MONITOR CZARNY!” w Dokumentacji (501)",
      category: "trivial",
      roomId: "f5_ploter",
      duration: 65,
      workTime: 3,
      minigame: "spot_absurd",
      penalty: { stress: 4, server: 0, audit: 0 },
      reward: { stress: -1, server: 0, audit: 0, budget: 6 },
      best: ["maciek2", "maciek"]
    },
    {
      id: "t_drogi_mapy",
      title: "Drogi i Rowery (502): Zgłoszenie z Rejonu Wołomin + GIS",
      category: "tech",
      roomId: "f5_drogi_prawne",
      duration: 52,
      workTime: 7,
      minigame: "phone_interview",
      penalty: { stress: 9, server: 0, audit: 0 },
      reward: { stress: -4, server: 0, audit: 2, budget: 10 },
      best: ["jacek", "maciek"]
    },
    {
      id: "t_prawne_pismo",
      title: "Biuro Prawne (502): Stos 3 pilnych dokumentów KRI/IOD!",
      category: "bureaucracy",
      roomId: "f5_drogi_prawne",
      duration: 54,
      workTime: 7,
      minigame: "papers_3",
      penalty: { stress: 13, server: 0, audit: 5 },
      reward: { stress: -5, server: 0, audit: 6, budget: 16 },
      best: ["daniel", "mirek"]
    },
    {
      id: "t_dyr_prezentacja",
      title: "ALARM (503): Rzutnik/PDF przed naradą Dyrektora (Tarcza)!",
      category: "bureaucracy",
      roomId: "f5_dyrektor_audyt",
      duration: 50,
      workTime: 8,
      minigame: "director_shield",
      penalty: { stress: 20, server: 0, audit: 0 },
      reward: { stress: -14, server: 0, audit: 2, budget: 16 },
      best: ["daniel", "maciek"]
    },
    {
      id: "t_dyr_rozmowa",
      title: "Dyrektor (503): Stos wniosków i faktur (Papers, Please)",
      category: "bureaucracy",
      roomId: "f5_dyrektor_audyt",
      duration: 52,
      workTime: 8,
      minigame: "papers_3",
      penalty: { stress: 18, server: 0, audit: 3 },
      reward: { stress: -12, server: 0, audit: 5, budget: 18 },
      best: ["daniel"]
    },
    {
      id: "t_audyt_kri",
      title: "Niezapowiedziana kontrola KRI/KSC i IOD (503)!",
      category: "bureaucracy",
      roomId: "f5_dyrektor_audyt",
      duration: 54,
      workTime: 9,
      minigame: "papers_3",
      penalty: { stress: 15, server: 0, audit: 18 },
      reward: { stress: -4, server: 0, audit: 14, budget: 18 },
      best: ["daniel", "mirek"]
    }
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
