import React, { useState } from 'react';
import axios from 'axios';

function Home() {
  const [file, setFile] = useState(null);
  const [downloadLink, setDownloadLink] = useState('');

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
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
      alert("File uploaded successfully!");
    } catch (error) {
      console.error("Upload failed:", error);
      alert("There was an error uploading your file.");
    }
  };

  return (
    <div className="app-container">
      <h1>FireShare</h1>
      <p>Select a file to upload and generate a secure sharing link.</p>

      <div className="upload-box">
        <input type="file" onChange={handleFileChange} />
        <button onClick={handleUpload}>Upload File</button>
      </div>

      {downloadLink && (
        <div className="link-box">
          <p>Your file is ready to share! Copy this link:</p>
          <a href={downloadLink} target="_blank" rel="noopener noreferrer">
            {downloadLink}
          </a>
        </div>
      )}
    </div>
  );
}

export default Home;