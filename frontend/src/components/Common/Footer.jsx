import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-5" style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      color: 'var(--text-secondary)'
    }}>
      <Container>
        <Row className="gy-4">
          <Col lg={4} md={6}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="d-flex align-items-center justify-content-center" style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--accent-gradient)'
              }}>
                <i className="bi bi-heart-pulse-fill text-dark"></i>
              </div>
              <h5 className="mb-0 font-display fw-bold text-white">
                Aura<span className="gradient-text">Clinic</span>
              </h5>
            </div>
            <p className="fs-14">
              Providing premium, seamless healthcare appointment scheduling solutions. Experience medical booking designed around you.
            </p>
            <div className="d-flex gap-3 mt-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-secondary fs-5 hover-accent"><i className="bi bi-facebook"></i></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-secondary fs-5 hover-accent"><i className="bi bi-instagram"></i></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-secondary fs-5 hover-accent"><i className="bi bi-twitter-x"></i></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-secondary fs-5 hover-accent"><i className="bi bi-linkedin"></i></a>
            </div>
          </Col>
          <Col lg={2} md={6}>
            <h6 className="text-white font-display mb-3">Quick Links</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 fs-14">
              <li><Link to="/" className="text-decoration-none text-secondary">Home</Link></li>
              <li><a href="#specialties" className="text-decoration-none text-secondary">Specialties</a></li>
              <li><a href="#doctors" className="text-decoration-none text-secondary">Our Doctors</a></li>
              <li><Link to="/login" className="text-decoration-none text-secondary">Login</Link></li>
            </ul>
          </Col>
          <Col lg={3} md={6}>
            <h6 className="text-white font-display mb-3">Services</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 fs-14">
              <li>Cardiology Care</li>
              <li>Pediatrics & Wellness</li>
              <li>Dermatology & Skin</li>
              <li>General Medicine Consult</li>
            </ul>
          </Col>
          <Col lg={3} md={6}>
            <h6 className="text-white font-display mb-3">Contact Support</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 fs-14 text-secondary">
              <li><i className="bi bi-geo-alt me-2 text-info"></i>123 Aura Medical Blvd, NY</li>
              <li><i className="bi bi-envelope me-2 text-info"></i>support@auraclinic.com</li>
              <li><i className="bi bi-telephone me-2 text-info"></i>+1 (555) 019-0000</li>
            </ul>
          </Col>
        </Row>
        <hr className="my-4" style={{ borderColor: 'var(--border-color)' }} />
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 fs-13">
          <p className="mb-0">
            &copy; {currentYear} AuraClinic. All rights reserved.
          </p>
          <div className="d-flex gap-4">
            {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a href="#" className="text-decoration-none text-secondary">Privacy Policy</a>
            {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a href="#" className="text-decoration-none text-secondary">Terms of Service</a>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
