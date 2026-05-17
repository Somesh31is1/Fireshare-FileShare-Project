const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Import our database blueprint
const File = require('../models/File');

// Create the GET route to stream the file out
router.get('/:uuid', async (request, response) => {
  try {
    // Step 1: Search the database to find the exact file details
    const file = await File.findOne({ uuid: request.params.uuid });

    if (!file) {
      return response.status(404).json({ error: "Link expired or file does not exist." });
    }

    // Step 2: Create a GridFS "Bucket" to scoop up our chopped chunks
    const database = mongoose.connection.db;
    const gridFSBucket = new mongoose.mongo.GridFSBucket(database, {
      bucketName: 'uploads' // This must match the bucket name we used in multerConfig!
    });

    // Step 3: Tell the user's browser to open a "Save As" window
    response.set({
      'Content-Disposition': `attachment; filename="${file.originalName}"`,
      'Content-Type': 'application/octet-stream' // This means "raw binary file data"
    });

    // Step 4: Open the stream and connect the pipeline
    const downloadStream = gridFSBucket.openDownloadStreamByName(file.filename);

    // If the stream breaks or errors out
    downloadStream.on('error', () => {
      return response.status(500).json({ error: "Error downloading the file chunks." });
    });

    // Step 5: Flush the chunks directly down the response pipe to the user!
    downloadStream.pipe(response);

  } catch (error) {
    console.error("Download route error:", error);
    return response.status(500).json({ error: "Something went wrong during download." });
  }
});

module.exports = router;