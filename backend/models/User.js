// models/User.js
const mongoose = require('mongoose');

// 1. The deepest embedded document: Daily Logs
const logSchema = new mongoose.Schema({
    date: { 
        type: Date, 
        required: true 
    },
    done: { 
        type: Boolean, 
        default: false 
    }
}, { _id: false }); // Disabling _id here keeps the database clean since we usually query logs by date

// 2. The middle embedded document: Habits
const habitSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    category: { 
        type: String, 
        required: true 
    },
    targetDays: { 
        type: Number, 
        required: true 
    },
    logs: [logSchema] // Embedding the logs array directly inside the habit
});

// 3. The parent document: User
const userSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true // This will automatically create an index on the email field!
    },
    password: { 
        type: String, 
        required: true 
    },
    habits: [habitSchema] // Embedding the habits array directly inside the user
}, { timestamps: true });

// 1. Single-Field Index (Already done!)
// Mongoose already created an index on 'email' because we used `unique: true` in the schema.

// 2. Compound Index (For fast habit lookups)
// This creates an index based on the user ID and the category of the habit.
userSchema.index({ _id: 1, "habits.category": 1 });

// 3. Text Index (For full-text search)
// This allows for fast, text-based searching on the habit titles.
userSchema.index({ "habits.title": "text" });



module.exports = mongoose.model('User', userSchema);