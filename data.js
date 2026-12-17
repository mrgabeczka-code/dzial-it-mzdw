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
    { id: "t_dok_ploter", who: "Geodeta Piotr", headline: "Ploter połknął mapę A0", story: "Piotr stoi nad otwartym Canonem TX-3100 — arkusz zwinął się w harmonijkę, a cały dział czeka na wydruki.", gossip: "Słyszałam, że Piotr z 502 znowu kłóci się z ploterem o mapę A0.", title: "BOSS (502): Ploter Canon TX-3100 — Operacja na otwartym papierze!", category: "tech", roomId: "f5_ploter", duration: 58, workTime: 9, minigame: "canon_drag", penalty: { stress: 15, server: 0, audit: 0 }, reward: { stress: -6, server: 0, audit: 2, budget: 18 }, best: ["maciek", "maciek2"] },
    { id: "t_baza_telefon", who: "Rejon Ciechanów", headline: "Tajemniczy telefon w Bazie IT", story: "W 501 rozdzwonił się telefon z Rejonu — po drugiej stronie słychać tylko „nic nie działa, wszystko zniknęło!”.", gossip: "Zaraz na 501 zadzwoni spanikowany Ciechanów, lepiej miej pod ręką słuchawkę.", title: "Głuchy telefon z Rejonu Ciechanów w Bazie IT (501)!", category: "tech", roomId: "f5_baza", duration: 54, workTime: 7, minigame: "phone_interview", penalty: { stress: 11, server: 0, audit: 0 }, reward: { stress: -3, server: 0, audit: 1, budget: 12 }, best: ["maciek", "daniel"] },
    { id: "t_srv_proxmox", who: "Serwerownia 520", headline: "Node 1 zaczyna się pocić", story: "W szafie Proxmox robi się gorąco — trzeba przełożyć maszyny wirtualne na spokojniejsze węzły.", gossip: "W serwerowni znowu buczą wentylatory — Node 1 chyba zaraz nie wyrobi.", title: "Klaster Proxmox VE (520): Node 1 przegrzany! Live Migration!", category: "server", roomId: "f5_serwerownia", duration: 56, workTime: 9, minigame: "proxmox_drag", penalty: { stress: 10, server: 18, audit: 6 }, reward: { stress: -3, server: 14, audit: 4, budget: 16 }, best: ["jacek", "maciek"] },
    { id: "t_srv_ups", who: "Zasilanie i kuchnia", headline: "Kurczak vs alarm UPS APC", story: "Mikrofalówka Jacka kończy grzanie dokładnie wtedy, gdy UPS w serwerowni przechodzi na baterię.", gossip: "Jacek właśnie wstawił kurczaka z ryżem, a bezpieczniki w 520 już mrugają!", title: "UPS APC (520) na baterii + mikrofalówka Jacka!", category: "server", roomId: "f5_serwerownia", duration: 50, workTime: 7, minigame: "microwave_ups", penalty: { stress: 12, server: 20, audit: 0 }, reward: { stress: -4, server: 14, audit: 0, budget: 14 }, best: ["jacek", "maciek"] },
    { id: "t_srv_mikrotik", who: "Sieć Centrali", headline: "Pętla na switchu MikroTik", story: "Ktoś przepiął nie ten kabel i w części budynku nagle zniknęła sieć.", gossip: "Po korytarzu kręci się technik z patchkordem — czuję pętlę na VLAN-ie.", title: "Switch MikroTik (520): Pętla na VLAN-ie i brak sieci!", category: "server", roomId: "f5_serwerownia", duration: 48, workTime: 8, minigame: "patchpanel", penalty: { stress: 14, server: 15, audit: 0 }, reward: { stress: -4, server: 10, audit: 2, budget: 14 }, best: ["maciek", "jacek"] },
    { id: "t_srv_wazuh", who: "Monitoring Wazuh", headline: "Dziwne logowanie z zagranicy", story: "Wazuh wyłapuje podejrzaną próbę wejścia do sieci — trzeba szybko sprawdzić, kto bawi się hasłami.", gossip: "Słyszałam w windzie, że komuś przyszły dziwne alerty logowania na telefon.", title: "Alert Wazuh (520): Podejrzane logowanie z zagranicy!", category: "server", roomId: "f5_serwerownia", duration: 48, workTime: 8, minigame: "tinder_ad", penalty: { stress: 12, server: 16, audit: 12 }, reward: { stress: -3, server: 8, audit: 8, budget: 14 }, best: ["mirek", "jacek", "maciek"] },
    { id: "t_geo_autocad", who: "Geodezja", headline: "AutoCAD zgubił dysk Z:", story: "Projektanci w 502 nie widzą folderów z mapami na serwerze i nie mogą ruszyć dalej.", gossip: "W Dokumentacji zaraz podniesie się lament, bo zniknął im sieciowy dysk Z:.", title: "Geodezja (502): AutoCAD nie widzi dysku sieciowego Z:", category: "ad", roomId: "f5_ploter", duration: 54, workTime: 7, minigame: "tinder_ad", penalty: { stress: 10, server: 4, audit: 2 }, reward: { stress: -3, server: 2, audit: 3, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_geo_monitor", who: "Dokumentacja 502", headline: "„Monitor zupełnie czarny!”", story: "Alarm brzmi groźnie, choć z boku wygląda to na klasyczną przygodę z przyciskiem zasilania albo kablem.", gossip: "W 502 ktoś twierdzi, że monitor padł na amen — stawiam na wtyczkę.", title: "„MONITOR CZARNY!” w Dokumentacji (502)", category: "trivial", roomId: "f5_ploter", duration: 68, workTime: 3, minigame: "spot_absurd", penalty: { stress: 4, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_drogi_mapy", who: "Rejon Wołomin", headline: "Mapa GIS i telefon z Wołomina", story: "Drogowcy potrzebują pilnie dostępu do map tras rowerowych i wypytują o połączenie z Rejonu.", gossip: "Wołomin zaraz zadzwoni w sprawie map — najlepiej wyślij tam kogoś cierpliwego.", title: "Drogi i Rowery (503): Zgłoszenie z Rejonu Wołomin + GIS", category: "tech", roomId: "f5_drogi_prawne", duration: 56, workTime: 7, minigame: "phone_interview", penalty: { stress: 9, server: 0, audit: 0 }, reward: { stress: -4, server: 0, audit: 2, budget: 10 }, best: ["jacek", "maciek"] },
    { id: "t_prawne_pismo", who: "Biuro Prawne", headline: "Trzy pilne pisma na „wczoraj”", story: "Na biurku w 503 leży stos dokumentów KRI i IOD — każde wymaga uważnego oka przed pieczątką.", gossip: "Mecenas z 503 właśnie niesie teczkę pism — bez Daniela ani rusz.", title: "Biuro Prawne (503): Stos 3 pilnych dokumentów KRI/IOD!", category: "bureaucracy", roomId: "f5_drogi_prawne", duration: 56, workTime: 7, minigame: "papers_3", penalty: { stress: 13, server: 0, audit: 5 }, reward: { stress: -5, server: 0, audit: 6, budget: 16 }, best: ["daniel", "mirek"] },

    // PIĘTRO 1 — Recepcja Kingi (104), Dyrektor (105), Kadry (106), Audyt IOD (107)
    { id: "t_recepcja_tel", who: "Rejon Gostynin", headline: "Gostynin wisi na linii u Kingi", story: "Telefon w recepcji 104 nie milknie — pracownik w Gostyninie stracił VPN i próbuje się dodzwonić.", gossip: "Na mojej linii zaraz znów będzie Gostynin, bo im VPN nie wstaje.", title: "Telefon przy recepcji Kingi (104) – Gostynin VPN!", category: "tech", roomId: "f1_recepcja_kinga", duration: 54, workTime: 8, minigame: "phone_interview", penalty: { stress: 12, server: 4, audit: 0 }, reward: { stress: -4, server: 3, audit: 2, budget: 12 }, best: ["maciek", "jacek"] },
    { id: "t_dyr_prezentacja", who: "Gabinet Dyrektora", headline: "Rzutnik zastrajkował przed naradą", story: "Za chwilę narada w 105, a prezentacja nie chce ruszyć. Ktoś musi zagadać Dyrektora, póki obraz nie wróci.", gossip: "Dyrektor właśnie wyszedł z kawą i mruczy coś o zepsutym rzutniku — idzie burza!", title: "ALARM (105): Rzutnik/PDF przed naradą Dyrektora (Tarcza)!", category: "bureaucracy", roomId: "f1_dyrektor", duration: 52, workTime: 8, minigame: "director_shield", penalty: { stress: 20, server: 0, audit: 0 }, reward: { stress: -14, server: 0, audit: 2, budget: 16 }, best: ["daniel", "maciek"] },
    { id: "t_dyr_rozmowa", who: "Gabinet Dyrektora", headline: "Wnioski i faktury do podpisu", story: "Dyrektor prosi o przegląd papierów z IT — jeden zły podpis i cały dział będzie się tłumaczyć.", gossip: "Sekretariat zbiera wnioski na stół Dyrektora, warto tam wpaść z głową na karku.", title: "Dyrektor (105): Stos wniosków i faktur (Papers, Please)", category: "bureaucracy", roomId: "f1_dyrektor", duration: 56, workTime: 8, minigame: "papers_3", penalty: { stress: 18, server: 0, audit: 3 }, reward: { stress: -12, server: 0, audit: 5, budget: 18 }, best: ["daniel"] },
    { id: "t_kadry_ad_new", who: "Biuro Kadr 106", headline: "Nowa osoba czeka na konto w AD", story: "W Kadrach siedzi nowy pracownik i patrzy na pusty ekran — Mirek powinien założyć mu konto (bez Tindera w tle!).", gossip: "Kadry szykują biurko dla nowej osoby — Mirek zaraz dostanie robotę w AD.", title: "Nowy pracownik w Kadrach (106) – konto w AD (Tinder w tle!)", category: "ad", roomId: "f1_kadry", duration: 58, workTime: 7, minigame: "tinder_ad", penalty: { stress: 8, server: 0, audit: 6 }, reward: { stress: -2, server: 0, audit: 5, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_kadry_platnik", who: "Biuro Kadr 106", headline: "Świeży laptop do postawienia", story: "Kurier zostawił nowy komputer, a pani z Kadr pyta z nadzieją, czy „za minutkę będzie już Word”.", gossip: "Widziałam kuriera z pudełkiem laptopa — chyba idzie prosto do Kadr!", title: "Nowy laptop z pendrive'a (autounattend.xml) w Kadrach (106)", category: "tech", roomId: "f1_kadry", duration: 58, workTime: 7, minigame: "usb_deploy", penalty: { stress: 10, server: 0, audit: 3 }, reward: { stress: -3, server: 0, audit: 3, budget: 12 }, best: ["maciek", "mirek"] },
    { id: "t_kadry_myszka", who: "Biuro Kadr 106", headline: "„Myszka zupełnie zwariowała!”", story: "Kursor skacze albo w ogóle stoi w miejscu — pewnie znów jakaś biurowa zagadka na 5 sekund.", gossip: "W Kadrach ktoś się śmieje z własnej myszki, idealna robota dla Maćka 2.", title: "„MYSZKA ZWARIOWAŁA!” w Kadrach (106)", category: "trivial", roomId: "f1_kadry", duration: 68, workTime: 4, minigame: "spot_absurd", penalty: { stress: 5, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_audyt_kri", who: "Audyt i IOD", headline: "Niezapowiedziana wizyta kontroli", story: "Z pokoju 107 rusza przegląd KRI i RODO — trzeba szybko przejrzeć dokumentację, zanim znajdą lukę.", gossip: "Psst! Pani z IOD właśnie wzięła czerwony długopis — szykuje się kontrola!", title: "Niezapowiedziana kontrola KRI/KSC i IOD (107)!", category: "bureaucracy", roomId: "f1_audyt", duration: 56, workTime: 9, minigame: "papers_3", penalty: { stress: 15, server: 0, audit: 18 }, reward: { stress: -4, server: 0, audit: 14, budget: 18 }, best: ["daniel", "mirek"] },

    // PIĘTRO 2 — Finanse, Zamówienia, Projekty
    { id: "t_fin_phishing", who: "Księgowa Ewa", headline: "Podejrzany plik w Księgowości", story: "W pokoju 201 ktoś kliknął „Faktura_PILNE.pdf.exe” — pora odciąć ryzyko, zanim narobi bałaganu.", gossip: "Księgowość z 201 ma dzisiaj dziwnie cicho... chyba kliknęły coś z maila.", title: "Księgowa (201) otworzyła Faktura_PILNE.pdf.exe!", category: "server", roomId: "f2_finanse", duration: 48, workTime: 8, minigame: "tinder_ad", penalty: { stress: 14, server: 18, audit: 12 }, reward: { stress: -3, server: 6, audit: 7, budget: 14 }, best: ["maciek", "mirek"] },
    { id: "t_fin_ad_lock", who: "Księgowa Ewa", headline: "Zablokowane konto przed przelewami", story: "Pięć minut do paczki przelewów, a system nie wpuszcza Ewy po serii błędnych haseł.", gossip: "Ewa z Finansów zaraz tu przyleci, bo znowu zablokowała sobie konto!", title: "Konto Księgowej (201) zablokowane przed przelewami!", category: "ad", roomId: "f2_finanse", duration: 52, workTime: 5, minigame: "tinder_ad", penalty: { stress: 12, server: 0, audit: 4 }, reward: { stress: -3, server: 0, audit: 5, budget: 10 }, best: ["mirek", "maciek"] },
    { id: "t_zam_pdf", who: "Przetargi 202", headline: "Szybkie stanowisko na przetarg", story: "W Zamówieniach szykują publikację na 14:55 i pilnie potrzebują gotowego komputera z pendrive'a.", gossip: "W 202 nerwowo odliczają minuty do przetargu — zaraz poproszą o laptopa.", title: "Przetarg (202): Nowe stanowisko z pendrive (autounattend.xml)", category: "tech", roomId: "f2_zamowienia", duration: 52, workTime: 7, minigame: "usb_deploy", penalty: { stress: 16, server: 0, audit: 5 }, reward: { stress: -5, server: 0, audit: 4, budget: 12 }, best: ["maciek", "daniel"] },
    { id: "t_zam_chrome", who: "Przetargi 202", headline: "„Komputer się spalił! Ratunku!”", story: "Na piętrze alarm jak przy pożarze, a w pokoju 202 po prostu trzeba wypatrzeć jedną drobną bzdurę.", gossip: "Z 202 było słychać głośne „ojej!”, pewnie kabel albo listwa pod biurkiem.", title: "„KOMPUTER SIĘ SPALIŁ! RATUNKU!” w Zamówieniach (202)", category: "trivial", roomId: "f2_zamowienia", duration: 64, workTime: 4, minigame: "spot_absurd", penalty: { stress: 5, server: 0, audit: 0 }, reward: { stress: -1, server: 0, audit: 0, budget: 6 }, best: ["maciek2", "maciek"] },
    { id: "t_proj_vpn", who: "Biuro Projektów", headline: "Portal unijny odrzuca VPN", story: "Zespół w 203 utknął przy wysyłaniu raportu — trzeba odblokować połączenie sieciowe.", gossip: "Biuro Projektów narzeka, że strona unijna znowu nie lubi naszego VPN-u.", title: "Biuro Projektów (203): Portal unijny odrzuca VPN", category: "tech", roomId: "f2_projekty", duration: 52, workTime: 7, minigame: "patchpanel", penalty: { stress: 10, server: 3, audit: 0 }, reward: { stress: -3, server: 2, audit: 2, budget: 10 }, best: ["maciek", "jacek"] },

    // PARTER (0) — Tylko Hol Tylny / Kancelaria przy drugich drzwiach wejściowych!
    { id: "t_kanc_toner", who: "Hol Tylny 004", headline: "Toner i karteczka pod myszką", story: "Przy tylnym wejściu skończył się toner, a przy okazji ktoś wpadł w pułapkę na biurowe psikusy.", gossip: "Z parteru dzwonili po toner do 004 — i coś im nie działa myszka.", title: "Wymiana tonera i „KARTKA W MYSZCE” w Holu Tylnym (004)", category: "trivial", roomId: "f0_kancelaria", duration: 54, workTime: 4, minigame: "spot_absurd", penalty: { stress: 8, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 7 }, best: ["maciek2", "maciek"] },
    { id: "t_kanc_skaner", who: "Hol Tylny 004", headline: "Skaner nie wysyła poczty", story: "Dokumenty przy drugich drzwiach utknęły w kolejce — trzeba zajrzeć do ustawień skanowania.", gossip: "Kancelaria na parterze znowu stoi nad skanerem, maile nie dochodzą.", title: "Skaner przy drugich drzwiach (004) nie wysyła na maila", category: "tech", roomId: "f0_kancelaria", duration: 52, workTime: 6, minigame: null, penalty: { stress: 10, server: 0, audit: 2 }, reward: { stress: -2, server: 0, audit: 2, budget: 8 }, best: ["maciek2", "maciek"] },

    // Dodatkowe zgłoszenia dla Maćka 2 (żeby świeżak stale miał robotę!)
    { id: "t_fin_kabel", who: "Księgowość 201", headline: "„Komputer padł!” (kwestia kabla)", story: "Ekran w 201 nagle zgasł — wygląda na to, że ktoś stopą zahaczył o przewód HDMI.", gossip: "W Księgowości znowu ciemny ekran — ktoś z drużyny może tam szybko zerknąć.", title: "Księgowość (201): „KOMPUTER PADŁ!” (wypięty kabel HDMI)", category: "trivial", roomId: "f2_finanse", duration: 50, workTime: 4, minigame: "spot_absurd", penalty: { stress: 9, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 8 }, best: ["maciek2"] },
    { id: "t_proj_skrot", who: "Biuro Projektów", headline: "„Zniknął cały Internet!”", story: "Panika w 203 — po bliższym przyjrzeniu się z pulpitu zniknęła tylko ikonka przeglądarki.", gossip: "W 203 szukają zaginionego Internetu. Chyba znowu ktoś skasował ikonkę.", title: "Projekty (203): „Zniknął Internet!” (usunięta ikona Chrome)", category: "trivial", roomId: "f2_projekty", duration: 50, workTime: 4, minigame: "spot_absurd", penalty: { stress: 8, server: 0, audit: 0 }, reward: { stress: -2, server: 0, audit: 0, budget: 8 }, best: ["maciek2"] },
    { id: "t_dyr_tusz", who: "Sekretariat 105", headline: "Toner przed drukiem dla Dyrektora", story: "Drukarka w sekretariacie błaga o nowy toner tuż przed ważnym wydrukiem na biurko szefa.", gossip: "W sekretariacie 105 skończył się toner — trzeba go szybko podrzucić!", title: "Sekretariat (105): Wymiana tonera przed wydrukiem dla Dyrektora!", category: "trivial", roomId: "f1_dyrektor", duration: 48, workTime: 4, minigame: "spot_absurd", penalty: { stress: 13, server: 0, audit: 0 }, reward: { stress: -5, server: 0, audit: 0, budget: 10 }, best: ["maciek2", "maciek"] }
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
