// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST: Register a new user
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Enforce @gmail.com requirement
        if (!email.toLowerCase().endsWith('@gmail.com')) {
            return res.status(400).json({ message: "Only @gmail.com email addresses are allowed." });
        }

        // 2. Check if user already exists (The Unique check)
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: "An account with this email already exists." });

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        user = new User({
            name,
            email,
            password: hashedPassword,
            habits: [] 
        });

        await user.save();
        res.status(201).json({ message: "User created securely!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST: Login user and get token
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const payload = { user: { id: user._id } };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '5h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, userId: user._id, name: user.name });
            }
        );
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;