// Akt I według scen I.01–I.04 scenariusza 4.5.
(function (S) {
  const narration = (text, focus) => ({ speaker: "Narrator", text, focus });
  const hero = (id, speaker, text) => ({ avatarHero: id, speaker, text });
  const voice = (speaker, text) => ({ speaker, text });

  S.QUESTS.push(
    {
      id: "i01", act: 2, type: "main", order: 8, roomId: "f5_baza",
      locationHint: "501 Baza IT, 5. piętro", headline: "Globalne odcięcie",
      summary: "Na konsoli brzegowej odetnij WAN_ISP1, WAN_ISP2, VPN i zdalny serwis. LAN_CORE musi pozostać aktywny.",
      actionLabel: "Sprawdź konsolę brzegową", kind: "dialogue", dialogueId: "dlg_i01",
      sceneHeroes: ["daniel", "mirek", "jacek"], next: ["i01_komunikat"]
    },
    {
      id: "i01_komunikat", act: 2, type: "main", order: 9, roomId: "f5_baza",
      locationHint: "501 Baza IT, 5. piętro", headline: "Komunikat dla firmy",
      summary: "Wolski czeka na orientacyjny zakres incydentu. Ustal treść komunikatu z Danielem.",
      actionLabel: "Uzgodnij komunikat", kind: "dialogue", dialogueId: "dlg_i01_komunikat",
      sceneHeroes: ["daniel"], next: ["i02"], reward: { S: 10 },

    },
    {
      id: "i02", act: 2, type: "main", order: 10, roomId: "f5_serwerownia",
      locationHint: "520 Serwerownia, 5. piętro", headline: "Chirurgiczna izolacja",
      summary: "Odizoluj VLAN 20, 30 i 40. Zostaw IT_MGMT pod obserwacją i VAULT odłączony.",
      actionLabel: "Otwórz konsolę switcha core", kind: "dialogue", dialogueId: "dlg_i02",
      sceneHeroes: ["mirek", "jacek", "daniel"], next: ["i02_wsparcie"]
    },
    {
      id: "i02_wsparcie", act: 2, type: "main", order: 11, roomId: "f5_serwerownia",
      locationHint: "520 Serwerownia, 5. piętro", headline: "Priorytet wsparcia",
      summary: "Po izolacji zdecyduj, komu zespół pomoże w pierwszej kolejności.",
      actionLabel: "Wybierz priorytet", kind: "dialogue", dialogueId: "dlg_i02_wsparcie",
      sceneHeroes: ["mirek", "jacek", "daniel"], next: ["i03"], reward: { S: 18 },

    },
    {
      id: "i03", act: 2, type: "main", order: 12, roomId: "f5_baza",
      locationHint: "501 Baza IT, 5. piętro", headline: "Akcja „Szafa”",
      summary: "Daniel rozmawia z Maćkiem 2, który zamknął się w szafie. Pomóż mu wrócić do pracy.",
      actionLabel: "Podejdź do szafy", kind: "dialogue", dialogueId: "dlg_i03",
      sceneHeroes: ["daniel", "maciek2"], next: ["i03_raport"]
    },
    {
      id: "i03_raport", act: 2, type: "main", order: 13, roomId: "f5_baza",
      locationHint: "501 Baza IT, 5. piętro", headline: "Inwentaryzacja strat",
      summary: "Z Maćkiem 2 spisz stan stanowisk i porównaj go z porannym grafikiem serwisu K-17.",
      actionLabel: "Sporządź raport", kind: "dialogue", dialogueId: "dlg_i03_raport",
      sceneHeroes: ["maciek2"], next: ["i04"]
    },
    {
      id: "i_o2", act: 2, type: "side", order: 14, roomId: "f2_projekty",
      locationHint: "203 Projekty, 2. piętro", headline: "Excel ważniejszy niż życie",
      summary: "Marek szuka harmonogramu z zablokowanego pulpitu. Porównaj wydruk z 11 grudnia, wykaz kopii B2 i listę R-018.",
      actionLabel: "Sprawdź dostępne wersje", kind: "dialogue", dialogueId: "dlg_i_o2",
      availableAfter: "i03", expiresAfter: "i04"
    },
    {
      id: "i04", act: 2, type: "main", order: 15, roomId: "f5_serwerownia",
      locationHint: "520 Serwerownia, 5. piętro", headline: "Dlaczego nadal coś miga?",
      summary: "Mimo odcięcia WAN i reguł ACL ruch na głównym MikroTiku pulsuje co 15 sekund.",
      actionLabel: "Porównaj wykresy ruchu", kind: "dialogue", dialogueId: "dlg_i04",
      sceneHeroes: ["mirek", "jacek"], next: []
    }
  );

  Object.assign(S.DIALOGUES, {
    dlg_i01: {
      speaker: "Mirek", unit: "Dział IT", avatarHero: "mirek",
      lines: [
        narration("Mostor Edge Gateway. WAN_ISP1: 412 Mbps ruchu wychodzącego. WAN_ISP2: 18 Mbps. Tunele do oddziałów: 64 Mbps. Sesja zdalnego serwisu: svc_k17_maint."),
        narration("Ruch ze stacji nadal krąży wewnątrz. LAN_CORE daje zespołowi podgląd na sieć."),
        hero("mirek", "Mirek", "Odcinamy oba WAN-y, VPN i bramę zdalnego serwisu. Szkielet zostaje."),
        hero("jacek", "Jacek", "Na trzech stacjach szyfrowanie trwa mimo odcięcia internetu. Sprawdzamy, nie zgadujemy.")
      ],
      choices: [{ label: "Odłącz WAN_ISP1, WAN_ISP2, wg0-VPN i gw-REMOTE_SVC. Zostaw LAN_CORE", tone: "Izolacja", flag: "EDGE_ISOLATED" }]
    },
    dlg_i01_komunikat: {
      speaker: "Daniel", unit: "Dział IT", avatarHero: "daniel",
      lines: [
        hero("mirek", "Mirek", "Świat odcięty. Zamknęliśmy szczury w klatce. Problem w tym, że my też jesteśmy w tej klatce."),
        voice("Wolski", "Klienci pytają, co się stało. Dajcie mi orientacyjny zakres. Nie obiecujcie krótkiego terminu bez pewności."),
        hero("daniel", "Daniel", "Nie podniosę zewnętrznych usług w ciemno. Pokażę panu raport, uzgodnimy bezpieczną alternatywę.")
      ],
      choices: [
        { label: "Mamy incydent, izolujemy zagrożenie. Nie wyłączajcie komputerów. Przechodzimy na papier", tone: "Rzetelny", flag: "IA_RZETELNY", clue: "E02", reward: { Z: 10, P: 3, D: 5, rel: { ID: 5 } } },
        { label: "Chwilowa awaria, za 15 minut wszystko wróci", tone: "Uspokajający", flag: "IA_OBIETNICA", clue: "E02", reward: { Z: 4, D: 5 } },
        { label: "Zarząd żąda otwarcia sieci mimo infekcji", tone: "Konfrontacyjny", flag: "IA_KONFRONTACJA", clue: "E02", reward: { M: 3, P: 12, D: 5, rel: { ID: -5 } }, reply: [hero("daniel", "Daniel", "Trzymaj nerwy na wodzy.")] }
      ]
    },
    dlg_i02: {
      speaker: "Jacek", unit: "Serwerownia", avatarHero: "jacek",
      lines: [
        narration("Mirek trzyma rękę przy listwie zasilającej. Jacek łapie go za ramię."),
        hero("jacek", "Jacek", "Wyłączenie zasilania usuwa stan ulotny. Samo odcięcie sieci nie musi zatrzymać lokalnego szyfrowania."),
        hero("mirek", "Mirek", "A jak nie zatnę ruchu między działami, za pięć minut nie będzie czego ratować!"),
        hero("daniel", "Daniel", "Kwarantanna, obserwacja i zabezpieczenie dowodów tam, gdzie jest to możliwe. Kopie offline zostają odłączone."),
        narration("Konsola core: VLAN 10 IT_MGMT, VLAN 20 FINANSE, VLAN 30 OBSLUGA, VLAN 40 ADMINISTRACJA i odłączony VAULT.")
      ],
      choices: [{ label: "Izoluj VLAN 20, 30 i 40. Obserwuj IT_MGMT. Nie podłączaj VAULT", tone: "ACL", flag: "VLAN_QUARANTINE" }]
    },
    dlg_i02_wsparcie: {
      speaker: "Daniel", unit: "Serwerownia", avatarHero: "daniel",
      lines: [narration("Reguły kwarantanny blokują ruch boczny. Jacek zabezpiecza stan aktywnych procesów lokalnych.")],
      choices: [
        { label: "Najpierw księgowość", tone: "Wsparcie", flag: "IB_KSIEGOWOSC", clue: "E03", reward: { Z: 8, D: 5 } },
        { label: "Najpierw obsługa klienta i procedura awaryjna", tone: "Wsparcie", flag: "IB_OBSLUGA", clue: "E03", reward: { Z: 5, S: 5, D: 5 } },
        { label: "Najpierw pełne zrzuty pamięci", tone: "Dowody", flag: "IB_ZRZUTY", clue: "E03", reward: { D: 10, Z: -4 } }
      ]
    },
    dlg_i03: {
      speaker: "Daniel", unit: "Baza IT", avatarHero: "daniel",
      lines: [
        narration("Daniel kuca przy metalowej szafie. Stuka dwa razy w blachę."),
        hero("daniel", "Daniel", "Maciek. Słyszysz mnie?"),
        hero("maciek2", "Maciek 2", "Nie ma mnie. Jestem zapasowym zasilaczem UPS."),
        hero("daniel", "Daniel", "Potrzebuję człowieka, który spisze zainfekowane stanowiska po numerach inwentarzowych. Bez dotykania klawiatur. Otwórz, kiedy będziesz gotowy.")
      ],
      choices: [
        { label: "Idziemy razem. Jedno biurko na raz, pilnuję ci pleców", tone: "Wsparcie", flag: "SZAFA_A", reward: { M: 10, rel: { I2: 12 } } },
        { label: "Nikt poza tobą nie zna lepiej numerów stacji", tone: "Wsparcie", flag: "SZAFA_B", reward: { M: 6, rel: { I2: 8 } } },
        { label: "Wyłaź, nie rób wstydu przed działem", tone: "Nacisk", flag: "SZAFA_C", reward: { M: -10, rel: { I2: -15, ID: -5 } }, reply: [hero("daniel", "Daniel", "Maciek, dość. Tak nie rozmawiamy.")] }
      ]
    },
    dlg_i03_raport: {
      speaker: "Maciek 2", unit: "Obchód pięter", avatarHero: "maciek2",
      lines: [
        narration("Maciek 2 wychodzi z odciśniętym na policzku kartonem i bierze podkładkę."),
        narration("Księgowość: F-05 i F-07 czerwone, F-09 wyłączona wcześniej. Obsługa: E-02 czerwona, E-04 żółta, E-06 czysta. Administracja: A-01 i A-03 czerwone, A-04 czysta."),
        hero("maciek2", "Maciek 2", "F-05, F-07 i A-01 mają ten sam wpis serwisowy z 08:30: K-17. To nie szło losowo."),
        hero("maciek", "Maciek 1", "Zapisujemy wzorzec jako fakt do weryfikacji. Jeszcze nikogo nie wieszamy na słupie.")
      ],
      choices: [
        { label: "Zapisz korelację infekcji z oknem serwisowym K-17", tone: "Rzetelny raport", flag: "K17_KORELACJA", clue: "E04", reward: { M: 8, D: 8, rel: { IJ: 5 } } },
        { label: "Zapisz tylko zakres awarii, bez korelacji", tone: "Wstępny raport", flag: "K17_WSTEP" }
      ]
    },
    dlg_i_o2: {
      speaker: "Marek", unit: "Obsługa klienta",
      lines: [
        voice("Marek", "Ja go zapisywałem codziennie! Na pulpicie!"),
        hero("mirek", "Mirek", "Pulpit. Najpopularniejszy system kopii zapasowych w Polsce."),
        narration("Masz wydruk ostatniej wersji z 11 grudnia, wykaz kopii B2 i listę R-018. Nie ma podstaw do obietnicy odzysku całej pracy.")
      ],
      choices: [
        { label: "Potwierdź dostępne wersje i uzgodnij ręczne uzupełnienie", tone: "Rzetelnie", flag: "IO2_RECZNY", reward: { Z: 6, rel: { IJ: 4 } } },
        { label: "Obiecaj pełny odzysk bez podstaw", tone: "Obietnica", flag: "IO2_OBIETNICA", reward: { Z: 2 } },
        { label: "Zignoruj zgłoszenie", tone: "Odmowa", flag: "IO2_IGNORUJ", reward: { Z: -3 } }
      ]
    },
    dlg_i04: {
      speaker: "Mirek", unit: "Serwerownia", avatarHero: "mirek",
      lines: [
        narration("WAN jest odcięty, reguły ACL działają. Wykres na głównym MikroTiku nadal pulsuje co 15 sekund."),
        hero("mirek", "Mirek", "To nie ma prawa migać. A wygląda, jakby ktoś urządził sobie dyskotekę na moim core routerze."),
        hero("jacek", "Jacek", "Może zwykła anomalia wewnętrzna, może celowa. Siadamy do modelu ruchu i porównujemy raporty — bez zgadywania.")
      ],
      choices: [{ label: "Porównaj raporty i przejdź do analizy MikroTika", tone: "Dalej" }]
    }
  });
})(window.MZDW_STORY);
