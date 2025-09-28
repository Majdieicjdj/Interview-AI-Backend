const mongoose = require("mongoose");

// This is a sub-schema, used for the options in an MCQ
const optionSchema = new mongoose.Schema({
    id: { type: String, required: true }, // e.g., 'a', 'b', 'c'
    text: { type: String, required: true }
});

const questionSchema = new mongoose.Schema(
    {
        session: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },
        question: String,
        answer: String,
        note: String,
        isPinned: { type: Boolean, default: false },

        // --- NEW FIELDS TO SUPPORT THE TEST FEATURE ---
        type: {
            type: String,
            enum: ['dsa', 'mcq'], // Ensures the type can only be 'dsa' or 'mcq'
            required: true,
            default: 'mcq' // Set a sensible default
        },
        // For DSA questions
        constraints: {
            type: [String], // Defines an array of strings
            default: undefined // This makes sure the field doesn't exist for MCQs
        },
        // For MCQ questions
        options: {
            type: [optionSchema], // Defines an array of option objects
            default: undefined // This makes sure the field doesn't exist for DSA questions
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
