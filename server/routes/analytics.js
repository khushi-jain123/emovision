const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const EmotionLog = require('../models/EmotionLog');

// @route   GET /api/analytics
// @desc    Get aggregated emotion data for charts
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const { startDate, endDate, emotionType } = req.query;
        let query = { user: req.user.userId };

        // Apply filters
        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }
        if (emotionType && emotionType !== 'all') {
            query.emotion = emotionType;
        }

        const logs = await EmotionLog.find(query).sort({ createdAt: 1 });

        // Aggregate Data for Pie Chart (Distribution)
        const distribution = {};
        logs.forEach(log => {
            distribution[log.emotion] = (distribution[log.emotion] || 0) + 1;
        });

        // Aggregate Data for Line Chart (Trends over time)
        const timeline = {};
        logs.forEach(log => {
            // Group by Day
            const dateStr = log.createdAt.toISOString().split('T')[0];
            if (!timeline[dateStr]) timeline[dateStr] = {};
            timeline[dateStr][log.emotion] = (timeline[dateStr][log.emotion] || 0) + 1;
        });
        
        // Convert to Arrays for frontend charting
        const pieChartData = {
            labels: Object.keys(distribution),
            data: Object.values(distribution)
        };

        const dates = Object.keys(timeline);
        const emotionsSet = new Set();
        logs.forEach(log => emotionsSet.add(log.emotion));
        
        const lineChartDatasets = Array.from(emotionsSet).map(emotion => {
            return {
                label: emotion,
                data: dates.map(date => timeline[date][emotion] || 0)
            };
        });

        res.json({
            pieChart: pieChartData,
            lineChart: { labels: dates, datasets: lineChartDatasets },
            totalScans: logs.length
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
