# ARCHITEKTURA — stan istniejącej gry i plan przebudowy pod „Operację Czarna Lista”

Zmiany w tym pliku wymagają zgody właściciela. Punkty zaczepienia i rzeczy wcześniej oznaczone `[DO WERYFIKACJI]` zostały zweryfikowane w zadaniu `1.1 AG` (2026-12-20).

## 1. Mapa plików (stan z 2026-12-20)
| Plik | Rozmiar | Rola | Właściciel |
|---|---|---|---|
| `index.html` | 19 KB | ekran gry, panele, kolejność skryptów | AG |
| `data.js` | 29 KB | `window.MZDW_DATA`: `FLOORS` (piętra i pokoje), `HEROES`, `TICKETS`, `SHOP_ITEMS`, `DAYS`, `ACCESSIBLE_FLOORS` | AG |
| `story.js` | 50 KB | `window.MZDW_STORY` STAREJ kampanii „Operacja Piątek” (5 aktów, 14 zadań głównych, dialogi, 5 tropów, 4 zakończenia) | nietykalne |
| `game.js` | 254 KB | pętla gry, obiekt `state`, zadania/dialogi/tropy/zakończenia, HUD, dziennik [J], koło wyboru [Tab] | AG |
| `world3d.js` | 412 KB | scena Three.js, budynek, NPC, ruch FPP, windy, kolizje, animacje | AG |
| `world_interact.js` | 43 KB | interakcje ze światem (klawisz E, chwyty, obiekty) | AG |
| `world_assets.js` | 157 KB | modele i meble | AG |
| `minigames.js` | 75 KB | minigry (patrz niżej) | AG |
| `cutscenes.js` | 9 KB | cutscenki | AG |
| `audio.js` | 21 KB | muzyka i efekty | AG |
| `styles.css` | 100 KB | style całego UI | AG |
| `three.min.js` | 608 KB | biblioteka Three.js (lokalnie) | nietykalne |
| `*-preview.*` | — | podglądy modeli i budynku C (narzędzia deweloperskie) | AG |

Kolejność skryptów w `index.html`: three.min → data → audio → minigames → world_assets → world_interact → world3d → story → cutscenes → game. (`game.js` jest ostatni i czyta `window.MZDW_STORY` przy starcie, więc wszystkie pliki fabuły muszą być załadowane przed nim.)

## 2. Model fabuły (`window.MZDW_STORY`) — pola, których używa silnik
- `TITLE`
- `CLUES`: `{ id, icon, title, desc }` (w grze „tropy”, widoczne w dzienniku [J])
- `ACTS`: `{ num, id, title, timeStart, timeEnd, summary }` (czas w minutach od północy)
- `QUESTS`: `id, act, type:"main"|…, order, moodTag, roomId, npcName, forbidHeroId, allowSend, locationHint, recommended:[heroId], headline, summary, actionLabel, kind:"dialogue"|"minigame", dialogueId | (minigame, introDialogueId, outroDialogueId), next:[questId], advanceTime, reward:{budget,stress,audit}`
- `DIALOGUES[id]`: `speaker, unit, color, voicePitch, avatarHero, mood, lines:[…], choices:[{ label, tone, effectHint, reply, effects, flag, clue, ending, requireClue, requireSecret, startMinigameType, reward }]`
- `ENDINGS[id]`: `{ badge, title, subtitle, condition, grade }`

Aktualne `effects` rozumiane przez silnik (`applyStoryEffects` w `game.js`): `stress`, `server`, `audit`, `budget`, `energyAll`.

Walidator `tools/validate-story.mjs` sprawdza referencje (next, dialogi, pokoje, bohaterowie, tropy, zakończenia).

## 3. Stan gry (`state` w `game.js`, ok. linii 23–80)
Istotne dla fabuły: `serverHealth`, `directorStress`, `auditScore`, `budget`, `gameMinutes`, `selectedHeroId`, `activeMainQuestId`, `trackedQuestId`, `completedQuests` (Set), `clues` (Set), `flags` (Set), `decisions` (tablica), `endingId`, `dialogueOpen`, `cutsceneOpen`, `bookOpen`, `heroes[]` (energia itd.).
Losowa symulacja pracy działu (do wyłączenia w kampanii): `tickets`, `spawnTimer`, `auditTimer`, `crisisActive/crisisTimer`, `DAYS` (poniedziałek–piątek).
Zapis gry: zweryfikowano — w żadnym pliku `.js` ani w `index.html` nie ma wywołań `localStorage` ani `sessionStorage` (brak mechanizmu zapisu).

