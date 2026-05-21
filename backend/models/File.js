const mongoose = require('mongoose');

// Define the structural blueprint for our file records
const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  uuid: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  uploaderId: { 
    type: String, 
    default: null }
}, { timestamps: true });

// Export the blueprint so the rest of the backend can use it
module.exports = mongoose.model('File', fileSchema);