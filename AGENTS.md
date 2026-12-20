# AGENTS.md — Dział IT: Zmiana w centrali (MZDW) • kampania „Operacja Czarna Lista”

Ten plik czytają automatycznie Google Antigravity i OpenAI Codex. Obowiązuje OBU agentów.
Gra: istniejąca gra 3D (Three.js, widok FPP) w budynku MZDW. Zadanie: wymienić dotychczasową kampanię „Operacja Piątek” na kampanię z `docs/SCENARIUSZ.md` („Operacja Czarna Lista”), rozbudowując silnik tam, gdzie scenariusz tego wymaga. Jeśli coś jest niejasne, NIE zgaduj: wpisz pytanie do `docs/PROGRESS.md` (sekcja „Pytania do właściciela”) i weź inne zadanie.

## Stack (nie zmieniaj)
- Czysty JavaScript w zwykłych tagach `<script>` (bez modułów ES, bez bundlera, bez npm). Dane i logika w globalnych obiektach `window.MZDW_*`.
- Three.js tylko lokalnie (`three.min.js`). Zero CDN, zero nowych bibliotek.
- Uruchomienie: `python -m http.server 8000` w folderze gry → http://localhost:8000 (albo otwarcie `index.html`).
- Walidacja fabuły: `node tools/validate-story.mjs` (Node tylko do tego jednego skryptu; nie dodawaj `package.json`).
- Mapa plików, schematy danych i stan gry: `docs/ARCHITEKTURA.md` (przeczytaj przed pracą).

## WIELKIE PLIKI — zasady czytania (oszczędzają limity)
`world3d.js` (~7300 linii), `game.js` (~5700), `world_assets.js`, `minigames.js` i `styles.css` są ogromne.
- NIGDY nie wczytuj ich w całości. Najpierw `grep -n` po nazwie funkcji/ID, potem czytaj fragment (do ok. 150 linii).
- Zmieniaj małymi, celowymi edycjami. Żadnego przeformatowywania, przenoszenia kodu ani „porządków przy okazji”.
- Pliki mają zakończenia linii CRLF. Zachowaj je (nie zamieniaj całych plików na LF).

## Podział odpowiedzialności (nie ruszaj cudzych plików)
| Agent | Własność | Zadania |
|---|---|---|
| **Antigravity (Gemini)** | `game.js`, `world3d.js`, `world_interact.js`, `world_assets.js`, `minigames.js`, `cutscenes.js`, `audio.js`, `styles.css`, `index.html`, `data.js`, pliki `*-preview.*` | silnik, świat 3D, interfejs, nowe parametry i mechaniki, minigry, cutscenki, ładowanie plików fabuły |
| **Codex (GPT)** | `story/*.js`, `tools/`, `docs/DANE-*.md` | cała treść fabularna: zadania, dialogi, tropy, zakończenia z scenariusza; walidator; review |
| **Wspólne (tylko dopisywanie wg zasad)** | `AGENTS.md`, `docs/PROGRESS.md`, `docs/ARCHITEKTURA.md` | — |
| **Nietykalne** | `story.js` (stara kampania „Operacja Piątek”), `three.min.js`, `docs/SCENARIUSZ.md` | tylko odczyt |

Potrzebujesz zmiany w cudzym pliku? Nie rób jej. Wpisz prośbę w PROGRESS.md → „Prośby do drugiego agenta”.

