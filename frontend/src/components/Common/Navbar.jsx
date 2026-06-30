import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Dropdown, Button } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const AppNavbar = () => {
  const { user, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const handleNavClick = (sectionId) => {
    if (window.location.pathname !== '/') {
      navigate(`/#${sectionId}`);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar collapseOnSelect expand="lg" variant={isDark ? 'dark' : 'light'} className="py-3 sticky-top" style={{
      background: 'rgba(var(--bg-secondary-rgb, 12, 16, 43), 0.75)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
      zIndex: 1030
    }}>
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <div className="d-flex align-items-center justify-content-center" style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'var(--accent-gradient)',
            boxShadow: '0 4px 10px var(--accent-glow)'
          }}>
            <i className="bi bi-heart-pulse-fill text-dark fs-5"></i>
          </div>
          <span className="h4 mb-0 font-display fw-bold" style={{ letterSpacing: '-0.03em' }}>
            Aura<span className="gradient-text">Clinic</span>
          </span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="responsive-navbar-nav" className="border-0 shadow-none">
          <i className="bi bi-list fs-2 text-primary"></i>
        </Navbar.Toggle>

        <Navbar.Collapse id="responsive-navbar-nav">
          <Nav className="me-auto gap-1 gap-lg-3 mt-3 mt-lg-0 ms-lg-4">
            <Nav.Link as={Link} to="/" className="fw-500">Home</Nav.Link>
            <Nav.Link onClick={() => handleNavClick('specialties')} className="fw-500" style={{ cursor: 'pointer' }}>Specialties</Nav.Link>
            <Nav.Link onClick={() => handleNavClick('doctors')} className="fw-500" style={{ cursor: 'pointer' }}>Our Doctors</Nav.Link>
            {user && (
              <Nav.Link as={Link} to="/dashboard" className="fw-500 text-info">
                <i className="bi bi-grid-fill me-1"></i> Dashboard
              </Nav.Link>
            )}
          </Nav>
          
          <Nav className="align-items-center gap-3 mt-3 mt-lg-0">
            {/* Theme Toggle Button */}
            <Button 
              variant="link" 
              onClick={toggleTheme} 
              className="text-decoration-none p-2 border-0 shadow-none" 
              style={{ color: 'var(--text-secondary)' }}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <i className="bi bi-sun-fill fs-5 text-warning"></i>
              ) : (
                <i className="bi bi-moon-stars-fill fs-5 text-primary"></i>
              )}
            </Button>

            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="link" className="p-0 border-0 shadow-none d-flex align-items-center gap-2 text-decoration-none">
                  <img
                    src={user.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.name}`}
                    alt={user.name}
                    className="rounded-circle border"
                    style={{ width: '38px', height: '38px', objectFit: 'cover', borderColor: 'var(--border-color)' }}
                  />
                  <div className="text-start d-none d-lg-block">
                    <div className="fw-600 fs-14 text-primary" style={{ lineHeight: '1.2' }}>{user.name}</div>
                    <div className="text-muted fs-11 text-capitalize">{user.role}</div>
                  </div>
                </Dropdown.Toggle>

                <Dropdown.Menu className="glass-card border py-2 mt-2" style={{
                  minWidth: '200px',
                  background: 'var(--bg-secondary)'
                }}>
                  <div className="px-3 py-2 border-bottom mb-2" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="fw-bold text-truncate">{user.name}</div>
                    <div className="text-muted fs-12 text-truncate">{user.email}</div>
                  </div>
                  <Dropdown.Item as={Link} to="/dashboard" className="py-2 text-secondary">
                    <i className="bi bi-person-fill me-2 text-info"></i> My Dashboard
                  </Dropdown.Item>
                  <Dropdown.Divider style={{ borderColor: 'var(--border-color)' }} />
                  <Dropdown.Item onClick={handleLogout} className="py-2 text-danger">
                    <i className="bi bi-box-arrow-right me-2"></i> Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex align-items-center gap-2 w-100 w-lg-auto">
                <Button as={Link} to="/login" variant="link" className="text-decoration-none fw-600 text-secondary w-50 w-lg-auto py-2">
                  Login
                </Button>
                <Button as={Link} to="/register" className="btn-gradient w-50 w-lg-auto py-2">
                  Register
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
