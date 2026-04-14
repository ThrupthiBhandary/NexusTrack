const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// 1. Import Routes (Only ONCE each)
const progressRoutes = require('./routes/progressRoutes');
const authRoutes = require('./routes/authRoutes'); 
const workspaceRoutes = require('./routes/workspaceRoutes');
const scoreRoutes = require('./routes/scoreRoutes');
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// 2. Expose the uploads folder so the frontend can display the images
app.use('/uploads', express.static('uploads')); 

// 3. Use the routes (Only ONCE each)
app.use('/api/progress', progressRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes); 
app.use('/api/scores', scoreRoutes);
// 4. Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected successfully!'))
  .catch((err) => console.log('DB Connection Error: ', err));

// 5. Basic test route
app.get('/', (req, res) => {
  res.send('Proof-Based Tracker API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});