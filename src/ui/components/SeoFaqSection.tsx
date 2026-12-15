import type { TranslationDictionary } from '../../i18n/types';

interface Props {
  dict: TranslationDictionary;
}

export function SeoFaqSection({ dict }: Props) {
  const indices = [1, 2, 3, 4];
  return (
    <section aria-label={dict.faq.title}>
      <div className="section-head">
        <h2>{dict.faq.title}</h2>
      </div>

      <div className="closing-grid">
        <div>
          {indices.map((n) => (
            <details key={n} className="faq">
              <summary>{dict.faq[`q${n}` as 'q1']}</summary>
              <p>{dict.faq[`a${n}` as 'a1']}</p>
            </details>
          ))}
        </div>

        <aside className="flips-card" aria-label={dict.footer.triggersTitle}>
          <h3>{dict.footer.triggersTitle}</h3>
          <div className="flip-row"><span className="flip-up">▲</span>{dict.footer.trigger1}</div>
          <div className="flip-row"><span className="flip-down">▼</span>{dict.footer.trigger2}</div>
          <div className="flip-row"><span className="flip-up">▲</span>{dict.footer.trigger3}</div>
        </aside>
      </div>

      <p className="footer-note">
        {dict.footer.sources}
        <br />
        {dict.footer.disclaimer}
      </p>
    </section>
  );
}
