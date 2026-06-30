import React from 'react';

const Loader = ({ fullPage = false }) => {
  const content = (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3">
      <div className="spinner-outer d-flex align-items-center justify-content-center">
        <i className="bi bi-heart-pulse-fill fs-3 text-info float-effect" style={{ animationDuration: '2s' }}></i>
      </div>
      <div className="font-display fw-bold text-muted fs-14 tracking-wide text-uppercase" style={{ letterSpacing: '2px' }}>
        Loading AuraClinic...
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div 
        className="d-flex align-items-center justify-content-center" 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'var(--bg-primary)',
          zIndex: 9999,
          transition: 'background-color 0.3s ease'
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <div className="py-5 d-flex align-items-center justify-content-center w-100">
      {content}
    </div>
  );
};

export default Loader;