## 4. Luki: czego scenariusz wymaga, a silnik nie ma (praca Antigravity)
| # | Wymaganie scenariusza | Stan silnika | Plan |
|---|---|---|---|
| L1 | 5 parametrów: S (stabilność usług), D (wiarygodność materiału), M (morale), P (podejrzenia), Z (zaufanie) | są `serverHealth`, `directorStress`, `auditScore`, `budget` | `S`=`serverHealth` (start 70), nowe `D,M,P,Z`; HUD; w `effects` nowe klucze `S,D,M,P,Z`; stare klucze nadal działają |
| L2 | 7 relacji (ID, IJ, IM, I2, IK, II, IE; start 50; progi 65/35; zmiana „tylko raz”) | brak | `state.relations`, `effects.rel`, rejestr „już zastosowano” |
| L3 | Flagi INFILTRACJA, WYKRYCIE, WENDETA, WYCOFANIE, PAKIET, E20_PRZEKAZANE | jest `flags` (Set) | użyć istniejącego mechanizmu |
| L4 | Dowody E01–E24: stan, wartość, status (zweryfikowany/niezweryfikowany/zakwestionowany), D z sumy kart | tropy (`clues`) bez statusów | rozszerzyć trop o `value`, `status`, `source`; Tablica dowodów w pokoju IT (fakty/hipotezy/sprzeczności, łączenie kart, kara za pochopne oskarżenie) |
| L5 | Warunki wyborów po fladze/relacji/parametrze | jest `requireClue`, `requireSecret` | dodać `requireFlag`, `requireRel`, `requireParam` |
| L6 | Zakończenia A–E wg hierarchii z Aneksu B + modyfikatory epilogu | zakończenie wskazuje wybór `ending:` | funkcja wyboru zakończenia z flag i parametrów |
| L7 | Sterowanie: gracz = Maciek 1, zespół jako NPC | gracz przełącza 5 bohaterów [1–5] | **Decyzja D3** |
| L8 | Jeden dzień kryzysu, stałe godziny scen | zegar `gameMinutes`, `advanceTime` w zadaniach | tryb kampanii: bez losowych ticketów i dni tygodnia |
| L9 | Punkty kontrolne po kluczowych węzłach, tryb dostępności | brak zapisu (brak `localStorage`/`sessionStorage` w repo) | `save.js` lub sekcja w `game.js` |
| L10 | Sekwencje napięcia (włamanie IV.01A–05A: licznik akcji i patroli) | brak | nowy moduł, po Etapie 3 |
| L11 | NPC: Wolski, Marciniak, Rudzki, Basia, Janusz, Iwona, pani Teresa (jest Kinga) | NPC w `world3d.js` (`spawnRoomNPC` L1910, tabela `npcs` L2522–2534, np. „Kadrowa Zofia”) | dodać wyglądy i trasy; ponownie użyć istniejących NPC tam, gdzie pasują |
| L12 | Nowe minigry/zagadki (Kill Switch, VLAN/ACL, pętla na MikroTiku, logi, artefakty, backupy, obejście RFID, hasło lokalne, kontr-payload i in.) | istnieją: `canon_drag, usb_deploy, tinder_ad, phone_interview, proxmox_drag, papers_3, spot_absurd, crisis_ransomware, director_shield` | AG robi listę z Aneksu C i rozpisuje po aktach |

## 5. Plan ładowania fabuły (nie ruszamy `story.js`)
Nowy folder `story/` (własność Codexa), pliki ładowane w `index.html` PRZED `game.js`, zamiast `story.js`:
```
story/core.js      → window.MZDW_STORY = { TITLE, CLUES:{}, ACTS:[…], QUESTS:[], DIALOGUES:{}, ENDINGS:{…} }
story/prolog.js    → (function(S){ S.QUESTS.push(…); Object.assign(S.DIALOGUES,{…}); })(window.MZDW_STORY);
story/akt1.js … akt5.js, akt3b.js, epilog.js, aneks.js (misje poboczne)
```
Każdy plik aktu tylko dopisuje do obiektu z `core.js`. Dzięki temu agent pracuje na małych plikach, a nie na jednym wielkim. Walidator bez argumentów sam ładuje `story/` w kolejności aktów.

