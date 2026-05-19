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
        const response = await axios.get(`http://localhost:5000/api/files/show/${uuid}`);
        setFileData(response.data);
      } catch (err) {
        setError("This payload verification key is invalid or has expired.");
      }
    };
    fetchFileDetails();
  }, [uuid]);

  return (
    <div className="app-container">
      <h1>FireShare</h1>
      <p className="subtitle">Secure Payload Retrieval Gate</p>

      <div className="card-panel">
        {error ? (
          <h3 style={{ color: '#ef4444', margin: 0 }}>{error}</h3>
        ) : !fileData ? (
          <h3 style={{ color: 'var(--text-muted)', margin: 0 }}>Resolving cryptographic metadata...</h3>
        ) : (
          <div>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 24px 0' }}>File Ready for Decryption</h2>

            <div style={{ marginBottom: '24px' }}>
              <div className="meta-label">
                <span style={{ color: 'var(--text-muted)' }}>Identifier:</span>
                <span style={{ fontWeight: '500' }}>{fileData.fileName}</span>
              </div>
              <div className="meta-label">
                <span style={{ color: 'var(--text-muted)' }}>Payload Size:</span>
                <span style={{ fontWeight: '500' }}>{Math.round(fileData.fileSize / 1024)} KB</span>
              </div>
            </div>

            <a href={fileData.downloadLink} style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ backgroundColor: 'var(--accent-success)' }}>
                Download File
              </button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default Download;