## Twarde zasady
1. `docs/SCENARIUSZ.md` jest źródłem prawdy dla FABUŁY: postaci, wydarzeń, liczb, kolejności scen, wyborów i zakończeń. Braki i sprzeczności zgłaszaj, nie „naprawiaj”. Nazwy miejsc i numery pięter w tekście gry wynikają z tabeli mapowania w `docs/ARCHITEKTURA.md` (po zatwierdzeniu przez właściciela).
2. Jedna sesja = JEDNO zadanie z PROGRESS.md. Nie rób dodatkowych rzeczy „przy okazji”.
3. Nie dodawaj zależności ani CDN-ów. Nie zmieniaj struktury plików bez wpisu w ARCHITEKTURA.md.
4. Wszystkie teksty dla gracza po polsku, w tonie scenariusza (suchy, przyziemny cyberthriller). Teksty fabularne tylko w `story/*.js`, nie w kodzie silnika.
5. Wszystkie parametry (S, D, M, P, Z, relacje) zawsze w zakresie 0–100. Zmiany relacji tylko tam, gdzie scenariusz je opisuje i tylko raz. Każdy dowód punktujemy tylko raz.
6. Gra musi się uruchamiać i działać bez błędów w konsoli (F12). Po zmianie kodu przetestuj w przeglądarce.
7. Po każdej zmianie w `story/*.js` uruchom `node tools/validate-story.mjs` i doprowadź do „0 błędów”.
8. Nie psuj istniejących funkcji gry (chodzenie, windy, NPC, dialogi, minigry, cutscenki), chyba że zadanie wprost tego wymaga.
9. Nie zapisuj kluczy, haseł ani danych osobowych w repo. Nie dotykaj plików poza folderem projektu.

## Git (obowiązuje oba agenty; zastępuje wcześniejszą regułę o rzadkich commitach)
- Pracujemy na gałęzi `czarna-lista`. Nigdy nie pracuj bezpośrednio na `main`.
- Jedna sesja = jeden commit na końcu zadania (`git add -A`, `git commit -m "[antigravity|codex] ID zadania: krótki opis"`), potem `git push`. Przed startem `git status` musi być czysty; jeśli są cudze niezacommitowane zmiany, zatrzymaj się i napisz o tym.
- Zakazane: `git push --force`, `git reset --hard`, kasowanie gałęzi i tagów, nadpisywanie tagów.
- Punkty przywracania (tag) tworzy się TYLKO w zadaniu „ZAMKNIĘCIE ETAPU” i po wyraźnym „OK” od właściciela, według konwencji tej gry: `git tag -a "punkt-RRRRMMDD-krotki-opis" -m "Punkt przywracania: …"` oraz `git push origin czarna-lista --tags`.

## Checklista każdej sesji
- [ ] Przeczytaj `AGENTS.md`, `docs/PROGRESS.md`, `docs/ARCHITEKTURA.md`
- [ ] Przeczytaj TYLKO fragment `docs/SCENARIUSZ.md` potrzebny do zadania (plik ma ~80 KB)
- [ ] `git status` czysty? Jeśli nie, zatrzymaj się
- [ ] Wybierz JEDNO niezablokowane zadanie swojej roli i oznacz je `[~]` + swoje imię
- [ ] Zrób zadanie w swoich plikach, małymi edycjami
- [ ] Przetestuj (przeglądarka + `node tools/validate-story.mjs`)
- [ ] Zaktualizuj PROGRESS.md: `[x]` + wpis w Dzienniku
- [ ] Commit + push
- [ ] Odpowiedz właścicielowi w 3–5 zdaniach: co zrobione, co nie działa, co dalej

## Definition of Done
Działa w przeglądarce bez błędów w konsoli • zgodne ze scenariuszem • walidator: 0 błędów • stara kampania (`story.js`) nietknięta • PROGRESS.md zaktualizowany • zmiana w commicie i na GitHubie.

## Format wpisu w Dzienniku
`- RRRR-MM-DD [agent] ID zadania — Zrobione: … | Pliki: … | Dalej: …`

## Konwencje
- ID zadań fabularnych wg scenariusza, małymi literami: `p01`…`p04`, `i01`…`i04`, `ii01`…, `iii01`…, `b01`…, `iv01a`, `iv04b`, `v01`…, `e01`…
- ID dialogów: `dlg_<id zadania>` (np. `dlg_p01`, a dodatkowe `dlg_p01_intro`). ID dowodów: `E01`…`E24`.
- Kod: angielskie nazwy funkcji i zmiennych (camelCase), komentarze po polsku lub angielsku. Teksty dla gracza: polski, UTF-8.
- Oszczędzaj kontekst: nie wklejaj w odpowiedzi całych plików, pokazuj tylko zmiany.
