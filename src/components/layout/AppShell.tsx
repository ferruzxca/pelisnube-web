import { Menu, X } from 'lucide-react';
import { ReactNode, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = useMemo(
    () => [
      { to: '/', label: 'Inicio' },
      { to: '/catalogo', label: 'Catalogo' },
      { to: '/planes', label: 'Planes' },
      ...(user ? [{ to: '/favoritos', label: 'Favoritos' }, { to: '/mi-cuenta', label: 'Mi cuenta' }] : []),
      ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Admin' }] : []),
    ],
    [user],
  );

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">PN</span>
            <span>PelisNube</span>
          </Link>

          <nav className="desktop-nav">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-actions desktop-only">
            {!user ? (
              <>
                <Link to="/login" className="btn ghost">
                  Entrar
                </Link>
                <Link to="/registro" className="btn primary">
                  Registrarme
                </Link>
              </>
            ) : (
              <>
                <span className="user-pill">{user.name}</span>
                <button type="button" className="btn ghost" onClick={handleLogout}>
                  Salir
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="menu"
            className="menu-btn mobile-only"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-panel">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}

            {!user ? (
              <>
                <Link to="/login" className="btn ghost" onClick={() => setMenuOpen(false)}>
                  Entrar
                </Link>
                <Link to="/registro" className="btn primary" onClick={() => setMenuOpen(false)}>
                  Registrarme
                </Link>
              </>
            ) : (
              <button type="button" className="btn ghost" onClick={handleLogout}>
                Salir ({user.name})
              </button>
            )}
          </div>
        )}
      </header>

      <main className="main-content">{children}</main>

      <footer className="footer">
        <p>PelisNube · Proyecto academico de streaming · {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};
