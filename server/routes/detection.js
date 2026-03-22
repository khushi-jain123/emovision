const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const EmotionLog = require('../models/EmotionLog');

// @route   POST /api/detection/scan
// @desc    Simulate/Mock Emotion Detection (since AI service is postponed)
// @access  Private
router.post('/scan', auth, async (req, res) => {
    try {
        const { source } = req.body; // 'image', 'video', or 'live'
        
        // Mocking the AI detection response for now
        const emotions = ['happy', 'sad', 'angry', 'neutral', 'surprise'];
        const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        const confidence = (Math.random() * (0.99 - 0.70) + 0.70).toFixed(2); // Random confidence between 70% and 99%
        
        // Save to history
        const newLog = new EmotionLog({
            user: req.user.userId,
            emotion: randomEmotion,
            confidence: parseFloat(confidence),
            source
        });
        
        await newLog.save();
        
        res.json({ emotion: randomEmotion, confidence, logId: newLog._id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/detection/history
// @desc    Get user's emotion history
// @access  Private
router.get('/history', auth, async (req, res) => {
    try {
        const logs = await EmotionLog.find({ user: req.user.userId }).sort({ createdAt: -1 });
        res.json(logs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
