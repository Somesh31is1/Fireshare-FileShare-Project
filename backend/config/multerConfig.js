const multer = require('multer');
const { GridFsStorage } = require('multer-gridfs-storage');
const crypto = require('crypto');
const path = require('path');

// Step 1: Create the storage engine that connects Multer directly to MongoDB Atlas
const storage = new GridFsStorage({
  url: process.env.MONGO_URI,
  file: (request, file) => {
    return new Promise((resolve, reject) => {
      // Generate a 16-character random name so files never overwrite each other
      crypto.randomBytes(16, (error, balance) => {
        if (error) {
          return reject(error);
        }

        // Create the final unique filename keeping its original extension (like .png)
        const filename = balance.toString('hex') + path.extname(file.originalname);

        // Define the bucket details where the chunks will be saved
        const fileInfo = {
          filename: filename,
          bucketName: 'uploads' // Matches the storage bucket inside MongoDB
        };

        resolve(fileInfo);
      });
    });
  }
});

// Step 2: Initialize Multer with our custom GridFS storage settings
const upload = multer({ storage: storage });

// Step 3: Export the engine so our routes can use it to accept files
module.exports = upload;