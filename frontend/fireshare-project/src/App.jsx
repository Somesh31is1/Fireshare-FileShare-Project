import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // We create computer memory to store the file the user selects, and the final link
  const [file, setFile] = useState(null);
  const [downloadLink, setDownloadLink] = useState('');

  // This runs the exact moment the user clicks "Choose File"
  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  // This runs the exact moment the user clicks the "Upload" button
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    // We must package the file into the exact 'form-data' format that Multer expects!
    // Notice how we use the name 'myfile' exactly like we did in Postman!
    const formData = new FormData();
    formData.append('myfile', file);

    try {
      // Axios acts like our Postman tool here. It fires the POST request to our backend doorway.
      const response = await axios.post('http://localhost:5000/api/files/upload', formData);

      // We grab the secret UUID from the backend success message and create a shareable link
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

      {/* This section is completely invisible until the backend sends the success link back! */}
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

export default App;