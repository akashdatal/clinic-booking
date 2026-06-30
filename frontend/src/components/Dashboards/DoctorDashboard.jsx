import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import Loader from '../Common/Loader';
import CalendarView from '../Booking/CalendarView';

const API_BASE_URL = 'http://localhost:5000/api';

const DoctorDashboard = () => {
  const { user } = useAuth();
  
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slotsAvailability, setSlotsAvailability] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Set default selected date (tomorrow or today)
  useEffect(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${d}`);
  }, []);

  const fetchDoctorAppointments = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      } else {
        setError('Failed to fetch doctor appointments');
      }
    } catch (err) {
      setError('Network failure while loading schedule.');
    } finally {
      setLoading(false);
    }
  }, [user.token]);

  useEffect(() => {
    fetchDoctorAppointments();
  }, [fetchDoctorAppointments]);

  // Fetch slots for this doctor to show block/unblock actions
  const fetchAvailabilityGrid = useCallback(async () => {
    if (!selectedDate) return;
    setSlotsLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/doctors/${user._id}/availability?date=${selectedDate}`
      );
      if (res.ok) {
        const data = await res.json();
        setSlotsAvailability(data.slots);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSlotsLoading(false);
    }
  }, [selectedDate, user._id]);

  useEffect(() => {
    fetchAvailabilityGrid();
  }, [fetchAvailabilityGrid]);

  const handleStatusChange = async (appId, action) => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      let endpoint = `${API_BASE_URL}/appointments/${appId}/cancel`;
      let method = 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(`Appointment successfully cancelled.`);
        fetchDoctorAppointments();
        fetchAvailabilityGrid();
      } else {
        setError(data.message || 'Failed to update appointment');
      }
    } catch (err) {
      setError('Server error during action.');
    } finally {
      setActionLoading(false);
    }
  };

  // Block a slot (Creates a mock appointment representing blockout)
  const handleBlockSlot = async (timeSlot) => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          doctorId: user._id,
          date: selectedDate,
          timeSlot,
          reason: 'Slot Blocked by Doctor',
          notes: 'Doctor administrative blockout'
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(`Slot at ${timeSlot} successfully blocked.`);
        fetchDoctorAppointments();
        fetchAvailabilityGrid();
      } else {
        setError(data.message || 'Failed to block slot');
      }
    } catch (err) {
      setError('Server error.');
    } finally {
      setActionLoading(false);
    }
  };

  // Unblock slot (Finds the block appointment and cancels it)
  const handleUnblockSlot = async (timeSlot) => {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const blockApp = appointments.find(
        app => app.doctorId._id.toString() === user._id.toString() &&
               app.date === selectedDate &&
               app.timeSlot === timeSlot &&
               app.status !== 'cancelled' &&
               app.reason === 'Slot Blocked by Doctor'
      );

      if (!blockApp) {
        setError('No active block found for this slot');
        setActionLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE_URL}/appointments/${blockApp._id}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });

      if (res.ok) {
        setSuccess(`Slot at ${timeSlot} successfully unblocked.`);
        fetchDoctorAppointments();
        fetchAvailabilityGrid();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to unblock slot');
      }
    } catch (err) {
      setError('Server error.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter list by selected date
  const filteredAppointments = appointments.filter(app => {
    const isDocBooking = app.reason !== 'Slot Blocked by Doctor';
    return app.date === selectedDate && isDocBooking;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <Badge bg="success-subtle" className="text-success px-2.5 py-1.5 fs-12">Confirmed</Badge>;
      case 'rescheduled':
        return <Badge bg="info-subtle" className="text-info px-2.5 py-1.5 fs-12">Rescheduled</Badge>;
      case 'cancelled':
        return <Badge bg="danger-subtle" className="text-danger px-2.5 py-1.5 fs-12">Cancelled</Badge>;
      default:
        return <Badge bg="secondary-subtle" className="text-secondary px-2.5 py-1.5 fs-12">Pending</Badge>;
    }
  };

  if (loading) return <Loader />;

  return (
    <Container className="py-5">
      <Row className="mb-4">
        <Col md={12}>
          <div>
            <h2 className="font-display fw-bold mb-1 text-white">Doctor Dashboard</h2>
            <p className="text-muted">Welcome back, Dr. {user.name}. Manage your patient calendar and toggle slot blocking.</p>
          </div>
        </Col>
      </Row>

      {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
      {success && <Alert variant="success" className="mb-4">{success}</Alert>}

      <Row className="gy-4">
        {/* Date Selector Row */}
        <Col md={12}>
          <Card className="glass-card border shadow-sm p-4 bg-dark">
            <CalendarView 
              selectedDate={selectedDate} 
              onDateChange={setSelectedDate} 
            />
          </Card>
        </Col>

        {/* Dynamic availability grid */}
        <Col lg={4}>
          <Card className="glass-card border shadow-sm h-100 p-4 bg-dark">
            <h5 className="font-display text-white mb-4">
              <i className="bi bi-ui-checks text-info me-2"></i> Manage Availability
            </h5>
            <p className="text-muted fs-12 mb-3">
              Click to block or unblock specific time slots for {selectedDate}.
            </p>

            {slotsLoading ? (
              <Loader />
            ) : (
              <div className="d-flex flex-column gap-2">
                {slotsAvailability.map((slot) => {
                  // Find if slot is blocked by doctor
                  const isBlocked = appointments.some(
                    app => app.doctorId._id.toString() === user._id.toString() &&
                           app.date === selectedDate &&
                           app.timeSlot === slot.time &&
                           app.status !== 'cancelled' &&
                           app.reason === 'Slot Blocked by Doctor'
                  );

                  // Find if slot is booked by patient
                  const isBookedByPatient = slot.isBooked && !isBlocked;

                  return (
                    <div 
                      key={slot.time}
                      className="d-flex justify-content-between align-items-center p-2.5 rounded-3 border"
                      style={{ 
                        background: 'rgba(255,255,255,0.01)',
                        borderColor: 'var(--border-color)',
                        fontSize: '0.85rem'
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i className={`bi bi-clock-fill ${isBlocked ? 'text-danger' : isBookedByPatient ? 'text-warning' : 'text-success'}`}></i>
                        <span className="fw-600 text-white">{slot.time}</span>
                      </div>
                      
                      {isBookedByPatient ? (
                        <Badge bg="warning-subtle" className="text-warning border border-warning border-opacity-25 px-2.5 py-1.5 fs-11">
                          Booked by Patient
                        </Badge>
                      ) : isBlocked ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleUnblockSlot(slot.time)}
                          disabled={actionLoading}
                          className="py-1 px-2.5 fs-11"
                        >
                          <i className="bi bi-unlock-fill me-1"></i> Unblock
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline-info"
                          onClick={() => handleBlockSlot(slot.time)}
                          disabled={actionLoading}
                          className="py-1 px-2.5 fs-11"
                        >
                          <i className="bi bi-lock-fill me-1"></i> Block Slot
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        {/* Appointments List for the selected date */}
        <Col lg={8}>
          <Card className="glass-card border shadow-sm h-100 p-4 bg-dark">
            <h5 className="font-display text-white mb-4">
              <i className="bi bi-calendar3 text-info me-2"></i> Patient Bookings — {selectedDate}
            </h5>

            {filteredAppointments.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-calendar-x fs-1 text-muted"></i>
                <p className="text-muted mt-3">No active patient bookings for this date.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <Table borderless hover variant="dark" className="align-middle mb-0 text-white" style={{ background: 'transparent' }}>
                  <thead>
                    <tr className="border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                      <th className="py-2.5 text-secondary fs-13">Patient</th>
                      <th className="py-2.5 text-secondary fs-13">Contact</th>
                      <th className="py-2.5 text-secondary fs-13">Time</th>
                      <th className="py-2.5 text-secondary fs-13">Symptom/Reason</th>
                      <th className="py-2.5 text-secondary fs-13">Status</th>
                      <th className="py-2.5 text-secondary fs-13 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map((app) => (
                      <tr key={app._id} className="border-bottom" style={{ borderColor: 'var(--border-color)', background: 'transparent' }}>
                        <td className="py-3">
                          <div className="fw-600 text-white">{app.patientId?.name}</div>
                          <div className="text-muted fs-11">{app.patientId?.email}</div>
                        </td>
                        <td className="py-3 text-secondary fs-12">{app.patientId?.phone}</td>
                        <td className="py-3 text-info fw-600">{app.timeSlot}</td>
                        <td className="py-3 text-secondary fs-12 text-truncate" style={{ maxWidth: '140px' }}>
                          {app.reason}
                        </td>
                        <td className="py-3">{getStatusBadge(app.status)}</td>
                        <td className="py-3 text-end">
                          {app.status !== 'cancelled' ? (
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => handleStatusChange(app._id, 'cancel')}
                              disabled={actionLoading}
                              className="fs-11 px-2.5 py-1"
                            >
                              <i className="bi bi-x-circle me-1"></i> Cancel
                            </Button>
                          ) : (
                            <span className="text-muted fs-11 italic">Cancelled</span>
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
    </Container>
  );
};

export default DoctorDashboard;
