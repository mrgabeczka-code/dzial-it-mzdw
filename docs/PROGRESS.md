# PROGRESS — kampania „Operacja Czarna Lista” w grze Dział IT (MZDW)

Legenda: `[ ]` do zrobienia · `[~]` w toku (dopisz agenta) · `[x]` zrobione.
Właściciel zadania: **AG** = Antigravity (silnik, 3D, UI, minigry), **CX** = Codex (fabuła w `story/`, walidator, review), **WŁ** = właściciel projektu.
Zasada: jedna sesja = jedno zadanie; od góry do dołu, chyba że zadanie jest zablokowane. Gałąź robocza: `czarna-lista`.

## Etap 0 — Przygotowanie (WŁ)
- [x] 0.1 WŁ — Commit zaległych zmian (`game.js`, `world3d.js`, `world_interact.js`), tag `punkt-20261220-przed-czarna-lista` i tag `kampania-operacja-piatek`, gałąź `czarna-lista`
- [x] 0.2 WŁ — Decyzje D1–D4 z `docs/ARCHITEKTURA.md` (sekcja 8); zapisz odpowiedzi poniżej w „Decyzje właściciela”

## Etap 1 — Fundament kampanii i Prolog
- [x] 1.1 AG — Weryfikacja `docs/ARCHITEKTURA.md` (tylko czytanie kodu): popraw rzeczy oznaczone [DO WERYFIKACJI], dopisz brakujące punkty zaczepienia (gdzie `story.js` jest używane, gdzie jest zegar, zapis, HUD, NPC). ZERO zmian w kodzie
- [x] 1.2 CX — `story/core.js`: `TITLE`, `ACTS` (godziny i tytuły z scenariusza), `ENDINGS` A–E (wg Aneksu B), `CLUES` E01–E24 (wg Aneksu A, pola `id, icon, title, desc, value, source`); uruchom walidator
- [x] 1.3 AG — W `index.html` załaduj `story/core.js` (+ pliki aktów, gdy będą) zamiast `story.js`; tryb kampanii bez losowych ticketów/dni tygodnia (wg D2); sterowanie wg D3
- [x] 1.4 AG — Parametry S, D, M, P, Z i relacje (ID, IJ, IM, I2, IK, II, IE) w `state`, nowe klucze w `effects` (`S,D,M,P,Z,rel`), warunki wyborów `requireFlag/requireRel/requireParam`, HUD parametrów (luki L1, L2, L5)
- [x] 1.5 CX — Prolog: `story/prolog.js` — zadania `p01`–`p04` i ich dialogi (scenariusz: P.01 Zaloguj się do rzeczywistości, P.02 Trzy zwykłe sprawy, P.03 Pierwsza rysa, P.04 Godzina zero)
- [x] 1.6 AG — Test Prologu w grze, poprawki silnika wynikłe z testu (minigry z P.02 itp.)
- [x] 1.7 CX — Review etapu: spójność ze scenariuszem, walidator, lista błędów do „Znane błędy”
- [x] 1.8 ZAMKNIĘCIE ETAPU — po „OK” właściciela: tag `punkt-20261220-prolog-czarna-lista`

- [x] 1.9 CX — Korekta spójności rozmówców, obecności postaci i opisów scen prologu po zgłoszeniu właściciela
- [x] 1.10 CX — Ustawienie zespołu przy starcie i doprecyzowanie wejścia w P.01
- [x] 1.11 CX — Reżyseria prologu, ruch ekipy i dziennik kampanii (Codex)
- [x] 1.12 CX — Ciągłość scen, kamera dialogowa, fotele i celowanie (Codex)

## Etap 2 — Akt I: Zabezpieczenie systemów bez zacierania śladów
- [x] 2.1 CX — `story/akt1.js`: I.01 Kill Switch, I.02 Chirurgiczna izolacja (VLAN i ACL), I.03 Akcja „Szafa” i inwentaryzacja strat (+ wybór I-O2 „Excel ważniejszy niż życie”), I.04 Przejście
- [ ] 2.2 AG — Minigry/zagadki Aktu I (Kill Switch, VLAN/ACL, szafa) wg opisów scen
- [ ] 2.3 AG — Tablica dowodów w pokoju IT: statusy kart, łączenie, kara za pochopne oskarżenie, D z sumy kart (L4)
- [ ] 2.4 CX — Dowody E01–E24: uzupełnij powiązania i wartości po testach tablicy
- [ ] 2.5 CX — Review + ZAMKNIĘCIE ETAPU (tag `…-akt1`)

