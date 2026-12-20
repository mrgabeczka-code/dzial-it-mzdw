<!-- Źródło prawdy dla FABUŁY. Wygenerowane z Operacja_Czarna_Lista_Scenariusz_4_5_Final.docx. Fabuły, postaci, liczb, kolejności scen i zakończeń NIE zmieniamy bez zgody właściciela. Nazwy miejsc i numery pięter tłumaczy tabela w docs/ARCHITEKTURA.md. -->

**OPERACJA CZARNA LISTA  /  DOKUMENT FABULARNY 4.5 — GOLD MASTER**

**CYBERTHRILLER  /  GRA DETEKTYWISTYCZNA**

OPERACJA
CZARNA LISTA

Scenariusz fabularny gry • Wersja 4.5 (Gold Master)

*„Najpierw ratujemy ludzi. Potem systemy. A dopiero na końcu własne tyłki.”*
*— Daniel*

Kompletny scenariusz narracyjno-projektowy — dwie ścieżki śledztwa, cyfrowa wendeta i konsekwencje wyborów
Polska • współczesność • kampania dla jednego gracza (cel: 5–8 godz.)

Spis treści

Wykaz rozdziałów wersji 4.5. Pełną nawigację po scenach i zadaniach zapewnia również panel nagłówków programu Word.

**00. Założenia gry i architektura decyzji**

**PROLOG — Pozorna rutyna i godzina zero**

**AKT I — Zabezpieczenie systemów bez zacierania śladów**

**AKT II — W głąb kodu i infrastruktury**

**AKT III — Podwójny agent**

**AKT III B — Wróg wewnątrz**

**AKT IV — Operacja „Po piętnastej” (Wariant A: Włamanie / Wariant B: Audyt)**

**AKT V — Cyfrowa wendeta**

**EPILOG — Dzień po**

ANEKS A — Rejestr dowodów (E01–E24) i logika śledztwa

ANEKS B — Mapa węzłów, rozwidlenia i hierarchia zakończeń

ANEKS C — Misje poboczne, zagadki, testy spójności i zmiany 4.0 → 4.5

# 00. Założenia gry i architektura decyzji

**Logline.** Zwyczajny poranek w dziale IT kończy się paraliżem całej firmy. Pięciu informatyków walczy o ocalenie serwerów i dowodów, odkrywając, że rzekomy atak ransomware to ustawka administracji mająca przykryć wielkie straty finansowe i przepchnąć prywatyzację. Kiedy zarząd próbuje zrobić z nich kozłów ofiarnych, gracz musi zdecydować: grać czysto według procedur czy złamać prawo, włamać się po godzinach i uderzyć winowajców ich własną bronią na ich prywatnych komputerach.

**Format.** Jednoosobowy thriller narracyjno-detektywistyczny z perspektywy Maćka 1. Eksploracja czteropiętrowego biurowca w pierwszej osobie, ostre przesłuchania i dialogi z NPC, realistycznie stylizowane konsole sieciowe i dzienniki zdarzeń, fizyczne zagadki terenowe, tablica dowodów oraz sekwencje wysokiego napięcia po godzinach. Porażka w pojedynczej scenie nie resetuje gry — podnosi stawkę, pali mosty i zmienia konsekwencje w finale.

**Zakres.** Jeden budynek, jeden dzień kryzysu, wieczorny kontratak i następny poranek (plus epilogi po kilku tygodniach). Szacowany czas przejścia: 5–8 godzin zależnie od wybranej ścieżki w Akcie IV i liczby misji pobocznych. Prolog: ok. 20 min; Akty I–II: 110–150 min; Akty III i III B: 60–85 min; Akt IV: 55–85 min; Akt V i Epilog: 40–60 min.

**Ton.** Gęsty, przyziemny polski cyberthriller: szare wykładziny, brzęczące świetlówki, szafa krosowa z poplątanymi patchcordami, drukarka o złośliwej nazwie, herbata w wyszczerbionym kubku i bezwzględna polityka kadrowa za szklanymi drzwiami trzeciego piętra. Suchy, czarny humor wyrasta z codzienności działu IT i absurdu instytucji — nigdy nie banalizuje jednak realnej stawki ani paniki Maćka 2.

**Pętla rozgrywki.** Zdiagnozuj zagrożenie → wybierz metodę (czystą albo ryzykowną) → rozwiąż zagadkę techniczną lub terenową → zweryfikuj dowód na tablicy → pchnij fabułę naprzód → ponieś moralne i zawodowe konsekwencje.

**Motyw przewodni.** „Czarna lista” ma trzy znaczenia: najpierw to lista zainfekowanych stacji roboczych, potem przygotowana przed atakiem lista informatyków do zwolnienia, a na końcu lista celów kontrataku — ludzi, którzy liczyli, że stoją ponad systemem.

## Co jest prawdą (tylko dla zespołu produkcyjnego)

Fikcyjna spółka usługowa „Mostor” (większościowy udział publiczny, usługi administracyjno-logistyczne) znajduje się na skraju skandalu. Dyrektor operacyjny Robert Wolski oraz dyrektorka finansowa Ewa Marciniak zataili 420 tys. zł kosztu nieudanego wdrożenia. To dopiero pierwsza rysa: trzy dalsze, odrębne kategorie ryzyka obejmują 1,8 mln zł zamówień o niejasnych podstawach, 2,4 mln zł kwestionowanych zawyżeń faktur i szacunkowe zaniżenie wyceny majątku o 8,5 mln zł. Łączna ekspozycja w tych czterech niepokrywających się kategoriach to 13,12 mln zł, nie ustalona strata ani kwota kradzieży. Wolski chce wykorzystać przygotowany incydent jako pretekst do sprzedaży części operacyjnej powiązanej z nim spółce Brzeg Partnerzy, zanim niezależny audyt ujawni rozbieżności.

Marciniak zatwierdziła pominięcie kosztów w materiale dla rady. Znała projekt sprzedaży, ale nie wiedziała, że Wolski zleci faktyczną blokadę usług. Rudzki zatwierdził okno serwisowe K-17 mimo niejasnego zakresu. Kinga miała przekazywać informacje o postępach IT i kierować uwagę na rzekomy załącznik; liczyła na obiecany etat po restrukturyzacji. Każde z nich zna inny fragment planu i odpowiada za własne decyzje.

Zespół IT niczego z tego nie wie na starcie. Każdy element układanki gracz musi wyrwać z logów, zeznań albo zamkniętego gabinetu. Nawet Daniel w pierwszych godzinach dopuszcza scenariusz zwykłego ataku z zewnątrz.

## Obsada i łuki postaci

### Maciek 1 — gracz

Technik IT i człowiek od zadań terenowych. Zna każdą szafę krosową, każde przejście i każdego pracownika w budynku. Nie jest komiksowym geniuszem, lecz operacyjnym mózgiem spajającym twardą wiedzę techniczną z instynktem śledczym. Jego dramat polega na pytaniu o granice lojalności: czy ratując kolegów i niszcząc spisek, ma prawo samemu stać się agresorem? Gracz kształtuje go trzema postawami: rzeczową, empatyczną i bezkompromisową.

### Maciek 2 — od szafy do głosu sumienia

Młodszy, zdolny technik, którego na starcie łamie presja odpowiedzialności — dosłownie chowa się przed kryzysem w metalowej szafie na sprzęt. Wstydzi się tego bardziej niż jakiegokolwiek błędu w tickecie. Kiedy Daniel wyciąga go konkretami, Maciek 2 odzyskuje grunt pod nogami: wyłapuje wzorzec na zainfekowanych stacjach, demaskuje zdradę Kingi, a podczas włamania w Akcie IV potrafi wykazać się stalowymi nerwami. W finale to właśnie on — były panikarz — staje się moralnym hamulcem zespołu, gdy gracz chce uruchomić odwetowego wirusa.

### Daniel — tarcza zespołu

Kierownik działu IT. Od pierwszej do ostatniej sekundy stoi murem za swoimi ludźmi. Nie krzyczy, nie histeryzuje — ucina chaos krótkimi, żołnierskimi rozkazami. Jego słabością jest początkowa wiara w to, że zarząd zachowa choć minimum przyzwoitości i da informatykom czas na naprawę. Kiedy widzi, że administracja przygotowała ich zwolnienia dzień wcześniej, twardnieje jak skała, choć do końca toczy wewnętrzną walkę o to, czy wygrać w białych rękawiczkach, czy przymknąć oko na kontratak zespołu.

### Jacek — strażnik dowodów

Starszy administrator systemów, specjalista od kopii zapasowych i analizy kryminalistycznej. Obsesyjnie pilnuje integralności logów i zrzutów pamięci — woli bolesną stratę tygodniowych danych niż przywrócenie serwera z uśpionym backdoorem. 4 grudnia sam przepuścił alarm powiązany z kontem serwisowym, uznając go za rutynowe zadanie; ciężar tej pomyłki sprawia, że nie ufa łatwym oskarżeniom i głośno protestuje przed nielegalną wendetą.

### Mirek — architekt sieci i czarnego humoru

Inżynier sieciowy, pan i władca przełączników, VLAN-ów oraz routerów MikroTik. Nienawidzi nieautoryzowanych zmian na produkcji i korporacyjnego bełkotu. Napięcie rozładowuje kąśliwymi żartami, ale w kryzysie ma najszybsze ręce w firmie. W Akcie I ściera się z Jackiem (natychmiastowe cięcie vs. zachowanie dowodów), a w Akcie V najmocniej ze wszystkich naciska, by odpłacić Wolskiemu pięknym za nadobne.

### Kinga — podwójny agent

Recepcjonistka z pamięcią do nazwisk, godzin i nawyków szefostwa. Z pozoru życzliwa sojuszniczka IT, w praktyce oczy i uszy Wolskiego na parterze. Nie jest bezdusznym potworem, lecz oportunistką, która przeliczyła się ze skalą operacji: myślała, że chodzi o jednodniowe zamieszanie i zmianę kierownika IT, a nie o paraliż całej firmy. Skonfrontowana z kilkoma sprzecznymi źródłami może pęknąć i wydać mocodawców, pójść w zaparte albo w panice ostrzec dyrektora.

### Administracja — trzy twarze spisku

- **Robert Wolski (Dyrektor operacyjny):** Opanowany, inteligentny i przekonujący. Na początku pomaga zorganizować komunikację zastępczą i chroni wizerunek zespołu. Z czasem ujawnia, że proponowana przez niego „modernizacja” chroni przede wszystkim jego pozycję. Potrafi wykorzystać prawdziwe błędy IT do obrony fałszywej narracji. Nie traci panowania nad sobą, dopóki gracz nie zestawi niezależnych źródeł.

- **Ewa Marciniak (Dyrektorka finansowa):** Współodpowiedzialna za zatajenie strat i niejasne raporty, lecz nie za samo zlecenie incydentu. Próbuje wynegocjować własne bezpieczeństwo, może dobrowolnie przekazać niezależny materiał. Jej zeznanie nie unieważnia wcześniejszych czynów.

- **Paweł Rudzki (Kierownik administracyjny):** Biurokratyczny wykonawca, który zatwierdzał dokumenty bez sprawdzenia zakresu. Prowadzi perfekcyjnie wyglądający katalog, ale jego kopie robocze i rozbieżności wersji zdradzają knowania.

### Postacie pomocnicze

- **Basia (Księgowość):** W prologu walczy z drukarką, w Akcie III staje się kluczowym świadkiem z papierową kopią pierwotnej faktury F-042.

- **Janusz (Ochrona):** Portier znający Maćków od lat. W wariancie legalnym pilnuje procedur; podczas włamania po 15:00 staje się realnym zagrożeniem na korytarzu, którego patrol trzeba ominąć lub zagadać.

- **Iwona (Audytorka z centrali):** Niezależna kontrolerka. Kontakt z nią otwiera oficjalną, bezpieczną ścieżkę w Akcie IV oraz drogę do legalnego finału.

- **Pani Teresa (Administracja budynku):** Dyżuruje po 15:00 przy archiwum. Kopalnia sarkastycznych komentarzy o tym, jak kierownictwo „karmi niszczarkę”.

## Mapa i zmienność budynku

- **Parter:** Recepcja Kingi, dyżurka ochrony Janusza, hol główny, sala spotkań „Wisła”, szatnia i korytarz techniczny.

- **I piętro:** Helpdesk, serwerownia (szafy krosowe R1–R3, core switch, routery MikroTik), pokój Daniela, kuchnia, magazyn z kultową metalową szafą.

- **II piętro:** Księgowość (Basia), dział obsługi klienta, archiwum bieżące, urządzenie wielofunkcyjne MFP i główna tablica ogłoszeń.

- **III piętro:** Strefa administracji za drzwiami z czytnikiem kart RFID — sala posiedzeń „Odra”, gabinet Wolskiego, gabinet Marciniak, pokój Rudzkiego i pokój dokumentacji audytowej.

## Mechanika śledztwa i konsekwencji

Tablica dowodów w pokoju IT dzieli zebrane materiały na fakty, hipotezy i sprzeczności. Każdy wpis ma identyfikator (E01–E24), źródło oraz status (zweryfikowany / niezweryfikowany / zakwestionowany). Połączenie kart tworzy wniosek dopiero wtedy, gdy ma oparcie logiczne — pochopne oskarżenie zbija wiarygodność gracza.

