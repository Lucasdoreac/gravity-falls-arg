import ptBR from './pt-br.json';
import en from './en.json';

export const translations = {
  'pt-br': ptBR,
  'en': en,
} as const;

export type Locale = keyof typeof translations;
export type TranslationKeys = typeof ptBR;

// Base path for GitHub Pages deployment
export const basePath = import.meta.env.BASE_URL || '/gravity-falls-arg';

export function getTranslation(locale: Locale = 'pt-br'): TranslationKeys {
  return translations[locale] || translations['pt-br'];
}

export function getLocaleFromUrl(url: URL): Locale {
  const pathname = url.pathname.replace(basePath, '');
  const [, locale] = pathname.split('/');
  if (locale === 'en') return 'en';
  return 'pt-br';
}

export const defaultLocale: Locale = 'pt-br';
export const locales: Locale[] = ['pt-br', 'en'];

export function getLocalizedPath(path: string, locale: Locale): string {
  const base = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  // Só a página inicial existe em inglês; as demais levam à versão em português.
  if (locale === defaultLocale || path !== '/') {
    return `${base}${path}`;
  }
  return `${base}/${locale}${path}`;
}
