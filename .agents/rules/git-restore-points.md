# Punkty przywracania (Git + GitHub) w projekcie c:\gra

W tym repozytorium **nie commitujemy przy każdej drobnej poprawce** — punkty przywracania (commit + tag w Git wysyłany na GitHub) tworzymy **tylko przy grubszych etapach / większych zmianach** albo na wyraźną prośbę użytkownika:

1. **Kiedy tworzyć punkt przywracania**:
   - Po ukończeniu większej funkcji, etapu przebudowy lub spójnej wersji gotowej do przetestowania.
   - Przed bardzo ryzykowną przebudową istniejącego kodu (jeśli są jeszcze niezatwierdzone zmiany).
   - **Nie** robić commita/pusha przy małych poprawkach podglądu, testach pośrednich ani drobnych korektach.
2. **Jak zapisać punkt przywracania**:
   - `git add -A`
   - `git commit -m "Opis większej zmiany"`
   - `git tag -a "punkt-YYYYMMDD-krotki-opis" -m "Punkt przywracania: ..."`
   - `git push origin main --tags`
3. **Uwaga techniczna dla Windows PowerShell w tym środowisku**:
   - Jeśli `HOME` wskazuje na niedostępny dysk `H:\`, przed komendami `git` ustaw `$env:HOME = $env:USERPROFILE` i dopisz `C:\Program Files\Git\cmd` do `PATH`, jeśli `git` nie jest rozpoznawany.
   - Zdalny remote `origin` korzysta z poświadczeń `gh auth git-credential`.
