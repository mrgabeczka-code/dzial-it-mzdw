// ============================================================================
// DZIAŁ IT: OPERACJA PIĄTEK — Kinowe Cut-Scenki 3D (6 sekwencji)
// Kadrowanie "Bliski Zachód" (teleobiektyw 38–46°, zbliżenia + żywe akcje postaci)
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
        fov: 40,
        fromPos: [14.1, 1.56, 20.6],
        toPos: [13.25, 1.52, 21.35],
        fromLook: [12.5, 1.48, 22.8],
        toLook: [12.5, 1.54, 22.8],
        actors: [{ id: "mirek", action: "smoke" }],
        speaker: "Narrator",
        color: "#fbbf24",
        text: "Piątek, 07:30. Centrala MZDW wygląda spokojnie — Mirek już zdążył wyskoczyć na pierwszą fajkę pod wiatę przed budynkiem."
      },
      {
        duration: 4.6,
        floor: 1,
        floors: [1],
        fov: 42,
        fromPos: [1.0, 1.55, -6.5],
        toPos: [1.55, 1.50, -6.95],
        fromLook: [2.45, 1.38, -8.15],
        toLook: [2.45, 1.42, -8.15],
        actors: [{ id: "Kinga", action: "type_glance" }],
        speaker: "Kinga",
        color: "#ec4899",
        text: "Jednak od samego rana przy recepcji w 104 kręcą się dziwni goście... i ktoś zostawił czerwoną teczkę."
      },
      {
        duration: 4.5,
        floor: 5,
        floors: [5],
        fov: 39,
        fromPos: [-19.4, 1.46, 7.95],
        toPos: [-18.75, 1.52, 7.75],
        fromLook: [-17.5, 1.48, 7.6],
        toLook: [-17.55, 1.52, 7.6],
        actors: [
          { id: "daniel", action: "brief" },
          { id: "maciek", action: "listen_nod" },
          { id: "maciek2", action: "check_watch" }
        ],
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
        fov: 38,
        fromPos: [11.65, 1.50, 20.85],
        toPos: [12.15, 1.54, 21.45],
        fromLook: [12.5, 1.50, 22.8],
        toLook: [12.5, 1.55, 22.8],
        actors: [{ id: "mirek", action: "smoke" }],
        speaker: "Narrator",
        color: "#a855f7",
        text: "Dopisek „sprawdź fakturę ZUS przed 14:55” zmienia zwykły piątek w śledztwo. Pora ściągnąć Mirka z Palarni na dworze."
      },
      {
        duration: 4.2,
        floor: 2,
        floors: [2],
        fov: 40,
        fromPos: [-12.25, 1.54, 7.15],
        toPos: [-12.75, 1.48, 7.65],
        fromLook: [-13.2, 1.38, 8.85],
        toLook: [-13.2, 1.42, 8.9],
        actors: [{ id: "Ewa", action: "argue" }],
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
        fov: 42,
        fromPos: [-11.45, 1.58, 0.75],
        toPos: [-11.95, 1.48, 0.05],
        fromLook: [-12.2, 1.42, -1.65],
        toLook: [-12.2, 1.46, -1.95],
        actors: [{ id: "jacek", action: "check_server" }],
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
        fov: 40,
        fromPos: [12.3, 1.54, 7.15],
        toPos: [12.85, 1.48, 7.65],
        fromLook: [13.2, 1.40, 8.85],
        toLook: [13.2, 1.44, 8.9],
        actors: [{ id: "Audytor", action: "read_doc" }],
        speaker: "Audytor IOD",
        color: "#94a3b8",
        text: "Na pierwszym piętrze czeka Audytor IOD w pokoju 107. Każde zabezpieczone źródło dowodowe może zmienić wynik kontroli."
      },
      {
        duration: 4.2,
        floor: 2,
        floors: [2],
        fov: 40,
        fromPos: [6.4, 1.52, 7.15],
        toPos: [6.95, 1.48, 7.65],
        fromLook: [7.3, 1.38, 8.85],
        toLook: [7.3, 1.44, 8.9],
        actors: [{ id: "Tomek", action: "phone" }],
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
        fov: 39,
        fromPos: [-12.35, 1.54, 7.15],
        toPos: [-12.85, 1.48, 7.65],
        fromLook: [-13.2, 1.40, 8.85],
        toLook: [-13.2, 1.45, 8.9],
        actors: [
          { id: "daniel", action: "brief" },
          { id: "Ewa", action: "argue" }
        ],
        speaker: "Daniel",
        color: "#ef4444",
        text: "To ostatni zryw „Faktury Widmo” w pokoju 201! Cała ekipa musi zadziałać jak dobrze naoliwiona maszyna."
      },
      {
        duration: 4.2,
        floor: 1,
        floors: [1],
        fov: 39,
        fromPos: [6.45, 1.46, 7.25],
        toPos: [6.95, 1.50, 7.75],
        fromLook: [7.3, 1.42, 8.85],
        toLook: [7.3, 1.46, 8.9],
        actors: [{ id: "Dyrektor", action: "brief" }],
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
        fov: 42,
        fromPos: [-18.9, 1.62, 6.7],
        toPos: [-19.45, 1.52, 7.05],
        fromLook: [-21.0, 1.38, 7.2],
        toLook: [-21.0, 1.42, 7.2],
        actors: [
          { id: "jacek", action: "drink_coffee" },
          { id: "maciek", action: "brief" },
          { id: "mirek", action: "smoke" },
          { id: "daniel", action: "listen_nod" },
          { id: "maciek2", action: "drink_coffee" }
        ],
        speaker: "Jacek",
        color: "#10b981",
        text: "Dobra ekipa, pięć minut przerwy! Podzieliłem się kurczakiem z ryżem i świeżą kawą — wszyscy razem w Bazie IT."
      },
      {
        duration: 3.6,
        floor: 5,
        floors: [5],
        fov: 40,
        fromPos: [-22.6, 1.54, 7.45],
        toPos: [-22.05, 1.50, 7.15],
        fromLook: [-20.5, 1.40, 7.0],
        toLook: [-20.6, 1.42, 7.0],
        actors: [
          { id: "daniel", action: "brief" },
          { id: "jacek", action: "drink_coffee" },
          { id: "maciek", action: "listen_nod" },
          { id: "mirek", action: "check_watch" },
          { id: "maciek2", action: "listen_nod" }
        ],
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
        fov: 46,
        fromPos: [6.0, 2.2, 20.5],
        toPos: [22.0, 9.5, 38.0],
        fromLook: [0.0, 4.5, 6.0],
        toLook: [0.0, 6.5, 2.0],
        actors: [
          { id: "mirek", action: "smoke" },
          { id: "maciek", action: "brief" }
        ],
        speaker: "Narrator",
        color: "#fbbf24",
        text: "15:30 wybiło na zegarze w Centrali przy ul. Kolejowej. Przetarg DW 634 bezpieczny — zasłużyliście na spokojny weekend."
      }
    ]
  }
};
