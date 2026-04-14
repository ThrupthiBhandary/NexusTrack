const multer = require('multer');
const path = require('path');

// Configure how and where files are stored
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save files to the 'uploads' directory
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Give the file a unique name using the current timestamp
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// Set up the Multer middleware (UPGRADED)
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // ⬅️ Upgraded limit to 50MB for videos/zip files
  fileFilter: (req, file, cb) => {
    // ⬅️ Accept ALL files to support your new Universal File Viewer!
    cb(null, true); 
  }
});

module.exports = upload;