import React from 'react';

const SummarySkeleton = () => {
  return (
    <div className="animate-fade-in">
      <div className="glass glass-card" style={{ height: '200px', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="skeleton" style={{ width: '40%', height: '30px' }} />
        <div className="skeleton" style={{ width: '100%', height: '20px' }} />
        <div className="skeleton" style={{ width: '90%', height: '20px' }} />
        <div className="skeleton" style={{ width: '95%', height: '20px' }} />
      </div>
      
      <div className="dashboard-grid">
        <div className="glass glass-card" style={{ height: '300px' }}>
          <div className="skeleton" style={{ width: '50%', height: '25px', marginBottom: '1.5rem' }} />
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton" style={{ width: '100%', height: '15px', marginBottom: '1rem' }} />
          ))}
        </div>
        <div className="glass glass-card" style={{ height: '300px' }}>
          <div className="skeleton" style={{ width: '50%', height: '25px', marginBottom: '1.5rem' }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton" style={{ width: '80px', height: '35px', borderRadius: '2rem' }} />
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .skeleton {
          background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
};

export default SummarySkeleton;
