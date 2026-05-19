import React, { useState } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

function Home() {
  const [file, setFile] = useState(null);
  const [downloadLink, setDownloadLink] = useState('');

  const handleFileChange = (event) => {
    if (event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    const formData = new FormData();
    formData.append('myfile', file);

    try {
      const response = await axios.post('http://localhost:5000/api/files/upload', formData);
      const newLink = `http://localhost:5173/download/${response.data.fileDetails.uuid}`;
      setDownloadLink(newLink);
    } catch (error) {
      console.error("Upload failed:", error);
      alert("There was an error uploading your file.");
    }
  };

  const shareText = "Download my securely shared file via FireShare: ";
  const encodedTextAndLink = encodeURIComponent(shareText + downloadLink);
  const encodedLinkOnly = encodeURIComponent(downloadLink);

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedTextAndLink}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedLinkOnly}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodedTextAndLink}`;

  return (
    <div className="app-container">
      <h1>FireShare</h1>
      <p className="subtitle">Secure, high-speed file distribution platform. Encrypted and direct.</p>

      <div className="card-panel">
        <div className="file-input-wrapper">
          <div className="file-input-trigger">
            {file ? file.name : "Drag & drop or browse file"}
          </div>
          <input type="file" className="file-input-hidden" onChange={handleFileChange} />
        </div>
        <button className="btn-primary" onClick={handleUpload}>Upload File</button>
      </div>

      {downloadLink && (
        <div className="card-panel" style={{ borderColor: 'var(--accent-success)' }}>
          <h3 style={{ margin: '0 0 12px 0' }}>Generation Complete</h3>

          <div className="output-link-container">
            <a href={downloadLink} target="_blank" rel="noopener noreferrer">{downloadLink}</a>
          </div>

          <div className="qr-wrapper">
            <QRCodeSVG value={downloadLink} size={140} />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Scan token matrix to download</p>

          <div className="social-grid">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-social" style={{ backgroundColor: '#25D366', width: '100%' }}>WhatsApp</button>
            </a>
            <a href={facebookUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-social" style={{ backgroundColor: '#1877F2', width: '100%' }}>Facebook</button>
            </a>
            <a href={xUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-social" style={{ backgroundColor: '#000000', width: '100%' }}>X / Twitter</button>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;