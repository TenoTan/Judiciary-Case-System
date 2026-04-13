import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ role }) => {
  const location = useLocation();

  const getLinks = () => {
    if (role === 'Public') {
      return [
        { path: '/public', label: 'My Cases' },
        { path: '/file-case', label: 'File a New Case' }
      ];
    }
    // Judge & Lawyer
    return [
      { path: '/dashboard', label: 'Dashboard' }
    ];
  };

  const links = getLinks();

  return (
    <div className="sidebar p-3 d-flex flex-column h-100">
      <h6 className="text-uppercase text-muted-custom mb-4 mt-2 px-3 align-self-start border-bottom pb-2 w-100">Menu</h6>
      <nav className="nav flex-column w-100">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
