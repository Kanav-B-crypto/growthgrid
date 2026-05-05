require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 1. Import Routes
const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');

const app = express();

// 2. Middleware
app.use(cors());
app.use(express.json()); // Allows us to parse JSON bodies from Postman

// 3. Connect Routes to the App
// This tells Express: "Any request starting with /api/auth goes to authRoutes"
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);

// A simple test route just to check if the root URL works
app.get('/', (req, res) => {
    res.send('Habit Tracker API is running!');
});

// 4. Database Connection
mongoose.set('debug', true)
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// 5. Start the server (Always keep this at the very bottom!)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});