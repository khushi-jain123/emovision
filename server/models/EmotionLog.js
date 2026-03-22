const mongoose = require('mongoose');

const emotionLogSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    emotion: { type: String, required: true },
    confidence: { type: Number, required: true },
    source: { type: String, enum: ['image', 'video', 'live'], default: 'live' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('EmotionLog', emotionLogSchema);
