// Dane kampanii według Założeń i Aneksów A–B scenariusza 4.5.
window.MZDW_STORY = {
  TITLE: "Operacja Czarna Lista",

  ACTS: [
    // Numery są kolejne dla silnika. null oznacza brak wspólnej godziny w scenariuszu.
    {
      num: 1,
      id: "prolog",
      title: "Pozorna rutyna i godzina zero",
      timeStart: 8 * 60 + 5,
      timeEnd: 9 * 60 + 19,
      summary: "Zwykły poranek w dziale IT kończy się paraliżem firmy."
    },
    {
      num: 2,
      id: "akt1",
      title: "Zabezpieczenie systemów bez zacierania śladów",
      timeStart: 9 * 60 + 19,
      timeEnd: null,
      summary: "Zespół odcina zagrożone systemy, zabezpiecza ślady i ustala zasięg awarii."
    },
    {
      num: 3,
      id: "akt2",
      title: "W głąb kodu i infrastruktury",
      timeStart: null,
      timeEnd: 13 * 60 + 8,
      summary: "Logi i odzyskane materiały pomagają ustalić kolejność zdarzeń. Zespół sprawdza kopie zapasowe."
    },
    {
      num: 4,
      id: "akt3",
      title: "Podwójny agent",
      // III.01 przeplata się z Aktem I. Godzina 13:08 dotyczy sceny III.02.
      timeStart: null,
      timeEnd: 13 * 60 + 40,
      summary: "Słowa Kingi przestają się zgadzać z chronologią zdarzeń."
    },
    {
      num: 5,
      id: "akt3b",
      title: "Wróg wewnątrz",
      timeStart: 13 * 60 + 40,
      timeEnd: 15 * 60 + 4,
      summary: "Administracja obarcza IT winą. Zespół wybiera między wejściem po cichu a oficjalnym audytem."
    },
    {
      num: 6,
      id: "akt4",
      title: "Operacja „Po piętnastej”",
      timeStart: 15 * 60 + 4,
      timeEnd: 16 * 60 + 10,
      summary: "Zespół szuka dokumentów, które pozwolą zweryfikować ustalenia śledztwa."
    },
    {
      num: 7,
      id: "akt5",
      title: "Cyfrowa wendeta",
      timeStart: 16 * 60 + 10,
      timeEnd: null,
      summary: "Zespół sprawdza ustalenia i podejmuje decyzję przed posiedzeniem rady."
    },
    {
      num: 8,
      id: "epilog",
      title: "Dzień po",
      timeStart: null,
      timeEnd: null,
      summary: "Następnego dnia firma i dział IT mierzą się ze skutkami kryzysu."
    }
  ],

  CLUES: {
    E01: {
      id: "E01",
      icon: "📅",
      title: "Okno serwisowe K-17",
      desc: "Kalendarz recepcji: okno serwisowe K-17 bez nazwiska",
      value: 3,
      source: "Prolog / III.01"
    },
    E02: {
      id: "E02",
      icon: "📋",
      title: "Raport izolacji zewnętrznej",
      desc: "Raport zakresu i izolacji zewnętrznej",
      value: 5,
      source: "I.01"
    },
    E03: {
      id: "E03",
      icon: "📋",
      title: "Raport kwarantanny",
      desc: "Raport kwarantanny i zachowania dowodów",
      value: 5,
      source: "I.02"
    },
    E04: {
      id: "E04",
      icon: "📋",
      title: "Inwentaryzacja Maćka 2",
      desc: "Inwentaryzacja Maćka 2: wzorzec infekcji na stacjach K-17",
      value: 8,
      source: "Akt I (Zad. 3)"
    },
    E05: {
      id: "E05",
      icon: "🔎",
      title: "Anomalia M-27",
      desc: "Anomalia M-27 potwierdzona przez dwa źródła",
      value: 7,
      source: "II.01"
    },
    E06: {
      id: "E06",
      icon: "🕒",
      title: "Oś L01–L06",
      desc: "Oś L01–L06; najwcześniejszy potwierdzony ślad",
      value: 12,
      source: "II.02"
    },
    E07: {
      id: "E07",
      icon: "🔎",
      title: "Wyjaśnienie L07",
      desc: "Wyjaśnienie L07: rozróżnienie automatu Job_Admin_Sync od Jacka",
      value: 4,
      source: "Akt II (Zad. 5)"
    },
    E08: {
      id: "E08",
      icon: "📄",
      title: "Rejestr odzysku R-018",
      desc: "Rejestr odzysku R-018",
      value: 8,
      source: "II.03"
    },
    E09: {
      id: "E09",
      icon: "📋",
      title: "Raport walidacji kopii offline",
      desc: "Raport walidacji backupów offline i odtworzenia usług",
      value: 8,
      source: "Akt II (Zad. 7)",
      valueAfterError: 5
    },
    E10: {
      id: "E10",
      icon: "📝",
      title: "Notatka i fragment rozmowy",
      desc: "Notatka i fragment rozmowy / relacja świadka",
      value: 7,
      source: "III.01–02",
      // E10a i E10b rozlicza się osobno. Relacja świadka zastępuje fragment rozmowy.
      parts: {
        E10a: { title: "Notatka", value: 2, source: "III.01" },
        E10b: { title: "Fragment rozmowy", value: 5, witnessValue: 3, source: "III.02" }
      }
    },
    E11: {
      id: "E11",
      icon: "🗣️",
      title: "Dobrowolne wyjaśnienie Kingi",
      desc: "Dobrowolne wyjaśnienie i harmonogram K-17",
      value: 8,
      source: "III.04",
      scenarioId: "E11a"
    },
    E12: {
      id: "E12",
      icon: "📄",
      title: "Różnica F-042",
      desc: "Różnica F-042: 420 tys. zł",
      value: 8,
      source: "III.05"
    },
    E13: {
      id: "E13",
      icon: "📄",
      title: "Formularz CZ-L-01",
      desc: "Formularz CZ-L-01 („Czarna_lista_v3” datowana na 19.12)",
      value: 8,
      source: "Akt III B.01"
    },
    E14: {
      id: "E14",
      icon: "🔎",
      title: "Fałszywka Z-099",
      desc: "Obalenie fałszywki Z-099 próbującej wrobić Jacka",
      value: 8,
      source: "Akt III B.02"
    },
    E15: {
      id: "E15",
      icon: "✉️",
      title: "Oryginał F-042-P i mail Marciniak",
      desc: "Oryginał F-042-P + mail Marciniak o wycięciu straty 420 tys. zł",
      value: 12,
      source: "Akt IV (Zad. 10)"
    },
    E16: {
      id: "E16",
      icon: "📄",
      title: "Projekt uchwały M-20",
      desc: "Projekt uchwały M-20 sprzedaży Brzeg Partnerzy (warunek incydentu)",
      value: 12,
      source: "Akt IV (Zad. 10)"
    },
    E17: {
      id: "E17",
      icon: "📁",
      title: "Pełne WS-31 i karta M-27",
      desc: "Pełne WS-31 i karta M-27",
      value: 18,
      source: "IV-A/B, IV.06"
    },
    E18: {
      id: "E18",
      icon: "📄",
      title: "Plik źródłowy Czarna_lista_v3",
      desc: "Źródłowy plik Czarna_lista_v3 z adnotacją „po incydencie”",
      value: 8,
      source: "Akt IV (Zad. 10)"
    },
    E19: {
      id: "E19",
      icon: "📁",
      title: "Pakiet ze zweryfikowanymi źródłami",
      desc: "Pakiet z niezależnie zweryfikowanymi źródłami",
      value: 8,
      source: "IV-B / V.01"
    },
    E20: {
      id: "E20",
      icon: "📎",
      title: "Drugi egzemplarz",
      desc: "Załącznik „Drugi egzemplarz — Centrala / S.” (odblokowuje D)",
      value: 5,
      source: "Akt IV (Zad. 10)"
    },
    E21: {
      id: "E21",
      icon: "🔑",
      title: "Profile VPN administracji",
      desc: "Profile VPN i poświadczenia domowych PC administracji. Odblokowują ścieżkę B.",
      value: null,
      source: "IV-A",
      isEvidence: false
    },
    E22: {
      id: "E22",
      icon: "📋",
      title: "Kategorie ekspozycji",
      desc: "Rozłączne kategorie ekspozycji: 13,12 mln zł",
      value: 10,
      source: "III.06 / IV"
    },
    E23: {
      id: "E23",
      icon: "📄",
      title: "Protokół niezgodności",
      desc: "Protokół niezgodności z raportem",
      value: 5,
      source: "B.03a"
    },
    E24: {
      id: "E24",
      icon: "🗣️",
      title: "Późniejsze wyjaśnienie Kingi",
      desc: "Późniejsze dobrowolne wyjaśnienie Kingi",
      value: 6,
      source: "IV.07"
    }
  },

  QUESTS: [],
  DIALOGUES: {},

  // Aneks B: najpierw główny wynik E/B/A/C/E, potem opcjonalne D. E.06 uruchamia się zawsze.
  // PAKIET: zweryfikowane E06, E15, E16, pełne E17 i E19, po poprawieniu błędnej dedukcji.
  // WENDETA oznacza potwierdzony odwet. Zdobycie E21 tylko udostępnia ścieżkę B.
  ENDINGS: {
    A: {
      badge: "ZAKOŃCZENIE A",
      title: "Sprawiedliwość",
      subtitle: "Posiedzenie odroczono. Trwa niezależne wyjaśnianie incydentu i dokumentów sprzedaży.",
      condition: "PAKIET i D ≥ 65 przy braku WENDETY. INFILTRACJA i WYKRYCIE modyfikują epilog.",
      grade: "A"
    },
    B: {
      badge: "ZAKOŃCZENIE B",
      title: "Zimna wygrana",
      subtitle: "Rada odracza głosowanie. Odwet i dokumenty podlegają niezależnej ocenie.",
      condition: "WENDETA oraz PAKIET i D ≥ 65.",
      grade: "B"
    },
    C: {
      badge: "ZAKOŃCZENIE C",
      title: "Pyrrusowe zwycięstwo",
      subtitle: "Kluczowe usługi działają. Część danych nadal trzeba odtworzyć, a rada rozważa dalsze wyjaśnienia.",
      condition: "Brak WENDETY, niespełniony warunek sukcesu (PAKIET i D ≥ 65) oraz spełniony warunek operacyjny: S ≥ 65 lub (S ≥ 55 i Z ≥ 55).",
      grade: "C"
    },
    D: {
      badge: "ROZSZERZONY EPILOG D",
      title: "Druga lista",
      subtitle: "Załącznik przekazany Iwonie otwiera trop w centrali.",
      condition: "Nakładka na A lub B. Wymaga E20_PRZEKAZANE i spełnienia warunku V.07 (E20 oraz powiązanie E06, E16 i E17).",
      grade: "D"
    },
    E: {
      badge: "ZAKOŃCZENIE E",
      title: "Kozły ofiarne",
      subtitle: "Rada odsuwa dział IT od części obowiązków. Na drzwiach pojawia się kartka „Wsparcie zewnętrzne”.",
      condition: "Najpierw sprawdź warunek sukcesu (PAKIET i D ≥ 65). Jeśli nie jest spełniony, wynik E następuje przy WENDECIE lub przy niespełnieniu warunku operacyjnego. Warunek operacyjny to S ≥ 65 lub (S ≥ 55 i Z ≥ 55).",
      grade: "E"
    }
  }
};
