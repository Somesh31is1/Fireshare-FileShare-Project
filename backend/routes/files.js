const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// Import our custom file-chopping pipeline and our database blueprint
const upload = require('../config/multerConfig');
const File = require('../models/File');

// Create the POST route to handle incoming file uploads
router.post('/upload', upload.single('myfile'), async (request, response) => {

  // Step 1: Verify that a file actually arrived through the pipeline
  if (!request.file) {
    return response.status(400).json({ error: "No file was received by the server." });
  }

  try {
    // Step 2: Create a new database record using our File blueprint
    const fileRecord = new File({
      filename: request.file.filename,
      originalName: request.file.originalname,
      uuid: uuidv4(), // Generate a completely random, secure tracking ID
      size: request.file.size
    });

    // Step 3: Save this specific record permanently to MongoDB
    const savedFile = await fileRecord.save();

    // Step 4: Send a success message back to whoever sent the file
    return response.status(200).json({
      message: "File uploaded and saved successfully!",
      fileDetails: savedFile
    });

  } catch (error) {
    // Safety net: If the database fails to save, report the error
    console.error("Error saving file record:", error);
    return response.status(500).json({ error: "Failed to save file details to the database." });
  }
});

// Export this router so our main server.js file can connect to it
module.exports = router;