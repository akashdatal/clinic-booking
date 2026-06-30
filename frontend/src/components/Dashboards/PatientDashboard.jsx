import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Modal, Alert } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Loader from '../Common/Loader';
import CalendarView from '../Booking/CalendarView';
import SlotPicker from '../Booking/SlotPicker';

const API_BASE_URL = 'http://localhost:5000/api';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cancellation Modal State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Rescheduling Modal State
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [rescheduleSlotsLoading, setRescheduleSlotsLoading] = useState(false);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  // Alert Notifications Modal State
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [alertPayload, setAlertPayload] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      } else {
        setError('Failed to fetch appointment history');
      }
    } catch (err) {
      setError('Network error. Failed to retrieve appointments.');
    } finally {
      setLoading(false);
    }
  }, [user.token]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Fetch slot availability for rescheduling
  const fetchRescheduleAvailability = useCallback(async () => {
    if (!rescheduleTarget || !rescheduleDate) return;

    setRescheduleSlotsLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/doctors/${rescheduleTarget.doctorId._id}/availability?date=${rescheduleDate}`
      );
      if (res.ok) {
        const data = await res.json();
        setRescheduleSlots(data.slots);
        setRescheduleSlot('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRescheduleSlotsLoading(false);
    }
  }, [rescheduleTarget, rescheduleDate]);

  useEffect(() => {
    fetchRescheduleAvailability();
  }, [fetchRescheduleAvailability]);

  // Cancel Handler
  const handleCancelClick = (app) => {
    setCancelTarget(app);
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;

    setCancelLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/appointments/${cancelTarget._id}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();

      if (res.ok) {
        setShowCancelModal(false);
        setAlertPayload(data.notifications);
        setShowNotificationModal(true);
        fetchAppointments();
      } else {
        setError(data.message || 'Failed to cancel appointment');
      }
    } catch (err) {
      setError('Network failure during cancellation request.');
    } finally {
      setCancelLoading(false);
    }
  };

  // Reschedule Trigger Handler
  const handleRescheduleClick = (app) => {
    setRescheduleTarget(app);
    setRescheduleDate(app.date);
    setRescheduleSlot('');
    setShowRescheduleModal(true);
  };

  const handleRescheduleSubmit = async () => {
    if (!rescheduleSlot) return;

    setRescheduleLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/appointments/${rescheduleTarget._id}/reschedule`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          date: rescheduleDate,
          timeSlot: rescheduleSlot
        })
      });

      const data = await res.json();
      if (res.ok) {
        setShowRescheduleModal(false);
        setAlertPayload(data.notifications);
        setShowNotificationModal(true);
        fetchAppointments();
      } else {
        setError(data.message || 'Failed to reschedule appointment');
      }
    } catch (err) {
      setError('Rescheduling error.');
    } finally {
      setRescheduleLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <Badge bg="success-subtle" className="text-success border border-success border-opacity-25 px-2.5 py-1.5 fs-12">Confirmed</Badge>;
      case 'rescheduled':
        return <Badge bg="info-subtle" className="text-info border border-info border-opacity-25 px-2.5 py-1.5 fs-12">Rescheduled</Badge>;
      case 'cancelled':
        return <Badge bg="danger-subtle" className="text-danger border border-danger border-opacity-25 px-2.5 py-1.5 fs-12">Cancelled</Badge>;
      default:
        return <Badge bg="secondary-subtle" className="text-secondary px-2.5 py-1.5 fs-12">Pending</Badge>;
    }
  };

  if (loading) return <Loader />;

  return (
    <Container className="py-5">
      <Row className="gy-4 mb-4">
        <Col md={12}>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h2 className="font-display fw-bold mb-1 text-white">Patient Dashboard</h2>
              <p className="text-muted mb-0">Manage booking slots and consult your scheduling history.</p>
            </div>
            <Button onClick={() => navigate('/')} className="btn-gradient">
              <i className="bi bi-calendar-plus me-2"></i> Book New Slot
            </Button>
          </div>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

      <Row>
        <Col md={12}>
          <Card className="glass-card border shadow-sm p-4 bg-dark">
            <h5 className="font-display text-white mb-4">
              <i className="bi bi-clock-history text-info me-2"></i> Appointment History
            </h5>
            {appointments.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-journal-medical fs-1 text-muted"></i>
                <p className="text-muted mt-3">You don't have any appointments booked.</p>
                <Button onClick={() => navigate('/')} variant="outline-info" size="sm" className="mt-2">
                  Find a Doctor & Book
                </Button>
              </div>
            ) : (
              <div className="table-responsive">
                <Table borderless hover variant="dark" className="align-middle mb-0 text-white" style={{ background: 'transparent' }}>
                  <thead>
                    <tr className="border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                      <th className="py-3 text-secondary fs-13">Doctor</th>
                      <th className="py-3 text-secondary fs-13">Date</th>
                      <th className="py-3 text-secondary fs-13">Time Slot</th>
                      <th className="py-3 text-secondary fs-13">Reason</th>
                      <th className="py-3 text-secondary fs-13">Status</th>
                      <th className="py-3 text-secondary fs-13 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((app) => (
                      <tr key={app._id} className="border-bottom" style={{ borderColor: 'var(--border-color)', background: 'transparent' }}>
                        <td className="py-3">
                          <div className="d-flex align-items-center gap-2.5">
                            <img
                              src={app.doctorId?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${app.doctorId?.name}`}
                              alt={app.doctorId?.name}
                              className="rounded-circle border"
                              style={{ width: '36px', height: '36px', objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-600 text-white">Dr. {app.doctorId?.name}</div>
                              <div className="text-muted fs-11">{app.doctorId?.specialty}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 fw-500">{app.date}</td>
                        <td className="py-3 text-info fw-600">{app.timeSlot}</td>
                        <td className="py-3 text-secondary fs-13 text-truncate" style={{ maxWidth: '160px' }}>
                          {app.reason}
                        </td>
                        <td className="py-3">{getStatusBadge(app.status)}</td>
                        <td className="py-3 text-end">
                          {app.status !== 'cancelled' ? (
                            <div className="d-flex justify-content-end gap-2">
                              <Button
                                size="sm"
                                variant="outline-info"
                                onClick={() => handleRescheduleClick(app)}
                                className="fs-12 px-2.5 py-1.5"
                              >
                                <i className="bi bi-calendar2-range-fill me-1"></i> Reschedule
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleCancelClick(app)}
                                className="fs-12 px-2.5 py-1.5"
                              >
                                <i className="bi bi-x-circle-fill me-1"></i> Cancel
                              </Button>
                            </div>
                          ) : (
                            <span className="text-muted fs-12 italic">No actions</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Reschedule Confirmation Modal */}
      <Modal
        show={showRescheduleModal}
        onHide={() => setShowRescheduleModal(false)}
        size="lg"
        centered
        contentClassName="glass-card border"
        dialogClassName="modal-dark"
      >
        <Modal.Header closeButton closeVariant="white" className="border-bottom-0 pb-0">
          <Modal.Title className="font-display fw-bold text-white">
            <i className="bi bi-calendar2-range-fill text-info me-2"></i> Reschedule Appointment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-3">
          <p className="text-secondary fs-13 mb-4">
            Rescheduling your appointment with Dr. {rescheduleTarget?.doctorId?.name} ({rescheduleTarget?.doctorId?.specialty}). Select your new date and available time slot.
          </p>

          <div className="d-flex flex-column gap-4">
            <CalendarView 
              selectedDate={rescheduleDate} 
              onDateChange={setRescheduleDate} 
            />

            {rescheduleSlotsLoading ? (
              <Loader />
            ) : (
              <SlotPicker
                slots={rescheduleSlots}
                selectedSlot={rescheduleSlot}
                onSlotChange={setRescheduleSlot}
              />
            )}
          </div>
        </Modal.Body>
        <Modal.Footer className="border-top-0 pt-0">
          <Button variant="outline-light" onClick={() => setShowRescheduleModal(false)}>
            Dismiss
          </Button>
          <Button
            className="btn-gradient"
            onClick={handleRescheduleSubmit}
            disabled={rescheduleLoading || rescheduleSlotsLoading || !rescheduleSlot}
          >
            {rescheduleLoading ? 'Processing...' : 'Confirm Reschedule'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Cancellation Confirmation Modal */}
      <Modal
        show={showCancelModal}
        onHide={() => setShowCancelModal(false)}
        centered
        contentClassName="glass-card border"
        dialogClassName="modal-dark"
      >
        <Modal.Header closeButton closeVariant="white" className="border-bottom-0 pb-0">
          <Modal.Title className="font-display fw-bold text-danger">
            <i className="bi bi-exclamation-triangle-fill me-2"></i> Cancel Appointment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0 text-white">
            Are you sure you want to cancel your appointment with Dr. <strong>{cancelTarget?.doctorId?.name}</strong> on <strong>{cancelTarget?.date}</strong> at <strong>{cancelTarget?.timeSlot}</strong>?
          </p>
          <p className="text-muted fs-12 mt-2 mb-0">
            This will release the slot and notify the clinic. The cancellation template details will pop up after confirmation.
          </p>
        </Modal.Body>
        <Modal.Footer className="border-top-0 pt-0">
          <Button variant="outline-light" onClick={() => setShowCancelModal(false)}>
            Close
          </Button>
          <Button
            variant="danger"
            onClick={handleCancelConfirm}
            disabled={cancelLoading}
            className="px-4 py-2 fs-14"
          >
            {cancelLoading ? 'Cancelling...' : 'Confirm Cancellation'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Dynamic Alerts Modal */}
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
            <i className="bi bi-bell-fill text-info me-2"></i> Dispatched Action Alerts
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-3">
          <p className="text-secondary fs-13 mb-4">
            Below are the email and WhatsApp alert message layouts that our MERN backend generated for this status change.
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
                dangerouslySetInnerHTML={{ __html: alertPayload?.email?.html }}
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
                {alertPayload?.whatsapp?.text}
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer className="border-top-0 pt-0">
          <Button className="btn-gradient" onClick={() => setShowNotificationModal(false)}>
            Got it, Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default PatientDashboard;
