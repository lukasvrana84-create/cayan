# Stav projektu

Fáze: **nasazeno na stálé adrese** https://lukasvrana84-create.github.io/cayan/ (4. 12. 2026)

## Struktura
- `app/` je celá aplikace (HTML, CSS, moduly JavaScriptu), nic se nesestavuje.
  - `body3d.js` 3D figurína, `exercises.js` cviky, pózy a videa, `plan.js` sestavy, časy, návrhy vah a pás
  - `store.js` data a převody formátů, `audio.js` signály a rádio, `pwa.js` + `sw.js` aktualizace a offline
  - `ui.js` společné prvky, `workout.js` průběh tréninku, `app.js` obrazovky
- `.github/workflows/nasadit.yml` zveřejní `app/` na GitHub Pages po každém nahrání do větve main a doplní číslo verze.
- Místní spuštění: server `cayan` v `.claude/launch.json`. `tools/dev-build.txt` s libovolným textem zapne místní zkoušku aktualizací (potom soubor smaž a odregistruj service worker).

## Zveřejnění změny
Ulož změny do Gitu a nahraj větev main (`git push`). Za půl minuty je nová verze na adrese. Git je v `C:\Program Files\Git\cmd`, přihlášení si pamatuje Windows.

## Pravidla při změnách
- Nový soubor aplikace přidej i do seznamu `FILES` v `sw.js`.
- Změna formátu dat: zvyš `VERSION` v `store.js` a přidej krok do `STEPS`.
- `CLAUDE.md` obsahuje osobní údaje a do veřejného úložiště nepatří (`.gitignore`).

## Rozhodnutí
- Zvolený čas 45/50/60 min zahrnuje rozcvičku, pauzy i zklidnění. Pás je volitelně navíc.
- Aspoň dva cviky na břicho v každém silovém tréninku, většina cviků na lavici.
- Výchozí váhy odpovídají pravidelně cvičícímu, uživatel je přepisuje.
- Pauzy mezi sériemi a cviky jsou nastavitelné, ušetřený čas doplní série a cviky z `EXTRA`.
- Výměna cviku v sestavě se ukládá do `sub`, aby čas dál vycházel. Vlastní rozpis týdne je v `opt.week`.
- Videa se otevírají v aplikaci YouTube (uživatel má Premium, vložený přehrávač by ukazoval reklamy).
- Veřejný kód na GitHubu je schválený.

## Ověřeno 4. 12. 2026
- Automaticky v prohlížeči: celý trénink se zrychleným časem, obnovení po zavření, záloha, převod dat v1, úprava plánu, vlastní cvik, skluz.
- V prohlížeči na počítači: Kiss hraje i během signálu, offline start na `/` i `/index.html`, odložení aktualizace během tréninku a přechod na druhou verzi bez ztráty historie.
- Videa: přehrávač u všech 23 hlásí připraveno, samotný obraz viděn nebyl.
- Na stálé adrese (prohlížeč na počítači): druhá verze se během tréninku jen stáhla, po jeho ukončení se sama načetla, historie i nastavení zůstaly. Po přesměrování z adresy bez lomítka se aplikace otevře.
- První pokus o druhou verzi selhal na straně GitHubu, proto má nasazení automatický druhý pokus.
- **Fyzický iPhone: neověřeno.**

## Známá omezení
- Nezhasínání displeje používá Wake Lock. Na iPhonu neověřeno, režim nízké spotřeby ho může zakázat.
- iPhone nedovolí webu měnit hlasitost rádia, signály proto hrají přes něj bez zeslabení.
- Při zamčeném telefonu nebo v jiné aplikaci signály nemusí zaznít. Čas se po návratu dopočítá.
- Data jsou jen v telefonu, přenos zajišťuje záloha.
- V počítači chybí Node.js.