import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Lang } from '../types/garage';
import { strings, type Strings } from './strings';

export { languageNames } from './strings';
export type { Strings } from './strings';

interface I18n {
  lang: Lang;
  t: Strings;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18n | null>(null);

/** Polish first: the main client is Polish. shortcut: not persisted between launches; add storage when settings grow. */
export function I18nProvider({ children, initial = 'pl' }: { children: ReactNode; initial?: Lang }) {
  const [lang, setLang] = useState<Lang>(initial);
  return <I18nContext.Provider value={{ lang, t: strings[lang], setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (ctx === null) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
