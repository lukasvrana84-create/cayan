// Knihovna cviků. Pózy: x = dopředu, y = nahoru, z = doprava (pravá strana, levá se zrcadlí). Metry.
// p pánev, t sklon trupu, c ohnutí hrudníku, hd hlava, leg/arm = obě strany, legR/legL a armR/armL zvlášť.

const stand = { a: [0, 0.08, 0.14], k: [1, 0, 0.2] };
const supine = { a: [0.44, 0.08, 0.24], k: [0.6, 1, 0.1] };

export const EX = [
  {
    id: 'goblet', name: 'Dřep s činkou u hrudníku', short: 'Goblet dřep', group: 'Nohy', gear: ['Jednoručky'], kg: 1,
    main: ['stehna', 'hyzde'], also: ['vnitrni', 'bricho'], cam: [38, 8], props: [{ t: 'db1', o: [0.02, -0.03, 0] }],
    pose: [
      { p: [-0.01, 0.985, 0], t: 2, c: 0, hd: 0, leg: { a: [0, 0.08, 0.17], k: [1, 0, 0.35], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } },
      { p: [-0.23, 0.5, 0], t: 30, c: -4, hd: -16, leg: { a: [0, 0.08, 0.17], k: [1, 0, 0.5], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } }],
    steps: ['Drž činku svisle těsně u hrudníku, chodidla na šířku ramen.', 'Nadechni se, zpevni břicho a spusť boky dolů mezi kolena.', 'Jdi jen tak hluboko, kam udržíš rovná záda a paty na zemi.', 'Zatlač do celých chodidel a s výdechem se zvedni.'],
    errors: ['Kolena padají dovnitř', 'Zvedají se paty', 'Činka se vzdaluje od těla'],
  },
  {
    id: 'bench', name: 'Tlak s jednoručkami na lavici', short: 'Tlak na lavici', group: 'Hrudník', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['hrudnik'], also: ['triceps', 'ramena'], cam: [42, 20], props: [{ t: 'bench', x: 0.02 }, { t: 'db' }],
    pose: [
      { p: [0, 0.565, 0], t: -90, c: -2, hd: 8, leg: supine, arm: { h: [-0.46, 1.17, 0.17], e: [0.25, -0.5, 1], g: [0.15, 0, 1] } },
      { p: [0, 0.565, 0], t: -90, c: -4, hd: 8, leg: supine, arm: { h: [-0.36, 0.74, 0.39], e: [0.35, -1, 0.75], g: [0.3, 0, 1] } }],
    steps: ['Lehni si tak, aby hlava, lopatky i hýždě ležely na lavici.', 'Stáhni lopatky k sobě, chodidla opři pevně o zem.', 'Pomalu spouštěj činky vedle hrudníku, lokty šikmo od těla.', 'S výdechem zatlač nahoru, činky nahoře nebouchej o sebe.'],
    errors: ['Lokty do pravého úhlu od těla', 'Zápěstí zlomená dozadu', 'Zvednuté hýždě'],
  },
  {
    id: 'row', name: 'Přítah jednoručky v opoře', short: 'Přítah v opoře', group: 'Záda', gear: ['Lavice', 'Jednoručky'], kg: 1, side: 1,
    main: ['zada'], also: ['biceps', 'trapezy'], cam: [30, 14], props: [{ t: 'bench', x: 0.64, seat: 0.3 }, { t: 'db', hand: 'R' }],
    pose: [
      { p: [0, 0.915, 0.03], t: 78, c: 4, hd: -14, legR: { a: [-0.06, 0.08, 0.36], k: [1, 0, 0.2] }, legL: { a: [-0.4, 0.5, 0.08], k: [0.5, -1, 0], ft: [-1, -0.1, 0] }, armL: { h: [0.52, 0.475, 0.1], e: [-0.6, 0, 1] }, armR: { h: [0.5, 0.4, 0.21], e: [-1, 0.4, 0.3], g: [1, 0, 0] } },
      { p: [0, 0.915, 0.03], t: 78, c: 2, hd: -14, legR: { a: [-0.06, 0.08, 0.36], k: [1, 0, 0.2] }, legL: { a: [-0.4, 0.5, 0.08], k: [0.5, -1, 0], ft: [-1, -0.1, 0] }, armL: { h: [0.52, 0.475, 0.1], e: [-0.6, 0, 1] }, armR: { h: [0.24, 0.8, 0.27], e: [-0.5, 1, 0.25], g: [1, 0, 0] } }],
    steps: ['Opři koleno a ruku o lavici, druhá noha stojí pevně na zemi.', 'Záda drž rovná, pohled míří do země před tebe.', 'Táhni loket dozadu k boku, rameno nezvedej k uchu.', 'Pomalu spusť činku do natažené paže.'],
    errors: ['Vytáčení trupu za činkou', 'Trhnutí na začátku', 'Kulatá záda'],
  },
  {
    id: 'rdl', name: 'Rumunský mrtvý tah', short: 'Rumunský tah', group: 'Nohy', gear: ['Jednoručky'], kg: 1,
    main: ['hamstringy', 'hyzde'], also: ['bedra'], cam: [28, 8], props: [{ t: 'db' }], tempo: [2, 0.2, 1.4, 0.4],
    pose: [
      { p: [0, 0.982, 0], t: 1, c: 0, hd: 0, leg: stand, arm: { h: [0.12, 0.87, 0.21], e: [-1, 0, 0.5], g: [0.2, 0, 1] } },
      { p: [-0.27, 0.92, 0], t: 70, c: 2, hd: -24, leg: stand, arm: { h: [0.12, 0.5, 0.21], e: [-1, 0, 0.5], g: [0.2, 0, 1] } }],
    steps: ['Stůj na šířku boků, kolena měkce pokrčená.', 'Tlač boky dozadu, činky klouzají těsně podél nohou.', 'Zastav, když cítíš tah na zadní straně stehen.', 'Zatlač boky dopředu a narovnej se, v bedrech se nezakláněj.'],
    errors: ['Kulatá záda', 'Činky daleko od nohou', 'Dřep místo předklonu v bocích'],
  },
  {
    id: 'lateral', name: 'Upažování s jednoručkami', short: 'Upažování', group: 'Ramena', gear: ['Jednoručky'], kg: 1,
    main: ['ramena'], also: ['trapezy'], cam: [72, 6], props: [{ t: 'db' }],
    pose: [
      { p: [0, 0.985, 0], t: 4, c: 0, hd: 0, leg: stand, arm: { u: [0.04, -1, 0.14], f: [0.16, -1, 0.1], g: [1, 0, 0] } },
      { p: [0, 0.985, 0], t: 4, c: 0, hd: 0, leg: stand, arm: { u: [0.2, -0.12, 1], f: [0.36, -0.06, 1], g: [1, 0, -0.2] } }],
    steps: ['Stůj vzpřímeně, činky drž podél těla.', 'S mírně pokrčenými lokty zvedej paže do stran.', 'Zastav přibližně ve výšce ramen.', 'Spouštěj pomaleji, než jsi činky zvedal nahoru.'],
    errors: ['Houpání trupem', 'Ramena u uší', 'Příliš těžké činky'],
  },
  {
    id: 'plank', name: 'Prkno na předloktích', short: 'Prkno', group: 'Břicho', gear: ['Bez vybavení'], hold: 1,
    main: ['bricho'], also: ['sikme', 'hyzde', 'ramena'], cam: [24, 12], props: [{ t: 'mat', x: -0.1 }],
    pose: [
      { p: [0, 0.285, 0], t: 83, c: 2, hd: -6, leg: { a: [-0.9, 0.16, 0.1], k: [0.1, -1, 0], ft: [0.25, -1, 0], up: [1, 0.2, 0] }, arm: { u: [0.04, -1, 0.02], f: [1, -0.02, -0.12], fr: [1, 0, 0] } },
      { p: [0, 0.292, 0], t: 83.6, c: 2, hd: -6, leg: { a: [-0.9, 0.16, 0.1], k: [0.1, -1, 0], ft: [0.25, -1, 0], up: [1, 0.2, 0] }, arm: { u: [0.04, -1, 0.02], f: [1, -0.02, -0.12], fr: [1, 0, 0] } }],
    steps: ['Lokty polož přímo pod ramena.', 'Vytvoř rovnou linii od hlavy po paty.', 'Stáhni břicho a hýždě, klidně dýchej.', 'Skonči, jakmile se začnou prohýbat bedra.'],
    errors: ['Propadlá bedra', 'Zadek vysoko', 'Zadržený dech'],
  },
  {
    id: 'curl', name: 'Bicepsový zdvih', short: 'Bicepsový zdvih', group: 'Paže', gear: ['Jednoručky'], kg: 1,
    main: ['biceps'], also: ['predlokti'], cam: [52, 6], props: [{ t: 'db' }],
    pose: [
      { p: [0, 0.985, 0], t: 0, c: 0, hd: 0, leg: stand, arm: { u: [-0.02, -1, 0.1], f: [0.14, -1, 0.1], g: [0.1, 0, 1] } },
      { p: [0, 0.985, 0], t: 0, c: 0, hd: 0, leg: stand, arm: { u: [0.04, -1, 0.1], f: [1, 0.0, 0.1], g: [0.1, 0, 1] } },
      { p: [0, 0.985, 0], t: 0, c: 0, hd: 0, leg: stand, arm: { u: [0.1, -1, 0.1], f: [0.5, 1, 0.06], g: [0.1, 0, 1] } }],
    steps: ['Stůj vzpřímeně, lokty drž u těla.', 'Zvedej činky bez pomoci ramen.', 'Nahoře krátce zastav.', 'Pomalu spusť do téměř natažených paží.'],
    errors: ['Zaklánění trupu', 'Lokty ujíždějí dopředu', 'Rychlé spouštění'],
  },
  {
    id: 'split', name: 'Výpadový dřep na místě', short: 'Výpadový dřep', group: 'Nohy', gear: ['Jednoručky'], kg: 1, side: 1,
    main: ['stehna', 'hyzde'], also: ['hamstringy'], cam: [30, 8], props: [{ t: 'db' }],
    pose: [
      { p: [0, 0.89, 0], t: 4, c: 0, hd: 0, legR: { a: [0.34, 0.08, 0.1], k: [1, 0, 0.05], ft: [1, 0, 0.05] }, legL: { a: [-0.4, 0.16, 0.1], k: [1, -0.4, 0], ft: [1, -0.75, 0] }, arm: { u: [0, -1, 0.14], f: [0.1, -1, 0.06], g: [1, 0, 0] } },
      { p: [0, 0.54, 0], t: 10, c: 0, hd: -4, legR: { a: [0.34, 0.08, 0.1], k: [1, 0, 0.05], ft: [1, 0, 0.05] }, legL: { a: [-0.4, 0.16, 0.1], k: [1, -0.4, 0], ft: [1, -0.95, 0] }, arm: { u: [-0.05, -1, 0.14], f: [0.05, -1, 0.06], g: [1, 0, 0] } }],
    steps: ['Udělej dlouhý krok, zadní noha stojí na špičce.', 'Spouštěj se svisle dolů, přední chodidlo celé na zemi.', 'Zadní koleno zastav těsně nad podlahou.', 'Zatlač přední nohou nahoru, pak vyměň strany.'],
    errors: ['Krátký krok', 'Přední koleno padá dovnitř', 'Odraz zadní nohou'],
  },
  {
    id: 'incline', name: 'Tlak na šikmé lavici', short: 'Šikmý tlak', group: 'Hrudník', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['hrudnik', 'ramena'], also: ['triceps'], cam: [42, 12], props: [{ t: 'bench', x: -0.06, inc: 30 }, { t: 'db' }],
    pose: [
      { p: [0.03, 0.585, 0], t: -60, c: 0, hd: 10, leg: { a: [0.5, 0.08, 0.24], k: [0.5, 1, 0.1] }, arm: { h: [-0.2, 1.42, 0.17], e: [0.3, -0.6, 1], g: [0.15, 0, 1] } },
      { p: [0.03, 0.585, 0], t: -60, c: -2, hd: 10, leg: { a: [0.5, 0.08, 0.24], k: [0.5, 1, 0.1] }, arm: { h: [-0.16, 0.99, 0.37], e: [0.1, -1, 0.7], g: [0.25, 0, 1] } }],
    steps: ['Opěrku nastav zhruba na 30 stupňů.', 'Lopatky stáhni k sobě a opři o lavici.', 'Spusť činky k horní části hrudníku.', 'S výdechem tlač nahoru nad ramena.'],
    errors: ['Příliš strmá lavice', 'Prohnutá bedra', 'Lokty daleko od těla'],
  },
  {
    id: 'chestrow', name: 'Přítahy na šikmé lavici', short: 'Přítahy vleže', group: 'Záda', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['zada', 'trapezy'], also: ['biceps'], cam: [38, 12], props: [{ t: 'bench', x: -0.14, inc: 35, rev: 1 }, { t: 'db' }],
    pose: [
      { p: [-0.16, 0.6, 0], t: 55, c: 0, hd: -8, leg: { a: [-0.62, 0.14, 0.2], k: [0.6, -0.6, 0.3], ft: [1, -0.6, 0.2] }, arm: { h: [0.34, 0.31, 0.24], e: [-1, 0.2, 0.6], g: [1, 0, 0.2] } },
      { p: [-0.16, 0.6, 0], t: 55, c: 0, hd: -8, leg: { a: [-0.62, 0.14, 0.2], k: [0.6, -0.6, 0.3], ft: [1, -0.6, 0.2] }, arm: { h: [0.12, 0.66, 0.32], e: [-0.8, 0.7, 0.5], g: [1, 0, 0.2] } }],
    steps: ['Lehni si hrudníkem na šikmou opěrku, nohy opři o zem.', 'Nech paže viset dolů pod rameny.', 'Táhni lokty dozadu a lopatky k sobě.', 'Pomalu se vrať, hrudník zůstává na lavici.'],
    errors: ['Zvedání hrudníku', 'Ramena u uší', 'Zkrácený pohyb'],
  },
  {
    id: 'bridge', name: 'Zvedání boků s činkou', short: 'Zvedání boků', group: 'Nohy', gear: ['Jednoručky'], kg: 1,
    main: ['hyzde'], also: ['hamstringy', 'bedra'], cam: [28, 12], props: [{ t: 'mat', x: -0.15 }, { t: 'db1', hip: 1, o: [0, 0.02, 0] }], tempo: [1.1, 0.8, 1.5, 0.3],
    pose: [
      { p: [0, 0.13, 0], t: -89, c: 0, hd: 0, leg: { a: [0.4, 0.08, 0.15], k: [0.2, 1, 0.1] }, arm: { h: [-0.03, 0.29, 0.1], e: [0, -0.5, 1] } },
      { p: [-0.02, 0.385, 0], t: -118, c: 4, hd: 22, leg: { a: [0.4, 0.08, 0.15], k: [0.2, 1, 0.1] }, arm: { h: [-0.03, 0.55, 0.1], e: [0, -0.5, 1] } }],
    steps: ['Lehni si na záda, pokrč kolena, činku přidržuj na bocích.', 'Zpevni břicho a zatlač do pat.', 'Zvedni boky do roviny s trupem a stehny.', 'Nahoře krátce stáhni hýždě, pak pomalu dolů.'],
    errors: ['Prohýbání v bedrech', 'Chodidla moc daleko', 'Činka bez přidržení'],
  },
  {
    id: 'press', name: 'Tlak nad hlavu vsedě', short: 'Tlak vsedě', group: 'Ramena', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['ramena'], also: ['triceps', 'trapezy'], cam: [52, 8], props: [{ t: 'bench', x: -0.12, inc: 78 }, { t: 'db' }],
    pose: [
      { p: [0.03, 0.57, 0], t: -9, c: 0, hd: 6, leg: { a: [0.46, 0.08, 0.22], k: [0.6, 1, 0.1] }, arm: { h: [0.07, 1.15, 0.34], e: [0.1, -1, 0.25], g: [0.1, 0, 1] } },
      { p: [0.03, 0.57, 0], t: -9, c: 0, hd: 6, leg: { a: [0.46, 0.08, 0.22], k: [0.6, 1, 0.1] }, arm: { h: [0, 1.66, 0.2], e: [0.3, -0.4, 1], g: [0.1, 0, 1] } }],
    steps: ['Opěrku nastav téměř svisle a opři o ni záda.', 'Činky drž u ramen, předloktí svisle.', 'S výdechem tlač nahoru, břicho drž zpevněné.', 'Pomalu spusť zpět k ramenům.'],
    errors: ['Prohnutá bedra', 'Lokty daleko za tělem', 'Uspěchané spouštění'],
  },
  {
    id: 'fly', name: 'Rozpažky na lavici', short: 'Rozpažky', group: 'Hrudník', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['hrudnik'], also: ['ramena'], cam: [42, 24], props: [{ t: 'bench', x: 0.02 }, { t: 'db' }], tempo: [2.2, 0.3, 1.5, 0.4],
    pose: [
      { p: [0, 0.565, 0], t: -90, c: -2, hd: 8, leg: supine, arm: { u: [0.1, 1, 0.1], f: [0, 1, -0.12], fr: [0, 1, 0], g: [1, 0, 0] } },
      { p: [0, 0.565, 0], t: -90, c: -4, hd: 8, leg: supine, arm: { u: [0.16, -0.02, 1], f: [0.06, 0.55, 1], fr: [0, 1, 0], g: [1, 0, 0] } }],
    steps: ['Lehni si na lavici, činky drž nad hrudníkem dlaněmi k sobě.', 'Lokty nech celou dobu mírně pokrčené.', 'Otevírej paže do stran, jen kam je to v ramenou příjemné.', 'Stejným obloukem se vrať, jako bys objímal sud.'],
    errors: ['Propnuté lokty', 'Příliš hluboké spuštění', 'Těžké činky jako u tlaku'],
  },
  {
    id: 'skull', name: 'Tricepsové natažení vleže', short: 'Triceps vleže', group: 'Paže', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['triceps'], also: ['predlokti'], cam: [26, 14], props: [{ t: 'bench', x: 0.02 }, { t: 'db' }],
    pose: [
      { p: [0, 0.565, 0], t: -90, c: -2, hd: 8, leg: supine, arm: { u: [-0.18, 1, 0], f: [-0.12, 1, 0], fr: [-1, 0, 0], g: [1, 0, 0] } },
      { p: [0, 0.565, 0], t: -90, c: -2, hd: 8, leg: supine, arm: { u: [-0.22, 1, 0.02], f: [-1, -0.3, 0], fr: [-1, 0, 0], g: [0.3, -1, 0] } }],
    steps: ['Lehni si a natáhni paže nad ramena, dlaně k sobě.', 'Nadloktí drž na místě, ohýbej jen lokty.', 'Spusť činky vedle hlavy.', 'S výdechem paže znovu natáhni.'],
    errors: ['Lokty se rozjíždějí do stran', 'Pohyb v ramenou', 'Rychlé spouštění k hlavě'],
  },
  {
    id: 'inccurl', name: 'Biceps na šikmé lavici', short: 'Biceps na lavici', group: 'Paže', gear: ['Lavice', 'Jednoručky'], kg: 1,
    main: ['biceps'], also: ['predlokti'], cam: [44, 8], props: [{ t: 'bench', x: -0.1, inc: 55 }, { t: 'db' }],
    pose: [[-0.04, -1, 0.1], [1, -0.1, 0.1], [0.45, 1, 0.06]].map((f, i) => ({ p: [0.03, 0.58, 0], t: -35, c: 0, hd: 10, leg: { a: [0.48, 0.08, 0.24], k: [0.6, 1, 0.1] }, arm: { u: [-0.04 + i * 0.05, -1, 0.14], f, g: [0.1, 0, 1] } })),
    steps: ['Opěrku nastav asi na 55 stupňů a opři celá záda.', 'Paže nech viset svisle dolů.', 'Zvedej činky, lokty zůstávají vzadu.', 'Pomalu spusť do natažených paží.'],
    errors: ['Lokty ujíždějí dopředu', 'Odlepená záda', 'Příliš těžké činky'],
  },
  {
    id: 'bulg', name: 'Dřep s nohou na lavici', short: 'Bulharský dřep', group: 'Nohy', gear: ['Lavice', 'Jednoručky'], kg: 1, side: 1,
    main: ['stehna', 'hyzde'], also: ['hamstringy'], cam: [26, 8], props: [{ t: 'bench', x: -0.8 }, { t: 'db' }],
    pose: [[0, 0.9, 5], [-0.03, 0.6, 16]].map(([x, y, t]) => ({ p: [x, y, 0], t, c: 0, hd: -t / 2, legR: { a: [0.3, 0.08, 0.1], k: [1, 0, 0.05], ft: [1, 0, 0.05] }, legL: { a: [-0.6, 0.51, 0.1], k: [0.5, -1, 0], ft: [-1, -0.05, 0] }, arm: { u: [0, -1, 0.14], f: [0.06, -1, 0.06], g: [1, 0, 0] } })),
    steps: ['Nárt zadní nohy polož na lavici, přední noha stojí daleko před ní.', 'Trup mírně nakloň, váhu drž na přední noze.', 'Spouštěj se svisle, dokud je to pohodlné.', 'Zatlač přední patou nahoru, pak vyměň strany.'],
    errors: ['Přední noha blízko lavice', 'Odraz zadní nohou', 'Koleno padá dovnitř'],
  },
  {
    id: 'thrust', name: 'Zvedání boků o lavici', short: 'Boky o lavici', group: 'Nohy', gear: ['Lavice', 'Jednoručky'], kg: 1, one: 1,
    main: ['hyzde'], also: ['hamstringy', 'bedra'], cam: [28, 12], props: [{ t: 'bench', x: -0.72 }, { t: 'db1', hip: 1, o: [0, 0.02, 0] }], tempo: [1.1, 0.7, 1.6, 0.3],
    pose: [
      { p: [0, 0.33, 0], t: -64, c: 0, hd: 14, leg: { a: [0.44, 0.08, 0.16], k: [0.4, 1, 0.1] }, arm: { h: [0.06, 0.5, 0.1], e: [0, -0.5, 1] } },
      { p: [0.02, 0.555, 0], t: -90, c: 2, hd: 26, leg: { a: [0.44, 0.08, 0.16], k: [0.2, 1, 0.1] }, arm: { h: [0.02, 0.72, 0.1], e: [0, -0.5, 1] } }],
    steps: ['Lopatky opři o hranu lavice, činku přidržuj na bocích.', 'Chodidla postav tak, aby nahoře holeně stály svisle.', 'Zatlač do pat a zvedni boky do roviny.', 'Nahoře stáhni hýždě, pak pomalu dolů.'],
    errors: ['Prohýbání v bedrech', 'Zakloněná hlava', 'Lavice se posouvá'],
  },
  {
    id: 'boxsquat', name: 'Dřep na lavici s činkou', short: 'Dřep na lavici', group: 'Nohy', gear: ['Lavice', 'Jednoručky'], kg: 1, one: 1,
    main: ['stehna', 'hyzde'], also: ['vnitrni'], cam: [36, 9], props: [{ t: 'bench', x: -0.44 }, { t: 'db1', o: [0.02, -0.03, 0] }], tempo: [2, 0.4, 1.3, 0.4],
    pose: [
      { p: [0.06, 0.985, 0], t: 2, c: 0, hd: 0, leg: { a: [0.1, 0.08, 0.18], k: [1, 0, 0.35], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } },
      { p: [-0.26, 0.56, 0], t: 24, c: -2, hd: -14, leg: { a: [0.1, 0.08, 0.18], k: [1, 0, 0.45], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } }],
    steps: ['Stoupni si před lavici, činku drž svisle u hrudníku.', 'Posílej boky dozadu, jako by sis sedal.', 'Lavice se jen lehce dotkni, neuvolňuj se.', 'Zatlač do celých chodidel a vstaň.'],
    errors: ['Dopad na lavici', 'Kolena padají dovnitř', 'Houpnutí trupem'],
  },
  {
    id: 'revcrunch', name: 'Přítahy kolen vleže na lavici', short: 'Kolena k hrudníku', group: 'Břicho', gear: ['Lavice'],
    main: ['bricho'], also: ['sikme'], cam: [28, 12], props: [{ t: 'bench', x: 0.02 }], tempo: [1.4, 0.5, 2.1, 0.3],
    pose: [
      { p: [0, 0.565, 0], t: -90, c: 0, hd: 8, leg: { a: [0.5, 0.9, 0.09], k: [0, 1, 0.05], ft: [1, 0.4, 0] }, arm: { h: [-0.78, 0.48, 0.13], e: [-0.2, 0.7, 0.8], g: [1, 0, 0] } },
      { p: [-0.05, 0.64, 0], t: -120, c: 28, hd: 8, leg: { a: [0.05, 1.12, 0.09], k: [-0.8, 0.6, 0.05], ft: [0.6, 1, 0] }, arm: { h: [-0.78, 0.48, 0.13], e: [-0.2, 0.7, 0.8], g: [1, 0, 0] } }],
    steps: ['Lehni si na lavici a chyť se jí za hlavou.', 'Zvedni pokrčené nohy nad boky.', 'S výdechem přitáhni kolena a zvedni pánev kousek nad lavici.', 'Pomalu ji vrať, bedra drž u lavice.'],
    errors: ['Švih nohama', 'Prohnutá bedra', 'Zadržený dech'],
  },
  {
    id: 'deadbug', name: 'Střídavé natahování vleže', short: 'Mrtvý brouk', group: 'Břicho', gear: ['Bez vybavení'], side: 1,
    main: ['bricho'], also: ['sikme'], cam: [26, 16], props: [{ t: 'mat', x: -0.05 }], tempo: [2, 0.5, 2, 0.5],
    pose: [0, 1, 2].map(i => ({ p: [0, 0.13, 0], t: -90, c: 0, hd: 4, legR: i === 2 ? { a: [0.88, 0.28, 0.1], k: [0, 1, 0], ft: [0.5, 1, 0] } : { a: [0.44, 0.58, 0.1], k: [0, 1, 0], ft: [0.5, 1, 0] }, legL: i ? { a: [0.44, 0.58, 0.1], k: [0, 1, 0], ft: [0.5, 1, 0] } : { a: [0.88, 0.28, 0.1], k: [0, 1, 0], ft: [0.5, 1, 0] }, armR: { u: i ? [0.02, 1, 0] : [-1, 0.2, 0.1], f: i ? [0, 1, 0] : [-1, 0.12, 0.1], fr: [1, 0, 0] }, armL: { u: i === 2 ? [-1, 0.2, 0.1] : [0.02, 1, 0], f: i === 2 ? [-1, 0.12, 0.1] : [0, 1, 0], fr: [1, 0, 0] } })),
    steps: ['Lehni si na záda, kolena nad boky, paže nahoru.', 'Přitlač bedra k podložce.', 'S výdechem natahuj opačnou ruku a nohu.', 'Vrať se a vyměň strany, bedra stále drž dole.'],
    errors: ['Bedra se odlepují', 'Rychlé střídání', 'Noha příliš nízko'],
  },
  {
    id: 'crunch', name: 'Zkracovačky', short: 'Zkracovačky', group: 'Břicho', gear: ['Bez vybavení'],
    main: ['bricho'], also: ['sikme'], cam: [30, 12], props: [{ t: 'mat', x: -0.15 }], tempo: [1.2, 0.5, 1.8, 0.3],
    pose: [0, 34].map(c => ({ p: [0, 0.13, 0], t: -90, c, hd: c / 4, leg: { a: [0.42, 0.08, 0.14], k: [0.2, 1, 0.1] }, arm: { hc: [0.06, 0.74, 0.12], e: [-0.3, 0, 1] } })),
    steps: ['Lehni si, pokrč kolena, prsty lehce u spánků.', 'S výdechem přibliž žebra k pánvi.', 'Zvedni jen lopatky, bedra zůstávají na zemi.', 'Pomalu se vrať, hlavu netahej rukama.'],
    errors: ['Tahání za hlavu', 'Sed místo zkrácení', 'Zadržený dech'],
  },
  {
    id: 'kneetuck', name: 'Přítahy kolen vsedě na lavici', short: 'Kolena vsedě', group: 'Břicho', gear: ['Lavice'],
    main: ['bricho'], also: ['stehna'], cam: [34, 12], props: [{ t: 'bench', x: -0.16 }], tempo: [1.3, 0.4, 1.8, 0.3],
    pose: [
      { p: [0, 0.565, 0], t: -34, c: 0, hd: 14, leg: { a: [0.84, 0.42, 0.08], k: [0.3, 1, 0], ft: [1, 0.5, 0] }, arm: { h: [-0.22, 0.48, 0.15], e: [-1, 0, 0.5] } },
      { p: [0, 0.565, 0], t: -20, c: 14, hd: 8, leg: { a: [0.36, 0.64, 0.08], k: [0.1, 1, 0], ft: [1, 0.2, 0] }, arm: { h: [-0.22, 0.48, 0.15], e: [-1, 0, 0.5] } }],
    steps: ['Sedni si na konec lavice a chyť se jejích okrajů.', 'Zakloň se s rovnými zády a natáhni nohy před sebe.', 'S výdechem přitáhni kolena k hrudníku.', 'Pomalu nohy znovu natáhni, ale nepokládej.'],
    errors: ['Kulatá záda', 'Švih nohama', 'Nohy padají rychle dolů'],
  },
  {
    id: 'hangknee', name: 'Zvedání kolen ve visu s háky', short: 'Kolena ve visu', group: 'Břicho', gear: ['Hrazda', 'Závěsné háky'],
    main: ['bricho'], also: ['sikme'], cam: [34, 4], props: [{ t: 'hang' }], tempo: [1.3, 0.4, 1.9, 0.4],
    pose: [
      { p: [0, 1.17, 0], t: 0, c: 0, hd: 0, leg: { a: [0.04, 0.28, 0.08], k: [1, 0, 0], ft: [1, -1, 0] }, arm: { u: [0.5, 0.45, 0.2], f: [-0.2, 1, -0.05] } },
      { p: [0.04, 1.17, 0], t: -14, c: 14, hd: 0, leg: { a: [0.34, 0.92, 0.08], k: [0.8, 1, 0], ft: [1, -0.6, 0] }, arm: { u: [0.5, 0.45, 0.2], f: [-0.2, 1, -0.05] } }],
    steps: ['Vlož paže do háků a zpevni ramena.', 'Zastav houpání, než začneš.', 'S výdechem zvedni kolena k břichu.', 'Pomalu je spusť, trup se nehoupe.'],
    errors: ['Houpání', 'Ramena u uší', 'Rychlé spuštění nohou'],
  },
  {
    id: 'wallsit', name: 'Lyžařský sed u zdi', short: 'Sed u zdi', group: 'Lyže', gear: ['Bez vybavení'], hold: 1,
    main: ['stehna', 'hyzde'], also: ['lytka'], cam: [34, 8], props: [{ t: 'wall', x: -0.19 }],
    pose: [
      { p: [0, 0.54, 0], t: 0, c: 0, hd: 0, leg: { a: [0.46, 0.08, 0.17], k: [1, 0, 0.2], ft: [1, 0, 0.2] }, arm: { h: [0.36, 0.63, 0.19], e: [-0.4, -1, 0.5] } },
      { p: [0, 0.545, 0], t: 0, c: 0, hd: 0, leg: { a: [0.46, 0.08, 0.17], k: [1, 0, 0.2], ft: [1, 0, 0.2] }, arm: { h: [0.38, 0.63, 0.19], e: [-0.4, -1, 0.5] } }],
    steps: ['Opři záda i hýždě o zeď, chodidla dej asi půl metru od ní.', 'Sjeď dolů, až jsou stehna vodorovně a kolena nad kotníky.', 'Drž pevně celá chodidla na zemi, břicho zpevněné.', 'Vydrž zvolený čas. Ruce nech volně, neopírej je o stehna.'],
    errors: ['Kolena se pohybují dopředu před špičky', 'Sed příliš vysoko', 'Opírání rukou o stehna', 'Zadržený dech'],
  },
  {
    id: 'stepup', name: 'Výstup na lavici s jednoručkami', short: 'Výstup na lavici', group: 'Lyže', gear: ['Lavice', 'Jednoručky'], kg: 1, side: 1,
    main: ['stehna', 'hyzde'], also: ['hamstringy', 'lytka'], cam: [32, 8], props: [{ t: 'step', x: 0.46 }, { t: 'db' }],
    pose: [
      { p: [0, 0.95, 0], t: 4, c: 0, hd: 0, legR: { a: [0.4, 0.53, 0.14], k: [1, 0, 0.1], ft: [1, 0, 0.1] }, legL: { a: [-0.02, 0.08, 0.14], k: [1, 0, 0.2] }, arm: { u: [0, -1, 0.14], f: [0.06, -1, 0.06], g: [1, 0, 0] } },
      { p: [0.44, 1.42, 0], t: 2, c: 0, hd: 0, legR: { a: [0.44, 0.53, 0.14], k: [1, 0, 0.1], ft: [1, 0, 0.1] }, legL: { a: [0.3, 0.78, 0.14], k: [1, 0.2, 0], ft: [1, -0.4, 0] }, arm: { u: [0, -1, 0.14], f: [0.04, -1, 0.06], g: [1, 0, 0] } }],
    steps: ['Stůj před lavicí a celé chodidlo jedné nohy polož na lavici.', 'Zatlač do lavice a vystup nahoru jen silou přední nohy.', 'Zadní nohu nahoře lehce přitáhni, neodrážej se jí.', 'Pomalu sestup zpět, potom stejnou nohou další opakování. Pak vyměň nohy.'],
    errors: ['Odraz zadní nohou od země', 'Koleno padá dovnitř', 'Příliš vysoká lavice, kolena výš než kyčle', 'Předklon trupu'],
  },
  {
    id: 'sldl', name: 'Rumunský tah na jedné noze', short: 'Tah na jedné noze', group: 'Lyže', gear: ['Jednoručky'], kg: 1, side: 1,
    main: ['hamstringy', 'hyzde'], also: ['bedra', 'lytka'], cam: [28, 8], props: [{ t: 'db' }], tempo: [2.2, 0.5, 1.6, 0.4],
    pose: [
      { p: [0, 0.985, 0], t: 1, c: 0, hd: 0, legR: { a: [0, 0.08, 0.08], k: [1, 0, 0.1] }, legL: { a: [-0.06, 0.1, 0.12], k: [1, 0, 0.2] }, arm: { h: [0.12, 0.87, 0.21], e: [-1, 0, 0.5], g: [0.2, 0, 1] } },
      { p: [-0.2, 0.92, 0], t: 72, c: 2, hd: -26, legR: { a: [-0.02, 0.08, 0.08], k: [1, 0, 0.1] }, legL: { a: [-1.04, 0.76, 0.08], k: [0, 1, 0], ft: [-0.3, -1, 0] }, arm: { h: [0.0, 0.5, 0.21], e: [-1, 0, 0.5], g: [0.2, 0, 1] } }],
    steps: ['Stůj na jedné noze, koleno mírně pokrčené, činky drž před stehny.', 'Tlač boky dozadu a druhou nohu vytáčej dozadu do jedné linie s trupem.', 'Záda drž rovná, zastav, když cítíš tah na zadní straně stehna.', 'Zatlač do stojné nohy a narovnej se. Potom vyměň nohy.'],
    errors: ['Kolem pánve se točí trup', 'Kulatá záda', 'Zamčené koleno stojné nohy', 'Činky daleko od nohy'],
  },
  {
    id: 'skg', name: 'Dřep s pauzou dole', short: 'Dřep s pauzou', group: 'Lyže', gear: ['Jednoručky'], kg: 1, one: 1,
    main: ['stehna', 'hyzde'], also: ['vnitrni', 'bricho'], cam: [38, 8], props: [{ t: 'db1', o: [0.02, -0.03, 0] }], tempo: [2.4, 2.4, 1.3, 0.5],
    pose: [
      { p: [-0.01, 0.985, 0], t: 2, c: 0, hd: 0, leg: { a: [0, 0.08, 0.17], k: [1, 0, 0.35], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } },
      { p: [-0.23, 0.5, 0], t: 30, c: -4, hd: -16, leg: { a: [0, 0.08, 0.17], k: [1, 0, 0.5], ft: [1, 0, 0.35] }, arm: { hc: [0.2, 0.36, 0.045], e: [-0.2, -1, 0.5] } }],
    steps: ['Drž činku svisle u hrudníku, chodidla na šířku ramen.', 'Pomalu se spouštěj dolů, kolena míří nad prsty.', 'Dole zastav na dvě sekundy, zpevni břicho a nepropadej se.', 'Zatlač do celých chodidel a vstaň. Podobá se pohybu při lyžování.'],
    errors: ['Kolena padají dovnitř', 'Zvedají se paty', 'Pauza bez napětí, kdy se tělo propadne', 'Činka se vzdaluje od těla'],
  },
  {
    id: 'walk', name: 'Chůze na pásu', short: 'Chůze na pásu', group: 'Kardio', gear: ['Běžecký pás'], loop: 1.15, cardio: 1,
    main: ['hyzde', 'lytka'], also: ['stehna', 'hamstringy'], cam: [40, 8], props: [{ t: 'belt' }],
    pose: [['R', 0], ['R', 1], ['L', 0], ['L', 1]].map(([f, mid]) => {
      const b = f === 'R' ? 'L' : 'R', front = { a: mid ? [0.02, 0.24, 0.09] : [0.36, 0.25, 0.09], k: [1, 0, 0], ft: mid ? [1, 0, 0.05] : [1, 0.25, 0.05] };
      const back = { a: mid ? [0.04, 0.4, 0.09] : [-0.34, 0.3, 0.09], k: [1, 0, 0], ft: mid ? [1, -0.35, 0.05] : [1, -0.8, 0.05] };
      const s = mid ? 0 : 0.42, arm = x => ({ u: [x, -1, 0.12], f: [x + 0.75, -0.7, -0.05] });
      return { p: [0, mid ? 1.14 : 1.1, 0], t: 4, c: 0, hd: -2, ['leg' + f]: front, ['leg' + b]: back, ['arm' + f]: arm(-s), ['arm' + b]: arm(s) };
    }),
    steps: ['Stůj vzpřímeně a dívej se před sebe.', 'Sklon zvyšuj postupně.', 'Madel se drž jen při nástupu a sestupu.', 'Tempo drž takové, abys mohl mluvit v celých větách.'],
    errors: ['Viset na madlech', 'Příliš dlouhý krok', 'Prudký sklon hned na začátku'],
  },
];
// Přímé ukázky na YouTube: [id videa, kanál]. Dostupnost a povolené vložení ověřeno 4. 12. 2026.
const VIDEO = {
  bench: ['VmB1G1K7v94', 'ScottHermanFitness'], incline: ['8iPEnn-ltC8', 'ScottHermanFitness'], fly: ['eozdVDA78K0', 'ScottHermanFitness'], row: ['KRN38chlkds', 'ScottHermanFitness'],
  chestrow: ['tZUYS7X50so', 'Renaissance Periodization'], press: ['qEwKCR5JCog', 'ScottHermanFitness'], skull: ['ir5PsbniVSc', 'ScottHermanFitness'], inccurl: ['soxrZlIl35U', 'ScottHermanFitness'],
  bulg: ['SkNsa3eBwLA', 'Max Euceda'], thrust: ['T55MKVmc0G0', 'Lift With Michelle'], boxsquat: ['1naZfu0lCiw', 'Rut to Routine Fitness'], goblet: ['nfX7IFK9UNI', 'NASM'],
  rdl: ['hQgFixeXdZo', 'J2FIT'], lateral: ['PzsMitRdI_8', 'Max Euceda'], deadbug: ['o4GKiEoYClI', 'Pursuit Physical Therapy'], revcrunch: ['7hebF1ky3iY', 'Reload Physical Therapy'],
  crunch: ['MKmrqcoCZ-M', 'Howcast'], kneetuck: ['vu8Ai_dyG1E', 'Live Lean TV'], plank: ['mwlp75MS6Rg', 'NASM'], hangknee: ['syXjr-z7qCc', 'SP Fitness'],
  curl: ['av7-8igSXTs', 'LIVESTRONG'], split: ['m8mQ_92_Ylg', 'Jack Hanrahan Fitness'], bridge: ['V-Pk0ZfoszU', 'Chris Gates Fitness'],
};
// Opatrné výchozí váhy (kg na jednu činku). Uživatel je kdykoli přepíše.
// Odhad pro pravidelně cvičícího, 10 až 12 opakování s rezervou.
const START = { bench: 16, incline: 14, fly: 8, row: 18, chestrow: 14, press: 11, skull: 7, inccurl: 8, bulg: 8, thrust: 18, boxsquat: 16, goblet: 18, rdl: 18, lateral: 5, curl: 10, split: 8, bridge: 20, stepup: 8, sldl: 8, skg: 14 };
const PUSH = ['Pomalu spouštěj, nádech', 'Zatlač zpět, výdech'], PULL = ['Táhni, výdech', 'Pomalu vracej, nádech'];
for (const e of EX) {
  e.video = VIDEO[e.id]; e.start = START[e.id] || 0; e.also ||= [];
  e.cue = ['row', 'chestrow', 'curl', 'inccurl', 'lateral', 'bridge', 'thrust', 'revcrunch', 'crunch', 'kneetuck', 'hangknee'].includes(e.id) ? PULL : e.id === 'deadbug' ? ['Natahuj, výdech', 'Vyměň strany, výdech'] : PUSH;
  if (e.id === 'press') e.cue = ['Tlač nahoru, výdech', 'Pomalu spouštěj, nádech'];
  if (e.id === 'stepup') e.cue = ['Vystup, výdech', 'Pomalu dolů, nádech'];
  if (e.id === 'sldl') e.cue = ['Boky dozadu, nádech', 'Narovnej se, výdech'];
  if (e.id === 'goblet' || e.id === 'bridge') e.one = 1;
}export const byId = Object.fromEntries(EX.map(e => [e.id, e]));
