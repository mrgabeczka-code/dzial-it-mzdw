---
trigger: always_on
---
# Punkty przywracania (Git + GitHub) — projekt Dział IT / Czarna Lista

Pełne zasady git są w `AGENTS.md` (sekcja „Git”). Skrót:

1. Praca na gałęzi `czarna-lista`, nie na `main`.
2. Jeden commit na koniec każdego zadania z `docs/PROGRESS.md` (+ `git push`). Nie rób commitów przy drobnych testach w trakcie zadania.
3. Punkt przywracania (tag) tylko w zadaniu „ZAMKNIĘCIE ETAPU” i po „OK” właściciela:
   - `git add -A`
   - `git commit -m "Opis większej zmiany"`
   - `git tag -a "punkt-RRRRMMDD-krotki-opis" -m "Punkt przywracania: ..."`
   - `git push origin czarna-lista --tags`
4. Zakazane: `git push --force`, `git reset --hard`, kasowanie lub przesuwanie tagów i gałęzi.
5. Windows PowerShell: jeśli `HOME` wskazuje na niedostępny dysk `H:\`, przed komendami `git` ustaw `$env:HOME = $env:USERPROFILE` i dopisz `C:\Program Files\Git\cmd` do `PATH`, jeśli `git` nie jest rozpoznawany. Remote `origin` korzysta z poświadczeń `gh auth git-credential`.
