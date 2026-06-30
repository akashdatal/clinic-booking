import React from 'react';

const CalendarView = ({ selectedDate, onDateChange }) => {
  // Generate next 14 days starting from today
  const getNextDays = () => {
    const days = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedString = `${year}-${month}-${day}`;

      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = date.getDate();
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });

      days.push({
        formattedString,
        dayName,
        dayNum,
        monthName,
        isPast: false
      });
    }

    return days;
  };

  const nextDays = getNextDays();

  return (
    <div>
      <h6 className="font-display text-white mb-3">
        <i className="bi bi-calendar-week text-info me-2"></i> Select Date
      </h6>
      <div 
        className="d-flex gap-2.5 pb-2 overflow-x-auto" 
        style={{
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'thin'
        }}
      >
        {nextDays.map((day) => {
          const isSelected = selectedDate === day.formattedString;
          return (
            <div
              key={day.formattedString}
              onClick={() => onDateChange(day.formattedString)}
              className="text-center p-3 rounded-4 d-flex flex-column justify-content-center cursor-pointer border transition-all"
              style={{
                minWidth: '78px',
                aspectRatio: '0.85',
                cursor: 'pointer',
                background: isSelected ? 'var(--accent-gradient)' : 'rgba(255, 255, 255, 0.02)',
                borderColor: isSelected ? 'transparent' : 'var(--border-color)',
                color: isSelected ? '#060919' : 'var(--text-primary)',
                transition: 'all 0.25s ease'
              }}
            >
              <span 
                className="fs-11 text-uppercase fw-600 mb-1" 
                style={{ 
                  color: isSelected ? '#060919' : 'var(--text-secondary)',
                  opacity: isSelected ? 0.9 : 0.7 
                }}
              >
                {day.dayName}
              </span>
              <span className="fs-22 font-display fw-bold" style={{ lineHeight: 1.1 }}>
                {day.dayNum}
              </span>
              <span 
                className="fs-10 text-uppercase fw-500 mt-1"
                style={{ 
                  color: isSelected ? '#060919' : 'var(--text-secondary)',
                  opacity: isSelected ? 0.9 : 0.7 
                }}
              >
                {day.monthName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
