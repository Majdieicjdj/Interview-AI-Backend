const express = require('express');
const router = express.Router();

// Mock Database - Replace with your actual database logic
const MOCK_DB = {
    "68c9238": { // Assuming this is a sessionId from your error log
        role: "MERN Stack Developer",
        questions: [
            {
                _id: "q1",
                type: 'dsa',
                title: 'Two Sum',
                description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
                constraints: [
                    'You may assume that each input would have exactly one solution.',
                    'You may not use the same element twice.',
                ],
                language: 'javascript'
            },
            {
                _id: "q2",
                type: 'mcq',
                title: 'React State Hook',
                description: 'What is the primary function of the `useState` hook in React?',
                options: [
                    { id: 'a', text: 'To perform side effects in function components.' },
                    { id: 'b', text: 'To add state variables to function components.' },
                    { id: 'c', text: 'To fetch data from an API.' },
                    { id: 'd', text: 'To create a reference to a DOM element.' },
                ]
            }
        ]
    }
};

// --- THIS IS THE ROUTE THAT IS CURRENTLY MISSING ---
// @route   GET /api/sessions/:sessionId/test/questions
// @desc    Get all questions for a specific test session
router.get('/:sessionId/test/questions', (req, res) => {
    const { sessionId } = req.params;
    console.log(`Fetching test questions for session: ${sessionId}`);

    // In a real app, you would fetch this from your database
    const sessionData = MOCK_DB[sessionId]; 

    if (sessionData && sessionData.questions) {
        res.json({ success: true, questions: sessionData.questions });
    } else {
        // If the session ID doesn't exist in our mock DB, send a 404
        res.status(404).json({ success: false, message: 'Test session not found.' });
    }
});


// @route   POST /api/sessions/:sessionId/test/submit/:questionId
// @desc    Submit an answer for a question
router.post('/:sessionId/test/submit/:questionId', (req, res) => {
    const { sessionId, questionId } = req.params;
    const { answer } = req.body;

    console.log(`Answer submitted for session ${sessionId}, question ${questionId}:`, answer);
    
    // Here, you would add your logic to validate the answer
    // For now, we'll just send a success message
    res.json({ success: true, message: 'Answer received successfully!' });
});


module.exports = router;

