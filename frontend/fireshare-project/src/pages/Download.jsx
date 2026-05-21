import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

function Download() {
  const { uuid } = useParams();
  const [fileData, setFileData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFileDetails = async () => {
      try {
        const response = await axios.get(`https://fireshare-api.onrender.com/api/files/show/${uuid}`);
        setFileData(response.data);
      } catch (err) {
        setError("This file link is invalid or has expired.");
      }
    };
    fetchFileDetails();
  }, [uuid]);

  return (
    <div className="app-container">
      <div className="card-panel">
        {error ? (
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ color: '#ef4444', margin: 0 }}>{error}</h3>
          </div>
        ) : !fileData ? (
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ color: 'var(--text-muted)', margin: 0 }}>Locating encrypted payload...</h3>
          </div>
        ) : (
          <div>
            <h2 style={{ fontSize: '1.5rem', margin: '0 0 24px 0', textAlign: 'center' }}>Secure File Ready</h2>

            {/* Dark glass inner box for file details */}
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Name:</span>
                <span style={{ fontWeight: '600', color: 'white' }}>{fileData.fileName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Size:</span>
                <span style={{ fontWeight: '600', color: 'white' }}>{Math.round(fileData.fileSize / 1024)} KB</span>
              </div>
            </div>

                <a href={`https://fireshare-api.onrender.com/api/files/download/${uuid}`} style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ background: 'var(--success)', boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)' }}>
                Download Payload
              </button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default Download;