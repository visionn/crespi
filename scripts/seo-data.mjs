// Central SEO metadata for the crespi static pages.
//
// The site is a single-page 3D experience. To make it discoverable for
// "Crespi d'Adda" searches (Italian and English) we publish real,
// crawlable HTML pages for the home and for every monument, plus an
// English mirror under /en/. This module is the single source of truth
// for titles, descriptions, URLs and structured-data used by
// scripts/generate-seo-pages.mjs.

export const BASE_URL = 'https://visionn.github.io/crespi';

// Crespi d'Adda, frazione of Capriate San Gervasio (BG), Lombardy, Italy.
export const PLACE = {
  name: 'Crespi d\'Adda',
  alternateName: ['Crespi d\'Adda — Villaggio operaio', 'Villaggio operaio di Crespi d\'Adda'],
  description:
    'Il villaggio operaio di Crespi d\'Adda, patrimonio UNESCO, sorge sulle rive del fiume Adda in provincia di Bergamo. Fondato dalla famiglia Crespi, conserva la fabbrica di cotone, le case operaie, la chiesa, il cimitero monumentale e la casa del medico.',
  latitude: 45.5956,
  longitude: 9.5503,
  address: {
    addressLocality: 'Crespi d\'Adda',
    addressRegion: 'Lombardia',
    postalCode: '24042',
    addressCountry: 'IT',
  },
  parentLocality: 'Capriate San Gervasio',
  province: 'Bergamo',
  region: 'Lombardia',
  country: 'Italia',
  unescoYear: 1995,
};

