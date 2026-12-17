// ============================================================================
// DZIAŁ IT: OPERACJA PIĄTEK — Kinowe Cut-Scenki 3D (6 sekwencji)
// Ujęcia używają rzeczywistej geometrii Centrali MZDW z płynnym ruchem kamery!
// ============================================================================

window.MZDW_CUTSCENES = {
  cs_intro: {
    id: "cs_intro",
    tag: "AKT 1 • 07:30 • CENTRALA MZDW",
    title: "Poranek przy ul. Kolejowej",
    shots: [
      {
        duration: 4.8,
        floor: 0,
        floors: [],
        fromPos: [23.0, 6.2, 34.0],
        toPos: [16.8, 2.8, 26.8],
        fromLook: [10.0, 3.8, 16.0],
        toLook: [12.5, 1.35, 22.8],
        speaker: "Narrator",
        color: "#fbbf24",
        text: "Piątek, 07:30. Centrala MZDW wygląda spokojnie — Mirek już zdążył wyskoczyć na pierwszą fajkę pod wiatę przed budynkiem."
      },
      {
        duration: 4.6,
        floor: 1,
        floors: [1],
        fromPos: [-1.8, 2.05, -5.2],
        toPos: [0.6, 1.72, -6.5],
        fromLook: [2.45, 1.25, -8.15],
        toLook: [2.45, 1.22, -8.15],
        speaker: "Kinga",
        color: "#ec4899",
        text: "Jednak od samego rana przy recepcji w 104 kręcą się dziwni goście... i ktoś zostawił czerwoną teczkę."
      },
      {
        duration: 4.5,
        floor: 5,
        floors: [5],
        fromPos: [-22.4, 2.05, 10.6],
        toPos: [-19.4, 1.68, 9.0],
        fromLook: [-17.6, 1.22, 7.6],
        toLook: [-17.8, 1.26, 7.6],
        speaker: "Daniel",
        color: "#f59e0b",
        text: "Maciek, dobrze że jesteś. Podejdź do mnie w 501 — ustalimy plan, zanim cały urząd się obudzi."
      }
    ]
  },

  cs_act2: {
    id: "cs_act2",
    tag: "AKT 2 • 09:05 • PRZELEWY I PALARNIA",
    title: "Trop z odwrotu mapy",
    shots: [
      {
        duration: 4.6,
        floor: 0,
        floors: [],
        fromPos: [17.4, 2.2, 27.6],
        toPos: [14.8, 1.62, 24.5],
        fromLook: [12.5, 1.32, 22.8],
        toLook: [12.5, 1.35, 22.8],
        speaker: "Narrator",
        color: "#a855f7",
        text: "Dopisek „sprawdź fakturę ZUS przed 14:55” zmienia zwykły piątek w śledztwo. Pora ściągnąć Mirka z Palarni na dworze."
      },
      {
        duration: 4.2,
        floor: 2,
        floors: [2],
        fromPos: [-8.5, 1.88, 4.7],
        toPos: [-12.4, 1.68, 5.1],
        fromLook: [-13.2, 1.32, 8.0],
        toLook: [-13.2, 1.28, 8.6],
        speaker: "Księgowa Ewa",
        color: "#be185d",
        text: "Na drugim piętrze w Finansach (201) zaraz rusza paczka przelewów — nie mamy czasu do stracenia!"
      }
    ]
  },

  cs_act3: {
    id: "cs_act3",
    tag: "AKT 3 • 11:00 • SERWEROWNIA 520",
    title: "Duch w Serwerowni",
    shots: [
      {
        duration: 4.8,
        floor: 5,
        floors: [5],
        fromPos: [-10.0, 2.05, 2.8],
        toPos: [-12.0, 1.66, 2.2],
        fromLook: [-12.2, 1.22, -2.0],
        toLook: [-12.2, 1.25, -2.2],
        speaker: "Jacek",
        color: "#10b981",
        text: "Coś dziwnego zaczęło zżerać RAM na Node 1 w Serwerowni 520! Najpierw telefon z Ciechanowa w 501, potem ratujemy klaster."
      }
    ]
  },

  cs_act4: {
    id: "cs_act4",
    tag: "AKT 4 • 12:30 • AUDYT I PRZETARG",
    title: "Czerwona teczka i 14:55",
    shots: [
      {
        duration: 4.4,
        floor: 1,
        floors: [1],
        fromPos: [6.4, 1.88, 4.6],
        toPos: [11.8, 1.66, 4.9],
        fromLook: [13.2, 1.35, 8.1],
        toLook: [13.2, 1.3, 8.5],
        speaker: "Audytor IOD",
        color: "#94a3b8",
        text: "Na pierwszym piętrze czeka Audytor IOD w pokoju 107. Każde zabezpieczone źródło dowodowe może zmienić wynik kontroli."
      },
      {
        duration: 4.2,
        floor: 2,
        floors: [2],
        fromPos: [4.8, 1.88, 4.7],
        toPos: [7.1, 1.66, 5.1],
        fromLook: [7.3, 1.28, 8.4],
        toLook: [7.3, 1.22, 8.8],
        speaker: "Pan Tomek",
        color: "#6366f1",
        text: "A w Zamówieniach (202) tyka zegar przed publikacją przetargu DW 634!"
      }
    ]
  },

  cs_act5: {
    id: "cs_act5",
    tag: "AKT 5 • 14:20 • FINAŁ",
    title: "Ostatnia prosta przed 15:30",
    shots: [
      {
        duration: 4.4,
        floor: 2,
        floors: [2],
        fromPos: [-10.8, 2.0, 5.4],
        toPos: [-12.9, 1.66, 6.2],
        fromLook: [-13.2, 1.25, 8.9],
        toLook: [-13.2, 1.22, 9.0],
        speaker: "Daniel",
        color: "#ef4444",
        text: "To ostatni zryw „Faktury Widmo” w pokoju 201! Cała ekipa musi zadziałać jak dobrze naoliwiona maszyna."
      },
      {
        duration: 4.2,
        floor: 1,
        floors: [1],
        fromPos: [4.5, 1.88, 4.6],
        toPos: [7.0, 1.66, 5.1],
        fromLook: [7.3, 1.32, 8.6],
        toLook: [7.3, 1.28, 8.8],
        speaker: "Dyrektor",
        color: "#38bdf8",
        text: "Zarząd Województwa czeka w gabinecie 105. Przyjdźcie na pierwsze piętro, kiedy tylko odetniecie infekcję!"
      }
    ]
  },

  cs_coffee_break: {
    id: "cs_coffee_break",
    tag: "PRZERWA EKIPY • POKÓJ 501",
    title: "Kawa i pudełko Jacka",
    shots: [
      {
        duration: 4.0,
        floor: 5,
        floors: [5],
        fromPos: [-18.2, 2.0, 6.45],
        toPos: [-19.0, 1.82, 7.15],
        fromLook: [-21.0, 1.25, 7.25],
        toLook: [-21.0, 1.22, 7.2],
        speaker: "Jacek",
        color: "#10b981",
        text: "Dobra ekipa, pięć minut przerwy! Podzieliłem się kurczakiem z ryżem i świeżą kawą — wszyscy razem w Bazie IT."
      },
      {
        duration: 3.6,
        floor: 5,
        floors: [5],
        fromPos: [-23.4, 1.75, 7.8],
        toPos: [-22.6, 1.62, 7.3],
        fromLook: [-20.4, 1.25, 6.9],
        toLook: [-20.6, 1.25, 7.0],
        speaker: "Daniel",
        color: "#f59e0b",
        text: "Chwilka oddechu przed resztą dnia. A potem wracamy każdy na swoje piętro!"
      }
    ]
  },

  cs_outro: {
    id: "cs_outro",
    tag: "15:30 • KONIEC ZMIANY",
    title: "Centrala MZDW — Weekend!",
    shots: [
      {
        duration: 5.2,
        floor: 0,
        floors: [],
        fromPos: [4.5, 2.8, 20.5],
        toPos: [25.0, 11.5, 42.0],
        fromLook: [0.0, 5.5, 6.0],
        toLook: [0.0, 7.0, 2.0],
        speaker: "Narrator",
        color: "#fbbf24",
        text: "15:30 wybiło na zegarze w Centrali przy ul. Kolejowej. Przetarg DW 634 bezpieczny — zasłużyliście na spokojny weekend."
      }
    ]
  }
};
