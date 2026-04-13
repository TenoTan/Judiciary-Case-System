import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const NavBar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg border-bottom sticky-top">
      <div className="container-fluid app-container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span style={{ fontSize: '1.4rem' }}>🏛️</span>
          <span>Smart Justice Portal {user && <span className="text-muted fw-normal fs-6 ms-1">| {user.role}</span>}</span>
        </Link>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <div className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
            <Link className="nav-link" to="/">Home</Link>
            {user && <Link className="nav-link fw-bold text-dark border-bottom border-dark d-inline-block" style={{ borderBottomWidth: '2px' }} to="/dashboard">Dashboard</Link>}
            {user && <Link className="nav-link" to="/deadlines">Deadlines</Link>}
            <Link className="nav-link" to="/simulate">Simulation / Resources</Link>
            <Link className="nav-link" to="/lawyers">Lawyers</Link>
            <Link className="nav-link" to="/judges">Judges</Link>
          </div>

          <div className="ms-auto d-flex flex-wrap align-items-center gap-3">
            {(!user || user.role === 'Public') && (
              <Link to="/file-case" className="btn btn-primary btn-sm px-3 fw-medium">
                + Submit Application
              </Link>
            )}
            
            <div className="vr mx-1 d-none d-lg-block" style={{ height: '30px', opacity: '0.15' }}></div>

            {user ? (
              <div className="d-flex align-items-center gap-3">
                <span className="text-muted fw-medium fs-6">Hi, {user.name}</span>
                <button onClick={handleLogout} className="btn btn-outline-secondary btn-sm rounded-pill px-3">Logout</button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link className="btn btn-light btn-sm px-3 border" to="/login">Sign In</Link>
                <Link className="btn btn-dark btn-sm px-3" to="/register">Create Account</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;