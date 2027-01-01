import { Breadcrumbs } from '../components/Breadcrumbs';
import { brand } from '../data/site';

export default function TermsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Terms of use' }]} />
          <span className="eyebrow">Legal</span>
          <h1>Terms of use</h1>
          <p className="lead">The conditions for using this website and our services.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="legal-body">
            <p className="muted small">Last updated: January 2027</p>

            <h2>1. About these terms</h2>
            <p>
              These terms govern your use of this website and any services purchased from{' '}
              {brand.name}. By using the site or buying a service, you accept them. If you do not
              agree, please do not use the site.
            </p>

            <h2>2. What we provide</h2>
            <p>
              We provide admissions guidance: option research, application planning, document
              review, interview preparation, financial-aid guidance and student support. We are an
              advisory service, not an educational institution, and we do not confer degrees.
            </p>

            <h2>3. No guarantees</h2>
            <p>
              Admission, scholarships, visas and employment are decided by third parties. We do
              not guarantee any outcome, and no statement on this site should be read as a promise
              of one. Figures and fee ranges shown on this site are indicative and should be
              confirmed with the institution concerned.
            </p>

            <h2>4. Your responsibilities</h2>
            <ul>
              <li>Provide accurate information about your academic history and circumstances.</li>
              <li>Meet deadlines set by institutions and government authorities.</li>
              <li>Obtain independent advice on legal, tax and immigration matters where needed.</li>
              <li>Not misrepresent our role to any institution or authority.</li>
            </ul>

            <h2>5. Fees and payment</h2>
            <p>
              Fees are quoted in writing before work begins and are payable on the agreed
              schedule. The free initial consultation carries no obligation to purchase further
              services.
            </p>

            <h2>6. Cancellations and refunds</h2>
            <p>
              Cancellation terms, notice periods and any refund entitlement are set out in your
              written agreement with us. If anything is unclear before you sign, please ask — we
              would rather explain than have you surprised later.
            </p>

            <h2>7. Intellectual property</h2>
            <p>
              The content of this website is owned by or licensed to us. You may read and share it
              for personal, non-commercial use. You may not copy it for commercial purposes
              without written permission.
            </p>

            <h2>8. Limitation of liability</h2>
            <p>
              To the extent permitted by law, our liability is limited to the fees you paid for
              the service in question. We are not liable for decisions made by institutions,
              governments or other third parties.
            </p>

            <h2>9. Third-party links</h2>
            <p>
              Links to other websites are provided for convenience. We do not endorse them and
              are not responsible for their content or practices.
            </p>

            <h2>10. Changes and governing law</h2>
            <p>
              We may update these terms; the current version will always be published here with a
              revised date. These terms are governed by the laws of India and subject to the
              exclusive jurisdiction of its courts.
            </p>

            <h2>11. Contact us</h2>
            <p>
              Questions about these terms can be sent to{' '}
              <a href={`mailto:${brand.email}`}>{brand.email}</a> or by phone on{' '}
              <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
