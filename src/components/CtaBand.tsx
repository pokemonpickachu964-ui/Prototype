import { brand } from '../data/site';
import { Button } from './Button';

export function CtaBand({
  title = 'Start with a free, no-obligation conversation',
  body = 'Tell us where you are and where you want to go, and choose a time that suits you. Come away with an honest view of the options worth exploring — and clear next steps.',
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="section" aria-labelledby="cta-heading">
      <div className="container">
        <div className="cta-band">
          <div className="cta-band__inner">
            <div>
              <h2 id="cta-heading">{title}</h2>
              <p>{body}</p>
            </div>
            <div className="cta-band__actions">
              <Button to="/contact" variant="light" size="lg" icon="calendarCheck">
                Book a free consultation
              </Button>
              <p className="cta-band__alt">
                Prefer to talk first? Call{' '}
                <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a> · {brand.hours}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