## 6. Mapowanie miejsc scenariusz → gra (PROPOZYCJA, wymaga zatwierdzenia — decyzja D1)
Nie przebudowujemy budynku. Fabuła zostaje, zmieniają się nazwy miejsc w tekście gry.
| Scenariusz | Gra (pokój / piętro) | Uwagi |
|---|---|---|
| Helpdesk, pokój Daniela, kuchnia, magazyn z metalową szafą (I piętro) | 501 Baza IT (5. piętro) + kuchnia 523 (`f5_kuchnia`) | 501 i 523 istnieją na 5. piętrze (`world3d.js`: `f5_baza` L2493, `f5_kuchnia` L1656). W 501 są 2 biurka, dystrybutor, kontenerek i ekspres, ale **brak metalowej szafy Maćka 2** (do dostawienia albo użycia kontenerka) |
| Serwerownia (R1–R3, core switch, MikroTik) | 520 Serwerownia (5. piętro) | szafy 42U i MikroTik już są |
| Ploter/MFP | 502 Ploter | urządzenie MFP z prologu może być ploterem lub drukarką w 502 |
| Recepcja Kingi, hol | 104 Recepcja Kingi (1. piętro) lub 001 Recepcja (parter) | Kinga w grze siedzi w 104 |
| Dyżurka Janusza (ochrona) | hol główny na parterze | NPC do dodania |
| Strefa administracji za RFID (III piętro) | 1. piętro: 105 Dyrektor, 106 Kadry i Administracja, 107 Audyt/IOD | drzwi z czytnikiem: użyć mechaniki `accessCard` |
| Gabinet Wolskiego | 105 | |
| Pokój Rudzkiego | 106 | |
| Pokój dokumentacji audytowej | 107 | tu też Iwona (audytorka z centrali) |
| Gabinet Marciniak, Księgowość (Basia) | 201 Finanse (2. piętro) | |
| Archiwum bieżące (pani Teresa), obsługa klienta | 202 Zamówienia / 203 Projekty | do decyzji |
| Sala „Wisła”, sala „Odra”, szatnia | brak odpowiednika | dodać prosty pokój albo pominąć |
Tekstów nie przepisujemy pod numery pięter z dokumentu Word; obowiązuje ta tabela po zatwierdzeniu.

## 7. Postacie
Bohaterowie w `data.js`: `maciek` (Maciek 1), `maciek2`, `daniel`, `jacek`, `mirek`. Kinga jest NPC. Pozostałe postaci z scenariusza (Wolski, Marciniak, Rudzki, Basia, Janusz, Iwona, pani Teresa) trzeba dodać (L11). Postacie ze starej kampanii (Zofia, Geodeta Piotr, Ewa, Pan Tomek, Audytor IOD) mogą zostać jako „przechodnie”, jeśli nie kłócą się z fabułą.

## 8. Decyzje właściciela (blokują Etap 1)
- **D1.** Zatwierdzić albo poprawić mapowanie miejsc (sekcja 6).
- **D2.** Losowe tickety, dni tygodnia, budżet i licznik audytu: rekomendacja — w kampanii wyłączone (jeden dzień kryzysu), a stara symulacja zostaje dostępna w trybie bez fabuły.
- **D3.** Sterowanie: rekomendacja — gracz prowadzi tylko Maćka 1; Daniel, Jacek, Mirek i Maciek 2 to towarzysze sterowani przez grę (scenariusz jest pisany z perspektywy Maćka 1). Alternatywa: zostawić przełączanie bohaterów jak teraz.
- **D4.** Stara kampania „Operacja Piątek”: rekomendacja — zachować pod tagiem `kampania-operacja-piatek` i w pliku `story.js`, nieużywana.