Pięć parametrów w skali 0–100: Stabilność usług (S, start 70 → 20 po ataku), Wiarygodność materiału (D, start 0), Morale (M, start 70 → 45), Podejrzenia administracji (P, start 0), Zaufanie pracowników (Z, start 50). Dodatkowe flagi: INFILTRACJA, WYKRYCIE, WENDETA, WYCOFANIE, PAKIET i E20_PRZEKAZANE. Przekroczenie granicy pozostaje odnotowane, nawet gdy gracz później wybierze legalną ścieżkę.

Relacje indywidualne (start 50, zakres 0–100): Daniel ID, Jacek IJ, Mirek IM, Maciek 2 I2, Kinga IK, Iwona II, Ewa IE. Zmiany tylko przy opisanych wyborach i tylko raz. ≥65: zaufanie i pomoc, 35–64: zawodowa współpraca, <35: dystans lub odmowa opcjonalnej pomocy. Wymaganego dowodu nie blokuje sam poziom relacji. Obliczaj wynik po każdym zdarzeniu; wszystkie wskaźniki ogranicz do 0–100.

Wspólne reguły: każdy dowód ma osobny stan i wartość; punkty D obliczane są z sumy bieżących wartości kart oraz premii/korekt (limit 100). Nie dopisuj ponownie punktów za znalezienie tej samej karty. M, S, P i Z mierzą skutki działań, nie stanowią dowodu winy. Wybory konfrontacyjne wpływają na relacje tylko tam, gdzie wskazano konsekwencje.

Punkty kontrolne zapisują się po kluczowych węzłach fabularnych. W trybie standardowym sekwencje napięcia (np. włamanie na III piętro) operują na liczniku akcji i patroli, a tryb dostępności pozwala złagodzić presję czasową bez usuwania konsekwencji decyzji.

# PROLOG — Pozorna rutyna i godzina zero

## P.01 | 08:05 — Zaloguj się do rzeczywistości

**Miejsce:** I piętro, helpdesk. Cel: poznaj zespół, system zgłoszeń i układ budynku.

Poranek pachnie tanią kawą i mokrym asfaltem za oknem. Na monitorze wisi typowa kolejka zgłoszeń: „Internet nie działa” (ticket otwarty trzy tygodnie temu), „Mysz sama się rusza” oraz „Drukarka udaje, że mnie nie zna”. Na wielkiej metalowej szafie w rogu przyklejono krzywą kartkę: „NIE CHOWAĆ TU ZŁOMU. MACIEK 2, TO DO CIEBIE”.

**MIREK:** Kto zmienił nazwę sieciową drukarki na drugim piętrze na „Skarbonka”?

**MACIEK 2:** To nie ja. Ja bym wpisał „Niszczarka budżetu”.

**JACEK:** Jak skończycie audyt nazewnictwa, mam tu trzydzieści alertów SNMP z urządzenia, które od pół roku leży w magazynie bez zasilacza.

**DANIEL:** Dzień dobry, panowie. Kawa jest, tickety są, audyt za dwie godziny. Na razie nikt nie umiera, więc proszę bez rewolucji.

Maciek 2 proponuje zakład o kawę: kto pierwszy zamknie trzy poranne zgłoszenia. Gracz dostaje kontrolę nad postacią, komunikatorem i mapą pięter.

## P.02 | Trzy zwykłe sprawy

**Zgłoszenie A — „Drukarka z charakterem”.** Na II piętrze Basia nie może wydrukować zestawienia kosztów nr F-042. Gracz sprawdza kolejkę wydruku, zatrzaskuje niedomkniętą pokrywę podajnika i wznawia bufor. Basia zabiera świeży, papierowy wydruk do teczki — później ten egzemplarz okaże się bezcenny, gdy wersja cyfrowa zniknie lub zostanie podmieniona.

**BASIA:** Wydrukowało? Matko, cud!

**MACIEK 1:** Nie cud, pani Basiu, tylko niedomknięta pokrywa.

**BASIA:** To wpisz w systemie, że pokrywa czyni cuda. Jak zwykle ratujecie mi życie.

**Zgłoszenie B — „Gość, którego nie ma”.** Na parterze Kinga prosi o sprawdzenie rzutnika przed prezentacją w sali „Wisła”. W kalendarzu recepcji widać dwa wpisy: „Audyt, 10:00” oraz „Okno serwisowe K-17, 08:30” — bez nazwiska technika i bez akceptacji IT. Zbadanie rejestru daje kartę E01 (D+3).

**KINGA:** Słuchaj, a Daniel dzisiaj zostaje do końca dnia?

**MACIEK 1:** Coś się dzieje? Chcesz zgłosić awarię?

**KINGA:** Nie, skąd. Dyrektor Wolski pytał, czy cały wasz dział jest dziś na miejscu.

**Zgłoszenie C — „Zaginiony patchcord”.** W serwerowni Mirek każe zinwentaryzować trzy nieopisane kable przy szafie R2. Maciek 2 podpowiada schemat adresacji firmy: R2-P14 oznacza Szafę R2, Port 14 na patchpanelu. To naturalne wprowadzenie do hybrydowej zagadki klucza w Akcie II.

**MIREK:** Na naklejce masz całą prawdę o sieci. Tylko w tym budynku nikt nie umie czytać ze zrozumieniem.

**MACIEK 2:** Zgłoszenie zamknięte. Umiejętność czytania wdrożona na produkcję.

W holu Wolski zatrzymuje Maćka przy automacie z kawą. WOLSKI: „Dzisiaj posiedzenie. Nie chcę, żeby ktoś was gonił z podpisami bez podstaw. Jak zobaczycie ryzyko, zgłaszajcie wprost”. MACIEK 2: „To ja zgłaszam, że automat zjadł mi piątaka”. WOLSKI: „To akurat sprawa dla rady nadzorczej”. Po raz pierwszy gracz widzi go jako człowieka, który potrafi słuchać.

Warianty: ukończenie A daje Z+5, B/C łącznie M+3. E01 (D+3) tylko za zbadanie kalendarza; jeżeli go pominięto, wraca w III.01. Kopia F-042 jest dostępna później także bez prologu — wymaga wtedy rozmowy z Basią zamiast natychmiastowego przekazania.

## P.03 | 09:12 — Pierwsza rysa

Na tablicy ogłoszeń wisi świeży komunikat: „NADZWYCZAJNE POSIEDZENIE WS. REORGANIZACJI — DZIŚ, 17:00”. Pod spodem oderwany róg kartki z nagłówkiem „Ocena gotowości IT”. W serwerowni Jacek marszczy brwi nad wykresem ruchu SMB — skoki są nieregularne, jak przy masowym indeksowaniu udziałów sieciowych. Daniel odkłada słuchawkę ze zmarszczonym czołem.

**DANIEL:** Wolski dzwonił. Chce do południa raportu gotowości, powiedział, że przyjmie też listę zastrzeżeń. Zobaczymy, czy naprawdę.

**JACEK:** Bez wyników audytu? Po tym, jak dwa tygodnie temu obcięli nam okno na aktualizacje?

**DANIEL:** Nie podpiszę pustego papieru. Jeszcze by mi nad nazwiskiem dopisali, że ręczę własną głową za serwer z 2016 roku.

## P.04 | 09:19 — Godzina zero

Radio cichnie, bo strumień sieciowy zrywa połączenie. Sekundę później monitoring Zabbixa wpada w histerię — dziesiątki czerwonych alertów zalewają ścianę ekranów. Na stanowiskach w całym budynku otwierają się okna terminala, rozszerzenia plików zmieniają się w oczach na .locked, a tapety znikają pod jednym, agresywnym komunikatem:

**!!! SYSTEM ZABLOKOWANY — DANE ZASZYFROWANE !!!**

TWOJE PLIKI ZNAJDUJĄ SIĘ POD KONTROLĄ ZEWNĘTRZNEJ GRUPY.

PANEL DESZYFROWANIA: NIEDOSTĘPNY. NIE WYŁĄCZAJ KOMPUTERA.

**OCZEKUJ NA DALSZE INSTRUKCJE. CZAS UCIEKA: 07:41:00**

Telefony na helpdesku zaczynają dzwonić wszystkie naraz. Dzwoni przerażona Basia z księgowości, dzwoni Kinga z recepcji. Maciek 2 patrzy na wędrujące po ekranach kłódki, blednie jak ściana i przestaje łapać oddech.

**MACIEK 2:** To leci po wszystkim… po księgowości, po udziałach, po całości! Zaraz przyjdą z góry i powiedzą, że to przez nas, że ja coś kliknąłem… To koniec, rozumiecie?!

Zanim ktokolwiek zdąży go zatrzymać, Maciek 2 robi trzy kroki w bok, otwiera wielką metalową szafę na sprzęt w rogu pokoju, wchodzi między kartony z kablami i zatrzaskuje za sobą drzwiczki. Zapada sekunda surrealistycznej ciszy.

**MIREK:** No cóż. Chyba właśnie dokonał fizycznej segmentacji personelu.

**DANIEL:** Mirek, daruj sobie. Konkrety! Jacek — zabezpieczasz stan maszyn, Mirek — ograniczasz ruch. Maciek — raport zakresu. Żadnego przypadkowego resetowania urządzeń; jeśli trzeba powstrzymać aktywne szkody, uzgadniamy decyzję i dokumentujemy ją. Najpierw zatrzymujemy krwawienie. Winnych znajdziemy potem.

Wybór gracza: „Wchodzę w to, tniemy WAN” / „Daj mi dostęp do konsoli, lecimy po kolei” / „To nie wygląda na przypadek, Daniel”.

Cięcie na czerń. Tytuł: OPERACJA CZARNA LISTA. Stabilność S spada do 20, Morale M spada do 45. Rusza tryb kryzysowy.

# AKT I — Zabezpieczenie systemów bez zacierania śladów

## I.01 | Zadanie 1 — Globalne odcięcie (Kill Switch)

**Miejsce:** Helpdesk / konsola brzegowa. Cel: odciąć firmę od internetu i zdalnych kanałów, zamykając incydent w kontrolowanej bańce.

Na ekranie „Mostor Edge Gateway” miga pięć aktywnych grup interfejsów: główne łącze WAN_ISP1, zapasowe WAN_ISP2, tunele WireGuard/IPSec do oddziałów, brama zdalnego serwisu RDP/AnyDesk oraz szkielet wewnętrzny LAN_CORE. Ruch wychodzący skacze nienaturalnie, choć pakiety z szyfrowanych stacji krążą głównie wewnątrz.

[EDGE-GW-01] ACTIVE INTERFACES:

  ether1-WAN_ISP1     | UP   | TX: 412 Mbps (ANOMALY)

  ether2-WAN_ISP2     | UP   | TX:  18 Mbps

  wg0-VPN_BRANCHES    | UP   | TX:  64 Mbps

  gw-REMOTE_SVC       | UP   | SESSION: svc_k17_maint

  bridge-LAN_CORE     | UP   | INTERNAL TRAFFIC ONLY

Gracz musi wyłączyć interfejsy zewnętrzne (WAN_ISP1, WAN_ISP2, wg0-VPN, gw-REMOTE_SVC), ale zostawić aktywny szkielet zarządzania LAN_CORE, by nie stracić podglądu na to, co dzieje się wewnątrz sieci. Wyłączenie wszystkiego naraz ślepi zespół — Mirek natychmiast koryguje błąd.

**MIREK:** Świat odcięty. Zamknęliśmy szczury w klatce. Problem w tym, że my też jesteśmy w tej klatce.

**JACEK:** Na trzech stacjach szyfrowanie trwa mimo odcięcia internetu. To może być kod uruchomiony wcześniej albo komunikacja lokalna. Sprawdzamy, nie zgadujemy.

Dzwoni Wolski: „Klienci pytają, co się stało. Dajcie mi orientacyjny zakres, żebym mógł wysłać komunikat. I proszę, nie obiecujcie krótkiego terminu, jeśli nie macie pewności”. Daniel odkłada telefon z ulgą. Dopiero przy drugim telefonie, po pierwszych skargach, dyrektor zaczyna naciskać na przywrócenie łączności.

**DANIEL:** Nie podniosę zewnętrznych usług w ciemno. Pokażę panu raport, uzgodnimy bezpieczną alternatywę. Na razie proszę o komunikat dla klientów.

**Decyzja I-A — Komunikat dla firmy.** A: Rzetelny („Mamy incydent sieciowy, izolujemy zagrożenie, nie wyłączajcie komputerów, przechodzimy na procedury papierowe” → Z+10, P+3). B: Uspokajający („Chwilowa awaria, za 15 minut wszystko wróci” → Z+4 teraz, potem Z−12). C: Konfrontacyjny („Zarząd żąda otwarcia sieci mimo infekcji” → M+3, P+12, Daniel kręci głową i każe trzymać nerwy na wodzy).

Wynik: S+10, karta E02 „Raport z odcięcia brzegu i aktywnej sesji gw-REMOTE_SVC” (D+5).

## I.02 | Zadanie 2 — Chirurgiczna izolacja (VLAN i ACL)

