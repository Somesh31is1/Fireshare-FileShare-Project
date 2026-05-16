const express = require('express');
const router = express.Router();

// Import our database blueprint so we can search for files
const File = require('../models/File');

// Create a GET route that catches the secret UUID from the web address
router.get('/:uuid', async (request, response) => {
  try {
    // Step 1: Search the MongoDB database for a file that matches this exact UUID
    const file = await File.findOne({ uuid: request.params.uuid });

    // Step 2: If the file does not exist (or was deleted), send an error
    if (!file) {
      return response.status(404).json({ error: "Link expired or file does not exist." });
    }

    // Step 3: If the file is found, send the exact details back to the frontend
    return response.status(200).json({
      uuid: file.uuid,
      fileName: file.originalName,
      fileSize: file.size,
      // We will use this download URL in the next step to actually fetch the chunks!
      downloadLink: `http://localhost:5000/api/files/download/${file.uuid}`
    });

  } catch (error) {
    // Safety net
    console.error("Error finding file:", error);
    return response.status(500).json({ error: "Something went wrong while searching." });
  }
});

module.exports = router;