// Monument order mirrors src/configuration/config.js (MONUMENT_ORDER),
// skipping the interactive "centro" easter-egg model which has no page.
//
//   configKey: key used by the React app / markdown folders / images
//   slug:      URL slug used for the static pages
//   ita/eng:   localized title, h1, metaDescription, lead and menu label
export const MONUMENTS = [
  {
    configKey: 'fabbrica',
    slug: 'fabbrica',
    hero: 'src/assets/img/fabbrica/2.jpg',
    ita: {
      title: 'Fabbrica di Crespi d\'Adda — Villaggio operaio',
      h1: 'La fabbrica di Crespi d\'Adda',
      menu: 'Fabbrica',
      metaDescription:
        'Scopri la fabbrica di Crespi d\'Adda, il cotonificio della famiglia Crespi sulle rive del fiume Adda. Storia, foto e visita virtuale del villaggio operaio patrimonio UNESCO.',
      lead:
        'Verso la fine del 1800 la famiglia Crespi realizza in Lombardia una piccola città-fabbrica completamente autonoma: Crespi d\'Adda. Scopri il cotonificio che diede vita al villaggio.',
    },
    eng: {
      title: 'Crespi d\'Adda Cotton Factory — Workers\' Village',
      h1: 'The cotton factory of Crespi d\'Adda',
      menu: 'Factory',
      metaDescription:
        'Discover the Crespi d\'Adda cotton factory, the mill founded by the Crespi family on the banks of the Adda river. History, photos and a virtual tour of the UNESCO-listed workers\' village.',
      lead:
        'In the late 19th century the Crespi family built a fully self-contained company town in Lombardy: Crespi d\'Adda. Explore the cotton mill that gave life to the village.',
    },
    bodyFiles: ['1'],
  },
  {
    configKey: 'cimitero',
    slug: 'cimitero',
    hero: 'src/assets/img/cimitero/3.jpg',
    ita: {
      title: 'Cimitero di Crespi d\'Adda — Mausoleo Crespi',
      h1: 'Il cimitero monumentale di Crespi d\'Adda',
      menu: 'Cimitero',
      metaDescription:
        'Il cimitero monumentale di Crespi d\'Adda con il mausoleo della famiglia Crespi. Storia, architettura e visita virtuale del sito patrimonio UNESCO in provincia di Bergamo.',
      lead:
        'Il cimitero di Crespi d\'Adda venne edificato per evitare che gli abitanti dovessero percorrere otto chilometri fino al camposanto di Canonica d\'Adda. Scopri il mausoleo della famiglia Crespi.',
    },
    eng: {
      title: 'Crespi d\'Adda Cemetery — Crespi Mausoleum',
      h1: 'The monumental cemetery of Crespi d\'Adda',
      menu: 'Cemetery',
      metaDescription:
        'The monumental cemetery of Crespi d\'Adda with the Crespi family mausoleum. Explore its history, architecture and the UNESCO World Heritage site near Bergamo, Italy.',
      lead:
        'The cemetery of Crespi d\'Adda was built to spare residents the eight-kilometre walk to the burial ground of Canonica d\'Adda. Discover the Crespi family mausoleum.',
    },
    bodyFiles: ['1', '2', '3'],
  },
  {
    configKey: 'case',
    slug: 'case',
    hero: 'src/assets/img/case/1.jpg',
    ita: {
      title: 'Case operaie di Crespi d\'Adda',
      h1: 'Le case operaie e dei dirigenti',
      menu: 'Case',
      metaDescription:
        'Le case operaie e dei dirigenti di Crespi d\'Adda: lotti con orto, architettura e vita nel villaggio operaio della famiglia Crespi. Visita virtuale UNESCO.',
      lead:
        'Le case realizzate per gli operai dell\'opificio costituiscono la maggior parte degli edifici del villaggio. Scopri i lotti con orto e le dimore dei dirigenti.',
    },
    eng: {
      title: 'Crespi d\'Adda Workers\' Houses',
      h1: 'The workers\' and managers\' houses',
      menu: 'Houses',
      metaDescription:
        'The workers\' and managers\' houses of Crespi d\'Adda: garden plots, architecture and daily life in the Crespi family\'s company town. Virtual tour of the UNESCO site.',
      lead:
        'The houses built for the mill workers make up most of the village\'s buildings. Explore the garden plots and the managers\' residences.',
    },
    bodyFiles: ['1'],
  },
  {
    configKey: 'chiesa',
    slug: 'chiesa',
    hero: 'src/assets/img/chiesa/2.jpg',
    ita: {
      title: 'Chiesa di Crespi d\'Adda — Santissimo Nome di Maria',
      h1: 'La chiesa di Crespi d\'Adda',
      menu: 'Chiesa',
      metaDescription:
        'La chiesa di Crespi d\'Adda, dedicata al Santissimo Nome di Maria, è la replica del Santuario di Busto Arsizio. Storia, architettura e visita virtuale del villaggio UNESCO.',
      lead:
        'La chiesa, dedicata al Santissimo Nome di Maria, fu costruita tra il 1891 e il 1893. Cristoforo Benigno Crespi la volle come copia esatta del Santuario di Santa Maria di Busto Arsizio.',
    },
    eng: {
      title: 'Crespi d\'Adda Church — Santissimo Nome di Maria',
      h1: 'The church of Crespi d\'Adda',
      menu: 'Church',
      metaDescription:
        'The church of Crespi d\'Adda, dedicated to the Holy Name of Mary, is a replica of the Busto Arsizio sanctuary. History, architecture and a virtual tour of the UNESCO village.',
      lead:
        'The church, dedicated to the Holy Name of Mary, was built between 1891 and 1893. Cristoforo Benigno Crespi wanted it as an exact copy of the Santa Maria sanctuary in Busto Arsizio.',
    },
    bodyFiles: ['1'],
  },
  {
    configKey: 'casaMedico',
    slug: 'casa-del-medico',
    hero: null,
    ita: {
      title: 'Casa del Medico e del Parroco di Crespi d\'Adda',
      h1: 'La casa del medico e la casa del parroco',
      menu: 'Casa del Medico',
      metaDescription:
        'La casa del medico e la casa del parroco di Crespi d\'Adda: gli edifici di servizio del villaggio operaio della famiglia Crespi. Storia e visita virtuale.',
      lead:
        'Sulla costa che delimita il villaggio a nord-est sorgono la casa del medico e la casa del parroco, due figure dal ruolo sociale di grande importanza nel diciannovesimo secolo.',
    },
    eng: {
      title: 'Crespi d\'Adda Doctor\'s and Priest\'s Houses',
      h1: 'The doctor\'s house and the priest\'s house',
      menu: 'Doctor\'s House',
      metaDescription:
        'The doctor\'s house and the priest\'s house of Crespi d\'Adda: the service buildings of the Crespi family\'s workers\' village. History and a virtual tour.',
      lead:
        'On the northern slope of the village stand the doctor\'s house and the priest\'s house, two figures of great social importance in the 19th century.',
    },
    bodyFiles: ['1'],
  },
];

// Home-page labels used by the monument pages. The home pages themselves
// are Vite entries (the immersive React app) whose metadata lives directly
// in index.html (Italian) and en/index.html (English); this keeps the
// "menu" and "call to action" labels shared with the generated pages.
export const HOME = {
  ita: {
    lang: 'it-IT',
    htmlLang: 'it',
    cta: 'Entra nel villaggio',
    navLabel: 'I monumenti',
  },
  eng: {
    lang: 'en',
    htmlLang: 'en',
    cta: 'Enter the village',
    navLabel: 'The monuments',
  },
};
