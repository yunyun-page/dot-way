import { t } from '../../i18n/format';
import type { Locale, TranslationDictionary } from '../../i18n/types';

interface Props {
  dict: TranslationDictionary;
  locale: Locale;
  faqParams: Record<string, string | number>;
}

export function SeoFaqSection({ dict, locale, faqParams }: Props) {
  const indices = [1, 2, 3, 4];
  const triggers = [
    { num: '01', text: dict.footer.trigger1 },
    { num: '02', text: dict.footer.trigger2 },
    { num: '03', text: dict.footer.trigger3 },
  ];
  return (
    <section aria-label={dict.faq.title}>
      <div className="closing-grid">
        <div className="closing-col">
          <h2 className="closing-title">{dict.faq.title}</h2>
          {indices.map((n) => (
            <details key={n} className="faq">
              <summary>{t(locale, dict.faq[`q${n}` as 'q1'], faqParams)}</summary>
              <p>{t(locale, dict.faq[`a${n}` as 'a1'], faqParams)}</p>
            </details>
          ))}
        </div>

        <div className="closing-col">
          <h2 className="closing-title">{dict.footer.triggersTitle}</h2>
          <aside className="flips-card">
            {triggers.map((trigger) => (
              <div key={trigger.num} className="flip-row">
                <span className="flip-num num" aria-hidden="true">{trigger.num}</span>
                {trigger.text}
              </div>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}
