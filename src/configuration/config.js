export const MONUMENT_ORDER = [
  'centro',
  'fabbrica',
  'cimitero',
  'case',
  'chiesa',
  'casaMedico',
];

export const config = {
  info: {
    text: {
      ita: {
        title: 'crespi',
        subtitle: "Il mondo parte dell'internet",
      },
      eng: {
        title: 'crespi',
        subtitle: 'The world part of the internet',
      },
    },
  },
  centro: null,
  fabbrica: {
    text: {
      ita: {
        title: 'Fabbrica',
        subtitle: 'Tocca per scoprire la fabbrica di Crespi',
      },
      eng: {
        title: 'Factory',
        subtitle: "Crespi's Factory",
      },
    },
    topPhoto: '2',
    sections: [
      { type: 'body', file: '1' },
      { type: 'photo360', file: '1' },
    ],
  },
  cimitero: {
    text: {
      ita: {
        title: 'Cimitero',
        subtitle: 'Tocca per scoprire il cimitero di Crespi',
      },
      eng: {
        title: 'Cemetery',
        subtitle: "Crespi's Cemetery",
      },
    },
    topPhoto: '3',
    sections: [
      { type: 'body', file: '1' },
      { type: 'photo360', file: '1' },
      { type: 'body', file: '2' },
      { type: 'photo360', file: '2' },
      { type: 'body', file: '3' },
    ],
  },
  case: {
    text: {
      ita: {
        title: 'Case',
        subtitle: 'Tocca per scoprire le case di Crespi',
      },
      eng: {
        title: 'Houses',
        subtitle: "Crespi's Workers Houses",
      },
    },
    topPhoto: '1',
    sections: [{ type: 'body', file: '1' }],
  },
  chiesa: {
    text: {
      ita: {
        title: 'Chiesa',
        subtitle: 'Tocca per scoprire la chiesa di Crespi',
      },
      eng: {
        title: 'Church',
        subtitle: "Crespi's Church",
      },
    },
    topPhoto: '2',
    sections: [{ type: 'body', file: '1' }, { type: 'photo360', file: '1' }],
  },
  casaMedico: {
    text: {
      ita: {
        title: 'Casa del Medico',
        subtitle: 'Tocca per scoprire la casa del medico',
      },
      eng: {
        title: "Doctor's House",
        subtitle: "Crespi's Doctor's House",
      },
    },
    topPhoto: null,
    sections: [{ type: 'body', file: '1' }],
  },
};
