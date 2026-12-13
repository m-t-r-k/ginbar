// Feste Texte des Bar Menus in beiden Menüsprachen. Die Logik-IDs bleiben englisch (ADR 0001).
export const UI_TEXT = {
  en: {
    guideButton: 'Not sure?',
    guideButtonEmphasis: 'Let us pick for you',
    filterLabel: 'Filter:',
    nonAlcoholic: 'Alcohol-free',
    cocktailsSelected: (count) => `${count} cocktails selected`,
    newBadge: 'New',
    groups: { 'Spirits': 'Spirits', 'Liqueurs & Wine': 'Liqueurs & Wine', 'Syrups & Juices': 'Syrups & Juices', 'Other': 'Other' },
  },
  de: {
    guideButton: 'Unentschlossen?',
    guideButtonEmphasis: 'Wir helfen dir bei der Wahl',
    filterLabel: 'Filter:',
    nonAlcoholic: 'Alkoholfrei',
    cocktailsSelected: (count) => `${count} ${count === 1 ? 'Cocktail' : 'Cocktails'} ausgewählt`,
    newBadge: 'Neu',
    groups: { 'Spirits': 'Spirituosen', 'Liqueurs & Wine': 'Liköre & Wein', 'Syrups & Juices': 'Sirupe & Säfte', 'Other': 'Sonstiges' },
  },
};

export const uiText = (menuLanguage) => UI_TEXT[menuLanguage];
