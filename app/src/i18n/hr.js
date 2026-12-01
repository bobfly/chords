// Croatian. Note names use the Croatian convention (H for B, B for B-flat);
// that's applied to chord labels by `chord()` in ./index.js, not here.

// 1, 21, 31… akord; everything else akorda (2–4 and 5+ share the form here).
const akord = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'akord' : 'akorda')

export const hr = {
  appTitle: 'Akordne kartice',
  decks: {
    progressions: {
      title: 'Progresije',
      sub: 'Šest glavnih akorda, četiri posuđene zamjene i šest sekundarnih dominanti, sve se transponira uživo.',
    },
    progressions2: {
      title: 'Progresije II',
      sub: 'Sedam glavnih akorda, pet posuđenih iz istoimenog mola i šest sekundarnih dominanti, svaki s mogućom septimom, sve se transponira uživo.',
    },
    darkharmony: {
      title: 'Harmonijski mol',
      sub: 'Sedam akorda harmonijske molske ljestvice, simetrični smanjeni septakord koji se razrješava na dva načina i napuljski akord, sve se transponira uživo.',
    },
  },
  instruments: { guitar: 'Gitara', ukulele: 'Ukulele', bugarija: 'Bugarija (E)', piano: 'Klavir' },
  controls: {
    aria: 'Kartica, instrument i jezik',
    deck: 'Kartica',
    instrument: 'Instrument',
    sound: 'Zvuk',
    language: 'Jezik',
  },
  key: {
    label: 'Odaberi tonalitet',
    labelMinor: 'Odaberi tonalitet (mol)',
    aria: 'Tonalitet',
    // Croatian writes major keys capitalised (C-dur) and minor keys lower-case (c-mol).
    name: ({ note, minor }) => (minor ? `${note.toLowerCase()}-mol` : `${note}-dur`),
  },
  groups: {
    modal: 'Modalna izmjena',
    main: 'Glavni akordi',
    dom: 'Sekundarne dominante',
    secDim: 'Sekundarni smanjeni',
    neapolitan: 'Napuljski',
    mixFreely: 'slobodno miješaj',
    startHere: 'počni ovdje',
    dontMix: 'ne miješaj',
    fromAnyMain: 'iz bilo kojeg glavnog akorda',
    viaPrimary: 'iz I, IV, V i natrag',
    toModal: 'u modalnu izmjenu',
  },
  examples: {
    title: 'Kako se koristi',
    sub: ({ key }) => `Primjeri s kartice u tonalitetu ${key}: dodirni akord da ga čuješ ili pritisni Učitaj da cijeli niz prebaciš u svoju progresiju.`,
    load: 'Učitaj',
    progressions: [
      'Samo glavni akordi',
      'Uz sekundarnu dominantu',
      'Uz modalnu izmjenu',
      'Uz sek. dominantu i modalnu izmjenu',
    ],
    progressions2: [
      'Samo glavni akordi',
      'Uz sekundarnu dominantu',
      'Uz modalnu izmjenu',
      'Uz sek. dominantu i modalnu izmjenu',
    ],
    darkharmony: [
      'Samo glavni akordi',
      'Uz sekundarni smanjeni',
      'Uz napuljski akord',
      'Uz napuljski i sekundarni smanjeni',
    ],
  },
  legend: {
    progressions: [
      { term: 'Glavni akordi', text: 'nižu se redom, I–vi–IV–ii–V–iii. Prati lanac ili slobodno skači između bilo kojih od šest.' },
      { term: 'Modalna izmjena', text: 'posuđuje akorde iz istoimenog mola. Zamijeni njima I, ii, IV ili V i slobodno ih miješaj međusobno.' },
      { term: 'Sekundarne dominante', text: 'svaka tonicizira jedan glavni ili posuđeni akord. Ne miješaj ih — svaka se razrješava samo onamo kamo pokazuje njezina strelica.' },
    ],
    progressions2: [
      { term: 'Glavni akordi', text: 'su sedam akorda durske ljestvice, uključujući vii. Svih sedam slobodno se miješa; uključi +7 i svaki se svira kao septakord.' },
      { term: 'Modalna izmjena', text: 'posuđuje pet akorda iz istoimenog mola. Uđi iz I, IV ili V, slobodno ih miješaj i vrati se na I, IV ili V.' },
      { term: 'Sekundarne dominante', text: 'toniciziraju glavni akord ili posuđeni bIII, bVI ili bVII. Uvijek su septakordi. Ne miješaj ih — svaka se razrješava samo na akord kamo pokazuje strelica.' },
    ],
    darkharmony: [
      { term: 'Glavni akordi', text: 'su sedam akorda harmonijskog mola. Svih sedam slobodno se miješa — nema zadanog redoslijeda.' },
      { term: 'Sekundarni smanjeni', text: 'akordi su jedan simetrični smanjeni septakord zapisan na četiri načina. Svaki od njih razrješava se na svoj cilj.' },
      { term: 'Napuljski (bII)', text: 'je svijetli durski akord pola stepena iznad tonike, koji vodi prema v.' },
      { term: 'Sekundarne dominante', text: 'toniciziraju bIII, iv, bVI ili v. Ne miješaj ih — svaka se razrješava samo na akord kamo pokazuje strelica.' },
    ],
  },
  sevenths: {
    label: 'Septakordi',
    title: 'Dodaj septimu akordima koje dodirneš (Cmaj7, Am7, Hm7b5…)',
  },
  howToPlay: {
    title: 'Kako ga svirati',
    sub: 'Svaki akord tvoje progresije, redom. Pritisni Sviraj i akord koji zvuči zasvijetlit će.',
    count: ({ n }) => `${n} ${akord(n)}`,
    hide: 'Sakrij',
    show: 'Prikaži',
    noFingering: 'Nema standardnog prihvata.',
    pianoAria: 'Tipke klavira za ovaj akord',
  },
  builder: {
    placeholder: 'Dodirni akord iznad i započni progresiju',
    hint: '← → / pedala za korak · Esc zaustavlja',
    playback: 'Reprodukcija',
    play: 'Sviraj',
    stop: 'Stani',
    prev: 'Prethodni akord',
    prevTitle: 'Prethodni akord (←)',
    next: 'Sljedeći akord',
    nextTitle: 'Sljedeći akord (→ ili pedala)',
    undo: 'Poništi',
    clear: 'Očisti',
    playChord: ({ name }) => `Sviraj ${name}`,
    removeChord: ({ name }) => `Ukloni ${name}`,
  },
}
