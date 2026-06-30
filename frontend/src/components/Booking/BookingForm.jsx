import React from 'react';
import { Form, Row, Col } from 'react-bootstrap';

const BookingForm = ({ formData, onFormChange }) => {
  return (
    <div>
      <h6 className="font-display text-white mb-3">
        <i className="bi bi-card-list text-info me-2"></i> Additional Details
      </h6>
      <Form className="d-flex flex-column gap-3">
        <Row>
          <Col md={12}>
            <Form.Group controlId="phone">
              <Form.Label className="text-secondary fs-13 fw-500">WhatsApp / Contact Phone *</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. +1 555-0199"
                value={formData.phone}
                onChange={(e) => onFormChange('phone', e.target.value)}
                required
              />
              <Form.Text className="text-muted fs-11 mt-1">
                We'll send your booking confirmation templates here.
              </Form.Text>
            </Form.Group>
          </Col>
        </Row>
        
        <Form.Group controlId="reason">
          <Form.Label className="text-secondary fs-13 fw-500">Reason for Visit / Symptoms *</Form.Label>
          <Form.Control
            type="text"
            placeholder="e.g. Annual health checkup, persistent cough, etc."
            value={formData.reason}
            onChange={(e) => onFormChange('reason', e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group controlId="notes">
          <Form.Label className="text-secondary fs-13 fw-500">Additional Notes (Optional)</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Any medical history or specific request for the doctor..."
            value={formData.notes}
            onChange={(e) => onFormChange('notes', e.target.value)}
          />
        </Form.Group>
      </Form>
    </div>
  );
};

export default BookingForm;
