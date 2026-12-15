import React from 'react';

// Schlüsselwörter in GROSSBUCHSTABEN hervorheben (auch deutsche wie RÜHREN)
export const highlightKeyWord = (string = '') => {
  return string.split(' ').map((word, i) => {
    if (word === word.toUpperCase() && word.match(/[A-ZÄÖÜ]/)) {
      return <span key={i}>{word} </span>;
    }
    return word + ' ';
  });
};
