import { Breadcrumbs } from '../components/Breadcrumbs';
import { brand } from '../data/site';

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <Breadcrumbs items={[{ label: 'Privacy policy' }]} />
          <span className="eyebrow">Legal</span>
          <h1>Privacy policy</h1>
          <p className="lead">How we handle your information, in plain language.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="legal-body">
            <p className="muted small">Last updated: January 2027</p>

            <h2>1. What this policy covers</h2>
            <p>
              This policy describes how {brand.name} collects, uses and protects personal
              information provided through this website and in the course of consultations. It
              applies to visitors, prospective students and families, and clients.
            </p>

            <h2>2. Information we collect</h2>
            <ul>
              <li>Contact details you provide, such as your name, email address and phone number.</li>
              <li>Academic and career information you choose to share during a consultation.</li>
              <li>Study interests, preferred destinations, budgets and deadlines you tell us about.</li>
              <li>Technical information such as browser type and pages visited, used to improve the site.</li>
            </ul>

            <h2>3. How we use it</h2>
            <ul>
              <li>To respond to your enquiry and arrange a consultation.</li>
              <li>To prepare guidance specific to your situation.</li>
              <li>To improve the website and our services.</li>
              <li>To meet legitimate record-keeping obligations.</li>
            </ul>
            <p>
              We do not sell your personal information, and we do not use it to build advertising
              profiles.
            </p>

            <h2>4. Who we share it with</h2>
            <p>
              With your permission, information may be shared with an institution where you ask us
              to help with an application. We share the minimum necessary and tell you before
              doing so. Service providers that support our website and communications work under
              contract and only process information on our instructions.
            </p>

            <h2>5. How long we keep it</h2>
            <p>
              Enquiry and client records are kept for up to 24 months after our last interaction,
              then deleted or anonymised. Information submitted as part of an application is kept
              for as long as needed to complete that application and meet record-keeping
              obligations.
            </p>

            <h2>6. Your rights</h2>
            <ul>
              <li>Ask what information we hold about you.</li>
              <li>Ask us to correct inaccurate information.</li>
              <li>Ask us to delete your information, subject to legal obligations.</li>
              <li>Withdraw consent at any time where consent is the basis for processing.</li>
            </ul>

            <h2>7. Security</h2>
            <p>
              We use reasonable technical and organisational measures to protect your information,
              and we limit access to people who need it for your enquiry. No method of
              transmission over the internet is completely secure, so please do not send sensitive
              documents or payment details through general enquiry forms.
            </p>

            <h2>8. Contact us</h2>
            <p>
              Questions about privacy can be sent to{' '}
              <a href={`mailto:${brand.email}`}>{brand.email}</a> or by phone on{' '}
              <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>. Our office is at{' '}
              {brand.address}.
            </p>

            <h2>9. Changes to this policy</h2>
            <p>
              Any material change will be announced on this page with a revised date. Continued
              use of our services after a change constitutes acceptance of the updated policy.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
