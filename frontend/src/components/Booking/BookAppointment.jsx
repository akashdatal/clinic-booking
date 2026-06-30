import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Alert, Modal } from 'react-bootstrap';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import CalendarView from './CalendarView';
import SlotPicker from './SlotPicker';
import BookingForm from './BookingForm';
import Loader from '../Common/Loader';
import ParticleBackground from '../Common/ParticleBackground';

const API_BASE_URL = 'http://localhost:5000/api';

const BookAppointment = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const doctorId = searchParams.get('doctor');

  // Booking states
  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [formData, setFormData] = useState({
    phone: user?.phone || '',
    reason: '',
    notes: ''
  });

  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  // Fetch doctor profile
  useEffect(() => {
    if (!doctorId) {
      navigate('/');
      return;
    }

    const fetchDoctor = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/doctors`);
        if (res.ok) {
          const list = await res.json();
          const doc = list.find((d) => d._id.toString() === doctorId.toString());
          if (doc) {
            setDoctor(doc);
          } else {
            setError('Doctor profile not found');
          }
        }
      } catch (err) {
        setError('Failed to fetch doctor profile');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDoctor();
  }, [doctorId, navigate]);

  // Set initial selected date (tomorrow)
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const y = tomorrow.getFullYear();
    const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const d = String(tomorrow.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${d}`);
  }, []);

  // Fetch slots whenever doctor date changes
  const fetchAvailability = useCallback(async () => {
    if (!doctorId || !selectedDate) return;

    setSlotsLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/doctors/${doctorId}/availability?date=${selectedDate}`
      );
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots);
        // Clear selected slot when date changes
        setSelectedSlot('');
      }
    } catch (err) {
      console.error('Failed to load slot availability', err);
    } finally {
      setSlotsLoading(false);
    }
  }, [doctorId, selectedDate]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleFormChange = (key, val) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const handleBookingSubmit = async () => {
    if (!selectedSlot) {
      setError('Please select a time slot.');
      return;
    }
    if (!formData.phone || !formData.reason) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          doctorId,
          date: selectedDate,
          timeSlot: selectedSlot,
          reason: formData.reason,
          notes: formData.notes
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book appointment');
      }

      setBookingResult(data);
      setShowNotificationModal(true);
      
      // Fire confetti effect
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00f2fe', '#4facfe', '#ffffff']
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendWhatsAppReal = () => {
    const text = `🏥 AURACLINIC CONFIRMATION\n\nHello *${user?.name}*, your appointment with Dr. ${doctor?.name} is successfully confirmed!\n\n📅 Date: ${selectedDate}\n⏰ Time: ${selectedSlot}\n🩺 Specialty: ${doctor?.specialty}\n\nThank you for choosing AuraClinic!`;
    const cleanedPhone = formData.phone.replace(/[^\d+]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${cleanedPhone}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleSendEmailReal = () => {
    const subject = `Appointment Confirmed - AuraClinic`;
    const body = `Dear ${user?.name},\n\nYour appointment with Dr. ${doctor?.name} (${doctor?.specialty}) has been scheduled successfully.\n\nDetails:\n- Date: ${selectedDate}\n- Time: ${selectedSlot}\n- Reason: ${formData.reason}\n\nSincerely,\nAuraClinic Team`;
    const url = `mailto:${user?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank');
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="position-relative py-5 min-vh-100" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <ParticleBackground />
      <Container className="position-relative" style={{ zIndex: 1 }}>
        <Row className="justify-content-center gy-4">
          <Col lg={8}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

              {bookingResult ? (
                <Card className="glass-card text-center border shadow-lg p-5">
                  <div className="d-inline-flex align-items-center justify-content-center mb-4" style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '50%',
                    background: 'rgba(0, 242, 254, 0.1)',
                    border: '2px solid var(--accent-primary)'
                  }}>
                    <i className="bi bi-calendar-check-fill text-info fs-1"></i>
                  </div>
                  <h2 className="font-display fw-bold mb-2">Appointment Reserved!</h2>
                  <p className="text-muted col-md-8 mx-auto mb-4">
                    Your appointment with Dr. {doctor?.name} is successfully confirmed. Use the buttons below to dispatch real notifications.
                  </p>
                  
                  <div className="glass-card max-width-500 mx-auto text-start p-4 mb-4" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-secondary fs-13">Doctor:</span>
                      <span className="text-white fw-600">Dr. {doctor?.name}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-secondary fs-13">Specialty:</span>
                      <span className="specialty-badge py-0.5">{doctor?.specialty}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-secondary fs-13">Scheduled Date:</span>
                      <span className="text-white fw-600">{selectedDate}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary fs-13">Time Slot:</span>
                      <span className="text-info fw-600">{selectedSlot}</span>
                    </div>
                  </div>

                  <div className="d-flex flex-column flex-sm-row justify-content-center gap-2 mb-4">
                    <Button onClick={handleSendWhatsAppReal} variant="success" className="px-4 py-2.5 d-flex align-items-center justify-content-center gap-2 rounded-3 border-0">
                      <i className="bi bi-whatsapp"></i> Send WhatsApp to {formData.phone}
                    </Button>
                    <Button onClick={handleSendEmailReal} variant="primary" className="px-4 py-2.5 d-flex align-items-center justify-content-center gap-2 rounded-3 border-0">
                      <i className="bi bi-envelope-fill"></i> Send Email to {user?.email}
                    </Button>
                  </div>

                  <div className="d-flex justify-content-center gap-3 border-top pt-3" style={{ borderColor: 'var(--border-color)' }}>
                    <Button onClick={() => setShowNotificationModal(true)} variant="outline-info" className="px-4">
                      <i className="bi bi-bell-fill me-1"></i> Preview Mock Formats
                    </Button>
                    <Button onClick={() => navigate('/dashboard')} className="btn-gradient px-4">
                      Go to Dashboard
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="glass-card border shadow-lg p-4 p-md-5">
                  <div className="d-flex align-items-center gap-3 border-bottom pb-4 mb-4" style={{ borderColor: 'var(--border-color)' }}>
                    <img
                      src={doctor?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${doctor?.name}`}
                      alt={doctor?.name}
                      className="rounded-circle border"
                      style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                    />
                    <div>
                      <h4 className="mb-0 text-white font-display">Dr. {doctor?.name}</h4>
                      <div className="d-flex align-items-center gap-2 mt-1 fs-12 text-secondary">
                        <span className="specialty-badge py-0.5">{doctor?.specialty}</span>
                        <span>•</span>
                        <span>{doctor?.experience} Yrs Experience</span>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-column gap-4">
                    <CalendarView 
                      selectedDate={selectedDate} 
                      onDateChange={setSelectedDate} 
                    />

                    {slotsLoading ? (
                      <Loader />
                    ) : (
                      <SlotPicker 
                        slots={slots} 
                        selectedSlot={selectedSlot} 
                        onSlotChange={setSelectedSlot} 
                      />
                    )}

                    <hr className="my-2" style={{ borderColor: 'var(--border-color)' }} />

                    <BookingForm 
                      formData={formData} 
                      onFormChange={handleFormChange} 
                    />

                    <Button
                      onClick={handleBookingSubmit}
                      disabled={submitting || slotsLoading}
                      className="btn-gradient w-100 py-3 fs-16 mt-4"
                    >
                      {submitting ? 'Confirming Appointment...' : 'Confirm Appointment'}
                    </Button>
                  </div>
                </Card>
              )}
            </motion.div>
          </Col>
        </Row>
      </Container>

      {/* Mock Notification Details Modal */}
      <Modal 
        show={showNotificationModal} 
        onHide={() => setShowNotificationModal(false)}
        size="lg"
        centered
        contentClassName="glass-card border"
        dialogClassName="modal-dark"
      >
        <Modal.Header closeButton closeVariant="white" className="border-bottom-0 pb-0">
          <Modal.Title className="font-display fw-bold text-white">
            <i className="bi bi-bell-fill text-info me-2"></i> Simulated Booking Notifications
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-3">
          <p className="text-secondary fs-13 mb-4">
            These are mock templates of Email and WhatsApp payloads dispatched by our MERN backend upon successful slot scheduling.
          </p>

          <Row className="gy-4">
            <Col md={6}>
              <h6 className="font-display text-white mb-2">
                <i className="bi bi-envelope-fill text-info me-1"></i> Email Template
              </h6>
              <div 
                className="p-3 rounded-3 border overflow-y-auto" 
                style={{ 
                  height: '350px', 
                  backgroundColor: '#ffffff', 
                  color: '#333333', 
                  fontSize: '0.85rem' 
                }}
                dangerouslySetInnerHTML={{ __html: bookingResult?.notifications?.email?.html }}
              />
            </Col>
            
            <Col md={6}>
              <h6 className="font-display text-white mb-2">
                <i className="bi bi-whatsapp text-success me-1"></i> WhatsApp Message
              </h6>
              <div 
                className="p-4 rounded-3 border font-monospace text-success bg-dark"
                style={{ 
                  height: '350px', 
                  whiteSpace: 'pre-wrap', 
                  fontSize: '0.85rem',
                  borderColor: 'rgba(25, 135, 84, 0.2) !important'
                }}
              >
                {bookingResult?.notifications?.whatsapp?.text}
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer className="border-top-0 pt-0">
          <Button variant="outline-light" onClick={() => setShowNotificationModal(false)}>
            Close Alerts
          </Button>
          <Button className="btn-gradient" onClick={() => {
            setShowNotificationModal(false);
            navigate('/dashboard');
          }}>
            Go to My Dashboard
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default BookAppointment;
