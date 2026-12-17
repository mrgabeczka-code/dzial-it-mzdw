// ============================================================================
// DZIAŁ IT: OPERACJA PIĄTEK (MZDW Edition) — Rozbudowana Kampania Fabularna
// 5 Aktów • 14 scen głównych + 5 błahych wątków pobocznych • 5 tropów • 4 zakończenia
// Zero losowego nawalania zadaniami — dopracowane dialogi, wybory, konsekwencje i humor!
// ============================================================================

window.MZDW_STORY = {
  TITLE: "Operacja Piątek: Tajemnica DW 634",

  CLUES: {
    clue_map_note: {
      id: "clue_map_note",
      icon: "🗺️",
      title: "Dopisek na mapie DW 634",
      desc: "Na odwrocie zaciętej mapy w 502 ktoś zapisał ołówkiem: „sprawdź fakturę ZUS przed 14:55”. Pismo nie należy do Piotra."
    },
    clue_audit: {
      id: "clue_audit",
      icon: "📋",
      title: "Cynk Kingi o kontroli",
      desc: "Nowy Audytor IOD wszedł o 07:10 z grubą czerwoną teczką i pytał o nocne logowania z Rejonu Ciechanów."
    },
    clue_usb: {
      id: "clue_usb",
      icon: "💾",
      title: "Podejrzany pendrive z Kadr",
      desc: "Nieopisany pendrive z koperty kurierskiej „ZUS” — zabezpieczony przez Zofię. Zawiera dropper „Faktura_ZUS_2026.pdf.exe”."
    },
    clue_ewa_confess: {
      id: "clue_ewa_confess",
      icon: "✉️",
      title: "Zeznanie Księgowej Ewy",
      desc: "O 07:12 przyszedł fałszywy mail podszywający się pod Rejon Ciechanów. Po kliknięciu mignęła konsola i zablokowało konto."
    },
    clue_ciechanow: {
      id: "clue_ciechanow",
      icon: "📞",
      title: "Log z Rejonu Ciechanów",
      desc: "W Rejonie nikt nie siedział przy komputerze — listwa była wyłączona. Ktoś podszył się pod ich tunel VPN podczas restartu."
    }
  },

  ACTS: [
    {
      num: 1,
      id: "act1",
      title: "Kawa i zacięta mapa",
      timeStart: 7 * 60 + 30,
      timeEnd: 9 * 60 + 0,
      summary: "Spokojny poranek pęka po 5 minutach — Kinga widziała podejrzanego gościa z czerwoną teczką, a w 502 utknęła jedyna mapa DW 634."
    },
    {
      num: 2,
      id: "act2",
      title: "Przelewy i ślad w Palarni",
      timeStart: 9 * 60 + 0,
      timeEnd: 11 * 60 + 0,
      summary: "Mirek musi wrócić spod wiaty do Active Directory, w Kadrach czeka dziwna koperta od kuriera, a Ewa z Finansów ma coś do wyznania."
    },
    {
      num: 3,
      id: "act3",
      title: "Duch w Serwerowni",
      timeStart: 11 * 60 + 0,
      timeEnd: 12 * 60 + 30,
      summary: "Trop z Rejonu Ciechanów prowadzi prosto do szaf 42U w pokoju 520: Proxmox VE, switcha MikroTik i wywrotnego UPS APC."
    },
    {
      num: 4,
      id: "act4",
      title: "Czerwona teczka i przetarg",
      timeStart: 12 * 60 + 30,
      timeEnd: 14 * 60 + 15,
      summary: "Audytor IOD wzywa na dywanik w 107 dokładnie wtedy, gdy Pan Tomek w 202 szykuje publikację przetargu DW 634 na 14:55."
    },
    {
      num: 5,
      id: "act5",
      title: "Finał: Narada i sztafeta",
      timeStart: 14 * 60 + 15,
      timeEnd: 15 * 60 + 30,
      summary: "Ostatni zryw przed 15:30 — cała piątka IT staje razem przeciwko „Fakturze Widmo”, a potem ostatnia narada w gabinecie 105."
    }
  ],

  QUESTS: [
    // ==================== AKT I ====================
    {
      id: "q1_briefing",
      act: 1,
      type: "main",
      order: 1,
      moodTag: "Odprawa",
      roomId: "f5_baza",
      npcName: "Daniel",
      forbidHeroId: "daniel",
      allowSend: false,
      locationHint: "5. piętro • pokój 501 (Baza IT)",
      recommended: ["maciek"],
      headline: "Poranna odprawa w Bazie IT",
      summary: "Daniel stoi przy oknie w 501 i wygląda, jakby spał cztery godziny. Czas ustalić plan na dzisiejszy piątek.",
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
      moodTag: "Śledztwo",
      roomId: "f1_recepcja_kinga",
      npcName: "Kinga",
      allowSend: false,
      locationHint: "1. piętro • otwarta recepcja 104 przy windzie",
      recommended: ["maciek2", "maciek"],
      headline: "Zejdź do Kingi po pierwsze wieści",
      summary: "W otwartej recepcji 104 nic nie umknie Kindze. Dowiedz się, kto rano wszedł do Centrali przed 07:30.",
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
      moodTag: "Boss • Ploter",
      roomId: "f5_ploter",
      npcName: "Geodeta Piotr",
      allowSend: false,
      locationHint: "5. piętro • pokój 502 (obok Bazy IT)",
      recommended: ["maciek"],
      headline: "Uratuj mapę DW 634 w ploterze",
      summary: "Najpierw porozmawiaj z Geodetą Piotrem w pokoju 502, a potem podejdź do plotera i delikatnie wyciągnij zaciętą mapę A0.",
      actionLabel: "Porozmawiaj z Piotrem",
      kind: "minigame",
      minigame: "canon_drag",
      twoStepPlotter: true,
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
      moodTag: "Palarnia",
      roomId: "f0_palarnia",
      npcName: "Mirek",
      forbidHeroId: "mirek",
      allowSend: false,
      locationHint: "Parter • podejdź przed budynek innym bohaterem (np. [1] Maciek lub [4] Daniel)",
      recommended: ["daniel", "maciek"],
      headline: "Ściągnij Mirka spod wiaty",
      summary: "Mirek uciekł na poranną fajkę przed budynek, a za chwilę trzeba będzie grzebać w Active Directory.",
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
      moodTag: "Dowód • USB",
      roomId: "f1_kadry",
      npcName: "Kadrowa Zofia",
      allowSend: false,
      locationHint: "1. piętro • pokój 106 (lewe skrzydło)",
      recommended: ["maciek", "mirek"],
      headline: "Nowy laptop i dziwna paczka w 106",
      summary: "Zofia czeka na szybki deploy z naszego pendrive'a (F12) — i ma do przekazania podejrzaną kopertę „ZUS”.",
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
      moodTag: "Kryzys • AD",
      roomId: "f2_finanse",
      npcName: "Księgowa Ewa",
      allowSend: false,
      locationHint: "2. piętro • pokój 201 (lewe skrzydło)",
      recommended: ["mirek"],
      headline: "Konto Ewy zablokowane przed przelewami",
      summary: "W pokoju 201 panika — za 5 minut paczka przelewów, a Ewa kliknęła coś, przez co zamilkła cała domena.",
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
      moodTag: "Wywiad",
      roomId: "f5_baza",
      npcName: "Rejon Ciechanów",
      allowSend: false,
      locationHint: "5. piętro • podejdź do telefonu na biurku w Bazie IT",
      recommended: ["maciek"],
      headline: "Oddzwoń do Rejonu Ciechanów",
      summary: "Czy z Ciechanowa naprawdę wyszła „Faktura_ZUS_2026.pdf.exe”? Rozmowa przez telefon ujawni prawdę o VPN.",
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
      moodTag: "Serwerownia",
      roomId: "f5_serwerownia",
      npcName: "Jacek",
      forbidHeroId: "jacek",
      allowSend: false,
      locationHint: "5. piętro • Serwerownia 520 (podejdź np. [1] Maciek)",
      recommended: ["maciek", "daniel"],
      headline: "Rozładuj przegrzany Node 1 w 520",
      summary: "Szafa RACK-01 wyje na cały korytarz! Przenieś VM-ki między węzłami Proxmox VE i wykonaj backup PBS.",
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
      moodTag: "Dylemat",
      roomId: "f5_serwerownia",
      npcName: "Jacek",
      forbidHeroId: "jacek",
      allowSend: false,
      locationHint: "5. piętro • Serwerownia 520 (podejdź np. [1] Maciek)",
      recommended: ["maciek", "daniel"],
      headline: "Mikrofalówka vs pętla na VLAN-ie 20",
      summary: "Decyzja taktyczna w 520: izolujesz sieć na switchu MikroTik albo ratujesz UPS APC razem z kurczakiem Jacka.",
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
      moodTag: "Biurokracja",
      roomId: "f5_drogi_prawne",
      npcName: "Prawnik Beata",
      allowSend: false,
      locationHint: "5. piętro • pokój 503 (prawe skrzydło)",
      recommended: ["daniel"],
      headline: "Przygotuj teczki u Prawnik Beaty (503)",
      summary: "Trzy krytyczne dokumenty przed kontrolą IOD — jedna przeoczona literówka albo brak pieczątki zrobi pożar.",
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
      moodTag: "Przesłuchanie",
      roomId: "f1_audyt",
      npcName: "Audytor IOD",
      allowSend: false,
      locationHint: "1. piętro • pokój 107 (prawe skrzydło)",
      recommended: ["daniel", "mirek"],
      headline: "Przesłuchanie w pokoju Audytu (107)",
      summary: "Audytor IOD otwiera czerwoną teczkę. Posiadany pendrive z Kadr odblokowuje bezdyskusyjną odpowiedź dowodową.",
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
      moodTag: "Komedia • 14:55",
      roomId: "f2_zamowienia",
      npcName: "Pan Tomek",
      allowSend: false,
      locationHint: "2. piętro • pokój 202 (prawe skrzydło)",
      recommended: ["maciek2"],
      headline: "Uratuj stanowisko przed 14:55 (202)",
      summary: "Pan Tomek wzywa IT na sygnale: „KOMPUTER SIĘ SPALIŁ!” tuż przed wysłaniem przetargu DW 634.",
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
      moodTag: "Finał • Sztafeta",
      roomId: "f2_finanse",
      npcName: "Cała ekipa IT",
      allowSend: false,
      locationHint: "2. piętro • pokój 201 (Wydział Finansowy)",
      recommended: ["maciek", "mirek", "daniel"],
      headline: "Finałowa sztafeta: Faktura Widmo",
      summary: "Dropper budzi się ostatni raz! Maciek odcina VLAN 20, Mirek blokuje konto, Daniel podbija raport IOD.",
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
      moodTag: "Finał • 15:25",
      roomId: "f1_dyrektor",
      npcName: "Dyrektor",
      allowSend: false,
      locationHint: "1. piętro • Gabinet Dyrektora 105",
      recommended: ["daniel"],
      headline: "Ostatnia narada w Gabinecie Dyrektora (105)",
      summary: "Rzutnik przed Zarządem Województwa gaśnie! Zagadaj Dyrektora i wybierz finał całej operacji.",
      actionLabel: "Wejdź do Dyrektora",
      kind: "minigame",
      minigame: "director_shield",
      introDialogueId: "dlg_q5_director_intro",
      outroDialogueId: "dlg_q5_finale_choice",
      next: [],
      reward: { budget: 30, stress: -10 }
    },

    // ==================== BŁAHE WĄTKI POBOCZNE (allowSend: true!) ====================
    {
      id: "side_kancelaria",
      act: 1,
      type: "side",
      order: 1,
      moodTag: "Błahe",
      roomId: "f0_recepcja",
      npcName: "Ochrona",
      allowSend: true,
      locationHint: "Parter • Hol Główny 001 (możesz wysłać Maćka 2)",
      recommended: ["maciek2"],
      headline: "Klucze i dziwny kurier w Holu (001)",
      summary: "Sprawdź z Ochroną za ladą, kto zostawił podejrzaną kopertę bez podpisu przy wejściu głównym.",
      actionLabel: "Porozmawiaj z Ochroną",
      kind: "dialogue",
      dialogueId: "dlg_side_kancelaria",
      reward: { audit: 6, budget: 12 },
      next: []
    },
    {
      id: "side_archiwum",
      act: 1,
      type: "side",
      order: 2,
      moodTag: "Błahe",
      roomId: "f0_kancelaria",
      npcName: "Kancelaria",
      allowSend: true,
      locationHint: "Parter • Hol Tylny 004 (drugie wejście)",
      recommended: ["maciek2"],
      headline: "Zacięty skaner i teczka w 004",
      summary: "Przy drugim wejściu stoi karton z podpisem kwalifikowanym i marudny skaner — szybka robota dla świeżaka.",
      actionLabel: "Ogarnij skaner (004)",
      kind: "dialogue",
      dialogueId: "dlg_side_archiwum",
      reward: { budget: 15, stress: -3 },
      next: []
    },
    {
      id: "side_ola",
      act: 2,
      type: "side",
      order: 3,
      moodTag: "Błahe",
      roomId: "f2_projekty",
      npcName: "Koord. Ola",
      allowSend: true,
      locationHint: "2. piętro • pokój 203 (możesz wysłać kogoś)",
      recommended: ["daniel", "maciek2"],
      headline: "Plotka o budżecie z Projektów (203)",
      summary: "Ola ma dobre wieści o resztkach środków unijnych — wystarczy wpaść i podpiąć wniosek na switch MikroTik.",
      actionLabel: "Wpadnij do Oli (203)",
      kind: "dialogue",
      dialogueId: "dlg_side_ola",
      reward: { budget: 25, stress: -4 },
      next: []
    },
    {
      id: "side_kawa_jacek",
      act: 3,
      type: "side",
      order: 4,
      moodTag: "Błahe",
      roomId: "f5_baza",
      npcName: "Jacek",
      forbidHeroId: null,
      allowSend: false,
      locationHint: "5. piętro • pokój 501 (Baza IT — cała ekipa)",
      recommended: ["maciek", "daniel", "mirek", "maciek2"],
      headline: "Chwila na kawę i pudełko Jacka",
      summary: "Ciepły kurczak z ryżem i świeże espresso w 501 — krótki reset morale całej piątki przed przesłuchaniem IOD.",
      actionLabel: "Przerwa z ekipą",
      kind: "dialogue",
      dialogueId: "dlg_side_kawa",
      reward: { energyAll: 100, stress: -7, budget: 5 },
      next: []
    },
    {
      id: "side_kinga_plotki",
      act: 3,
      type: "side",
      order: 5,
      moodTag: "Błahe",
      roomId: "f1_recepcja_kinga",
      npcName: "Kinga",
      allowSend: true,
      locationHint: "1. piętro • recepcja 104",
      recommended: ["maciek2", "daniel"],
      headline: "Druga runda plotek u Kingi (104)",
      summary: "Kinga słyszała na korytarzu, w jakim humorze wyszedł Dyrektor z porannego spotkania. Warto się przygotować!",
      actionLabel: "Posłuchaj Kingi",
      kind: "dialogue",
      dialogueId: "dlg_side_kinga_plotki",
      reward: { stress: -9, budget: 10 },
      next: []
    },
    {
      id: "side_jacek_pbs",
      act: 4,
      type: "side",
      order: 6,
      moodTag: "Tylko Jacek",
      roomId: "f5_serwerownia",
      npcName: "Klaster Proxmox",
      allowSend: false,
      locationHint: "5. piętro • Serwerownia 520 (tylko Jacek)",
      recommended: ["jacek"],
      headline: "Backup PBS i porządek w szafach (520)",
      summary: "Zadanie wyłącznie dla Jacka: zrównoważ węzły klastra Proxmox i zabezpiecz świeżą kopię PBS przed finałem.",
      actionLabel: "Zrób backup PBS",
      kind: "minigame",
      minigame: "proxmox_drag",
      introDialogueId: "dlg_side_jacek_pbs",
      reward: { server: 18, audit: 6, budget: 20 },
      next: []
    }
  ],

  DIALOGUES: {
    dlg_q1_briefing: {
      speaker: "Daniel",
      unit: "Kierownik IT • Biuro IT",
      color: "#f59e0b",
      voicePitch: 0.85,
      avatarHero: "daniel",
      mood: "Poranna odprawa",
      lines: [
        "Dobrze, że jesteście. Dzisiaj nie bawimy się w gaszenie stu bzdur — czuję po kościach, że to będzie grubszy piątek.",
        "Kinga pisała o 07:14, że na pierwszym piętrze kręci się jakiś nowy gość z czerwoną teczką i pytał prosto o logi IT.",
        "Do tego Geodeta Piotr już dwa razy biegł obok naszych drzwi, jakby wielki ploter właśnie połknął mu cały powiat.",
        "Mamy tylko jedną kawę w dzbanku. Jak otwieramy ten dzień?"
      ],
      choices: [
        {
          label: "„Pełna mobilizacja — lecimy od razu do Kingi”",
          tone: "Konkret",
          effectHint: "−4% Stresu • +10% Energii",
          reply: "I to jest energia, której potrzebowałem! Maciek 2 jest już zresztą na dole przy recepcji — można go przełączyć [5] albo zejść windą.",
          effects: { stress: -4, energyAll: 10 },
          flag: "style_bold"
        },
        {
          label: "„Najpierw spokojny plan i łyk espresso — bez paniki”",
          tone: "Spokój",
          effectHint: "−8% Stresu • +10 pkt",
          reply: "Święte słowa. Na nerwach jeszcze nikt nie naprawił klastra. Dorzucam 10 pkt z drobnej rezerwy na czarną godzinę!",
          effects: { stress: -8, budget: 10 },
          flag: "style_calm"
        },
        {
          label: "„Świeżak już gada z Kingą — nie marnujmy tego kontaktu”",
          tone: "Humor",
          effectHint: "+12 pkt • +2% Audytu",
          reply: "Haha, Maciek 2 zrobi dla Kingi więcej niż cała sieć szpiegowska! Dajcie jej znać, jak tylko zejdziecie na 1. piętro.",
          effects: { budget: 12, audit: 2 },
          flag: "rookie_lead"
        }
      ]
    },

    dlg_q1_kinga: {
      speaker: "Kinga",
      unit: "Biuro Organizacji • Recepcja",
      color: "#ec4899",
      voicePitch: 1.38,
      mood: "Szept przy ladzie",
      lines: [
        "Ciii! Pochyl się na chwilę, bo ściana do gabinetu obok ma dzisiaj wyjątkowo cienkie uszy...",
        "O 07:10 wszedł nowy Audytor IOD. Taka gruba czerwona teczka, że aż mi się latte przestało pienić! Pytał o jakieś nocne logowania z Rejonu Ciechanów.",
        "A pięć minut później przemknął kurier bez identyfikatora — zostawił w Kadrach nieopisaną kopertę z logo „ZUS” i zwiał na parking.",
        "Jak będziecie u Zofii, uprzedźcie ją, żeby tego nie wtykała w komputer!"
      ],
      choices: [
        {
          label: "„Zapisuję trop — najpierw ratujemy ploter u Piotra”",
          tone: "Trop 🔍",
          effectHint: "🔍 Nowy trop • +6% Audyt",
          reply: "Mądrze! Piotr zaraz zacznie rozkręcać ten ploter łyżeczką od herbaty, więc lepiej tam zajrzyjcie.",
          effects: { audit: 6, stress: -3 },
          clue: "clue_audit",
          flag: "got_kinga_tip"
        },
        {
          label: "„Dzięki Kinga! Po zmianie masz u nas najlepszą kawę na mieście”",
          tone: "Sojusz",
          effectHint: "🔍 Nowy trop • −7% Stres • +8 pkt",
          reply: "Umowa stoi! Daję Wam cynk natychmiast, jak tylko Dyrektor albo IOD ruszą z miejsca.",
          effects: { stress: -7, budget: 8 },
          clue: "clue_audit",
          flag: "kinga_ally"
        },
        {
          label: "„Widziałaś numery auta tego kuriera? Zgłaszamy do Ochrony!”",
          tone: "Śledczy",
          effectHint: "🔍 Nowy trop • +10% Audyt • +4 pkt",
          reply: "Białe dostawcze bez naklejek! Ochrona na parterze powinna mieć go na liście — w wolnej chwili można tam podesłać Maćka 2.",
          effects: { audit: 10, budget: 4 },
          clue: "clue_audit",
          flag: "courier_tracked"
        }
      ]
    },

    dlg_q1_canon_intro: {
      speaker: "Geodeta Piotr",
      unit: "Wydział Dokumentacji",
      color: "#0284c7",
      voicePitch: 0.92,
      mood: "Panika przy ploterze",
      lines: [
        "Panowie, koniec świata! Ten wielki ploter zjadł jedyny wydruk mapy w harmonijkę!",
        "Komisja chce ją mieć na stole za chwilę. Żadnych szarpnięć — jak się rozedrze, do poniedziałku siedzimy przy druku...",
        "Otwórzcie pokrywę i wyciągnijcie arkusz delikatnie wzdłuż strzałki, potem zresetujcie kolejkę wydruku!"
      ],
      choices: [
        { label: "Dobra, już podchodzę do plotera", tone: "Etap 2/2 ▸", effectHint: "Podejdź do plotera", startMinigame: true }
      ]
    },

    dlg_q1_canon_outro: {
      speaker: "Geodeta Piotr",
      unit: "Wydział Dokumentacji",
      color: "#0284c7",
      voicePitch: 0.92,
      mood: "Niespodziewane znalezisko",
      lines: [
        "Ufff... ani jednej rysy! Jesteście absolutnymi czarodziejami od sprzętu!",
        "Czekajcie sekundę — czemu na odwrocie arkusza jest jakiś dopisek ołówkiem? Ja tego na sto procent nie pisałem...",
        "„Sprawdź fakturę ZUS przed 14:55”. Ktoś grzebał przy mapie jeszcze zanim otworzyli urząd!"
      ],
      choices: [
        {
          label: "„Zabezpieczamy trop i ściągamy Mirka spod wiaty!”",
          tone: "Trop 🔍",
          effectHint: "🔍 Nowy trop • +4% Audyt",
          reply: "Lećcie! A jak coś wybuchnie, ja stoję z gaśnicą... no dobra, może lepiej nie, bo to mapa.",
          clue: "clue_map_note",
          flag: "found_map_note",
          effects: { audit: 4 }
        },
        {
          label: "„Zrób zdjęcie dla Daniela — przyda się w razie kontroli”",
          tone: "Procedura",
          effectHint: "🔍 Nowy trop • +7% Audyt • −2% Stres",
          reply: "Już pstrykam! Czysta dokumentacja zawsze ratuje skórę.",
          clue: "clue_map_note",
          flag: "found_map_note",
          effects: { audit: 7, stress: -2 }
        }
      ]
    },

    dlg_q2_mirek: {
      speaker: "Mirek",
      unit: "Król AD • Palarnia przed budynkiem",
      color: "#a855f7",
      voicePitch: 0.88,
      avatarHero: "mirek",
      mood: "Chwila relaksu",
      lines: [
        "Spokojnie, przecież nic się nie pali... no poza moim papierosem.",
        "Zgaduję: Księgowość zapomniała hasła przed przelewami, a Kadry już klikają Enter pięć razy na sekundę?",
        "Serio, człowiek wyjdzie na trzy minuty złapać świeże powietrze — i zaraz armagedon w Active Directory."
      ],
      choices: [
        {
          label: "„Księgowa Ewa przyniosła domowy sernik do naszego biura!”",
          tone: "Sernik 🍰",
          effectHint: "−6% Stresu • +15% Energii • +3% Audyt",
          reply: "Czekaj — domowy, na kruchym spodzie?! Rzucam to od razu i lecę! Dla takiego sernika to ja nawet cały las domenowy odbuduję!",
          effects: { stress: -6, energyAll: 15, audit: 3 },
          flag: "mirek_cheesecake"
        },
        {
          label: "„Dokończ spokojnie, ale potem ogarniasz AD na 100%”",
          tone: "Zaufanie",
          effectHint: "−3% Stresu • +10 pkt • Buff szybkości",
          reply: "Szacun za ludzkie podejście. Jeszcze dwa buchy i za chwilę siedzę w konsoli jak złoto!",
          effects: { stress: -3, budget: 10 },
          flag: "mirek_trusted"
        },
        {
          label: "„Gaś — mamy realny ślad z fałszywą fakturą ZUS i audytorem”",
          tone: "Powaga",
          effectHint: "+5% Audyt • +2% Stres",
          reply: "Oho, jeśli to już nie jest tylko kolejny Caps Lock, to nie żartujemy. Wracam na górę od razu!",
          effects: { audit: 5, stress: 2 },
          flag: "mirek_alerted"
        }
      ]
    },

    dlg_q2_kadry_intro: {
      speaker: "Kadrowa Zofia",
      unit: "Biuro Organizacji • Kadry",
      color: "#9333ea",
      voicePitch: 1.22,
      mood: "Nowe stanowisko",
      lines: [
        "Dzień dobry! Czeka na nas nowy laptop do postawienia — pracownik już nerwowo patrzy na zegarek.",
        "I dobrze, że przyszliście, bo rano kurier zostawił nieopisany pendrive w kopercie „ZUS”. Nawet go nie tknęłam!",
        "Postawcie najpierw czysty system z Waszego sprawdzonego USB (uwaga na pułapki w instalatorze!)."
      ],
      choices: [
        { label: "Odpalam nasz pendrive (Press F12)", tone: "Akcja ⚡", effectHint: "Mini-gra: USB Deploy", startMinigame: true }
      ]
    },

    dlg_q2_kadry_outro: {
      speaker: "Kadrowa Zofia",
      unit: "Biuro Organizacji • Kadry",
      color: "#9333ea",
      voicePitch: 1.22,
      mood: "Ważna decyzja",
      lines: [
        "Ojej, ale ekspres! Nawet Office i TeamViewer już śmigają — pracownik zachwycony!",
        "A teraz najważniejsze: ten dziwny pendrive z koperty kurierskiej — ma podpisany plik „Faktura_ZUS_2026.pdf.exe”...",
        "Co z nim robimy? Za chwilę Audytor IOD zacznie krążyć po pierwszym piętrze."
      ],
      choices: [
        {
          label: "„Zabezpieczamy do koperty dowodowej dla Audytora IOD”",
          tone: "Trop 🔍",
          effectHint: "🔍 Kluczowy dowód • +10% Audyt",
          reply: "Bardzo rozsądnie. Zanotowałam godzinę przyjścia kuriera i zaklejam kopertę — u Audytora może Wam to uratować głowę!",
          clue: "clue_usb",
          flag: "usb_secured",
          effects: { audit: 10, stress: -2 }
        },
        {
          label: "„Wyrzućmy go po cichu — po co robić zamieszanie przed audytem?”",
          tone: "Ryzyko",
          effectHint: "+15 pkt • −6% Audyt • Brak dowodu!",
          reply: "Hmm... skoro tak uważacie, to ja nic nie widziałam. Ale przed IOD może się kiedyś jeszcze zemścić.",
          flag: "usb_ignored",
          effects: { budget: 15, audit: -6 }
        }
      ]
    },

    dlg_q2_finanse_intro: {
      speaker: "Księgowa Ewa",
      unit: "Wydział Finansowy",
      color: "#be185d",
      voicePitch: 1.28,
      mood: "5 minut przed przelewami",
      lines: [
        "Ratujcie! Zaraz wychodzi paczka przelewów, a moje konto w domenie zablokowało się samo z siebie!",
        "Mirek, nie przewijaj tylko Tindera w tle — musisz odblokować konto, nie usuwając użytkownika!",
        "A jak tylko wstanie, muszę Wam powiedzieć coś bardzo ważnego o porannym mailu..."
      ],
      choices: [
        { label: "Wchodzę do Active Directory (uwaga na pop-upy!)", tone: "Akcja ⚡", effectHint: "Mini-gra: AD & Rozpraszacze", startMinigame: true }
      ]
    },

    dlg_q2_finanse_outro: {
      speaker: "Księgowa Ewa",
      unit: "Wydział Finansowy",
      color: "#be185d",
      voicePitch: 1.28,
      mood: "Szczere wyznanie",
      lines: [
        "Dziękuję... i strasznie przepraszam. Przelewy właśnie poszły, ale ręce dalej mi się trzęsą.",
        "O 07:12 przyszedł mail rzekomo z Rejonu Ciechanów z plikiem „Faktura_ZUS_2026.pdf.exe”. Wyglądał identycznie jak prawdziwy!",
        "Kliknęłam, mignęło czarne okienko... i potem wszystko się wylogowało. Błagam, nie mówcie od razu Dyrektorowi!"
      ],
      choices: [
        {
          label: "„Spokojnie Ewa — liczy się, że powiedziałaś od razu. Dzięki!”",
          tone: "Trop 🔍",
          effectHint: "🔍 Nowy trop • −4% Stres • +6% Audyt",
          reply: "Kamień z serca! Wysyłam Wam pełne nagłówki maila — zaraz sprawdźcie w biurze, czy Ciechanów w ogóle coś wysyłał!",
          clue: "clue_ewa_confess",
          flag: "honest_ewa",
          effects: { stress: -4, audit: 6 }
        },
        {
          label: "„Musimy to uczciwie ująć w raporcie incydentu IOD”",
          tone: "Procedura",
          effectHint: "🔍 Nowy trop • +10% Audyt • +3% Stres",
          reply: "Rozumiem... macie rację. Lepiej teraz wziąć to na klatę, niż tłumaczyć się z zatajania przed kontrolą.",
          clue: "clue_ewa_confess",
          flag: "formal_ewa",
          effects: { audit: 10, stress: 3 }
        }
      ]
    },

    dlg_q3_phone_intro: {
      speaker: "Telefon z Rejonu Ciechanów",
      unit: "Linia alarmowa • Biuro IT",
      color: "#38bdf8",
      voicePitch: 1.08,
      mood: "Alarm z terenu",
      lines: [
        "Dryń! Dryń! „Panie Maćku! Wszystko zniknęło, nic nie działa, ekran czarny!”",
        "Jeśli chcecie dowiedzieć się, czy ktoś z Ciechanowa naprawdę wysłał tę fakturę, najpierw trzeba spokojnie zrobić wywiad.",
        "Nie straszcie pracownika komendami z konsoli — zadajcie właściwe pytania!"
      ],
      choices: [
        { label: "Odbieram słuchawkę i robię śledztwo", tone: "Akcja ⚡", effectHint: "Mini-gra: Wywiad telefoniczny", startMinigame: true }
      ]
    },

    dlg_q3_phone_outro: {
      speaker: "Maciek",
      unit: "Full-Stack Ratownik • Biuro IT",
      color: "#3b82f6",
      voicePitch: 1.0,
      avatarHero: "maciek",
      mood: "Przełom w śledztwie",
      lines: [
        "No i wszystko układa się w całość! W Ciechanowie od rana listwa pod biurkiem była wyłączona — nikt nawet nie włączył komputera!",
        "Czyli ktoś podszył się pod ich konto podczas błędu na połączeniu zdalnym i próbował rzucić winę na Rejon.",
        "Słyszycie to wycie zza ściany? Jacek w serwerowni chyba właśnie odkrył, gdzie to siedzi!"
      ],
      choices: [
        {
          label: "„Zapisujemy trop z Ciechanowa i biegniemy do serwerowni!”",
          tone: "Trop 🔍",
          effectHint: "🔍 Nowy trop • +4% Serwer • +5% Audyt",
          reply: "Jeśli uda nam się zabezpieczyć logi w PBS przed przegrzaniem węzła — mamy całą sprawę na talerzu!",
          clue: "clue_ciechanow",
          flag: "vpn_spoof_known",
          effects: { server: 4, audit: 5 }
        }
      ]
    },

    dlg_q3_proxmox_intro: {
      speaker: "Jacek",
      unit: "Architekt systemów • Serwerownia",
      color: "#10b981",
      voicePitch: 0.95,
      avatarHero: "jacek",
      mood: "Alarm w serwerowni",
      lines: [
        "Dobrze, że jesteście! Ten podejrzany ruch z maila wywołał skok obciążenia na głównej szafie.",
        "Pierwszy węzeł zaraz odleci jak rakieta — wentylatory wyją na 100%, a temperatura leci pod sufit!",
        "Przerzućmy maszyny wirtualne na spokojniejsze węzły i odpalmy natychmiast kopię zapasową."
      ],
      choices: [
        { label: "Otwieram panel klastra", tone: "Akcja ⚡", effectHint: "Mini-gra: Balans klastra", startMinigame: true }
      ]
    },

    dlg_q3_proxmox_outro: {
      speaker: "Jacek",
      unit: "Architekt systemów • Serwerownia",
      color: "#10b981",
      voicePitch: 0.95,
      avatarHero: "jacek",
      mood: "Uff, uratowane",
      lines: [
        "Kopia zapasowa zakończona sukcesem! Wszystkie logi z dzisiejszego poranka są bezpieczne.",
        "Temperatura wróciła do normy — klimatyzacja właśnie odetchnęła z ulgą.",
        "No dobra, ale to jeszcze nie koniec niespodzianek..."
      ],
      choices: [
        { label: "„Co jeszcze mruga w tej serwerowni?”", tone: "Dalej", effectHint: "−4% Stresu", effects: { stress: -4 } }
      ]
    },

    dlg_q3_choice: {
      speaker: "Jacek",
      unit: "Serwerownia",
      color: "#10b981",
      voicePitch: 0.95,
      avatarHero: "jacek",
      mood: "Rozgałęzienie taktyczne",
      lines: [
        "Klasyka piątku! Na korytarzu zaraz piknie mikrofalówka z moim kurczakiem z ryżem...",
        "...a jednocześnie na switchu mruga pętla w sieci i zaczyna piszczeć zasilacz awaryjny!",
        "Wybierajcie szybko — na co rzucamy siły w pierwszej kolejności?"
      ],
      choices: [
        {
          label: "Uporządkuj kable na switchu (bezpieczna sieć)",
          tone: "Sieć ⚡",
          effectHint: "Patchpanel • +12% Serwer • +6% Audyt",
          startMinigameType: "patchpanel",
          flag: "vlan_clean",
          reward: { server: 12, audit: 6, budget: 18 }
        },
        {
          label: "Uratuj zasilanie i kurczaka Jacka (+Energia całej ekipy)",
          tone: "Zespół 🍱",
          effectHint: "Mikrofalówka vs UPS • 100% Energii",
          startMinigameType: "microwave_ups",
          flag: "chicken_saved",
          reward: { server: 10, energyAll: 100, stress: -6, budget: 18 }
        }
      ]
    },

    dlg_q4_prawne_intro: {
      speaker: "Prawnik Beata",
      unit: "Biuro Prawne",
      color: "#64748b",
      voicePitch: 1.25,
      mood: "Pisma na „wczoraj”",
      lines: [
        "Siadajcie szybciutko — za moment Audytor IOD zaczyna przesłuchanie i będzie sprawdzał każdy przecinek.",
        "Na biurku leżą 3 dokumenty: wniosek o nowe monitory, pismo dla IOD i faktura za licencje.",
        "Sprawdźcie daty, pieczątki i zgodność z przepisami — jedna wpadka i będzie naprawdę gorąco!"
      ],
      choices: [
        { label: "Siadam do pieczątek (styl Papers, Please)", tone: "Akcja ⚡", effectHint: "Mini-gra: 3 dokumenty", startMinigame: true }
      ]
    },

    dlg_q4_prawne_outro: {
      speaker: "Prawnik Beata",
      unit: "Biuro Prawne",
      color: "#64748b",
      voicePitch: 1.25,
      mood: "Zapięte na ostatni guzik",
      lines: [
        "No proszę — rzadko kiedy widzę tak czystą dokumentację z działu technicznego!",
        "Teczka jest gotowa i parafowana. Możecie śmiało schodzić do Audytora IOD."
      ],
      choices: [
        { label: "„Schodzimy na spotkanie z Audytorem”", tone: "Dalej", effectHint: "+6% Audytu", effects: { audit: 6 } }
      ]
    },

    dlg_q4_audyt: {
      speaker: "Audytor IOD",
      unit: "Biuro Kontroli i Audytu",
      color: "#475569",
      voicePitch: 0.82,
      mood: "Przesłuchanie",
      lines: [
        "Proszę usiąść i zamknąć drzwi.",
        "Z porannego raportu bezpieczeństwa wynika, że o 07:12 otwarto podejrzany plik wykonywalny i nastąpiła próba logowania przez VPN.",
        "Powiem wprost: nie szukam kozła ofiarnego — szukam prawdy i śladu profesjonalizmu.",
        "Czy dział IT ma pełny obraz sytuacji, czy spróbujecie mnie spławić gładką gadką?"
      ],
      choices: [
        {
          label: "„Pokazujemy wszystko: pendrive z Kadr, mapę z dopiskiem i logi”",
          tone: "Pełna jawność",
          effectHint: "+18% Audyt • −14% Stres • +25 pkt",
          reply: "Imponujące. Zabezpieczony nośnik, spójna oś czasu i gotowy backup PBS — taką przejrzystość mogę wpisać jako wzór KRI/KSC!",
          requireClue: "clue_usb",
          effects: { audit: 18, stress: -14, budget: 25 },
          flag: "audit_aced"
        },
        {
          label: "„Szczera relacja z Ciechanowa i Ewy — zagrożenie jest izolowane”",
          tone: "Szczerość",
          effectHint: "+10% Audyt • −6% Stres • +15 pkt",
          reply: "Doceniam uczciwość i brak kręcenia. Odnotowuję sprawę jako poprawnie obsłużony incydent bezpieczeństwa.",
          effects: { audit: 10, stress: -6, budget: 15 },
          flag: "audit_passed"
        },
        {
          label: "„To tylko rutynowy test i drobna aktualizacja z centrali”",
          tone: "Blef",
          effectHint: "−10% Audyt • +10% Stres • Blokuje Sekret S+!",
          reply: "Hmm... jestem w tym zawodzie piętnaście lat. Ta historia mocno trzeszczy — będę bacznie patrzył Wam na ręce do 15:30.",
          effects: { audit: -10, stress: 10 },
          flag: "audit_bluff"
        }
      ]
    },

    dlg_q4_przetarg_intro: {
      speaker: "Pan Tomek",
      unit: "Zamówienia Publiczne",
      color: "#6366f1",
      voicePitch: 0.96,
      mood: "Kryzys komediowy",
      lines: [
        "Ratujcie!! Za chwilę wrzucamy ważny przetarg na platformę, a mój komputer po prostu się SPALIŁ!",
        "Czarny ekran! Zero reakcji! Myszka nawet nie drgnie! Ja chyba zawału dostanę!",
        "Zajrzyjcie natychmiast pod biurko — macie sekundę na znalezienie przyczyny!"
      ],
      choices: [
        { label: "Oglądam biurko Pana Tomka", tone: "Akcja ⚡", effectHint: "Mini-gra: Znajdź bzdurę", startMinigame: true }
      ]
    },

    dlg_q4_przetarg_outro: {
      speaker: "Pan Tomek",
      unit: "Zamówienia Publiczne",
      color: "#6366f1",
      voicePitch: 0.96,
      mood: "Uff, bez zawału",
      lines: [
        "Aha... no dobra, nie śmiejcie się tylko zbyt głośno na korytarzu!",
        "Przetarg właśnie przeszedł i dostałem potwierdzenie publikacji w terminie!",
        "Słyszycie? Znowu wyją alarmy z Finansów obok... to jeszcze nie koniec!"
      ],
      choices: [
        { label: "„Trzymaj się Tomek — lecimy do Finansów!”", tone: "Dalej", effectHint: "−6% Stresu", effects: { stress: -6 } }
      ]
    },

    dlg_q5_crisis_intro: {
      speaker: "Daniel",
      unit: "Alarm w całej Centrali",
      color: "#ef4444",
      voicePitch: 0.85,
      avatarHero: "daniel",
      mood: "Ostatni zryw wroga",
      lines: [
        "To ostatni zryw tej „Faktury_ZUS_2026.pdf.exe”! Czerwona infekcja próbuje się jeszcze rozlać po piętrach!",
        "Ekipa, robimy zgraną sztafetę — raz a dobrze:",
        "Maciek odcina VLAN 20 → Mirek blokuje konto w AD → ja wbijam pieczątkę na raporcie dla IOD!"
      ],
      choices: [
        { label: "Odpalamy sztafetę całej ekipy IT!", tone: "Finał ⚡", effectHint: "Mini-gra: Sztafeta kryzysowa", startMinigame: true }
      ]
    },

    dlg_q5_crisis_outro: {
      speaker: "Maciek",
      unit: "Full-Stack Ratownik",
      color: "#3b82f6",
      voicePitch: 1.0,
      avatarHero: "maciek",
      mood: "Zwycięstwo techniczne",
      lines: [
        "Czysto! Sieć odizolowana, wszystkie serwery i kopie nienaruszone — zero strat w danych!",
        "Nawet Jacek uśmiecha się przy szafach, a Mirek pierwszy raz nie uciekł w połowie akcji.",
        "Został tylko jeden boss na dzisiaj: za minutę w gabinecie Dyrektora zaczyna się narada Zarządu Województwa."
      ],
      choices: [
        { label: "„Idziemy do Gabinetu Dyrektora”", tone: "Finał", effectHint: "+10% Serwerownia", effects: { server: 10 } }
      ]
    },

    dlg_q5_director_intro: {
      speaker: "Dyrektor",
      unit: "Gabinet Dyrektora",
      color: "#38bdf8",
      voicePitch: 0.78,
      mood: "Narada z Zarządem",
      lines: [
        "Chłopaki! Zarząd Województwa jest już na łączach, a rzutnik znowu robi ze mnie żart przed całą salą!",
        "Mówię od razu: mam jeszcze dwie minuty cierpliwości. Naprawcie to w tle i mówcie tak, żebym nie wyszedł z siebie!"
      ],
      choices: [
        { label: "Wchodzę z tarczą dyplomatyczną Daniela", tone: "Finał ⚡", effectHint: "Mini-gra: Tarcza przed Dyrektorem", startMinigame: true }
      ]
    },

    dlg_q5_finale_choice: {
      speaker: "Dyrektor",
      unit: "Gabinet Dyrektora • 15:25",
      color: "#fbbf24",
      voicePitch: 0.78,
      mood: "Epilog — Twój wybór",
      lines: [
        "Ufff... prezentacja przeszła bez jednego zacięcia. Przetarg opublikowany, Audytor IOD właśnie kiwnął mi głową na korytarzu.",
        "Nie wiem dokładnie, co dzisiaj przeszliście od 07:30 — ale widać, że trzymacie ten budynek w ryzach.",
        "Zanim wszyscy wyjdziecie o 15:30 na zasłużony weekend... jak podsumowujecie ten dzień w notatce dla mnie?"
      ],
      choices: [
        {
          label: "„Pełny raport: incydent opanowany dzięki całej piątce IT”",
          tone: "Zespół 🏆",
          effectHint: "Zakończenie: Ranga S",
          ending: "legends"
        },
        {
          label: "„Bierzemy sprawę na siebie i prosimy nie karać Pani Ewy”",
          tone: "Klasa ❤️",
          effectHint: "Zakończenie: Ranga A+",
          ending: "diplomats"
        },
        {
          label: "„To była globalna aktualizacja z centrali — już wszystko hula”",
          tone: "Korpo 😎",
          effectHint: "Zakończenie: Ranga A",
          ending: "corpo"
        },
        {
          label: "„Pełny dowód: pendrive z Kadr, mapa z dopiskiem i logi z Ciechanowa”",
          tone: "Sekret S+ 🌟",
          effectHint: "Sekretne zakończenie!",
          requireSecret: true,
          ending: "secret"
        }
      ]
    },

    // ==================== WĄTKI POBOCZNE (BŁAHE — allowSend: true) ====================
    dlg_side_kancelaria: {
      speaker: "Ochrona",
      unit: "Hol Główny • Ochrona",
      color: "#f59e0b",
      voicePitch: 0.84,
      mood: "Wzmianka z parteru",
      lines: [
        "Czołem IT! Rano przy wejściu głównym kręcił się facet w szarej kurtce — bez identyfikatora i z puszką w ręce.",
        "Rzucił kopertę do Kadr i zwiał szybciej, niż się otwierają drzwi obrotowe. Dobrze, że mamy karty dostępu na piętra!"
      ],
      choices: [
        {
          label: "„Dzięki! Zanotuj proszę dokładną godzinę na liście wejść”",
          tone: "Współpraca",
          effectHint: "+6% Audyt • +12 pkt",
          reply: "Już wpisane: 07:15, białe dostawcze. Jak coś jeszcze wypatrzę, dzwonię do Was!",
          effects: { audit: 6, budget: 12 },
          flag: "guard_log"
        }
      ]
    },

    dlg_side_jacek_pbs: {
      speaker: "Jacek",
      unit: "Architekt Wirtualizacji • Serwerownia",
      color: "#10b981",
      voicePitch: 0.92,
      avatarHero: "jacek",
      mood: "Rutyna admina",
      lines: [
        "Wreszcie mogę sam spokojnie przejrzeć szafy i rozłożyć obciążenie na węzłach.",
        "Uporządkuję pamięć RAM i puszczę świeży backup PBS — przed końcem dnia wszystko musi być jak w zegarku!"
      ],
      choices: [
        { label: "Otwórz panel klastra Proxmox", tone: "Start", startMinigame: true }
      ]
    },

    dlg_side_archiwum: {
      speaker: "Kancelaria",
      unit: "Hol Tylny • Kancelaria",
      color: "#06b6d4",
      voicePitch: 1.15,
      mood: "Szybki serwis",
      lines: [
        "Dzięki za wpadnięcie! Przy drugich drzwiach skaner zaciął się na jednej kartce z podpisem kwalifikowanym.",
        "Małe przetarcie rolki i restart — i znowu całe drugie wejście ma spokój!"
      ],
      choices: [
        {
          label: "„Gotowe — rolka czysta, podpis przeszedł od ręki”",
          tone: "Błahe ✓",
          effectHint: "+15 pkt • −3% Stres",
          reply: "Złote ręce! Wpisujemy pochwałę do notatki dla Daniela.",
          effects: { budget: 15, stress: -3 },
          flag: "scanner_004_fixed"
        }
      ]
    },

    dlg_side_ola: {
      speaker: "Koord. Ola",
      unit: "Biuro Finansowania Projektów",
      color: "#0891b2",
      voicePitch: 1.32,
      mood: "Dobre wieści o budżecie",
      lines: [
        "Hej! Portal unijny co prawda dziś lekko muli, ale mam dla Was super informację:",
        "Zostały wolne środki w projekcie na cyberbezpieczeństwo — mogę podbić wniosek Daniela na nowy sprzęt sieciowy!"
      ],
      choices: [
        {
          label: "„Bierzemy w ciemno — dzięki Ola, ratujesz budżet IT!”",
          tone: "Budżet 💼",
          effectHint: "+25 pkt • −4% Stres",
          reply: "Dopisane do załącznika! Powodzenia z dzisiejszym audytem!",
          effects: { budget: 25, stress: -4 },
          flag: "ola_budget"
        }
      ]
    },

    dlg_side_kawa: {
      speaker: "Jacek",
      unit: "Biuro IT",
      color: "#10b981",
      voicePitch: 0.95,
      avatarHero: "jacek",
      mood: "Meal-prep & Espresso",
      lines: [
        "Słuchajcie — zanim zejdziemy na finałowy sprint, mam ciepłe pudełko kurczaka z ryżem i świeżo zaparzone espresso.",
        "Pięć minut bez telefonów czyni cuda dla głowy i serwera!"
      ],
      choices: [
        {
          label: "Chwila relaksu dla całej piątki",
          tone: "Morale ☕",
          effectHint: "100% Energii ekipy • −7% Stres • +5 pkt",
          reply: "No i to rozumiem! Od razu lżej na głowie — ruszamy na końcówkę zmiany!",
          effects: { energyAll: 100, stress: -7, budget: 5 },
          flag: "team_coffee"
        }
      ]
    },

    dlg_side_kinga_plotki: {
      speaker: "Kinga",
      unit: "Biuro Organizacji • Recepcja",
      color: "#ec4899",
      voicePitch: 1.38,
      mood: "Cynk z korytarza",
      lines: [
        "Szybki update! Dyrektor wyszedł z porannej rozmowy w całkiem niezłym humorze — chyba kawa w końcu zadziałała.",
        "Jeśli wejdziecie na finałową naradę ze spokojem i bez zwalania winy, macie duże szanse na podwyżkę budżetu IT!"
      ],
      choices: [
        {
          label: "„Złoto, Kinga! Dzięki za podpowiedź”",
          tone: "Cynk 💬",
          effectHint: "−9% Stres • +10 pkt",
          reply: "Polecam się na każdy piątek! Trzymam kciuki za ekipę!",
          effects: { stress: -9, budget: 10 },
          flag: "kinga_update"
        }
      ]
    }
  },

  ENDINGS: {
    secret: {
      badge: "SEKRETNE ZAKOŃCZENIE",
      title: "Złota Odznaka Cyber-Centrali",
      subtitle: "Zebraliście wszystkie 5/5 tropów, zabezpieczyliście pendrive z Kadr, powiedzieliście prawdę Audytorowi i uratowaliście zarówno przetarg DW 634, jak i całą sieć MZDW.",
      condition: "5/5 tropów, dowód USB, brak blefu i Audyt ≥90%",
      grade: "S+"
    },
    legends: {
      badge: "ZAKOŃCZENIE: ZESPÓŁ",
      title: "Legendy z ul. Kolejowej",
      subtitle: "Dyrektor zatwierdził podwyżki budżetu dla działu IT, a cała piątka wyszła punktualnie o 15:30 z uniesionymi głowami.",
      condition: "Wybór finałowy [1] w pokoju 105",
      grade: "S"
    },
    diplomats: {
      badge: "ZAKOŃCZENIE: LOJALNOŚĆ",
      title: "Dyplomacja na medal",
      subtitle: "Księgowa Ewa uniknęła dyscyplinarki i obiecała piec domowy sernik dla działu IT w każdy piątek do końca roku.",
      condition: "Wybór finałowy [2] w pokoju 105",
      grade: "A+"
    },
    corpo: {
      badge: "ZAKOŃCZENIE: KLASYK",
      title: "Mistrzowie korpo-dyplomacji",
      subtitle: "„Globalna aktualizacja z centrali” przeszła bez jednego pytania. Mirek zdążył nawet na spokojną ostatnią fajkę przed wyjściem.",
      condition: "Wybór finałowy [3] w pokoju 105",
      grade: "A"
    }
  }
};
