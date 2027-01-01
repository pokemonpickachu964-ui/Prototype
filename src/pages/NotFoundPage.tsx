import { Button } from '../components/Button';
import { Icon } from '../components/Icon';

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="empty-state" style={{ maxWidth: '40rem', margin: '0 auto' }}>
          <span className="empty-state__icon" aria-hidden="true">
            <Icon name="compass" size={24} />
          </span>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>We could not find that page</h1>
          <p>
            The link may be outdated, or the page may have moved. Try the study options, or start
            a conversation with an adviser.
          </p>
          <div className="cluster" style={{ justifyContent: 'center', marginTop: '1.25rem' }}>
            <Button to="/" icon="arrowLeft">
              Back to home
            </Button>
            <Button to="/study-options" variant="secondary" icon="search">
              Browse study options
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
