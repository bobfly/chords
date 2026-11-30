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
    darkharmony: {
      title: 'Tamna harmonija',
      sub: 'Akordi harmonijskog mola kao pomična kartica: sedam glavnih akorda, simetrični smanjeni septakord koji se razrješava na dva načina i napuljski akord.',
    },
  },
  instruments: { guitar: 'Gitara', ukulele: 'Ukulele', piano: 'Klavir' },
  controls: {
    aria: 'Kartica, instrument i jezik',
    deck: 'Kartica',
    instrument: 'Instrument',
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
      { term: 'Sekundarne dominante', text: 'svaka tonicizira jedan akord. Ne miješaj ih — svaka se razrješava samo onamo kamo pokazuje njezina strelica.' },
    ],
    darkharmony: [
      { term: 'Glavni akordi', text: 'su sedam akorda harmonijskog mola. Svih sedam slobodno se miješa — nema zadanog redoslijeda.' },
      { term: 'Sekundarni smanjeni', text: 'akordi su jedan simetrični smanjeni septakord zapisan na četiri načina. Svaki od njih razrješava se na svoj cilj.' },
      { term: 'Napuljski (bII)', text: 'je svijetli durski akord pola stepena iznad tonike, koji vodi prema v.' },
    ],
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