## 9. Zweryfikowane punkty zaczepienia w kodzie (luki L1–L12)
- **Ładowanie fabuły (`story.js` / `MZDW_STORY`):** `index.html:408–417` (kolejność `<script>`), `game.js:9` (`const S = window.MZDW_STORY;`).
- **L1 (parametry S, D, M, P, Z):** `state` w `game.js:29–33` (`serverHealth`, `directorStress`, `auditScore`, `budget`), `applyStoryEffects(eff)` w `game.js:992–999`, `updateHUD()` w `game.js:5035–5063`.
- **L2 (7 relacji):** brak w `state`; do podpięcia w `state` (`game.js:23–85`), `applyStoryEffects(eff)` (`game.js:992–999`) i w renderowaniu wyborów (`game.js:1448–1481`).
- **L3 (flagi):** `state.flags` (`Set`) w `game.js:72`, ustawiane w wyborach dialogowych (`game.js:1477–1485`).
- **L4 (dowody E01–E24 i Tablica dowodów):** `state.clues` (`Set`) w `game.js:71`, `unlockClue(clueId)` w `game.js:1001–1013`, `openCluesModal()` w `game.js:5077–5085`, dziennik `openBook()` / `toggleBook()` w `game.js:779–805`. Pokój `501 Baza IT` (`f5_baza`, `world3d.js:2493–2497`).
- **L5 (warunki wyborów):** `openDialogue` — sprawdzanie `requireClue` i `requireSecret` w `game.js:1448–1465`.
- **L6 (zakończenia A–E + epilog):** `state.endingId` (`game.js:74`), `triggerStoryEnding(choiceEndingId)` (`game.js:1979–1985`).
- **L7 (sterowanie: tylko Maciek 1 wg D3):** `state.selectedHeroId` (`game.js:43`), `switchActiveHero(heroId)` (`game.js:807–840`), koło wyboru [Tab] (`gta-wheel-node`, `game.js:466`).
- **L8 (zegar i tryb kampanii bez losowych ticketów):** `state.gameMinutes` (`game.js:28`), pętla `update` (`game.js:4888–4960` — gałąź `if (state.storyMode && S)` pomija `spawnTimer`, `auditTimer` i tikety, ale przesuwa zegar do `act.timeEnd - 4`), `advanceTime` w `completeStoryQuest` (`game.js:1574–1575`), `updateHUD()` (`game.js:5037–5039`).
- **L9 (zapis / punkty kontrolne):** brak `localStorage`; punkty zaczepienia: `state` (`game.js:23–85`), reset nowej gry (`game.js:5229–5275`), `openPauseMenu()` (`game.js:5065–5075`).
- **L10 (sekwencje napięcia):** brak; punkt zaczepienia w `update` wewnątrz `if (state.storyMode && S)` (`game.js:4888–4899`).
- **L11 (NPC-e):** `spawnRoomNPC` (`world3d.js:1910`), Ochrona (`world3d.js:1999`), Kinga (`world3d.js:2219`), Dyrektor (`world3d.js:2519`), tabela `npcs` (`world3d.js:2522–2534`), Geodeta Piotr (`world3d.js:2514`), Magazynier Zbyszek (`world3d.js:2662`), Archiwista Jan (`world3d.js:2667`), `spawnCorridorWalkers` (`world3d.js:3242`).
- **L12 (minigry):** `minigames.js:88–113` (13 typów: `canon_drag`, `usb_deploy`, `phone_interview`, `patchpanel`, `tinder_ad`, `smoke_nego`, `proxmox_drag`, `microwave_ups`, `papers_3`, `director_shield`, `spot_absurd`, `kinga_chat`, `crisis_ransomware`); wywołania w `game.js`: `runMinigame` (`game.js:1875–1895`) oraz `MG.start(...)` (`game.js:1877, 2000, 2566, 4102, 5469`).

## Reżyseria rozmów w kampanii

- Rozmówcy powinni być na miejscu przed interakcją i pozostać po jej zakończeniu. Zmiany obsady planujemy podczas przejść między miejscami lub poza polem widzenia gracza. Otwarcie i zamknięcie dialogu nie przestawia postaci.
- Każda kwestia automatycznie kieruje kamerę na mówiącego (`avatarHero` lub `speaker`). Dla narracji ustaw `focus` na ID bohatera, nazwę NPC albo ujęcie obiektu, np. `screen501` przy wykryciu ataku. Nowe obiekty wymagają kadru w `frameDialogue` w `world3d.js`.
- Po zakończeniu rozmowy wraca kierunek patrzenia gracza. Sprawdź widoczność twarzy, obiektów i napisów także przy rozpoczęciu rozmowy z boku oraz przy najdłuższej liście odpowiedzi.
