import { getLocalizedPath } from '../../i18n/format';
import type { Locale, TranslationDictionary } from '../../i18n/types';

interface Props {
  dict: TranslationDictionary;
  locale: Locale;
  currentPath: string;
}

export function LocaleSwitcher({ dict, locale, currentPath }: Props) {
  return (
    <nav className="locale-switch" aria-label={dict.nav.languageLabel}>
      <a href={getLocalizedPath(currentPath, 'en')} className={locale === 'en' ? 'active' : undefined} hrefLang="en" aria-current={locale === 'en' ? 'page' : undefined}>
        EN
      </a>
      <a href={getLocalizedPath(currentPath, 'ko')} className={locale === 'ko' ? 'active' : undefined} hrefLang="ko" aria-current={locale === 'ko' ? 'page' : undefined}>
        KO
      </a>
    </nav>
  );
}
