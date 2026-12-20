# Akt I — dane dla mechanik i inscenizacji

`story/akt1.js` zawiera osiem etapów, w tym opcjonalną misję `i_o2`. Obecne dialogi opisują wynik działań. Zadanie `2.2 AG` powinno podpiąć czynności w świecie i zagadki przed przyznaniem nagród z etapów `i01_komunikat` i `i02_wsparcie`.

- I.01 wymaga odłączenia WAN_ISP1, WAN_ISP2, wg0-VPN i gw-REMOTE_SVC przy zachowaniu LAN_CORE. Błędne odłączenie LAN_CORE wymaga korekty Mirka. Aktywna sesja `svc_k17_maint` należy do raportu E02. Dopiero po poprawnym stanie konsoli ma zostać dostępny wybór komunikatu I-A.
- I.02 wymaga reguł ACL dla VLAN 20, 30 i 40, obserwacji VLAN 10 IT_MGMT oraz pozostawienia VAULT w stanie air-gap. Podłączenie VAULT albo odcięcie całej sieci powinno wyświetlać korektę. Dopiero po poprawnym stanie panelu ma zostać dostępny wybór wsparcia I-B.
- I.03 obejmuje wyjście Maćka 2 z szafy i obchód stanowisk. Wpisy F-05, F-07, F-09, E-02, E-04, E-06, A-01, A-03 i A-04 powinny zostać zebrane w świecie, zanim gracz wybierze treść raportu. E04 i premia za rzetelny raport należą wyłącznie do wyboru korelacji K-17.
- I-O2 wymaga porównania wydruku z 11 grudnia, wykazu kopii B2 i listy R-018. Flagi `IO2_OBIETNICA` oraz `IA_OBIETNICA` oznaczają późniejsze obniżenie Z odpowiednio o 8 po II.04 i o 12 po niespełnionej obietnicy 15 minut. Efekty odroczone trzeba rozliczyć jednokrotnie.
- E02 i E03 mają po 5 punktów D zapisanych w wyborach dialogowych. Po uruchomieniu tablicy dowodów w `2.3 AG` należy przenieść punktację do kart, żeby uniknąć podwójnego naliczenia. Wybór pełnych zrzutów pamięci daje dodatkowe D+5, stąd jego łączne D+10 w dialogu.
- Ustaw obsadę I.01–I.04 przed podejściem gracza. Mechanizm `waitingForCast` wymaga obecności członków `sceneHeroes`. Otwarcie i zamknięcie dialogu nie powinno przenosić postaci.
