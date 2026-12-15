// Fixed texts of the Barkeeper View (Service Station) in both languages. Default is English.
export const SERVICE_TEXT = {
  en: {
    title: 'Service Station',
    unlock: 'Unlock',
    wrongPin: 'Wrong PIN',
    unreachable: 'Server not reachable',
    barOpen: 'Bar open',
    barClosed: 'Bar closed',
    barToggleFailed: 'Could not change the bar state',
    columns: { pending: 'Pending', wip: 'WIP', done: 'Done' },
    start: 'Start',
    finish: 'Done',
    back: 'Back',
    moveErrors: {
      stale: 'This order was already changed on another device.',
      wip_taken: 'Another order is already in WIP.',
      invalid_move: 'This move is not possible.',
      gone: 'This order no longer exists.',
      failed: 'Could not move the order.',
    },
    unknownRecipe: (id) => `Unknown recipe #${id}`,
  },
  de: {
    title: 'Service Station',
    unlock: 'Entsperren',
    wrongPin: 'Falsche PIN',
    unreachable: 'Server nicht erreichbar',
    barOpen: 'Bar offen',
    barClosed: 'Bar geschlossen',
    barToggleFailed: 'Bar-Status konnte nicht geändert werden',
    columns: { pending: 'Pending', wip: 'WIP', done: 'Done' },
    start: 'Start',
    finish: 'Fertig',
    back: 'Zurück',
    moveErrors: {
      stale: 'Diese Bestellung wurde schon auf einem anderen Gerät geändert.',
      wip_taken: 'Es ist schon eine andere Bestellung in WIP.',
      invalid_move: 'Dieser Schritt ist nicht möglich.',
      gone: 'Diese Bestellung gibt es nicht mehr.',
      failed: 'Bestellung konnte nicht verschoben werden.',
    },
    unknownRecipe: (id) => `Unbekanntes Rezept #${id}`,
  },
};

export const serviceText = (language) => SERVICE_TEXT[language] ?? SERVICE_TEXT.en;