**Miejsce:** Serwerownia. Cel: ograniczyć ruch między segmentami i zabezpieczyć ślady, uwzględniając ryzyko dalszych szkód lokalnych.

W serwerowni wybucha krótki, ostry spór między Mirkiem a Jackiem. Mirek ma już rękę przy listwie zasilającej i konsoli portów, gotów wyciąć prąd na zainfekowanych piętrach. Jacek łapie go za ramię.

**JACEK:** Odłączenie sieci nie usuwa RAM-u, ale wyłączenie zasilania usuwa stan ulotny. A samo odcięcie sieci nie musi zatrzymać szyfrowania lokalnego. Nie róbmy wszystkiego naraz bez uzgodnienia.

**MIREK:** A jak nie zatnę ruchu między działami, za pięć minut nie będzie czego ratować!

**DANIEL:** Kwarantanna, obserwacja i zabezpieczenie dowodów tam, gdzie jest to możliwe. Tam, gdzie szkoda trwa, uzgadniamy ograniczenie działania maszyny. Kopie offline zostają poza incydentem.

Mechanika zagadki: Na konsoli switcha core gracz konfiguruje polityki izolacji dla pięciu stref:

VLAN 10 [IT_MGMT]       -> STATUS: MONITOR  | ALLOW: ONLY SSH/SYSLOG FROM MGMT

VLAN 20 [FINANSE]       -> STATUS: INFECTED | ACL: DROP TCP 445(SMB), 135(RPC), 5985(WinRM) -> QUARANTINE

VLAN 30 [OBSLUGA]       -> STATUS: INFECTED | ACL: DROP LATERAL -> QUARANTINE

VLAN 40 [ADMINISTRACJA] -> STATUS: INFECTED | ACL: DROP LATERAL -> QUARANTINE

VAULT   [BACKUP_OFFLINE]-> STATUS: AIR-GAP  | LEAVE DISCONNECTED (DO NOT MOUNT!)

Rozwiązanie: trzy strefy infekcji (VLAN 20, 30, 40) trafiają do kwarantanny regułami ACL, IT_MGMT pozostaje w trybie obserwacji kryminalistycznej, a VAULT pozostaje odłączony (air-gap). Panel uwzględnia aktywne procesy lokalne i przekazuje ich stan Jackowi. Błędna próba podpięcia backupu lub wyłączenia całej sieci oznacza korektę i wskazówkę. S+18, E03 (D+5).

**Decyzja I-B — Priorytet wsparcia.** Księgowość (Z+8, Basia później natychmiast pomaga z fakturą), Obsługa klienta (Z+5, S+5 dzięki procedurze awaryjnej) lub Pełne zrzuty pamięci (D+5, Z−4 za opóźnienie wsparcia dla ludzi).

## I.03 | Zadanie 3 — Akcja „Szafa” i inwentaryzacja strat

**Miejsce:** Helpdesk i obchód pięter I–III. Cel: wyciągnąć Maćka 2 z paniki i zmapować skalę infekcji.

Daniel kuca przy metalowej szafie. Nie szarpie drzwi, nie drwi. Stuka dwa razy kostkami dłoni w blachę.

**DANIEL:** Maciek. Słyszysz mnie?

**MACIEK 2 (ze środka):** Nie ma mnie. Jestem zapasowym zasilaczem UPS.

**DANIEL:** Słuchaj, zasilaczu. Ograniczyliśmy rozprzestrzenianie, nadal pracujemy nad stanem stacji. Potrzebuję człowieka, który obejdzie piętra i spisze każde zainfekowane stanowisko co do numeru inwentarzowego. Bez dotykania klawiatur, sama robota w terenie. Otwórz, kiedy będziesz gotowy.

Wybór gracza: A „Idziemy razem. Jedno biurko na raz, pilnuję ci pleców” (M+10); B „Nikt poza tobą nie zna lepiej numerów stacji” (M+6); C „Wyłaź, nie rób wstydu przed działem” (M−10, Daniel ucina ton Maćka 1).

Maciek 2 wychodzi z odciśniętym na policzku kartonem, bierze podkładkę z listą i rusza z Tobą na obchód. Spisujecie statusy stacji: w księgowości (F-05, F-07 czerwone; F-09 wyłączona wcześniej), w obsłudze (E-02 czerwona; E-04 żółta; E-06 czysta) i przez przeszkloną ścianę korytarza administracji (A-01, A-03 czerwone; A-04 czysta).

Przy piątym stanowisku Maciek 2 nagle się zatrzymuje i porównuje numery z porannym grafikiem. Na trzech pierwszych zaszyfrowanych stacjach (F-05, F-07, A-01) widnieje ten sam wpis serwisowy z 08:30: „K-17”.

**MACIEK 2:** Czekaj… to nie szło losowo po sieci. Ktoś przeleciał dokładnie te maszyny, które stały na liście porannego serwisu. Jakby wiedział, gdzie leżą konkretne foldery.

**MACIEK 1:** Zapisujemy wzorzec jako fakt do weryfikacji. Jeszcze nikogo nie wieszamy na słupie.

Prawidłowy wpis do raportu („Korelacja infekcji z porannym oknem serwisowym K-17”) daje E04 (D+8) i M+8. Misja opcjonalna I-O1 („Kolejka bez systemu” przy recepcji) daje Z+8 i pozwala zaobserwować podejrzane zachowanie Kingi.

### I-O2 | Excel ważniejszy niż życie

Na II piętrze Marek z obsługi klientów twierdzi, że jedyny egzemplarz harmonogramu zamówień znajduje się na zablokowanej stacji. MAREK: „Ja go zapisywałem codziennie! Na pulpicie!” MIREK: „Pulpit. Najpopularniejszy system kopii zapasowych w Polsce”.

Gracz porównuje wydruk ostatniej wersji (11 grudnia), wykaz kopii B2 i listę R-018. Wybiera: potwierdzić dostępne wersje i uzgodnić ręczny tryb (Z+6, IJ+4), obiecać pełny odzysk bez podstaw (Z+2, po II.04 Z−8), zignorować zgłoszenie (Z−3). Po B2+E08 pokaż potwierdzone pozycje, pozostałe oznacz do ręcznego uzupełnienia. Misja nie daje cudownego odzysku całej pracy.

Relacje: odpowiedź A w scenie szafy I2+12, B I2+8, C I2−15 i ID−5. Rzetelny raport E04: IJ+5. Jeżeli gracz wybrał komunikat I-A A, ID+5; I-A C, ID−5. Wybór wsparcia księgowości ułatwia III.05, ale nie usuwa pozostałych misji.

## I.04 | Przejście — „Dlaczego nadal coś miga?”

Mimo globalnego odcięcia WAN i reguł ACL, wykres ruchu szkieletowego na głównym MikroTiku nadal pulsuje w regularnych, 15-sekundowych interwałach.

**MIREK:** To nie ma prawa migać. A wygląda, jakby ktoś urządził sobie dyskotekę na moim core routerze.

**JACEK:** Może zwykła anomalia wewnętrzna, może celowa. Siadamy do modelu ruchu i porównujemy raporty — bez zgadywania.

# AKT II — W głąb kodu i infrastruktury

## II.01 | Zadanie 4 — Pętla na MikroTiku

**Miejsce:** Serwerownia, konsola WinBox / RouterOS. Cel: odfiltrować celowo skonstruowane pętle routingu maskujące ukryty kanał M-27 i zweryfikować go z niezależnym czujnikiem.

Mirek otwiera tablice routingu i reguły Mangle na głównym MikroTiku. Logi lecą z prędkością setek linijek na sekundę — ktoś skonfigurował trzy pary symetrycznych pętli przekierowań, które zalewają Sysloga szumem, maskując właściwy strumień danych.

/ip route print detail (FRAGMENT TABLICY — AKTYWNY SZUM):

  #1  dst=10.40.1.0/24  gw=10.40.9.1   comment='sync_a'  <-> #2 dst=10.40.9.0/24 gw=10.40.1.1 [LOOP!]

  #3  dst=10.20.4.0/24  gw=10.20.8.1   comment='sync_b'  <-> #4 dst=10.20.8.0/24 gw=10.20.4.1 [LOOP!]

  #5  dst=10.30.2.0/24  gw=10.30.7.1   comment='sync_c'  <-> #6 dst=10.30.7.0/24 gw=10.30.2.1 [LOOP!]

  #7  dst=10.10.99.27/32 gw=10.40.0.17 comment='M-27'    [ASYMMETRIC TUNNEL -> NO RETURN LOOP]

**MIREK:** Cwaniak zapiął trzy pary pętli, żeby zalać nam Sysloga śmieciami. Ale sama asymetria w tabeli niczego jeszcze nie przesądza — porównaj wpis M-27 z podsieci administracji (10.40.0.17) z niezależnym raportem czujnika, zanim wrzucimy to w czarną dziurę.

Mechanika: oznacz trzy pary pętli (sync_a, sync_b, sync_c) jako sztuczny szum. Dla niesymetrycznej trasy #7 (M-27) zestaw pomiar z VLAN 40 z niezależnym raportem czujnika („M-27 — zgodny czas i znacznik”), a następnie przekieruj trasę w czarną dziurę (type=blackhole / null route). Wykres anomalii natychmiast spada do zera, lecz monitorowanie trwa.

Wynik: S+10, E05 „Anomalia M-27 potwierdzona przez dwa źródła” (D+7), M+3 i IM+5 za samodzielne rozwiązanie.

## II.02 | Zadanie 5 — Logi dostępowe i fałszywy okup

**Miejsce:** Stanowisko analizy Jacka. Cel: odtworzyć oś czasu włamania, rozbroić przykrywkę okupu i zweryfikować fałszywy trop.

Jacek wrzuca na dwa monitory skorelowane dzienniki Active Directory oraz treść pliku README_DECRYPT.txt. Szybko okazuje się, że „hakerzy” odwalili fuszerkę: w nocie okupu podany portfel kryptowalutowy ma niepoprawną sumę kontrolną, a rzekomy link kontaktowy nigdy nie istniał. Prawdziwa bomba siedzi w logach uwierzytelniania:

[L01] 03.12 16:40 | AD_CHANGE  | Utworzenie okna serwisowego K-17 (ref. WS-31)

[L02] 04.12 07:55 | LOGON_4624 | Pierwsze nietypowe logowanie konta svc_k17_maint (wewnętrzne IP)

[L03] 19.12 14:02 | PROC_4688  | Test skryptu blokady ('proba_v1') z konta svc_k17_maint [v02]

[L04] 20.12 08:30 | ACCESS_LOG | Wejście / rezerwacja serwisowa K-17 bez nazwiska

[L05] 20.12 09:19 | CRYPTO_EVT | Masowe szyfrowanie udziałów + rzut ekranu okupu

[L06] 20.12 09:23 | NOTE_CHECK | Niepoprawna suma kontrolna portfela; brak kanału płatności

[L07] 04.12 07:58 | TASK_SCHED | Wpis podpisany 'J.Admin' — pozorna zbieżność z Jackiem!

**JACEK:** Najwcześniejszy potwierdzony nietypowy wpis jest z czwartego grudnia. Nie wiemy, czy dostęp zaczął się właśnie wtedy. Wczorajszy test i dzisiejszy alarm łączą się z tym samym kontem, ale to nie wskazuje jeszcze osoby.

**MACIEK 1:** Czyli Wolski. Od rana naciskał na podpisanie gotowości i otwarcie WAN-u.

**JACEK:** Nacisk to poszlaka, nie wyrok. Mamy konto, datę i brak realnego okupu. Zostaw emocje na później — układamy oś czasu.

Mechanika: wskaż najwcześniejszy potwierdzony ślad L02 (4 grudnia), powiąż przygotowanie L01/L03, a L06 oznacz jako przesłankę przykrywki, nie dowód sprawcy. L07 „J.Admin” to automat Job_Admin_Sync; jego nazwa nie przypisuje działań Jackowi. Jacek przyznaje, że 4 grudnia uznał alert za rutynowy. Spokojna korekta: M+5, IJ+8, E07 (D+4); bezpodstawne oskarżenie: M−8, IJ−12. E07 można później odzyskać w B.02.

Wynik: E06 „Oś czasu L01–L06 i przesłanki fałszywego okupu” (D+12). Daniel zleca kontrolowany przegląd zagrożonych dostępów i dokumentuje działania (P+7).

## II.03 | Zadanie 6 — Analiza artefaktów i hybrydowa zagadka odzysku

**Miejsce:** Izolowane laboratorium i szafy R1–R3. Cel: ocenić artefakty na kopii testowej i odzyskać rejestr R-018 za pomocą wewnętrznego indeksu awaryjnego.

Zanim zespół przywróci produkcję, Ty i Maciek 2 pracujecie na sklonowanym obrazie zarażonej stacji (oryginał leży zabezpieczony u Jacka jako dowód). W konsoli diagnostycznej trzeba przeprowadzić dwuetapową operację:

**Etap 1 — Analiza obrazu.** Gracz klasyfikuje sześć artefaktów na sklonowanej maszynie: zabija i usuwa złośliwe wpisy (aktywny proces szyfrujący sys_upd32.exe, zadanie harmonogramu K17_Watchdog i klucz autostartu RunOnce), zachowuje jako dowód zrzut pamięci (memdump_0919.dmp) i zrzut komunikatu, a zostawia nietknięte prawidłowe usługi (agent monitoringu, bufor wydruku). Oryginał pozostaje zabezpieczony u Jacka.