## Etap 3 — Akt II: W głąb kodu i infrastruktury
- [ ] 3.1 CX — `story/akt2.js`: II.01 Pętla na MikroTiku, II.02 Logi dostępowe i fałszywy okup, II.03 Analiza artefaktów i zagadka odzysku, II.04 Dylemat backupów offline, II.05 Kawa dla żywych (opcjonalna)
- [ ] 3.2 AG — Minigry Aktu II
- [ ] 3.3 CX — Review + ZAMKNIĘCIE ETAPU (tag `…-akt2`)

## Etap 4 — Akt III i III B
- [ ] 4.1 CX — `story/akt3.js`: III.01–III.06 (przesłuchanie Kingi III.04, opcjonalna F-042 III.05, Ewa Marciniak III.06)
- [ ] 4.2 CX — `story/akt3b.js`: B.01–B.04 (B.03a protokół niezgodności, B.04 rozdroże „Po cichu” / „Na papier”)
- [ ] 4.3 AG — Nowi NPC (Wolski, Marciniak, Rudzki, Basia, Janusz, Iwona, pani Teresa) i trasy (L11); cutscenki zdrady na korytarzu
- [ ] 4.4 AG — Minigry/przesłuchanie Aktu III
- [ ] 4.5 CX — Review + ZAMKNIĘCIE ETAPU (tag `…-akt3`)

## Etap 5 — Akt IV: Operacja „Po piętnastej”
- [ ] 5.1 CX — `story/akt4.js`: Wariant A (IV.01A–IV.05A), Wariant B (IV.04B i kroki legalne), IV.06, IV.07
- [ ] 5.2 AG — Sekwencje napięcia: licznik akcji i patroli, tryb dostępności, obejście czytnika RFID, patrol Janusza (L10)
- [ ] 5.3 AG — Minigry wariantów A i B (hasło lokalne, wyścig o WS-31 itd.)
- [ ] 5.4 CX — Review + ZAMKNIĘCIE ETAPU (tag `…-akt4`)

## Etap 6 — Akt V i Epilog
- [ ] 6.1 CX — `story/akt5.js`: V.01 Ostateczna dedukcja, V.02 Narada, V.03 Kontr-payload, V.04–V.07 ścieżki A–D
- [ ] 6.2 CX — `story/epilog.js`: E.01–E.06 (zakończenia A, B, C, E, D + „Szafa”)
- [ ] 6.3 AG — Wybór zakończenia wg hierarchii z Aneksu B + modyfikatory epilogu (L6); ekran zakończeń
- [ ] 6.4 CX — Test przejścia wszystkich ścieżek i zakończeń (lista kontrolna z Aneksu C „Testy przebiegu”)
- [ ] 6.5 ZAMKNIĘCIE ETAPU (tag `…-akt5-epilog`)

## Etap 7 — Misje poboczne i wykończenie
- [ ] 7.1 CX — `story/aneks.js`: misje poboczne z Aneksu C (agent najpierw rozpisuje listę zadań w tym pliku)
- [ ] 7.2 AG — Punkty kontrolne i zapis gry (L9)
- [ ] 7.3 AG — Wykończenie: dźwięk, polish UI, wydajność
- [ ] 7.4 CX + AG — Wzajemny review końcowy, tag `punkt-RRRRMMDD-czarna-lista-1.0`

## Decyzje właściciela
- **D1 (mapowanie miejsc):** Zatwierdzone (2026-12-20) — nie przebudowujemy budynku; zmieniamy tylko nazwy miejsc w tekstach zgodnie z tabelą mapowania z `docs/ARCHITEKTURA.md` (sekcja 6).
- **D2 (losowe tickety, dni tygodnia, budżet, licznik audytu):** Zatwierdzone (2026-12-20) — w kampanii wyłączone (jeden dzień kryzysu); stara symulacja zostaje dostępna w trybie bez fabuły.
- **D3 (sterowanie):** Zatwierdzone (2026-12-20) — gracz steruje tylko Maćkiem 1; reszta ekipy (Daniel, Jacek, Mirek, Maciek 2) jako towarzysze sterowani przez grę.
- **D4 (stara kampania):** Zatwierdzone (2026-12-20) — stara kampania „Operacja Piątek” zostaje pod tagiem `kampania-operacja-piatek` i w `story.js`, nietknięta.

