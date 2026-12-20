// Prolog według scen P.01–P.04 scenariusza 4.5.
(function (S) {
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
      summary: "Przywitaj się z zespołem i sprawdź poranną kolejkę zgłoszeń oraz mapę pięter.",
      actionLabel: "Zacznij odprawę",
      kind: "dialogue",
      dialogueId: "dlg_p01",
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
      summary: "Sprawdź poranne zgłoszenia albo idź dalej. W holu przy automacie z kawą zatrzymuje cię dyrektor Wolski.",
      actionLabel: "Porozmawiaj z Wolskim",
      kind: "dialogue",
      dialogueId: "dlg_p02",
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
      // Efekty obecnego silnika dla wartości początkowych. Scena docelowo ustawia S i M bezwzględnie.
      reward: { S: -50, M: -25 },
      setParams: { S: 20, M: 45 },
      // Następnik i01 zostanie dopisany wraz z Aktem I.
      next: []
    }
  );

  Object.assign(S.DIALOGUES, {
    dlg_p01: {
      speaker: "Daniel",
      unit: "Dział IT",
      avatarHero: "daniel",
      lines: [
        "08:05. Pachnie tanią kawą i mokrym asfaltem. Na monitorze czekają „Internet nie działa” od trzech tygodni, „Mysz sama się rusza” i „Drukarka udaje, że mnie nie zna”.",
        "Na szafie wisi krzywa kartka: „NIE CHOWAĆ TU ZŁOMU. MACIEK 2, TO DO CIEBIE”.",
        "Mirek: Kto zmienił nazwę sieciową drukarki w 502 na „Skarbonka”?",
        "Maciek 2: To nie ja. Ja bym wpisał „Niszczarka budżetu”.",
        "Jacek: Jak skończycie audyt nazewnictwa, mam tu trzydzieści alertów SNMP z urządzenia, które od pół roku leży w magazynie bez zasilacza.",
        "Daniel: Dzień dobry, panowie. Kawa jest, tickety są, audyt za dwie godziny. Na razie nikt nie umiera, więc proszę bez rewolucji.",
        "Maciek 2 proponuje zakład o kawę. Wygrywa ten, kto pierwszy zamknie trzy poranne zgłoszenia."
      ],
      choices: [{ label: "Sprawdź zgłoszenia i mapę pięter", tone: "Odprawa" }]
    },
    dlg_p02: {
      speaker: "Wolski",
      unit: "Dyrekcja",
      lines: [
        "Wolski zatrzymuje cię przy automacie z kawą.",
        "Wolski: Dzisiaj posiedzenie. Nie chcę, żeby ktoś was gonił z podpisami bez podstaw. Jak zobaczycie ryzyko, zgłaszajcie wprost.",
        "Maciek 2: To ja zgłaszam, że automat zjadł mi piątaka.",
        "Wolski: To akurat sprawa dla rady nadzorczej."
      ],
      choices: [{ label: "Zakończ poranne zgłoszenia", tone: "Dalej" }]
    },
    dlg_p02a: {
      speaker: "Basia",
      unit: "Księgowość",
      lines: [
        "Basia nie może wydrukować zestawienia kosztów F-042. W kolejce wciąż widać wydruk, a pokrywa podajnika jest niedomknięta."
      ],
      choices: [{
        label: "Sprawdź kolejkę, domknij pokrywę i wznów bufor",
        tone: "Naprawa",
        flag: "F042_WYDRUK",
        reply: "Basia: Wydrukowało? Matko, cud!\nMaciek 1: Nie cud, pani Basiu, tylko niedomknięta pokrywa.\nBasia: To wpisz w systemie, że pokrywa czyni cuda. Jak zwykle ratujecie mi życie.\nBasia chowa wydruk F-042 do teczki."
      }]
    },
    dlg_p02b: {
      speaker: "Kinga",
      unit: "Recepcja",
      lines: [
        "Kinga prosi o sprawdzenie rzutnika przed prezentacją. Po sprawdzeniu sprzętu wracasz do recepcji.",
        "Kinga: Słuchaj, a Daniel dzisiaj zostaje do końca dnia?",
        "Maciek 1: Coś się dzieje? Chcesz zgłosić awarię?",
        "Kinga: Nie, skąd. Dyrektor Wolski pytał, czy cały wasz dział jest dziś na miejscu."
      ],
      choices: [
        {
          label: "Sprawdź kalendarz recepcji",
          tone: "Obserwacja",
          clue: "E01",
          // Obecny unlockClue nie nalicza D. Przy wdrożeniu L4 karta zastąpi ten dodatek.
          reward: { D: S.CLUES.E01.value },
          reply: "„Audyt, 10:00” oraz „Okno serwisowe K-17, 08:30”. Przy oknie nie wpisano nazwiska technika ani akceptacji IT."
        },
        { label: "Zamknij zgłoszenie", tone: "Dalej" }
      ]
    },
    dlg_p02c: {
      speaker: "Mirek",
      unit: "Serwerownia",
      avatarHero: "mirek",
      lines: [
        "Mirek prosi o zinwentaryzowanie trzech nieopisanych kabli przy szafie R2.",
        "Maciek 2: R2-P14 to szafa R2, port 14 na patchpanelu.",
        "Mirek: Na naklejce masz całą prawdę o sieci. Tylko w tym budynku nikt nie umie czytać ze zrozumieniem."
      ],
      choices: [{
        label: "Zapisz oznaczenia trzech kabli",
        tone: "Inwentaryzacja",
        reply: "Maciek 2: Zgłoszenie zamknięte. Umiejętność czytania wdrożona na produkcję."
      }]
    },
    dlg_p03: {
      speaker: "Jacek",
      unit: "Serwerownia",
      avatarHero: "jacek",
      lines: [
        "09:12. Na tablicy ogłoszeń wisi komunikat: „NADZWYCZAJNE POSIEDZENIE WS. REORGANIZACJI — DZIŚ, 17:00”. Spod niego wystaje oderwany róg kartki z nagłówkiem „Ocena gotowości IT”.",
        "W serwerowni Jacek patrzy na nieregularne skoki ruchu SMB. Wyglądają jak masowe indeksowanie udziałów. Daniel odkłada słuchawkę.",
        "Daniel: Wolski dzwonił. Chce do południa raportu gotowości, powiedział, że przyjmie też listę zastrzeżeń. Zobaczymy, czy naprawdę.",
        "Jacek: Bez wyników audytu? Po tym, jak dwa tygodnie temu obcięli nam okno na aktualizacje?",
        "Daniel: Nie podpiszę pustego papieru. Jeszcze by mi nad nazwiskiem dopisali, że ręczę własną głową za serwer z 2016 roku."
      ],
      choices: [{ label: "Wróć do Bazy IT", tone: "Dalej" }]
    },
    dlg_p04: {
      speaker: "Daniel",
      unit: "Dział IT",
      avatarHero: "daniel",
      lines: [
        "09:19. Radio milknie. Na ekranach Zabbixa przybywa czerwonych alertów. Rozszerzenia plików zmieniają się na .locked.",
        "!!! SYSTEM ZABLOKOWANY — DANE ZASZYFROWANE !!!",
        "TWOJE PLIKI ZNAJDUJĄ SIĘ POD KONTROLĄ ZEWNĘTRZNEJ GRUPY.",
        "PANEL DESZYFROWANIA: NIEDOSTĘPNY. NIE WYŁĄCZAJ KOMPUTERA.",
        "OCZEKUJ NA DALSZE INSTRUKCJE. CZAS UCIEKA: 07:41:00",
        "W Bazie IT dzwonią wszystkie telefony naraz. Basia z księgowości. Kinga z recepcji. Maciek 2 blednie i nie może złapać oddechu.",
        "Maciek 2: To leci po wszystkim… po księgowości, po udziałach, po całości! Zaraz przyjdą z góry i powiedzą, że to przez nas, że ja coś kliknąłem… To koniec, rozumiecie?!",
        "Maciek 2 robi trzy kroki do szafy na sprzęt, wchodzi między kartony z kablami i zatrzaskuje drzwiczki.",
        "Mirek: No cóż. Chyba właśnie dokonał fizycznej segmentacji personelu.",
        "Daniel: Mirek, daruj sobie. Konkrety! Jacek — zabezpieczasz stan maszyn, Mirek — ograniczasz ruch. Maciek — raport zakresu. Żadnego przypadkowego resetowania urządzeń; jeśli trzeba powstrzymać aktywne szkody, uzgadniamy decyzję i dokumentujemy ją. Najpierw zatrzymujemy krwawienie. Winnych znajdziemy potem."
      ],
      choices: [
        { label: "Wchodzę w to, tniemy WAN", tone: "Decyzja", flag: "GODZINA_ZERO" },
        { label: "Daj mi dostęp do konsoli, lecimy po kolei", tone: "Decyzja", flag: "GODZINA_ZERO" },
        { label: "To nie wygląda na przypadek, Daniel", tone: "Decyzja", flag: "GODZINA_ZERO" }
      ]
    }
  });
})(window.MZDW_STORY);