**Etap 2 — Hybrydowy indeks odzyskiwania.** R-018 to awaryjny rejestr krytycznych dokumentów przygotowany wcześniej przez IT; jego trzy fragmenty klucza sesyjnego powiązano z oznaczeniami fizycznych portów szaf R1–R3. Gracz łączy ślad fizyczny z tabelą Jacka:

- **Ślad fizyczny (Serwerownia):** Na kartce schematu awaryjnego przy szafach krosowych (wg zasady poznanej w Prologu) podświetlone są trzy aktywne porty testowe w kolejności magistrali: 1) R1-P07, 2) R2-P14, 3) R3-P22.

- **Ślad cyfrowy (katalog Jacka):** R3-P22 = B71D | R1-P07 = 4F8A | R1-P08 = 00FF (przynęta) | R2-P14 = 9C2E.

Złożenie sekwencji 4F8A–9C2E–B71D otwiera moduł odzysku. Rejestr R-018 otwiera się bez błędów; Jacek porównuje jego zawartość ze stanem kopii.

**MACIEK 2:** No proszę, nasze naklejki jednak do czegoś się przydały.

**JACEK:** To indeks rejestru, nie dowód znajomości topologii przez napastnika. Sprawdźmy, co faktycznie udało się odzyskać.

Wynik: E08 „Odzyskany rejestr R-018” (D+8), S+7. Jeśli gracz nie rozwiąże, Jacek odzyskuje podstawowe tabele (S+3, brak E08).

## II.04 | Zadanie 7 — Strategiczny dylemat backupów offline

**Miejsce:** Serwerownia. Cel: wybrać obraz do przywrócenia systemów, balansując między utratą pracy ludzi a ryzykiem wpuszczenia uśpionego backdoora.

Jacek prezentuje cztery kopie offline: B1 (1 grudnia — najstarsza, wymagająca sprawdzenia), B2 (3 grudnia, 12:00 — wykonana przed najwcześniejszą potwierdzoną anomalią), B3 (10 grudnia — dane nowsze, ryzyko kompromitacji), B4 (19 grudnia — po zarejestrowanym teście). Żadna kopia nie otrzymuje gwarancji czystości. Każda przechodzi przegląd w laboratorium przed użyciem.

**BASIA (przez telefon):** Chłopaki, jeśli cofniecie nas o dwa tygodnie, to my z dziewczynami będziemy wpisywać faktury do Sylwestra!

**JACEK:** Wiem, pani Basiu. Ale jeśli wgram obraz z wczoraj i za godzinę znowu wszystko wybuchnie, to nie będzie już nawet czego wpisywać.

**DANIEL:** Bierzemy odpowiedzialność za decyzję. Patrzymy na datę pierwszego śladu z logów i wybieramy świadomie.

- **Wybór A — B2 + zweryfikowane dane R-018:** najkorzystniejszy wariant w modelu po testach. S+20 (lub +15 bez E08), Z+8, E09 D+8, IJ+5.

- **Wybór B — B1:** ostrożniejsza czasowo, lecz nadal wymagająca weryfikacji. S+14, Z−10 (−4, jeśli pomogłeś Basi), E09 D+8.

- **Wybór C — B4:** w laboratorium wykryto anomalię; nie podłączamy obrazu do produkcji. S−4 i Z−8 za opóźnienie, po powrocie do B2 S+12, E09 D+5. Nie doliczaj wartości wariantu A ponownie.

Wybór D — B3: można zbadać raport testowy. Widoczne karty: dokumenty biznesowe zgodne z wykazem, obraz systemu niepewny. Wybór „odzyskaj tylko zweryfikowane dokumenty, bazę odtwórz z B2” daje S+18 i Z+5, E09 D+8; wybór pełnego obrazu kończy się wykryciem niezgodności i przejściem do B2: S+10, Z−5, E09 D+5. Nie ma pewności co do danych poza zweryfikowanym zakresem.

Na ekranie statusu kluczowe usługi stopniowo świecą na zielono. Reszta pozostaje w kolejce odbudowy; straty danych i ręczne odtwarzanie zależą od wyboru kopii.

## II.05 | Misja opcjonalna — Kawa dla żywych

Niezależnie od morale, Maciek 2 siedzi w kuchni, gapiąc się w pusty kubek. Możesz przynieść mu herbatę i zamienić dwa słowa bez żartów z szafy.

**MACIEK 2:** Wszyscy widzieli, jak tam wszedłem.

**MACIEK 1:** Wszyscy też widzieli, że wyszedłeś i wyłapałeś K-17 na stacjach, kiedy nam uciekło.

**MACIEK 2:** Dziwne. Numerki na naklejkach były prostsze niż zwykły oddech.

Wspierająca odpowiedź daje M+8, I2+12. Wysokie zaufanie Maćka 2 wpływa na jego gotowość do wspólnego działania, nie wymusza zgody na odwet.

# AKT III — Podwójny agent

## III.01 | Maska życzliwości (scena przeplatana z Aktem I)

Podczas pierwszego obchodu pięter podchodzicie z Maćkiem 2 do recepcji. Kinga równo układa wizytówki, wygląda na szczerze zmartwioną. Ścisza głos, jakby dzieliła się tajemnicą.

**KINGA:** Chłopaki, straszne co się dzieje… Słyszałam rano, jak dziewczyny z drugiego piętra mówiły, że ktoś otworzył dziwny załącznik w mailu. Może to od tego poszło? Macie już coś? Zrobiliście kopie?

**MACIEK 2:** Na razie spisujemy, co padło.

**Wybór III-A.** A: Zbywasz ją ostrożnie („Jeszcze analizujemy, nie puszczamy plotek” → P bez zmian). B: Wygadujesz się o porannym serwisie K-17 (P+12 — Kinga natychmiast doniesie o tym Wolskiemu, co podniesie czujność na III piętrze!). C: Prosisz o wydruk rezerwacji sali (dostajesz E01, jeśli go jeszcze nie masz).

Kiedy Kinga odwraca się po wodę, na rogu jej biurka leży odwrócona karteczka z odręcznym dopiskiem: „W. — potwierdzić przed 15:00, czy IT ma czyste kopie”. Szybkie spojrzenie zapisuje obserwację E10a (D+2).

## III.02 | 13:08 — Zdrada na korytarzu

Po wyjściu z księgowości Maciek 1 mija recepcję. Kinga urywa rozmowę telefoniczną, gdy zauważa technika. Gracz słyszy tylko fragment, który nabiera znaczenia dzięki wcześniejszym obserwacjom.

**KINGA (do słuchawki):** Nie, tego nie potwierdzili. Pytałam o kopie. Przed piętnastą, tak. Ale ludzie są wściekli, nie tak miało być…

E10b (D+5) to notatka z fragmentu rozmowy; nie wskazuje rozmówcy. Maciek 2 proponuje sprawdzić, czy historia o załączniku jest zgodna z chronologią i czy Kinga znała K-17. Jeżeli gracz nie słyszał fragmentu, dowiaduje się o nim od Maćka 2 (D+3, stan relacja świadka).

## III.03 | Tablica śledcza — pierwsze połączenie kropek

Na tablicy: E04+E06 potwierdzają przygotowanie incydentu; E01+E10a+E10b wykazują, że Kinga wiedziała o rezerwacji i interesowała się kopiami, choć wskazywała na załącznik; E06+E07 nie potwierdzają winy Jacka. Gracz zaznacza sprzeczność: historia załącznika vs. wcześniejsze zdarzenia. Minimum dwa z trzech tropów Kingi pozwalają zadać jej konkretne pytania. Brak kart nie blokuje rozmowy, ale ogranicza możliwość uzyskania E11a.

**DANIEL:** Idziemy do niej. Pytamy o sprzeczności, nie wymyślamy historii za nią. Jeśli chce odejść, nie zatrzymujemy jej. Nie mamy jeszcze dowodu, że uruchomiła atak.

## III.04 | Przyciśnięcie do ściany — przesłuchanie Kingi

**Miejsce:** Pusta salka „Wisła” obok recepcji. Atmosfera jest gęsta i bezlitosna.

Kinga zgadza się na krótką rozmowę w salce Wisła. Drzwi pozostają uchylone. Na stole gracz układa karty, zamiast zaczynać od oskarżenia. Kinga próbuje zachować spokój.

**MACIEK 1:** Powiedziałaś, że to załącznik. Dlaczego więc pytałaś o kopie i rezerwowałaś K-17?

**KINGA:** To nie ja rezerwowałam. Rudzki przyniósł kartkę. I co z tego?

**MACIEK 2:** Z tego tyle, że powiedziałaś nam inną wersję niż wynika z papierów. Chcemy usłyszeć twoją, a nie Wolskiego.

Trzy rundy; gotowość współpracy K startuje od 1 (0, jeśli ujawniono E04 w III.01). Zakres 0–5. Po każdej rundzie zapisujemy decyzję. Wymóg E11a: K≥3 i dobrowolne przekazanie materiału.

- **Runda 1 — Sprzeczność.** A: przedstaw E01 i E10b, jeśli obie dostępne (K+2); tylko jedną (K+1). B: pytanie „Skąd wiedziałaś o piętnastej?” (K+1). C: oskarżenie o napisanie wirusa (K−1, IK−8). Kinga przyznaje jedynie sondowanie IT, jeśli K≥2.

- **Runda 2 — Obietnica.** A: pokaż E10a i zapytaj, kto kryje się pod W. (K+1, jeśli karta istnieje). B: „Co ci obiecano?” (K+1, IK+5). C: „Nie ma dla ciebie miejsca w żadnej wersji tej firmy” (K−1, IK−10). Przy K≥3 Kinga wskazuje Wolskiego, obietnicę etatu i kryptonim MOST, ale nie zna treści WS-31 ani zakresu nieprawidłowości finansowych.

- **Runda 3 — Dokument.** A: zaproponuj dobrowolne przekazanie fragmentu korespondencji służbowej (K≥3: E11a D+8, IK+10). B: zakończ rozmowę bez materiału (IK+3). C: naciskaj mimo odmowy (P+15, IK−12); Kinga ostrzega dyrektora. Informacja o naradzie o 15:00 jest w publicznym kalendarzu, niezależna od jej współpracy.

**KINGA (jeśli współpracuje):** Mówili, że skończy się zmianą szefa IT. Wiedziałam, że mam was okłamywać. Nie wiedziałam, że zablokują pół firmy. Jeśli odmawia, wypowiada tylko: „Nie mam wam nic więcej do powiedzenia”.

**DANIEL:** To, co ci obiecali, nie cofa tego, co zrobiłaś. Wracamy na górę, panowie. Mamy cel.

## III.05 | Misja opcjonalna — Druga wersja faktury F-042

W księgowości Basia wyciąga z torebki papierowy wydruk F-042, który uratowałeś dla niej w Prologu, i zestawia go z oficjalnym raportem F-042-R przesłanym na posiedzenie. W pierwszej wersji widnieje pozycja „koszt nieudanego wdrożenia: 420 000 zł” (suma 620 000 zł). W wersji dla zarządu ta pozycja wyparowała (suma 200 000 zł).

**BASIA:** Nie jestem prokuratorem, Maciek. Ale wiem, co sama liczyłam w zeszłym tygodniu. Ktoś wyciął prawie pół miliona straty jednym kliknięciem.

Wskazanie rozbieżności 420 tys. zł daje E12 (D+8), ale potwierdza jedynie pierwszy element spisku. Jeśli brak wydruku prologu, Basia odnajduje podpisaną kopię archiwalną po dodatkowej rozmowie, niezależnie od Z; wysoki Z skraca scenę.

### III.06 | Nie tak się umawialiśmy (Ewa Marciniak)

13:25. W korytarzu Ewa zatrzymuje Maćka. Nie chce rozmawiać w gabinecie. W salce pokazuje dwa wydruki z nagłówkami FIN-18 i WYC-20. EWA: „My mieliśmy przenieść koszty, nie wyłączyć firmę. To była jego wersja. Teraz mówi, że wszystko podpisałam ja”.

**MACIEK 1:** „Podpisała pani?”. EWA: „Raport tak. Ataku nie. Proszę mnie nie mylić z niewinną”.

Gracz porównuje cztery karty kategorii: F-042 420 tys. zł kosztu; FIN-18 1,8 mln zł zamówień; FAK-24 2,4 mln zł kwestionowanych zawyżeń; WYC-20 8,5 mln zł różnicy wyceny. Dokumenty oznaczają te kategorie jako rozłączne. Pytanie: która kwota jest potwierdzonym pominięciem kosztu? 420 tys. zł; suma ekspozycji 13,12 mln zł, nie ustalonej szkody. Odpowiedź „13,12 mln skradziono” powoduje sprostowanie bez bonusu.

Wybór: A „Przekaż dokumenty Iwonie, ale opisujemy też twoją rolę” (IE+12, II+6, E22 D+10); B „Nie jesteś jedyną osobą, którą trzeba rozliczyć” (IE+5, E22 D+10 jeśli wcześniejsze E12); C „Zapomnimy o twoim podpisie, jeśli obciążysz Wolskiego” (ID−8, II−10, E22 stan zakwestionowany, bez punktów). Ewa nie otrzymuje gwarancji bezkarności. Jeżeli gracz ją zignoruje, E22 może później trafić przez audyt albo kopię teczki FIN.