## Dziennik
<!-- najnowsze na dole -->
- 2026-12-20 [antigravity] 0.1 + 0.2 — Zrobione: utworzono gałąź `czarna-lista` i wpisano zatwierdzone przez właściciela decyzje D1–D4 w `docs/PROGRESS.md` | Pliki: `docs/PROGRESS.md` | Dalej: `1.1 AG` (weryfikacja `docs/ARCHITEKTURA.md`) oraz `1.2 CX` (`story/core.js`)
- 2026-12-20 [antigravity] 1.1 — Zrobione: zweryfikowano wszystkie punkty `[DO WERYFIKACJI]` w `docs/ARCHITEKTURA.md` (brak `localStorage`/`sessionStorage`, obecność 501 i 523 oraz brak metalowej szafy Maćka 2 w 501) i dopisano sekcję 9 z punktami zaczepienia dla `story.js` oraz luk L1–L12 (bez zmian w kodzie) | Pliki: `docs/ARCHITEKTURA.md`, `docs/PROGRESS.md` | Dalej: `1.2 CX` (`story/core.js`) oraz `1.3 AG` (ładowanie `story/core.js`, tryb kampanii wg D2/D3)
- 2026-12-20 [codex] 1.2 — Zrobione: dodano tytuł, 8 części kampanii, 24 wpisy E01–E24 z wariantami punktacji i metadane zakończeń A–E; walidator 0 błędów; Chrome załadował osobno core.js oraz obecną grę bez zgłoszonych błędów | Pliki: `story/core.js`, `docs/PROGRESS.md` | Dalej: 1.3 AG (podłączenie kampanii)
- 2026-12-20 [antigravity] 1.3 — Zrobione: przełączono `index.html` na `story/core.js` z trybem symulacji bez fabuły (D2), zabezpieczono puste `QUESTS` i `timeEnd === null` oraz ograniczono sterowanie w kampanii do Maćka 1 (D3); `node --check` i `validate-story.mjs` 0 błędów | Pliki: `index.html`, `game.js`, `docs/PROGRESS.md` | Dalej: `1.4 AG` (parametry S, D, M, P, Z, relacje, warunki wyborów i HUD) oraz `1.5 CX` (`story/prolog.js`)
- 2026-12-20 [antigravity] 1.4 — Zrobione: dodano parametry `S, D, M, P, Z` oraz 7 relacji (`ID, IJ, IM, I2, IK, II, IE`) z zakresem 0–100 i jednorazową aplikacją relacji (`appliedRelEffects`), obsługę `effects.S/D/M/P/Z/rel`, warunki wyborów `requireFlag/requireRel/requireParam` oraz HUD kampanii w `index.html`/`game.js` | Pliki: `index.html`, `game.js`, `docs/PROGRESS.md` | Dalej: `1.5 CX` (`story/prolog.js`) oraz `1.6 AG` (test Prologu i poprawki silnika)
- 2026-12-20 [codex] 1.5 — Zrobione: dodano P.01–P.04, trzy opcjonalne zgłoszenia P.02, dialogi, wybór na godzinę zero i dane skutków; walidator 0 błędów; w Chrome z testowym ładowaniem sprawdzono przejście z pominięciem zgłoszeń oraz z wykonaniem ich z E01 i bez E01 | Pliki: `story/prolog.js`, `docs/PROGRESS.md` | Dalej: 1.6 AG (integracja i test w świecie), 2.1 CX (następnik `i01` dla `p04`)
- 2026-12-20 [antigravity] 1.6 — Zrobione: podpięto `story/prolog.js` w `index.html`, dodano `availableAfter`/`expiresAfter` (`isSideQuestAvailable`), `conditionalReward`, `setParams` (S=20, M=45), obsługę `GODZINA_ZERO` oraz spoty 3D dla `p01`–`p04` w `_getQuestSpotSpec`; `node --check` i `validate-story.mjs` 0 błędów | Pliki: `index.html`, `game.js`, `docs/PROGRESS.md` | Dalej: `1.7 CX` (review etapu Prolog) oraz `2.1 CX` (`story/akt1.js`)
- 2026-12-20 [codex] 1.7 — Zrobione: porównano P.01–P.04 ze scenariuszem, walidator 0 błędów; w Chrome sprawdzono przyciski kampanii i symulacji oraz przejścia przez interakcję G z pozycji ustawionych przy celach, z pominięciem zgłoszeń, z E01 i bez, a także z samym B lub C. Potwierdzono Z+5, M+3 za B i C razem, D+3 tylko po sprawdzeniu kalendarza, godziny 08:05/09:12/09:19 i S=20/M=45 po P.04. Rozbieżności wpisano w „Znanych błędach” | Pliki: `docs/PROGRESS.md` | Dalej: poprawki silnika i świata po stronie AG, 2.1 CX (Akt I)
- 2026-12-20 [codex] 1.8 — Zrobione: za zgodą właściciela zamknięto etap 1 i oznaczono punkt przywracania `punkt-20261220-prolog-czarna-lista`; walidator 0 błędów, w Chrome potwierdzono przejście prologu i start symulacji | Pliki: `docs/PROGRESS.md` | Dalej: 2.1 CX (Akt I) oraz poprawki usterek zapisanych w „Znanych błędach”
- 2026-12-20 [codex] 1.9 — Zrobione: po zgodzie właściciela poprawiono przypisanie kwestii, portretów i animacji, obsadę scen P.01–P.04, obecność Wolskiego i Basi, intro i notatnik; doprecyzowano opisy przejść i zgłoszeń. Chrome sprawdził naturalny start odprawy w 501, obsadę i kolejność głosów, obie opcje kalendarza i przejście bez zgłoszeń; walidator zwrócił 0 błędów dla obu plików kampanii | Pliki: `story/prolog.js`, `game.js`, `world3d.js`, `index.html`, `tools/validate-story.mjs`, `docs/PROGRESS.md` | Dalej: 2.1 CX; fizyczne czynności zgłoszeń i inscenizacja P.04 według listy poniżej
- 2026-12-20 [codex] 1.10 — Zrobione: wyznaczono osobne miejsca startowe ekipy w 501, zsynchronizowano modele z pozycjami od pierwszego kadru i doprecyzowano godzinę, miejsce i rozpoczęcie odprawy z Danielem; Chrome potwierdził rozstaw, widoczność i przejście P.01 oraz start symulacji, walidator 0 błędów | Pliki: `game.js`, `world3d.js`, `story/prolog.js`, `docs/PROGRESS.md` | Dalej: 2.1 CX (Akt I)
- 2026-12-20 [codex] 1.11 — Zrobione: przerywniki otwarcia i Godziny zero, odprawa w 501, trasa ekipy do 520, znacznik Daniela, interakcje i śledzenie zgłoszeń, dziennik z mapą i osobną kroniką. Chrome sprawdził trzy warianty prologu i start symulacji, walidator 0 błędów | Pliki: `game.js`, `world3d.js`, `story/prolog.js`, `index.html`, `styles.css`, `docs/PROGRESS.md` | Dalej: 2.1 CX (Akt I)
- 2026-12-20 [codex] 1.12 — Zrobione: kamera rozmów i ujęcie ekranu 501, obsada przed i po rozmowie, obrót fotela i celowanie w otwarte drzwi. Chrome sprawdził trzy warianty prologu, symulację, fotel i drzwi, walidator 0 błędów | Pliki: `game.js`, `world3d.js`, `world_assets.js`, `world_interact.js`, `story/prolog.js`, `docs/ARCHITEKTURA.md`, `docs/PROGRESS.md` | Dalej: 2.1 CX (Akt I)

