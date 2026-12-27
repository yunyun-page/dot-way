import en from '../../i18n/locales/en.json';
import type { TranslationDictionary } from '../../i18n/types';
import { DotWayApp, type DotWayAppProps } from './DotWayApp';

export function DotWayAppEn(props: Omit<DotWayAppProps, 'locale' | 'dict'>) {
  return <DotWayApp {...props} locale="en" dict={en as TranslationDictionary} />;
}