W finale Ewa zeznaje dobrowolnie przy IE≥65 lub zweryfikowanym E22/E15. Przy IE<35 odmawia komentarza, pozostawiając dokumenty. Złożenie wyjaśnień nie przesądza wyniku postępowania.

# AKT III B — Wróg wewnątrz

## B.01 | 13:40 — Kontrofensywa administracji

Zanim zespół zdąży ułożyć plan, na głównej tablicy i w firmowym intranecie pojawia się oficjalny komunikat zarządu: „W związku z krytycznym zaniedbaniem bezpieczeństwa po stronie działu IT, Zarząd rozważa natychmiastowe przekazanie infrastruktury podmiotowi zewnętrznemu. Posiedzenie decyzyjne: dziś, 17:00”.

Wolski wchodzi spokojnie, w idealnie wyprasowanej marynarce, z cienką teczką. Kładzie przed Danielem komunikat i projekt czasowego odsunięcia zespołu. Nie krzyczy; starannie dobiera słowa.

**WOLSKI:** Zgodziłem się na wasze działania ratunkowe. Teraz rada oczekuje niezależnej oceny, a nie raportu pisanego przez ludzi, których ocenia. Rozumiesz, Daniel?

**DANIEL:** Zgodzę się na niezależny audyt w pięć sekund. Ale nie oddam serwerowni w środku incydentu bez formalnego protokołu, żeby ktoś po mnie posprzątał dowody.

**WOLSKI:** Oczywiście. Tylko że o siedemnastej rada będzie głosowała. Zadbaj, żebyś do tego czasu miał argumenty.

Wolski rzuca na biurko formularz CZ-L-01. Na liście do zwolnienia stoją wszystkie wasze nazwiska: Daniel, Jacek, Mirek, Maciek 1, Maciek 2. W stopce wydruku widnieje nazwa pliku: Czarna_lista_v3.docx — oraz data utworzenia: 19 grudnia, 18:15. Dzień przed atakiem.

**MACIEK 2:** No proszę. Przynajmniej raz wpisali nas wszystkich na ten sam projekt z wyprzedzeniem.

E13 (D+8) potwierdza wcześniejsze przygotowanie wersji listy, nie sam motyw. Weryfikacja metadanych i treści nastąpi w IV i V.

## B.02 | Podrzucony dokument — „Winny jest Jacek”

Piętnaście minut później z sekretariatu trafia do obiegu „wyciek” — wydruk Z-099 z rzekomym logiem testu skryptu z 19 grudnia, gdzie w polu autora widnieje podpis „autoryzacja: J. Admin (Jacek)”. Ktoś próbuje rozbić zespół od środka, wrabiając starszego administratora.

Mechanika dedukcji: Porównując Z-099 z kartami E06 i E07, gracz obnaża dwa fałszerstwa: 1) J.Admin to nazwa systemowego zadania automatycznego Job_Admin_Sync, a nie inicjał Jacka; 2) prawdziwy test L03 w logach pochodził z konta svc_k17_maint (wersja 02), nie z konta automatu (wersja 01). Rozwiązanie daje E14 (D+8) i M+8. Publiczne oskarżenie Jacka bez sprawdzenia obniża morale o M−15 i rani relację aż do finału. Jeżeli gracz obronił Jacka faktami: IJ+12; przy oskarżeniu IJ−15. Przeprosiny po korekcie dają IJ+6. E07 jest dostępne tu jako dodatkowa karta, jeśli wcześniej pominięte.

**JACEK:** Jeśli macie wątpliwości, pytajcie wprost. Ale nie dajcie się rozegrać kartką z drukarki.

**MIREK:** W tej firmie nawet ekspres do kawy ma własne konto domenowe. Ktoś liczył, że nie zajrzymy w szczegóły.

## B.03 | Daniel pod presją i telefon z centrali

Daniel dostaje wezwanie na dywanik. Kiedy wraca dwadzieścia minut później, jest spokojny, ale w oczach ma czysty gniew: podsunęli mu do podpisu protokół incydentu z pustą rubryką „przyczyna techniczna”. Odmówił. W międzyczasie po cichu zadzwonił do Iwony — niezależnej audytorki z jednostki nadrzędnej — która obiecała przyjrzeć się sprawie, jeśli dostanie twarde papiery przed głosowaniem o 17:00.

### B.03a | Protokół niezgodności

Wolski pozostawia formularz: „Przyczyna techniczna: …; odpowiedzialny: dział IT”. Daniel prosi Maćka o porównanie projektu z E02 i E06. Gracz może zaznaczyć „przyczyna w toku ustalania”, dołączyć raport i poprosić o formalny protokół (ID+10, E23 D+5); podpisać wersję z nieuzasadnionym przypisaniem winy (ID−12, D−8, P−4); odmówić bez wyjaśnienia (P+8, ID−3).

**DANIEL:** Podpis to nie święty obrazek. Podpisuje się treść, nie to, co ktoś dopisze po fakcie. Przy poprawnej odpowiedzi Iwona otrzymuje kopię odmowy i potwierdza, że wynik analizy nie jest jeszcze rozstrzygnięty.

## B.04 | Rozdroże taktyczne — „Po cichu” czy „Na papier”?

**KLUCZOWY WYBÓR KAMPANII.** Sama relacja Kingi i lista CZ-L-01 nie wystarczą — Wolski bez problemu się tego wyprze. Twarde dowody (zlecenie sabotażu WS-31, ukryte zestawienia strat i uchwała sprzedaży dla Brzeg Partnerzy) leżą na III piętrze, w zamkniętej strefie administracji. O 15:00 kierownictwo schodzi na dwie godziny na naradę przed posiedzeniem.

Na tablicy taktycznej gracz wybiera sposób przeprowadzenia Operacji „Po piętnastej”:

- **WARIANT A — „PO CICHU” (nieuprawniona infiltracja).** Dwóch Maćków podejmuje decyzję o wejściu do zamkniętej strefy. Dostęp do kopii E15–E18 i opcjonalnego E21, presja ograniczonego czasu oraz ryzyko wykrycia i zakwestionowania pochodzenia dokumentów. Ustaw INFILTRACJA=tak niezależnie od wyniku. Ryzyko nie znika po rezygnacji z odwetu.

- **WARIANT B — „NA PAPIER” (audyt).** Gracz wchodzi z upoważnieniem A-04 i sprawdza sprzeczne wersje dokumentów w obecności świadków. Wymaga więcej dedukcji i pojedynków słownych, daje mocniejszą dokumentację E19. Pełny pakiet E15–E18 oraz E20 jest osiągalny niezależnie od Kingi. Brak E21, więc brak nielegalnego odwetu na prywatnych urządzeniach.

**MIREK:** Jeśli wejdziemy tam z papierkiem od audytorki, to Wolski wystawi nam puste segregatory i się uśmiechnie. Jak chcemy konkret, musimy wejść na ich biurka po piętnastej.

**JACEK:** A jeśli wejdziemy bez zgody, Wolski będzie miał prawdziwy argument przeciwko nam. Mieliśmy go rozliczyć, a nie dostarczyć mu obronę.

**DANIEL:** Decyzja należy do ciebie, Maciek. Ale pamiętaj: cokolwiek wybierzesz, bierzemy na klatę rachunek.

# AKT IV — Operacja „Po piętnastej”

## WARIANT A — „PO CICHU” (Infiltracja III piętra)

### IV.01A | 15:04 — Zadanie 8: Obejście zabezpieczeń elektronicznych

**Miejsce:** Korytarz III piętra. Muzyka schodzi w głęboki, pulsujący bas; słychać tylko szum wentylacji, odległy gong windy i kroki patrolu Janusza schodzącego na II piętro.

Strefę administracji oddzielają przeszklone drzwi z elektronicznym czytnikiem kart RFID. Wasze identyfikatory IT zostały rano zablokowane przez Rudzkiego — przyłożenie karty wywoła alarm i natychmiastowy wpis w logach ochrony. Nie macie fizycznego klucza.

Mechanika zagadki: Maciek 2 staje na czatach przy zakręcie korytarza, nasłuchując windy. Ty otwierasz puszkę serwisową obok ościeżnicy (tę samą, którą dział IT montował dwa lata temu) i podpinasz tester okablowania. Na schemacie musisz zidentyfikować parę przewodów przekaźnika elektrozaczepu, omijając zasilanie i pętlę sabotażową TAMPER, i przekierować impuls otwarcia z pominięciem kontrolera dostępu:

[SERVICE BOX — DOOR_3F_ADMIN]

  PIN 1-2 [RED/BLK]  : 12V DC POWER       (DO NOT SHORT)

  PIN 3-4 [YEL/GRN]  : TAMPER LOOP        (ALARM TRIGGER!)

  PIN 5-6 [BLU/WHT]  : RELAY_UNLOCK (NO)  -> BRIDGE IMPULSE TO OPEN

  PIN 7-8 [BRN/ORG]  : WIEGAND DATA LOG   (BYPASS)

Ciche kliknięcie elektrozaczepu. Zero wpisu w logach ochrony, zero alarmu. Jeśli pomylisz się na linii TAMPER, w dyżurce Janusza miga ostrzeżenie (P+15 i skrócenie okna czasowego). INFILTRACJA=tak, P+10. Po dwóch błędach gracz może wciąż wycofać się do audytu, zachowując flagę INFILTRACJA.

**MACIEK 2 (szeptem):** Dobra, weszliśmy. Jak mnie kiedyś zamkną, to chociaż powiem, że za styl, a nie za kliknięcie w link z fakturą.

System presji: Od momentu wejścia tyka licznik Okna Bezpieczeństwa (9 jednostek akcji przy P≤40, 7 przy 41–70, 5 przy P>70). Każde przeszukanie, kopiowanie lub błąd zużywa jednostki. Czytanie znalezionych dokumentów zatrzymuje czas, aby gracz nie musiał czytać fabuły w pośpiechu.

### IV.02A | 15:09 — Gabinet Wolskiego i pokój Rudzkiego

W środku panuje sterylny półmrok, rolety są opuszczone do połowy. Na biurku Wolskiego stoi włączony komputer stacjonarny — ekran jest zablokowany osobnym, lokalnym kontem administratora spoza firmowej domeny (hasło z AD nie działa). Obok, w pokoju Rudzkiego, wisi tablica korkowa, a pod biurkiem stoi przepełniony kosz z pociętymi i zmiętymi wydrukami.

### IV.03A | Zadanie 9 — Fizyczne zagadki i łamanie lokalnego hasła

**Cel:** przełamać ekran blokady na komputerze Wolskiego przed powrotem ochrony lub dyrektora.

Dzielicie się robotą w pokoju — dwa punkty widzenia spięte w jedną łamigłówkę:

- **Maciek 2 (kosz i biurko Rudzkiego):** wygrzebuje zmięte wydruki i cztery ocalałe paski z niszczarki. Po złożeniu linii tekstu odczytuje wewnętrzną notatkę o polityce haseł stacji posiedzenia: „Schemat logowania: [KRYPTONIM]#[DDMM]![SEKTOR] — nie zapisywać na monitorze, odświeżyć pod projekt mostowy”. Czwarty pasek o remoncie jest przynętą.

- **Ty / Maciek 1 (Tablica korkowa Wolskiego):** Na tablicy przypięte są trzy teczki projektowe z datami i oznaczeniami sektorów: „FALA — remont | 17 XII | Sektor C”, „TOR — transport | 10 XII | Sektor A” oraz zakreślona czerwonym markerem karteczka: „MOST — reorganizacja (Brzeg) | 20 XII | Sektor B”.

**MACIEK 2:** Mam wzór hasła! Kryptonim, kratka, dzień-miesiąc, wykrzyknik, sektor. I pisze coś o moście.

**MACIEK 1:** Na tablicy MOST stoi na dwudziestego grudnia, sektor B. Wpisuję: MOST#2012!B.

Ekran blokady znika — jesteście na pulpicie Wolskiego. E11a oszczędza jedną jednostkę akcji, ponieważ kryptonim MOST jest już podświetlony na tablicy. Błędne hasło daje podpowiedź i kosztuje jedną jednostkę okna.

### IV.04A | Zadanie 10 — Dowody i pokusa odwetu

Wpinasz zaszyfrowany pendrive serwisowy. Na dysku lokalnym są cztery główne foldery dowodowe oraz dodatkowy folder ZDALNY_DOSTEP z kartą E21. Każde badanie kosztuje jedną jednostkę okna; na ekranie widać stan materiału. E19 powstaje później po niezależnej weryfikacji, nie przez sam fakt zdobycia kopii.

- **Folder FIN → E15 (D+12):** F-042-P (620 tys. zł, w tym 420 tys. zł ukrytego kosztu) oraz korespondencja Marciniak o pominięciu pozycji. Załącznik FIN-18/WYC-20 daje E22 (D+10) po poprawnym rozróżnieniu czterech kategorii, jeżeli nie uzyskano go wcześniej.

