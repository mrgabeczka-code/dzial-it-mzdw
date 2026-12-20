// Prolog według scen P.01–P.04 scenariusza 4.5.
(function (S) {
  S.PROLOGUE_SCREENS = {
    tickets: ["HELPDESK   /   ZGŁOSZENIA", "Internet nie działa", "Mysz sama się rusza", "Drukarka udaje, że mnie nie zna"],
    locked: ["SYSTEM ZABLOKOWANY", "DANE ZASZYFROWANE", ".locked", "CZAS UCIEKA   07:41:00"]
  };

  S.CUTSCENES = {
    cs_prolog: {
      tag: "PROLOG   /   08:05", title: "Baza IT   ·   501",
      shots: [
        { duration: 4, floor: 5, fov: 51,
          fromPos: [-18.5, 1.53, 7.87], toPos: [-19.05, 1.38, 7.92],
          fromLook: [-20.25, 1.12, 9.2], toLook: [-20.25, 1.05, 9.2],
          text: "Pachnie tanią kawą i mokrym asfaltem. Na monitorze czeka kolejka zgłoszeń." },
        { duration: 4.5, floor: 5, fov: 58,
          fromPos: [-17.2, 1.64, 7.15], toPos: [-17.65, 1.54, 7.22],
          fromLook: [-21.5, 1.32, 7.6], toLook: [-20.2, 1.4, 7.05],
          actors: [{ id: "daniel", action: "brief" }, { id: "mirek", action: "listen_nod" }],
          text: "Daniel zebrał zespół na poranną odprawę. Do audytu zostały dwie godziny." }
      ]
    },
    cs_zero: {
      tag: "09:19   /   501", title: "Godzina zero",
      shots: [
        { duration: 3.6, floor: 5, focusHero: "daniel", focusAngle: -0.22, focusDistFrom: 1.85, focusDistTo: 1.38,
          actors: [{ id: "daniel", action: "brief" }],
          text: "Jacek ma zapisać stan systemów. Mirek ogranicza ruch. Ty ustalasz zasięg ataku." },
        { duration: 3, floor: 5, blackout: true, focusHero: "daniel",
          speaker: "GODZINA ZERO", text: S.TITLE }
      ]
    }
  };

  const narration = (text, focus) => ({ speaker: "Narrator", text, focus });
  const heroLine = (avatarHero, speaker, text) => ({ avatarHero, speaker, text });
  const npcLine = (speaker, text) => ({ speaker, text });

  S.QUESTS.push(
    {
      id: "p01",
      act: 1,
      type: "main",
      order: 1,
      roomId: "f5_baza",
      npcName: "Daniel",
      locationHint: "501 Baza IT, 5. piętro",
      headline: "Zaloguj się do rzeczywistości",
      summary: "Jesteś Maćkiem 1. Spójrz na Daniela i rozpocznij odprawę. Potem możesz sprawdzić trzy poranne zgłoszenia.",
      actionLabel: "Rozpocznij odprawę z Danielem",
      kind: "dialogue",
      dialogueId: "dlg_p01",
      sceneHeroes: ["maciek", "daniel", "mirek", "jacek", "maciek2"],
      next: ["p02"]
    },
    {
      id: "p02",
      act: 1,
      type: "main",
      order: 2,
      roomId: "f0_recepcja",
      npcName: "Wolski",
      locationHint: "001 Hol główny, parter",
      headline: "Trzy zwykłe sprawy",
      summary: "Wybierz zgłoszenie i kliknij „Śledź”. Na miejscu użyj [G]. Rozmowa z dyrektorem Wolskim przy automacie z kawą w holu kończy poranek. Potem nie wrócisz już do tych zgłoszeń.",
      actionLabel: "Porozmawiaj z Wolskim",
      kind: "dialogue",
      dialogueId: "dlg_p02",
      sceneHeroes: ["maciek2"],
      next: ["p03"],
      advanceTime: 9 * 60 + 12,
      // Do obsłużenia w 1.6: premia łączna za B i C, rozliczana raz przy zamknięciu P.02.
      conditionalReward: { requireCompleted: ["p02b", "p02c"], effects: { M: 3 } }
    },
    {
      id: "p02a",
      act: 1,
      type: "side",
      order: 3,
      roomId: "f5_ploter",
      npcName: "Basia",
      locationHint: "502 Ploter, 5. piętro",
      headline: "Drukarka z charakterem",
      summary: "Basia próbuje wydrukować zestawienie kosztów F-042.",
      actionLabel: "Sprawdź drukarkę",
      kind: "dialogue",
      dialogueId: "dlg_p02a",
      availableAfter: "p01",
      expiresAfter: "p02",
      reward: { Z: 5 }
    },
    {
      id: "p02b",
      act: 1,
      type: "side",
      order: 4,
      roomId: "f1_recepcja_kinga",
      npcName: "Kinga",
      locationHint: "104 Recepcja Kingi, 1. piętro",
      headline: "Gość, którego nie ma",
      summary: "Kinga prosi o sprawdzenie rzutnika przed prezentacją. Przy ladzie jest kalendarz recepcji.",
      actionLabel: "Podejdź do Kingi",
      kind: "dialogue",
      dialogueId: "dlg_p02b",
      availableAfter: "p01",
      expiresAfter: "p02"
    },
    {
      id: "p02c",
      act: 1,
      type: "side",
      order: 5,
      roomId: "f5_serwerownia",
      npcName: "Mirek",
      locationHint: "520 Serwerownia, 5. piętro",
      headline: "Zaginiony patchcord",
      summary: "Zinwentaryzuj trzy nieopisane kable przy szafie R2 z pomocą Maćka 2.",
      actionLabel: "Sprawdź oznaczenia",
      kind: "dialogue",
      dialogueId: "dlg_p02c",
      sceneHeroes: ["mirek", "maciek2"],
      availableAfter: "p01",
      expiresAfter: "p02"
    },
    {
      id: "p03",
      act: 1,
      type: "main",
      order: 6,
      roomId: "f5_serwerownia",
      npcName: "Jacek",
      locationHint: "520 Serwerownia, 5. piętro",
      headline: "Pierwsza rysa",
      summary: "Na tablicy ogłoszeń pojawiła się zapowiedź nadzwyczajnego posiedzenia. W serwerowni Jacek patrzy na skoki ruchu SMB.",
      actionLabel: "Sprawdź, co widzi Jacek",
      kind: "dialogue",
      dialogueId: "dlg_p03",
      sceneHeroes: ["jacek", "daniel"],
      next: ["p04"],
      advanceTime: 9 * 60 + 19
    },
    {
      id: "p04",
      act: 1,
      type: "main",
      order: 7,
      roomId: "f5_baza",
      npcName: "Daniel",
      locationHint: "501 Baza IT, 5. piętro",
      headline: "Godzina zero",
      summary: "Radio milknie. Monitoring zgłasza awarie, a na ekranach pojawia się komunikat o zaszyfrowaniu danych.",
      actionLabel: "Zareaguj na awarię",
      kind: "dialogue",
      dialogueId: "dlg_p04",
      sceneHeroes: ["daniel", "mirek", "jacek", "maciek2"],
      // Efekty obecnego silnika dla wartości początkowych. Scena docelowo ustawia S i M bezwzględnie.
      reward: { S: -50, M: -25 },
      setParams: { S: 20, M: 45 },
      // Następnik i01 zostanie dopisany wraz z Aktem I.
      next: ["i01"]
    }
  );

  Object.assign(S.DIALOGUES, {
    dlg_p01: {
      speaker: "Daniel",
      unit: "Dział IT",
      avatarHero: "daniel",
      lines: [
        narration("„Internet nie działa” czeka na rozwiązanie już trzy tygodnie. Niżej w kolejce wiszą „Mysz sama się rusza” i „Drukarka udaje, że mnie nie zna”.", "screen501"),
        narration("Na szafie wisi krzywa kartka: „NIE CHOWAĆ TU ZŁOMU. MACIEK 2, TO DO CIEBIE”."),
        heroLine("mirek", "Mirek", "Kto zmienił nazwę sieciową drukarki w 502 na „Skarbonka”?"),
        heroLine("maciek2", "Maciek 2", "To nie ja. Ja bym wpisał „Niszczarka budżetu”."),
        heroLine("jacek", "Jacek", "Jak skończycie audyt nazewnictwa, mam tu trzydzieści alertów SNMP z urządzenia, które od pół roku leży w magazynie bez zasilacza."),
        heroLine("daniel", "Daniel", "Dzień dobry, panowie. Kawa jest, tickety są, audyt za dwie godziny. Na razie nikt nie umiera, więc proszę bez rewolucji."),
        heroLine("maciek2", "Maciek 2", "Zakład o kawę? Wygrywa ten, kto pierwszy zamknie trzy poranne zgłoszenia.")
      ],
      choices: [{ label: "Otwórz zgłoszenia w dzienniku [Q]", tone: "Odprawa" }]
    },
    dlg_p02: {
      speaker: "Wolski",
      unit: "Dyrekcja",
      lines: [
        narration("Wolski zatrzymuje cię przy automacie z kawą."),
        npcLine("Wolski", "Dzisiaj posiedzenie. Nie chcę, żeby ktoś was gonił z podpisami bez podstaw. Jak zobaczycie ryzyko, zgłaszajcie wprost."),
        heroLine("maciek2", "Maciek 2", "To ja zgłaszam, że automat zjadł mi piątaka."),
        npcLine("Wolski", "To akurat sprawa dla rady nadzorczej.")
      ],
      choices: [{ label: "Zakończ poranek i zamknij listę zgłoszeń", tone: "Dalej" }]
    },
    dlg_p02a: {
      speaker: "Basia",
      unit: "Księgowość",
      lines: [
        { ...narration("Basia nie może wydrukować zestawienia kosztów F-042."), action: "Sprawdź kolejkę wydruku" },
        { ...narration("F-042 wciąż czeka w kolejce. Drukarka sygnalizuje otwartą pokrywę podajnika."), action: "Domknij pokrywę" },
        narration("Pokrywa zatrzaskuje się. Teraz możesz wznowić wydruk.")
      ],
      choices: [{
        label: "Wznów bufor wydruku",
        tone: "Naprawa",
        flag: "F042_WYDRUK",
        reply: [
          npcLine("Basia", "Wydrukowało? Matko, cud!"),
          heroLine("maciek", "Maciek 1", "Nie cud, pani Basiu, tylko niedomknięta pokrywa."),
          npcLine("Basia", "To wpisz w systemie, że pokrywa czyni cuda. Jak zwykle ratujecie mi życie."),
          narration("Basia chowa wydruk F-042 do teczki.")
        ]
      }]
    },
    dlg_p02b: {
      speaker: "Kinga",
      unit: "Recepcja",
      lines: [
        { ...narration("Kinga prosi o sprawdzenie rzutnika przed prezentacją."), action: "Sprawdź rzutnik" },
        narration("Po sprawdzeniu sprzętu wracasz do recepcji."),
        npcLine("Kinga", "Słuchaj, a Daniel dzisiaj zostaje do końca dnia?"),
        heroLine("maciek", "Maciek 1", "Coś się dzieje? Chcesz zgłosić awarię?"),
        npcLine("Kinga", "Nie, skąd. Dyrektor Wolski pytał, czy cały wasz dział jest dziś na miejscu.")
      ],
      choices: [
        {
          label: "Sprawdź kalendarz recepcji",
          tone: "Obserwacja",
          clue: "E01",
          // Obecny unlockClue nie nalicza D. Przy wdrożeniu L4 karta zastąpi ten dodatek.
          reward: { D: S.CLUES.E01.value },
          reply: [
            narration("„Audyt, 10:00” oraz „Okno serwisowe K-17, 08:30”. Przy oknie nie wpisano nazwiska technika ani akceptacji IT.")
          ]
        },
        { label: "Zamknij zgłoszenie", tone: "Dalej" }
      ]
    },
    dlg_p02c: {
      speaker: "Mirek",
      unit: "Serwerownia",
      avatarHero: "mirek",
      lines: [
        { ...narration("Mirek prosi o zinwentaryzowanie trzech nieopisanych kabli przy szafie R2."), action: "Odczytaj naklejkę na patchpanelu" },
        heroLine("maciek2", "Maciek 2", "R2-P14 to szafa R2, port 14 na patchpanelu."),
        heroLine("mirek", "Mirek", "Na naklejce masz całą prawdę o sieci. Tylko w tym budynku nikt nie umie czytać ze zrozumieniem.")
      ],
      choices: [{
        label: "Zapisz oznaczenia trzech kabli",
        tone: "Inwentaryzacja",
        reply: [
          heroLine("maciek2", "Maciek 2", "Zgłoszenie zamknięte. Umiejętność czytania wdrożona na produkcję.")
        ]
      }]
    },
    dlg_p03: {
      speaker: "Jacek",
      unit: "Serwerownia",
      avatarHero: "jacek",
      lines: [
        narration("09:12. W drodze do serwerowni mijasz tablicę ogłoszeń. Wisi na niej komunikat: „NADZWYCZAJNE POSIEDZENIE WS. REORGANIZACJI — DZIŚ, 17:00”. Spod niego wystaje oderwany róg kartki z nagłówkiem „Ocena gotowości IT”."),
        narration("W serwerowni Jacek patrzy na nieregularne skoki ruchu SMB. Wyglądają jak masowe indeksowanie udziałów. Daniel odkłada słuchawkę."),
        heroLine("daniel", "Daniel", "Wolski dzwonił. Chce do południa raportu gotowości, powiedział, że przyjmie też listę zastrzeżeń. Zobaczymy, czy naprawdę."),
        heroLine("jacek", "Jacek", "Bez wyników audytu? Po tym, jak dwa tygodnie temu obcięli nam okno na aktualizacje?"),
        heroLine("daniel", "Daniel", "Nie podpiszę pustego papieru. Jeszcze by mi nad nazwiskiem dopisali, że ręczę własną głową za serwer z 2016 roku.")
      ],
      choices: [{ label: "Wróć do Bazy IT", tone: "Dalej" }]
    },
    dlg_p04: {
      speaker: "Daniel",
      unit: "Dział IT",
      avatarHero: "daniel",
      lines: [
        narration("09:19. Radio milknie. Na ekranach Zabbixa przybywa czerwonych alertów. Rozszerzenia plików zmieniają się na .locked.", "screen501"),
        narration("!!! SYSTEM ZABLOKOWANY — DANE ZASZYFROWANE !!!", "screen501"),
        narration("TWOJE PLIKI ZNAJDUJĄ SIĘ POD KONTROLĄ ZEWNĘTRZNEJ GRUPY.", "screen501"),
        narration("PANEL DESZYFROWANIA: NIEDOSTĘPNY. NIE WYŁĄCZAJ KOMPUTERA.", "screen501"),
        narration("OCZEKUJ NA DALSZE INSTRUKCJE. CZAS UCIEKA: 07:41:00", "screen501"),
        narration("W Bazie IT dzwonią wszystkie telefony naraz. Na helpdesk dzwonią Basia z księgowości i Kinga z recepcji. Maciek 2 blednie i nie może złapać oddechu.", "maciek2"),
        heroLine("maciek2", "Maciek 2", "To leci po wszystkim… po księgowości, po udziałach, po całości! Zaraz przyjdą z góry i powiedzą, że to przez nas, że ja coś kliknąłem… To koniec, rozumiecie?!"),
        narration("Maciek 2 robi trzy kroki do szafy na sprzęt, wchodzi między kartony z kablami i zatrzaskuje drzwiczki.", "maciek2"),
        heroLine("mirek", "Mirek", "No cóż. Chyba właśnie dokonał fizycznej segmentacji personelu."),
        heroLine("daniel", "Daniel", "Mirek, daruj sobie. Konkrety! Jacek — zabezpieczasz stan maszyn, Mirek — ograniczasz ruch. Maciek — raport zakresu. Żadnego przypadkowego resetowania urządzeń; jeśli trzeba powstrzymać aktywne szkody, uzgadniamy decyzję i dokumentujemy ją. Najpierw zatrzymujemy krwawienie. Winnych znajdziemy potem.")
      ],
      choices: [
        { label: "Wchodzę w to, tniemy WAN", tone: "Decyzja", flag: "GODZINA_ZERO" },
        { label: "Daj mi dostęp do konsoli, lecimy po kolei", tone: "Decyzja", flag: "GODZINA_ZERO" },
        { label: "To nie wygląda na przypadek, Daniel", tone: "Decyzja", flag: "GODZINA_ZERO" }
      ]
    }
  });
})(window.MZDW_STORY);
