import React, { useState } from 'react';
import { Row, Col, Button, Tabs, Tab } from 'react-bootstrap';

const SlotPicker = ({ slots = [], selectedSlot, onSlotChange }) => {
  const [activeTab, setActiveTab] = useState('morning');

  // Categorize slots
  const morningSlots = slots.filter(s => s.time.includes('AM'));
  const afternoonSlots = slots.filter(s => {
    const isPM = s.time.includes('PM');
    const hour = parseInt(s.time.split(':')[0]);
    return isPM && (hour === 12 || hour < 4);
  });
  const eveningSlots = slots.filter(s => {
    const isPM = s.time.includes('PM');
    const hour = parseInt(s.time.split(':')[0]);
    return isPM && hour >= 4 && hour !== 12;
  });

  const renderSlotGrid = (filteredSlots) => {
    if (filteredSlots.length === 0) {
      return (
        <div className="text-center py-4 text-muted fs-13">
          No slots available in this shift.
        </div>
      );
    }

    return (
      <Row className="g-2.5">
        {filteredSlots.map((slot) => {
          const isSelected = selectedSlot === slot.time;
          const isBooked = slot.isBooked;

          return (
            <Col xs={4} sm={3} key={slot.time}>
              <Button
                variant="outline-light"
                disabled={isBooked}
                onClick={() => onSlotChange(slot.time)}
                className="w-100 py-2.5 px-1 fs-12 text-center rounded-3 border-0 transition-all font-display d-flex align-items-center justify-content-center gap-1.5"
                style={{
                  background: isBooked 
                    ? 'rgba(255,255,255,0.03)' 
                    : isSelected 
                      ? 'var(--accent-gradient)' 
                      : 'rgba(255, 255, 255, 0.03)',
                  color: isBooked 
                    ? 'rgba(255,255,255,0.15)' 
                    : isSelected 
                      ? '#060919' 
                      : 'var(--text-primary)',
                  boxShadow: isSelected ? '0 4px 12px var(--accent-glow)' : 'none',
                  border: isSelected ? 'none' : '1px solid var(--border-color) !important',
                  textDecoration: isBooked ? 'line-through' : 'none',
                  cursor: isBooked ? 'not-allowed' : 'pointer'
                }}
              >
                {isBooked ? (
                  <i className="bi bi-slash-circle-fill text-muted fs-10"></i>
                ) : isSelected ? (
                  <i className="bi bi-clock-fill fs-10"></i>
                ) : (
                  <i className="bi bi-clock fs-10 text-info"></i>
                )}
                {slot.time}
              </Button>
            </Col>
          );
        })}
      </Row>
    );
  };

  return (
    <div>
      <h6 className="font-display text-white mb-3">
        <i className="bi bi-clock text-info me-2"></i> Select Time Slot
      </h6>
      <Tabs
        id="slot-picker-tabs"
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-3 justify-content-start border-bottom-0 gap-2"
        style={{ fontSize: '0.85rem' }}
      >
        <Tab eventKey="morning" title={<span>🌅 Morning</span>}>
          <div className="py-2">{renderSlotGrid(morningSlots)}</div>
        </Tab>
        <Tab eventKey="afternoon" title={<span>☀️ Afternoon</span>}>
          <div className="py-2">{renderSlotGrid(afternoonSlots)}</div>
        </Tab>
        <Tab eventKey="evening" title={<span>🌙 Evening</span>}>
          <div className="py-2">{renderSlotGrid(eveningSlots)}</div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default SlotPicker;