- **Folder REORG → E16 (Projekt sprzedaży, D+12):** projekt M-20 i notatka z 18 grudnia opisują uzależnienie rekomendacji sprzedaży od wykazania niewydolności IT. Intencja wykorzystania incydentu jest mocną przesłanką, a jego zlecenie potwierdza dopiero E17.

- **Folder SERWIS → E17 (Zlecenie sabotażu, D+18):** Podpisana przez Wolskiego i parafowana przez Rudzkiego karta WS-31 dla podwykonawcy K-17: „Scenariusz pełnej niedostępności, blokada wskazanych udziałów, komunikat pozorujący ransomware, identyfikator techniczny M-27”. Bezpośredni łącznik między logami Jacka a gabinetem Wolskiego!

- **Folder INNE → E18 (Czarna lista v3, D+8) + opcjonalny E20 (D+5):** Edytowalny plik Czarna_lista_v3.docx z adnotacją „do użycia po incydencie” oraz ukryty załącznik „Drugi egzemplarz — odbiorca: Centrala / S. (21 XII)” odblokowujący wątek Druga Lista.

- **Folder ZDALNY_DOSTEP → E21 (Profile domowe administracji — pokusa odwetu):** eksporty konfiguracji prywatnych tuneli VPN, zapisane tokeny zdalnego pulpitu oraz powtarzane hasła, których Wolski, Rudzki i Marciniak używają na swoich prywatnych komputerach w domach. To nie dowód na incydent, lecz broń odblokowująca Cyfrową Wendetę w Akcie V. Brak punktów D.

**MACIEK 2:** To już nie są dowody na incydent. To pokusa, żeby zrobić im to samo, co oni nam.

**Wybór A:** „Zostawmy sobie tę możliwość” — E21, I2−10, IJ−5, IM+5. B: „Nie bierzemy tego” — brak E21, M+5, I2+7. Flaga INFILTRACJA pozostaje w obu przypadkach.

### IV.05A | 15:28 — Napięcie: Wolski wraca na piętro!

Kiedy pasek kopiowania dobiega 90%, za szybą na korytarzu rozlega się gong windy i szybkie, ciężkie kroki. Słychać głos Wolskiego rozmawiającego przez telefon: „Zostawiłem teczkę w gabinecie, zaraz schodzę!”. A od strony schodów słychać klucz Janusza obchodzącego piętro.

Gracz ma sekundy na reakcję:

- **Opcja 1 — Zimna krew i kamuflaż:** błyskawicznie zamykasz okna, wciskasz Win+L, wrzucasz zmięte papiery z powrotem do kosza, a przy drzwiach w korytarzu grasz przed Januszem awarię gniazdka sieciowego. Jeśli I2≥65 i M≥60, Maciek 2 bez mrugnięcia okiem kryje pendrive i sypie technicznym żargonem — wychodzicie czysto (P+5, WYKRYCIE=nie). Przy niższym zaufaniu lub morale Janusz nabiera podejrzeń i wpisuje wasze nazwiska do zeszytu obchodów (P+12, WYKRYCIE=tak).

- **Opcja 2 — Błyskawiczna ucieczka klatką ewakuacyjną:** zrywasz pendrive, ale nie zdążysz zablokować ekranu ani posprzątać biurka Rudzkiego. Wolski widzi odblokowany monitor lub przesunięte papiery — P+25. Gracz zachowuje tylko zdobyte karty; WYKRYCIE=tak, jeśli P po zdarzeniu ≥75.

- **Opcja 3 — Wpadka po wyczerpaniu okna:** Wolski i Janusz zastają zespół w strefie, wybucha awantura, P=95, WYKRYCIE=tak. Zatrzymujecie już skopiowane pliki (jeśli I2≥65, Maciek 2 wynosi pendrive z E17 w rękawie!), lecz pozostają one niezweryfikowane. Iwona może poprosić o niezależne kopie, nie usuwa to jednak konsekwencji wejścia.

## WARIANT B — „NA PAPIER” (Oficjalny audyt)

Jeśli w B.04 wybrałeś drogę legalną, o 15:04 meldujecie się na III piętrze z oficjalnym upoważnieniem audytorki Iwony (A-04). Portier Janusz sprawdza dokumenty i wpuszcza was z Panią Teresą do pokoju dokumentacji audytowej.

- **IV.01B — Zadanie 8B:** Upoważnienie. Dobierz A-04, III piętro, 15:00–15:40, obecność opiekunki; A-08 dotyczy magazynu IT, A-12 akt HR poza zakresem. Janusz zapisuje wejście. W razie błędu Iwona poprawia zakres. Okno: 9 jednostek przy P≤40, 8 przy P 41–70, 7 przy P>70. Każda kwerenda 1, czytanie bez kosztu.

- **IV.02B — Zadanie 9B:** Indeks MOST-20-B. Na tablicy: FALA 17 XII C, TOR 10 XII A, MOST 20 XII B. Karta „projekt zmiany właścicielskiej, dzisiejsze posiedzenie” wybiera MOST. Teresa: „U nas nawet tajemnica ma sygnaturę i trzy pieczątki”. Prawidłowa sygnatura otwiera katalog; koszt 1.

- **IV.03B — Zadanie 10B:** Katalog ma E15, E16, E18, E20 oraz wrzutkę WS-31 bez karty odbioru. E17 jest możliwe przez poniższą kwerendę. E19 przyznaj po opisaniu źródeł i zgodności wersji. E22 dostępne przez FIN, jeśli wcześniej nieuzyskane. Brak E21.

### IV.04B | Wyścig o wersję WS-31

W katalogu są trzy kopie: WS-31-A — zamówienie, 3 grudnia, K-17; WS-31-B — karta odbioru, 19 grudnia, M-27; WS-31-C — anulowane zamówienie remontowe, 10 grudnia, TOR. Gracz zestawia A+B oraz E06 i E05; prosi Teresę o kopię B z rejestru wydań, a Iwonę o zestawienie obu. Koszt 2 jednostek; E17 pełne, D+18. Jeżeli wcześniej ma E11a, zna numer WS-31 i koszt wynosi 1. Kinga pomaga, ale jej zeznanie nie jest konieczne.

Zagadkę można rozwiązać pomimo braku E11a. Gdy zabraknie czasu, IV.06 umożliwia uzupełnienie jednego dokumentu w archiwum. E19 wymaga osobnego kroku: wpisz zakres, źródło, datę, wersję, osoby obecne; koszt 1. Nieznane pochodzenie pozostaje wyraźnie opisane.

- **IV.05B — Wolski próbuje przerwać kontrolę.** WOLSKI: „To są materiały robocze, które nie podlegają temu zakresowi”. IWONA: „Projekt uchwały M-20 odwołuje się do WS-31. Właśnie dlatego to materiał istotny”. Gracz wskazuje odniesienie M-20 → WS-31 (II+8), prosi o decyzję na piśmie (II+3, P+5), albo rzuca osobiste oskarżenie (P+12, II−8, koszt 1). Janusz i Teresa potwierdzają wizytę; Wolski nie może sam unieważnić zgody.

## IV.06 | 15:40 — Powrót na I piętro

Powrót o 15:40. Jacek melduje stan rzeczywisty według S: powyżej 65 działają usługi krytyczne; 55–64 część działa z obejściami; poniżej 55 firma pozostaje poważnie ograniczona. Niezależnie od ścieżki Iwona może uzyskać jedną brakującą kartę E15, E16 lub obie składki WS-31 dla E17 z archiwum, jeśli znany jest właściwy identyfikator (E06 wystarcza dla WS-31). Otrzymany duplikat jest weryfikowany w V.01, przed posiedzeniem. Gracz może też wybrać E20 zamiast brakującego dokumentu. Nie da się w ten sposób zdobyć E21.

### IV.07 | Kinga wraca

Jeżeli IK≥55 albo gracz odpuścił naciski w III.04, Kinga pojawia się przy drzwiach IT. KINGA: „Wolski powiedział, że nie będzie mi już potrzebny mój identyfikator. Myślałam, że kupuję sobie pracę. Chyba kupiłam własne zwolnienie”.

Wybór: przyjąć dobrowolną relację (IK+10, E24 D+6; jeśli brak E11a, E24 potwierdza dezinformację, ale nie zastępuje technicznego E17); odesłać do Iwony (IK+5, E24 przekazane audytorce); odrzucić (IK−10). Jeśli IK<55 i wcześniej ostrzegła Wolskiego, może nie wrócić; komplet śledztwa pozostaje możliwy.

# AKT V — Cyfrowa wendeta

## V.01 | 16:10 — Ostateczna dedukcja na tablicy

W pokoju IT panuje cisza przed burzą. Zanim zdecydujecie, jak uderzyć, spinacie na tablicy cztery główne tezy śledztwa:

- **Teza 1 — Zatajenie kosztu:** E15 + E12 (E12 opcjonalnie wzmacnia potwierdzenie). E22 rozszerza zakres do 13,12 mln zł ekspozycji; nie upoważnia do stwierdzenia kradzieży tej kwoty.

- **Teza 2 — Projekt sprzedaży:** E13 + E16; E18 potwierdza przygotowaną listę i adnotację. Wniosek: plan wykorzystania incydentu do uzasadnienia reorganizacji.

- **Teza 3 — Zlecenie incydentu:** E05 + E06 + E17. Bez pełnego E17 pozostaje hipotezą. Połącz identyfikatory M-27 i WS-31 z niezależnym źródłem.

- **Teza 4 — Rola Kingi:** E10a/E10b + E11a lub E24 potwierdzają dezinformację i przekaz informacji. Bez wyjaśnień jej bezpośrednia rola pozostaje hipotezą. Nie przypisuj jej napisania ransomware.

Za prawidłowe rozróżnienie wszystkich dostępnych tez od hipotez: D+5, M+3, IJ+5. Brak dokumentu oznacz „do wyjaśnienia”. Weryfikacja E19: Iwona sprawdza pochodzenie, daty i wersje E15–E17, także w niezależnych rejestrach po infiltracji. Jeśli wszystkie trzy są pełne, zgodne z E06 i niezależnie potwierdzone, uznaj ich stan za zweryfikowany; E19 (D+8), II+8. E19 nie usuwa flagi INFILTRACJA. Bez źródłowej zgodności żadna liczba D nie zastępuje brakującego dowodu.

## V.02 | 16:25 — Narada: granica, której nie da się cofnąć

Najważniejsze usługi wracają w zakresie zależnym od S. O 17:00 rada rozpoczyna posiedzenie. Iwona może wnieść o odroczenie głosowania, ale nie obiecuje rozstrzygnięcia do wieczora. Jeśli gracz wybierze wendetę, o 17:00 Daniel wnosi formalne zastrzeżenie z dostępnymi faktami; rada odracza ostateczną decyzję do 10:00 następnego dnia, również przy niepełnym pakiecie. Dzięki temu wieczorny finał nie następuje po dokonanej i nieodwracalnej sprzedaży.

**MIREK:** Jeśli Wolski znowu ucieknie za prawników, firma zniknie. Jeżeli mamy E21, możemy zrobić mu powtórkę z dzisiejszego poranka — prosto na jego prywatnym ekranie w domu.

**JACEK:** Jeśli zrobimy z tego odwet na prywatnych urządzeniach, sami staniemy się sprawcami. Nie będę brał udziału. Mogę zweryfikować dokumenty, nic więcej.

**MACIEK 2 (wstaje, głos mu nie drży):** Rano siedziałem w szafie, bo bałem się, że nas zniszczą. Teraz boję się, że wygramy, ale sami zamienimy się w bandziorów. Ja w szantaż nie wchodzę.

**DANIEL:** Mirek ma rację w jednym — w tej firmie procedury często chronią silniejszych. Ale Jacek i Maciek też mają rację: jeśli przekroczymy tę linię, to nie ma już powrotu. Maciek… ty przyniosłeś dowody z trzeciego piętra. Jak to kończymy?

Wybór: A — Sprawiedliwość (ID+5, IJ+8, II+8); B — Cyfrowa Wendeta (tylko E21; IM+10, I2−18, IJ−20); C — Priorytet firma (ID+5, Z+4). D — Druga lista to dodatkowa flaga, nie odrębna główna ścieżka. Gracz ma jeszcze możliwość wycofania się z B przed uruchomieniem.

## V.03 | Zadanie 11 — Kontr-payload: punkt bez powrotu

**Ścieżka B wymaga E21.** Ścieżki A i C prowadzą do przekazania pakietu Iwonie. Na Ścieżce B gracz konfiguruje chirurgicznie precyzyjny kontr-payload: nie ma szyfrować ani niszczyć rodzinnych zdjęć, lecz przejąć pełny ekran domowych komputerów dyrektorów pod bezlitosnym ultimatum.

Mirek siada przy odizolowanej stacji. Jacek odkłada kubek: „Nie ma mnie przy tym”. Maciek 2 wstaje. „Rano uciekłem do szafy, bo bałem się tego, co oni robią. Teraz boję się tego, co chcecie zrobić wy”. Daniel milczy. Gracz widzi trzy karty ryzyka: rodzina, odpowiedzialność, zespół.

Mechanika panelu BLACKLIST_CTRL — gracz konfiguruje cztery parametry uderzenia:

