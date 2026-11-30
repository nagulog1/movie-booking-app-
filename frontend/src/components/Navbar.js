import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const signedIn = Boolean(token);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav no-print">
      <div className="nav-inner">
        <Link to="/" className="nav-brand" aria-label="CineBook home">
          <svg className="nav-mark" viewBox="0 0 28 20" aria-hidden="true">
            <path d="M2 2h24v5a3 3 0 0 0 0 6v5H2v-5a3 3 0 0 0 0-6z" />
          </svg>
          CineBook
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/movies" className="nav-link">Films</NavLink>
          {signedIn && (
            <NavLink to="/my-bookings" className="nav-link">My bookings</NavLink>
          )}
        </nav>

        <div className="nav-account">
          {signedIn ? (
            <>
              {user?.name && <span className="nav-user">{user.name}</span>}
              <button type="button" onClick={handleLogout} className="nav-signout">
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link">Sign in</NavLink>
              <Link to="/register" className="btn btn-secondary nav-cta">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
