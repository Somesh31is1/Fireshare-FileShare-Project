const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const File = require('../models/File');
const { v4: uuid4 } = require('uuid');
const fetchuser = require('../middleware/fetchuser');
const jwt = require('jsonwebtoken');

// Notice here: we define the parameters specifically as 'req' and 'res'
router.post('/upload', upload.single('myfile'), async (req, res) => {
  try {
    let currentUserId = null;

    // Now we safely use 'req' to read the headers
    const token = req.header('auth-token');
    if (token) {
      try {
        const decryptedData = jwt.verify(token, process.env.JWT_SECRET);
        currentUserId = decryptedData.id;
      } catch (err) {
        console.log("Guest upload or invalid token.");
      }
    }

    // We safely use 'req' to read the parsed file data
    const file = new File({
      filename: req.file.filename,
      size: req.file.size,
      originalName: req.file.originalname,
      uuid: uuid4(),
      uploaderId: currentUserId
    });

    await file.save();
    res.status(200).json({ fileDetails: file });
  } catch (error) {
    console.error("Error saving file record:", error);
    res.status(500).json({ error: "Upload processing failed." });
  }
});

// We also use 'req' and 'res' consistently here for the history route
router.get('/history', fetchuser, async (req, res) => {
  try {
    const userId = req.user.id;
    const userFiles = await File.find({ uploaderId: userId }).select('-_id -__v');
    res.status(200).json(userFiles);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ error: "Failed to retrieve history." });
  }
});

module.exports = router;