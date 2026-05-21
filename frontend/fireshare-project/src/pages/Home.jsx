import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

function Home() {
  const [file, setFile] = useState(null);
  const [downloadLink, setDownloadLink] = useState('');
  const [fileHistory, setFileHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) fetchHistory();
  }, [token]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('https://fireshare-api.onrender.com/api/files/history', {
        headers: { 'auth-token': token }
      });
      setFileHistory(response.data);
    } catch (error) {
      console.error("Could not fetch history", error);
    }
  };

  const handleFileChange = (event) => {
    if (event.target.files[0]) setFile(event.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file first!");
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('myfile', file);

    try {
      const config = { headers: token ? { 'auth-token': token } : {} };
      const response = await axios.post('https://fireshare-api.onrender.com/api/files/upload', formData, config);
      const newLink = `${window.location.origin}/download/${response.data.fileDetails.uuid}`;
      setDownloadLink(newLink);
      if (token) fetchHistory();
    } catch (error) {
      alert("There was an error uploading your file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const shareText = "Download my securely shared file via FireShare: ";
  const encodedTextAndLink = encodeURIComponent(shareText + downloadLink);
  const encodedLinkOnly = encodeURIComponent(downloadLink);

  return (
    <div className="app-container">
      <div className="card-panel">
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Secure File Upload</h2>
        
        <div className="file-input-wrapper">
          <div className="file-input-trigger">
            {file ? <span style={{ color: 'white' }}>{file.name}</span> : "Drag & drop or click to browse"}
          </div>
          <input type="file" className="file-input-hidden" onChange={handleFileChange} />
        </div>
        
        <button className="btn-primary" onClick={handleUpload} disabled={isProcessing}>
            {isProcessing ? <span>Encrypting<span className="processing-text"></span></span> : 'Upload Payload'}
        </button>
      </div>

      {downloadLink && (
        <div className="card-panel" style={{ border: '1px solid var(--success)', boxShadow: '0 0 20px rgba(16, 185, 129, 0.1)' }}>
          <h3 style={{ color: 'var(--success)' }}>Transmission Link Ready</h3>
          
          <div style={{ background: 'rgba(0,0,0,0.4)', padding: '16px', borderRadius: '12px', marginBottom: '20px', wordBreak: 'break-all' }}>
            <a href={downloadLink} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-glow)', textDecoration: 'none' }}>{downloadLink}</a>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '10px', borderRadius: '12px', display: 'inline-block', flexShrink: 0 }}>
              <QRCodeSVG value={downloadLink} size={110} />
            </div>
            
            {/* RESTORED: All three social buttons are perfectly lined up inside this column container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
              <a href={`https://api.whatsapp.com/send?text=${encodedTextAndLink}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button style={{ width: '100%', background: '#25D366', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' }}>WhatsApp</button>
              </a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodedLinkOnly}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button style={{ width: '100%', background: '#1877F2', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' }}>Facebook</button>
              </a>
              <a href={`https://twitter.com/intent/tweet?text=${encodedTextAndLink}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <button style={{ width: '100%', background: '#000000', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' }}>X (Twitter)</button>
              </a>
            </div>
          </div>
        </div>
      )}

      {token && fileHistory.length > 0 && (
        <div className="card-panel">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Data Archive</h2>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {fileHistory.map((fileRecord) => (
              <div key={fileRecord.uuid} className="history-card">
                <div style={{ overflow: 'hidden', paddingRight: '10px' }}>
                  <p style={{ margin: '0 0 4px 0', fontWeight: '600', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fileRecord.originalName}</p>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{fileRecord.uuid}</p>
                </div>
                <a href={`${window.location.origin}/download/${fileRecord.uuid}`} target="_blank" rel="noopener noreferrer">
                  <button style={{ background: 'rgba(59, 130, 246, 0.2)', color: 'var(--primary-glow)', border: '1px solid var(--primary-glow)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Link</button>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;