- **1.** Wektor dostępu i zakres celów (E21): zestawienie profili zdalnych — wybór ograniczony (Wolski i Rudzki) albo bezkompromisowy (również Marciniak). W drugim M−10, I2−12, IJ−8, IE−20. Objęcie Ewy odwetem nie przyznaje automatycznie dowodów ani kapitulacji.

- **2.** Pakiet dowodowy w komunikacie: podpięcie potwierdzonych sygnatur (F-042, M-20, WS-31, E22, zeznanie Kingi) albo dopisanie niepotwierdzonych zarzutów. Jeżeli gracz wybierze drugie, D−15 i Z−12 — ekran ostrzega, że wniosek nie wynika z materiału.

- **3.** Mechanizm ultimatum: ustawienie licznika 12:00:00, trzech warunków kapitulacji oraz automatycznej wysyłki pełnego archiwum dowodów do prokuratury, rady nadzorczej i redakcji śledczych w razie wyłączenia sprzętu lub zignorowania żądań.

- **4.** Ostatnie ostrzeżenie (Punkt bez powrotu): Maciek 2 prosi o rezygnację. Gracz może wybrać „Wycofuję się” (WYCOFANIE=tak, I2+12, IJ+8, przejście do A lub C) albo „Przyjmuję konsekwencje — odpalamy” (WENDETA=tak, M−10).

**MIREK:** Nie odwrócisz tej decyzji, Maciek. Jesteś pewien? Cisza. Jeśli gracz potwierdzi, następuje cięcie do wieczoru.

## V.04 | Ścieżka A — Sprawiedliwość (Legalna konfrontacja)

Przekazujesz zweryfikowany pakiet dowodowy (E15–E17, E06, E19) audytorce Iwonie tuż przed 17:00. Wchodzicie razem z Danielem na salę posiedzeń „Odra”, gdzie Wolski właśnie rozpoczyna swój spektakl o „katastrofalnej niekompetencji IT”.

**WOLSKI:** Nie możemy narażać spółki na dalsze straty. Rekomenduję natychmiastowe odsunięcie działu IT i podpisanie umowy przejściowej z Brzeg Partnerzy.

**IWONA (na dużym ekranie telekonferencji):** Panie dyrektorze, zanim państwo zagłosują, proszę wyjaśnić komisji podpis pod zleceniem WS-31 z trzeciego grudnia oraz różnicę czterystu dwudziestu tysięcy złotych w raporcie F-042.

Gracz przedstawia E17 → E06 → E16 → E15, w zakresie zebranych kart. Jeżeli E22 jest zweryfikowane, rozszerza pytanie o 13,12 mln zł ekspozycji. Ewa składa wyjaśnienia zgodnie z III.06, nie staje się automatycznie niewinna. Pełny PAKIET oznacza odroczenie sprzedaży i wniosek o niezależne postępowanie. Jeśli INFILTRACJA=tak, Wolski zgłasza zastrzeżenie do sposobu pozyskania materiału; niezależne źródła mogą utrzymać wniosek o kontrolę, ale pozostaje odrębna ocena czynów IT. Brak pełnego pakietu oznacza tylko przekazanie dostępnych informacji.

## V.05 | Ścieżka B — Cyfrowa Wendeta (Odwrócenie ról)

Godzina 21:14. W nowoczesnym salonie Robert Wolski nalewa sobie whisky, przekonany, że po jutrzejszej rundzie jego prawnicy bez problemu rozmyją zastrzeżenia Daniela. Na drugim końcu miasta Paweł Rudzki przegląda wieczorną pocztę na domowym laptopie.

W dokładnie tej samej sekundzie w obu domach kursory myszek zamierają. Wszystkie okna znikają. Ekrany prywatnych komputerów zalewa absolutna czerń, a na środku z głuchym, cyfrowym pulsem wyświetla się bezlitosne odbicie komunikatu z godziny zero:

**WIEMY, CO ZROBILIŚCIE.**

Mamy wszystko: ukrytą stratę 420 000 zł (F-042), ekspozycję 13,12 mln zł,

tajną uchwałę M-20 dla Brzeg Partnerzy, podpisane zlecenie sabotażu WS-31 (K-17 / M-27) oraz rolę Kingi.

**MACIE DOKŁADNIE 12 GODZIN NA SPEŁNIENIE TRZECH WARUNKÓW:**

1. Natychmiastowe, oficjalne wstrzymanie prywatyzacji spółki Mostor.

2. Pełne oczyszczenie działu IT i wycofanie listy CZ-L-01.

3. Złożenie własnych rezygnacji ze skutkiem natychmiastowym.

Jeśli wyłączycie sprzęt, zadzwonicie po prawników albo spróbujecie grać na czas —

kompletna paczka dowodów leci automatycznie do prokuratury, rady nadzorczej i mediów.

**CZAS WŁAŚNIE RUSZYŁ: 11:59:58**

*Uwaga: jeśli brakuje wybranych kart, odpowiednie wiersze na ekranie ulegają skróceniu; jeśli gracz wpisał niepotwierdzone zarzuty, Wolski natychmiast dostrzega blef.*

Dyrektor wciska Ctrl+Alt+Del — bez skutku. Rozłącza Wi-Fi — komunikat nie znika, a jego prywatny telefon natychmiast dzwoni: po drugiej stronie roztrzęsiony Rudzki. RUDZKI: „Robert! Oni są u mnie w domu! Na moim prywatnym laptopie! Mają numery WS-31 i M-27!”. WOLSKI (głos twardnieje): „Zamknij się i niczego nie podpisuj. Sprawdzę, ile naprawdę mają — jutro rozmawiam z prawnikiem”. Przy pełnym PAKIECIE Wolski milknie na długie pięć sekund i powoli odstawia szklankę.

W ciemnym pokoju IT na I piętrze monitor statusu pokazuje dwa zielone znaczniki: DELIVERED / ACKNOWLEDGED. Nikt nie bije brawa. Jeżeli gracz objął odwetem Ewę, na ekranie komunikatora wisi jej jedno, nieodebrane połączenie.

**MIREK:** Poszło.

**DANIEL (cicho):** I od teraz nie odkręcimy tego żadnym protokołem.

Jeśli PAKIET jest niepełny albo D<65, odwet nie przynosi oczekiwanego rezultatu: Wolski wykorzystuje sprawę do zakwestionowania zespołu (E.04). Przy pełnym PAKIECIE i D≥65 rada wstrzymuje decyzję na podstawie dokumentów, lecz odwet staje się oddzielnym przedmiotem kontroli (E.02).

## V.06 | Ścieżka C — Priorytet firma

Gracz zabezpiecza ciągłość działania; nie składa niezweryfikowanych publicznych zarzutów. Dostępny materiał trafia poufnie do Iwony. Daniel negocjuje dyżury i przekazanie obowiązków. Jeżeli PAKIET jest pełny, rada może wstrzymać sprzedaż; w przeciwnym razie rozstrzygnięcie zależy od S i Z.

## V.07 | Ścieżka D — „Druga lista” (Opcjonalny epilog)

Warunek: E20 i prawidłowo powiązany lokalny spisek (E06, E16, E17). Adnotacja centrali wskazuje trop, nie dowodzi udziału całego kierownictwa. Gracz wybiera przekazanie Iwonie (E20_PRZEKAZANE=tak, II+5) albo pozostawienie w materiale do wyjaśnienia (flaga nie). Epilog D wyłącznie po głównym A lub B i przekazaniu tropu.

# EPILOG — Dzień po

## E.01 | Zakończenie A — Sprawiedliwość

**Warunki:** ścieżka A lub C, pełny PAKIET, D≥65. Flaga INFILTRACJA nie blokuje wygranej śledczej, ale zmienia jej konsekwencje; nie nazywamy tego wtedy czystą wygraną.

Poranek. Komunikat: „Posiedzenie odroczono. Trwa niezależne wyjaśnianie incydentu i dokumentów sprzedaży”. Jeżeli S jest wysokie, Basia wraca do części rozliczeń; jeśli nie, nadal działa procedura papierowa. Kinga składa wyjaśnienia przy E11a/E24. Jeżeli INFILTRACJA=tak, pojawia się osobna notatka dotycząca wejścia do strefy; przy WYKRYCIE=tak zespół musi przekazać sprawę do niezależnego rozpatrzenia.

**IWONA (przez telefon):** Dobra robota, panowie. Prawnicy Wolskiego próbują jeszcze krzyczeć, ale przy tej spójności logów i dokumentów nie mają się czego złapać. Długa droga przed nami, ale firmę uratowaliście.

**DANIEL:** Wreszcie możemy pić kawę z jednego kubka dziennie, a nie z czterech.

Plansza po trzech tygodniach: sprzedaż nadal wstrzymana do zakończenia kontroli, dokumenty przekazano właściwym organom, a firma odbudowuje pozostałe systemy. Wynik postępowania nie jest przesądzony.

## E.02 | Zakończenie B — Zimna wygrana (Cena Cyfrowej Wendety)

**Warunki:** ścieżka B, WENDETA=tak, pełny PAKIET i D≥65.

O 07:30 pojawia się informacja, że Wolski i Rudzki rezygnują z uczestniczenia w posiedzeniu do czasu wyjaśnień. Rada odracza głosowanie, ale nie potwierdza bezkarności IT. Wersja publiczna zdarzeń i dokumenty są badane niezależnie. Odwet przyniósł efekt polityczny, lecz nie gwarantuje prawnej wygranej.

W pokoju nie ma szampana. Jeżeli IJ<35, Jacek bierze urlop i nie chce rozmawiać z Maćkiem; w innym przypadku mówi, że będzie współpracował z audytorką, lecz nie usprawiedliwi odwetu. Maciek 2 wypowiada kolejną kwestię niezależnie od relacji; przy I2<35 po niej odchodzi, przy wysokiej relacji zostaje, ale wyznacza granicę.

**MACIEK 2:** Wygraliśmy. Firma stoi, mamy pracę, oni zniknęli. To dlaczego czuję się, jakbyśmy właśnie zakopali coś w lesie?

**MIREK:** Bo zrobiliśmy to, czego nikt inny nie miał odwagi zrobić. System nas nie obronił, więc obroniliśmy się sami.

**DANIEL:** Zapamiętajcie: nie ma zwycięstwa, które unieważnia to, co zrobiliśmy. Jeśli przyjdą pytać, będziemy odpowiadać za własne decyzje.

Wariant mroczny: WENDETA zawsze prowadzi do osobnej oceny działań zespołu; jeśli WYKRYCIE lub bezkompromisowy zakres, dochodzi również materiał z tych zdarzeń. W kadrze telefon IT dzwoni, a nikt nie sięga po słuchawkę.

## E.03 | Zakończenie C — Pyrrusowe zwycięstwo

**Warunki:** niepełny PAKIET lub D<65, brak WENDETY oraz firma operacyjnie uratowana: S≥65 albo S≥55 i Z≥55.

Kluczowe usługi działają, lecz część danych trzeba odtworzyć. Bez wystarczającego materiału rada kontynuuje procedurę reorganizacji lub zleca dalsze wyjaśnienia. W poniedziałek przychodzą konsultanci. Zespół wygrał technicznie, przegrał ten etap politycznie.

## E.04 | Zakończenie E — Kozły ofiarne (Klęska)

**Warunki:** WENDETA i brak pełnego PAKIETU lub D<65; albo bez WENDETY brak pełnego PAKIETU/D<65 oraz firma niespełniająca warunku operacyjnego.

Wolski wykorzystuje luki w materiale, rada odsuwa IT od części obowiązków, a nowa kartka na drzwiach głosi „Wsparcie zewnętrzne”. Przy WENDECIE lub WYKRYCIU niezależne organy otrzymują dodatkowe zawiadomienie. Daniel do końca pilnuje protokołów. „Nie zostawiam was samych. Będziemy odpowiadać za to, co zrobiliśmy, nie za to, co ktoś nam przypisał”.

## E.05 | Zakończenie D — Druga lista (Rozszerzony epilog A/B)

Po napisach, jeśli spełniono warunek V.07, przychodzi wiadomość Iwony: „Załącznik M-20 ma odbiorcę poza lokalnym oddziałem. To wymaga dalszej weryfikacji”. Nowy węzeł: „ODBIORCA S. — CENTRALA”. Nie potwierdzamy jeszcze ogólnokrajowego spisku.

**MIREK:** Powiedz mi tylko jedno… czy to znowu idzie przez mój router?

**DANIEL:** Nie, Mirek. Tym razem router jest czysty. Pytanie, czy my jesteśmy gotowi na drugą rundę.

## E.06 | Ostatnia scena wspólna — „Szafa”

W zakończeniach A, B i C Daniel stawia na biurku świeżą kawę. Jacek zamyka konsole diagnostyczne, Mirek zwija ostatni patchcord, a Maciek 2 podchodzi powoli do wielkiej metalowej szafy w rogu pokoju. Przekręca mały kluczyk w zamku z wyraźnym trzaskiem.

**MACIEK 2:** Oficjalnie oświadczam, że od dzisiaj trzymamy tu wyłącznie zepsute switche i kable.

**MIREK:** Szkoda. Już zamówiłem czujnik temperatury i wilgotności do monitorowania pracownika.

