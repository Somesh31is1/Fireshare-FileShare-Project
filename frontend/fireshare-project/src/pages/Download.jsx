import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // This lets us read the URL address
import axios from 'axios';

function Download() {
  // Step 1: Grab the secret UUID from the web address!
  const { uuid } = useParams();

  const [fileData, setFileData] = useState(null);
  const [error, setError] = useState('');

  // Step 2: As soon as this page loads, ask the backend for the file details
  useEffect(() => {
    const fetchFileDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/files/show/${uuid}`);
        setFileData(response.data);
      } catch (err) {
        setError("Oops! This link is invalid or has expired.");
      }
    };
    fetchFileDetails();
  }, [uuid]);

  return (
    <div className="app-container">
      <h1>FireShare Download</h1>

      {/* If there is an error, show it in red */}
      {error ? (
        <h2 style={{ color: 'red' }}>{error}</h2>
      ) : !fileData ? (
        <h2>Loading file details...</h2>
      ) : (
        /* If we found the file, show this beautiful download box! */
        <div className="upload-box">
          <h2>Ready to download!</h2>
          <p><strong>File Name:</strong> {fileData.fileName}</p>
          <p><strong>Size:</strong> {Math.round(fileData.fileSize / 1024)} KB</p>

          {/* This button directly links to our backend download stream! */}
          <a href={fileData.downloadLink}>
            <button>Download File</button>
          </a>
        </div>
      )}
    </div>
  );
}

export default Download;