- 2026-12-20 [codex] 2.1 — Zrobione: dodano osiem etapów Aktu I wraz z I-O2, dialogi i decyzje I-A/I-B, dowody E02–E04, skutki parametrów i relacji oraz połączenie P.04 z I.01; Chrome załadował akt bez błędów, walidator 0 błędów | Pliki: `story/akt1.js`, `story/prolog.js`, `docs/DANE-AKT1.md`, `docs/PROGRESS.md` | Dalej: 2.2 AG — ładowanie aktu i mechaniki działań

## Prośby do drugiego agenta
<!-- format: - [od → do] prośba -->
- [CX → AG] W 2.2 załaduj `story/akt1.js` po prologu. Podepnij czynności I.01–I.03 z `docs/DANE-AKT1.md`, ustaw obsadę I.01–I.04 przed podejściem gracza i wyłącz stare `cs_act2` przy przejściu po P.04. Rozlicz odroczone Z−12 i Z−8 jednokrotnie. Przy 2.3 przenieś D z E02/E03 z wyborów na karty dowodów, bez podwójnego punktowania.

- [CX → AG] Przy 1.3 uwzględnij `null` w granicach czasu: sprawdzaj, czy `timeEnd` jest liczbą, zanim odejmiesz limit zegara. Wpisy są kolejno numerowane od prologu do epilogu, a przeplatana III.01 pozostaje sceną do osadzenia w Akcie I.
- [CX → AG] W 1.6 załaduj `story/prolog.js` po `story/core.js` w `index.html`. Uwzględnij okno zgłoszeń `availableAfter` / `expiresAfter` w dostępności i przy uruchamianiu. Po ukończeniu `p02` zastosuj `conditionalReward` tylko przy ukończonych `p02b` i `p02c` (M+3).
- [CX → AG] Po `p04` użyj `setParams` (S=20, M=45) jako docelowych wartości zamiast zastępczych delt, uruchom pokazanie tytułu i tryb kryzysowy po `GODZINA_ZERO`. Zgłoszenia są teraz scenami dialogowymi. W 1.6 potrzebują testu interakcji ze światem, w tym stanowiska 502, kalendarza w 104 i kabli w 520.
- [CX → AG] Przy L4 zastąp bezpośrednią premię D+3 w `dlg_p02b` punktacją karty E01. Flaga `F042_WYDRUK` po P.02A służy późniejszej rozmowie z Basią, a przy pominięciu zgłoszenia scena III.05 nadal ma dawać dostęp do kopii.

