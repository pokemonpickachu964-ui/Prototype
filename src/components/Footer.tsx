import { Link, NavLink } from 'react-router-dom';
import { brand, navLinks, services } from '../data/site';
import { Icon } from './Icon';
import { Logo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo variant="light" />
          <p className="site-footer__blurb">
            Admissions guidance for students and families — clear options, honest costs, and
            applications prepared properly.
          </p>
          <ul className="site-footer__contact">
            <li>
              <a href={`mailto:${brand.email}`}>
                <Icon name="mail" size={16} /> {brand.email}
              </a>
            </li>
            <li>
              <a href={`tel:${brand.phoneHref}`}>
                <Icon name="phone" size={16} /> {brand.phone}
              </a>
            </li>
            <li>
              <Icon name="clock" size={16} /> {brand.hours}
            </li>
            <li>
              <Icon name="mapPin" size={16} /> {brand.address}
            </li>
          </ul>
        </div>

        <nav className="site-footer__col" aria-label="Explore">
          <h2 className="site-footer__heading">Explore</h2>
          <ul>
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Services">
          <h2 className="site-footer__heading">Services</h2>
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <Link to={`/services#${s.id}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Before you decide">
          <h2 className="site-footer__heading">Before you decide</h2>
          <ul>
            <li>
              <Link to="/study-options">Browse study options</Link>
            </li>
            <li>
              <Link to="/how-it-works">How the process works</Link>
            </li>
            <li>
              <Link to="/success-stories">Student journeys</Link>
            </li>
            <li>
              <Link to="/resources">Guides and checklists</Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container site-footer__legal">
        <p>
          © {year} {brand.name}. Admissions guidance for students and families.
        </p>
        <ul>
          <li>
            <Link to="/privacy">Privacy policy</Link>
          </li>
          <li>
            <Link to="/terms">Terms of use</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
