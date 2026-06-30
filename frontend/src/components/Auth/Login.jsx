import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import ParticleBackground from '../Common/ParticleBackground';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, error, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    
    if (!email || !password) {
      setValidationError('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'patient') {
      setEmail('alex@example.com'); // We will seed this patient or create it easily
      setPassword('patient123');
    } else if (role === 'doctor') {
      setEmail('sarah.jenkins@auraclinic.com');
      setPassword('doctor123');
    }
  };

  return (
    <div className="position-relative py-5 min-vh-100 d-flex align-items-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <ParticleBackground />
      <Container className="position-relative" style={{ zIndex: 1 }}>
        <Row className="justify-content-center">
          <Col md={8} lg={5}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card className="glass-card border shadow p-4 p-md-5">
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center mb-3" style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '12px',
                    background: 'var(--accent-gradient)'
                  }}>
                    <i className="bi bi-shield-lock-fill text-dark fs-4"></i>
                  </div>
                  <h3 className="font-display fw-bold mb-1">Welcome Back</h3>
                  <p className="text-muted fs-14">Sign in to manage your appointments</p>
                </div>

                {(error || validationError) && (
                  <Alert variant="danger" className="py-2 fs-14">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    {validationError || error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="email">
                    <Form.Label className="text-secondary fs-13 fw-500">Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="password">
                    <Form.Label className="text-secondary fs-13 fw-500">Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="btn-gradient w-100 py-3 mb-3"
                    disabled={submitting}
                  >
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </Button>
                </Form>

                <div className="text-center mt-3 fs-14">
                  <span className="text-muted">Don't have an account? </span>
                  <Link to="/register" className="text-decoration-none fw-600 text-info">Register Now</Link>
                </div>

                <hr className="my-4" style={{ borderColor: 'var(--border-color)' }} />
                
                {/* Quick login aids */}
                <div className="text-center">
                  <p className="text-muted fs-12 mb-2">Demo Quick Sign-In</p>
                  <div className="d-flex gap-2 justify-content-center">
                    <Button 
                      size="sm" 
                      variant="outline-secondary" 
                      className="fs-12 px-3 py-1.5 text-secondary border-secondary"
                      onClick={() => handleQuickLogin('patient')}
                    >
                      <i className="bi bi-person-fill me-1"></i> Patient Demo
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline-secondary" 
                      className="fs-12 px-3 py-1.5 text-secondary border-secondary"
                      onClick={() => handleQuickLogin('doctor')}
                    >
                      <i className="bi bi-heart-pulse-fill me-1 text-danger"></i> Doctor Demo
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
