import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { brand, navLinks } from '../data/site';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { user, status, logout } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountBtnRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu and account menu on navigation.
  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // Close the account menu on outside click or Escape.
  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        accountBtnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  const handleLogout = async () => {
    setAccountOpen(false);
    setOpen(false);
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  // Lock body scroll only while the overlay is open (mobile).
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 960px)');
    if (!mq.matches) {
      document.body.style.overflow = '';
    }
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="topbar">
          <div className="topbar__inner">
            <span className="topbar__location">
              <Icon name="mapPin" size={14} aria-hidden="true" />
              Bandra East, Mumbai
            </span>
            <div className="topbar__actions">
              <a className="topbar__link" href={`tel:${brand.phoneHref}`}>
                <Icon name="phone" size={14} aria-hidden="true" /> {brand.phone}
              </a>
              <a className="topbar__link topbar__email" href={`mailto:${brand.email}`}>
                <Icon name="mail" size={14} aria-hidden="true" /> {brand.email}
              </a>
              {status === 'guest' && (
                <>
                  <span className="topbar__sep" aria-hidden="true" />
                  <NavLink to="/login" className="topbar__link">
                    Sign in
                  </NavLink>
                  <NavLink to="/signup" className="topbar__link topbar__signup">
                    Sign up
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="container site-header__inner">
          <Logo />

          <nav className="site-nav" aria-label="Primary">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            {status === 'authed' && user ? (
              <div className="nav-account" ref={accountRef}>
                <button
                  ref={accountBtnRef}
                  type="button"
                  className="nav-account-btn"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((v) => !v)}
                >
                  <span className="nav-avatar" aria-hidden="true">
                    {user.name.trim()[0]?.toUpperCase() ?? '?'}
                  </span>
                  <span className="nav-account-name">{user.name.split(' ')[0]}</span>
                  <Icon name="chevronDown" size={16} />
                </button>
                {accountOpen && (
                  <div className="nav-account-menu" role="menu" aria-label="Account menu">
                    <div className="nav-account-head">
                      <strong>{user.name}</strong>
                      <span className="muted small">{user.email}</span>
                    </div>
                    <NavLink to="/dashboard" role="menuitem" className="nav-account-item">
                      <Icon name="compass" size={16} /> Dashboard
                    </NavLink>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-account-item"
                      onClick={() => void handleLogout()}
                      disabled={signingOut}
                    >
                      <Icon name="logout" size={16} /> {signingOut ? 'Signing out…' : 'Sign out'}
                    </button>
                  </div>
                )}
              </div>
            ) : null}
            <Button to="/contact">
              Book a free consultation
            </Button>
            <button
              ref={toggleRef}
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          ref={menuRef}
          className={`mobile-menu ${open ? 'mobile-menu--open' : ''}`}
          hidden={!open}
        >
          <nav aria-label="Mobile">
            <ul className="mobile-menu__list">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `mobile-menu__link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mobile-menu__cta">
            {status === 'authed' && user ? (
              <>
                <div className="nav-account-mobile">
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `mobile-menu__link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    Dashboard
                  </NavLink>
                  <span className="muted small">{user.email}</span>
                </div>
                <Button
                  variant="secondary"
                  fullWidth
                  icon="logout"
                  onClick={() => void handleLogout()}
                  disabled={signingOut}
                >
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </Button>
              </>
            ) : status === 'guest' ? (
              <>
                <Button to="/login" variant="secondary" fullWidth icon="arrowRight">
                  Sign in
                </Button>
                <Button to="/signup" fullWidth icon="arrowRight">
                  Sign up
                </Button>
              </>
            ) : null}
            <Button to="/contact" fullWidth icon="calendarCheck">
              Book a free consultation
            </Button>
            <a className="mobile-menu__contact" href={`tel:${brand.phoneHref}`}>
              <Icon name="phone" size={16} /> {brand.phone}
            </a>
            <a className="mobile-menu__contact" href={`mailto:${brand.email}`}>
              <Icon name="mail" size={16} /> {brand.email}
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
