const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();
const User = require('../models/User');

// --- 1. ADD HABIT ---
router.post('/:userId', async (req, res) => {
    try {
        const { title, category, targetDays } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.params.userId,
            { $push: { habits: { title, category, targetDays, logs: [] } } },
            { new: true }
        );
        res.json(updatedUser.habits);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- 2. GET ALL HABITS ---
router.get('/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        res.json(user ? user.habits : []);
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
});

// --- 3. FILTER HABITS ---
router.get('/search/:userId', async (req, res) => {
    try {
        const { category, keyword } = req.query;
        const user = await User.findOne({
            _id: req.params.userId,
            $and: [
                { "habits.category": category }, 
                { $or: [
                    { "habits.title": { $regex: keyword, $options: 'i' } },
                    { "habits.category": { $regex: keyword, $options: 'i' } }
                ]}
            ]
        });
        res.json(user ? user.habits : []);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- 4. TOGGLE DAILY LOG (Mark Done / Undo with Past-Date Lock) ---
router.patch('/log/:userId/:habitId', async (req, res) => {
    try {
        const { date, done } = req.body;

        // SECURITY CHECK: Prevent backend manipulation of past dates
        const requestDate = new Date(date).setHours(0, 0, 0, 0);
        const today = new Date().setHours(0, 0, 0, 0);

        if (requestDate < today) {
            return res.status(403).json({ error: "Cannot modify habits for past days." });
        }

        let user;
        if (done) {
            user = await User.findOneAndUpdate(
                { _id: req.params.userId, "habits._id": req.params.habitId },
                { $push: { "habits.$.logs": { date: date, done: true } } },
                { new: true }
            );
        } else {
            user = await User.findOneAndUpdate(
                { _id: req.params.userId, "habits._id": req.params.habitId },
                { $pull: { "habits.$.logs": { date: date } } },
                { new: true }
            );
        }
        res.json(user ? user.habits : []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- 5. EDIT HABIT TITLE AND CATEGORY ---
router.put('/:userId/:habitId', async (req, res) => {
    try {
        const { title, category } = req.body;
        
        // Use $set to update specific fields of a specific habit in the array
        const user = await User.findOneAndUpdate(
            { _id: req.params.userId, "habits._id": req.params.habitId },
            { 
                $set: { 
                    "habits.$.title": title, 
                    "habits.$.category": category 
                } 
            },
            { new: true }
        );
        res.json(user ? user.habits : []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- 6. DELETE HABIT (The Missing Route!) ---
router.delete('/:userId/:habitId', async (req, res) => {
    try {
        // Use $pull to remove the specific habit from the array by its _id
        const user = await User.findByIdAndUpdate(
            req.params.userId,
            { $pull: { habits: { _id: req.params.habitId } } },
            { new: true }
        );
        res.json(user ? user.habits : []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- 6. AGGREGATION PIPELINE (Monthly Analytics) ---
router.get('/stats/:userId', async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || (new Date().getMonth() + 1); 

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999);

        const stats = await User.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(req.params.userId) } },
            { $unwind: "$habits" },
            { $unwind: { path: "$habits.logs", preserveNullAndEmptyArrays: true } },
            { $match: {
                $or: [
                    { "habits.logs.date": { $gte: startDate, $lte: endDate }, "habits.logs.done": true },
                    { "habits.logs": { $exists: false } },
                    { "habits.logs": null }
                ]
            }},
            { $project: {
                _id: 0, title: "$habits.title", date: "$habits.logs.date", done: "$habits.logs.done"
            }}
        ]);
        res.json(stats);
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
});

module.exports = router;