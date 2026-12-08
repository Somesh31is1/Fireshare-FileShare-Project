import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authStorage } from '../api/fireshareApi';
import { FireMarkIcon, MenuIcon } from './Icons';
import RippleButton from './RippleButton';

function Navbar({ session, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState(null);

  const mobileOpen = openForPath === location.pathname;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const username = session?.username || authStorage.getUsername() || 'Account';
  const initial = username.charAt(0).toUpperCase();
  const isLoggedIn = Boolean(session?.token);

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <header className="navbar-wrap">
      <nav
        className={`navbar ${isScrolled ? 'is-scrolled' : ''}`}
        aria-label="Primary navigation"
      >
        <Link to="/" className="brand-link" aria-label="FireShare Home">
          <span className="brand-mark">
            <FireMarkIcon size={20} />
          </span>
          <span className="brand-wordmark">
            Fire<span>Share</span>
          </span>
        </Link>

        <div className="nav-center">
          <Link
            to="/"
            className={`nav-item ${location.pathname === '/' ? 'is-active' : ''}`}
          >
            Transfer
          </Link>
          {isLoggedIn && (
            <Link
              to="/archive"
              className={`nav-item ${location.pathname === '/archive' ? 'is-active' : ''}`}
            >
              My Archive
            </Link>
          )}
          {!isLoggedIn && (
            <Link
              to="/login"
              className={`nav-item ${location.pathname === '/login' ? 'is-active' : ''}`}
            >
              Sign In
            </Link>
          )}
        </div>

        <div className="nav-actions nav-actions--desktop">
          {isLoggedIn ? (
            <>
              <div className="user-pill" title="Signed in account">
                <span className="user-avatar" aria-hidden="true">
                  {initial}
                </span>
                <span>{username}</span>
              </div>
              <RippleButton
                variant="danger-outline"
                size="sm"
                onClick={handleLogoutClick}
              >
                Logout
              </RippleButton>
            </>
          ) : (
            <>
              <RippleButton
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Login
              </RippleButton>
              <RippleButton
                variant="ember"
                size="sm"
                onClick={() => navigate('/signup')}
              >
                Get Started
              </RippleButton>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() =>
            setOpenForPath((prev) =>
              prev === location.pathname ? null : location.pathname
            )
          }
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <MenuIcon open={mobileOpen} />
        </button>
      </nav>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile menu">
          <Link
            to="/"
            className={`nav-item ${location.pathname === '/' ? 'is-active' : ''}`}
          >
            Transfer
          </Link>
          {isLoggedIn ? (
            <>
              <Link
                to="/archive"
                className={`nav-item ${location.pathname === '/archive' ? 'is-active' : ''}`}
              >
                My Archive
              </Link>
              <RippleButton
                variant="danger-outline"
                fullWidth
                onClick={handleLogoutClick}
              >
                Logout ({username})
              </RippleButton>
            </>
          ) : (
            <>
              <RippleButton
                variant="ghost"
                fullWidth
                onClick={() => navigate('/login')}
              >
                Sign In
              </RippleButton>
              <RippleButton
                variant="ember"
                fullWidth
                onClick={() => navigate('/signup')}
              >
                Create Account
              </RippleButton>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
