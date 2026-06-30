import React, { useMemo } from 'react';

const ParticleBackground = () => {
  // Generate configuration for 15 particles in memory
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => {
      const size = Math.floor(Math.random() * 200) + 100; // 100px to 300px diameter
      const top = Math.floor(Math.random() * 90); // 0% to 90%
      const left = Math.floor(Math.random() * 90); // 0% to 90%
      const duration = Math.floor(Math.random() * 20) + 20; // 20s to 40s
      const delay = Math.floor(Math.random() * 10);
      const isAltColor = i % 2 === 0;

      return {
        id: i,
        style: {
          position: 'absolute',
          width: `${size}px`,
          height: `${size}px`,
          top: `${top}%`,
          left: `${left}%`,
          borderRadius: '50%',
          background: isAltColor 
            ? 'radial-gradient(circle, rgba(0,242,254,0.06) 0%, rgba(79,172,254,0) 70%)'
            : 'radial-gradient(circle, rgba(108,99,255,0.05) 0%, rgba(108,99,255,0) 70%)',
          filter: 'blur(40px)',
          animation: `float-slow ${duration}s ease-in-out infinite`,
          animationDelay: `${delay}s`,
          pointerEvents: 'none',
          zIndex: 0
        }
      };
    });
  }, []);

  return (
    <div 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0
      }}
    >
      <style>{`
        @keyframes float-slow {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-30px, 50px) scale(0.95);
          }
        }
      `}</style>
      {particles.map((p) => (
        <div key={p.id} style={p.style} />
      ))}
    </div>
  );
};

export default ParticleBackground;
