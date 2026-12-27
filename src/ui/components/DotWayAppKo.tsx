import ko from '../../i18n/locales/ko.json';
import type { TranslationDictionary } from '../../i18n/types';
import { DotWayApp, type DotWayAppProps } from './DotWayApp';

export function DotWayAppKo(props: Omit<DotWayAppProps, 'locale' | 'dict'>) {
  return <DotWayApp {...props} locale="ko" dict={ko as TranslationDictionary} />;
}
