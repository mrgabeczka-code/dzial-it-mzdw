// ============================================================================
// DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition) — Kampania Fabularna (5 Aktów)
// Spójna historia: „Tajemnica Przetargu DW 634 i Faktury Widmo”
// Zero losowego nawalania zadaniami — 14 scen głównych + 3 wątki poboczne + 4 zakończenia!
// ============================================================================

window.MZDW_STORY = {
  TITLE: "Operacja Piątek: Tajemnica DW 634",

  CLUES: {
    clue_map_note: {
      id: "clue_map_note",
      icon: "🗺️",
      title: "Dopisek na mapie DW 634",
      desc: "Na odwrocie zaciętej mapy w 502 ktoś zapisał ołówkiem: „sprawdź fakturę ZUS przed 14:55”."
    },
    clue_audit: {
      id: "clue_audit",
      icon: "📋",
      title: "Cynk Kingi o kontroli",
      desc: "Audytor IOD przyjechał z gotową listą pytań o logowania z Rejonu Ciechanów."
    },
    clue_usb: {
      id: "clue_usb",
      icon: "💾",
      title: "Podejrzany pendrive z Kadr",
      desc: "Kadrowa Zofia odłożyła nieznany pendrive z kurierskiej koperty — w środku jest dropper „Faktura_ZUS_2026.pdf.exe”."
    },
    clue_ewa_confess: {
      id: "clue_ewa_confess",
      icon: "✉️",
      title: "Zeznanie Księgowej Ewy",
      desc: "Ewa potwierdza: link z fałszywą fakturą przyszedł niby z Rejonu Ciechanów o 07:12."
    },
    clue_ciechanow: {
      id: "clue_ciechanow",
      icon: "📞",
      title: "Log z Rejonu Ciechanów",
      desc: "W Rejonie nikt nic nie wysyłał — ktoś podszył się pod ich tunel VPN podczas restartu."
    }
  },

  ACTS: [
    {
      num: 1,
      id: "act1",
      title: "Kawa i zacięta mapa",
      timeStart: 7 * 60 + 30,
      timeEnd: 9 * 60 + 0,
      summary: "Spokojny poranek szybko pęka — Kinga ma niepokojące wieści, a w 502 utknęła jedyna mapa DW 634."
    },
    {
      num: 2,
      id: "act2",
      title: "Przelewy i ślad w Palarni",
      timeStart: 9 * 60 + 0,
      timeEnd: 11 * 60 + 0,
      summary: "Trzeba ściągnąć Mirka spod wiaty, sprawdzić tajemniczą paczkę w Kadrach i wysłuchać Księgowej Ewy."
    },
    {
      num: 3,
      id: "act3",
      title: "Duch w Serwerowni",
      timeStart: 11 * 60 + 0,
      timeEnd: 12 * 60 + 30,
      summary: "Trop z Rejonu Ciechanów prowadzi prosto do klastra Proxmox i switcha MikroTik na 5. piętrze."
    },
    {
      num: 4,
      id: "act4",
      title: "Czerwona teczka i przetarg",
      timeStart: 12 * 60 + 30,
      timeEnd: 14 * 60 + 15,
      summary: "Audytor IOD wchodzi z kontrolą dokładnie wtedy, gdy Pan Tomek szykuje publikację przetargu na 14:55."
    },
    {
      num: 5,
      id: "act5",
      title: "Finał: Narada i sztafeta",
      timeStart: 14 * 60 + 15,
      timeEnd: 15 * 60 + 30,
      summary: "Ostatnia prosta przed 15:30 — cała piątka IT staje razem przeciwko infekcji i stresowi Dyrektora."
    }
  ],

  QUESTS: [
    // ==================== AKT I ====================
    {
      id: "q1_briefing",
      act: 1,
      type: "main",
      order: 1,
      roomId: "f5_baza",
      npcName: "Daniel",
      allowSend: false,
      locationHint: "5. piętro • pokój 501 (Baza IT)",
      recommended: ["maciek", "daniel"],
      headline: "Poranna odprawa w Bazie IT",
      summary: "Usiądź na chwilę z Danielem w pokoju 501 i ustalcie, jak ekipa wchodzi w dzisiejszy dzień.",
      actionLabel: "Porozmawiaj z Danielem",
      kind: "dialogue",
      dialogueId: "dlg_q1_briefing",
      next: ["q1_kinga"]
    },
    {
      id: "q1_kinga",
      act: 1,
      type: "main",
      order: 2,
      roomId: "f1_recepcja_kinga",
      npcName: "Kinga",
      allowSend: false,
      locationHint: "1. piętro • otwarta recepcja 104 przy windzie",
      recommended: ["maciek2", "maciek", "daniel"],
      headline: "Zejdź do Kingi po pierwsze wieści",
      summary: "W recepcji 104 od rana coś wisi w powietrzu — Kinga wie pierwsza, kto wszedł do Centrali.",
      actionLabel: "Zagadaj do Kingi",
      kind: "dialogue",
      dialogueId: "dlg_q1_kinga",
      next: ["q1_canon"]
    },
    {
      id: "q1_canon",
      act: 1,
      type: "main",
      order: 3,
      roomId: "f5_ploter",
      npcName: "Geodeta Piotr",
      allowSend: false,
      locationHint: "5. piętro • pokój 502 (obok Bazy IT)",
      recommended: ["maciek", "maciek2"],
      headline: "Uratuj mapę DW 634 w ploterze",
      summary: "Piotr z 502 błaga o pomoc: Canon TX-3100 wciągnął jedyny wydruk obwodnicy przed komisją.",
      actionLabel: "Wyciągnij mapę (Canon)",
      kind: "minigame",
      minigame: "canon_drag",
      introDialogueId: "dlg_q1_canon_intro",
      outroDialogueId: "dlg_q1_canon_outro",
      next: ["q2_mirek"],
      advanceTime: 9 * 60 + 5,
      reward: { budget: 20, stress: -5, audit: 3 }
    },

    // ==================== AKT II ====================
    {
      id: "q2_mirek",
      act: 2,
      type: "main",
      order: 1,
      roomId: "f0_palarnia",
      npcName: "Mirek",
      allowSend: false,
      locationHint: "Parter • wyjdź przed budynek (lub przełącz [2] Mirek)",
      recommended: ["mirek", "maciek", "daniel"],
      headline: "Ściągnij Mirka spod wiaty",
      summary: "Mirek wyszedł do palarni przed budynkiem, a za chwilę trzeba będzie grzebać w Active Directory.",
      actionLabel: "Porozmawiaj z Mirkiem",
      kind: "dialogue",
      dialogueId: "dlg_q2_mirek",
      next: ["q2_kadry"]
    },
    {
      id: "q2_kadry",
      act: 2,
      type: "main",
      order: 2,
      roomId: "f1_kadry",
      npcName: "Kadrowa Zofia",
      allowSend: false,
      locationHint: "1. piętro • pokój 106 (lewe skrzydło)",
      recommended: ["maciek", "mirek"],
      headline: "Nowy laptop i dziwna paczka w 106",
      summary: "Kadrowa Zofia czeka na instalację z pendrive'a — i ma dla nas niepokojące znalezisko od kuriera.",
      actionLabel: "Postaw laptop (USB)",
      kind: "minigame",
      minigame: "usb_deploy",
      introDialogueId: "dlg_q2_kadry_intro",
      outroDialogueId: "dlg_q2_kadry_outro",
      next: ["q2_finanse"],
      reward: { budget: 18, audit: 4 }
    },
    {
      id: "q2_finanse",
      act: 2,
      type: "main",
      order: 3,
      roomId: "f2_finanse",
      npcName: "Księgowa Ewa",
      allowSend: false,
      locationHint: "2. piętro • pokój 201 (lewe skrzydło)",
      recommended: ["mirek", "maciek"],
      headline: "Konto Ewy zablokowane przed przelewami",
      summary: "W pokoju 201 panika — po odblokowaniu konta w AD trzeba zapytać Ewę o dziwny mail z rana.",
      actionLabel: "Odblokuj konto (AD)",
      kind: "minigame",
      minigame: "tinder_ad",
      introDialogueId: "dlg_q2_finanse_intro",
      outroDialogueId: "dlg_q2_finanse_outro",
      next: ["q3_phone"],
      advanceTime: 11 * 60 + 0,
      reward: { budget: 20, stress: -4, audit: 4 }
    },

    // ==================== AKT III ====================
    {
      id: "q3_phone",
      act: 3,
      type: "main",
      order: 1,
      roomId: "f5_baza",
      npcName: "Rejon Ciechanów",
      allowSend: false,
      locationHint: "5. piętro • pokój 501 (Baza IT)",
      recommended: ["maciek", "daniel"],
      headline: "Oddzwoń do Rejonu Ciechanów",
      summary: "Czy to faktycznie z Rejonu poszła „Faktura_ZUS_2026.pdf.exe”? Przeprowadź szybki wywiad przez telefon.",
      actionLabel: "Odbierz telefon (501)",
      kind: "minigame",
      minigame: "phone_interview",
      introDialogueId: "dlg_q3_phone_intro",
      outroDialogueId: "dlg_q3_phone_outro",
      next: ["q3_proxmox"],
      reward: { budget: 18, audit: 5 }
    },
    {
      id: "q3_proxmox",
      act: 3,
      type: "main",
      order: 2,
      roomId: "f5_serwerownia",
      npcName: "Jacek",
      allowSend: false,
      locationHint: "5. piętro • Serwerownia 520 (lub [3] Jacek)",
      recommended: ["jacek", "maciek"],
      headline: "Rozładuj przegrzany Node 1 w 520",
      summary: "Po skanie sieci wirtualizator Proxmox VE wyje pod sufit — trzeba bezpiecznie przenieść maszyny i zrobić backup.",
      actionLabel: "Migracja Proxmox (520)",
      kind: "minigame",
      minigame: "proxmox_drag",
      introDialogueId: "dlg_q3_proxmox_intro",
      outroDialogueId: "dlg_q3_proxmox_outro",
      next: ["q3_ups_choice"],
      reward: { budget: 22, server: 15, audit: 5 }
    },
    {
      id: "q3_ups_choice",
      act: 3,
      type: "main",
      order: 3,
      roomId: "f5_serwerownia",
      npcName: "Jacek",
      allowSend: false,
      locationHint: "5. piętro • Serwerownia 520 (lub [3] Jacek)",
      recommended: ["jacek", "maciek"],
      headline: "Zasilanie vs izolacja VLAN-u",
      summary: "UPS APC zaczyna piszczeć dokładnie wtedy, gdy mikrofalówka kończy grzanie, a na MikroTiku miga pętla.",
      actionLabel: "Wybierz priorytet",
      kind: "dialogue",
      dialogueId: "dlg_q3_choice",
      next: ["q4_prawne"],
      advanceTime: 12 * 60 + 30
    },

    // ==================== AKT IV ====================
    {
      id: "q4_prawne",
      act: 4,
      type: "main",
      order: 1,
      roomId: "f5_drogi_prawne",
      npcName: "Prawnik Beata",
      allowSend: false,
      locationHint: "5. piętro • pokój 503 (prawe skrzydło)",
      recommended: ["daniel", "mirek"],
      headline: "Przygotuj teczki u Prawnik Beaty (503)",
      summary: "Przed wizytą IOD trzeba bezbłędnie przepatrzeć 3 pisma i faktury — jedna zła pieczątka zrobi burzę.",
      actionLabel: "Przejrzyj dokumenty",
      kind: "minigame",
      minigame: "papers_3",
      introDialogueId: "dlg_q4_prawne_intro",
      outroDialogueId: "dlg_q4_prawne_outro",
      next: ["q4_audyt"],
      reward: { budget: 24, audit: 8 }
    },
    {
      id: "q4_audyt",
      act: 4,
      type: "main",
      order: 2,
      roomId: "f1_audyt",
      npcName: "Audytor IOD",
      allowSend: false,
      locationHint: "1. piętro • pokój 107 (prawe skrzydło)",
      recommended: ["daniel", "mirek"],
      headline: "Przesłuchanie w pokoju Audytu (107)",
      summary: "Audytor IOD ma czerwoną teczkę i konkretne pytania. Od Twoich wcześniejszych tropów zależy przebieg kontroli.",
      actionLabel: "Wejdź do 107",
      kind: "dialogue",
      dialogueId: "dlg_q4_audyt",
      next: ["q4_przetarg"]
    },
    {
      id: "q4_przetarg",
      act: 4,
      type: "main",
      order: 3,
      roomId: "f2_zamowienia",
      npcName: "Pan Tomek",
      allowSend: false,
      locationHint: "2. piętro • pokój 202 (prawe skrzydło)",
      recommended: ["maciek2", "maciek"],
      headline: "Uratuj stanowisko przed 14:55 (202)",
      summary: "Pan Tomek krzyczy, że „komputer się spalił” na chwilę przed wrzuceniem przetargu DW 634!",
      actionLabel: "Znajdź bzdurę (202)",
      kind: "minigame",
      minigame: "spot_absurd",
      introDialogueId: "dlg_q4_przetarg_intro",
      outroDialogueId: "dlg_q4_przetarg_outro",
      next: ["q5_crisis"],
      advanceTime: 14 * 60 + 20,
      reward: { budget: 18, stress: -6 }
    },

    // ==================== AKT V ====================
    {
      id: "q5_crisis",
      act: 5,
      type: "main",
      order: 1,
      roomId: "f2_finanse",
      npcName: "Cała ekipa IT",
      allowSend: false,
      locationHint: "2. piętro • pokój 201 (Wydział Finansowy)",
      recommended: ["maciek", "mirek", "daniel"],
      headline: "Finałowa sztafeta: Faktura Widmo",
      summary: "Infekcja budzi się po raz ostatni! Maciek odcina VLAN 20, Mirek blokuje konto, Daniel podbija raport IOD.",
      actionLabel: "Uruchom sztafetę ekipy",
      kind: "minigame",
      minigame: "crisis_ransomware",
      introDialogueId: "dlg_q5_crisis_intro",
      outroDialogueId: "dlg_q5_crisis_outro",
      next: ["q5_director"],
      advanceTime: 14 * 60 + 58,
      reward: { budget: 35, server: 15, audit: 10, stress: -8 }
    },
    {
      id: "q5_director",
      act: 5,
      type: "main",
      order: 2,
      roomId: "f1_dyrektor",
      npcName: "Dyrektor",
      allowSend: false,
      locationHint: "1. piętro • Gabinet Dyrektora 105",
      recommended: ["daniel", "maciek"],
      headline: "Ostatnia narada w Gabinecie Dyrektora (105)",
      summary: "Rzutnik przed Zarządem Województwa gaśnie! Zagadaj Dyrektora podczas naprawy i wybierz finał całej historii.",
      actionLabel: "Wejdź do Dyrektora",
      kind: "minigame",
      minigame: "director_shield",
      introDialogueId: "dlg_q5_director_intro",
      outroDialogueId: "dlg_q5_finale_choice",
      next: [],
      reward: { budget: 30, stress: -10 }
    },

    // ==================== WĄTKI POBOCZNE (Zero presji!) ====================
    {
      id: "side_kancelaria",
      act: 1,
      type: "side",
      order: 1,
      roomId: "f0_recepcja",
      npcName: "Ochrona",
      allowSend: true,
      locationHint: "Parter • Hol Główny 001 (możesz wysłać Maćka 2)",
      recommended: ["maciek2", "maciek"],
      headline: "Klucze i dziwny kurier w Holu (001)",
      summary: "Opcjonalnie: sprawdź z Ochroną za ladą w Holu Głównym, kto zostawił podejrzaną kopertę przy drzwiach.",
      actionLabel: "Porozmawiaj z Ochroną",
      kind: "dialogue",
      dialogueId: "dlg_side_kancelaria",
      next: []
    },
    {
      id: "side_ola",
      act: 2,
      type: "side",
      order: 2,
      roomId: "f2_projekty",
      npcName: "Koord. Ola",
      allowSend: true,
      locationHint: "2. piętro • pokój 203 (możesz wysłać kogoś)",
      recommended: ["maciek", "daniel", "maciek2"],
      headline: "Plotka z Biura Projektów (203)",
      summary: "Opcjonalnie: Ola z 203 coś wie o budżecie na nowy switch i problemach z portalem unijnym.",
      actionLabel: "Wpadnij do Oli (203)",
      kind: "dialogue",
      dialogueId: "dlg_side_ola",
      next: []
    },
    {
      id: "side_kawa_jacek",
      act: 3,
      type: "side",
      order: 3,
      roomId: "f5_baza",
      npcName: "Jacek",
      allowSend: true,
      locationHint: "5. piętro • pokój 501 (Baza IT)",
      recommended: ["jacek", "maciek", "maciek2"],
      headline: "Chwila na kawę i pudełko Jacka",
      summary: "Opcjonalnie: przed wielką kontrolą ekipa może chwilę złapać oddech przy ekspresie w 501.",
      actionLabel: "Przerwa z ekipą",
      kind: "dialogue",
      dialogueId: "dlg_side_kawa",
      next: []
    }
  ],

  DIALOGUES: {
    dlg_q1_briefing: {
      speaker: "Daniel",
      unit: "Kierownik IT • Pokój 501",
      color: "#f59e0b",
      avatarHero: "daniel",
      lines: [
        "Dobrze, że jesteście. Dzisiaj nie bawimy się w gaszenie stu bzdur — czuję, że szykuje się grubszy dzień.",
        "Kinga pisała rano, że na recepcji jest jakoś nieswojo, a Geodeta Piotr już dwa razy biegł obok drzwi 501 z czerwoną twarzą.",
        "Jak zaczynamy?"
      ],
      choices: [
        {
          label: "„Ruszamy od razu — pełna mobilizacja”",
          tone: "Konkret",
          reply: "Lubię to podejście! Lecimy prosto do Kingi w 104, a potem ratujemy Piotra w 502.",
          effects: { stress: -4, energyAll: 10 },
          flag: "style_bold"
        },
        {
          label: "„Najpierw łyk kawy i spokój w zespole”",
          tone: "Spokój",
          reply: "Racja, na panice jeszcze nikt serwera nie uratował. +10 pkt na drobne wydatki, głowa zimna!",
          effects: { stress: -8, budget: 10 },
          flag: "style_calm"
        },
        {
          label: "„Niech Maciek 2 najpierw wybada teren”",
          tone: "Humor",
          reply: "Haha, świeżak chętnie się wykaże! Kinga zawsze chętniej gada właśnie z nim.",
          effects: { budget: 12, audit: 2 },
          flag: "rookie_lead"
        }
      ]
    },

    dlg_q1_kinga: {
      speaker: "Kinga",
      unit: "Biuro Organizacji — Recepcja 104",
      color: "#ec4899",
      lines: [
        "Hej! Cicho mówię, bo drzwi do Dyrektora są kawałek dalej...",
        "O 07:10 wszedł ten nowy Audytor IOD z taką grubą czerwoną teczką, że aż mi kawa ostygła. Pytał o jakieś nocne logowania z Rejonu Ciechanów!",
        "A pięć minut później wpadł kurier bez podpisu z kopertą do Kadr. Jak o to zapytacie Zofię w 106, może się przydać."
      ],
      choices: [
        {
          label: "„Zapisuję — sprawdźmy najpierw ploter u Piotra, potem Kadry”",
          tone: "Trop 🔍",
          reply: "Mądre! Piotr w 502 zaraz rozłoży ten Canon na śrubki, lepiej tam wpadnijcie.",
          effects: { audit: 6, stress: -3 },
          clue: "clue_audit",
          flag: "got_kinga_tip"
        },
        {
          label: "„Dzięki Kinga! Jakby coś, przywieziemy Ci dobrą kawę”",
          tone: "Dyplomacja",
          reply: "Oj, to ja będę miała oczy dookoła głowy! Daję Wam znać od razu, jak Dyrektor wyjdzie z 105.",
          effects: { stress: -7, budget: 8 },
          clue: "clue_audit",
          flag: "kinga_ally"
        }
      ]
    },

    dlg_q1_canon_intro: {
      speaker: "Geodeta Piotr",
      unit: "Wydział Dokumentacji • Pokój 502",
      color: "#0284c7",
      lines: [
        "Chłopaki, dramat! Ten Canon TX-3100 wciągnął ostatni wydruk DW 634 w harmonijkę!",
        "Komisja chce ją za chwilę na stół. Wyciągnijcie ją powoli, żeby nie podrzeć — błagam!"
      ],
      choices: [
        { label: "Otwieram ploter — działamy delikatnie", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q1_canon_outro: {
      speaker: "Geodeta Piotr",
      unit: "Wydział Dokumentacji • Pokój 502",
      color: "#0284c7",
      lines: [
        "Uff, ani jednej rysy! Jesteście najlepsi... Chwileczkę, co to za dopisek ołówkiem na odwrocie?",
        "„Sprawdź fakturę ZUS przed 14:55”. Dziwne, ja tego na pewno nie pisałem! Ktoś grzebał przy mapie z samego rana..."
      ],
      choices: [
        {
          label: "Schowaj wskazówkę i leć po Mirka do Palarni",
          tone: "Trop 🔍",
          clue: "clue_map_note",
          flag: "found_map_note",
          effects: { audit: 4 }
        }
      ]
    },

    dlg_q2_mirek: {
      speaker: "Mirek",
      unit: "Król AD • Palarnia przed budynkiem",
      color: "#a855f7",
      avatarHero: "mirek",
      lines: [
        "Spokojnie, przecież się nie pali... no dobra, tylko mój papieros. Co znowu w tym urzędzie?",
        "Księgowość? Kadry? Jak zawsze wszyscy przypominają sobie o hasłach równo przed przelewami."
      ],
      choices: [
        {
          label: "„Księgowa Ewa przyniosła sernik do 501”",
          tone: "Sernik 🍰",
          reply: "Czekaj — domowy?! Dobra, rzucam to od razu i lecę! Dla takiego sernika to ja nawet kontroler domeny postawię od zera!",
          effects: { stress: -6, energyAll: 15, audit: 3 },
          flag: "mirek_cheesecake"
        },
        {
          label: "„Dokończ spokojnie, ale potem ogarniasz AD na 100%”",
          tone: "Zaufanie",
          reply: "Szacun za ludzkie podejście. Wypuszczam ostatni dymek i za minutę siedzę przy klawiaturze!",
          effects: { stress: -3, budget: 10 },
          flag: "mirek_trusted"
        },
        {
          label: "„Gaś i wracaj — mamy podejrzaną sprawę z fakturą ZUS”",
          tone: "Powaga",
          reply: "Oho, jeśli to już nie jest tylko reset hasła, to faktycznie lepiej ruszajmy. Idę na górę!",
          effects: { audit: 5, stress: 2 },
          flag: "mirek_alerted"
        }
      ]
    },

    dlg_q2_kadry_intro: {
      speaker: "Kadrowa Zofia",
      unit: "Biuro Organizacji • Pokój 106",
      color: "#9333ea",
      lines: [
        "Dzień dobry! Nowy pracownik już siedzi, a kurier zostawił rano nieopisany pendrive w kopercie z logo „ZUS”.",
        "Na szczęście nie włożyłam go do komputera. Najpierw postawcie proszę czysty system z Waszego USB!"
      ],
      choices: [
        { label: "Odpalam nasz sprawdzony pendrive (F12)", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q2_kadry_outro: {
      speaker: "Kadrowa Zofia",
      unit: "Biuro Organizacji • Pokój 106",
      color: "#9333ea",
      lines: [
        "Łał, jak szybko! A ten dziwny pendrive od kuriera — co z nim robimy?"
      ],
      choices: [
        {
          label: "„Zabezpieczamy jako dowód dla Audytora IOD”",
          tone: "Trop 🔍",
          reply: "Bardzo mądrze. Zapiszę godzinę przyjścia kuriera i przekażę Ci w kopercie dowodowej.",
          clue: "clue_usb",
          flag: "usb_secured",
          effects: { audit: 10, stress: -2 }
        },
        {
          label: "„Wyrzućmy go i nie róbmy zamieszania przed audytem”",
          tone: "Ryzyko",
          reply: "Hmm... jak uważasz, ale gdyby co, to ja nic nie wiem!",
          flag: "usb_ignored",
          effects: { budget: 15, audit: -6 }
        }
      ]
    },

    dlg_q2_finanse_intro: {
      speaker: "Księgowa Ewa",
      unit: "Wydział Finansowy • Pokój 201",
      color: "#be185d",
      lines: [
        "Jezu, dobrze że jesteście! Za 5 minut paczka przelewów, a moje konto jest zablokowane!",
        "Odblokujcie mnie w AD, a potem muszę Wam się do czegoś przyznać..."
      ],
      choices: [
        { label: "Odblokowujemy konto Ewy w AD", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q2_finanse_outro: {
      speaker: "Księgowa Ewa",
      unit: "Wydział Finansowy • Pokój 201",
      color: "#be185d",
      lines: [
        "Dziękuję... i przepraszam. O 07:12 przyszedł mail z Rejonu Ciechanów z plikiem „Faktura_ZUS_2026.pdf.exe”.",
        "Kliknęłam przez przypadek, mignęło czarne okienko i potem wszystko się wylogowało. Błagam, nie mówcie od razu Dyrektorowi!"
      ],
      choices: [
        {
          label: "„Spokojnie Ewa, liczy się szybka reakcja — dzięki za szczerość”",
          tone: "Trop 🔍",
          reply: "Kamień z serca! Przesyłam Wam nagłówki maila, może namierzycie skąd to przyszło.",
          clue: "clue_ewa_confess",
          flag: "honest_ewa",
          effects: { stress: -4, audit: 6 }
        },
        {
          label: "„Trzeba będzie to ująć oficjalnie w raporcie IOD”",
          tone: "Procedura",
          reply: "Rozumiem... macie rację, lepiej nic nie ukrywać przed kontrolą.",
          clue: "clue_ewa_confess",
          flag: "formal_ewa",
          effects: { audit: 10, stress: 3 }
        }
      ]
    },

    dlg_q3_phone_intro: {
      speaker: "Telefon z Rejonu Ciechanów",
      unit: "Linia alarmowa • Pokój 501",
      color: "#38bdf8",
      lines: [
        "Dryń, dryń! „Panie Maćku, nic nie działa, wszystko zniknęło!”",
        "Sprawdźcie, czy ktoś w Ciechanowie w ogóle wysyłał dzisiaj jakieś faktury do Centrali."
      ],
      choices: [
        { label: "Odbieram słuchawkę i robię wywiad", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q3_phone_outro: {
      speaker: "Maciek",
      unit: "Full-Stack Ratownik • Pokój 501",
      color: "#3b82f6",
      avatarHero: "maciek",
      lines: [
        "Jasna sprawa — w Ciechanowie od rana listwa pod biurkiem była wyłączona, nikt nie siedział przy komputerze!",
        "Czyli ktoś podszył się pod ich konto podczas błędu na tunelu VPN. Jacek, sprawdź klaster w 520!"
      ],
      choices: [
        {
          label: "Zapisz trop i ruszaj do Serwerowni 520",
          tone: "Trop 🔍",
          clue: "clue_ciechanow",
          flag: "vpn_spoof_known",
          effects: { server: 4, audit: 5 }
        }
      ]
    },

    dlg_q3_proxmox_intro: {
      speaker: "Jacek",
      unit: "Architekt Proxmox • Serwerownia 520",
      color: "#10b981",
      avatarHero: "jacek",
      lines: [
        "Dobrze, że jesteś! Przez ten ruch z maila Node 1 złapał skok obciążenia i zaczyna się pocić.",
        "Przerzućmy kluczowe maszyny na spokojniejsze węzły i odpalmy backup PBS — inaczej stracimy logi!"
      ],
      choices: [
        { label: "Otwieram panel klastra Proxmox VE", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q3_proxmox_outro: {
      speaker: "Jacek",
      unit: "Architekt Proxmox • Serwerownia 520",
      color: "#10b981",
      avatarHero: "jacek",
      lines: [
        "Ufff, logi bezpiecznie zarchiwizowane w PBS! Temperatura spada."
      ],
      choices: [
        { label: "Świetna robota, sprawdźmy jeszcze zasilanie i VLAN", tone: "Dalej", effects: { stress: -4 } }
      ]
    },

    dlg_q3_choice: {
      speaker: "Jacek",
      unit: "Serwerownia 520",
      color: "#10b981",
      avatarHero: "jacek",
      lines: [
        "Kurczę, wszystko naraz! Na korytarzu pika mikrofalówka z moim kurczakiem, a na switchu MikroTik mruga pętla na VLAN-ie 20.",
        "Co robimy pierwsze?"
      ],
      choices: [
        {
          label: "Najpierw przełącz VLAN 20 na MikroTiku (bezpieczna sieć)",
          tone: "Sieć ⚡",
          startMinigameType: "patchpanel",
          flag: "vlan_clean",
          reward: { server: 12, audit: 6, budget: 18 }
        },
        {
          label: "Uratuj UPS APC i kurczaka z ryżem Jacka (+Energia ekipy)",
          tone: "Zespół 🍱",
          startMinigameType: "microwave_ups",
          flag: "chicken_saved",
          reward: { server: 10, energyAll: 100, stress: -6, budget: 18 }
        }
      ]
    },

    dlg_q4_prawne_intro: {
      speaker: "Prawnik Beata",
      unit: "Biuro Prawne • Pokój 503",
      color: "#475569",
      lines: [
        "Mamy dosłownie moment przed wejściem Audytora IOD do pokoju 107.",
        "Przejrzyjcie te 3 dokumenty — brak podpisu albo błędna data i mamy gotową karę na audycie!"
      ],
      choices: [
        { label: "Siadam do pieczątek (Papers, Please)", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q4_prawne_outro: {
      speaker: "Prawnik Beata",
      unit: "Biuro Prawne • Pokój 503",
      color: "#475569",
      lines: [
        "Dokumentacja błyszczy jak nowa. Możecie spokojnie wejść do Audytora IOD w pokoju 107!"
      ],
      choices: [
        { label: "Idziemy na spotkanie do 107", tone: "Dalej", effects: { audit: 6 } }
      ]
    },

    dlg_q4_audyt: {
      speaker: "Audytor IOD",
      unit: "Biuro Kontroli i Audytu • Pokój 107",
      color: "#334155",
      lines: [
        "Proszę usiąść. Z logów wynika, że dziś rano otwarto podejrzany załącznik i doszło do próby wejścia przez VPN.",
        "Czy dział IT ma pełny obraz sytuacji — czy próbujecie zamiatać sprawę pod dywan?"
      ],
      choices: [
        {
          label: "„Pokazujemy wszystko: zabezpieczony pendrive, mapę i logi z PBS”",
          tone: "Pełna jawność",
          reply: "Imponujące. Taka przejrzystość to rzadkość — dostajecie zieloną notę w raporcie KRI/KSC!",
          requireClue: "clue_usb",
          effects: { audit: 18, stress: -14, budget: 25 },
          flag: "audit_aced"
        },
        {
          label: "„Szczera relacja z Ciechanowa i Ewy — zagrożenie jest izolowane”",
          tone: "Szczerość",
          reply: "Doceniam uczciwość i szybką reakcję. Odnotowuję sprawę jako poprawnie obsłużony incydent.",
          effects: { audit: 10, stress: -6, budget: 15 },
          flag: "audit_passed"
        },
        {
          label: "„To tylko rutynowy test i drobna aktualizacja z centrali”",
          tone: "Blef",
          reply: "Hmm, na moje oko pachnie to niedopowiedzeniem... będę się bacznie przyglądał reszcie dnia.",
          effects: { audit: -10, stress: 10 },
          flag: "audit_bluff"
        }
      ]
    },

    dlg_q4_przetarg_intro: {
      speaker: "Pan Tomek",
      unit: "Zamówienia Publiczne • Pokój 202",
      color: "#6366f1",
      lines: [
        "Ratujcie!! Za chwilę wrzucamy przetarg DW 634, a mój komputer się spalił! Czarno na ekranie!",
        "Sprawdźcie, co się naprawdę stało pod biurkiem — bo zawału dostanę!"
      ],
      choices: [
        { label: "Oglądam biurko Pana Tomka", tone: "Akcja ⚡", startMinigame: true }
      ]
    },

    dlg_q4_przetarg_outro: {
      speaker: "Pan Tomek",
      unit: "Zamówienia Publiczne • Pokój 202",
      color: "#6366f1",
      lines: [
        "Aha... dobra, nie śmiejcie się głośno. Przetarg DW 634 właśnie poszedł w terminie! Dzięki ekipie!"
      ],
      choices: [
        { label: "Teraz uwaga — w Księgowości coś znowu zapikało!", tone: "Dalej", effects: { stress: -6 } }
      ]
    },

    dlg_q5_crisis_intro: {
      speaker: "Daniel",
      unit: "Alarm w całej Centrali",
      color: "#ef4444",
      avatarHero: "daniel",
      lines: [
        "To ostatni zryw tej „Faktury_ZUS_2026.pdf.exe”! Ekipa, robimy zgraną sztafetę — raz a dobrze:",
        "Maciek odcina VLAN 20 → Mirek blokuje konto → ja wbijam pieczątkę na raporcie IOD!"
      ],
      choices: [
        { label: "Odpalamy sztafetę całej ekipy!", tone: "Finał ⚡", startMinigame: true }
      ]
    },

    dlg_q5_crisis_outro: {
      speaker: "Maciek",
      unit: "Full-Stack Ratownik",
      color: "#3b82f6",
      avatarHero: "maciek",
      lines: [
        "Czysto! Sieć uratowana, wszystkie backupy nienaruszone, zero strat w danych!",
        "Została tylko jedna rzecz: za minutę w 105 zaczyna się narada Dyrektora."
      ],
      choices: [
        { label: "Idziemy do Gabinetu Dyrektora (105)", tone: "Finał", effects: { server: 10 } }
      ]
    },

    dlg_q5_director_intro: {
      speaker: "Dyrektor",
      unit: "Gabinet Dyrektora • Pokój 105",
      color: "#1e293b",
      lines: [
        "Zarząd Województwa jest już na łączach, a rzutnik znowu robi ze mnie żart! Naprawcie to, zanim wyjdę z siebie!"
      ],
      choices: [
        { label: "Wchodzę z tarczą dyplomatyczną Daniela", tone: "Finał ⚡", startMinigame: true }
      ]
    },

    dlg_q5_finale_choice: {
      speaker: "Dyrektor",
      unit: "Gabinet Dyrektora • 15:25",
      color: "#1e293b",
      lines: [
        "Uff... prezentacja przeszła bez jednego zacięcia, przetarg DW 634 opublikowany. Dobrze, zanim wszyscy pójdziecie do domu o 15:30...",
        "Jak podsumowujecie ten szalony dzień w notatce dla mnie?"
      ],
      choices: [
        {
          label: "„Pełny raport: incydent opanowany dzięki całej piątce IT”",
          tone: "Zespół 🏆",
          ending: "legends"
        },
        {
          label: "„Bierzemy sprawę na siebie i prosimy nie karać Pani Ewy”",
          tone: "Klasa ❤️",
          ending: "diplomats"
        },
        {
          label: "„To była globalna aktualizacja z centrali — już wszystko hula”",
          tone: "Korpo 😎",
          ending: "corpo"
        },
        {
          label: "„Pełny dowód: pendrive z Kadr, mapa DW 634 i logi z Ciechanowa”",
          tone: "Sekret S+ 🌟",
          requireSecret: true,
          ending: "secret"
        }
      ]
    },

    // ==================== WĄTKI POBOCZNE ====================
    dlg_side_kancelaria: {
      speaker: "Ochrona",
      unit: "Hol Główny • Stanowisko Ochrony (001)",
      color: "#f59e0b",
      lines: [
        "Czołem IT! Rano przy drugich drzwiach kręcił się kurier bez plakietki. Rzucił kopertę i zwiał na parking.",
        "Dobrze, że na drzwiach działa nasza karta dostępu — dalej niż na 1. piętro nie wszedł."
      ],
      choices: [
        {
          label: "„Dzięki! Zanotuj proszę godzinę na liście wejść”",
          tone: "Współpraca",
          reply: "Już zapisane! Jak coś jeszcze wypatrzę, dzwonię do 501.",
          effects: { audit: 6, budget: 12 },
          flag: "guard_log"
        }
      ]
    },

    dlg_side_ola: {
      speaker: "Koord. Ola",
      unit: "Biuro Finansowania Projektów • Pokój 203",
      color: "#0891b2",
      lines: [
        "Hej! Zauważyliście, że portal unijny zaczął się dzisiaj mulić? Ale mam dobrą wiadomość:",
        "Zostało trochę wolnych środków z projektu na bezpieczną infrastrukturę — mogę podbić wniosek Daniela na nowy switch MikroTik!"
      ],
      choices: [
        {
          label: "„Bierzemy w ciemno — dzięki Ola!”",
          tone: "Budżet 💼",
          reply: "Już wpisuję pozycję do załącznika. Powodzenia z audytem!",
          effects: { budget: 25, stress: -4 },
          flag: "ola_budget"
        }
      ]
    },

    dlg_side_kawa: {
      speaker: "Jacek",
      unit: "Pokój IT • 501",
      color: "#10b981",
      avatarHero: "jacek",
      lines: [
        "Słuchajcie, zanim zejdziemy na finał — mam jeszcze ciepłe pudełko kurczaka z ryżem i świeżo zmieloną kawę.",
        "Pięć minut przerwy czyni cuda!"
      ],
      choices: [
        {
          label: "Chwila relaksu dla całej ekipy",
          tone: "Morale ☕",
          reply: "Od razu lepiej się myśli! Ruszamy na końcówkę zmiany.",
          effects: { energyAll: 100, stress: -7, budget: 5 },
          flag: "team_coffee"
        }
      ]
    }
  },

  ENDINGS: {
    secret: {
      badge: "SEKRETNE ZAKOŃCZENIE",
      title: "Złota Odznaka Cyber-Centrali",
      subtitle: "Zebraliście wszystkie tropy, utrzymaliście wzorowy audyt i uratowaliście zarówno przetarg DW 634, jak i całą sieć MZDW.",
      grade: "S+"
    },
    legends: {
      badge: "ZAKOŃCZENIE: ZESPÓŁ",
      title: "Legendy z ul. Kolejowej",
      subtitle: "Dyrektor zatwierdził podwyżki budżetu dla działu IT, a cała piątka wyszła punktualnie o 15:30 z uniesionymi głowami.",
      grade: "S"
    },
    diplomats: {
      badge: "ZAKOŃCZENIE: LOJALNOŚĆ",
      title: "Dyplomacja na medal",
      subtitle: "Księgowa Ewa uniknęła dyscyplinarki i obiecała piec sernik dla działu IT w każdy piątek do końca roku.",
      grade: "A+"
    },
    corpo: {
      badge: "ZAKOŃCZENIE: KLASYK",
      title: "Mistrzowie korpo-dyplomacji",
      subtitle: "„Globalna aktualizacja z centrali” przeszła bez jednego pytania. Mirek zdążył nawet na spokojną ostatnią fajkę przed wyjściem.",
      grade: "A"
    }
  }
};