## Pytania do właściciela
<!-- format: - pytanie (agent, data) -->
- Jakie godziny graniczne mają obowiązywać na przejściu między Aktami I i II, przy przeplatanej III.01 oraz dla końca Aktu V i epilogu? Dla granic bez wspólnej godziny w scenariuszu `story/core.js` ma `null`. (Codex, 2026-12-20)

## Znane błędy
- [Prolog, AG] Start kampanii o 08:05 uruchamia stare `cs_intro` z godziną 07:30 i Piątkiem, przed odprawą P.01. Po dołączeniu Aktu I ten sam mechanizm wyboru po numerze aktu wywoła stare `cs_act2` o przelewach i palarni (`game.js:1740`, `game.js:5527`, `cutscenes.js:7`, `cutscenes.js:65`).
- [Prolog, AG] W kampanii notatnik śledztwa ma nagłówek „Operacja Piątek”. Odtworzono po pominięciu intro i otwarciu notatnika (`index.html:343`).
- [Prolog, AG] Znaczniki P.02 i P.02A są kierowane do NPC Wolski i Basia, których obecna mapa nie zawiera. W efekcie renderer pomija te znaczniki. Sam przycisk [G] pojawia się przy punktach zadań w 001 i 502 (`game.js:1179`, `game.js:1259`, `world3d.js:6742`).
- [Prolog, AG] Zgłoszenia P.02 A–C kończą się w oknie dialogowym. Sceneria 502 i 520 daje punkty wejścia, ale czynności przy drukarce, rzutniku i kablach są opisane, a kalendarz bada się wyborem dialogowym (`story/prolog.js:150`).
- [Prolog, AG] Po P.04 pojawia się komunikat z tytułem, a S i M mają wartości ze scenariusza. Brakuje cięcia na czerń i scenicznego przejścia do kryzysu, w tym wejścia Maćka 2 do szafy, które istnieje w dialogu jako opis. Przegląd nie stwierdził uruchomienia osobnego trybu kryzysu kampanii. Stary stan symulacji `crisisActive` pozostaje wyłączony (`game.js:1677`, `story/prolog.js:212`).
- [Prolog, 1.9] Zamknięto część usterek z listy: kampania zaczyna się o 08:05 bez starego intro, nagłówek notatnika jest aktualny, znaczniki P.02 i P.02A mają przypisanych obecnych w świecie NPC. Pozostałe odwołania do starych przerywników przy przejściach między aktami nadal wymagają sprawdzenia wraz z Aktem I.
