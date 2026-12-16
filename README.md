# DZIAŁ IT: ZMIANA W CENTRALI (MZDW Edition)

Humorystyczny symulator pracy Działu IT w 3D (FPP) z przełączaniem między 5 bohaterami (*Maciek*, *Mirek*, *Jacek*, *Daniel*, *Maciek 2*).

## Uruchomienie gry
Otwórz plik `index.html` bezpośrednio w przeglądarce albo uruchom lokalny serwer HTTP w katalogu gry:
```powershell
python -m http.server 8000
```
a następnie wejdź na `http://localhost:8000`.

## Punkty przywracania (Git / GitHub)
Każda wersja robocza ma swój **commit** oraz **tag** (`punkt-...`), czyli tzw. punkt przywracania:
- Lista punktów przywracania:
  ```powershell
  git tag -l --sort=-creatordate
  ```
- Powrót do wybranego punktu (przykład):
  ```powershell
  git checkout punkt-20261216-bazowa-wersja-3d
  ```
