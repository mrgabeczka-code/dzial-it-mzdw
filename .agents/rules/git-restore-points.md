# Punkty przywracania (Git + GitHub) w projekcie c:\gra

W tym repozytorium każda zmiana w grze powinna mieć swój **punkt przywracania** (commit + tag w Git wysyłany na GitHub):

1. **Przed rozpoczęciem większej edycji**: upewnij się, że katalog roboczy jest czysty (`git status`). Jeśli są niezatwierdzone zmiany, najpierw zapisz je jako punkt przywracania.
2. **Po zakończeniu i sprawdzeniu każdej zmiany**:
   - Dodaj zmodyfikowane pliki (`git add -A`)
   - Utwórz czytelny commit po polsku (np. `git commit -m "Opis wprowadzonej zmiany"`)
   - Utwórz tag punktu przywracania z datą i krótkim opisem (np. `git tag -a "punkt-YYYYMMDD-HHMM-krotki-opis" -m "Punkt przywracania: ..."`)
   - Wyślij zmiany i tagi na GitHub: `git push origin main --tags`
3. **Uwaga techniczna dla Windows PowerShell w tym środowisku**:
   - Jeśli `HOME` wskazuje na niedostępny dysk `H:\`, przed komendami `git` ustaw `$env:HOME = $env:USERPROFILE` i dopisz `C:\Program Files\Git\cmd` do `PATH`, jeśli `git` nie jest rozpoznawany.
   - Zdalny remote `origin` korzysta z poświadczeń `gh auth git-credential`.
