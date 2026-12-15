import type { TranslationDictionary } from '../../i18n/types';

interface Props {
  dict: TranslationDictionary;
}

export function SeoFaqSection({ dict }: Props) {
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
              <summary>{dict.faq[`q${n}` as 'q1']}</summary>
              <p>{dict.faq[`a${n}` as 'a1']}</p>
            </details>
          ))}
        </div>

        <div className="closing-col">
          <h3 className="closing-title" aria-label={dict.footer.triggersTitle}>{dict.footer.triggersTitle}</h3>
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

      <p className="footer-note">
        {dict.footer.sources}
        <br />
        {dict.footer.disclaimer}
      </p>
    </section>
  );
}
