const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const EmotionLog = require('../models/EmotionLog');
const PDFDocument = require('pdfkit');

// @route   GET /api/reports/download
// @desc    Download emotion history and analytics as PDF
// @access  Private
router.get('/download', auth, async (req, res) => {
    try {
        const logs = await EmotionLog.find({ user: req.user.userId }).sort({ createdAt: -1 });

        // Calculate some basic stats
        const distribution = {};
        logs.forEach(l => {
            distribution[l.emotion] = (distribution[l.emotion] || 0) + 1;
        });

        const doc = new PDFDocument();
        
        // Setup response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=emovision_report_${Date.now()}.pdf`);
        
        doc.pipe(res);

        // Header
        doc.fontSize(25).text('EmoVision AI - Emotion Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'right' });
        doc.moveDown(2);

        // Summary Statistics
        doc.fontSize(18).text('Summary Statistics');
        doc.moveDown();
        doc.fontSize(12).text(`Total Scans: ${logs.length}`);
        Object.keys(distribution).forEach(emotion => {
            doc.text(`${emotion}: ${distribution[emotion]} occurrences`);
        });
        doc.moveDown(2);

        // Recent Logs Table header
        doc.fontSize(18).text('Recent Emotion Logs');
        doc.moveDown();
        
        const latestLogs = logs.slice(0, 20); // Show max 20 in PDF
        latestLogs.forEach((log, i) => {
            const dateStr = log.createdAt.toLocaleString();
            doc.fontSize(10).text(`${i + 1}. [${dateStr}] - Emotion: ${log.emotion.toUpperCase()} - Confidence: ${log.confidence} - Source: ${log.source}`);
            doc.moveDown(0.5);
        });

        if(logs.length > 20) {
            doc.moveDown().text(`...and ${logs.length - 20} older logs.`, { font: 'Helvetica-Oblique' });
        }

        doc.end();

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
