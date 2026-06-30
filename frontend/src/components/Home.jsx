import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ParticleBackground from './Common/ParticleBackground';
import Loader from './Common/Loader';

const SPECIALTIES = [
  { name: 'All', icon: 'bi bi-grid-fill' },
  { name: 'Cardiology', icon: 'bi bi-heart-pulse-fill' },
  { name: 'Pediatrics', icon: 'bi bi-baby-carriage-fill' },
  { name: 'Dermatology', icon: 'bi bi-virus-fill' },
  { name: 'General Medicine', icon: 'bi bi-capsule' }
];

const CLINIC_STATS = [
  { value: '15k+', label: 'Patients Served', icon: 'bi bi-emoji-smile' },
  { value: '99.2%', label: 'Satisfied Patients', icon: 'bi bi-shield-check' },
  { value: '15+', label: 'Expert Specialist Doctors', icon: 'bi bi-people' },
  { value: '24/7', label: 'Emergency Support', icon: 'bi bi-clock' }
];

const API_BASE_URL = 'http://localhost:5000/api';

const Home = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/doctors`);
        if (res.ok) {
          const data = await res.json();
          setDoctors(data);
        }
      } catch (err) {
        console.error('Error fetching doctors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // Handle smooth scroll to anchor hash (e.g. from dashboard links)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }
  }, [doctors]);


  const filteredDoctors = doctors.filter((doc) => {
    const matchesSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSpecialty && matchesSearch;
  });

  const handleBookNow = (doctorId) => {
    navigate(`/book?doctor=${doctorId}`);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-primary)', position: 'relative' }}>
      {/* Hero Section */}
      <section className="position-relative py-5 min-vh-90 d-flex align-items-center" style={{ overflow: 'hidden' }}>
        <ParticleBackground />
        <Container className="position-relative py-5" style={{ zIndex: 1 }}>
          <Row className="align-items-center gy-5">
            <Col lg={6}>
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill mb-4 border" style={{
                  background: 'rgba(0, 242, 254, 0.06)',
                  borderColor: 'rgba(0, 242, 254, 0.2)',
                  color: 'var(--accent-primary)'
                }}>
                  <i className="bi bi-patch-check-fill"></i>
                  <span className="fs-13 fw-600 uppercase">Seamless Clinic Appointments</span>
                </div>
                <h1 className="display-4 fw-800 mb-3 font-display" style={{ lineHeight: '1.15' }}>
                  Your Health, Scheduled <br />
                  <span className="gradient-text">With Absolute Ease</span>
                </h1>
                <p className="fs-18 text-secondary mb-4 col-lg-10">
                  Book online consultation slots with expert, board-certified clinicians. View live calendars, schedule appointments in seconds, and receive SMS & WhatsApp alerts.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Button as={Link} to="/dashboard" className="btn-gradient px-4 py-3 fs-16">
                    <i className="bi bi-calendar-check me-2"></i> Book Appointment
                  </Button>
                  <a href="#doctors" className="btn-outline-custom px-4 py-3 fs-16 text-decoration-none">
                    Meet Our Specialists
                  </a>
                </div>
              </motion.div>
            </Col>
            
            <Col lg={6} className="d-none d-lg-block">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="position-relative d-flex justify-content-center align-items-center"
              >
                {/* Glowing Background Ring */}
                <div className="position-absolute" style={{
                  width: '450px',
                  height: '450px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(0, 242, 254, 0.08) 0%, rgba(79, 172, 254, 0) 70%)',
                  zIndex: 0
                }} />
                
                {/* Visual Medical Card */}
                <Card className="glass-card border shadow-lg position-relative float-effect p-4 border-light" style={{ width: '380px', zIndex: 1 }}>
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <img 
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" 
                      alt="Doctor Profile" 
                      className="rounded-circle border" 
                      style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                    />
                    <div>
                      <h6 className="mb-0 text-white font-display">Dr. Sarah Jenkins</h6>
                      <p className="mb-0 text-muted fs-12">Cardiologist (12+ yrs exp)</p>
                    </div>
                  </div>
                  <div className="p-3 rounded mb-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="fs-12 text-muted">Next Availability</span>
                      <span className="fs-12 text-success fw-600">Tomorrow</span>
                    </div>
                    <div className="d-flex gap-2">
                      <span className="badge bg-dark border text-info fs-11 px-2.5 py-1.5">09:30 AM</span>
                      <span className="badge bg-dark border text-info fs-11 px-2.5 py-1.5">10:30 AM</span>
                      <span className="badge bg-dark border text-info fs-11 px-2.5 py-1.5">02:00 PM</span>
                    </div>
                  </div>
                  <Button size="sm" className="btn-gradient w-100 py-2.5 fs-13">
                    <i className="bi bi-lightning-fill me-1"></i> Quick Reserve Slot
                  </Button>
                </Card>
              </motion.div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Stats Counter Section */}
      <section className="py-4 border-top border-bottom" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color) !important' }}>
        <Container>
          <Row className="gy-4 text-center">
            {CLINIC_STATS.map((stat, idx) => (
              <Col key={idx} xs={6} md={3}>
                <div className="d-flex flex-column align-items-center justify-content-center">
                  <div className="d-flex align-items-center justify-content-center mb-2" style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: 'rgba(0, 242, 254, 0.06)',
                    color: 'var(--accent-primary)'
                  }}>
                    <i className={`${stat.icon} fs-5`}></i>
                  </div>
                  <h3 className="fw-bold mb-0 text-white font-display">{stat.value}</h3>
                  <span className="text-secondary fs-13 mt-1">{stat.label}</span>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Specialty Filter Section */}
      <section id="specialties" className="py-5 bg-transparent">
        <Container className="py-4">
          <div className="text-center mb-5">
            <h2 className="display-6 font-display fw-bold mb-2">Our Clinical Specialties</h2>
            <p className="text-muted col-md-6 mx-auto">Explore clinic specialties and book top medical specialists.</p>
          </div>

          <div className="d-flex flex-wrap justify-content-center gap-3 mb-5">
            {SPECIALTIES.map((spec) => (
              <Button
                key={spec.name}
                onClick={() => setSelectedSpecialty(spec.name)}
                className={`d-flex align-items-center gap-2 px-4 py-2.5 rounded-pill fs-14 border ${
                  selectedSpecialty === spec.name 
                    ? 'btn-gradient border-0 text-dark' 
                    : 'bg-dark text-secondary border-secondary'
                }`}
                style={{ transition: 'all 0.3s' }}
              >
                <i className={spec.icon}></i>
                {spec.name}
              </Button>
            ))}
          </div>
        </Container>
      </section>

      {/* Doctors Grid Section */}
      <section id="doctors" className="py-5" style={{ background: 'var(--bg-secondary)' }}>
        <Container className="py-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-4 mb-5">
            <div>
              <h2 className="display-6 font-display fw-bold mb-2">Consult Our Expert Doctors</h2>
              <p className="text-muted mb-0">Select an expert doctor below to check slot availability and schedule a visit.</p>
            </div>
            
            <div style={{ maxWidth: '300px', width: '100%' }}>
              <Form.Control
                type="text"
                placeholder="Search Doctor by Name or Skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-dark text-white"
              />
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-heartbreak-fill fs-1 text-muted"></i>
              <h5 className="mt-3 text-muted">No doctors found matching the filter</h5>
            </div>
          ) : (
            <Row className="gy-4">
              {filteredDoctors.map((doc) => (
                <Col key={doc._id} md={6} lg={4}>
                  <Card className="glass-card border h-100 d-flex flex-column justify-content-between p-4 bg-dark">
                    <div>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <img
                          src={doc.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${doc.name}`}
                          alt={doc.name}
                          className="rounded-circle border border-2"
                          style={{ width: '64px', height: '64px', objectFit: 'cover', borderColor: 'var(--border-color)' }}
                        />
                        <div>
                          <h5 className="mb-0 text-white font-display">Dr. {doc.name}</h5>
                          <span className="specialty-badge mt-1">{doc.specialty}</span>
                        </div>
                      </div>
                      
                      <div className="d-flex align-items-center gap-3 mb-3 fs-13">
                        <div className="text-warning">
                          <i className="bi bi-star-fill me-1"></i>
                          <span className="fw-600 text-white">{doc.rating || 4.8}</span>
                        </div>
                        <div className="text-muted">|</div>
                        <div className="text-muted">
                          <i className="bi bi-award me-1"></i>
                          {doc.experience} Years Exp
                        </div>
                      </div>

                      <p className="text-secondary fs-13 line-clamp-3 mb-4">
                        {doc.bio}
                      </p>
                    </div>

                    <Button 
                      className="btn-gradient w-100 py-2.5 fs-14 mt-auto"
                      onClick={() => handleBookNow(doc._id)}
                    >
                      <i className="bi bi-calendar-plus me-1"></i> Check Available Slots
                    </Button>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>
    </div>
  );
};

export default Home;
