import React, { createContext, useContext, useState } from 'react';
import { initialMenuLanguage, STORAGE_KEY } from './menuLanguage';

const readStored = () => {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
};

export const MenuLanguageContext = createContext({ menuLanguage: 'de', setMenuLanguage: () => {} });

export const MenuLanguageProvider = ({ children }) => {
  const [menuLanguage, setState] = useState(() => initialMenuLanguage(readStored(), navigator.languages));
  const setMenuLanguage = (language) => {
    setState(language);
    try { window.localStorage.setItem(STORAGE_KEY, language); } catch { /* privater Modus: nur für diese Sitzung */ }
  };
  return (
    <MenuLanguageContext.Provider value={{ menuLanguage, setMenuLanguage }}>
      {children}
    </MenuLanguageContext.Provider>
  );
};

export const useMenuLanguage = () => useContext(MenuLanguageContext);
