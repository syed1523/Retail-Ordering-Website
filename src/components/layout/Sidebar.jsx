/* This file creates the side navigation menu for Seller and Admin dashboards. */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar({ role }) {
  const location = useLocation();

  // Defines link lists depending on user role
  let links = [];

  if (role === 'seller') {
    links = [
      { name: 'Manage Products', path: '/seller/dashboard' }
    ];
  } else if (role === 'admin') {
    links = [
      { name: 'Inventory Dashboard', path: '/admin/dashboard' }
    ];
  }

  return (
    <div className="sidebar">
      <h3 className="sidebar-title">{role === 'seller' ? 'Seller Panel' : 'Admin Panel'}</h3>
      <ul className="sidebar-menu">
        {links.map((link, index) => {
          const isActive = location.pathname === link.path;
          return (
            <li key={index} className="sidebar-item">
              <Link 
                to={link.path} 
                className={isActive ? 'sidebar-link active' : 'sidebar-link'}
              >
                {link.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