**MACIEK 2:** Bardzo śmieszne. Jak mnie w ogóle wpisałeś w inwentaryzację?

**MIREK:** Zapasowy moduł helpdesku, sztuki dwie. Jeden Maciek na produkcję, drugi na gorący backup.

W Zakończeniu A Maciek 2 wybucha szczerym śmiechem i chowa kluczyk do szuflady. W Zakończeniu B uśmiech znika po sekundzie — kładzie kluczyk na Twoim biurku i mówi cicho: „Następnym razem, jak będzie trzeba coś załatwić… załatwmy to jak ludzie, dobra?”. W Zakończeniu E oddaje kluczyk Januszowi przed wyjściem z budynku.

*Napis końcowy: „Nie ma systemów, których nie da się złamać. Pytanie tylko, co złamie się w tobie, kiedy będziesz je ratować.”*

# ANEKS A — Rejestr dowodów (E01–E24) i logika śledztwa

PAKIET = zweryfikowane E06, E15, E16, pełne E17 i E19, po poprawieniu błędnej dedukcji. D≥65 to dodatkowa wymagana wiarygodność. E21 nie jest dowodem: odblokowuje wyłącznie ścieżkę B. E22 i E24 poszerzają sprawę, lecz nie zastępują E17. E20 to trop centrali. Wszystkie karty naliczaj jednokrotnie, korygując wartość w razie późniejszej weryfikacji.

| **ID** | **Źródło i znaczenie dowodu** | **Pkt D** | **Gdzie zdobyć** |
| --- | --- | --- | --- |
| **E01** | Kalendarz recepcji: okno serwisowe K-17 bez nazwiska | 3 | Prolog / III.01 |
| E02 | Raport zakresu i izolacji zewnętrznej | 5 | I.01 |
| E03 | Raport kwarantanny i zachowania dowodów | 5 | I.02 |
| **E04** | Inwentaryzacja Maćka 2: wzorzec infekcji na stacjach K-17 | 8 | Akt I (Zad. 3) |
| E05 | Anomalia M-27 potwierdzona przez dwa źródła | 7 | II.01 |
| E06 | Oś L01–L06; najwcześniejszy potwierdzony ślad | 12 | II.02 |
| **E07** | Wyjaśnienie L07: rozróżnienie automatu Job_Admin_Sync od Jacka | 4 | Akt II (Zad. 5) |
| E08 | Rejestr odzysku R-018 | 8 | II.03 |
| **E09** | Raport walidacji backupów offline i odtworzenia usług | 8 (5 po błędzie) | Akt II (Zad. 7) |
| E10a/b | Notatka i fragment rozmowy / relacja świadka | 2+5 (lub 3) | III.01–02 |
| E11a | Dobrowolne wyjaśnienie i harmonogram K-17 | 8 | III.04 |
| E12 | Różnica F-042: 420 tys. zł | 8 | III.05 |
| **E13** | Formularz CZ-L-01 („Czarna_lista_v3” datowana na 19.12) | 8 | Akt III B.01 |
| **E14** | Obalenie fałszywki Z-099 próbującej wrobić Jacka | 8 | Akt III B.02 |
| **E15** | Oryginał F-042-P + mail Marciniak o wycięciu straty 420 tys. zł | 12 | Akt IV (Zad. 10) |
| **E16** | Projekt uchwały M-20 sprzedaży Brzeg Partnerzy (warunek incydentu) | 12 | Akt IV (Zad. 10) |
| E17 | Pełne WS-31 i karta M-27 | 18 | IV-A/B, IV.06 |
| **E18** | Źródłowy plik Czarna_lista_v3 z adnotacją „po incydencie” | 8 | Akt IV (Zad. 10) |
| E19 | Pakiet z niezależnie zweryfikowanymi źródłami | 8 | IV-B / V.01 |
| **E20** | Załącznik „Drugi egzemplarz — Centrala / S.” (odblokowuje D) | 5 | Akt IV (Zad. 10) |
| E21 | Profile VPN i poświadczenia domowych PC administracji (odblokowuje B; nie dowód) | — | IV-A |
| E22 | Rozłączne kategorie ekspozycji: 13,12 mln zł | 10 | III.06 / IV |
| E23 | Protokół niezgodności z raportem | 5 | B.03a |
| E24 | Późniejsze dobrowolne wyjaśnienie Kingi | 6 | IV.07 |

# ANEKS B — Mapa węzłów, rozwidlenia i hierarchia zakończeń

| **Węzeł** | **Następny etap** | **Rozwidlenia i ścieżki awaryjne** |
| --- | --- | --- |
| **P.01–P.04** | I.01 | Pominięte tickety wracają później jako rozmowy; prolog nigdy nie blokuje gry. |
| **I.01–I.03** | II.01 + III.01 | Błędna izolacja korygowana w konsoli; panika Maćka 2 zawsze rozwiązywalna. |
| **II.01–II.02** | II.03 / II.04 | System podpowiedzi Mirka/Jacka po 2 błędach; fałszywy trop L07 do naprawy. |
| **II.03–II.04** | III.02 | Brak R-018: częściowy odzysk; B3/B4: walidacja lub powrót do B2. |
| **III.02–III.04** | III B | Brak E11a nie blokuje E17. E24 możliwe później. |
| **B.01–B.04** | IV-A lub IV-B | KLUCZOWE ROZWIDLENIE: Włamanie po 15:00 (IV-A) vs. Oficjalny audyt (IV-B). |
| **IV-A (Włamanie)** | IV.06 → Akt V | E15–E18 + opcjonalne E21; ryzyko wejścia i odrębna ocena. |
| **IV-B (Audyt)** | IV.06 → Akt V | Pełny pakiet możliwy dzięki zestawieniu WS-31, brak E21. |
| **V.01–V.03** | V.04 / V.05 / V.06 | B tylko z E21; przed potwierdzeniem możliwość przejścia A/C. |
| **V.04–V.07** | E.01–E.05 + E.06 | A/B/C/E według hierarchii; D opcjonalne, E.06 zawsze. |

## Hierarchia zakończeń (jednoznaczna i wyczerpująca)

- **1.** Oblicz SUKCES = PAKIET i D≥65. OPER = S≥65 lub (S≥55 i Z≥55). WENDETA = potwierdzony odwet, nie samo posiadanie E21. Jeżeli WENDETA i nie SUKCES → E (Kozły ofiarne).

- **2.** Jeżeli WENDETA i SUKCES → B (Zimna wygrana).

- **3.** Jeżeli nie WENDETA i SUKCES → A (Sprawiedliwość). INFILTRACJA/WYKRYCIE modyfikują epilog; nie unieważniają zweryfikowanego materiału.

- **4.** Jeżeli nie WENDETA i nie SUKCES → C (Pyrrusowe zwycięstwo) przy OPER, w przeciwnym razie E. Każda kombinacja ma wynik, w tym D=55–64 oraz S=55–64 i niskie Z.

- **5.** D (Druga lista) jest nakładką na A lub B po E20_PRZEKAZANE i spełnieniu V.07. E.06 uruchamia się zawsze. Przy zaniechaniu B przed potwierdzeniem WENDETA=nie i działa punkt 3 lub 4.

### Modyfikatory epilogu — niezależne od głównego wyniku

Firma: S≥65 — działają usługi krytyczne; 55–64 — ograniczony powrót; S<55 — poważny paraliż. Z≥55 przy średnim S oznacza skuteczność procedur awaryjnych. Żaden wynik nie gwarantuje pełnego odzysku wszystkich danych.

Sprzedaż: A/B — odroczona i pod kontrolą; C — procedura kontynuowana lub odroczona z przyczyn operacyjnych, bez rozstrzygnięcia spisku; E — kontrola bez wystarczającej ochrony IT. Nie wydawaj automatycznych wyroków.

Zespół: M≥70 zjednoczony; 40–69 napięty; <40 rozbity. Indywidualne relacje modyfikują dialogi: I2<35 Maciek 2 odchodzi po scenie szafy; IJ<35 Jacek nie świętuje; IM<35 Mirek ogranicza się do obowiązków; ID<35 Daniel stoi za działem formalnie, ale nie ręczy za wybory gracza.

Kinga: E11a/E24 → świadek i osoba współodpowiedzialna za dezinformację; brak → rola do wyjaśnienia. Ewa: E22/E15 → dokumentacja części jej decyzji, możliwość odrębnych wyjaśnień. INFILTRACJA/WYKRYCIE i WENDETA → osobna ocena zachowania IT. Żadna flaga nie przesądza odpowiedzialności prawnej.

# ANEKS C — Misje poboczne, zagadki, testy spójności i zmiany 4.0 → 4.5

## Lista misji pobocznych

- **P.02 A — Drukarka Basi:** wcześniejsza kopia F-042 i złagodzenie strat przy B1; archiwum zapewnia późniejszy dostęp.

- **P.02 B/C — Kalendarz i etykiety R2-P14:** Dają wczesny ślad E01 oraz uczą schematu adresacji szaf pod zagadkę w Akcie II.

- **I-O1 — Kolejka bez systemu:** Buduje zaufanie pracowników (Z+8) i odsłania, jak Kinga sonduje nastroje na parterze.

- **II.05 — Kawa dla żywych:** Kluczowy moment odbudowy Morale (M+8), który decyduje o zimnej krwi Maćka 2 podczas powrotu Wolskiego w Akcie IV-A.

- **III.05 — Druga wersja faktury:** 420 tys. zł różnicy, E12. III.06 — Nie tak się umawialiśmy: Ewa, kwestionowane kategorie ekspozycji, E22.

- **IV.06 — Ostatni rzut do archiwum:** Awaryjna szansa uzupełnienia jednego brakującego dokumentu przed naradą.

- **V.07 — Drugi egzemplarz (E20):** Otwiera furtkę pod kontynuację i pokazuje, że korupcja sięga wyżej niż lokalny oddział.

I-O2 — Excel ważniejszy niż życie: wsparcie pracownika i warunkowe odzyskanie części harmonogramu. B.03a — Protokół niezgodności: E23, odmowa przyjęcia nieudowodnionej winy. IV.07 — Kinga wraca: E24 i dobrowolne wyjaśnienie po porażce wcześniejszej rozmowy.

## Zasady projektowania zagadek

Zagadki wykorzystują czytelne konsole stylizowane na środowisko IT, identyfikatory, raporty i rekwizyty. Wszystkie przesłanki znajdują się w grze. Podpowiedź 1 przypomina legendę, 2 wskazuje problem, 3 oferuje pomoc NPC kosztem premii. Limity czasu nie biegną podczas czytania. Tryb dostępności znosi presję zegara, ale nie skutki decyzji.

## Testy przebiegu scenariusza

- **Mściciel:** IV-A, E21, pełny pakiet zweryfikowany niezależnie, D≥65, potwierdzona WENDETA → B i ewentualnie D. Współpracownicy mogą odmówić udziału, a sprawa IT podlega osobnemu wyjaśnieniu.

- **Śledczy:** IV-B, pełny pakiet E06/E15/E16/E17/E19, D≥65 → A nawet bez E11a. IV-A z tym samym pakietem i brakiem WENDETY także A, lecz z odrębnymi konsekwencjami infiltracji.

- **Ryzykant:** WENDETA przy D=55–64 lub braku E17 → E niezależnie od S. Przy wycofaniu z B i niepełnym pakiecie wynik C przy OPER, inaczej E.

- **Technik ponad polityką:** S=60, Z=55, niepełny pakiet → C; S=60, Z=54 → E. D=65, pełny pakiet, A/C → A; D=64 przy pełnym pakiecie A/C → C lub E zależnie od OPER. E20 bez przekazania nie uruchamia dodatkowego epilogu.

## Podsumowanie zmian względem wersji 4.0

- **1.** Zachowano w 100% całą rozbudowaną fabułę, relacje indywidualne (ID–IE), flagi, 13,12 mln zł ekspozycji (E22), dodatkowe sceny (I-O2, III.06, B.03a, IV.04B, IV.07, wariant B3), odroczenie głosowania o 17:00 oraz szczelną hierarchię zakończeń z wersji 4.0.

- **2.** Przywrócono pełnokrwistą infiltrację w Akcie IV-A: obejście elektrozaczepu w puszce serwisowej DOOR_3F_ADMIN (zamiast symboli MOON/WAVE/GRID), łamanie lokalnego hasła MOST#2012!B z pasków niszczarki i tablicy korkowej, profile zdalne E21 oraz napiętą ucieczkę z kamuflażem Win+L przy powrocie Wolskiego.

- **3.** Przywrócono pełną scenę Cyfrowej Wendety w Akcie V (V.03 panel BLACKLIST_CTRL + V.05 pełny 10-linijkowy ekran 12-godzinnego ultimatum i panika Rudzkiego), zachowując możliwość wycofania się przed kliknięciem oraz wszystkie konsekwencje z 4.0.

- **4.** Przywrócono techniczny klimat zagadek IT (reguły VLAN/ACL z portami SMB/RPC/WinRM w I.02, tablicę routingu MikroTika z pętlami i blackhole w II.01, usuwanie sys_upd32.exe i K17_Watchdog w II.03) oraz usunięto z treści dokumentu asekuracyjne wstawki metatekstowe.

SCENARIUSZ • WERSJA 4.5     |
